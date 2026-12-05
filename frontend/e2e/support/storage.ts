import type { BrowserContext } from "@playwright/test";

/** `localStorage` key of the language preference (BR-001). */
export const LANGUAGE_STORAGE_KEY = "portfolio-language";

/** `localStorage` key of the theme preference (BR-002). */
export const THEME_STORAGE_KEY = "portfolio-theme";

/** Stored preferences to seed, keyed by `localStorage` key. */
export type StoredPreferences = Readonly<Record<string, string>>;

/**
 * Seeds `localStorage` before any page script runs, on every navigation of the context, so the
 * inline head script and the app see the values from the first byte (plan §1.8).
 *
 * @param context - Fresh browser context of the test.
 * @param preferences - Entries to store; an empty object stores nothing.
 * @returns Promise that resolves once the init script is registered.
 */
export async function seedStorage(
  context: BrowserContext,
  preferences: StoredPreferences
): Promise<void> {
  await context.addInitScript((entries: Record<string, string>) => {
    for (const [key, value] of Object.entries(entries)) {
      window.localStorage.setItem(key, value);
    }
  }, preferences);
}
