import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { SITE_ORIGIN } from "../src/data/linkPreview";
import { enDictionary } from "../src/i18n/en";
import { esDictionary } from "../src/i18n/es";
import type { AppDictionary } from "../src/types/i18n";
import { LANGUAGE_STORAGE_KEY, seedStorage } from "./support/storage";

/** One head tag of AC-005-02: its selector and the attribute holding its value. */
interface HeadTagSpec {
  /** CSS selector inside `document.head`. */
  selector: string;
  /** Attribute read as the value; `null` reads the text content (the `<title>`). */
  attribute: string | null;
}

/** Every value found for one tag; exactly one entry is expected. */
type HeadTagValues = Record<string, string[]>;

/** Open Graph properties of AC-005-02, all EN and language-independent (ASM-005-01). */
const OG_PROPERTIES = [
  "og:title",
  "og:description",
  "og:url",
  "og:type",
  "og:site_name",
  "og:locale",
  "og:image",
  "og:image:alt",
  "og:image:width",
  "og:image:height"
] as const;

/** Link-preview tags that never change with the language: canonical, `og:*`, `twitter:card`. */
const PREVIEW_TAGS: readonly HeadTagSpec[] = [
  { selector: 'link[rel="canonical"]', attribute: "href" },
  ...OG_PROPERTIES.map((property) => ({
    selector: `meta[property="${property}"]`,
    attribute: "content"
  })),
  { selector: 'meta[name="twitter:card"]', attribute: "content" }
];

/** Title and meta description: the H-01 / H-02 copy of the active language. */
const COPY_TAGS: readonly HeadTagSpec[] = [
  { selector: "title", attribute: null },
  { selector: 'meta[name="description"]', attribute: "content" }
];

/** Every AC-005-02 tag. */
const ALL_TAGS: readonly HeadTagSpec[] = [...PREVIEW_TAGS, ...COPY_TAGS];

/** Canonical URL of the home route (CL-17). */
const HOME_URL = `${SITE_ORIGIN}/`;

/**
 * Reads the head tags from the live document, or from an HTML string parsed in the page.
 * The callback runs in the browser, so it uses no outer variables.
 *
 * @param page - Loaded page.
 * @param tags - Tags to read.
 * @param html - Raw HTML to parse instead of the live document; `null` reads the live one.
 * @returns Every value found per selector.
 */
async function readHeadTags(
  page: Page,
  tags: readonly HeadTagSpec[],
  html: string | null = null
): Promise<HeadTagValues> {
  return page.evaluate(
    ({ specs, source }) => {
      const doc = source === null ? document : new DOMParser().parseFromString(source, "text/html");
      const values: Record<string, string[]> = {};
      for (const { selector, attribute } of specs) {
        values[selector] = Array.from(doc.head.querySelectorAll(selector)).map((node) =>
          attribute === null ? (node.textContent ?? "") : (node.getAttribute(attribute) ?? "")
        );
      }
      return values;
    },
    { specs: tags, source: html }
  );
}

/**
 * Reads the head tags of the pre-rendered `/` as served (before any script runs).
 *
 * @param page - Any loaded page of the preview origin, used to parse the HTML.
 * @param request - Request context on the preview origin.
 * @returns Every value found per selector in the served HTML.
 */
async function readPrerenderedTags(page: Page, request: APIRequestContext): Promise<HeadTagValues> {
  const response = await request.get("/");
  expect(response.status(), "status of the pre-rendered /").toBe(200);
  return readHeadTags(page, ALL_TAGS, await response.text());
}

/**
 * Waits until React owns the page `h1` and `<html lang>` matches the expected language, then
 * two animation frames: Helmet writes the client head in a `requestAnimationFrame` after the
 * commit, so reading earlier would still see the pre-rendered tags.
 *
 * @param page - Page after navigation.
 * @param language - Expected `<html lang>` value.
 * @returns Promise that resolves once the page is hydrated and its head written.
 */
async function waitForHydratedPage(page: Page, language: string): Promise<void> {
  await page.waitForFunction((lang) => {
    const heading = document.querySelector("h1");
    const hydrated =
      heading !== null && Object.keys(heading).some((key) => key.startsWith("__reactFiber$"));
    return hydrated && document.documentElement.lang === lang;
  }, language);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      })
  );
}

