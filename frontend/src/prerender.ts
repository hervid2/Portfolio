import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ROUTES, type AppRoute } from "@/data/routes";
import { renderRoute } from "@/entry-server";
import { injectRoute } from "@/utils/prerenderTemplate";

/** Client build output: `dist-ssr/prerender.js` → `dist/` (plan §1.1). */
const DIST_DIR = fileURLToPath(new URL("../dist/", import.meta.url));

/** Longest a single route may take to render before the build fails (plan R-P9). */
const RENDER_TIMEOUT_MS = 30_000;

/**
 * Rejects with the route id when a promise does not settle in time (plan R-P9).
 *
 * @param work - The pending render.
 * @param routeId - The route being rendered, named in the rejection.
 * @param timeoutMs - How long to wait.
 * @returns The value of `work` when it settles first.
 */
function withTimeout<T>(work: Promise<T>, routeId: string, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Pre-render failed for route ${routeId}: timed out after ${timeoutMs} ms`));
    }, timeoutMs);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Renders one route and writes it into `dist/<outputFile>`, creating its parent folder first
 * (nested files such as `case-studies/<slug>/index.html`, spec 006 CL-19).
 *
 * @param template - The built `dist/index.html`, read before any route is written.
 * @param route - The route table entry.
 * @returns Resolves once the file is written.
 */
async function prerenderRoute(template: string, route: AppRoute): Promise<void> {
  const rendered = await withTimeout(renderRoute(route.id), route.id, RENDER_TIMEOUT_MS);
  const document = injectRoute(template, { routeId: route.id, ...rendered });
  const target = `${DIST_DIR}${route.outputFile}`;
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, document, "utf8");
}

/**
 * Pre-renders every route of the route table (ADR-0003, AC-004-02). Prints nothing on
 * success; any failure rejects with the route id, so Node exits non-zero (E1).
 *
 * @returns Resolves once every route file is written.
 */
async function prerenderAll(): Promise<void> {
  const template = await readFile(`${DIST_DIR}index.html`, "utf8");
  for (const route of ROUTES) {
    await prerenderRoute(template, route);
  }
}

// No top-level await: the lazy section chunks import back from this entry, and the SSR target
// (es2020) rejects it. A rethrown error leaves Node to print it; the exit code is set first.
prerenderAll().catch((error: unknown) => {
  process.exitCode = 1;
  throw error;
});
