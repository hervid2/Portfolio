import { HERO_NAME } from "@/components/sections/HeroIntro";
import { findCaseStudy } from "@/data/caseStudies";
import { projects } from "@/data/projects";
import { findCaseStudySlug, type AppRouteId } from "@/data/routes";
import { skills } from "@/data/skills";
import { enDictionary } from "@/i18n/en";
import type { CaseStudyItem, CaseStudySlug } from "@/types/caseStudy";

/**
 * Collapses every whitespace run into one space and trims the ends, so line wrapping in the
 * HTML or in the source copy never causes a false failure (spec §6, R-4).
 *
 * @param text - Any text.
 * @returns The normalized text.
 */
export function collapseWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Reads the text nodes inside `#root` of a pre-rendered document (plan §1.7). The parser decodes
 * entities; attributes (`alt`, `aria-label`) and `<head>` (`<title>`) are never read.
 *
 * @param html - A full HTML document.
 * @returns The collapsed text of `#root`, or `""` when there is no root.
 */
export function extractRootText(html: string): string {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  return collapseWhitespace(parsed.getElementById("root")?.textContent ?? "");
}

/**
 * Lists the home primary text of spec §6 from the EN dictionary and the data files (NFR-005).
 *
 * @returns The home strings, hero name first.
 */
function getHomePrimaryText(): string[] {
  const { hero, portfolio, about, contact } = enDictionary;
  return [
    HERO_NAME,
    hero.role,
    hero.stack,
    hero.statement,
    portfolio.title,
    portfolio.subtitle,
    ...projects.flatMap((project) => [project.title, project.description.en]),
    about.title,
    about.bioParagraphOne,
    about.bioParagraphTwo,
    about.bioParagraphThree,
    about.skillsTitle,
    ...skills.map((skill) => skill.label),
    contact.title,
    contact.subtitle
  ];
}

/**
 * Lists the EN title and paragraphs of each numbered decision or mistake.
 *
 * @param items - The decisions or the mistakes of a case study.
 * @returns Each item title followed by its paragraphs.
 */
function getItemText(items: readonly CaseStudyItem[]): string[] {
  return items.flatMap((item) => [item.title.en, ...item.body.en]);
}

/**
 * Lists the primary text of a case study page (spec 006 §8.2, AC-006-06): every EN string the
 * page shows, from the record and the CS-02 … CS-09 labels.
 *
 * @param slug - The case study of the route.
 * @returns The case study strings, in page order.
 */
function getCaseStudyPrimaryText(slug: CaseStudySlug): string[] {
  const study = findCaseStudy(slug);
  const copy = enDictionary.caseStudy;
  return [
    copy.eyebrow,
    study.title.en,
    study.summary.en,
    copy.problem,
    ...study.problem.en,
    copy.role,
    ...study.role.en,
    copy.decisions,
    ...getItemText(study.decisions),
    copy.mistakes,
    ...getItemText(study.mistakes),
    copy.result,
    ...study.result.en,
    copy.sources,
    ...study.sources.map((source) => source.label.en),
    copy.backToProjects
  ];
}

/**
 * Lists the primary text a route's pre-rendered `#root` must hold (spec §6, EN only, ASM-010).
 *
 * @param routeId - The route id from the route table.
 * @returns The route's primary strings, as the site renders them in English.
 */
export function getPrimaryText(routeId: AppRouteId): string[] {
  if (routeId === "notFound") {
    const { heading, message, homeLink } = enDictionary.notFound;
    return [heading, message, homeLink];
  }
  const slug = findCaseStudySlug(routeId);
  return slug === null ? getHomePrimaryText() : getCaseStudyPrimaryText(slug);
}

/**
 * Finds the primary strings of a route that the text nodes of `#root` do not contain (E2).
 *
 * @param html - The pre-rendered document of the route.
 * @param routeId - The route the document belongs to.
 * @returns The missing strings, in primary-text order; empty when all are present.
 */
export function findMissingText(html: string, routeId: AppRouteId): string[] {
  const rootText = extractRootText(html);
  return getPrimaryText(routeId).filter((text) => !rootText.includes(collapseWhitespace(text)));
}

/**
 * Describes a content-check failure naming the route and every missing string (AC-004-06).
 *
 * @param routeId - The route that was checked.
 * @param missing - The strings `findMissingText` returned.
 * @returns A one-line report, or `""` when nothing is missing.
 */
export function describeMissingText(routeId: AppRouteId, missing: readonly string[]): string {
  if (missing.length === 0) {
    return "";
  }
  const list = missing.map((text) => `"${text}"`).join(", ");
  return `Route "${routeId}" is missing ${missing.length} primary string(s) in #root: ${list}`;
}
