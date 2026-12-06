import { expect, test, type Page } from "@playwright/test";
import { enDictionary } from "../src/i18n/en";
import { esDictionary } from "../src/i18n/es";
import type { AppDictionary, Language } from "../src/types/i18n";
import { attachConsoleGuard } from "./support/consoleGuard";
import {
  LANGUAGE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  seedStorage,
  type StoredPreferences
} from "./support/storage";

/** What the first-paint probe records from document start until 2 s after `load`. */
interface HydrationProbe {
  loadingSeen: boolean;
  themeLightRemoved: boolean;
  done: boolean;
}

declare global {
  interface Window {
    __hydrationProbe?: HydrationProbe;
  }
}

/** One stored-preference case of AC-004-11. */
interface HydrationScenario {
  name: string;
  preferences: StoredPreferences;
  language: Language;
  isLight: boolean;
}

const DICTIONARIES: Record<Language, AppDictionary> = { en: enDictionary, es: esDictionary };

const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 1280, height: 720 }
] as const;

const SCENARIOS: readonly HydrationScenario[] = [
  { name: "no stored preference", preferences: {}, language: "en", isLight: false },
  {
    name: "portfolio-language=es stored",
    preferences: { [LANGUAGE_STORAGE_KEY]: "es" },
    language: "es",
    isLight: false
  },
  {
    name: "portfolio-theme=light stored",
    preferences: { [THEME_STORAGE_KEY]: "light" },
    language: "en",
    isLight: true
  }
];

/** The Suspense fallback text in both languages (K-09); neither may ever be visible. */
const LOADING_TEXTS = [enDictionary.common.loading, esDictionary.common.loading];

/** JS property set on pre-rendered nodes before hydration, to prove node identity (b). */
const PRERENDER_TAG = "__e2ePrerendered";

/** Selectors of the pre-rendered nodes whose identity must survive hydration. */
const TAGGED_SELECTORS = ["h1", "#portfolio"];

/**
 * Init script: samples the visible text every 50 ms for the "Loading..." fallback and watches
 * `<html>` for a removal of `theme-light`, from document start until 2 s after `load`.
 * It runs in the page, so it uses no outer variables.
 *
 * @param loadingTexts - Fallback texts to look for.
 */
function installFirstPaintProbe(loadingTexts: string[]): void {
  const probe = { loadingSeen: false, themeLightRemoved: false, done: false };
  window.__hydrationProbe = probe;
  const html = document.documentElement;
  new MutationObserver((records) => {
    for (const record of records) {
      const hadLight = (record.oldValue ?? "").split(/\s+/).includes("theme-light");
      if (record.target === html && hadLight && !html.classList.contains("theme-light")) {
        probe.themeLightRemoved = true;
      }
    }
  }).observe(document, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class"],
    attributeOldValue: true
  });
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

/** Entry module: held so the pre-rendered DOM can be tagged before React hydrates it. */
const ENTRY_MODULE = "**/assets/index-*.js";

/**
 * Lazy section chunks: held until the mount effects have run, so the stored language is
 * applied while the Suspense boundary is still dehydrated (R-8, plan R-P2), as on a slow link.
 */
const SECTION_CHUNKS = "**/assets/*Section-*.js";

/** Time given to the mount effects after the shell hydrates, before the chunks load. */
const MOUNT_EFFECTS_WINDOW_MS = 500;

/**
 * Holds back the module requests matching a pattern until the returned function is called
 * ("module request held back", plan §1.8).
 *
 * @param page - Page of the test, before navigation.
 * @param pattern - URL glob of the held requests.
 * @returns Function that lets the held requests continue.
 */
async function holdModules(page: Page, pattern: string): Promise<() => void> {
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(pattern, async (route) => {
    await released;
    await route.continue();
  });
  return release;
}

/**
 * Tags the pre-rendered `h1` and `#portfolio` nodes with a JS property.
 *
 * @param page - Page with the pre-rendered DOM parsed and the entry module held.
 * @returns Number of nodes tagged.
 */
