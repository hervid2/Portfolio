// TEMPORARY DEBT-034 probe (spec 005, plan §1.6 step 2, task T-02). Deleted in T-04.
// Every test fails on purpose (plan D-2): the failure message starts with
// "DEBT-034 probe summary" and carries the JSON, so the CI `github` reporter prints it and the
// job uploads the report with the traces of every iteration.
import {
  chromium,
  devices,
  expect,
  test,
  type Browser,
  type Frame,
  type Page,
  type TestInfo
} from "@playwright/test";
import { enDictionary } from "../src/i18n/en";
import { settleInView, waitForHydration } from "./support/contrast";
import { LANGUAGE_STORAGE_KEY, seedStorage } from "./support/storage";

const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 1280, height: 720 }
] as const;

type Viewport = (typeof VIEWPORTS)[number];

/** Probe variants (plan §1.6): V-1 as today … V-5 page focus. */
type Variant = "V-1" | "V-2" | "V-3" | "V-4" | "V-5";

const VARIANTS: Readonly<Record<Variant, string>> = {
  "V-1": "as today: keys right after the dialog is visible (H-a baseline)",
  "V-2": "wait for frame load, Close focus and focus on the stub's first button (H-a)",
  "V-3": "full Chromium (channel chromium, new headless) instead of the headless shell (H-b)",
  "V-4": "React-free setContent page, same Close + cross-origin iframe + stub route (H-c)",
  "V-5": "bringToFront and a click on the dialog body before the keys (H-d)"
};

/** Fresh-context repetitions per variant and viewport: the CI failure is intermittent. */
const ITERATIONS = 4;

/** Offsets after Shift+Tab at which focus is sampled (ms). */
const SAMPLE_OFFSETS_MS = [0, 100, 500, 2000] as const;

/** Same stub and route as `modals.spec.ts`. */
const PLAYER_ROUTE = "https://www.youtube-nocookie.com/embed/**";
const PLAYER_URL_PART = "youtube-nocookie.com/embed/";
const PLAYER_STUB_HTML =
  "<!doctype html><html><head><title>player stub</title></head><body>" +
  '<button type="button">Play</button><button type="button">Settings</button></body></html>';

/** Description of the app's Close button as the probe log writes it. */
const CLOSE_DESCRIPTION = `BUTTON[${enDictionary.common.close}]`;

/**
 * React-free page for V-4: a trigger that, on activation, inserts a dialog with the same
 * focusable order as `VideoModal` (Close, then the cross-origin player iframe) and focuses Close.
 */
const STATIC_DIALOG_HTML = `<!doctype html><html><head><title>DEBT-034 V-4</title></head>
<body><button id="trigger" type="button">Watch Demo Video</button><script>
document.getElementById("trigger").addEventListener("click", () => {
  const dialog = document.createElement("div");
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-label", "Probe dialog");
  dialog.innerHTML = '<h3>Probe</h3>' +
    '<button type="button" aria-label="${enDictionary.common.close}">X</button>' +
    '<iframe title="player" style="width:320px;height:180px" ' +
    'src="https://www.youtube-nocookie.com/embed/probe?rel=0&modestbranding=1&autoplay=1"></iframe>';
  document.body.appendChild(dialog);
  dialog.querySelector("button").focus();
});
</script></body></html>`;

interface Sample {
  offsetMs: number;
  pageActive: string;
  pageHasFocus: boolean;
  frame: string;
}

interface IterationResult {
  iteration: number;
  pass: boolean;
  enteredPlayer: boolean;
  enterToTabMs: number;
  tabToShiftTabMs: number;
  samples: Sample[];
  pageLog: string[];
  frameLog: string[];
}

/**
 * Installs a timestamped focus / key log on the current document (page or frame). Runs as an
 * init script in every document of the context, and again by hand after `setContent`, whose
 * `document.open()` removes the listeners but keeps the window.
 *
 * @param force - Install again even if the window already has a log.
 * @returns Nothing; the log lives in `window.__probeLog`.
 */
function installProbeLog(force = false): void {
  const host = window as unknown as { __probeLog?: string[] };
  if (host.__probeLog && !force) return;
  const log: string[] = host.__probeLog ?? [];
  host.__probeLog = log;
  const describe = (node: EventTarget | null): string => {
    if (!(node instanceof Element)) return String(node);
    const label = node.getAttribute("aria-label");
    const text = node.tagName === "BUTTON" && !label ? `"${node.textContent ?? ""}"` : "";
    return `${node.tagName}${label ? `[${label}]` : ""}${text}`;
  };
  const push = (entry: string): void => {
    log.push(`${Date.now()} ${entry}`);
  };
  push(`init ${document.readyState}`);
  document.addEventListener("DOMContentLoaded", () => push("DOMContentLoaded"));
  window.addEventListener("load", () => push("load"));
  window.addEventListener("focus", () => push("window focus"));
  window.addEventListener("blur", () => push("window blur"));
  document.addEventListener("focusin", (event) => push(`focusin ${describe(event.target)}`), true);
  document.addEventListener(
    "focusout",
    (event) => push(`focusout ${describe(event.target)}`),
    true
  );
  document.addEventListener(
    "keydown",
    (event) =>
      push(
        `keydown ${event.key} shift=${event.shiftKey} active=${describe(document.activeElement)}` +
          ` ready=${document.readyState}`
      ),
    true
  );
}

