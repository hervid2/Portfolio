import { Writable } from "node:stream";
import type { ReactElement } from "react";
import { renderToPipeableStream } from "react-dom/server";
import { HelmetProvider, type HelmetServerState } from "react-helmet-async";
import { LanguageProvider } from "@/context/LanguageContext";
import type { AppRouteId } from "@/data/routes";
import { ROUTE_COMPONENTS } from "@/routeComponents";

/** A route rendered on the server: the root markup and the head output. */
export interface RenderedRoute {
  /** Markup that goes inside `#root`. */
  html: string;
  /** Helmet title, meta and link tags that go before `</head>`. */
  head: string;
}

/**
 * Builds the error a failed render rejects with; it always names the route (AC-004-03).
 *
 * @param routeId - The route being rendered.
 * @param cause - What React reported.
 * @returns The error to reject with.
 */
function toRenderError(routeId: string, cause: unknown): Error {
  const reason = cause instanceof Error ? cause.message : String(cause);
  return new Error(`Pre-render failed for route ${routeId}: ${reason}`);
}

/**
 * Builds a writable stream that collects the chunks React pipes into it as one string.
 *
 * @param onFinish - Called with the full markup once the stream ends.
 * @returns The collecting stream.
 */
function createCollector(onFinish: (html: string) => void): Writable {
  const chunks: Buffer[] = [];
  const collector = new Writable({
    write(chunk: Buffer | string, _encoding, callback): void {
      chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
      callback();
    }
  });
  collector.on("finish", () => onFinish(Buffer.concat(chunks).toString("utf8")));
  return collector;
}

/**
 * Renders an element to HTML on the server, waiting for every Suspense boundary (plan §1.3).
 * `onError` rejects too: an error inside a boundary never reaches `onShellError`, and React
 * would otherwise ship a client-render fallback while the build passes.
 *
 * @param element - The element to render.
 * @param routeId - The route id, named in any rejection.
 * @returns The full markup, with no Suspense fallback left in it.
 */
export function renderElementToHtml(element: ReactElement, routeId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let failed = false;
    /**
     * Records the first failure and rejects with the route id.
     *
     * @param cause - What React reported.
     */
    const fail = (cause: unknown): void => {
      failed = true;
      reject(toRenderError(routeId, cause));
    };
    const stream = renderToPipeableStream(element, {
      onAllReady() {
        if (failed) return;
        stream.pipe(createCollector(resolve));
      },
      onShellError: fail,
      onError: fail
    });
  });
}

/**
 * Reads the Helmet head output (title, meta and link tags, e.g. the canonical; spec 005)
 * collected during the render.
 *
 * @param helmet - The server state Helmet wrote into the provider context.
 * @returns The head markup, or an empty string when nothing was collected.
 */
function readHead(helmet: HelmetServerState | undefined): string {
  if (!helmet) return "";
  return helmet.title.toString() + helmet.meta.toString() + helmet.link.toString();
}

/**
 * Renders one route of the route table with the app providers (EN first render, plan §1.3).
 *
 * @param routeId - The route to render.
 * @returns The root markup and the head output of the route.
 */
export async function renderRoute(routeId: AppRouteId): Promise<RenderedRoute> {
  const RouteComponent = ROUTE_COMPONENTS[routeId];
  const helmetContext: { helmet?: HelmetServerState } = {};
  const html = await renderElementToHtml(
    <HelmetProvider context={helmetContext}>
      <LanguageProvider>
        <RouteComponent />
      </LanguageProvider>
    </HelmetProvider>,
    routeId
  );
  return { html, head: readHead(helmetContext.helmet) };
}
