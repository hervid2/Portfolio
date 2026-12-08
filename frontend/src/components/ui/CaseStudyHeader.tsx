import { ProjectKindLabel } from "@/components/ui/ProjectKindLabel";
import { ProjectLink } from "@/components/ui/ProjectLink";
import { ProjectStackList } from "@/components/ui/ProjectStackList";
import type { CaseStudy } from "@/types/caseStudy";
import type { AppDictionary, Language } from "@/types/i18n";
import type { Project } from "@/types/project";

interface CaseStudyHeaderProps {
  study: CaseStudy;
  project: Project;
  language: Language;
  dictionary: AppDictionary;
}

/**
 * CS-09 eyebrow classes. Small accent text is below 4.5:1 on the light surface (about 3.4:1), so
 * the light theme keeps the label at `text-primary`, as the card's accent buttons do.
 */
const EYEBROW_CLASSES = "text-sm font-semibold text-accent-cyan [.theme-light_&]:text-text-primary";

/**
 * Renders the case study header (UI-05): the CS-09 eyebrow, the page `<h1>`, the summary, the
 * project kind label, the stack chips and the Live demo and Code links. It shows no video
 * button and no demo credentials (OQ-006-05) and has no entry animation (CL-21).
 *
 * @param study - Case study shown on the page.
 * @param project - Project the case study is about.
 * @param language - Active language.
 * @param dictionary - Active dictionary.
 * @returns The header element.
 */
export function CaseStudyHeader({
  study,
  project,
  language,
  dictionary
}: CaseStudyHeaderProps): JSX.Element {
  const { portfolio } = dictionary;

  return (
    <header className="flex flex-col gap-4">
      <p className={EYEBROW_CLASSES}>{dictionary.caseStudy.eyebrow}</p>
      <h1 className="section-title break-words">{study.title[language]}</h1>
      <p className="text-lg text-text-secondary">{study.summary[language]}</p>
      <ProjectKindLabel kind={project.kind} labels={portfolio.kind} />
      <ProjectStackList projectId={project.id} stack={project.stack} />
      <div className="flex flex-wrap gap-2">
        <ProjectLink
          label={portfolio.liveDemo}
          url={project.liveDemoUrl}
          pendingLabel={portfolio.pending}
          iconPath="/assets/icons/actions/demo.svg"
          iconPathDark="/assets/icons/actions/demo-dark.svg"
        />
        <ProjectLink
          label={portfolio.code}
          url={project.codeUrl}
          pendingLabel={portfolio.pending}
          iconPath="/assets/icons/actions/code.svg"
          iconPathDark="/assets/icons/actions/code-dark.svg"
        />
      </div>
    </header>
  );
}