/**
 * Describes the focused element of the page, or of the frame, the way the log does.
 *
 * @param target - Page or frame.
 * @returns Focused element, document focus and ready state.
 */
async function readFocus(target: Page | Frame): Promise<{ active: string; hasFocus: boolean }> {
  return target.evaluate(() => {
    const node = document.activeElement;
    const label = node?.getAttribute("aria-label");
    const text = node?.tagName === "BUTTON" && !label ? `"${node.textContent ?? ""}"` : "";
    const active = node ? `${node.tagName}${label ? `[${label}]` : ""}${text}` : "null";
    return { active: `${active} ready=${document.readyState}`, hasFocus: document.hasFocus() };
  });
}

/**
 * Finds the player frame of the page, if it is attached.
 *
 * @param page - Page with the dialog open.
 * @returns The frame, or `undefined`.
 */
function findPlayerFrame(page: Page): Frame | undefined {
  return page.frames().find((frame) => frame.url().includes(PLAYER_URL_PART));
}

/**
 * Samples page and frame focus once.
 *
 * @param page - Page with the dialog open.
 * @param offsetMs - Nominal offset after Shift+Tab.
 * @returns The sample.
 */
async function sampleFocus(page: Page, offsetMs: number): Promise<Sample> {
  const pageFocus = await readFocus(page);
  const frame = findPlayerFrame(page);
  let frameText = "not attached";
  if (frame) {
    frameText = await readFocus(frame).then(
      (focus) => `${focus.active} hasFocus=${focus.hasFocus}`,
      (error: Error) => `unavailable: ${error.message.split("\n")[0]}`
    );
  }
  return {
    offsetMs,
    pageActive: pageFocus.active,
    pageHasFocus: pageFocus.hasFocus,
    frame: frameText
  };
}

/**
 * Reads the probe log of a page or frame, keeping entries from `since` on.
 *
 * @param target - Page or frame (or `undefined`).
 * @param since - Epoch ms of the first entry to keep.
 * @returns The log lines, or one line saying why it is missing.
 */
async function readLog(target: Page | Frame | undefined, since: number): Promise<string[]> {
  if (!target) return ["not attached"];
  const log = await target
    .evaluate(() => (window as unknown as { __probeLog?: string[] }).__probeLog ?? [])
    .catch((error: Error) => [`unavailable: ${error.message.split("\n")[0]}`]);
  return log.filter((line) => !/^\d+ /.test(line) || Number(line.split(" ")[0]) >= since);
}

/**
 * Opens the app's video dialog by keyboard (as `modals.spec.ts` does).
 *
 * @param page - Fresh page.
 * @returns Epoch ms just before Enter.
 */
async function openAppDialog(page: Page): Promise<number> {
  await page.goto("/");
  await waitForHydration(page, "en");
  const trigger = page
    .locator("#portfolio")
    .getByRole("button", { name: enDictionary.portfolio.watchDemo, exact: true })
    .first();
  await settleInView(trigger);
  await trigger.focus();
  await expect(trigger).toBeFocused();
  const enterAt = Date.now();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  return enterAt;
}

/**
 * Opens the React-free V-4 dialog by keyboard.
 *
 * @param page - Fresh page.
 * @returns Epoch ms just before Enter.
 */
async function openStaticDialog(page: Page): Promise<number> {
  await page.setContent(STATIC_DIALOG_HTML);
  await page.evaluate(installProbeLog, true);
  await page.locator("#trigger").focus();
  const enterAt = Date.now();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  return enterAt;
}

/**
 * Runs the variant's steps between "dialog visible" and Tab (V-2 waits, V-5 page focus).
 *
 * @param page - Page with the dialog open.
 * @param variant - Probe variant.
 * @returns Promise that resolves when the keys may be sent.
 */
async function prepareBeforeTab(page: Page, variant: Variant): Promise<void> {
  const closeButton = page
    .getByRole("dialog")
    .getByRole("button", { name: enDictionary.common.close, exact: true });
  if (variant === "V-2") {
    await expect(closeButton).toBeFocused();
    await expect.poll(() => findPlayerFrame(page) !== undefined).toBe(true);
    await findPlayerFrame(page)?.waitForLoadState("load");
  }
  if (variant === "V-5") {
    await page.bringToFront();
    await page.getByRole("dialog").locator("h3").click();
    await closeButton.focus();
  }
}

