import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

/**
 * Creates the Vitest configuration for the pre-rendered content check (spec 004, plan §1.7).
 *
 * It extends the Vite config for the `@` alias, runs in jsdom (for `DOMParser`) with no setup
 * files and only picks up `*.check.ts` files, which read `dist/`; run it after
 * `npm run build` (`npm run check:prerender --prefix frontend`).
 *
 * @returns Vitest configuration object.
 */
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      include: ["src/**/*.check.ts"],
      // One visible line per primary string, grouped by route (AC-004-05).
      reporters: ["verbose"],
      coverage: { enabled: false }
    }
  })
);
