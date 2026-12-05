import React from "react";
import ReactDOM from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/context/LanguageContext";
import type { AppRouteId } from "@/data/routes";
import { ROUTE_COMPONENTS } from "@/routeComponents";
import "@/styles/index.css";

/**
 * Reads which route was pre-rendered into this file (plan §1.4): the `data-route` attribute,
 * not the URL, so `/index.html`, trailing slashes and `/404.html` hydrate the right component.
 *
 * @param rootElement - The `#root` element.
 * @returns The pre-rendered route id, or `"home"` when the attribute is missing or unknown.
 */
function readRouteId(rootElement: HTMLElement): AppRouteId {
  const { route } = rootElement.dataset;
  return route !== undefined && route in ROUTE_COMPONENTS ? (route as AppRouteId) : "home";
}

const rootElement = document.getElementById("root")!;
const RouteComponent = ROUTE_COMPONENTS[readRouteId(rootElement)];
const app = (
  <React.StrictMode>
    <HelmetProvider>
      <LanguageProvider>
        <RouteComponent />
      </LanguageProvider>
    </HelmetProvider>
  </React.StrictMode>
);

// `npm run dev` serves the empty shell (nothing pre-rendered), so it renders instead.
if (rootElement.hasChildNodes()) {
  ReactDOM.hydrateRoot(rootElement, app);
} else {
  ReactDOM.createRoot(rootElement).render(app);
}
