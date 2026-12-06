import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import type { AppDictionary, Language } from "@/types/i18n";
import type { DemoCredential } from "@/types/project";
import { CredentialsModal } from "./CredentialsModal";

/** Accessible name of the test-only button that opens the modal. */
const TRIGGER_NAME = "Open credentials";

/** Accessible name of a test-only button rendered outside the modal. */
const OUTSIDE_NAME = "Outside";

/** One demo account with a user and a password row (two copy buttons). */
const CREDENTIALS: DemoCredential[] = [
  { role: { en: "Admin", es: "Administrador" }, username: "admin", password: "secret" }
];

/**
 * Test page: a trigger that mounts the modal, and a button outside it.
 *
 * @param props - Harness props.
 * @param props.language - Language passed to the modal (EN by default).
 * @param props.dictionary - Dictionary passed to the modal (EN by default).
 * @returns The trigger, the modal while open, and the outside button.
 */
function Harness({
  language = "en",
  dictionary = enDictionary
}: {
  language?: Language;
  dictionary?: AppDictionary;
}): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        {TRIGGER_NAME}
      </button>
      {isOpen && (
        <CredentialsModal
          projectId="demo"
          onClose={() => setIsOpen(false)}
          projectTitle="Demo"
          credentials={CREDENTIALS}
          language={language}
          dictionary={dictionary}
        />
      )}
      <button type="button">{OUTSIDE_NAME}</button>
    </>
  );
}

/**
 * Renders the harness, focuses the trigger and opens the modal with it.
 *
 * @returns The trigger, the dialog and its first and last focusable buttons.
 */
function openModal() {
  render(<Harness />);
  const trigger = screen.getByRole("button", { name: TRIGGER_NAME });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = screen.getByRole("dialog");
  const buttons = within(dialog).getAllByRole("button");
  return { trigger, dialog, first: buttons[0], last: buttons[buttons.length - 1] };
}

describe("AC-004-18 CredentialsModal focus", () => {
  it("AC-004-18 opening from the focused trigger moves focus into the dialog", () => {
    const { dialog, first } = openModal();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(first).toHaveFocus();
  });

  it("AC-004-18 Tab on the last focusable wraps to the first", () => {
    const { first, last } = openModal();
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(first).toHaveFocus();
  });

  it("AC-004-18 Shift+Tab on the first focusable wraps to the last", () => {
    const { first, last } = openModal();
    first.focus();
    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
  });

  it("AC-004-18 focus that lands outside the dialog is sent back inside", () => {
    const { first } = openModal();
    screen.getByRole("button", { name: OUTSIDE_NAME }).focus();
    expect(first).toHaveFocus();
  });

  it("AC-004-18 Esc unmounts the dialog and returns focus to the trigger", () => {
    const { trigger } = openModal();
    expect(trigger).not.toHaveFocus();
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("AC-004-18 the close button unmounts the dialog and returns focus to the trigger", () => {
    const { trigger, dialog } = openModal();
    expect(trigger).not.toHaveFocus();
    const close = within(dialog).getByRole("button", { name: enDictionary.common.close });
    fireEvent.click(close);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("AC-004-18 a backdrop click unmounts the dialog and returns focus to the trigger", () => {
    const { trigger, dialog } = openModal();
    expect(trigger).not.toHaveFocus();
    fireEvent.click(dialog.parentElement as HTMLElement);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("AC-004-18 Tab then Esc unmounts the dialog and returns focus to the trigger", () => {
    const { trigger, last } = openModal();
    expect(trigger).not.toHaveFocus();
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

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
 * Renders the harness in one language and opens the modal.
 *
 * @param language - Active language.
 * @param dictionary - Dictionary of that language.
 * @returns The dialog element.
 */
function openModalIn(language: Language, dictionary: AppDictionary): HTMLElement {
  render(<Harness language={language} dictionary={dictionary} />);
  fireEvent.click(screen.getByRole("button", { name: TRIGGER_NAME }));
  return screen.getByRole("dialog");
}

/**
 * Builds the copy button name for one row label (K-03).
 *
 * @param dictionary - Active dictionary.
 * @param label - Row label inserted into the template.
 * @returns The expected accessible name.
 */
function copyName(dictionary: AppDictionary, label: string): string {
  return dictionary.portfolio.copyLabel.replace("{label}", label);
}

/**
 * Clicks a button and lets the clipboard promise settle.
 *
 * @param button - Button to click.
 * @returns Nothing.
 */
async function clickAndSettle(button: HTMLElement): Promise<void> {
  await act(async () => {
    fireEvent.click(button);
  });
}

afterEach(() => {
  setClipboard(undefined);
});

describe("AC-004-23 CredentialsModal strings", () => {
  it.each(LANGUAGE_CASES)(
    "AC-004-23 [%s] close name K-01, full gutter labels K-02 and copy names K-03",
    (language, dictionary) => {
      const dialog = openModalIn(language, dictionary);
      const { userLabel, passwordLabel } = dictionary.portfolio;
      const close = within(dialog).getByRole("button", { name: dictionary.common.close });
      expect(close).toBeInTheDocument();
      expect(within(dialog).getByText(userLabel, { selector: "span" })).toBeInTheDocument();
      expect(within(dialog).getByText(passwordLabel, { selector: "span" })).toBeInTheDocument();
      const userCopy = copyName(dictionary, userLabel);
      const passwordCopy = copyName(dictionary, passwordLabel);
      expect(within(dialog).getByRole("button", { name: userCopy })).toBeInTheDocument();
      expect(within(dialog).getByRole("button", { name: passwordCopy })).toBeInTheDocument();
    }
  );

  it("AC-004-23 [es] the gutter shows 'Usuario' and 'Contraseña' in full", () => {
    const dialog = openModalIn("es", esDictionary);
    expect(within(dialog).getByText("Usuario", { selector: "span" })).toBeInTheDocument();
    expect(within(dialog).getByText("Contraseña", { selector: "span" })).toBeInTheDocument();
  });
});

describe("AC-004-23 CredentialsModal copy feedback", () => {
  it.each(LANGUAGE_CASES)(
    "AC-004-23 [%s] a successful copy writes the value and announces K-04 politely",
    async (language, dictionary) => {
      const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
      setClipboard({ writeText });
      const dialog = openModalIn(language, dictionary);
      const name = copyName(dictionary, dictionary.portfolio.userLabel);
      await clickAndSettle(within(dialog).getByRole("button", { name }));
      expect(writeText).toHaveBeenCalledWith("admin");
      const message = within(dialog).getByText(dictionary.contactActions.emailCopied);
      expect(message.closest('[aria-live="polite"]')).not.toBeNull();
    }
  );

  it.each(LANGUAGE_CASES)(
    "AC-004-23 [%s] a rejected copy shows K-05 in a polite live region, no unhandled rejection",
    async (language, dictionary) => {
      const onUnhandled = vi.fn();
      process.on("unhandledRejection", onUnhandled);
      const writeText = vi.fn<(text: string) => Promise<void>>().mockRejectedValue(new Error("x"));
      setClipboard({ writeText });
      const dialog = openModalIn(language, dictionary);
      const name = copyName(dictionary, dictionary.portfolio.passwordLabel);
      await clickAndSettle(within(dialog).getByRole("button", { name }));
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      process.off("unhandledRejection", onUnhandled);
      expect(writeText).toHaveBeenCalledWith("secret");
      const message = within(dialog).getByText(dictionary.portfolio.copyFailed);
      expect(message.closest('[aria-live="polite"]')).not.toBeNull();
      expect(onUnhandled).not.toHaveBeenCalled();
    }
  );
});
