import { expect, test, type Locator, type Page } from "@playwright/test";
import { caseStudies, findCaseStudy } from "../src/data/caseStudies";
import { projects } from "../src/data/projects";
import { enDictionary } from "../src/i18n/en";
import { esDictionary } from "../src/i18n/es";
import type { CaseStudy } from "../src/types/caseStudy";
import { settleInView, waitForHydration } from "./support/contrast";
import { LANGUAGE_STORAGE_KEY, seedStorage } from "./support/storage";

/** Viewports of the card navigation checks (AC-006-04). */
const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 1280, height: 720 }
] as const;

/** Narrow viewport of the overflow checks (AC-006-08). */
const NARROW_VIEWPORT = { width: 360, height: 640 } as const;

/** FlyWorkFlow case study, used by the URL variant and way-back checks. */
const FLYWORKFLOW = findCaseStudy("flyworkflow");

/** Request paths that must serve the not-found page (AC-006-11, AC-006-20, DEBT-038). */
const NOT_FOUND_PATHS = [
  "/case-studies/unknown",
  "/case-studies",
  "/case-studies/",
  "/case-studies/FlyWorkFlow"
] as const;

/**
 * Escapes the characters that have a meaning in a regular expression.
 *
 * @param text - Literal text.
 * @returns Text safe to embed in a `RegExp` source.
 */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Reads the card title of the project a case study belongs to (`Project.caseStudySlug`).
 *
 * @param study - Case study record.
 * @returns The project title shown on the card.
 */
function projectTitleOf(study: CaseStudy): string {
  const project = projects.find((candidate) => candidate.caseStudySlug === study.slug);
  if (!project) {
    throw new Error(`No project links to the case study "${study.slug}"`);
  }
  return project.title;
}

/**
 * Finds, inside `#portfolio`, the card link of a case study by its accessible name: it starts
 * with CS-01 and contains the project title (CL-04).
 *
 * @param page - Home page.
 * @param study - Case study record.
 * @param label - CS-01 in the active language.
 * @returns Locator of the card link.
 */
function caseStudyCardLink(page: Page, study: CaseStudy, label: string): Locator {
  const name = new RegExp(`^${escapeRegExp(label)}.*${escapeRegExp(projectTitleOf(study))}`);
  return page.locator("#portfolio").getByRole("link", { name });
}

/**
 * Reads the current URL path of the page.
 *
 * @param page - Loaded page.
 * @returns `location.pathname` as seen by Playwright.
 */
function pathnameOf(page: Page): string {
  return new URL(page.url()).pathname;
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

/**
 * Opens home in EN, waits for hydration and brings a case study card link into view.
 *
 * @param page - Fresh page.
 * @param study - Case study record.
 * @returns The settled card link.
 */
async function openSettledCardLink(page: Page, study: CaseStudy): Promise<Locator> {
  await page.goto("/");
  await waitForHydration(page, "en");
  const link = caseStudyCardLink(page, study, enDictionary.caseStudy.readCaseStudy);
  await settleInView(link);
  return link;
}

/**
 * Checks that the page is the case study's route with its EN title as the H1.
 *
 * @param page - Page after the navigation.
 * @param study - Case study record.
 */
async function expectCaseStudyPage(page: Page, study: CaseStudy): Promise<void> {
  await expect.poll(() => pathnameOf(page)).toBe(`/case-studies/${study.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(study.title.en);
}

for (const viewport of VIEWPORTS) {
  test.describe(`AC-006-04 card link at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    for (const study of caseStudies) {
      test(`AC-006-04 ${study.slug}: click → case study URL and H1`, async ({ page }) => {
        const link = await openSettledCardLink(page, study);
        await link.click();
        await expectCaseStudyPage(page, study);
      });

      test(`AC-006-04 ${study.slug}: focus + Enter → case study URL and H1`, async ({ page }) => {
        const link = await openSettledCardLink(page, study);
        await link.focus();
        await page.keyboard.press("Enter");
        await expectCaseStudyPage(page, study);
      });
    }
  });
}

