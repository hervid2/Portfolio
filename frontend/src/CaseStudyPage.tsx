import { lazy, Suspense } from "react";
import { MotionConfig } from "motion/react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { RouteHead } from "@/components/layout/RouteHead";
import { CASE_STUDY_ROUTE_IDS } from "@/data/routes";
import { useLanguage } from "@/hooks/useLanguage";
import type { CaseStudySlug } from "@/types/caseStudy";

/** The case study content: its own chunk, so the records never ride in the entry (AC-006-12). */
const CaseStudyContent = lazy(() =>
  import("@/components/sections/CaseStudyContent").then((module) => ({
    default: module.CaseStudyContent
  }))
);

/** Props of {@link CaseStudyPage}. */
interface CaseStudyPageProps {
  /** Case study to render. */
  slug: CaseStudySlug;
}

/**
 * Renders a case study page (UI-05, plan §1.1): head metadata, minimal navbar, the lazy content
 * inside a Suspense boundary and the footer. The server waits for the content, so the fallback
 * (K-09, EN on the first render) is never in the pre-rendered HTML; on the client the boundary
 * stays dehydrated until its chunk arrives (AC-006-07).
 *
 * @param props - Component props.
 * @param props.slug - Case study to render.
 * @returns The case study page element.
 */
export default function CaseStudyPage({ slug }: CaseStudyPageProps): JSX.Element {
  const { dictionary } = useLanguage();

  return (
    <>
      <RouteHead routeId={CASE_STUDY_ROUTE_IDS[slug]} />
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-surface-base text-text-primary">
          <Navbar variant="minimal" />
          <Suspense
            fallback={
              <div className="px-5 py-10 text-center text-text-secondary">
                {dictionary.common.loading}
              </div>
            }
          >
            <CaseStudyContent slug={slug} />
          </Suspense>
          <Footer />
        </div>
      </MotionConfig>
    </>
  );
}
