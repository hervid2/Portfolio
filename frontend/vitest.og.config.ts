import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

/**
 * Creates the Vitest configuration for the manual Open Graph image render (spec 005, plan §1.4).
 *
 * It extends the Vite config for the `@` alias, runs in Node with no setup files and only picks
 * up `*.og.ts` files, so `npm test` never launches a browser. Run it with
 * `npm run og:image --prefix frontend`.
 *
 * @returns Vitest configuration object.
 */
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "node",
      include: ["src/**/*.og.ts"],
      testTimeout: 120_000,
      coverage: { enabled: false }
    }
  })
);
