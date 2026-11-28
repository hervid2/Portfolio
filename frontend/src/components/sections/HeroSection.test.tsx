import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { useLanguage } from "@/hooks/useLanguage";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import { HeroSection } from "./HeroSection";
import type { AppDictionary } from "@/types/i18n";

/** The hero h1 is the owner's name; it is not translated, so it is not in the dictionaries. */
const OWNER_NAME = "Hernán David Cardona";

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

/** Renders the hero section (plus the language switch) inside the real `LanguageProvider`. */
function renderHero(): void {
  render(
    <LanguageProvider>
      <HeroSection />
      <SwitchToSpanish />
    </LanguageProvider>
  );
}

/**
 * Finds the four headline nodes in the order the spec requires (AC-002-03).
 *
 * @param dictionary - Active dictionary.
 * @returns The h1, role, stack and statement elements.
 */
function getHeadline(dictionary: AppDictionary): HTMLElement[] {
  return [
    screen.getByRole("heading", { level: 1, name: OWNER_NAME }),
    screen.getByText(dictionary.hero.role),
    screen.getByText(dictionary.hero.stack),
    screen.getByText(dictionary.hero.statement)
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
    const previous = elements[index - 1];
    const position = previous.compareDocumentPosition(element);
    expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
}

describe("AC-002-03 HeroSection headline", () => {
  it("AC-002-03 in EN renders h1, role, stack and statement in that DOM order", () => {
    renderHero();
    expectInDomOrder(getHeadline(enDictionary));
  });

  it("AC-002-03 switching to ES shows the ES copy in the same order on the same nodes", () => {
    renderHero();
    const enNodes = getHeadline(enDictionary);
    fireEvent.click(screen.getByRole("button", { name: SWITCH_TO_ES }));
    const esNodes = getHeadline(esDictionary);
    expectInDomOrder(esNodes);
    esNodes.forEach((node, index) => expect(node).toBe(enNodes[index]));
    expect(screen.queryByText(enDictionary.hero.role)).not.toBeInTheDocument();
    expect(screen.queryByText(enDictionary.hero.statement)).not.toBeInTheDocument();
  });
});
