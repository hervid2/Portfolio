// @vitest-environment node
import { lazy, Suspense } from "react";
import { describe, expect, it } from "vitest";
import { HERO_NAME } from "@/components/sections/HeroIntro";
import {
  OG_IMAGE_ALT,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_PATH,
  OG_IMAGE_WIDTH,
  OG_LOCALE,
  OG_TYPE,
  SITE_ORIGIN,
  TWITTER_CARD
} from "@/data/linkPreview";
import { findCaseStudy } from "@/data/caseStudies";
import { projects } from "@/data/projects";
import { CASE_STUDY_ROUTE_IDS } from "@/data/routes";
import { enDictionary } from "@/i18n/en";
import type { CaseStudySlug } from "@/types/caseStudy";
import { renderElementToHtml, renderRoute } from "./entry-server";

/** Route id used by the fixtures, so the error message can be matched. */
const FIXTURE_ROUTE_ID = "fixture-window-route";

/**
 * Test fixture (not product code): reads `window` during render, which throws under Node (E1).
 *
 * @returns A paragraph with the viewport width.
 */
function WindowReader(): JSX.Element {
  return <p>{window.innerWidth}</p>;
}

/** The same fixture behind a `lazy()` boundary, as the portfolio sections are. */
const LazyWindowReader = lazy(async () => ({ default: WindowReader }));

describe("AC-004-03 renderElementToHtml in a Node environment", () => {
  it("AC-004-03 a component reading window outside Suspense rejects naming the route", async () => {
    await expect(renderElementToHtml(<WindowReader />, FIXTURE_ROUTE_ID)).rejects.toThrow(
      FIXTURE_ROUTE_ID
    );
  });

  it("AC-004-03 a lazy window reader inside Suspense rejects naming the route", async () => {
    const element = (
      <Suspense fallback={<p>fallback</p>}>
        <LazyWindowReader />
      </Suspense>
    );

    await expect(renderElementToHtml(element, FIXTURE_ROUTE_ID)).rejects.toThrow(FIXTURE_ROUTE_ID);
  });
});

describe("AC-004-03 renderRoute renders the real routes on the server", () => {
  it("AC-004-03 home resolves with the hero name, a project title, no Loading...", async () => {
    const { html } = await renderRoute("home");

    expect(html).toContain(HERO_NAME);
    expect(html).toContain(projects[0].title);
    expect(html).not.toContain("Loading...");
  });

  it("AC-004-03 home head output carries exactly one <title>", async () => {
    const { head } = await renderRoute("home");

    expect(head.match(/<title/g)).toHaveLength(1);
    expect(head).toContain('name="description"');
  });

  it("AC-004-03 notFound resolves with a noindex head and one <title>", async () => {
    const { head } = await renderRoute("notFound");

    expect(head.match(/<title/g)).toHaveLength(1);
    expect(head).toContain("noindex");
  });
});

/** Attributes of one `<meta>` or `<link>` tag of the head output. */
type TagAttributes = Record<string, string>;

/**
 * Decodes the HTML entities Helmet writes inside attribute values.
 *
 * @param value - Raw attribute value.
 * @returns The decoded text.
 */
function decodeEntities(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

/**
 * Parses every tag of one name in the head output (Node environment: no DOM).
 *
 * @param head - Head markup from `renderRoute`.
 * @param tagName - `meta` or `link`.
 * @returns The attributes of each tag, in order.
 */
function parseTags(head: string, tagName: "meta" | "link"): TagAttributes[] {
  const tags = head.match(new RegExp(`<${tagName}\\b[^>]*>`, "g")) ?? [];
  return tags.map((tag) => {
    const pairs = [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)];
    return Object.fromEntries(pairs.map(([, name, value]) => [name, decodeEntities(value)]));
  });
}

/** Expected `og:*` values of home, from the dictionary and the link-preview constants. */
const HOME_OG: Record<string, string> = {
  "og:title": enDictionary.head.home.title,
  "og:description": enDictionary.head.home.description,
  "og:url": `${SITE_ORIGIN}/`,
  "og:type": OG_TYPE,
  "og:site_name": HERO_NAME,
  "og:locale": OG_LOCALE,
  "og:image": `${SITE_ORIGIN}${OG_IMAGE_PATH}`,
  "og:image:alt": OG_IMAGE_ALT,
  "og:image:width": String(OG_IMAGE_WIDTH),
  "og:image:height": String(OG_IMAGE_HEIGHT)
};

