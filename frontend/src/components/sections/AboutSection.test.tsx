import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { skills } from "@/data/skills";
import { useLanguage } from "@/hooks/useLanguage";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import { AboutSection } from "./AboutSection";
import type { AppDictionary, Language } from "@/types/i18n";

/** Accessible name of the test-only control that switches the language to ES. */
const SWITCH_TO_ES = "switch to es";

/** Storage key the `LanguageProvider` reads the initial language from. */
const LANGUAGE_STORAGE_KEY = "portfolio-language";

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
 * Renders the About section and the language switch inside the real `LanguageProvider`.
 *
 * @param language - The language stored before the first render.
 */
function renderAbout(language: Language = "en"): void {
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  render(
    <LanguageProvider>
      <AboutSection />
      <SwitchToSpanish />
    </LanguageProvider>
  );
}

/**
 * Returns the About section element (`#about`).
 *
 * @returns The About section.
 */
function getAboutSection(): HTMLElement {
  const about = document.getElementById("about");
  if (!about) {
    throw new Error("section #about not rendered");
  }
  return about;
}

/**
 * Finds the portrait and the three bio paragraphs in the order the spec requires.
 *
 * @param dictionary - Active dictionary.
 * @returns The portrait (by role and accessible name, K-06) and paragraphs K-01 … K-03.
 */
function getBio(dictionary: AppDictionary): HTMLElement[] {
  return [
    screen.getByRole("img", { name: dictionary.about.portraitAlt }),
    screen.getByText(dictionary.about.bioParagraphOne),
    screen.getByText(dictionary.about.bioParagraphTwo),
    screen.getByText(dictionary.about.bioParagraphThree)
  ];
}

/**
 * Asserts that every element is present and comes after the previous one in DOM order.
 *
 * @param elements - Elements in their expected order.
 */
function expectInDomOrder(elements: HTMLElement[]): void {
  elements.forEach((element, index) => {
    expect(element).toBeInTheDocument();
    if (index === 0) {
      return;
    }
    const position = elements[index - 1].compareDocumentPosition(element);
    expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
}

describe("AC-003-08 AboutSection bio and portrait follow the language", () => {
  it("AC-003-08 switching EN to ES shows ES bio after the ES-named portrait, still mounted", () => {
    renderAbout();
    const section = getAboutSection();
    expectInDomOrder(getBio(enDictionary));
    const skillLabel = screen.getByText(skills[0].label);
    fireEvent.click(screen.getByRole("button", { name: SWITCH_TO_ES }));
    expectInDomOrder(getBio(esDictionary));
    expect(screen.queryByText(enDictionary.about.bioParagraphOne)).not.toBeInTheDocument();
    const enPortrait = enDictionary.about.portraitAlt;
    expect(screen.queryByRole("img", { name: enPortrait })).not.toBeInTheDocument();
    expect(screen.getByText(skills[0].label)).toBe(skillLabel);
    expect(getAboutSection()).toBe(section);
  });

  it("AC-003-08 with ES stored, the first render is already in ES", () => {
    renderAbout("es");
    expectInDomOrder(getBio(esDictionary));
    expect(screen.queryByText(enDictionary.about.bioParagraphThree)).not.toBeInTheDocument();
  });
});
