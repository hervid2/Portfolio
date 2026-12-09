import { availableParallelism } from "node:os";
import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

/**
 * Creates the Vitest configuration by extending the Vite config, so the `@` alias is shared.
 *
 * @returns Vitest configuration object.
 */
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      include: ["src/**/*.test.{ts,tsx}"],
      restoreMocks: true,
      // DEBT-035: the default (CPUs - 1 = 11 forks on a 4 P-core laptop) oversubscribes the CPU,
      // so the cold first test of a file can exceed the 5 s timeout. A cap of 4 keeps the same
      // wall time; CI (4 vCPU -> 3 workers) is unaffected. Timeouts are unchanged on purpose.
      maxWorkers: Math.max(1, Math.min(4, availableParallelism() - 1)),
      coverage: {
        provider: "v8",
        reporter: ["text", "lcov"],
        reportsDirectory: "./coverage",
        include: ["src/**/*.{ts,tsx}"],
        exclude: [
          "src/**/*.test.{ts,tsx}",
          "src/**/*.live.ts",
          "src/**/*.check.ts",
          "src/test/**",
          "**/*.d.ts",
          "src/main.tsx",
          "src/prerender.ts"
        ]
      }
    }
  })
);
