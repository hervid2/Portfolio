import type { CaseStudySlug } from "@/types/caseStudy";
import { OG_IMAGE_ALT, OG_IMAGE_PATH } from "./linkPreview";

/** Id of a pre-rendered route (spec 004, plan §1.2). */
export type AppRouteId = "home" | "notFound" | "caseStudyFlyworkflow" | "caseStudySlicingEdge";

/** Fields every route-table entry has. */
interface RouteBase {
  /** Stable route id; the pre-rendered root carries it as `data-route`. */
  id: AppRouteId;
  /** File written under `dist/` by the pre-render step. */
  outputFile: string;
}

/** A route with a URL path: it can be shared, so it carries link-preview data (spec 005). */
export interface ShareableRoute extends RouteBase {
  /** URL path, starting with `/`. */
  path: string;
  /** Open Graph image of the route (US-01). */
  preview: {
    /** Served path of the image. */
    imagePath: string;
    /** `og:image:alt` text (EN, ASM-005-16). */
    imageAlt: string;
  };
}

/** The "any path not in the table" route (the 404 page): never shared, no preview. */
export interface UnlistedRoute extends RouteBase {
  /** No path of its own. */
  path: null;
}

/** One entry of the route table: what is pre-rendered and where it is written. */
export type AppRoute = ShareableRoute | UnlistedRoute;

/**
 * Tells whether a route can be shared (it has a path, CL-10).
 *
 * @param route - Route-table entry.
 * @returns `true` for a shareable route, narrowing its type.
 */
export function isShareableRoute(route: AppRoute): route is ShareableRoute {
  return route.path !== null;
}

/**
 * The route table (ADR-0003, AC-004-01): every route the build pre-renders. Spec 006 added the
 * case study entries; their nested `outputFile` needs the pre-render `mkdir` and their primary
 * text a content-check branch (spec 006 §8.2, CL-19).
 */
export const ROUTES: readonly AppRoute[] = [
  {
    id: "home",
    path: "/",
    outputFile: "index.html",
    preview: { imagePath: OG_IMAGE_PATH, imageAlt: OG_IMAGE_ALT }
  },
  { id: "notFound", path: null, outputFile: "404.html" },
  {
    id: "caseStudyFlyworkflow",
    path: "/case-studies/flyworkflow",
    outputFile: "case-studies/flyworkflow/index.html",
    preview: { imagePath: OG_IMAGE_PATH, imageAlt: OG_IMAGE_ALT }
  },
  {
    id: "caseStudySlicingEdge",
    path: "/case-studies/slicing-edge",
    outputFile: "case-studies/slicing-edge/index.html",
    preview: { imagePath: OG_IMAGE_PATH, imageAlt: OG_IMAGE_ALT }
  }
];

/** Case study slug → route id of its page (spec 006 §6, plan §1.2). */
export const CASE_STUDY_ROUTE_IDS: Readonly<Record<CaseStudySlug, AppRouteId>> = {
  flyworkflow: "caseStudyFlyworkflow",
  "slicing-edge": "caseStudySlicingEdge"
};

/**
 * Finds the case study a route id belongs to (the inverse of {@link CASE_STUDY_ROUTE_IDS}).
 *
 * @param routeId - A route id of the route table.
 * @returns The case study slug, or `null` for a route that is not a case study.
 */
export function findCaseStudySlug(routeId: AppRouteId): CaseStudySlug | null {
  const slugs = Object.keys(CASE_STUDY_ROUTE_IDS) as CaseStudySlug[];
  return slugs.find((slug) => CASE_STUDY_ROUTE_IDS[slug] === routeId) ?? null;
}

/**
 * Builds the URL path of a case study page (spec 006 §4).
 *
 * @param slug - Case study slug.
 * @returns The path `/case-studies/<slug>`, without a trailing slash.
 */
export function toCaseStudyPath(slug: CaseStudySlug): string {
  return `/case-studies/${slug}`;
}
