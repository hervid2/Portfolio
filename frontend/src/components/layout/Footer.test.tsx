import { act } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { Footer } from "./Footer";

/** Roots hydrated by a test, unmounted in `afterEach`. */
const hydratedRoots: Root[] = [];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
});

afterEach(() => {
  act(() => hydratedRoots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  vi.useRealTimers();
});

/**
 * Builds the footer tree inside `LanguageProvider`.
 *
 * @returns The element tree used for the server render and the hydration.
 */
function footerTree(): JSX.Element {
  return (
    <LanguageProvider>
      <Footer />
    </LanguageProvider>
  );
}

/**
 * Extracts the visible text of server markup (React separates text nodes with comments).
 *
 * @param markup - HTML string from `renderToString`.
 * @returns The markup's text content.
 */
function textOf(markup: string): string {
  const holder = document.createElement("div");
  holder.innerHTML = markup;
  return holder.textContent ?? "";
}

/**
 * Fakes the system clock to the middle of the given year.
 *
 * @param year - Calendar year to fake.
 */
function setSystemYear(year: number): void {
  vi.setSystemTime(new Date(year, 5, 15, 12, 0, 0));
}

describe("AC-004-29 Footer year", () => {
  it("AC-004-29 server markup shows the build year, hydration shows the later year", async () => {
    setSystemYear(__BUILD_YEAR__);
    const serverMarkup = renderToString(footerTree());
    const container = document.createElement("div");
    container.innerHTML = serverMarkup;
    document.body.appendChild(container);
    const serverText = container.textContent;
    const onRecoverableError = vi.fn();

    setSystemYear(__BUILD_YEAR__ + 1);
    await act(async () => {
      hydratedRoots.push(hydrateRoot(container, footerTree(), { onRecoverableError }));
    });

    expect(serverText).toContain(`© ${__BUILD_YEAR__} Hernán David Cardona.`);
    expect(container.textContent).toContain(`© ${__BUILD_YEAR__ + 1} Hernán David Cardona.`);
    expect(onRecoverableError).not.toHaveBeenCalled();
  });

  it("AC-004-29 server markup uses the build year even when the clock is later", () => {
    setSystemYear(__BUILD_YEAR__ + 1);

    expect(textOf(renderToString(footerTree()))).toContain(
      `© ${__BUILD_YEAR__} Hernán David Cardona.`
    );
  });
});
