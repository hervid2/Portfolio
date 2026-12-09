import { motion } from "motion/react";
import { CaseStudyLink } from "@/components/ui/CaseStudyLink";
import { KeyIcon } from "@/components/ui/KeyIcon";
import { PlayIcon } from "@/components/ui/PlayIcon";
import { INTERACTIVE_BASE_CLASSES, ProjectLink } from "@/components/ui/ProjectLink";
import { HOVER_SPRING } from "@/utils/motionPresets";
import type { Project } from "@/types/project";
import type { AppDictionary } from "@/types/i18n";

interface ProjectCardActionsProps {
  project: Project;
  dictionary: AppDictionary;
  onOpenVideo: (projectId: string) => void;
  onOpenCredentials: (projectId: string) => void;
}

/**
 * Classes for the highlighted buttons that open a modal. In the light theme the label uses
 * `text-primary` (accent text on the tint is below 4.5:1); border, tint and icon keep the accent
 * (the icon through `ACCENT_ICON_CLASSES`).
 */
const ACCENT_BUTTON_CLASSES =
  `${INTERACTIVE_BASE_CLASSES} border-accent-cyan/40 bg-accent-cyan/5 ` +
  "font-semibold text-accent-cyan hover:border-accent-cyan hover:bg-accent-cyan/10 " +
  "[.theme-light_&]:text-text-primary";

/** Decorative icon wrapper: pins the accent on the `currentColor` icon in both themes. */
const ACCENT_ICON_CLASSES = "inline-flex text-accent-cyan";

/**
 * Renders a highlighted action button that opens one of the project modals.
 *
 * @param icon - Leading icon element.
 * @param label - Visible button label.
 * @param onClick - Click handler.
 * @returns Animated button element.
 */
function renderAccentButton(icon: JSX.Element, label: string, onClick: () => void): JSX.Element {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2, transition: HOVER_SPRING }}
      className={ACCENT_BUTTON_CLASSES}
    >
      <span aria-hidden="true" className={ACCENT_ICON_CLASSES}>
        {icon}
      </span>
      {label}
    </motion.button>
  );
}

/**
 * Renders the case study link when the project has a case study (spec 006, CL-04).
 *
 * @param project - Project whose case study slug and title are used.
 * @param dictionary - Active dictionary for the link label (CS-01).
 * @returns The link, or null when the project has no case study.
 */
function renderCaseStudyLink(project: Project, dictionary: AppDictionary): JSX.Element | null {
  if (!project.caseStudySlug) {
    return null;
  }
  return (
    <CaseStudyLink
      slug={project.caseStudySlug}
      projectTitle={project.title}
      label={dictionary.caseStudy.readCaseStudy}
    />
  );
}

/**
 * Renders the card actions: the demo link or video button, the code link and,
 * when the project has demo accounts, the credentials button; last, when the project has a case
 * study, the link to it (spec 006).
 *
 * @param project - Project whose links and modals are offered.
 * @param dictionary - Active dictionary for the action labels.
 * @param onOpenVideo - Opens the demo video modal for a project id.
 * @param onOpenCredentials - Opens the demo credentials modal for a project id.
 * @returns Card action row.
 */
export function ProjectCardActions({
  project,
  dictionary,
  onOpenVideo,
  onOpenCredentials
}: ProjectCardActionsProps): JSX.Element {
  const { portfolio } = dictionary;
  const hasCredentials = Boolean(project.demoCredentials && project.demoCredentials.length > 0);
  const showsVideoButton = !project.liveDemoUrl && Boolean(project.demoVideoId);

  return (
    <div className="mt-auto flex flex-wrap gap-2">
      {showsVideoButton ? (
        renderAccentButton(<PlayIcon />, portfolio.watchDemo, () => onOpenVideo(project.id))
      ) : (
        <ProjectLink
          label={portfolio.liveDemo}
          url={project.liveDemoUrl || null}
          pendingLabel={portfolio.pending}
          iconPath="/assets/icons/actions/demo.svg"
          iconPathDark="/assets/icons/actions/demo-dark.svg"
        />
      )}

      <ProjectLink
        label={portfolio.code}
        url={project.codeUrl}
        pendingLabel={portfolio.pending}
        iconPath="/assets/icons/actions/code.svg"
        iconPathDark="/assets/icons/actions/code-dark.svg"
      />

      {hasCredentials
        ? renderAccentButton(<KeyIcon />, portfolio.credentialsTitle, () =>
            onOpenCredentials(project.id)
          )
        : null}
      {renderCaseStudyLink(project, dictionary)}
    </div>
  );
}
