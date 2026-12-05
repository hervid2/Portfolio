import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_DIR = fileURLToPath(new URL(".", import.meta.url));

/**
 * Creates Vite configuration for the frontend application.
 *
 * @returns Vite configuration object.
 */
export default defineConfig({
  plugins: [react()],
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
