import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { enDictionary } from "@/i18n/en";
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
 * @returns The trigger, the modal while open, and the outside button.
 */
function Harness(): JSX.Element {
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
          language="en"
          dictionary={enDictionary}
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
