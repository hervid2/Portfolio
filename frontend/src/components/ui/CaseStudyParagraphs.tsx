interface CaseStudyParagraphsProps {
  paragraphs: string[];
}

/** Body paragraph classes shared by sections and list items (plan §5). */
const PARAGRAPH_CLASSES = "mt-4 break-words leading-relaxed text-text-secondary";

/**
 * Renders plain-text paragraphs, one `<p>` per array item (CL-14: no Markdown, no HTML).
 *
 * @param paragraphs - Paragraphs in the active language.
 * @returns The paragraphs.
 */
export function CaseStudyParagraphs({ paragraphs }: CaseStudyParagraphsProps): JSX.Element {
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className={PARAGRAPH_CLASSES}>
          {paragraph}
        </p>
      ))}
    </>
  );
}
