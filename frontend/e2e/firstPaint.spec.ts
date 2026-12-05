import { expect, test, type Page } from "@playwright/test";
import { THEME_STORAGE_KEY, seedStorage } from "./support/storage";

/** Entry module: held back so only the pre-rendered HTML, the CSS and the inline script run. */
const ENTRY_MODULE = "**/assets/index-*.js";

const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 1280, height: 720 }
] as const;

const MOTION_PREFERENCES = ["no-preference", "reduce"] as const;

/** Computed first-paint style of the hero `h1`. */
interface HeadingStyle {
  opacity: string;
  transform: string;
}

/**
 * Holds every request for the entry module until the test ends ("module request held back",
 * plan §1.8): the held route is never continued, so React never runs in these tests.
 *
 * @param page - Page of the test, before navigation.
 * @returns Promise that resolves once the route is registered.
 */
async function holdEntryModule(page: Page): Promise<void> {
  await page.route(ENTRY_MODULE, () => new Promise<void>(() => undefined));
}

/**
 * Reads the computed opacity and transform of the hero `h1`.
 *
 * @param page - Page with the pre-rendered DOM parsed.
 * @returns The computed style values.
 */
async function readHeadingStyle(page: Page): Promise<HeadingStyle> {
  return page.locator("#home h1").evaluate((heading) => {
    const style = window.getComputedStyle(heading);
    return { opacity: style.opacity, transform: style.transform };
  });
}

for (const viewport of VIEWPORTS) {
  test.describe(`AC-004-14 first paint of / at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    for (const reducedMotion of MOTION_PREFERENCES) {
      test(`AC-004-14 light stored, module held, ${reducedMotion}: theme-light, h1 shown`, async ({
        context,
        page
      }) => {
        await page.emulateMedia({ reducedMotion });
        await seedStorage(context, { [THEME_STORAGE_KEY]: "light" });
        await holdEntryModule(page);

        // A held module script delays DOMContentLoaded, so wait for the parsed hero instead.
        await page.goto("/", { waitUntil: "commit" });
        await page.waitForSelector("#home h1", { state: "attached" });
        await expect(page.locator("html"), "theme before any module runs").toHaveClass(
          /theme-light/
        );
        await expect(page.locator("#home h1")).toBeVisible();
        const fiberKeys = await page
          .locator("#home h1")
          .evaluate((heading) => Object.keys(heading).filter((key) => key.startsWith("__react")));
        expect(fiberKeys, "React has not run (module held back)").toEqual([]);
        expect(await readHeadingStyle(page)).toEqual({ opacity: "1", transform: "none" });
      });
    }
  });
}