test.describe("AC-006-09 way back from a case study page", () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test("AC-006-09 CS-08 → /#portfolio, projects section top in view", async ({ page }) => {
    await page.goto("/case-studies/flyworkflow");
    await waitForHydration(page, "en");
    await page.getByRole("link", { name: enDictionary.caseStudy.backToProjects }).click();

    await expect.poll(() => pathnameOf(page)).toBe("/");
    await expect.poll(() => new URL(page.url()).hash).toBe("#portfolio");
    await waitForHydration(page, "en");
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const section = document.getElementById("portfolio");
            const top = section === null ? Number.NaN : section.getBoundingClientRect().top;
            return top >= -1 && top < window.innerHeight;
          }),
        { message: "top of #portfolio within [-1, innerHeight)" }
      )
      .toBe(true);
  });

  test("AC-006-09 navbar brand link → /", async ({ page }) => {
    await page.goto("/case-studies/flyworkflow");
    await waitForHydration(page, "en");
    await page.getByRole("banner").locator('a[href="/"]').click();
    await expect.poll(() => pathnameOf(page)).toBe("/");
    await expect(page.locator("#home")).toBeVisible();
  });
});

test.describe("AC-006-11 / AC-006-20 not-found paths", () => {
  for (const path of NOT_FOUND_PATHS) {
    test(`AC-006-11 / AC-006-20 ${path} → 404 and NF-02 heading`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status(), `status of ${path}`).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        enDictionary.notFound.heading
      );
    });
  }
});

test.describe("AC-006-20 URL variants of a case study", () => {
  for (const suffix of ["/", "/index.html"]) {
    test(`AC-006-20 /case-studies/flyworkflow${suffix} → 200, same H1`, async ({ page }) => {
      const response = await page.goto(`/case-studies/flyworkflow${suffix}`);
      expect(response?.status(), "status of the URL variant").toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(FLYWORKFLOW.title.en);
    });
  }
});

test.describe("AC-006-08 no horizontal scroll at 360x640", () => {
  test.use({ viewport: NARROW_VIEWPORT });

  for (const study of caseStudies) {
    for (const language of ["en", "es"] as const) {
      test(`AC-006-08 ${study.slug} ${language}: no horizontal scroll`, async ({
        context,
        page
      }) => {
        await seedStorage(context, { [LANGUAGE_STORAGE_KEY]: language });
        await page.goto(`/case-studies/${study.slug}`);
        await waitForHydration(page, language);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(study.title[language]);
        expect(await scrollsSideways(page), "no horizontal scroll").toBe(false);
      });
    }
  }

  test("AC-006-08 home es with the card action: no horizontal scroll", async ({
    context,
    page
  }) => {
    await seedStorage(context, { [LANGUAGE_STORAGE_KEY]: "es" });
    await page.goto("/");
    await waitForHydration(page, "es");
    await settleInView(caseStudyCardLink(page, FLYWORKFLOW, esDictionary.caseStudy.readCaseStudy));
    expect(await scrollsSideways(page), "no horizontal scroll").toBe(false);
  });
});

test.describe("AC-006-12 home does not load the case study chunk", () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test("AC-006-12 / scrolled to the footer requests no CaseStudyContent chunk", async ({
    page
  }) => {
    const chunkRequests: string[] = [];
    page.on("request", (request) => {
      if (/\/assets\/CaseStudyContent-[^/]*\.js$/.test(new URL(request.url()).pathname)) {
        chunkRequests.push(request.url());
      }
    });
    await page.goto("/");
    await waitForHydration(page, "en");
    // Every lazy home section is rendered before the footer: no case study chunk on the way down.
    await settleInView(page.locator("#about h2"));
    await settleInView(caseStudyCardLink(page, FLYWORKFLOW, enDictionary.caseStudy.readCaseStudy));
    await settleInView(page.locator("#contact h2"));
    await settleInView(page.locator("footer"));
    await page.waitForLoadState("load");
    expect(chunkRequests, "case study chunk requests from /").toEqual([]);
  });
});
