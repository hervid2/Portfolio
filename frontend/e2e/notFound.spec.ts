import { expect, test, type Page } from "@playwright/test";
import { enDictionary } from "../src/i18n/en";
import { esDictionary } from "../src/i18n/es";
import { LANGUAGE_STORAGE_KEY, seedStorage } from "./support/storage";

/** Unknown path served by the preview middleware with the not-found page (plan §1.6). */
const UNKNOWN_PATH = "/does-not-exist";

const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 1280, height: 720 }
] as const;

/**
 * Waits until React owns the page `h1` and `<html lang>` matches the expected language.
 *
 * @param page - Page after navigation.
 * @param language - Expected `<html lang>` value.
 * @returns Promise that resolves once the page is hydrated in that language.
 */
async function waitForHydratedPage(page: Page, language: string): Promise<void> {
  await page.waitForFunction((lang) => {
    const heading = document.querySelector("h1");
    const hydrated =
      heading !== null && Object.keys(heading).some((key) => key.startsWith("__reactFiber$"));
    return hydrated && document.documentElement.lang === lang;
  }, language);
}

/**
 * Tells whether the document scrolls sideways.
 *
 * @param page - Loaded page.
 * @returns `true` when `scrollWidth` exceeds `clientWidth` on `<html>`.
 */
async function scrollsSideways(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
}

for (const viewport of VIEWPORTS) {
  test.describe(`AC-004-13 not-found page at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    test("AC-004-13 unknown path → 404, NF-01 title, NF-02 heading, noindex, NF-04 to /", async ({
      page
    }) => {
      const response = await page.goto(UNKNOWN_PATH);
      expect(response?.status(), "status of the unknown path").toBe(404);
      await waitForHydratedPage(page, "en");

      await expect(page).toHaveTitle(enDictionary.head.notFound.title);
      const heading = page.getByRole("heading", { level: 1 });
      await expect(heading).toHaveText(enDictionary.notFound.heading);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
      expect(await scrollsSideways(page), "no horizontal scroll").toBe(false);

      await page.getByRole("link", { name: enDictionary.notFound.homeLink }).click();
      await expect(page).toHaveURL(/\/$/);
      await expect(page.locator("#home")).toBeVisible();
    });

    test("AC-004-13 es stored → NF-02 ES after hydration, no horizontal scroll", async ({
      context,
      page
    }) => {
      await seedStorage(context, { [LANGUAGE_STORAGE_KEY]: "es" });
      const response = await page.goto(UNKNOWN_PATH);
      expect(response?.status(), "status of the unknown path").toBe(404);
      await waitForHydratedPage(page, "es");

      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        esDictionary.notFound.heading
      );
      await expect(
        page.getByRole("link", { name: esDictionary.notFound.homeLink })
      ).toHaveAttribute("href", "/");
      expect(await scrollsSideways(page), "no horizontal scroll").toBe(false);
    });
  });
}
