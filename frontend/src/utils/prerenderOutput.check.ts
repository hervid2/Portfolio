/**
 * Content check of the built site (spec 004 US-05, NFR-005, plan §1.7).
 *
 * Reads `frontend/dist/` after `npm run build`. It is not part of `npm test`: the `.check.ts`
 * suffix is only picked up by `vitest.prerender.config.ts` (`npm run check:prerender`), which
 * CI runs right after "Build".
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { HERO_NAME } from "@/components/sections/HeroIntro";
import { ROUTES, type AppRoute } from "@/data/routes";
import { enDictionary } from "@/i18n/en";
import { collapseWhitespace, extractRootText, getPrimaryText } from "@/utils/prerenderContent";

/** `frontend/`; resolved from a string because jsdom replaces the global `URL` class. */
const FRONTEND_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DIST_DIR = `${resolve(FRONTEND_DIR, "dist")}/`;
const SOURCE_INDEX = resolve(FRONTEND_DIR, "index.html");

/** NFR-002 budget: spec 000 baseline 96.62 kB gzip + 10 %, in bytes (Vite's kB = 1000 B). */
const INITIAL_JS_BUDGET_BYTES = 106_280;

/** The lazy section chunks that must stay out of the initial load (AC-004-16). */
const LAZY_SECTIONS = ["PortfolioSection", "AboutSection", "ContactSection"] as const;

/** Home head copy fixed verbatim by AC-004-30 (it lives in `App.tsx`, not in a dictionary). */
const HOME_TITLE = "Hernán David Cardona | Full-stack Developer";
const HOME_DESCRIPTION =
  "Portfolio of Hernán David Cardona, full-stack developer focused on modern web solutions.";

/** Expected head copy per route (AC-004-30). */
const EXPECTED_HEAD: Record<AppRoute["id"], { title: string; description: string }> = {
  home: { title: HOME_TITLE, description: HOME_DESCRIPTION },
  notFound: {
    title: enDictionary.head.notFound.title,
    description: enDictionary.notFound.message
  }
};

/**
 * Markup React streams for a Suspense boundary that was not resolved when the HTML was written
 * (spec E2): the fallback template, the hidden completed segment, the inline swap script and
 * the fallback copy from the EN dictionary.
 */
const UNRESOLVED_SUSPENSE_MARKERS = [
  '<template id="B:',
  'hidden id="S:',
  "$RC(",
  enDictionary.common.loading
] as const;

/** Inline `opacity: 0` (also `0.0`) in a `style` attribute. */
const INLINE_OPACITY_ZERO = /(^|;)\s*opacity\s*:\s*0(\.0+)?\s*(;|$)/i;

/**
 * Reads a file from `dist/` as UTF-8.
 *
 * @param file - Path relative to `dist/`, without a leading slash.
 * @returns The file content.
 */
function readDist(file: string): string {
  return readFileSync(`${DIST_DIR}${file}`, "utf8");
}

/**
 * Parses an HTML document with the jsdom parser (no scripts run).
 *
 * @param html - A full HTML document.
 * @returns The parsed document.
 */
function parseHtml(html: string): Document {
  return new DOMParser().parseFromString(html, "text/html");
}

/**
 * Lists the asset URLs the initial load of a page fetches: the module script and the
 * `modulepreload` links (the `docs/architecture/overview.md` method).
 *
 * @param page - The parsed page.
 * @returns Root-relative asset URLs.
 */
function getInitialScripts(page: Document): string[] {
  const selector = 'script[type="module"][src], link[rel="modulepreload"][href]';
  return [...page.querySelectorAll(selector)].map(
    (element) => element.getAttribute("src") ?? element.getAttribute("href") ?? ""
  );
}

/**
 * Lists the `<title>` elements of a page, leaving out SVG titles (icon labels).
 *
 * @param page - The parsed page.
 * @returns The document titles.
 */
function getDocumentTitles(page: Document): Element[] {
  return [...page.querySelectorAll("title")].filter((title) => title.closest("svg") === null);
}

/**
 * Lists an element and every ancestor whose inline style sets `opacity: 0`.
 *
 * @param element - The element to start from.
 * @returns The hidden elements, nearest first.
 */
function findInlineHidden(element: Element): Element[] {
  const hidden: Element[] = [];
  for (let node: Element | null = element; node !== null; node = node.parentElement) {
    if (INLINE_OPACITY_ZERO.test(node.getAttribute("style") ?? "")) {
      hidden.push(node);
    }
  }
  return hidden;
}

/**
 * Parses the built home page.
 *
 * @returns The parsed `dist/index.html`.
 */
function readHomePage(): Document {
  return parseHtml(readDist("index.html"));
}

/**
 * Lists the `content` of every `meta[name="robots"]` in a built file.
 *
 * @param file - Path relative to `dist/`.
 * @returns The robots directives, in document order.
 */
function readRobots(file: string): string[] {
  const metas = parseHtml(readDist(file)).querySelectorAll('meta[name="robots"]');
  return [...metas].map((meta) => meta.getAttribute("content") ?? "");
}

