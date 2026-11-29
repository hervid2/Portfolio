import { useCallback, useEffect, useRef, useState } from "react";

/** State of a copy action: nothing yet, just copied, or the last copy failed. */
export type CopyStatus = "idle" | "copied" | "error";

/** How long the "copied" confirmation stays before returning to idle (ASM-002-03). */
export const COPY_CONFIRMATION_MS = 2000;

/** What `useCopyToClipboard` returns. */
export interface CopyToClipboardResult {
  copyStatus: CopyStatus;
  copyText: () => Promise<void>;
}

/**
 * Copies a fixed text to the clipboard and tracks the result for the UI.
 *
 * `navigator` is read only inside `copyText`, never during render, so the hook is safe to
 * pre-render (ADR-0003). `writeText` is the first awaited call, so Safari still sees the
 * user activation. A success shows "copied" for 2000 ms (restarted on every success); an
 * error stays until the next call, which retries the write.
 *
 * @param text - The text to copy.
 * @returns The current copy status and the function that performs the copy.
 */
export function useCopyToClipboard(text: string): CopyToClipboardResult {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(false);

  /**
   * Clears the pending confirmation timer, if any.
   *
   * @returns Nothing.
   */
  const clearTimer = useCallback((): void => {
    if (timerRef.current === null) return;
    clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearTimer();
    };
  }, [clearTimer]);

  /**
   * Writes the text to the clipboard and updates the status. `writeText` is called
   * synchronously, as the first awaited call, so the user activation is kept. When the
   * component unmounts while the write is pending, it sets no state and starts no timer.
   *
   * @async
   * @returns A promise that settles when the write has finished; it never rejects.
   */
  const copyText = useCallback(async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text);
      if (!isMountedRef.current) return;
      clearTimer();
      setCopyStatus("copied");
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setCopyStatus("idle");
      }, COPY_CONFIRMATION_MS);
    } catch {
      if (!isMountedRef.current) return;
      clearTimer();
      setCopyStatus("error");
    }
  }, [text, clearTimer]);

  return { copyStatus, copyText };
}
