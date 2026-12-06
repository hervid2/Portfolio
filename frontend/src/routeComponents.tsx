import type { ComponentType } from "react";
import App from "@/App";
import NotFoundPage from "@/NotFoundPage";
import type { AppRouteId } from "@/data/routes";

/**
 * Route id → page component (plan §1.2), shared by the server render and the client hydration.
 * Kept apart from `data/routes.ts`, so the content check can import the table without React.
 */
export const ROUTE_COMPONENTS: Record<AppRouteId, ComponentType> = {
  home: App,
  notFound: NotFoundPage
};
