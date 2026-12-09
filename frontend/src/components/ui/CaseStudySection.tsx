import type { ReactNode } from "react";

interface CaseStudySectionProps {
  id: string;
  heading: string;
  children: ReactNode;
}

/**
 * Renders one case study section: a `<section>` labelled by its `<h2>`, then its body. It has no
 * entry animation, so the text is visible at first paint (CL-21).
 *
 * @param id - Unique id of the heading, used by `aria-labelledby`.
 * @param heading - Section heading (CS-02 … CS-07).
 * @param children - Section body.
 * @returns The section element.
 */
export function CaseStudySection({ id, heading, children }: CaseStudySectionProps): JSX.Element {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="font-display text-2xl font-semibold text-text-primary">
        {heading}
      </h2>
      {children}
    </section>
  );
}
