// Open Graph image template (spec 005, plan §1.4). Pure: it builds an HTML string that the
// manual render script (`npm run og:image`) screenshots. No color value is written here: every
// color comes from the `:root` variables of `src/styles/index.css` (CL-18).
import { HERO_NAME } from "@/components/sections/HeroIntro";
import { OG_IMAGE_HEIGHT, OG_IMAGE_MARKET_LINE, OG_IMAGE_WIDTH } from "@/data/linkPreview";
import { enDictionary } from "@/i18n/en";

/** Theme colors the image uses, as CSS `rgb()` values. */
export interface ThemeColors {
  surfaceBase: string;
  textPrimary: string;
  textSecondary: string;
  borderSubtle: string;
  accentCyan: string;
}

/** Input of {@link buildOgImageHtml}. */
export interface OgImageInput {
  /** Name, role, stack and market lines, in that order (H-04). */
  lines: readonly [string, string, string, string];
  /** Colors parsed from the theme CSS. */
  colors: ThemeColors;
  /** Named system font the image is drawn with. */
  fontFamily: string;
}

/** H-04, the four lines drawn in the image, read from the same data as the page (CL-11). */
export const OG_IMAGE_LINES = [
  HERO_NAME,
  enDictionary.hero.role,
  enDictionary.hero.stack,
  OG_IMAGE_MARKET_LINE
] as const;

/** Font of the image: what the site renders on the Windows render machine (D-6, plan B-5). */
export const OG_IMAGE_FONT = "Segoe UI";

/**
 * Environment the committed image was rendered in (CL-07 (a)). Re-render only on a machine that
 * matches it, so the font and metrics stay the same (plan R-4, R-13).
 */
export const OG_RENDER_ENV = {
  os: "Windows 11",
  chromium: "159.0.8154.6 (Playwright 1.65.1)",
  font: OG_IMAGE_FONT
} as const;

/** Minimum distance in px from the text box to every edge of the image (CL-08). */
export const OG_SAFE_PADDING = 60;

/** Vertical band in px that a 2:1 crop of the image keeps; all text stays inside it (CL-08). */
export const OG_SAFE_BAND = { top: 15, bottom: 615 } as const;

/** CSS variable name → key of {@link ThemeColors}. */
const COLOR_VARIABLES: ReadonlyArray<[string, keyof ThemeColors]> = [
  ["surface-base", "surfaceBase"],
  ["text-primary", "textPrimary"],
  ["text-secondary", "textSecondary"],
  ["border-subtle", "borderSubtle"],
  ["accent-cyan", "accentCyan"]
];

/**
 * Reads the theme colors from the `:root` block of a stylesheet, where each one is written as
 * `--name: R G B;` (the Tailwind token format of `src/styles/index.css`).
 *
 * @param css - Stylesheet text.
 * @returns Every color the image needs, as `rgb(R G B)`.
 * @throws Error naming the first variable that is missing.
 */
export function readThemeColors(css: string): ThemeColors {
  const rootBlock = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";
  const channels = new Map(
    [...rootBlock.matchAll(/--([\w-]+):\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*;/g)].map(
      ([, name, red, green, blue]) => [name, `rgb(${red} ${green} ${blue})`]
    )
  );
  const entries = COLOR_VARIABLES.map(([variable, key]) => {
    const color = channels.get(variable);
    if (!color) throw new Error(`Theme variable --${variable} not found in :root`);
    return [key, color];
  });
  return Object.fromEntries(entries) as ThemeColors;
}

/**
 * Escapes text for an HTML text node.
 *
 * @param text - Raw text.
 * @returns The text with `&`, `<` and `>` escaped.
 */
function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Builds the stylesheet of the image: 1200×630 canvas, a text box inset by the safe padding.
 *
 * @param colors - Theme colors.
 * @param fontFamily - Named font.
 * @returns The CSS text.
 */
function buildStyles(colors: ThemeColors, fontFamily: string): string {
  return `
html, body { margin: 0; padding: 0; }
body { position: relative; width: ${OG_IMAGE_WIDTH}px; height: ${OG_IMAGE_HEIGHT}px;
  overflow: hidden; background: ${colors.surfaceBase}; font-family: "${fontFamily}"; }
.box { position: absolute; inset: ${OG_SAFE_PADDING}px; display: flex; flex-direction: column;
  justify-content: center; }
.bar { width: 96px; height: 8px; border-radius: 4px; background: ${colors.accentCyan};
  margin-bottom: 36px; }
.name { margin: 0; font-size: 76px; font-weight: 700; line-height: 1.1;
  color: ${colors.textPrimary}; }
.role { margin: 16px 0 0; font-size: 48px; font-weight: 600; color: ${colors.accentCyan}; }
.stack { margin: 40px 0 0; padding-top: 24px; border-top: 2px solid ${colors.borderSubtle};
  font-size: 26px; color: ${colors.textSecondary}; }
.market { margin: 14px 0 0; font-size: 26px; color: ${colors.textSecondary}; }`;
}

/**
 * Builds the self-contained HTML document of the Open Graph image (plan §1.4).
 *
 * @param input - Lines, colors and font.
 * @returns The HTML document, 1200×630 px.
 */
export function buildOgImageHtml({ lines, colors, fontFamily }: OgImageInput): string {
  const [name, role, stack, market] = lines.map(escapeHtml);
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><style>${buildStyles(colors, fontFamily)}</style></head>
<body><div class="box">
<div class="bar"></div>
<p class="name">${name}</p>
<p class="role">${role}</p>
<p class="stack">${stack}</p>
<p class="market">${market}</p>
</div></body>
</html>`;
}