/**
 * Asserts that every tag appears exactly once.
 *
 * @param values - Values read per selector.
 * @param when - Label of the moment checked, for the failure message.
 */
function expectOneOfEach(values: HeadTagValues, when: string): void {
  for (const [selector, found] of Object.entries(values)) {
    expect(found, `${when}: exactly one ${selector}`).toHaveLength(1);
  }
}

/**
 * Asserts the head of a hydrated `/`: one of each tag, the preview tags equal to the
 * pre-rendered EN ones, and the title / description of the active language.
 *
 * @param page - Hydrated page.
 * @param prerendered - Tags read from the served HTML.
 * @param dictionary - Dictionary of the active language.
 * @param when - Label of the moment checked.
 */
async function expectHydratedHead(
  page: Page,
  prerendered: HeadTagValues,
  dictionary: AppDictionary,
  when: string
): Promise<void> {
  await expect(page).toHaveTitle(dictionary.head.home.title);
  const live = await readHeadTags(page, ALL_TAGS);
  expectOneOfEach(live, when);
  for (const { selector } of PREVIEW_TAGS) {
    expect(live[selector], `${when}: ${selector} equals the pre-rendered EN value`).toEqual(
      prerendered[selector]
    );
  }
  expect(live['meta[name="description"]'], `${when}: H-02 description`).toEqual([
    dictionary.head.home.description
  ]);
}

test.describe("AC-005-05 link-preview tags after hydration", () => {
  test("AC-005-05 (a) fresh context: one of each tag, EN values, H-01 / H-02 EN", async ({
    page,
    request
  }) => {
    await page.goto("/");
    await waitForHydratedPage(page, "en");
    const prerendered = await readPrerenderedTags(page, request);
    expectOneOfEach(prerendered, "pre-rendered");
    expect(prerendered['meta[property="og:url"]'], "pre-rendered og:url").toEqual([HOME_URL]);

    await expectHydratedHead(page, prerendered, enDictionary, "(a) hydrated EN");
  });

  test("AC-005-05 (b) stored ES: title / description ES, preview tags unchanged", async ({
    context,
    page,
    request
  }) => {
    await seedStorage(context, { [LANGUAGE_STORAGE_KEY]: "es" });
    await page.goto("/");
    await waitForHydratedPage(page, "es");
    const prerendered = await readPrerenderedTags(page, request);

    await expectHydratedHead(page, prerendered, esDictionary, "(b) hydrated ES");
  });

  test("AC-005-05 (c) EN → ES with the language button: copy ES, one of each", async ({
    page,
    request
  }) => {
    await page.goto("/");
    await waitForHydratedPage(page, "en");
    const prerendered = await readPrerenderedTags(page, request);
    await expectHydratedHead(page, prerendered, enDictionary, "(c) before the switch");

    await page.getByRole("button", { name: "ES", exact: true }).click();
    await waitForHydratedPage(page, "es");
    await expectHydratedHead(page, prerendered, esDictionary, "(c) after the switch");
  });

  test("AC-005-05 (d) the og:image path answers 200 with an image type", async ({
    page,
    request
  }) => {
    await page.goto("/");
    await waitForHydratedPage(page, "en");
    const [imageUrl] = (await readHeadTags(page, PREVIEW_TAGS))['meta[property="og:image"]'];
    expect(imageUrl.startsWith(SITE_ORIGIN), "og:image is absolute on SITE_ORIGIN").toBe(true);

    const response = await request.get(new URL(imageUrl).pathname);
    expect(response.status(), "status of the og:image path").toBe(200);
    expect(response.headers()["content-type"]).toMatch(/^image\/(png|jpeg)$/);
  });

  test("AC-005-05 (e) query and hash ignored: og:url and canonical stay on SITE_ORIGIN", async ({
    page
  }) => {
    await page.goto("/?utm_source=test#portfolio");
    await waitForHydratedPage(page, "en");
    await expect(page).toHaveTitle(enDictionary.head.home.title);

    const live = await readHeadTags(page, PREVIEW_TAGS);
    expect(live['meta[property="og:url"]'], "(e) og:url").toEqual([HOME_URL]);
    expect(live['link[rel="canonical"]'], "(e) canonical href").toEqual([HOME_URL]);
  });
});
