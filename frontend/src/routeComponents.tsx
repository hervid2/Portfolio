import type { ComponentType } from "react";
import App from "@/App";
import CaseStudyPage from "@/CaseStudyPage";
import NotFoundPage from "@/NotFoundPage";
import type { AppRouteId } from "@/data/routes";

/**
 * Renders the FlyWorkFlow case study page (route `caseStudyFlyworkflow`, spec 006 §6).
 *
 * @returns The case study page element.
 */
export function FlyworkflowCaseStudyRoute(): JSX.Element {
  return <CaseStudyPage slug="flyworkflow" />;
}

/**
 * Renders the Slicing Edge case study page (route `caseStudySlicingEdge`, spec 006 §6).
 *
 * @returns The case study page element.
 */
export function SlicingEdgeCaseStudyRoute(): JSX.Element {
  return <CaseStudyPage slug="slicing-edge" />;
}

/**
 * Route id → page component (plan §1.2), shared by the server render and the client hydration.
 * Kept apart from `data/routes.ts`, so the content check can import the table without React.
 */
export const ROUTE_COMPONENTS: Record<AppRouteId, ComponentType> = {
  home: App,
  notFound: NotFoundPage,
  caseStudyFlyworkflow: FlyworkflowCaseStudyRoute,
  caseStudySlicingEdge: SlicingEdgeCaseStudyRoute
};
