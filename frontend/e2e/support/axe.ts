import { createRequire } from "node:module";
import type { Page } from "@playwright/test";
import type * as AxeCore from "axe-core";

declare global {
  interface Window {
    axe?: typeof AxeCore;
  }
}

/**
 * Local path of the axe engine. It is resolved from `node_modules`, never fetched from a CDN
 * (AC-004-12, spec 003 H-4).
 */
const AXE_SCRIPT_PATH = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

/** Impacts that fail AC-004-12. */
const FAILING_IMPACTS = ["serious", "critical"];

/** Time a section gets to finish its entry animation once scrolled into view (baseline: 2 s). */
const SECTION_SETTLE_MS = 2000;

/** One serious or critical violation: rule id, impact and the selector of one node. */
export interface AxeFinding {
  rule: string;
  impact: string;
  target: string;
}

/**
 * Injects axe-core into the page from the local `node_modules` file.
 *
 * @param page - Loaded page.
 * @returns Promise that resolves once `window.axe` is defined.
 */
export async function injectAxe(page: Page): Promise<void> {
  await page.addScriptTag({ path: AXE_SCRIPT_PATH });
  await page.waitForFunction(() => window.axe !== undefined);
}

/**
 * Runs axe on one context and keeps only the serious and critical violations, one finding per
 * rule and node.
 *
 * @param page - Page with axe injected.
 * @param selector - CSS selector of the context, or `null` for the whole document.
 * @returns Findings of this run.
 */
export async function runAxe(page: Page, selector: string | null): Promise<AxeFinding[]> {
  return page.evaluate(
    async ([context, impacts]) => {
      const axe = window.axe;
      if (axe === undefined) {
        throw new Error("axe-core is not injected");
      }
      const results = await axe.run(context ?? document, { resultTypes: ["violations"] });
      return results.violations
        .filter((violation) => impacts.includes(violation.impact ?? ""))
        .flatMap((violation) =>
          violation.nodes.map((node) => ({
            rule: violation.id,
            impact: violation.impact ?? "",
            target: node.target.map(String).join(" ")
          }))
        );
    },
    [selector, FAILING_IMPACTS] as const
  );
}

/**
 * Scans a page with the baseline method: each section is scrolled into view, given 2 s and
 * scanned on its own (sections out of view reset to `opacity: 0`, DEBT-010); then one run on the
 * whole document covers the navbar, the footer and the landmarks. Findings are merged by rule
 * and node.
 *
 * @param page - Page with axe injected.
 * @param sectionIds - Ids of the sections to scan one by one (may be empty).
 * @returns Merged findings, sorted by rule and node.
 */
export async function scanPage(page: Page, sectionIds: readonly string[]): Promise<AxeFinding[]> {
  const merged = new Map<string, AxeFinding>();
  const addAll = (findings: AxeFinding[]): void => {
    findings.forEach((finding) => merged.set(`${finding.rule}|${finding.target}`, finding));
  };
  for (const id of sectionIds) {
    await page.locator(`#${id}`).evaluate((section) => {
      section.scrollIntoView({ block: "start" });
    });
    await page.waitForTimeout(SECTION_SETTLE_MS);
    addAll(await runAxe(page, `#${id}`));
  }
  addAll(await runAxe(page, null));
  return [...merged.values()].sort((a, b) =>
    `${a.rule}|${a.target}`.localeCompare(`${b.rule}|${b.target}`)
  );
}
