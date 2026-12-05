/** Id of a pre-rendered route (spec 004, plan §1.2). */
export type AppRouteId = "home" | "notFound";

/** One entry of the route table: what is pre-rendered and where it is written. */
export interface AppRoute {
  /** Stable route id; the pre-rendered root carries it as `data-route`. */
  id: AppRouteId;
  /** URL path, or `null` for "any path not in the table" (the 404 page). */
  path: string | null;
  /** File written under `dist/` by the pre-render step. */
  outputFile: string;
}

/**
 * The route table (ADR-0003, AC-004-01): every route the build pre-renders. Spec 006 adds
 * entries here; the pipeline does not change.
 */
export const ROUTES: readonly AppRoute[] = [
  { id: "home", path: "/", outputFile: "index.html" },
  { id: "notFound", path: null, outputFile: "404.html" }
];