/**
 * V-2 only: waits until the stub's first button holds focus inside the frame.
 *
 * @param page - Page with the dialog open.
 * @returns Promise that resolves once "Play" is focused (or the poll times out and throws).
 */
async function waitForFocusOnStubPlay(page: Page): Promise<void> {
  await expect
    .poll(async () => {
      const frame = findPlayerFrame(page);
      return frame ? (await readFocus(frame)).active : "not attached";
    })
    .toMatch(/^BUTTON"Play"/);
}

/**
 * Sends Tab then Shift+Tab and samples focus at the fixed offsets.
 *
 * @param page - Page with the dialog open.
 * @param variant - Probe variant.
 * @returns Key timings, whether Tab entered the player, and the samples.
 */
async function sendKeysAndSample(
  page: Page,
  variant: Variant
): Promise<{ tabAt: number; shiftAt: number; enteredPlayer: boolean; samples: Sample[] }> {
  const tabAt = Date.now();
  await page.keyboard.press("Tab");
  const enteredPlayer = await page.evaluate(() => document.activeElement?.tagName === "IFRAME");
  if (variant === "V-2") await waitForFocusOnStubPlay(page);
  const shiftAt = Date.now();
  await page.keyboard.press("Shift+Tab");
  const samples: Sample[] = [];
  for (const offsetMs of SAMPLE_OFFSETS_MS) {
    const wait = shiftAt + offsetMs - Date.now();
    if (wait > 0) await page.waitForTimeout(wait);
    samples.push(await sampleFocus(page, offsetMs));
  }
  return { tabAt, shiftAt, enteredPlayer, samples };
}

/**
 * Runs one iteration of a variant in a fresh context. Playwright's `trace: retain-on-failure`
 * already traces every context the test opens, and the test always fails, so each iteration's
 * trace lands in the report.
 *
 * @param target - Browser to open the context in.
 * @param variant - Probe variant.
 * @param viewport - Viewport of the iteration.
 * @param iteration - 1-based iteration number.
 * @returns The iteration result.
 */
async function runIteration(
  target: Browser,
  variant: Variant,
  viewport: Viewport,
  iteration: number
): Promise<IterationResult> {
  const testInfo: TestInfo = test.info();
  const baseURL = testInfo.project.use.baseURL;
  const context = await target.newContext({ ...devices["Desktop Chrome"], viewport, baseURL });
  try {
    await context.addInitScript(installProbeLog);
    await seedStorage(context, { [LANGUAGE_STORAGE_KEY]: "en" });
    await context.route(PLAYER_ROUTE, (route) =>
      route.fulfill({ status: 200, contentType: "text/html", body: PLAYER_STUB_HTML })
    );
    const page = await context.newPage();
    const enterAt = variant === "V-4" ? await openStaticDialog(page) : await openAppDialog(page);
    await prepareBeforeTab(page, variant);
    const keys = await sendKeysAndSample(page, variant);
    const pass = keys.samples.some((sample) => sample.pageActive.startsWith(CLOSE_DESCRIPTION));
    const result: IterationResult = {
      iteration,
      pass,
      enteredPlayer: keys.enteredPlayer,
      enterToTabMs: keys.tabAt - enterAt,
      tabToShiftTabMs: keys.shiftAt - keys.tabAt,
      samples: keys.samples,
      pageLog: await readLog(page, enterAt),
      frameLog: await readLog(findPlayerFrame(page), 0)
    };
    return result;
  } finally {
    await context.close();
  }
}

for (const viewport of VIEWPORTS) {
  test.describe(`DEBT-034 probe at ${viewport.width}x${viewport.height}`, () => {
    for (const [variant, description] of Object.entries(VARIANTS) as [Variant, string][]) {
      test(`DEBT-034 probe ${variant}: ${description}`, async ({ browser, headless }) => {
        test.setTimeout(180_000);
        const fullChromium =
          variant === "V-3" ? await chromium.launch({ channel: "chromium", headless }) : null;
        const target = fullChromium ?? browser;
        const iterations: IterationResult[] = [];
        try {
          for (let iteration = 1; iteration <= ITERATIONS; iteration += 1) {
            iterations.push(await runIteration(target, variant, viewport, iteration));
          }
        } finally {
          await fullChromium?.close();
        }
        const summary = {
          variant,
          viewport: `${viewport.width}x${viewport.height}`,
          platform: process.platform,
          browser: `${target.browserType().name()} ${target.version()}`,
          headless,
          passed: `${iterations.filter((item) => item.pass).length}/${iterations.length}`,
          iterations
        };
        const json = JSON.stringify(summary);
        await test.info().attach("DEBT-034 probe summary", {
          body: JSON.stringify(summary, null, 2),
          contentType: "application/json"
        });
        // The asserted value is short so the JSON is printed once, in the message.
        expect(summary.passed, `DEBT-034 probe summary ${json}`).toBe(
          "deliberate failure (plan D-2)"
        );
      });
    }
  });
}
