/**
 * Live CV link check (NFR-013, spec 002 §8.2, AC-002-14b).
 *
 * Hits the real Google Drive URLs from `data/contact.ts`. It is not part of `npm test`: the
 * `.live.ts` suffix is only picked up by `vitest.links.config.ts`
 * (`npm run check:cv-links --prefix frontend`) and by the weekly `cv-link-check.yml` workflow.
 */
import { describe, expect, it } from "vitest";

import { checkCvLinks } from "@/utils/cvLinkCheck";

const LIVE_TIMEOUT_MS = 30_000;

describe("CV links (live, NFR-013)", () => {
  it(
    "AC-002-14b: EN and ES CV links resolve to the Drive /view page with the file name",
    async () => {
      const reports = await checkCvLinks();
      const lines = reports.map(
        (report) =>
          `${report.ok ? "PASS" : "FAIL"} ${report.language} ${report.url} — ${report.reason}`
      );
      process.stdout.write(`${lines.join("\n")}\n`);
      expect(reports.map((report) => report.language)).toEqual(["en", "es"]);
      for (const report of reports) {
        expect(report.ok, `${report.language} ${report.url}: ${report.reason}`).toBe(true);
      }
    },
    LIVE_TIMEOUT_MS
  );
});
