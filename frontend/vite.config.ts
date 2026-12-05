import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync, readFileSync, statSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join, normalize, resolve, sep } from "node:path";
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
 * Tells whether a request path maps to a file Vite's preview server would serve from `dist/`
 * (the file itself or `<path>/index.html`). Paths escaping `dist/` count as missing.
 *
 * @param pathname - URL path without the query string.
 * @returns `true` when a matching file exists.
 */
function hasDistFile(pathname: string): boolean {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return false;
  }
  const target = normalize(join(DIST_DIR, decoded));
  if (target !== DIST_DIR && !target.startsWith(DIST_DIR + sep)) {
    return false;
  }
  return isFile(target) || isFile(join(target, "index.html"));
}

/**
 * Tells whether a preview request is an HTML page load for a path with no built file.
 *
 * @param req - Incoming preview request.
 * @returns `true` when the request should get the not-found page with status 404.
 */
function isUnknownPageRequest(req: IncomingMessage): boolean {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return false;
  }
  if (!(req.headers.accept ?? "").includes("text/html")) {
    return false;
  }
  const pathname = (req.url ?? "/").split("?")[0] ?? "/";
  return pathname !== "/" && !hasDistFile(pathname);
}

/**
 * Preview-only plugin: answers unknown page paths with status 404 and `dist/404.html`, as
 * Vercel does, instead of Vite's SPA fallback (plan §1.6). `npm run dev` is not affected.
 *
 * @returns Vite plugin registering a pre middleware on the preview server.
 */
function notFoundPreviewPlugin(): Plugin {
  return {
    name: "not-found-preview",
    configurePreviewServer(server) {
      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
        if (!isUnknownPageRequest(req)) {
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
