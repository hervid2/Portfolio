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
import { caseStudies } from "@/data/caseStudies";
import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_PATH,
  OG_IMAGE_WIDTH,
  OG_LOCALE,
  OG_TYPE,
  SITE_ORIGIN,
  TWITTER_CARD,
  toAbsoluteUrl
} from "@/data/linkPreview";
import { ROUTES, findCaseStudySlug, isShareableRoute, type ShareableRoute } from "@/data/routes";
import { enDictionary } from "@/i18n/en";
import { readImageHeader } from "@/utils/imageHeader";
import { collapseWhitespace, extractRootText, getPrimaryText } from "@/utils/prerenderContent";

/** `frontend/`; resolved from a string because jsdom replaces the global `URL` class. */
const FRONTEND_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DIST_DIR = `${resolve(FRONTEND_DIR, "dist")}/`;
const SOURCE_INDEX = resolve(FRONTEND_DIR, "index.html");
const SOURCE_APP = resolve(FRONTEND_DIR, "src/App.tsx");
const SOURCE_NOT_FOUND = resolve(FRONTEND_DIR, "src/NotFoundPage.tsx");

/** NFR-002 budget: spec 000 baseline 96.62 kB gzip + 10 %, in bytes (Vite's kB = 1000 B). */
const INITIAL_JS_BUDGET_BYTES = 106_280;

/** The lazy section chunks that must stay out of the initial load (AC-004-16). */
const LAZY_SECTIONS = ["PortfolioSection", "AboutSection", "ContactSection"] as const;

/**
 * Expected head copy per route (AC-004-30): the same dictionary entry `RouteHead` reads, so
 * the check holds no copy literal (AC-005-06, C-05).
 */
const EXPECTED_HEAD = enDictionary.head;

/** Size cap of the Open Graph image (ASM-005-05: WhatsApp field limit, plan §0.1). */
const MAX_OG_IMAGE_BYTES = 300_000;

/** Selectors of the link-preview tags a non-shareable page must not have (AC-005-04). */
const PREVIEW_TAG_SELECTORS = [
  'meta[property^="og:"]',
  'meta[name^="og:"]',
  'meta[name^="twitter:"]',
  'link[rel="canonical"]'
] as const;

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

