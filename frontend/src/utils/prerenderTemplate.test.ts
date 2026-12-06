import { describe, expect, it } from "vitest";
import { injectRoute } from "./prerenderTemplate";

/** Minimal shell shaped like the built `dist/index.html`. */
const TEMPLATE =
  '<!doctype html><html lang="en"><head><meta charset="UTF-8" /></head>' +
  '<body><div id="root"></div><script type="module" src="/a.js"></script></body></html>';

/** Rendered route used by every case. */
const ROUTE = {
  routeId: "home" as const,
  html: "<main><h1>Name</h1></main>",
  head: "<title>Title</title>"
};

describe("injectRoute (plan §1.3, AC-004-02 precondition)", () => {
  it("injects the route html into #root and tags it with data-route", () => {
    const output = injectRoute(TEMPLATE, ROUTE);

    expect(output).toContain('<div id="root" data-route="home"><main><h1>Name</h1></main></div>');
    expect(output).not.toContain('<div id="root"></div>');
  });

  it("inserts the head output right before </head>", () => {
    const output = injectRoute(TEMPLATE, ROUTE);

    expect(output).toContain('<meta charset="UTF-8" /><title>Title</title></head>');
  });

  it("keeps the rest of the template untouched", () => {
    const output = injectRoute(TEMPLATE, ROUTE);

    expect(output.startsWith('<!doctype html><html lang="en"><head>')).toBe(true);
    expect(output).toContain('<script type="module" src="/a.js"></script></body></html>');
  });

  it("does not expand $-patterns from the rendered html", () => {
    const output = injectRoute(TEMPLATE, { ...ROUTE, html: "<p>$& $1 $$</p>" });

    expect(output).toContain('data-route="home"><p>$& $1 $$</p></div>');
  });

  it("throws, naming the route, on a template without the root marker", () => {
    const drifted = TEMPLATE.replace('<div id="root"></div>', '<div id="app"></div>');

    expect(() => injectRoute(drifted, ROUTE)).toThrow(/home/);
  });

  it("throws on a template without </head>", () => {
    expect(() => injectRoute(TEMPLATE.replace("</head>", ""), ROUTE)).toThrow(/home/);
  });
});
