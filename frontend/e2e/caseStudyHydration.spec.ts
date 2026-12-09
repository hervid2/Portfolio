import { expect, test, type Page } from "@playwright/test";
import { caseStudies } from "../src/data/caseStudies";
import { enDictionary } from "../src/i18n/en";
import { esDictionary } from "../src/i18n/es";
import type { CaseStudy, CaseStudySlug } from "../src/types/caseStudy";
import type { AppDictionary } from "../src/types/i18n";
import { attachConsoleGuard } from "./support/consoleGuard";
import { holdModules, waitForHydration } from "./support/hydration";
import { LANGUAGE_STORAGE_KEY, seedStorage } from "./support/storage";

/** What the first-paint probe records from document start until 2 s after `load`. */
interface LoadingProbe {
  loadingSeen: boolean;
  done: boolean;
}

declare global {
  interface Window {
    __caseStudyProbe?: LoadingProbe;
    __noReload?: boolean;
  }
}

/** Viewports of the hydration check (AC-006-07). */
const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 1280, height: 720 }
] as const;

/** Viewport of the reduced-motion scroll check (AC-006-13). */
const DESKTOP_VIEWPORT = { width: 1280, height: 720 } as const;

/** Head copy key of each case study route (H-CS-01 / H-CS-02). */
const HEAD_KEYS: Record<CaseStudySlug, "caseStudyFlyworkflow" | "caseStudySlicingEdge"> = {
  flyworkflow: "caseStudyFlyworkflow",
  "slicing-edge": "caseStudySlicingEdge"
};

/** The Suspense fallback text in both languages (K-09); neither may ever be visible. */
const LOADING_TEXTS = [enDictionary.common.loading, esDictionary.common.loading];

/** Entry module: held so the pre-rendered `h1` can be tagged before React hydrates. */
const ENTRY_MODULE = "**/assets/index-*.js";

/** Lazy case study chunk: held until the mount effects have applied the stored language. */
const CONTENT_CHUNK = "**/assets/CaseStudyContent-*.js";

/** Time given to the mount effects after the shell hydrates, before the chunk loads. */
const MOUNT_EFFECTS_WINDOW_MS = 500;

/** JS property set on the pre-rendered `h1` before hydration, to prove node identity. */
const PRERENDER_TAG = "__e2ePrerendered";

/** Wait after each scroll step of the reduced-motion check (AC-006-13). */
const SCROLL_SETTLE_MS = 300;

/**
 * Init script: samples the visible text every 50 ms for the "Loading..." fallback, from
 * document start until 2 s after `load`. It runs in the page, so it uses no outer variables.
 *
 * @param loadingTexts - Fallback texts to look for.
 */
function installLoadingProbe(loadingTexts: string[]): void {
  const probe = { loadingSeen: false, done: false };
  window.__caseStudyProbe = probe;
  const sample = (): void => {
    const text = document.body?.innerText ?? "";
    if (loadingTexts.some((loading) => text.includes(loading))) {
      probe.loadingSeen = true;
    }
  };
  const timer = window.setInterval(sample, 50);
  window.addEventListener("load", () => {
    window.setTimeout(() => {
      window.clearInterval(timer);
      sample();
      probe.done = true;
    }, 2000);
  });
}

/**
 * Builds the URL path of a case study page.
 *
 * @param study - Case study record.
 * @returns `/case-studies/<slug>`.
 */
function pathOf(study: CaseStudy): string {
  return `/case-studies/${study.slug}`;
}

/**
 * Lists the six section headings in page order (CS-02 … CS-07).
 *
 * @param dictionary - Dictionary of the expected language.
 * @returns Heading texts.
 */
function sectionHeadings(dictionary: AppDictionary): string[] {
  const copy = dictionary.caseStudy;
  return [copy.problem, copy.role, copy.decisions, copy.mistakes, copy.result, copy.sources];
}

/**
 * Tags the pre-rendered `h1` with a JS property.
 *
 * @param page - Page with the pre-rendered DOM parsed and the entry module held.
 * @returns Whether the node was found and tagged.
 */
async function tagPrerenderedHeading(page: Page): Promise<boolean> {
  return page.evaluate((tag) => {
    const heading = document.querySelector("h1");
    if (heading) {
      Reflect.set(heading, tag, true);
    }
    return heading !== null;
  }, PRERENDER_TAG);
}

/**
 * Tells whether the current `h1` is still the tagged pre-rendered node.
 *
 * @param page - Hydrated page.
 * @returns `true` when the node survived hydration.
 */
async function headingSurvived(page: Page): Promise<boolean> {
  return page.evaluate((tag) => {
    const heading = document.querySelector("h1");
    return heading !== null && Reflect.get(heading, tag) === true;
  }, PRERENDER_TAG);
}

/**
 * Opens a case study with ES stored and hydrates it in steps: entry held while the `h1` is
 * tagged, then the shell, then the content chunk after the mount-effects window.
 *
 * @param page - Fresh page with the storage seed and the probe installed.
 * @param study - Case study to open.
 */
async function hydrateInSteps(page: Page, study: CaseStudy): Promise<void> {
  const releaseEntry = await holdModules(page, ENTRY_MODULE);
  const releaseChunk = await holdModules(page, CONTENT_CHUNK);
  await page.goto(pathOf(study), { waitUntil: "commit" });
  await page.waitForSelector("h1", { state: "attached" });
  expect(await tagPrerenderedHeading(page), "pre-rendered h1 tagged").toBe(true);

  releaseEntry();
  await waitForHydration(page, ["header"]);
  await page.waitForTimeout(MOUNT_EFFECTS_WINDOW_MS);
  releaseChunk();
  await waitForHydration(page, ["h1"]);
}

