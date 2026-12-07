/**
 * Manual render of the Open Graph image (spec 005, plan §1.4). Run with
 * `npm run og:image --prefix frontend` on a machine that matches `OG_RENDER_ENV`; it is not part
 * of `npm test` (only `vitest.og.config.ts` picks up `*.og.ts`).
 *
 * It writes the image to `public/` at `OG_IMAGE_PATH`, and the three approval renders
 * (1200×630, 600×315, 2:1 crop) plus `render-report.json` to `test-results/og-approval/`.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { OG_IMAGE_HEIGHT, OG_IMAGE_PATH, OG_IMAGE_WIDTH } from "@/data/linkPreview";
import {
  OG_IMAGE_FONT,
  OG_IMAGE_LINES,
  OG_RENDER_ENV,
  OG_SAFE_BAND,
  buildOgImageHtml,
  readThemeColors
} from "./ogImageTemplate";

/** `frontend/`; resolved from a string, as in the content check. */
const FRONTEND_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const INDEX_CSS = resolve(FRONTEND_DIR, "src/styles/index.css");
const APPROVAL_DIR = resolve(FRONTEND_DIR, "test-results/og-approval");

/** WhatsApp field limit kept by the spec (ASM-005-05, plan §0.1): the image is ≤ 300 KB. */
const MAX_IMAGE_BYTES = 300_000;

/** JPEG quality of the CL-06 fallback. */
const JPEG_QUALITY = 85;

/** Text nodes whose platform font is checked (CL-07). */
const FONT_CHECKED_SELECTORS = [".name", ".role", ".stack", ".market"] as const;

/**
 * Lists the platform fonts Chromium used to draw one element (CDP `CSS.getPlatformFontsForNode`).
 *
 * @param page - Page with the image.
 * @param selector - CSS selector of the element.
 * @returns The font family names actually used.
 */
async function readPlatformFonts(page: Page, selector: string): Promise<string[]> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument");
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
  const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
  await cdp.detach();
  return fonts.map((font) => font.familyName);
}

/**
 * Shows an image scaled down to a size, as a small preview card does, and screenshots it.
 *
 * @param browser - Running browser.
 * @param image - PNG bytes of the full image.
 * @param width - Target width.
 * @param height - Target height.
 * @returns The PNG bytes of the scaled render.
 */
async function renderScaled(
  browser: Browser,
  image: Buffer,
  width: number,
  height: number
): Promise<Buffer> {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const source = `data:image/png;base64,${image.toString("base64")}`;
  const style = "margin:0;display:block";
  await page.setContent(`<body style="${style}"><img src="${source}" width="${width}"
    height="${height}" style="${style}"></body>`);
  await page.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  const shot = await page.screenshot();
  await page.close();
  return shot;
}

/**
 * Opens a page of the image size with the template built from the theme CSS, fonts loaded.
 *
 * @param browser - Running browser.
 * @returns The page showing the image.
 */
async function openImagePage(browser: Browser): Promise<Page> {
  const page = await browser.newPage({
    viewport: { width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT },
    deviceScaleFactor: 1
  });
  const colors = readThemeColors(readFileSync(INDEX_CSS, "utf8"));
  await page.setContent(
    buildOgImageHtml({ lines: OG_IMAGE_LINES, colors, fontFamily: OG_IMAGE_FONT })
  );
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  return page;
}

/**
 * Writes the three approval renders (ASM-005-08): full size, small card size and the 2:1 crop
 * of the central band (CL-08), plus a JSON report of the render.
 *
 * @param browser - Running browser.
 * @param page - Page showing the image.
 * @param png - PNG bytes of the full image.
 * @param imageBytes - Size of the image written to `public/`.
 */
async function writeApprovalRenders(
  browser: Browser,
  page: Page,
  png: Buffer,
  imageBytes: number
): Promise<void> {
  mkdirSync(APPROVAL_DIR, { recursive: true });
  const cropHeight = OG_SAFE_BAND.bottom - OG_SAFE_BAND.top;
  const crop = await page.screenshot({
    clip: { x: 0, y: OG_SAFE_BAND.top, width: OG_IMAGE_WIDTH, height: cropHeight }
  });
  writeFileSync(resolve(APPROVAL_DIR, "og-1200x630.png"), png);
  writeFileSync(
    resolve(APPROVAL_DIR, "og-600x315.png"),
    await renderScaled(browser, png, 600, 315)
  );
  writeFileSync(resolve(APPROVAL_DIR, "og-crop-1200x600.png"), crop);
  const report = { chromium: browser.version(), font: OG_IMAGE_FONT, bytes: imageBytes };
  writeFileSync(resolve(APPROVAL_DIR, "render-report.json"), `${JSON.stringify(report)}\n`);
}

describe("og:image render (manual, spec 005 T-11)", () => {
  let browser: Browser;
  let page: Page;

  beforeAll(async () => {
    browser = await chromium.launch();
    page = await openImagePage(browser);
  });

  afterAll(async () => {
    await browser?.close();
  });

  it("renders with the named font in the recorded Chromium", async () => {
    expect(browser.version(), "re-render only on OG_RENDER_ENV").toBe(
      OG_RENDER_ENV.chromium.split(" ")[0]
    );
    const faces: Record<string, string[]> = {};
    for (const selector of FONT_CHECKED_SELECTORS) {
      faces[selector] = await readPlatformFonts(page, selector);
      // A weight face of the family (e.g. "Segoe UI Semibold") is the same named font.
      const foreign = faces[selector].filter(
        (face) => face !== OG_IMAGE_FONT && !face.startsWith(`${OG_IMAGE_FONT} `)
      );
      expect(faces[selector].length, selector).toBeGreaterThan(0);
      expect(foreign, selector).toEqual([]);
    }
    mkdirSync(APPROVAL_DIR, { recursive: true });
    writeFileSync(resolve(APPROVAL_DIR, "font-faces.json"), `${JSON.stringify(faces)}\n`);
  });

  it("writes the image and the three approval renders", async () => {
    const png = await page.screenshot({ type: "png" });
    const isJpeg = OG_IMAGE_PATH.endsWith(".jpg");
    const image = isJpeg ? await page.screenshot({ type: "jpeg", quality: JPEG_QUALITY }) : png;
    expect(image.length, "too large: switch OG_IMAGE_PATH to /og-image.jpg (CL-06)").toBeLessThan(
      MAX_IMAGE_BYTES + 1
    );
    writeFileSync(resolve(FRONTEND_DIR, `public${OG_IMAGE_PATH}`), image);
    await writeApprovalRenders(browser, page, png, image.length);
  });
});
