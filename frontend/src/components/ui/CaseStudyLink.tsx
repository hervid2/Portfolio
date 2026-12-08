import { motion } from "motion/react";
import { INTERACTIVE_BASE_CLASSES } from "@/components/ui/ProjectLink";
import { toCaseStudyPath } from "@/data/routes";
import { HOVER_SPRING } from "@/utils/motionPresets";
import type { CaseStudySlug } from "@/types/caseStudy";

interface CaseStudyLinkProps {
  slug: CaseStudySlug;
  projectTitle: string;
  label: string;
}

/** Neutral card-link classes with the accent hover, as the external `ProjectLink`. */
const CASE_STUDY_LINK_CLASSES =
  `${INTERACTIVE_BASE_CLASSES} border-border-subtle text-text-secondary ` +
  "hover:border-accent-cyan hover:bg-surface-muted hover:text-accent-cyan";

/**
 * Renders the card link to a project's case study page (spec 006 CL-04, CS-10). It opens in the
 * same tab. The visible text is the label; a visually hidden ", <project title>" suffix makes the
 * accessible name unique per card while it still starts with the visible label (WCAG 2.5.3), so
 * there is no ARIA name override.
 *
 * @param slug - Case study slug; the link points to `/case-studies/<slug>`.
 * @param projectTitle - Card title, appended as the visually hidden suffix.
 * @param label - Visible link text in the active language (CS-01).
 * @returns Animated anchor element.
 */
export function CaseStudyLink({ slug, projectTitle, label }: CaseStudyLinkProps): JSX.Element {
  return (
    <motion.a
      href={toCaseStudyPath(slug)}
      whileHover={{ y: -2, transition: HOVER_SPRING }}
      className={CASE_STUDY_LINK_CLASSES}
    >
      {label}
      <span className="sr-only">, {projectTitle}</span>
    </motion.a>
  );
}
