// Case study shape (spec 006 §6, plan §4). Plain text only: a paragraph break is a new array item,
// with no Markdown and no HTML (CL-14 (a)).

/** URL-safe identifier of a case study; equals its path segment under `/case-studies/`. */
export type CaseStudySlug = "flyworkflow" | "slicing-edge";

/** One text in both languages; both values are required (NFR-006). */
export interface LocalizedText {
  en: string;
  es: string;
}

/** Paragraphs in both languages, one string per paragraph, at least one each. */
export interface LocalizedParagraphs {
  en: string[];
  es: string[];
}

/** One numbered decision or mistake: a heading and its paragraphs. */
export interface CaseStudyItem {
  title: LocalizedText;
  body: LocalizedParagraphs;
}

/** A public repository or document the case study draws on (US-05); `url` is `https://`. */
export interface CaseStudySource {
  label: LocalizedText;
  url: string;
}

/** A written case study of one project (glossary "Case study", FR-013). */
export interface CaseStudy {
  slug: CaseStudySlug;
  /** An existing `Project.id`. */
  projectId: string;
  /** Page H1. */
  title: LocalizedText;
  /** One sentence under the H1 and the meta description; ≤ 160 characters (NFC) per language. */
  summary: LocalizedText;
  problem: LocalizedParagraphs;
  role: LocalizedParagraphs;
  /** 3–5 items. */
  decisions: CaseStudyItem[];
  /** 2–4 items. */
  mistakes: CaseStudyItem[];
  result: LocalizedParagraphs;
  sources: CaseStudySource[];
}
