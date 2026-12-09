import { CaseStudyHeader } from "@/components/ui/CaseStudyHeader";
import { CaseStudyItemList } from "@/components/ui/CaseStudyItemList";
import { CaseStudyParagraphs } from "@/components/ui/CaseStudyParagraphs";
import { CaseStudySection } from "@/components/ui/CaseStudySection";
import { CaseStudySources } from "@/components/ui/CaseStudySources";
import { findCaseStudy } from "@/data/caseStudies";
import { projects } from "@/data/projects";
import { useLanguage } from "@/hooks/useLanguage";
import type { CaseStudySlug } from "@/types/caseStudy";

interface CaseStudyContentProps {
  slug: CaseStudySlug;
}

/**
 * Renders the content of a case study page (UI-05, FR-013): `<main>` with the header, the five
 * sections in order (Problem, My role, Decisions and why, Mistakes and how I solved them,
 * Result), the sources and the back link to the projects section. It is the root of the lazy
 * case study chunk and the only client module that imports the records (plan §1.1); it has no
 * entry animation (CL-21).
 *
 * @param slug - Case study to render.
 * @returns The page's main element.
 * @throws Error when the slug or its project is unknown.
 */
export function CaseStudyContent({ slug }: CaseStudyContentProps): JSX.Element {
  const { language, dictionary } = useLanguage();
  const study = findCaseStudy(slug);
  const project = projects.find((candidate) => candidate.id === study.projectId);
  if (!project) {
    throw new Error(`Project not found for case study "${slug}"`);
  }
  const copy = dictionary.caseStudy;

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <CaseStudyHeader
        study={study}
        project={project}
        language={language}
        dictionary={dictionary}
      />
      <CaseStudySection id="case-study-problem" heading={copy.problem}>
        <CaseStudyParagraphs paragraphs={study.problem[language]} />
      </CaseStudySection>
      <CaseStudySection id="case-study-role" heading={copy.role}>
        <CaseStudyParagraphs paragraphs={study.role[language]} />
      </CaseStudySection>
      <CaseStudySection id="case-study-decisions" heading={copy.decisions}>
        <CaseStudyItemList items={study.decisions} language={language} />
      </CaseStudySection>
      <CaseStudySection id="case-study-mistakes" heading={copy.mistakes}>
        <CaseStudyItemList items={study.mistakes} language={language} />
      </CaseStudySection>
      <CaseStudySection id="case-study-result" heading={copy.result}>
        <CaseStudyParagraphs paragraphs={study.result[language]} />
      </CaseStudySection>
      <CaseStudySources heading={copy.sources} sources={study.sources} language={language} />
      <a href="/#portfolio" className="btn-secondary mt-12">
        {copy.backToProjects}
      </a>
    </main>
  );
}