describe("AC-004-16 / AC-005-16 / AC-006-12 initial JS budget and lazy chunks", () => {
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

/** First run of ≥ 20 ASCII characters, so esbuild's escaping of non-ASCII cannot hide it. */
const ASCII_PROBE = /[A-Za-z0-9 ,.]{20,}/;

/**
 * Lists the JavaScript files in `dist/assets/` as root-relative URLs.
 *
 * @returns `/assets/<file>.js` URLs.
 */
function listAssetScripts(): string[] {
  const files = readdirSync(`${DIST_DIR}assets`).filter((file) => file.endsWith(".js"));
  return files.map((file) => `/assets/${file}`);
}

describe("AC-006-06 case study output files", () => {
  for (const route of ROUTES.filter((entry) => findCaseStudySlug(entry.id) !== null)) {
    it(`AC-006-06 ${route.id}: <html lang="en"> and og:image is the general image`, () => {
      const page = parseHtml(readDist(route.outputFile));
      expect(page.documentElement.getAttribute("lang")).toBe("en");
      expect(contentsOf(page, 'meta[property="og:image"]')).toEqual([toAbsoluteUrl(OG_IMAGE_PATH)]);
    });

    it(`AC-006-06 ${route.id}: no inline opacity: 0 in #root main or its ancestors`, () => {
      const main = parseHtml(readDist(route.outputFile)).querySelector("#root main");
      expect(main, `no #root main in ${route.outputFile}`).not.toBeNull();
      const descendants = main ? [...main.querySelectorAll("[style]")] : [];
      const hidden = [
        ...(main ? findInlineHidden(main) : []),
        ...descendants.filter((node) => INLINE_OPACITY_ZERO.test(node.getAttribute("style") ?? ""))
      ];
      expect(hidden.map((node) => node.outerHTML.slice(0, 120))).toEqual([]);
    });
  }
});

describe("AC-006-12 case study content is a lazy chunk", () => {
  it("AC-006-12 exactly one CaseStudyContent chunk, not referenced by dist/index.html", () => {
    const chunks = listAssetScripts().filter((src) =>
      /^\/assets\/CaseStudyContent-[\w-]+\.js$/.test(src)
    );
    expect(chunks).toHaveLength(1);
    expect(readDist("index.html")).not.toContain(chunks[0]?.slice("/assets/".length));
  });

  for (const record of caseStudies) {
    const probe = ASCII_PROBE.exec(record.problem.en[0] ?? "")?.[0] ?? "";

    it(`AC-006-12 ${record.slug}: the problem probe is only in one non-initial chunk`, () => {
      expect(probe.length).toBeGreaterThanOrEqual(20);
      const initial = getInitialScripts(readHomePage());
      const holders = listAssetScripts().filter((src) => readDist(src.slice(1)).includes(probe));
      expect(holders.filter((src) => initial.includes(src))).toEqual([]);
      expect(holders.filter((src) => !initial.includes(src))).toHaveLength(1);
    });
  }
});

/**
 * Builds the expected `og:*` values of a shareable route (AC-005-02): EN copy, absolute URLs.
 *
 * @param route - The shareable route.
 * @returns Property → expected content.
 */
function expectedOpenGraph(route: ShareableRoute): Record<string, string> {
  return {
    "og:title": EXPECTED_HEAD[route.id].title,
    "og:description": EXPECTED_HEAD[route.id].description,
    "og:url": toAbsoluteUrl(route.path),
    "og:type": OG_TYPE,
    "og:site_name": HERO_NAME,
    "og:locale": OG_LOCALE,
    "og:image": toAbsoluteUrl(route.preview.imagePath),
    "og:image:alt": route.preview.imageAlt,
    "og:image:width": String(OG_IMAGE_WIDTH),
    "og:image:height": String(OG_IMAGE_HEIGHT)
  };
}

/**
 * Reads the `content` of every tag of a page that matches a selector.
 *
 * @param page - Parsed page.
 * @param selector - CSS selector.
 * @returns The content values, in document order.
 */
function contentsOf(page: Document, selector: string): Array<string | null> {
  return [...page.querySelectorAll(selector)].map((tag) => tag.getAttribute("content"));
}

describe("AC-005-02 link-preview tags in the built HTML of each shareable route", () => {
  for (const route of ROUTES.filter(isShareableRoute)) {
    it(`AC-005-02 ${route.id}: one meta property per og tag, with the EN values`, () => {
      const page = parseHtml(readDist(route.outputFile));
      for (const [property, content] of Object.entries(expectedOpenGraph(route))) {
        expect(contentsOf(page, `meta[property="${property}"]`), property).toEqual([content]);
      }
      expect(page.querySelectorAll('meta[name^="og:"]')).toHaveLength(0);
    });

    it(`AC-005-02 ${route.id}: canonical and og URLs are absolute on the site origin`, () => {
      const page = parseHtml(readDist(route.outputFile));
      const canonical = [...page.querySelectorAll('link[rel="canonical"]')];
      expect(canonical.map((link) => link.getAttribute("href"))).toEqual([
        toAbsoluteUrl(route.path)
      ]);
      for (const property of ["og:url", "og:image"]) {
        const [url] = contentsOf(page, `meta[property="${property}"]`);
        expect(url?.startsWith(`${SITE_ORIGIN}/`), property).toBe(true);
      }
    });

    it(`AC-005-02 ${route.id}: one twitter:card, no twitter:site / creator, no noindex`, () => {
      const page = parseHtml(readDist(route.outputFile));
      const twitter = [...page.querySelectorAll('meta[name^="twitter:"]')];
      expect(twitter.map((tag) => tag.getAttribute("name"))).toEqual(["twitter:card"]);
      expect(contentsOf(page, 'meta[name="twitter:card"]')).toEqual([TWITTER_CARD]);
      expect(page.querySelectorAll('meta[property^="twitter:"]')).toHaveLength(0);
      expect(readRobots(route.outputFile).some((value) => value.includes("noindex"))).toBe(false);
    });
  }
});

describe("AC-005-04 no link-preview tag in dist/404.html", () => {
  for (const selector of PREVIEW_TAG_SELECTORS) {
    it(`AC-005-04 404.html matches no ${selector}`, () => {
      expect(parseHtml(readDist("404.html")).querySelectorAll(selector)).toHaveLength(0);
    });
  }
});

describe("AC-005-06 head copy has one source", () => {
  for (const [label, path] of [
    ["src/App.tsx", SOURCE_APP],
    ["src/NotFoundPage.tsx", SOURCE_NOT_FOUND]
  ] as const) {
    it(`AC-005-06 ${label} has no <title> and no meta description literal`, () => {
      const source = readFileSync(path, "utf8");
      expect(source).not.toMatch(/<title\b/);
      expect(source).not.toMatch(/name=["']description["']/);
    });
  }
});

describe("AC-005-09 the static head is neither duplicated nor dropped", () => {
  const favicon = parseHtml(readFileSync(SOURCE_INDEX, "utf8")).querySelector('link[rel="icon"]');

  for (const route of ROUTES) {
    it(`AC-005-09 ${route.id}: one charset, one viewport and the favicon link`, () => {
      const page = parseHtml(readDist(route.outputFile));
      expect(page.querySelectorAll("meta[charset]")).toHaveLength(1);
      expect(page.querySelectorAll('meta[name="viewport"]')).toHaveLength(1);
      const icons = [...page.querySelectorAll('link[rel="icon"]')];
      expect(icons.map((icon) => icon.outerHTML)).toEqual([favicon?.outerHTML]);
    });
  }
});

describe("AC-005-03 the Open Graph image of each shareable route is in dist/", () => {
  for (const route of ROUTES.filter(isShareableRoute)) {
    it(`AC-005-03 ${route.id}: PNG or JPEG by signature, 1200×630, ≤ 300 000 B`, () => {
      const file = `${DIST_DIR}${route.preview.imagePath.slice(1)}`;
      expect(existsSync(file), file).toBe(true);
      const bytes = readFileSync(file);
      expect(readImageHeader(bytes)).toEqual({
        format: route.preview.imagePath.endsWith(".jpg") ? "jpeg" : "png",
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT
      });
      expect(bytes.length).toBeLessThanOrEqual(MAX_OG_IMAGE_BYTES);
    });
  }
});