async function tagPrerenderedNodes(page: Page): Promise<number> {
  return page.evaluate(
    ([selectors, tag]) => {
      const nodes = selectors.map((selector) => document.querySelector(selector));
      nodes.forEach((node) => node && Reflect.set(node, tag, true));
      return nodes.filter(Boolean).length;
    },
    [TAGGED_SELECTORS, PRERENDER_TAG] as const
  );
}

/**
 * Counts the tagged nodes still connected in the DOM under the same selectors.
 *
 * @param page - Hydrated page.
 * @returns Number of selectors whose current node still carries the tag.
 */
async function countSurvivingNodes(page: Page): Promise<number> {
  return page.evaluate(
    ([selectors, tag]) =>
      selectors.filter((selector) => {
        const node = document.querySelector(selector);
        return node !== null && Reflect.get(node, tag) === true;
      }).length,
    [TAGGED_SELECTORS, PRERENDER_TAG] as const
  );
}

/**
 * Waits until React owns the nodes under the given selectors (a fiber key is attached).
 *
 * @param page - Page whose entry module was released.
 * @param selectors - Selectors of the nodes to wait for.
 * @returns Promise that resolves once every node is hydrated.
 */
async function waitForHydration(page: Page, selectors: readonly string[]): Promise<void> {
  await page.waitForFunction((targets) => {
    return targets.every((selector) => {
      const node = document.querySelector(selector);
      return node !== null && Object.keys(node).some((key) => key.startsWith("__reactFiber$"));
    });
  }, selectors);
}

/**
 * Reads the head and layout facts checked by (f) and (g).
 *
 * @param page - Hydrated page.
 * @returns Title and meta description counts, and whether the page scrolls sideways.
 */
async function readHeadAndLayout(
  page: Page
): Promise<{ titles: number; descriptions: number; scrollsSideways: boolean }> {
  return page.evaluate(() => ({
    titles: document.head.querySelectorAll("title").length,
    descriptions: document.head.querySelectorAll('meta[name="description"]').length,
    scrollsSideways: document.documentElement.scrollWidth > document.documentElement.clientWidth
  }));
}

/**
 * Asserts (d): with `light` stored, `<html>` kept `theme-light` throughout, storage still
 * holds `"light"` and the toggle shows its light-state label; otherwise the page stays dark.
 *
 * @param page - Hydrated page after the probe window.
 * @param scenario - Current scenario.
 * @param probe - Probe record.
 */
async function expectThemeKept(
  page: Page,
  scenario: HydrationScenario,
  probe: HydrationProbe
): Promise<void> {
  const navbar = DICTIONARIES[scenario.language].navbar;
  const html = page.locator("html");
  if (!scenario.isLight) {
    await expect(html).not.toHaveClass(/theme-light/);
    await expect(page.getByRole("button", { name: navbar.switchToLight })).toBeVisible();
    return;
  }
  expect(probe.themeLightRemoved).toBe(false);
  await expect(html).toHaveClass(/theme-light/);
  const stored = await page.evaluate((key) => window.localStorage.getItem(key), THEME_STORAGE_KEY);
  expect(stored).toBe("light");
  await expect(page.getByRole("button", { name: navbar.switchToDark })).toBeVisible();
}

/**
 * Asserts (e): the language toggle switches the hero role and the theme toggle flips the
 * `theme-light` class and its own label after hydration.
 *
 * @param page - Hydrated page.
 * @param scenario - Current scenario.
 */
async function expectTogglesWork(page: Page, scenario: HydrationScenario): Promise<void> {
  const other: Language = scenario.language === "en" ? "es" : "en";
  await page.getByRole("button", { name: other.toUpperCase(), exact: true }).click();
  const hero = page.locator("#home");
  await expect(hero.getByText(DICTIONARIES[other].hero.role, { exact: true })).toBeVisible();

  const navbar = DICTIONARIES[other].navbar;
  const before = scenario.isLight ? navbar.switchToDark : navbar.switchToLight;
  const after = scenario.isLight ? navbar.switchToLight : navbar.switchToDark;
  await page.getByRole("button", { name: before }).click();
  const html = page.locator("html");
  await (scenario.isLight
    ? expect(html).not.toHaveClass(/theme-light/)
    : expect(html).toHaveClass(/theme-light/));
  await expect(page.getByRole("button", { name: after })).toBeVisible();
}