describe("AC-005-02 home head output carries the link-preview tags", () => {
  it("AC-005-02 one title and one description with the H-01 / H-02 EN copy", async () => {
    const { head } = await renderRoute("home");
    const descriptions = parseTags(head, "meta").filter((tag) => tag.name === "description");

    expect(head.match(/<title[^>]*>([^<]*)<\/title>/g)).toHaveLength(1);
    expect(head).toContain(`>${enDictionary.head.home.title}</title>`);
    expect(descriptions).toHaveLength(1);
    expect(descriptions[0].content).toBe(enDictionary.head.home.description);
  });

  it("AC-005-02 one canonical link to the site origin", async () => {
    const { head } = await renderRoute("home");
    const canonical = parseTags(head, "link").filter((tag) => tag.rel === "canonical");

    expect(canonical).toHaveLength(1);
    expect(canonical[0].href).toBe(`${SITE_ORIGIN}/`);
  });

  it("AC-005-02 one meta property per og tag, with the expected EN values", async () => {
    const meta = parseTags((await renderRoute("home")).head, "meta");

    for (const [property, content] of Object.entries(HOME_OG)) {
      const tags = meta.filter((tag) => tag.property === property);
      expect(tags, property).toHaveLength(1);
      expect(tags[0].content, property).toBe(content);
    }
    expect(meta.filter((tag) => tag.name?.startsWith("og:"))).toEqual([]);
  });

  it("AC-005-02 one twitter:card, no twitter:site / twitter:creator, no noindex", async () => {
    const { head } = await renderRoute("home");
    const twitter = parseTags(head, "meta").filter((tag) => tag.name?.startsWith("twitter:"));

    expect(twitter).toEqual([expect.objectContaining({ name: "twitter:card" })]);
    expect(twitter[0].content).toBe(TWITTER_CARD);
    expect(head).not.toContain("noindex");
  });
});

describe("AC-005-04 notFound head output carries no link-preview tag", () => {
  it("AC-005-04 no og, twitter or canonical tag; noindex and the NF-01 / NF-03 copy", async () => {
    const { head } = await renderRoute("notFound");
    const meta = parseTags(head, "meta");

    expect(meta.filter((tag) => (tag.property ?? tag.name ?? "").startsWith("og:"))).toEqual([]);
    expect(meta.filter((tag) => tag.name?.startsWith("twitter:"))).toEqual([]);
    expect(parseTags(head, "link").filter((tag) => tag.rel === "canonical")).toEqual([]);
    expect(meta.filter((tag) => tag.name === "robots")).toEqual([
      expect.objectContaining({ content: "noindex" })
    ]);
    expect(head).toContain(`>${enDictionary.head.notFound.title}</title>`);
    expect(meta.find((tag) => tag.name === "description")?.content).toBe(
      enDictionary.head.notFound.description
    );
  });
});

/** Both case study slugs (spec 006 §6). */
const CASE_STUDY_SLUGS: CaseStudySlug[] = ["flyworkflow", "slicing-edge"];

describe("AC-006-06 renderRoute renders the case study routes on the server", () => {
  it.each(CASE_STUDY_SLUGS)("AC-006-06 %s: one h1 with the EN title, no fallback", async (slug) => {
    const { html } = await renderRoute(CASE_STUDY_ROUTE_IDS[slug]);
    const headings = [...html.matchAll(/<h1\b[^>]*>([^<]*)<\/h1>/g)].map((match) =>
      decodeEntities(match[1])
    );

    expect(headings).toEqual([findCaseStudy(slug).title.en]);
    expect(html).not.toContain(enDictionary.common.loading);
  });

  it.each(CASE_STUDY_SLUGS)("AC-006-06 %s head: own title, one canonical", async (slug) => {
    const routeId = CASE_STUDY_ROUTE_IDS[slug];
    const { head } = await renderRoute(routeId);
    const canonical = parseTags(head, "link").filter((tag) => tag.rel === "canonical");

    expect(head).toContain(`>${enDictionary.head[routeId].title}</title>`);
    expect(canonical).toHaveLength(1);
    expect(canonical[0].href).toBe(
      `https://portfolio-hernan-cardona.vercel.app/case-studies/${slug}`
    );
    expect(head).not.toContain("noindex");
  });
});
