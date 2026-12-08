import { describe, expect, it } from "vitest";
import { OG_IMAGE_ALT, OG_IMAGE_PATH } from "./linkPreview";
import { ROUTES, isShareableRoute, toCaseStudyPath, type ShareableRoute } from "./routes";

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
      {
        id: "home",
        path: "/",
        outputFile: "index.html",
        preview: { imagePath: OG_IMAGE_PATH, imageAlt: OG_IMAGE_ALT }
      },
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

/**
 * Typed fixture of a shareable route (`path` set) without `preview`. If `preview` ever becomes
 * optional, the directive below is unused and `npm run typecheck` fails (AC-005-01, CL-10).
 */
// @ts-expect-error -- preview is required on a shareable route (AC-005-01)
const fixtureWithoutPreview: ShareableRoute = {
  id: "home",
  path: "/fixture",
  outputFile: "fixture.html"
};

describe("AC-005-01 every shareable route has link-preview data", () => {
  it("AC-005-01 every route with a path has a non-empty image path and image alt", () => {
    const shareable = ROUTES.filter((route) => route.path !== null);
    expect(shareable.length).toBeGreaterThan(0);
    for (const route of shareable) {
      expect(isShareableRoute(route)).toBe(true);
      if (!isShareableRoute(route)) continue;
      expect(route.preview.imagePath.startsWith("/")).toBe(true);
      expect(route.preview.imageAlt.trim()).not.toBe("");
    }
  });

  it("AC-005-01 the route without a path is not shareable", () => {
    const unlisted = ROUTES.filter((route) => route.path === null);
    for (const route of unlisted) expect(isShareableRoute(route)).toBe(false);
  });

  it("AC-005-01 the typed fixture without preview stays a fixture", () => {
    expect(fixtureWithoutPreview.path).toBe("/fixture");
  });
});

describe("AC-006-03 case study path", () => {
  it("AC-006-03 toCaseStudyPath builds /case-studies/<slug>", () => {
    expect(toCaseStudyPath("slicing-edge")).toBe("/case-studies/slicing-edge");
    expect(toCaseStudyPath("flyworkflow")).toBe("/case-studies/flyworkflow");
  });
});
