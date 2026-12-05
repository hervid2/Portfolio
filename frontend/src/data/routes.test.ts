import { describe, expect, it } from "vitest";
import { ROUTES } from "./routes";

/**
 * Checks that a list has no repeated values.
 *
 * @param values - The values to check.
 * @returns True when every value appears once.
 */
function isUnique(values: readonly unknown[]): boolean {
  return new Set(values).size === values.length;
}

describe("AC-004-01 route table", () => {
  it("AC-004-01 has exactly home (/ → index.html) and notFound (→ 404.html)", () => {
    expect(ROUTES).toEqual([
      { id: "home", path: "/", outputFile: "index.html" },
      { id: "notFound", path: null, outputFile: "404.html" }
    ]);
  });

  it("AC-004-01 ids, non-null paths and output files are unique", () => {
    const paths = ROUTES.map((route) => route.path).filter((path) => path !== null);
    expect(isUnique(ROUTES.map((route) => route.id))).toBe(true);
    expect(isUnique(paths)).toBe(true);
    expect(isUnique(ROUTES.map((route) => route.outputFile))).toBe(true);
  });

  it("AC-004-01 every non-null path starts with /", () => {
    const paths = ROUTES.map((route) => route.path).filter((path) => path !== null);
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) expect(path.startsWith("/")).toBe(true);
  });
});
