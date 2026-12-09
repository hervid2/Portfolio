import { CaseStudyParagraphs } from "@/components/ui/CaseStudyParagraphs";
import type { CaseStudyItem } from "@/types/caseStudy";
import type { Language } from "@/types/i18n";

interface CaseStudyItemListProps {
  items: CaseStudyItem[];
  language: Language;
}

/**
 * Renders numbered decisions or mistakes as an `<ol>`; each item has an `<h3>` title and its
 * paragraphs (CL-17).
 *
 * @param items - Decisions or mistakes of the case study.
 * @param language - Active language.
 * @returns The ordered list.
 */
export function CaseStudyItemList({ items, language }: CaseStudyItemListProps): JSX.Element {
  return (
    <ol className="mt-4 flex list-decimal flex-col gap-8 pl-6 marker:text-text-secondary">
      {items.map((item) => (
        <li key={item.title.en}>
          <h3 className="font-display text-lg font-semibold text-text-primary">
            {item.title[language]}
          </h3>
          <CaseStudyParagraphs paragraphs={item.body[language]} />
        </li>
      ))}
    </ol>
  );
}
