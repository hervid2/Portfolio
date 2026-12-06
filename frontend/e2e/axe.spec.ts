import { expect, test, type Page } from "@playwright/test";
import type { Language } from "../src/types/i18n";
import { injectAxe, scanPage, type AxeFinding } from "./support/axe";
import { LANGUAGE_STORAGE_KEY, THEME_STORAGE_KEY, seedStorage } from "./support/storage";

/** One route of AC-004-12 and the sections scanned one by one in view (baseline method). */
interface AxeRoute {
  name: string;
  path: string;
  sectionIds: readonly string[];
}

const ROUTES: readonly AxeRoute[] = [
  { name: "home", path: "/", sectionIds: ["home", "portfolio", "about", "contact"] },
  // The not-found page has no entry animation: one whole-document run covers it.
  { name: "not-found", path: "/does-not-exist", sectionIds: [] }
];

const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 1280, height: 720 }
] as const;

const THEMES = ["dark", "light"] as const;

const LANGUAGES: readonly Language[] = ["en", "es"];

/** Settle time after hydration before the first scan (baseline: 1.5 s). */
const SETTLE_MS = 1500;

/**
 * Waits until React owns the page `h1` and `<html lang>` matches the stored language, so axe
 * scans the hydrated page in the language of the combination.
 *
 * @param page - Page after navigation.
 * @param language - Stored language of the combination.
 * @returns Promise that resolves once the page is hydrated and settled.
 */
async function waitForHydratedPage(page: Page, language: Language): Promise<void> {
  await page.waitForFunction((lang) => {
    const heading = document.querySelector("h1");
    const hydrated =
      heading !== null && Object.keys(heading).some((key) => key.startsWith("__reactFiber$"));
    return hydrated && document.documentElement.lang === lang;
  }, language);
  await page.waitForTimeout(SETTLE_MS);
}

for (const route of ROUTES) {
  for (const viewport of VIEWPORTS) {
    test.describe(`AC-004-12 axe on ${route.name} at ${viewport.width}x${viewport.height}`, () => {
      test.use({ viewport });

      for (const theme of THEMES) {
        for (const language of LANGUAGES) {
          test(`AC-004-12 ${route.name} ${theme} ${language}: 0 serious, 0 critical`, async ({
            context,
            page
          }) => {
            await seedStorage(context, {
              [THEME_STORAGE_KEY]: theme,
              [LANGUAGE_STORAGE_KEY]: language
            });
            await page.goto(route.path);
            await waitForHydratedPage(page, language);
            await (theme === "light"
              ? expect(page.locator("html")).toHaveClass(/theme-light/)
              : expect(page.locator("html")).not.toHaveClass(/theme-light/));

            await injectAxe(page);
            const findings: AxeFinding[] = await scanPage(page, route.sectionIds);
            expect(findings, "serious / critical axe violations (no exclusions, D-3 = A)").toEqual(
              []
            );
          });
        }
      }
    });
  }
}
