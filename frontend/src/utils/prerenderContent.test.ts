import { describe, expect, it } from "vitest";
import { enDictionary } from "@/i18n/en";
import { findCaseStudy } from "@/data/caseStudies";
import { projects } from "@/data/projects";
import { CASE_STUDY_ROUTE_IDS } from "@/data/routes";
import { skills } from "@/data/skills";
import type { CaseStudySlug } from "@/types/caseStudy";
import { HERO_NAME } from "@/components/sections/HeroIntro";
import {
  describeMissingText,
  extractRootText,
  findMissingText,
  getPrimaryText
} from "./prerenderContent";

const { heading, message, homeLink } = enDictionary.notFound;

/**
 * Builds a minimal pre-rendered document around the given head and root markup.
 *
 * @param root - Markup inside `#root`.
 * @param head - Markup inside `<head>`.
 * @returns The full HTML document.
 */
function buildDocument(root: string, head = ""): string {
  const body = `<body><div id="root">${root}</div></body>`;
  return `<!doctype html><html lang="en"><head>${head}</head>${body}</html>`;
}

/**
 * Root markup of a home render where the lazy sections are still the "Loading..." fallback:
 * the hero is there, the portfolio, about and contact sections are not (E2).
 */
const LOADING_FALLBACK_ROOT = [
  `<h1>${HERO_NAME}</h1>`,
  `<p>${enDictionary.hero.role}</p>`,
  `<p>${enDictionary.hero.stack}</p>`,
  `<p>${enDictionary.hero.statement}</p>`,
  '<div class="px-5 py-10 text-center text-text-secondary">Loading...</div>'
].join("");

describe("AC-004-06 content check logic", () => {
  it("AC-004-06 the Loading... fallback fixture reports the missing strings and the route", () => {
    const html = buildDocument(LOADING_FALLBACK_ROOT);
    const missing = findMissingText(html, "home");

    expect(missing).toContain(enDictionary.portfolio.title);
    expect(missing).toContain(enDictionary.contact.subtitle);
    for (const project of projects) {
      expect(missing).toContain(project.title);
    }
    expect(missing).not.toContain(HERO_NAME);
    const report = describeMissingText("home", missing);
    expect(report).toContain('"home"');
    expect(report).toContain(enDictionary.portfolio.title);
  });

  it("AC-004-06 a string present only in <title> fails", () => {
    const html = buildDocument(
      `<p>${message}</p><a href="/">${homeLink}</a>`,
      `<title>${heading}</title>`
    );

    expect(findMissingText(html, "notFound")).toEqual([heading]);
  });

  it("AC-004-06 a string present only in an alt attribute fails", () => {
    const image = `<img alt="${heading}" src="/x.svg">`;
    const root = `${image}<p>${message}</p><a href="/">${homeLink}</a>`;

    expect(findMissingText(buildDocument(root), "notFound")).toEqual([heading]);
  });

  it("AC-004-06 ’ written as an entity and wrapped lines still pass", () => {
    const encoded = message.split("’").join("&#x2019;").split(" ").join("\n   ");
    const root = `<h1>${heading}</h1><p>${encoded}</p><a href="/">${homeLink}</a>`;

    expect(encoded).toContain("&#x2019;");
    expect(findMissingText(buildDocument(root), "notFound")).toEqual([]);
  });

  it("AC-004-06 a complete root reports nothing and describeMissingText is empty", () => {
    const root = getPrimaryText("home")
      .map((text) => `<p>${text.replace(/&/g, "&amp;")}</p>`)
      .join("");

    expect(findMissingText(buildDocument(root), "home")).toEqual([]);
    expect(describeMissingText("home", [])).toBe("");
  });
});

describe("prerenderContent helpers (AC-004-05 support)", () => {
  it("AC-004-05 extractRootText reads only #root, decodes entities, collapses whitespace", () => {
    const html = buildDocument("<p>A &amp;\n  B</p><!-- c --><span>C</span>", "<title>T</title>");

    expect(extractRootText(html)).toBe("A & BC");
  });

  it("AC-004-05 notFound primary text is NF-02 … NF-04 (EN)", () => {
    expect(getPrimaryText("notFound")).toEqual([heading, message, homeLink]);
  });

  it("AC-004-05 home primary text holds the hero name, every project and every skill", () => {
    const home = getPrimaryText("home");

    expect(home[0]).toBe(HERO_NAME);
    expect(home).toContain(enDictionary.about.bioParagraphThree);
    expect(home).toContain(projects[0]?.description.en);
    expect(home.length).toBeGreaterThan(projects.length * 2 + skills.length);
  });
});

/** Both case study slugs (spec 006 §6). */
const CASE_STUDY_SLUGS: CaseStudySlug[] = ["flyworkflow", "slicing-edge"];

describe("AC-006-06 case study primary text (spec §8.2)", () => {
  it.each(CASE_STUDY_SLUGS)("AC-006-06 %s primary text holds the EN case study", (slug) => {
    const study = findCaseStudy(slug);
    const text = getPrimaryText(CASE_STUDY_ROUTE_IDS[slug]);

    expect(text).toContain(study.title.en);
    expect(text).toContain(study.summary.en);
    expect(text).toContain(study.decisions[0]?.title.en);
    expect(text).toContain(study.sources[study.sources.length - 1]?.label.en);
    expect(text).toContain(study.result.en[study.result.en.length - 1]);
    expect(text).toContain(enDictionary.caseStudy.backToProjects);
  });

  it.each(CASE_STUDY_SLUGS)("AC-006-06 %s primary text holds no home-only text", (slug) => {
    const text = getPrimaryText(CASE_STUDY_ROUTE_IDS[slug]);

    expect(text).not.toContain(HERO_NAME);
    expect(text).not.toContain(enDictionary.hero.statement);
    expect(text).not.toContain(enDictionary.contact.subtitle);
  });
});