for (const viewport of VIEWPORTS) {
  test.describe(`AC-004-11 hydration of / at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    for (const scenario of SCENARIOS) {
      test(`AC-004-11 ${scenario.name}: no errors, nodes kept, no fallback, state kept`, async ({
        context,
        page
      }) => {
        await seedStorage(context, scenario.preferences);
        await context.addInitScript(installFirstPaintProbe, LOADING_TEXTS);
        const guard = attachConsoleGuard(page);
        const releaseEntry = await holdModules(page, ENTRY_MODULE);
        const releaseSections = await holdModules(page, SECTION_CHUNKS);

        await page.goto("/", { waitUntil: "commit" });
        await page.waitForSelector("#portfolio", { state: "attached" });
        expect(await tagPrerenderedNodes(page), "(b) pre-rendered nodes tagged").toBe(2);
        await (scenario.isLight
          ? expect(page.locator("html"), "(d) first paint").toHaveClass(/theme-light/)
          : expect(page.locator("html")).not.toHaveClass(/theme-light/));

        releaseEntry();
        await waitForHydration(page, ["h1"]);
        await page.waitForTimeout(MOUNT_EFFECTS_WINDOW_MS);
        releaseSections();
        await waitForHydration(page, TAGGED_SELECTORS);
        const role = DICTIONARIES[scenario.language].hero.role;
        await expect(page.locator("#home").getByText(role, { exact: true })).toBeVisible();
        await page.waitForFunction(() => window.__hydrationProbe?.done === true);
        const probe = await page.evaluate(() => window.__hydrationProbe as HydrationProbe);

        expect(await countSurvivingNodes(page), "(b)/(c) same nodes after hydration").toBe(2);
        expect(probe.loadingSeen, '(c) "Loading..." never visible').toBe(false);
        await expectThemeKept(page, scenario, probe);
        const facts = await readHeadAndLayout(page);
        expect(facts.titles, "(f) one <title>").toBe(1);
        expect(facts.descriptions, "(f) one meta description").toBe(1);
        expect(facts.scrollsSideways, "(g) no horizontal scroll").toBe(false);
        expect(guard.errors, "(a) after hydration (React #418/#423/#425 included)").toEqual([]);

        await expectTogglesWork(page, scenario);
        expect(guard.errors, "(a) after the toggles").toEqual([]);
      });
    }
  });
}

/**
 * Wide fallback fonts for (g): Verdana on Windows / macOS, DejaVu Sans on Linux CI. Both are
 * wider than Segoe UI or Roboto, which left the 360 px navbar only 1-3 px to spare (T-18a).
 */
const WIDE_FONT_CSS = '*{font-family:Verdana,"DejaVu Sans",sans-serif !important}';

/** Both navbar variants: the home navbar and the minimal one of the not-found page. */
const WIDE_FONT_ROUTES = ["/", "/does-not-exist"] as const;

test.describe("AC-004-11 (g) no horizontal scroll at 360x640 with a wide font", () => {
  test.use({ viewport: VIEWPORTS[0] });

  for (const route of WIDE_FONT_ROUTES) {
    test(`AC-004-11 (g) ${route}: the navbar fits with a wide fallback font`, async ({ page }) => {
      await page.goto(route);
      await waitForHydration(page, ["h1"]);
      await page.addStyleTag({ content: WIDE_FONT_CSS });
      await expect(page.locator("header button").first()).toHaveCSS("font-family", /Verdana/);

      const facts = await readHeadAndLayout(page);
      expect(facts.scrollsSideways, "(g) no horizontal scroll with a wide font").toBe(false);
    });
  }
});
