import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import type { AppDictionary } from "@/types/i18n";
import NotFoundPage from "./NotFoundPage";

/**
 * Renders the not-found page inside the providers it needs at runtime.
 */
function renderPage(): void {
  render(
    <HelmetProvider>
      <LanguageProvider>
        <NotFoundPage />
      </LanguageProvider>
    </HelmetProvider>
  );
}

/**
 * Asserts the heading, sentence and home link of the page in one language.
 *
 * @param dictionary - Dictionary of the active language.
 */
function expectCopy(dictionary: AppDictionary): void {
  const { heading, message, homeLink } = dictionary.notFound;

  expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
  expect(screen.getByText(message)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: homeLink })).toHaveAttribute("href", "/");
}

describe("AC-004-10 NotFoundPage", () => {
  it("AC-004-10 shows NF-02, NF-03 and NF-04 (href '/') in EN, then in ES", async () => {
    renderPage();
    expectCopy(enDictionary);
    await waitFor(() => expect(document.title).toBe(enDictionary.head.notFound.title));

    fireEvent.click(screen.getByRole("button", { name: "ES" }));

    expectCopy(esDictionary);
    await waitFor(() => expect(document.title).toBe(esDictionary.head.notFound.title));
  });

  it("AC-004-10 uses the minimal navbar: brand links to '/', no Menu button", () => {
    renderPage();

    expect(screen.getByRole("link", { name: /Hernán David Cardona/ })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("button", { name: "Menu" })).not.toBeInTheDocument();
  });
});
