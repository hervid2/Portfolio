import { render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import type { AppRouteId } from "@/data/routes";
import { SITE_ORIGIN, TWITTER_CARD } from "@/data/linkPreview";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import { RouteHead } from "./RouteHead";

/** Local-storage key the language provider reads (`LanguageContext.tsx`). */
const LANGUAGE_STORAGE_KEY = "portfolio-language";

/**
 * Renders the head of one route inside the providers it needs at runtime.
 *
 * @param routeId - The route whose head is rendered.
 */
function renderHead(routeId: AppRouteId): void {
  render(
    <HelmetProvider>
      <LanguageProvider>
        <RouteHead routeId={routeId} />
      </LanguageProvider>
    </HelmetProvider>
  );
}

/**
 * Reads the `content` of every head `<meta>` that matches a selector.
 *
 * @param selector - CSS selector of the tags.
 * @returns The content values, in document order.
 */
function metaContents(selector: string): Array<string | null> {
  return [...document.head.querySelectorAll(selector)].map((tag) => tag.getAttribute("content"));
}

describe("AC-005-05 RouteHead follows the active language for title and description only", () => {
  it("AC-005-05 with ES stored, title / description are ES and og:title stays EN", async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, "es");
    renderHead("home");

    await waitFor(() => expect(document.title).toBe(esDictionary.head.home.title));
    expect(metaContents('meta[name="description"]')).toEqual([esDictionary.head.home.description]);
    expect(metaContents('meta[property="og:title"]')).toEqual([enDictionary.head.home.title]);
    expect(metaContents('meta[property="og:description"]')).toEqual([
      enDictionary.head.home.description
    ]);
  });
});

describe("AC-005-02 RouteHead renders the preview tags of a shareable route", () => {
  it("AC-005-02 home: canonical, og:url and twitter:card, one each, on the origin", async () => {
    renderHead("home");

    await waitFor(() => expect(document.title).toBe(enDictionary.head.home.title));
    const canonical = document.head.querySelectorAll('link[rel="canonical"]');
    expect(canonical).toHaveLength(1);
    expect(canonical[0]).toHaveAttribute("href", `${SITE_ORIGIN}/`);
    expect(metaContents('meta[property="og:url"]')).toEqual([`${SITE_ORIGIN}/`]);
    expect(metaContents('meta[name="twitter:card"]')).toEqual([TWITTER_CARD]);
    expect(metaContents('meta[name="robots"]')).toEqual([]);
  });
});

describe("AC-005-04 RouteHead renders no preview tag for the not-found route", () => {
  it("AC-005-04 notFound: noindex, NF-01 title, no og / twitter / canonical", async () => {
    renderHead("notFound");

    await waitFor(() => expect(document.title).toBe(enDictionary.head.notFound.title));
    expect(metaContents('meta[name="robots"]')).toEqual(["noindex"]);
    expect(document.head.querySelectorAll('meta[property^="og:"], meta[name^="og:"]')).toHaveLength(
      0
    );
    expect(document.head.querySelectorAll('meta[name^="twitter:"]')).toHaveLength(0);
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(0);
  });
});
