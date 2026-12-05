import { expect, type Locator, type Page } from "@playwright/test";

/** WCAG 2.x AA minimum for normal-size text (AC-004-31, AC-004-21). */
export const MIN_TEXT_CONTRAST = 4.5;

/** An sRGB color with alpha, channels 0 … 255 and alpha 0 … 1. */
export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** Contrast reading of one label: its text, color, effective background and WCAG ratio. */
export interface ContrastReading {
  text: string;
  color: string;
  background: string;
  ratio: number;
}

/** Raw colors read in the page for one label, before compositing. */
interface RawReading {
  text: string;
  color: string;
  /** Background colors at the label center, topmost element first. */
  layers: string[];
  /** Elements in that stack that paint a background image (gradients are not composited). */
  imageLayers: number;
}

/**
 * Parses a computed `rgb()` / `rgba()` color, in the comma or space syntax.
 *
 * @param value - Computed color string.
 * @returns The parsed color.
 */
export function parseColor(value: string): Rgba {
  const match = /^rgba?\(([^)]+)\)$/.exec(value.trim());
  if (match === null) {
    throw new Error(`Unsupported computed color: ${value}`);
  }
  const parts = match[1]
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map(Number);
  const [r, g, b, a = 1] = parts;
  return { r, g, b, a };
}

/**
 * Formats a color as `rgb(r, g, b)` with rounded channels (alpha dropped).
 *
 * @param color - Color to format.
 * @returns The CSS string.
 */
export function formatColor(color: Rgba): string {
  return `rgb(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)})`;
}

/**
 * Paints `top` over `bottom` with source-over alpha compositing; the result is opaque when
 * `bottom` is opaque.
 *
 * @param top - Upper layer.
 * @param bottom - Lower, opaque layer.
 * @returns The composited opaque color.
 */
export function compositeOver(top: Rgba, bottom: Rgba): Rgba {
  const mix = (upper: number, lower: number): number => upper * top.a + lower * (1 - top.a);
  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b), a: 1 };
}

/**
 * Computes the WCAG relative luminance of an opaque sRGB color.
 *
 * @param color - Opaque color.
 * @returns Luminance between 0 and 1.
 */
export function relativeLuminance(color: Rgba): number {
  const linear = (channel: number): number => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(color.r) + 0.7152 * linear(color.g) + 0.0722 * linear(color.b);
}

/**
 * Computes the WCAG contrast ratio between two opaque colors.
 *
 * @param first - One color.
 * @param second - The other color.
 * @returns Ratio between 1 and 21.
 */
export function contrastRatio(first: Rgba, second: Rgba): number {
  const [light, dark] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/**
 * Reads the value of a color token (`--text-primary`, `--accent-cyan`, …) of the active theme.
 *
 * @param page - Loaded page.
 * @param token - Custom property name, with the leading `--`.
 * @returns The token as `rgb(r, g, b)`, the format of a computed opaque color.
 */
export async function readTokenColor(page: Page, token: string): Promise<string> {
  const channels = await page.evaluate(
    (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
    token
  );
  return `rgb(${channels.split(/\s+/).join(", ")})`;
}

/**
 * Scrolls an element to the middle of the viewport (clear of the sticky navbar) and waits until
 * it and every ancestor are fully opaque, so section entry animations have ended (DEBT-010).
 *
 * @param target - Element to bring into view.
 * @returns Promise that resolves once the element is settled.
 */
export async function settleInView(target: Locator): Promise<void> {
  await target.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await expect
    .poll(
      () =>
        target.evaluate((element) => {
          let opacity = 1;
          for (let node: Element | null = element; node !== null; node = node.parentElement) {
            opacity *= Number(getComputedStyle(node).opacity);
          }
          return opacity;
        }),
      { message: "element and ancestors fully opaque" }
    )
    .toBe(1);
}

/**
 * Reads, in the page, the first non-empty text node of an element (its label, not a decorative
 * icon), the computed color of that text and the background colors stacked under its center.
 *
 * @param target - Element that holds the label.
 * @returns The raw reading.
 */
async function readRaw(target: Locator): Promise<RawReading> {
  return target.evaluate((element) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) =>
        node.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP
    });
    const textNode = walker.nextNode();
    if (textNode === null || textNode.parentElement === null) {
      throw new Error("The element has no text label");
    }
    const range = document.createRange();
    range.selectNodeContents(textNode);
    const box = range.getBoundingClientRect();
    const stack = document.elementsFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    const styles = stack.map((node) => getComputedStyle(node));
    return {
      text: textNode.textContent?.trim() ?? "",
      color: getComputedStyle(textNode.parentElement).color,
      layers: styles.map((style) => style.backgroundColor),
      imageLayers: styles.filter((style) => style.backgroundImage !== "none").length
    };
  });
}

/**
 * Measures the contrast of an element's label against what is painted under it: the background
 * colors of every element at the label center (siblings such as the filter pill included) are
 * composited bottom-up over the white canvas.
 *
 * @param target - Element that holds the label, already settled in view.
 * @returns The label text, its color, the effective background and the WCAG ratio.
 */
export async function measureLabel(target: Locator): Promise<ContrastReading> {
  const raw = await readRaw(target);
  expect(raw.imageLayers, `no background image under "${raw.text}"`).toBe(0);
  const canvas: Rgba = { r: 255, g: 255, b: 255, a: 1 };
  const background = [...raw.layers]
    .reverse()
    .reduce((below, layer) => compositeOver(parseColor(layer), below), canvas);
  const text = compositeOver(parseColor(raw.color), background);
  return {
    text: raw.text,
    color: raw.color,
    background: formatColor(background),
    ratio: Math.round(contrastRatio(text, background) * 100) / 100
  };
}

/**
 * Waits until React owns the hero `h1` (hydration done) and `<html lang>` is set.
 *
 * @param page - Page after navigation.
 * @param language - Expected `<html lang>` value.
 * @returns Promise that resolves once the page is hydrated.
 */
export async function waitForHydration(page: Page, language: string): Promise<void> {
  await page.waitForFunction((lang) => {
    const heading = document.querySelector("h1");
    const hydrated =
      heading !== null && Object.keys(heading).some((key) => key.startsWith("__reactFiber$"));
    return hydrated && document.documentElement.lang === lang;
  }, language);
}
