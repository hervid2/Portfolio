import { CaseStudySection } from "@/components/ui/CaseStudySection";
import type { CaseStudySource } from "@/types/caseStudy";
import type { Language } from "@/types/i18n";

interface CaseStudySourcesProps {
  heading: string;
  sources: CaseStudySource[];
  language: Language;
}

/**
 * Link classes: underlined text in the body color; the underline turns accent on hover and
 * focus, and the text color never changes (accent text is below 4.5:1 in the light theme).
 */
const SOURCE_LINK_CLASSES =
  "break-words text-text-primary underline decoration-border-subtle underline-offset-4 " +
  "transition-colors duration-200 hover:decoration-accent-cyan " +
  "focus-visible:decoration-accent-cyan";

/**
 * Renders the Sources section (CS-07, CL-15): an `<h2>` and a list of external links that open
 * in a new tab with `rel="noopener noreferrer"` (AC-006-10).
 *
 * @param heading - Section heading (CS-07).
 * @param sources - Public sources of the case study.
 * @param language - Active language.
 * @returns The sources section.
 */
export function CaseStudySources({
  heading,
  sources,
  language
}: CaseStudySourcesProps): JSX.Element {
  return (
    <CaseStudySection id="case-study-sources" heading={heading}>
      <ul className="mt-4 flex list-disc flex-col gap-2 pl-6 text-text-secondary">
        {sources.map((source) => (
          <li key={source.url}>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className={SOURCE_LINK_CLASSES}
            >
              {source.label[language]}
            </a>
          </li>
        ))}
      </ul>
    </CaseStudySection>
  );
}
