import type { AppRouteId } from "@/data/routes";

/** Empty root element that Vite writes into `dist/index.html`. */
const ROOT_MARKER = '<div id="root"></div>';

/** Closing head tag; the route's head output goes right before it. */
const HEAD_CLOSE = "</head>";

/** A route rendered on the server, ready to be written into the HTML shell. */
export interface InjectableRoute {
  /** Route id, written as `data-route` so the client hydrates the same component. */
  routeId: AppRouteId;
  /** Markup of the route component. */
  html: string;
  /** Helmet head output (title and meta tags). */
  head: string;
}

/**
 * Writes a server-rendered route into the built HTML shell (plan §1.3): the markup goes into
 * `#root`, tagged with `data-route`, and the head output goes before `</head>`.
 *
 * @param template - The built `dist/index.html` content.
 * @param route - The rendered route and its id.
 * @returns The full HTML document for the route.
 * @throws {Error} When the template lacks the empty root or `</head>` (template drift).
 */
export function injectRoute(template: string, route: InjectableRoute): string {
  const { routeId, html, head } = route;
  if (!template.includes(ROOT_MARKER) || !template.includes(HEAD_CLOSE)) {
    throw new Error(
      `Pre-render failed for route ${routeId}: template lacks ${ROOT_MARKER} or ${HEAD_CLOSE}`
    );
  }
  const root = `<div id="root" data-route="${routeId}">${html}</div>`;
  const withHead = template.replace(HEAD_CLOSE, () => `${head}${HEAD_CLOSE}`);
  return withHead.replace(ROOT_MARKER, () => root);
}
