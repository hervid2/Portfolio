// Link-preview constants (spec 005, plan §1.1). Pure data: no component import, because the e2e
// TypeScript project compiles this file too (plan R-7).

/** Canonical origin of the site; every preview URL is absolute on it (ASM-005-02). */
export const SITE_ORIGIN = "https://portfolio-hernan-cardona.vercel.app";

/** Served path of the Open Graph image (US-03). */
export const OG_IMAGE_PATH = "/og-image.png";

/** Open Graph image width in px (US-03). */
export const OG_IMAGE_WIDTH = 1200;

/** Open Graph image height in px (US-03). */
export const OG_IMAGE_HEIGHT = 630;

/**
 * H-03, the `og:image:alt` text. EN only by ASM-005-16 (Title II exception, ASM-010): preview
 * tags are EN and no page text shows it.
 */
export const OG_IMAGE_ALT =
  "Hernán David Cardona, Full Stack Developer. " +
  "TypeScript · React/Next.js · Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS. " +
  "Remote: US, Canada and LATAM.";

/** Fourth line of the text drawn in the Open Graph image (H-04, EN, plan D-3). */
export const OG_IMAGE_MARKET_LINE = "Remote · US, Canada and LATAM · UTC-5";

/** `og:locale`: preview tags are EN (ASM-005-01). */
export const OG_LOCALE = "en_US";

/** `og:type` of every shareable route. */
export const OG_TYPE = "website";

/** `twitter:card`; X falls back to `og:*` for title, description and image (ASM-005-14). */
export const TWITTER_CARD = "summary_large_image";

/**
 * Builds an absolute URL on the canonical origin, never from `window.location` (CL-17).
 *
 * @param path - Site path starting with `/`.
 * @returns `SITE_ORIGIN` followed by the path.
 */
export function toAbsoluteUrl(path: string): string {
  return `${SITE_ORIGIN}${path}`;
}