describe("AC-004-02 build output", () => {
  for (const route of ROUTES) {
    it(`AC-004-02 ${route.id}: dist/${route.outputFile} exists with a non-empty #root`, () => {
      expect(existsSync(`${DIST_DIR}${route.outputFile}`)).toBe(true);
      const root = parseHtml(readDist(route.outputFile)).getElementById("root");
      expect(root?.getAttribute("data-route")).toBe(route.id);
      expect(root?.children.length ?? 0).toBeGreaterThan(0);
    });

    it(`AC-004-02 ${route.id}: hashed client module script and stylesheet tags`, () => {
      const page = parseHtml(readDist(route.outputFile));
      const script = page.querySelector('script[type="module"]')?.getAttribute("src");
      const style = page.querySelector('link[rel="stylesheet"]')?.getAttribute("href");
      expect(script).toMatch(/^\/assets\/index-[\w-]{6,}\.js$/);
      expect(style).toMatch(/^\/assets\/index-[\w-]{6,}\.css$/);
    });
  }
});

describe("AC-004-04 hero h1 in dist/index.html", () => {
  it("AC-004-04 the hero name is in an h1 with no inline transform", () => {
    const heading = [...readHomePage().querySelectorAll("h1")].find(
      (element) => collapseWhitespace(element.textContent ?? "") === HERO_NAME
    );
    expect(heading, `no h1 with "${HERO_NAME}"`).toBeDefined();
    expect(heading?.getAttribute("style") ?? "").not.toMatch(/transform/i);
  });

  it("AC-004-04 neither the h1 nor any ancestor has an inline opacity: 0", () => {
    const heading = readHomePage().querySelector("h1");
    expect(heading).not.toBeNull();
    expect(heading ? findInlineHidden(heading).map((node) => node.outerHTML) : []).toEqual([]);
  });

  it('AC-004-04 <html lang="en"> is set', () => {
    expect(readHomePage().documentElement.getAttribute("lang")).toBe("en");
  });
});

describe("AC-004-05 primary text in #root", () => {
  for (const route of ROUTES) {
    describe(`AC-004-05 route ${route.id} (dist/${route.outputFile})`, () => {
      for (const text of getPrimaryText(route.id)) {
        it(`AC-004-05 ${route.id}: "${text}"`, () => {
          const rootText = extractRootText(readDist(route.outputFile));
          const found = rootText.includes(collapseWhitespace(text));
          expect(found, `route "${route.id}" is missing "${text}" in #root`).toBe(true);
        });
      }
    });
  }
});

describe("AC-004-06 no unresolved Suspense boundary in the built HTML (E2)", () => {
  for (const route of ROUTES) {
    it(`AC-004-06 ${route.id}: dist/${route.outputFile} has no Suspense fallback markup`, () => {
      const html = readDist(route.outputFile);
      const found = UNRESOLVED_SUSPENSE_MARKERS.filter((marker) => html.includes(marker));
      const message = `route "${route.id}" has unresolved Suspense markup: ${found.join(", ")}`;
      expect(found, message).toEqual([]);
    });
  }
});

describe("AC-004-30 one title and one meta description per file", () => {
  for (const route of ROUTES) {
    it(`AC-004-30 ${route.id}: exactly one <title> and one description with the copy`, () => {
      const page = parseHtml(readDist(route.outputFile));
      const titles = getDocumentTitles(page);
      const descriptions = page.querySelectorAll('meta[name="description"]');
      expect(titles.map((title) => title.textContent)).toEqual([EXPECTED_HEAD[route.id].title]);
      expect([...descriptions].map((meta) => meta.getAttribute("content"))).toEqual([
        EXPECTED_HEAD[route.id].description
      ]);
    });
  }

  it("AC-004-30 noindex only in 404.html", () => {
    expect(readRobots("404.html")).toEqual(["noindex"]);
    expect(readRobots("index.html").some((content) => content.includes("noindex"))).toBe(false);
  });

  it("AC-004-30 the source frontend/index.html has no static title or meta description", () => {
    const source = parseHtml(readFileSync(SOURCE_INDEX, "utf8"));
    expect(getDocumentTitles(source)).toHaveLength(0);
    expect(source.querySelectorAll('meta[name="description"]')).toHaveLength(0);
  });
});

describe("AC-004-16 initial JS budget and lazy chunks", () => {
  it("AC-004-16 initial JS referenced by dist/index.html is < 106.28 kB gzip", () => {
    const scripts = getInitialScripts(parseHtml(readDist("index.html")));
    expect(scripts.length).toBeGreaterThan(0);
    const bytes = scripts.reduce(
      (total, src) => total + gzipSync(readFileSync(`${DIST_DIR}${src.slice(1)}`)).length,
      0
    );
    expect(bytes).toBeLessThan(INITIAL_JS_BUDGET_BYTES);
  });

  for (const section of LAZY_SECTIONS) {
    it(`AC-004-16 ${section} is a separate chunk not referenced by index.html`, () => {
      const pattern = new RegExp(`^${section}-[\\w-]+\\.js$`);
      const chunks = readdirSync(`${DIST_DIR}assets`).filter((file) => pattern.test(file));
      expect(chunks).toHaveLength(1);
      expect(readDist("index.html")).not.toContain(chunks[0]);
    });
  }
});
