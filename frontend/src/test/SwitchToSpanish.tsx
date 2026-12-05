import { useLanguage } from "@/hooks/useLanguage";

/** Accessible name of the test-only control that switches the language to ES. */
export const SWITCH_TO_ES = "switch to es";

/**
 * Test-only control that switches the active language to Spanish through the context.
 * Render it inside the real `LanguageProvider` and click it by its name, `SWITCH_TO_ES`.
 *
 * @returns A button that calls `setLanguage("es")`.
 */
export function SwitchToSpanish(): JSX.Element {
  const { setLanguage } = useLanguage();
  return (
    <button type="button" onClick={() => setLanguage("es")}>
      {SWITCH_TO_ES}
    </button>
  );
}
