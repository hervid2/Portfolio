import {
  createContext,
  startTransition,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import { dictionaries } from "@/i18n/dictionaries";
import type { AppDictionary, Language } from "@/types/i18n";
import { readStoredValue, writeStoredValue } from "@/utils/safeStorage";

const STORAGE_KEY = "portfolio-language";

interface LanguageContextValue {
  language: Language;
  dictionary: AppDictionary;
  setLanguage: (nextLanguage: Language) => void;
}

export const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

/**
 * Provides internationalization dictionary and language state for the app.
 *
 * The first render is always EN, so it matches the pre-rendered HTML; a stored `"es"` is
 * applied after mount inside `startTransition`, so a dehydrated Suspense boundary waits for its
 * chunks and hydrates instead of falling back to client rendering (AC-004-09, plan D-1).
 * After each commit, `<html lang>` follows the active language (WCAG 3.1.1, AC-004-19); effects
 * never run on the server, so the pre-rendered HTML keeps `lang="en"`.
 *
 * @param props - Provider props.
 * @param props.children - Child nodes to wrap with language context.
 * @returns Context provider element.
 */
export function LanguageProvider({ children }: { children: ReactNode }): JSX.Element {
  const [language, updateLanguage] = useState<Language>("en");

  useEffect(() => {
    if (readStoredValue(STORAGE_KEY) === "es") {
      startTransition(() => updateLanguage("es"));
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  /**
   * Sets the active language and persists it in local storage.
   *
   * @param nextLanguage - New language to activate.
   */
  function setLanguage(nextLanguage: Language): void {
    writeStoredValue(STORAGE_KEY, nextLanguage);
    updateLanguage(nextLanguage);
  }

  const value = useMemo<LanguageContextValue>(() => {
    return {
      language,
      dictionary: dictionaries[language],
      setLanguage
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
