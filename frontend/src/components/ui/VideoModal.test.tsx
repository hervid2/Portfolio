import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { enDictionary } from "@/i18n/en";
import { VideoModal } from "./VideoModal";

/** Accessible name of the test-only button that opens the modal. */
const TRIGGER_NAME = "Open video";

/** Accessible name of a test-only button rendered outside the modal. */
const OUTSIDE_NAME = "Outside";

/** Project title passed to the modal. */
const PROJECT_TITLE = "Demo";

/** Expected EN iframe title (K-08), the dialog's last focusable element. */
const PLAYER_TITLE = enDictionary.portfolio.videoDialogName.replace(
  "{projectTitle}",
  PROJECT_TITLE
);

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
        <VideoModal
          projectId="demo"
          onClose={() => setIsOpen(false)}
          projectTitle={PROJECT_TITLE}
          videoId="abc123"
        />
      )}
      <button type="button">{OUTSIDE_NAME}</button>
    </>
  );
}

/**
 * Renders the harness, focuses the trigger and opens the modal with it.
 *
 * @returns The trigger, the dialog, its close button (first) and its player (last).
 */
function openModal() {
  render(<Harness />);
  const trigger = screen.getByRole("button", { name: TRIGGER_NAME });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = screen.getByRole("dialog");
  const first = within(dialog).getByRole("button", { name: enDictionary.common.close });
  const last = within(dialog).getByTitle(PLAYER_TITLE);
  return { trigger, dialog, first, last };
}

describe("AC-004-18 VideoModal focus", () => {
  it("AC-004-18 opening from the focused trigger moves focus into the dialog", () => {
    const { dialog, first } = openModal();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(first).toHaveFocus();
  });

  it("AC-004-18 Tab on the player (last focusable) wraps to the close button", () => {
    const { first, last } = openModal();
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(first).toHaveFocus();
  });

  it("AC-004-18 Shift+Tab on the close button wraps to the player", () => {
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
    const { trigger, first } = openModal();
    expect(trigger).not.toHaveFocus();
    fireEvent.click(first);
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
    const { trigger, first } = openModal();
    expect(trigger).not.toHaveFocus();
    first.focus();
    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