/**
 * Asserts the visible ES copy and the ES document title of a hydrated case study.
 *
 * @param page - Hydrated page.
 * @param study - Case study shown.
 */
async function expectSpanishCopy(page: Page, study: CaseStudy): Promise<void> {
  const main = page.locator("main");
  await expect(page.locator("h1")).toHaveText(study.title.es);
  await expect(main.locator("h2")).toHaveText(sectionHeadings(esDictionary));
  const problem = main.locator('section[aria-labelledby="case-study-problem"] p').first();
  await expect(problem).toHaveText(study.problem.es[0]);
  const back = main.getByRole("link", { name: esDictionary.caseStudy.backToProjects });
  await expect(back).toBeVisible();
  await expect(page).toHaveTitle(esDictionary.head[HEAD_KEYS[study.slug]].title);
}

/**
 * Switches to EN with the language button and asserts the EN `h1` and title, with no reload
 * (a marker set on `window` before the click is still there).
 *
 * @param page - Hydrated page in ES.
 * @param study - Case study shown.
 */
async function expectEnglishWithoutReload(page: Page, study: CaseStudy): Promise<void> {
  await page.evaluate(() => {
    window.__noReload = true;
  });
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await expect(page.locator("h1")).toHaveText(study.title.en);
  await expect(page).toHaveTitle(enDictionary.head[HEAD_KEYS[study.slug]].title);
  expect(await page.evaluate(() => window.__noReload), "no reload on switch").toBe(true);
}

for (const viewport of VIEWPORTS) {
  const size = `${viewport.width}x${viewport.height}`;
  test.describe(`AC-006-07 hydration of a case study at ${size}`, () => {
    test.use({ viewport });

    for (const study of caseStudies) {
      test(`AC-006-07 ${study.slug} with ES stored: ES copy, same h1, no fallback`, async ({
        context,
        page
      }) => {
        await seedStorage(context, { [LANGUAGE_STORAGE_KEY]: "es" });
        await context.addInitScript(installLoadingProbe, LOADING_TEXTS);
        const guard = attachConsoleGuard(page);

        await hydrateInSteps(page, study);
        await expectSpanishCopy(page, study);
        expect(await headingSurvived(page), "same h1 node after hydration").toBe(true);
        await page.waitForFunction(() => window.__caseStudyProbe?.done === true);
        const probe = await page.evaluate(() => window.__caseStudyProbe as LoadingProbe);
        expect(probe.loadingSeen, '"Loading..." never visible').toBe(false);
        expect(guard.errors, "after hydration (React #418/#423/#425 included)").toEqual([]);

        await expectEnglishWithoutReload(page, study);
        expect(guard.errors, "after the language switch").toEqual([]);
      });
    }
  });
}

/**
 * Lists the elements intersecting the viewport whose computed `opacity` is 0 or whose
 * transform has a non-zero `translateY`. It runs in the page.
 *
 * @returns One description per offending element.
 */
function findHiddenOrShiftedInView(): string[] {
  const offenders: string[] = [];
  for (const element of Array.from(document.body.querySelectorAll("*"))) {
    const rect = element.getBoundingClientRect();
    const inView =
      rect.bottom > 0 &&
      rect.top < window.innerHeight &&
      rect.right > 0 &&
      rect.left < window.innerWidth;
    if (!inView) {
      continue;
    }
    const style = window.getComputedStyle(element);
    const transform = style.transform;
    const translateY = transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m42;
    if (style.opacity === "0" || translateY !== 0) {
      const name = `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ""}`;
      offenders.push(`${name} opacity=${style.opacity} transform=${transform}`);
    }
  }
  return offenders;
}

/**
 * Scrolls from the top to `scrollHeight` in steps of half a viewport, waiting after each step,
 * and collects the offenders seen at every step.
 *
 * @param page - Hydrated page.
 * @returns Offenders prefixed with the scroll offset where they were seen.
 */
async function scanWhileScrolling(page: Page): Promise<string[]> {
  const { scrollHeight, step } = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    step: Math.floor(window.innerHeight / 2)
  }));
  const found: string[] = [];
  for (let offset = 0; offset <= scrollHeight; offset += step) {
    await page.evaluate((y) => window.scrollTo(0, y), offset);
    await page.waitForTimeout(SCROLL_SETTLE_MS);
    const offenders = await page.evaluate(findHiddenOrShiftedInView);
    found.push(...offenders.map((offender) => `y=${offset}: ${offender}`));
  }
  return found;
}

test.describe("AC-006-13 reduced motion on the case study pages", () => {
  test.use({ viewport: DESKTOP_VIEWPORT, reducedMotion: "reduce" });

  for (const study of caseStudies) {
    test(`AC-006-13 ${study.slug}: nothing in view is transparent or shifted`, async ({ page }) => {
      await page.goto(pathOf(study));
      await waitForHydration(page, ["h1"]);
      await page.waitForLoadState("load");

      expect(await scanWhileScrolling(page), "opacity 0 or translateY != 0 in view").toEqual([]);
    });
  }
});
