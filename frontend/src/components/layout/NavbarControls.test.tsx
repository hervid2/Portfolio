import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import type { AppDictionary, Language } from "@/types/i18n";
import type { ThemeMode } from "@/types/theme";
import { NavbarControls } from "./NavbarControls";

/** Storage key the `LanguageProvider` reads the initial language from. */
const LANGUAGE_STORAGE_KEY = "portfolio-language";

/** Each language with its dictionary, for the EN/ES cases. */
const LANGUAGE_CASES: Array<[Language, AppDictionary]> = [
  ["en", enDictionary],
  ["es", esDictionary]
];

/**
 * Renders the navbar controls (with the menu toggle) inside the real `LanguageProvider`.
 *
 * @param language - The language stored before the first render.
 * @param themeMode - The theme state passed to the controls.
 */
function renderControls(language: Language, themeMode: ThemeMode): void {
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  render(
    <LanguageProvider>
      <NavbarControls themeMode={themeMode} onToggleTheme={vi.fn()} onToggleMenu={vi.fn()} />
    </LanguageProvider>
  );
}

describe("AC-004-24 NavbarControls strings follow the language", () => {
  it.each(LANGUAGE_CASES)("AC-004-24 in %s the menu toggle reads K-06", (language, dict) => {
    renderControls(language, "dark");
    expect(screen.getByRole("button", { name: dict.navbar.menu })).toBeInTheDocument();
  });

  it.each(LANGUAGE_CASES)(
    "AC-004-24 in %s, dark state: the theme toggle reads K-07 switch-to-light",
    (language, dict) => {
      renderControls(language, "dark");
      const toggle = screen.getByRole("button", { name: dict.navbar.switchToLight });
      expect(toggle).toHaveAttribute("title", dict.navbar.lightModeTitle);
    }
  );

  it.each(LANGUAGE_CASES)(
    "AC-004-24 in %s, light state: the theme toggle reads K-07 switch-to-dark",
    (language, dict) => {
      renderControls(language, "light");
      const toggle = screen.getByRole("button", { name: dict.navbar.switchToDark });
      expect(toggle).toHaveAttribute("title", dict.navbar.darkModeTitle);
    }
  );
});
