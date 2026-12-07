import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { HERO_NAME } from "@/components/sections/HeroIntro";
import { OG_IMAGE_HEIGHT, OG_IMAGE_MARKET_LINE, OG_IMAGE_WIDTH } from "@/data/linkPreview";
import { enDictionary } from "@/i18n/en";
import {
  OG_IMAGE_FONT,
  OG_IMAGE_LINES,
  OG_SAFE_BAND,
  OG_SAFE_PADDING,
  buildOgImageHtml,
  readThemeColors
} from "./ogImageTemplate";

/** Fixed fixture: a `:root` block shaped like `src/styles/index.css`, plus a light theme. */
const FIXTURE_CSS = `
:root {
  font-family: "Inter", system-ui, sans-serif;
  --surface-base: 1 2 3;
  --surface-card: 4 5 6;
  --text-primary: 7 8 9;
  --text-secondary: 10 11 12;
  --border-subtle: 13 14 15;
  --accent-cyan: 16 17 18;
  --shadow-card: 0 14px 40px rgba(0, 0, 0, 0.35);
}
html.theme-light {
  --surface-base: 250 251 252;
}`;

/** The colors the fixture must yield. */
const FIXTURE_COLORS = {
  surfaceBase: "rgb(1 2 3)",
  textPrimary: "rgb(7 8 9)",
  textSecondary: "rgb(10 11 12)",
  borderSubtle: "rgb(13 14 15)",
  accentCyan: "rgb(16 17 18)"
};

/** `frontend/src/styles/index.css`, the real theme source the render script reads. */
const INDEX_CSS = resolve(dirname(fileURLToPath(import.meta.url)), "../styles/index.css");

/** The image HTML built from the fixture colors and the real lines and font. */
const html = buildOgImageHtml({
  lines: OG_IMAGE_LINES,
  colors: readThemeColors(FIXTURE_CSS),
  fontFamily: OG_IMAGE_FONT
});

describe("AC-005-07 the image text is the BR-006 copy from data", () => {
  it("AC-005-07 the four lines are name, hero role, README stack and the market line", () => {
    expect(OG_IMAGE_LINES).toEqual([
      HERO_NAME,
      enDictionary.hero.role,
      enDictionary.hero.stack,
      OG_IMAGE_MARKET_LINE
    ]);
    expect(OG_IMAGE_LINES[3]).toContain("US, Canada and LATAM");
  });

  it("AC-005-07 the built HTML draws every line and nothing says 'Full-stack'", () => {
    for (const line of OG_IMAGE_LINES) expect(html).toContain(line);
    expect(html).not.toContain("Full-stack");
    expect(OG_IMAGE_LINES.filter((line) => line.includes("Full-stack"))).toEqual([]);
  });

  it("AC-005-07 a line with <, > or & is drawn as escaped text, not markup", () => {
    const escaped = buildOgImageHtml({
      lines: ["<b>&</b>", "role", "stack", "market"],
      colors: readThemeColors(FIXTURE_CSS),
      fontFamily: OG_IMAGE_FONT
    });
    expect(escaped).toContain('<p class="name">&lt;b&gt;&amp;&lt;/b&gt;</p>');
    expect(escaped).not.toContain("<b>");
  });
});

describe("CL-18 the template writes no color of its own", () => {
  it("CL-18 readThemeColors reads the :root variables as rgb() values", () => {
    expect(readThemeColors(FIXTURE_CSS)).toEqual(FIXTURE_COLORS);
  });

  it("CL-18 a missing variable is an error, not a silent default", () => {
    expect(() => readThemeColors(":root { --surface-base: 1 2 3; }")).toThrow("--text-primary");
  });

  it("CL-18 the real index.css yields every color", () => {
    const colors = readThemeColors(readFileSync(INDEX_CSS, "utf8"));
    expect(Object.keys(colors).sort()).toEqual(Object.keys(FIXTURE_COLORS).sort());
  });

  it("CL-18 the HTML has no hex color and only rgb() values parsed from the CSS", () => {
    expect(html).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    const allowed = Object.values(FIXTURE_COLORS);
    const used = html.match(/rgba?\([^)]*\)/g) ?? [];
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((color) => !allowed.includes(color))).toEqual([]);
    expect(html).not.toMatch(/\b(hsla?|hwb|lab|lch|color)\(/);
  });
});

describe("CL-08 the text box stays inside the safe area", () => {
  it("CL-08 padding ≥ 60 px on every edge keeps the box inside the y 15 … 615 band", () => {
    expect(OG_SAFE_PADDING).toBeGreaterThanOrEqual(60);
    expect(OG_SAFE_BAND).toEqual({ top: 15, bottom: 615 });
    expect(OG_SAFE_PADDING).toBeGreaterThanOrEqual(OG_SAFE_BAND.top);
    expect(OG_IMAGE_HEIGHT - OG_SAFE_PADDING).toBeLessThanOrEqual(OG_SAFE_BAND.bottom);
  });

  it("CL-08 the HTML is 1200×630 and insets the text box by the padding", () => {
    expect(html).toContain(`width: ${OG_IMAGE_WIDTH}px`);
    expect(html).toContain(`height: ${OG_IMAGE_HEIGHT}px`);
    expect(html).toContain(`inset: ${OG_SAFE_PADDING}px`);
    expect(html).toContain(`font-family: "${OG_IMAGE_FONT}"`);
  });
});
