import { describe, expect, it } from "vitest";
import { HERO_NAME } from "@/components/sections/HeroIntro";
import { enDictionary } from "@/i18n/en";
import { OG_IMAGE_ALT, OG_IMAGE_MARKET_LINE, SITE_ORIGIN, toAbsoluteUrl } from "./linkPreview";

/** Spec 005 limit for an image alt (CL-16), counted on NFC text. */
const MAX_ALT_LENGTH = 160;

describe("AC-005-07 link-preview constants follow BR-006", () => {
  it("AC-005-07 H-03 contains the name, the role and the README stack verbatim", () => {
    expect(OG_IMAGE_ALT).toContain(HERO_NAME);
    expect(OG_IMAGE_ALT).toContain(enDictionary.hero.role);
    expect(OG_IMAGE_ALT).toContain(enDictionary.hero.stack);
    expect(enDictionary.hero.stack).toContain("·");
  });

  it("AC-005-07 H-03 is at most 160 characters (NFC)", () => {
    expect(OG_IMAGE_ALT.normalize("NFC").length).toBeLessThanOrEqual(MAX_ALT_LENGTH);
  });

  it("AC-005-07 the market line names the US, Canada and LATAM and no copy says Full-stack", () => {
    expect(OG_IMAGE_MARKET_LINE).toContain("US, Canada and LATAM");
    expect(OG_IMAGE_ALT).not.toContain("Full-stack");
    expect(OG_IMAGE_MARKET_LINE).not.toContain("Full-stack");
  });
});

describe("AC-005-07 absolute URLs on the canonical origin", () => {
  it("AC-005-07 toAbsoluteUrl joins SITE_ORIGIN and the path", () => {
    expect(toAbsoluteUrl("/")).toBe(`${SITE_ORIGIN}/`);
    expect(toAbsoluteUrl("/og-image.png")).toBe(`${SITE_ORIGIN}/og-image.png`);
    expect(SITE_ORIGIN.startsWith("https://")).toBe(true);
    expect(SITE_ORIGIN.endsWith("/")).toBe(false);
  });
});
