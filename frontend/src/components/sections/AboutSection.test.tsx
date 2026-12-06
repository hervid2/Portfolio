import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { skills } from "@/data/skills";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import { SWITCH_TO_ES, SwitchToSpanish } from "@/test/SwitchToSpanish";
import { AboutSection } from "./AboutSection";
import type { AppDictionary, Language } from "@/types/i18n";

/** Storage key the `LanguageProvider` reads the initial language from. */
const LANGUAGE_STORAGE_KEY = "portfolio-language";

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

/**
 * Collects the skill chips in one pass over the section: for each skill, in data order, the
 * section elements whose whole text is that label. One DOM walk instead of one whole-document
 * query per label keeps the test fast (QS-01).
 *
 * @param section - The About section.
 * @returns One list of matching elements per skill, in the order of `skills`.
 */
function collectSkillChips(section: HTMLElement): HTMLElement[][] {
  const matchesByLabel = new Map<string, HTMLElement[]>(skills.map((skill) => [skill.label, []]));
  section.querySelectorAll<HTMLElement>("*").forEach((element) => {
    matchesByLabel.get(element.textContent?.trim() ?? "")?.push(element);
  });
  return skills.map((skill) => matchesByLabel.get(skill.label) ?? []);
}

describe("AC-003-08 AboutSection bio and portrait follow the language", () => {
  it("AC-003-08 switching EN to ES shows ES bio after the ES-named portrait, still mounted", () => {
    renderAbout();
    const section = getAboutSection();
    expectInDomOrder(getBio(enDictionary));
    const chipsBefore = collectSkillChips(section);
    fireEvent.click(screen.getByRole("button", { name: SWITCH_TO_ES }));
    expectInDomOrder(getBio(esDictionary));
    expect(screen.queryByText(enDictionary.about.bioParagraphOne)).not.toBeInTheDocument();
    const enPortrait = enDictionary.about.portraitAlt;
    expect(screen.queryByRole("img", { name: enPortrait })).not.toBeInTheDocument();
    const chipsAfter = collectSkillChips(section);
    expect(chipsBefore).toHaveLength(36);
    chipsBefore.forEach((matches, index) => {
      expect(matches).toHaveLength(1);
      expect(chipsAfter[index]).toHaveLength(1);
      expect(chipsAfter[index][0]).toBe(matches[0]);
    });
    expect(getAboutSection()).toBe(section);
  });

  it("AC-003-08 with ES stored, the first render is already in ES", () => {
    renderAbout("es");
    expectInDomOrder(getBio(esDictionary));
    expect(screen.queryByText(enDictionary.about.bioParagraphThree)).not.toBeInTheDocument();
  });
});
