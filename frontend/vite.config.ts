import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, join, normalize, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_DIR = fileURLToPath(new URL(".", import.meta.url));
const DIST_DIR = resolve(ROOT_DIR, "dist");

/**
 * Tells whether a path points to an existing regular file.
 *
 * @param path - Absolute file system path.
 * @returns `true` when the path is a file.
 */
function isFile(path: string): boolean {
  return existsSync(path) && statSync(path).isFile();
}

/**
 * Tells whether every segment of a path under `dist/` exists with this exact case, as on a
 * case-sensitive file system (Vercel, Linux CI), even on Windows or macOS (Vite's own
 * `hasCorrectCase` approach, plan §1.4).
 *
 * @param target - Absolute path inside `dist/`.
 * @returns `true` when each segment appears verbatim in its parent directory listing.
 */
function hasExactCase(target: string): boolean {
  let parent = DIST_DIR;
  for (const segment of relative(DIST_DIR, target).split(sep).filter(Boolean)) {
    if (!readdirSync(parent).includes(segment)) {
      return false;
    }
    parent = join(parent, segment);
  }
  return true;
}

/**
 * Tells whether a path is a regular file under `dist/` whose path matches with exact case.
 *
 * @param target - Absolute path inside `dist/`.
 * @returns `true` when the file exists with that exact case.
 */
function isExactDistFile(target: string): boolean {
  return isFile(target) && hasExactCase(target);
}

/**
 * Maps a request path to an absolute path inside `dist/`. Undecodable paths and paths escaping
 * `dist/` give `null`.
 *
 * @param pathname - URL path without the query string.
 * @returns The absolute path, or `null`.
 */
function toDistPath(pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const target = normalize(join(DIST_DIR, decoded));
  if (target !== DIST_DIR && !target.startsWith(DIST_DIR + sep)) {
    return null;
  }
  return target;
}

/**
 * Tells whether a request path maps to a file Vite's preview server would serve from `dist/`
 * (the file itself or `<path>/index.html`), with case-sensitive matching as on Vercel.
 *
 * @param pathname - URL path without the query string.
 * @returns `true` when a matching file exists.
 */
function hasDistFile(pathname: string): boolean {
  const target = toDistPath(pathname);
  if (target === null) {
    return false;
  }
  return isExactDistFile(target) || isExactDistFile(join(target, "index.html"));
}

/**
 * Tells whether a preview request is an HTML page load (`GET` / `HEAD` accepting `text/html`).
 *
 * @param req - Incoming preview request.
 * @returns `true` for an HTML page load.
 */
function isHtmlPageRequest(req: IncomingMessage): boolean {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return false;
  }
  return (req.headers.accept ?? "").includes("text/html");
}

/**
 * Finds the directory index URL of an extensionless HTML page request, as Vercel serves
 * `<path>/index.html` for `<path>` without `cleanUrls` (plan §1.4). The query is kept.
 *
 * @param req - Incoming preview request.
 * @returns The rewritten URL, or `null` when the request is not such a page load.
 */
function findDirectoryIndexUrl(req: IncomingMessage): string | null {
  if (!isHtmlPageRequest(req)) {
    return null;
  }
  const url = req.url ?? "/";
  const queryStart = url.indexOf("?");
  const pathname = queryStart === -1 ? url : url.slice(0, queryStart);
  const query = queryStart === -1 ? "" : url.slice(queryStart);
  if (pathname.endsWith("/") || extname(pathname) !== "") {
    return null;
  }
  const target = toDistPath(pathname);
  if (target === null || !isExactDistFile(join(target, "index.html"))) {
    return null;
  }
  return `${pathname}/index.html${query}`;
}

/**
 * Tells whether a preview request is an HTML page load for a path with no built file.
 *
 * @param req - Incoming preview request.
 * @returns `true` when the request should get the not-found page with status 404.
 */
function isUnknownPageRequest(req: IncomingMessage): boolean {
  if (!isHtmlPageRequest(req)) {
    return false;
  }
  const pathname = (req.url ?? "/").split("?")[0] ?? "/";
  return pathname !== "/" && !hasDistFile(pathname);
}

/**
 * Preview-only plugin that makes the built preview route pages as Vercel does: an extensionless
 * page path is served from `<path>/index.html` (spec 006 plan §1.4), and unknown page paths get
 * status 404 and `dist/404.html` instead of Vite's SPA fallback (spec 004 plan §1.6). Paths are
 * case-sensitive. `npm run dev` is not affected.
 *
 * @returns Vite plugin registering a pre middleware on the preview server.
 */
function notFoundPreviewPlugin(): Plugin {
  return {
    name: "not-found-preview",
    configurePreviewServer(server) {
      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
        const indexUrl = findDirectoryIndexUrl(req);
        if (indexUrl !== null) {
          req.url = indexUrl;
        }
        if (indexUrl !== null || !isUnknownPageRequest(req)) {
          next();
          return;
        }
        const body = readFileSync(join(DIST_DIR, "404.html"));
        res.statusCode = 404;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(req.method === "HEAD" ? undefined : body);
      });
    }
  };
}

/**
 * Creates Vite configuration for the frontend application.
 *
 * @returns Vite configuration object.
 */
export default defineConfig({
  plugins: [react(), notFoundPreviewPlugin()],
  define: {
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear())
  },
  resolve: {
    alias: {
      "@": resolve(ROOT_DIR, "src")
    }
  },
  server: {
    port: 5173
  },
  ssr: {
    // CJS package without Node named exports: bundle it into the pre-render runner (plan R-P1).
    noExternal: ["react-helmet-async"]
  }
});
