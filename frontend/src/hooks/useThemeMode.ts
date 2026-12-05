import { useEffect, useState } from "react";
import type { ThemeMode } from "@/types/theme";
import { readStoredValue, writeStoredValue } from "@/utils/safeStorage";

const THEME_STORAGE_KEY = "portfolio-theme";
const LIGHT_THEME_CLASS = "theme-light";

/** Value returned by {@link useThemeMode}. */
export interface ThemeModeState {
  themeMode: ThemeMode;
  toggleThemeMode: () => void;
}

/**
 * Holds the theme mode and persists the visitor's choice in localStorage (BR-002).
 *
 * The first render is always dark, so it matches the pre-rendered HTML; a stored `"light"` is
 * read after mount without writing storage or touching `<html>`, because the inline head
 * script already set the class for the first paint. Only a toggle writes storage or changes
 * the class (AC-004-27); storage failures fall back to dark (AC-004-28).
 *
 * @returns Current theme mode and a toggle between dark and light.
 */
export function useThemeMode(): ThemeModeState {
  const [themeMode, setThemeMode] = useState<ThemeMode>("dark");

  useEffect(() => {
    if (readStoredValue(THEME_STORAGE_KEY) === "light") {
      setThemeMode("light");
    }
  }, []);

  /**
   * Toggles between dark and light, persists the choice and updates the `<html>` class.
   */
  function toggleThemeMode(): void {
    const nextMode: ThemeMode = themeMode === "dark" ? "light" : "dark";
    writeStoredValue(THEME_STORAGE_KEY, nextMode);
    document.documentElement.classList.toggle(LIGHT_THEME_CLASS, nextMode === "light");
    setThemeMode(nextMode);
  }

  return { themeMode, toggleThemeMode };
}
