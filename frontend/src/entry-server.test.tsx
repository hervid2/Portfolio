// @vitest-environment node
import { lazy, Suspense } from "react";
import { describe, expect, it } from "vitest";
import { HERO_NAME } from "@/components/sections/HeroIntro";
import { projects } from "@/data/projects";
import { renderElementToHtml, renderRoute } from "./entry-server";

/** Route id used by the fixtures, so the error message can be matched. */
const FIXTURE_ROUTE_ID = "fixture-window-route";

/**
 * Test fixture (not product code): reads `window` during render, which throws under Node (E1).
 *
 * @returns A paragraph with the viewport width.
 */
function WindowReader(): JSX.Element {
  return <p>{window.innerWidth}</p>;
}

/** The same fixture behind a `lazy()` boundary, as the portfolio sections are. */
const LazyWindowReader = lazy(async () => ({ default: WindowReader }));

describe("AC-004-03 renderElementToHtml in a Node environment", () => {
  it("AC-004-03 a component reading window outside Suspense rejects naming the route", async () => {
    await expect(renderElementToHtml(<WindowReader />, FIXTURE_ROUTE_ID)).rejects.toThrow(
      FIXTURE_ROUTE_ID
    );
  });

  it("AC-004-03 a lazy window reader inside Suspense rejects naming the route", async () => {
    const element = (
      <Suspense fallback={<p>fallback</p>}>
        <LazyWindowReader />
      </Suspense>
    );

    await expect(renderElementToHtml(element, FIXTURE_ROUTE_ID)).rejects.toThrow(FIXTURE_ROUTE_ID);
  });
});

describe("AC-004-03 renderRoute renders the real routes on the server", () => {
  it("AC-004-03 home resolves with the hero name, a project title, no Loading...", async () => {
    const { html } = await renderRoute("home");

    expect(html).toContain(HERO_NAME);
    expect(html).toContain(projects[0].title);
    expect(html).not.toContain("Loading...");
  });

  it("AC-004-03 home head output carries exactly one <title>", async () => {
    const { head } = await renderRoute("home");

    expect(head.match(/<title/g)).toHaveLength(1);
    expect(head).toContain('name="description"');
  });

  it("AC-004-03 notFound resolves with a noindex head and one <title>", async () => {
    const { head } = await renderRoute("notFound");

    expect(head.match(/<title/g)).toHaveLength(1);
    expect(head).toContain("noindex");
  });
});
