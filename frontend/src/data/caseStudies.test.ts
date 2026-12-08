import { describe, expect, it } from "vitest";

import { caseStudies, findCaseStudy } from "@/data/caseStudies";
import { projects } from "@/data/projects";
import type {
  CaseStudy,
  CaseStudySlug,
  LocalizedParagraphs,
  LocalizedText
} from "@/types/caseStudy";

/** Expected `projectId` per slug (spec 006 §6). */
const EXPECTED_PROJECT_BY_SLUG: Record<CaseStudySlug, string> = {
  flyworkflow: "flyworkflow-incidents",
  "slicing-edge": "the-slicing-edge"
};

/** Markdown or draft residue that must not reach the plain-text data (CL-14 (a)). */
const FORBIDDEN_RESIDUE = /`|\*\*|\[(FW|SE)-|\[H\]|\[CV\]|\[GAP\]/;

/** Languages every field must carry (NFR-006). */
const LANGUAGES = ["en", "es"] as const;

/**
 * Lists every localized text of a record with a readable path, for per-field assertions.
 *
 * @param study - The case study record.
 * @returns Pairs of path and text.
 */
function localizedTexts(study: CaseStudy): [string, LocalizedText][] {
  return [
    ["title", study.title],
    ["summary", study.summary],
    ...study.decisions.map((item, i): [string, LocalizedText] => [`decisions[${i}]`, item.title]),
    ...study.mistakes.map((item, i): [string, LocalizedText] => [`mistakes[${i}]`, item.title]),
    ...study.sources.map((source, i): [string, LocalizedText] => [`sources[${i}]`, source.label])
  ];
}

/**
 * Lists every paragraph group of a record with a readable path.
 *
 * @param study - The case study record.
 * @returns Pairs of path and paragraphs.
 */
function paragraphGroups(study: CaseStudy): [string, LocalizedParagraphs][] {
  const items = (name: string, list: CaseStudy["decisions"]) =>
    list.map((item, i): [string, LocalizedParagraphs] => [`${name}[${i}].body`, item.body]);
  return [
    ["problem", study.problem],
    ["role", study.role],
    ...items("decisions", study.decisions),
    ...items("mistakes", study.mistakes),
    ["result", study.result]
  ];
}

/**
 * Collects every string in the record, in both languages, for the plain-text check.
 *
 * @param study - The case study record.
 * @returns All the strings of the record.
 */
function allStrings(study: CaseStudy): string[] {
  const texts = localizedTexts(study).flatMap(([, text]) => [text.en, text.es]);
  const paragraphs = paragraphGroups(study).flatMap(([, group]) => [...group.en, ...group.es]);
  return [...texts, ...paragraphs, ...study.sources.map((source) => source.url)];
}

describe("AC-006-01 case study data", () => {
  it("AC-006-01 holds the two unique slugs flyworkflow and slicing-edge", () => {
    const slugs = caseStudies.map((study) => study.slug);
    expect([...slugs].sort()).toEqual(["flyworkflow", "slicing-edge"]);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("AC-006-01 links each record to its existing project id", () => {
    const projectIds = projects.map((project) => project.id);
    for (const study of caseStudies) {
      expect(study.projectId).toBe(EXPECTED_PROJECT_BY_SLUG[study.slug]);
      expect(projectIds).toContain(study.projectId);
    }
  });

  it("AC-006-01 fills every { en; es } text field in both languages", () => {
    for (const study of caseStudies) {
      for (const [path, text] of localizedTexts(study)) {
        for (const language of LANGUAGES) {
          expect(text[language].trim(), `${study.slug}.${path}.${language}`).not.toBe("");
        }
      }
    }
  });

  it("AC-006-01 gives every paragraph array at least one non-empty paragraph per language", () => {
    for (const study of caseStudies) {
      for (const [path, group] of paragraphGroups(study)) {
        for (const language of LANGUAGES) {
          const label = `${study.slug}.${path}.${language}`;
          expect(group[language].length, label).toBeGreaterThanOrEqual(1);
          for (const paragraph of group[language]) {
            expect(paragraph.trim(), label).not.toBe("");
          }
        }
      }
    }
  });

  it("AC-006-01 has 3–5 decisions and 2–4 mistakes per record", () => {
    for (const study of caseStudies) {
      expect(study.decisions.length, study.slug).toBeGreaterThanOrEqual(3);
      expect(study.decisions.length, study.slug).toBeLessThanOrEqual(5);
      expect(study.mistakes.length, study.slug).toBeGreaterThanOrEqual(2);
      expect(study.mistakes.length, study.slug).toBeLessThanOrEqual(4);
    }
  });

  it("AC-006-01 keeps each summary within 160 NFC characters per language", () => {
    for (const study of caseStudies) {
      for (const language of LANGUAGES) {
        const length = study.summary[language].normalize("NFC").length;
        expect(length, `${study.slug}.summary.${language}`).toBeLessThanOrEqual(160);
      }
    }
  });

  it("AC-006-01 links only https:// sources", () => {
    for (const study of caseStudies) {
      expect(study.sources.length, study.slug).toBeGreaterThanOrEqual(1);
      for (const source of study.sources) {
        expect(source.url.startsWith("https://"), source.url).toBe(true);
      }
    }
  });

  it("AC-006-01 stores plain text: no backtick, ** or draft source tag", () => {
    for (const study of caseStudies) {
      for (const text of allStrings(study)) {
        expect(FORBIDDEN_RESIDUE.test(text), `${study.slug}: ${text}`).toBe(false);
      }
    }
  });

  it("AC-006-01 (NFR-006) rejects a localized text without es at type level", () => {
    // @ts-expect-error -- `es` is required on every localized field (NFR-006).
    const missingSpanish: LocalizedText = { en: "English only" };
    expect(missingSpanish.en).toBe("English only");
  });
});

describe("AC-006-01 findCaseStudy", () => {
  it("AC-006-01 returns the record of each known slug", () => {
    for (const study of caseStudies) {
      expect(findCaseStudy(study.slug)).toBe(study);
    }
  });

  it("AC-006-01 throws on an unknown slug", () => {
    expect(() => findCaseStudy("unknown" as CaseStudySlug)).toThrow(/unknown/);
  });
});
