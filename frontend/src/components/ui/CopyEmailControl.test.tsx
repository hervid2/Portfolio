import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { PUBLIC_EMAIL } from "@/data/contact";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import type { AppDictionary, Language } from "@/types/i18n";
import { CopyEmailControl } from "./CopyEmailControl";

/** Storage key the `LanguageProvider` reads the initial language from. */
const LANGUAGE_STORAGE_KEY = "portfolio-language";

/** Each language with its dictionary, for the EN/ES cases. */
const LANGUAGE_CASES: Array<[Language, AppDictionary]> = [
  ["en", enDictionary],
  ["es", esDictionary]
];

/**
 * Installs (or removes, with `undefined`) a fake `navigator.clipboard` for one test.
 *
 * @param clipboard - The fake clipboard, or `undefined` to simulate a missing API.
 * @returns Nothing.
 */
function setClipboard(clipboard: Pick<Clipboard, "writeText"> | undefined): void {
  Object.defineProperty(navigator, "clipboard", { value: clipboard, configurable: true });
}

/**
 * Installs a fake clipboard whose `writeText` resolves.
 *
 * @returns The `writeText` mock.
 */
function installWorkingClipboard() {
  const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
  setClipboard({ writeText });
  return writeText;
}

/**
 * Renders the control inside the real `LanguageProvider` in the given language.
 *
 * @param language - The language stored before the first render.
 * @returns Nothing.
 */
function renderControl(language: Language): void {
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  render(
    <LanguageProvider>
      <CopyEmailControl />
    </LanguageProvider>
  );
}

/**
 * Clicks the copy button and lets the clipboard promise settle.
 *
 * @param name - The button's current accessible name.
 * @returns Nothing.
 */
async function clickCopy(name: string): Promise<void> {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
}

afterEach(() => {
  setClipboard(undefined);
});

describe("AC-002-09 CopyEmailControl (before activation)", () => {
  it.each(LANGUAGE_CASES)(
    "AC-002-09 [%s] shows the email as text, the copy button and an empty status region",
    (language, dictionary) => {
      renderControl(language);
      expect(screen.getByText(PUBLIC_EMAIL)).toBeInTheDocument();
      const button = screen.getByRole("button", { name: dictionary.contactActions.copyEmail });
      expect(button).toBeInTheDocument();
      const status = screen.getByRole("status");
      expect(status).toBeEmptyDOMElement();
      expect(status).toHaveAttribute("aria-live", "polite");
      expect(screen.getAllByRole("status")).toHaveLength(1);
    }
  );

  it("AC-002-09 renders no mailto link", () => {
    renderControl("en");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("AC-002-10 CopyEmailControl (copy succeeds)", () => {
  it("AC-002-10 the control is a native button of type button", () => {
    renderControl("en");
    const button = screen.getByRole("button", { name: enDictionary.contactActions.copyEmail });
    expect(button.tagName).toBe("BUTTON");
    expect(button).toHaveAttribute("type", "button");
  });

  it.each(LANGUAGE_CASES)(
    "AC-002-10 [%s] a click copies PUBLIC_EMAIL once and shows K-08 and K-09",
    async (language, dictionary) => {
      const writeText = installWorkingClipboard();
      renderControl(language);
      await clickCopy(dictionary.contactActions.copyEmail);
      expect(writeText).toHaveBeenCalledTimes(1);
      expect(writeText).toHaveBeenCalledWith(PUBLIC_EMAIL);
      const copied = dictionary.contactActions.emailCopied;
      expect(screen.getByRole("button", { name: copied })).toBeInTheDocument();
      const status = screen.getByRole("status");
      expect(status).toHaveTextContent(dictionary.contactActions.emailCopiedAnnouncement);
      expect(screen.getAllByRole("status")).toHaveLength(1);
    }
  );

  it("AC-002-10 each activation calls writeText once more", async () => {
    const writeText = installWorkingClipboard();
    renderControl("en");
    await clickCopy(enDictionary.contactActions.copyEmail);
    await clickCopy(enDictionary.contactActions.emailCopied);
    expect(writeText).toHaveBeenCalledTimes(2);
  });
});

describe("AC-002-11 CopyEmailControl (copy fails)", () => {
  it.each(LANGUAGE_CASES)(
    "AC-002-11 [%s] a missing clipboard API shows K-10 and keeps the email",
    async (language, dictionary) => {
      setClipboard(undefined);
      renderControl(language);
      await clickCopy(dictionary.contactActions.copyEmail);
      expect(screen.getByRole("status")).toHaveTextContent(
        dictionary.contactActions.copyEmailError
      );
      expect(screen.getByText(PUBLIC_EMAIL)).toBeInTheDocument();
      const button = screen.getByRole("button", { name: dictionary.contactActions.copyEmail });
      expect(button).toBeInTheDocument();
    }
  );

  it.each(LANGUAGE_CASES)(
    "AC-002-11 [%s] a rejected write shows K-10, and a retry calls writeText again",
    async (language, dictionary) => {
      const writeText = vi
        .fn<(text: string) => Promise<void>>()
        .mockRejectedValueOnce(new Error("denied"))
        .mockResolvedValueOnce(undefined);
      setClipboard({ writeText });
      renderControl(language);
      await clickCopy(dictionary.contactActions.copyEmail);
      expect(screen.getByRole("status")).toHaveTextContent(
        dictionary.contactActions.copyEmailError
      );
      expect(screen.getByText(PUBLIC_EMAIL)).toBeInTheDocument();
      await clickCopy(dictionary.contactActions.copyEmail);
      expect(writeText).toHaveBeenCalledTimes(2);
      expect(screen.getByRole("status")).not.toHaveTextContent(
        dictionary.contactActions.copyEmailError
      );
      expect(screen.getByRole("status")).toHaveTextContent(
        dictionary.contactActions.emailCopiedAnnouncement
      );
    }
  );
});
