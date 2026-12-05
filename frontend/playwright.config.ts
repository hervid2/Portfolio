// Playwright configuration for the e2e suite (spec 004, plan §1.8).
// The suite runs against a fresh `npm run build`: Playwright starts the preview server itself
// and stops it at the end, so no stray preview process is left behind.
import { defineConfig, devices } from "@playwright/test";

const PREVIEW_URL = "http://localhost:4173";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: PREVIEW_URL,
    trace: "retain-on-failure"
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run preview -- --port 4173 --strictPort",
    url: PREVIEW_URL,
    reuseExistingServer: false,
    timeout: 60_000
  }
});
