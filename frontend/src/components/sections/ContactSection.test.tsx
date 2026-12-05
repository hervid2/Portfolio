import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { useLanguage } from "@/hooks/useLanguage";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import { ContactSection } from "./ContactSection";
import type { AppDictionary } from "@/types/i18n";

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
 * Asserts that the Contact header shows K-04 (title) and K-05 (subtitle) of a dictionary.
 *
 * @param dictionary - Active dictionary.
 */
function expectHeader(dictionary: AppDictionary): void {
  const heading = screen.getByRole("heading", { level: 2 });
  expect(heading).toHaveTextContent(dictionary.contact.title);
  expect(heading.textContent).toBe(dictionary.contact.title);
  expect(screen.getByText(dictionary.contact.subtitle).textContent).toBe(
    dictionary.contact.subtitle
  );
}

describe("AC-003-09 ContactSection header follows the language", () => {
  beforeEach(() => {
    // An empty site key disables the Turnstile widget, so no script is loaded (CL-18).
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("AC-003-09 shows the EN title and subtitle, then the ES ones after the switch", () => {
    render(
      <LanguageProvider>
        <ContactSection />
        <SwitchToSpanish />
      </LanguageProvider>
    );
    expectHeader(enDictionary);
    fireEvent.click(screen.getByRole("button", { name: SWITCH_TO_ES }));
    expectHeader(esDictionary);
    expect(screen.queryByText(enDictionary.contact.subtitle)).not.toBeInTheDocument();
  });
});

describe("AC-004-24 ContactForm submit button Label in Name", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("AC-004-24 the submit has no aria-label; its name is the visible label in EN, then ES", () => {
    render(
      <LanguageProvider>
        <ContactSection />
        <SwitchToSpanish />
      </LanguageProvider>
    );
    const enSubmit = screen.getByRole("button", { name: enDictionary.contact.submitLabel });
    expect(enSubmit).not.toHaveAttribute("aria-label");
    expect(enSubmit).toHaveAttribute("type", "submit");
    fireEvent.click(screen.getByRole("button", { name: SWITCH_TO_ES }));
    const esSubmit = screen.getByRole("button", { name: esDictionary.contact.submitLabel });
    expect(esSubmit).not.toHaveAttribute("aria-label");
    expect(esSubmit.textContent).toBe(esDictionary.contact.submitLabel);
  });
});
