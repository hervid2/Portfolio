import { StrictMode, type ComponentType, type ReactNode } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { act, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { findCaseStudy } from "@/data/caseStudies";
import { CASE_STUDY_ROUTE_IDS, type AppRouteId } from "@/data/routes";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import type { CaseStudySlug } from "@/types/caseStudy";
import CaseStudyPage from "./CaseStudyPage";
import { renderRoute } from "./entry-server";

/** Both case study slugs (spec 006 §6). */
const SLUGS: CaseStudySlug[] = ["flyworkflow", "slicing-edge"];

/**
 * Wait for the lazy content once its module is loaded. The tests await the module first
 * ({@link loadContentModule}), so this only covers React's retry, not the chunk transform under
 * full-suite load (DEBT-035, T-06b).
 */
const CHUNK_WAIT = { timeout: 10_000 };

/** Bound for loading the content module (transform + evaluation) under full-suite load. */
const MODULE_LOAD_TIMEOUT_MS = 30_000;

/** Test timeout that leaves room for the module load, {@link CHUNK_WAIT} and the server render. */
const TEST_TIMEOUT_MS = 45_000;

/** Storage key the `LanguageProvider` reads (AC-004-09). */
const LANGUAGE_KEY = "portfolio-language";

/**
 * React dev warning caused only by this test setup: the server renderer and the client renderer
 * run in one Vitest process and share the externalized `motion` context objects. In production
 * they never share a process (build vs browser), so this one message is ignored; any other
 * `console.error` (hydration warnings included) still fails the test.
 */
const IN_PROCESS_RENDERER_WARNING =
  "Warning: Detected multiple renderers concurrently rendering the same context provider";

/**
 * Keeps the `console.error` calls a real page load could produce.
 *
 * @param calls - The recorded `console.error` calls.
 * @returns The calls other than the in-process renderer warning.
 */
function unexpectedErrors(calls: unknown[][]): unknown[][] {
  return calls.filter(([message]) => !String(message).startsWith(IN_PROCESS_RENDERER_WARNING));
}

/** Roots and containers created by the hydration test, removed after each test. */
const mounted: Array<{ root: Root; container: HTMLElement }> = [];

afterEach(() => {
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
});

/**
 * Loads the module behind the page's `lazy()` content in the current module graph, so the lazy
 * import resolves from the module cache instead of racing the chunk transform (T-06b).
 *
 * @returns Resolves once the content module is evaluated.
 */
async function loadContentModule(): Promise<void> {
  await import("@/components/sections/CaseStudyContent");
}

describe("AC-006-05 case study page layout", () => {
  beforeAll(loadContentModule, MODULE_LOAD_TIMEOUT_MS);

  it.each(SLUGS)(
    "AC-006-05 %s has exactly one h1 after the lazy content resolves",
    async (slug) => {
      render(
        <HelmetProvider>
          <LanguageProvider>
            <CaseStudyPage slug={slug} />
          </LanguageProvider>
        </HelmetProvider>
      );

      const name = findCaseStudy(slug).title.en;
      await screen.findByRole("heading", { level: 1, name }, CHUNK_WAIT);
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      expect(screen.queryByText(enDictionary.common.loading)).not.toBeInTheDocument();
    },
    TEST_TIMEOUT_MS
  );
});

/**
 * Renders a route on the server with `window` undefined, as the Node pre-render runs it, so a
 * component that branches on `typeof window` renders its server output here too.
 *
 * @param routeId - The route to render.
 * @returns The markup that goes inside `#root`.
 */
async function renderServerHtml(routeId: AppRouteId): Promise<string> {
  vi.stubGlobal("window", undefined);
  try {
    return (await renderRoute(routeId)).html;
  } finally {
    vi.unstubAllGlobals();
  }
}

/**
 * Loads fresh copies of the client modules (as a new page load does), so the `lazy()` content
 * is still unresolved when hydration starts and the dehydrated boundary waits for its chunk.
 *
 * @param routeId - The route to hydrate.
 * @returns The route component, language provider and Helmet provider of the fresh graph.
 */
async function loadClientModules(routeId: AppRouteId): Promise<{
  Route: ComponentType;
  Provider: ComponentType<{ children: ReactNode }>;
  Helmet: typeof HelmetProvider;
}> {
  vi.resetModules();
  const { ROUTE_COMPONENTS } = await import("@/routeComponents");
  const { LanguageProvider: Provider } = await import("@/context/LanguageContext");
  const { HelmetProvider: Helmet } = await import("react-helmet-async");
  return { Route: ROUTE_COMPONENTS[routeId], Provider, Helmet };
}

/**
 * Puts server markup in a `#root` container and hydrates it as `main.tsx` does.
 *
 * @param html - Server markup of the route.
 * @param routeId - The pre-rendered route.
 * @param onRecoverableError - Spy for React's recoverable errors (hydration mismatches).
 */
async function hydrateServerHtml(
  html: string,
  routeId: AppRouteId,
  onRecoverableError: (error: unknown) => void
): Promise<void> {
  const { Route, Provider, Helmet } = await loadClientModules(routeId);
  const container = document.createElement("div");
  container.id = "root";
  container.innerHTML = html;
  document.body.appendChild(container);
  const app = (
    <StrictMode>
      <Helmet>
        <Provider>
          <Route />
        </Provider>
      </Helmet>
    </StrictMode>
  );
  await act(async () => {
    mounted.push({ root: hydrateRoot(container, app, { onRecoverableError }), container });
  });
}

describe("AC-006-07 case study hydration with ES stored (U)", () => {
  it.each(SLUGS)(
    "AC-006-07 %s hydrates to ES with no recoverable error",
    async (slug) => {
      const routeId = CASE_STUDY_ROUTE_IDS[slug];
      const html = await renderServerHtml(routeId);
      const study = findCaseStudy(slug);
      expect(html).toContain(study.title.en);
      localStorage.setItem(LANGUAGE_KEY, "es");
      const onRecoverableError = vi.fn();
      const consoleError = vi.spyOn(console, "error");

      await hydrateServerHtml(html, routeId, onRecoverableError);
      // Hydration has already suspended on the fresh lazy content; wait for that same module
      // in the fresh graph, so the H1 wait below covers only React's retry.
      await loadContentModule();

      await screen.findByRole("heading", { level: 1, name: study.title.es }, CHUNK_WAIT);
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(unexpectedErrors(consoleError.mock.calls)).toEqual([]);
      expect(
        screen.getByRole("heading", { level: 2, name: esDictionary.caseStudy.problem })
      ).toBeInTheDocument();
      await waitFor(
        () => expect(document.title).toBe(esDictionary.head[routeId].title),
        CHUNK_WAIT
      );
      expect(screen.queryByText(esDictionary.common.loading)).not.toBeInTheDocument();
      expect(onRecoverableError).not.toHaveBeenCalled();
      expect(unexpectedErrors(consoleError.mock.calls)).toEqual([]);
    },
    TEST_TIMEOUT_MS
  );
});
