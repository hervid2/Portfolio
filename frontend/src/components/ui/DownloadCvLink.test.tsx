import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { cvUrl } from "@/data/contact";
import { useLanguage } from "@/hooks/useLanguage";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import { DownloadCvLink } from "./DownloadCvLink";

/** Storage key the `LanguageProvider` reads the initial language from. */
const LANGUAGE_STORAGE_KEY = "portfolio-language";

/** Accessible name of the test-only control that switches the language to ES. */
const SWITCH_TO_ES = "switch to es";

/**
 * Test-only control that switches the active language to Spanish through the context.
 *
 * @returns A button that calls `setLanguage("es")`.
 */
function SwitchToSpanish(): JSX.Element {
  const { setLanguage } = useLanguage();
  return (
    <button type="button" onClick={() => setLanguage("es")}>
      {SWITCH_TO_ES}
    </button>
  );
}

/**
 * Renders the link (plus the language switch) inside the real `LanguageProvider`.
 *
 * @returns Nothing.
 */
function renderLink(): void {
  render(
    <LanguageProvider>
      <DownloadCvLink className="btn-secondary" />
      <SwitchToSpanish />
    </LanguageProvider>
  );
}

describe("AC-002-05 DownloadCvLink (EN)", () => {
  it("AC-002-05 renders a native link to the EN CV in a new tab with K-06 as its name", () => {
    renderLink();
    const link = screen.getByRole("link", {
      name: enDictionary.contactActions.downloadCvAccessibleName
    });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", cvUrl.en);
    expect(link).toHaveAttribute("target", "_blank");
    const rel = link.getAttribute("rel")?.split(" ") ?? [];
    expect(rel).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
    expect(link).toHaveTextContent(enDictionary.contactActions.downloadCv);
    expect(link).toHaveClass("btn-secondary");
  });
});

describe("AC-002-06 DownloadCvLink (language)", () => {
  it("AC-002-06 switching to ES updates href, label and name without a remount", () => {
    renderLink();
    const enLink = screen.getByRole("link", {
      name: enDictionary.contactActions.downloadCvAccessibleName
    });
    fireEvent.click(screen.getByRole("button", { name: SWITCH_TO_ES }));
    const esLink = screen.getByRole("link", {
      name: esDictionary.contactActions.downloadCvAccessibleName
    });
    expect(esLink).toBe(enLink);
    expect(esLink).toHaveAttribute("href", cvUrl.es);
    expect(esLink).toHaveTextContent(esDictionary.contactActions.downloadCv);
  });

  it("AC-002-06 a stored 'es' preference gives the ES URL on the first render (BR-001)", () => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, "es");
    renderLink();
    const link = screen.getByRole("link", {
      name: esDictionary.contactActions.downloadCvAccessibleName
    });
    expect(link).toHaveAttribute("href", cvUrl.es);
    expect(link).toHaveTextContent(esDictionary.contactActions.downloadCv);
  });
});
