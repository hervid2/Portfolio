import { act, render, screen } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useLanguage } from "@/hooks/useLanguage";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import type { Language } from "@/types/i18n";
import { LanguageProvider } from "./LanguageContext";

/** The `localStorage` key the provider reads and writes (BR-001). */
const STORAGE_KEY = "portfolio-language";

/** Captured `setLanguage` from the latest probe render. */
let setLanguageRef: ((nextLanguage: Language) => void) | undefined;

/** Roots hydrated by a test, unmounted in `afterEach`. */
const hydratedRoots: Root[] = [];

afterEach(() => {
  act(() => hydratedRoots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
});

/**
 * Test-only consumer that prints the active `nav.home` label and captures `setLanguage`.
 *
 * @returns A paragraph with the dictionary's home label.
 */
function LanguageProbe(): JSX.Element {
  const { dictionary, setLanguage } = useLanguage();
  setLanguageRef = setLanguage;
  return <p data-testid="probe">{dictionary.nav.home}</p>;
}

/**
 * Builds the probe tree inside `LanguageProvider`.
 *
 * @returns The element tree used for render, server render and hydration.
 */
function probeTree(): JSX.Element {
  return (
    <LanguageProvider>
      <LanguageProbe />
    </LanguageProvider>
  );
}

/** Renders the probe inside `LanguageProvider`. */
function renderProbe(): void {
  render(probeTree());
}

/**
 * Server-renders the probe, then hydrates that markup in a jsdom container.
 *
 * @returns The server markup, the hydrated container and the `onRecoverableError` spy.
 */
async function serverRenderThenHydrate() {
  const serverMarkup = renderToString(probeTree());
  const container = document.createElement("div");
  container.innerHTML = serverMarkup;
  document.body.appendChild(container);
  const onRecoverableError = vi.fn();
  await act(async () => {
    hydratedRoots.push(hydrateRoot(container, probeTree(), { onRecoverableError }));
  });
  return { serverMarkup, container, onRecoverableError };
}

/**
 * Makes `Storage.prototype.getItem` and `setItem` throw, as with blocked site data.
 */
function breakStorage(): void {
  const blocked = (): never => {
    throw new DOMException("blocked", "SecurityError");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
}

describe("AC-000-05(e) LanguageProvider", () => {
  it("AC-000-05(e) stored 'es' resolves to the Spanish dictionary", () => {
    localStorage.setItem(STORAGE_KEY, "es");
    renderProbe();
    expect(screen.getByTestId("probe")).toHaveTextContent(esDictionary.nav.home);
  });

  it("AC-000-05(e) an unsupported stored value 'fr' falls back to English", () => {
    localStorage.setItem(STORAGE_KEY, "fr");
    renderProbe();
    expect(screen.getByTestId("probe")).toHaveTextContent(enDictionary.nav.home);
  });

  it("AC-000-05(e) no stored value falls back to English", () => {
    renderProbe();
    expect(screen.getByTestId("probe")).toHaveTextContent(enDictionary.nav.home);
  });

  it("AC-000-05(e) setLanguage('es') persists 'es' and switches the dictionary", () => {
    renderProbe();
    act(() => setLanguageRef?.("es"));
    expect(localStorage.getItem(STORAGE_KEY)).toBe("es");
    expect(screen.getByTestId("probe")).toHaveTextContent(esDictionary.nav.home);
  });
});

describe("AC-004-09 LanguageProvider server render and hydration", () => {
  it("AC-004-09 stored 'es': server markup EN, hydrated UI ES, no recoverable error", async () => {
    localStorage.setItem(STORAGE_KEY, "es");
    const { serverMarkup, container, onRecoverableError } = await serverRenderThenHydrate();
    expect(serverMarkup).toContain(enDictionary.nav.home);
    expect(serverMarkup).not.toContain(esDictionary.nav.home);
    expect(container.querySelector("[data-testid='probe']")).toHaveTextContent(
      esDictionary.nav.home
    );
    expect(onRecoverableError).not.toHaveBeenCalled();
  });

  it("AC-004-09 nothing stored: server markup and hydrated UI stay EN", async () => {
    const { serverMarkup, container, onRecoverableError } = await serverRenderThenHydrate();
    expect(serverMarkup).toContain(enDictionary.nav.home);
    expect(container.querySelector("[data-testid='probe']")).toHaveTextContent(
      enDictionary.nav.home
    );
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});

describe("AC-004-28 LanguageProvider with throwing storage", () => {
  it("AC-004-28 renders EN with no error, and setLanguage('es') still switches", () => {
    breakStorage();
    const consoleError = vi.spyOn(console, "error");
    expect(() => renderProbe()).not.toThrow();
    expect(screen.getByTestId("probe")).toHaveTextContent(enDictionary.nav.home);
    act(() => setLanguageRef?.("es"));
    expect(screen.getByTestId("probe")).toHaveTextContent(esDictionary.nav.home);
    expect(consoleError).not.toHaveBeenCalled();
  });
});

describe("AC-004-19 LanguageProvider syncs <html lang> with the active language", () => {
  afterEach(() => {
    document.documentElement.lang = "en";
  });

  it("AC-004-19 switching to ES and back sets document lang to 'es' then 'en'", () => {
    document.documentElement.lang = "";
    renderProbe();
    expect(document.documentElement.lang).toBe("en");
    act(() => setLanguageRef?.("es"));
    expect(document.documentElement.lang).toBe("es");
    act(() => setLanguageRef?.("en"));
    expect(document.documentElement.lang).toBe("en");
  });

  it("AC-004-19 stored 'es': server render leaves lang, hydration sets 'es'", async () => {
    localStorage.setItem(STORAGE_KEY, "es");
    document.documentElement.lang = "en";
    const serverMarkup = renderToString(probeTree());
    expect(serverMarkup).not.toContain("lang=");
    expect(document.documentElement.lang).toBe("en");
    const { onRecoverableError } = await serverRenderThenHydrate();
    expect(document.documentElement.lang).toBe("es");
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});
