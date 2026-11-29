import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

/**
 * Creates the Vitest configuration for the live CV link check (spec 002, plan §1.8).
 *
 * It extends the Vite config for the `@` alias, runs in Node with no setup files and only picks
 * up `*.live.ts` files, so `npm test` never touches the network.
 *
 * @returns Vitest configuration object.
 */
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "node",
      include: ["src/**/*.live.ts"],
      coverage: { enabled: false }
    }
  })
);
