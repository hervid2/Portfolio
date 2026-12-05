import { useEffect, type RefObject } from "react";

/** Elements that can take keyboard focus inside a dialog. */
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  '[tabindex]:not([tabindex="-1"])'
].join(", ");

/**
 * Lists the focusable elements inside a dialog, in document order.
 *
 * @param dialog - The `role="dialog"` node.
 * @returns The focusable descendants.
 */
function getFocusable(dialog: HTMLElement): HTMLElement[] {
  return Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
}

/**
 * Wraps Tab / Shift+Tab between the dialog's first and last focusable elements.
 *
 * @param event - Keyboard event dispatched on the document.
 * @param dialog - The `role="dialog"` node.
 * @returns Nothing.
 */
function wrapTab(event: KeyboardEvent, dialog: HTMLElement): void {
  if (event.key !== "Tab") return;
  const focusable = getFocusable(dialog);
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && (active === first || !dialog.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * Traps focus in the dialog while it is mounted and returns it to the trigger on unmount.
 *
 * On mount it remembers the focused element (the trigger) and focuses the dialog's first
 * focusable element. Tab / Shift+Tab wrap at the edges, and focus that lands outside the dialog
 * (e.g. tabbing out of an embedded iframe) is sent back to the first focusable element.
 *
 * @param dialogRef - Ref on the `role="dialog"` node.
 * @returns Nothing; the effect cleans up on unmount.
 */
function useFocusTrap(dialogRef: RefObject<HTMLElement>): void {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    const trigger = document.activeElement as HTMLElement | null;
    getFocusable(dialog)[0]?.focus();

    /**
     * Wraps Tab / Shift+Tab inside the dialog.
     *
     * @param event - Keyboard event dispatched on the document.
     * @returns Nothing.
     */
    const handleKeyDown = (event: KeyboardEvent): void => wrapTab(event, dialog);
    /**
     * Sends focus that lands outside the dialog back to its first focusable element.
     *
     * @param event - Focus event dispatched on the document.
     * @returns Nothing.
     */
    const handleFocusIn = (event: FocusEvent): void => {
      if (!dialog.contains(event.target as Node)) getFocusable(dialog)[0]?.focus();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", handleFocusIn);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", handleFocusIn);
      if (trigger?.isConnected) trigger.focus();
    };
  }, [dialogRef]);
}

/**
 * Shared modal behavior: closes on Escape, traps focus, returns focus to the trigger and locks
 * page scroll while mounted.
 *
 * The Escape listener re-subscribes whenever `onClose` changes; the focus trap and the scroll
 * lock are set once on mount and cleared on unmount.
 *
 * @param onClose - Called when the user presses Escape.
 * @param dialogRef - Ref on the `role="dialog"` node.
 * @returns Nothing; the effects clean up on unmount.
 */
export function useModalBehavior(onClose: () => void, dialogRef: RefObject<HTMLElement>): void {
  useEffect(() => {
    /**
     * Closes the modal when the pressed key is Escape.
     *
     * @param event - Keyboard event dispatched on the document.
     * @returns Nothing.
     */
    const handleEsc = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  useFocusTrap(dialogRef);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
}
