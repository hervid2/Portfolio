import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COPY_CONFIRMATION_MS, useCopyToClipboard } from "./useCopyToClipboard";

/** Text the hook copies in every test. */
const SAMPLE_TEXT = "someone@example.com";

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

/** A fake `writeText` whose promise the test settles by hand. */
interface DeferredWriteText {
  writeText: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;
  resolve: () => void;
  reject: (reason: Error) => void;
}

/**
 * Installs a fake clipboard whose `writeText` stays pending until the test settles it.
 *
 * @returns The `writeText` mock and the functions that resolve or reject its promise.
 */
function deferWriteText(): DeferredWriteText {
  let resolve: () => void = () => undefined;
  let reject: (reason: Error) => void = () => undefined;
  const promise = new Promise<void>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  const writeText = vi.fn<(text: string) => Promise<void>>().mockReturnValue(promise);
  setClipboard({ writeText });
  return { writeText, resolve: () => resolve(), reject: (reason) => reject(reason) };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  setClipboard(undefined);
});

describe("AC-002-10 useCopyToClipboard (success path)", () => {
  it("AC-002-10 starts idle and does not touch the clipboard during render", () => {
    const writeText = installWorkingClipboard();
    const { result } = renderHook(() => useCopyToClipboard(SAMPLE_TEXT));
    expect(result.current.copyStatus).toBe("idle");
    expect(writeText).not.toHaveBeenCalled();
  });

  it("AC-002-10 a success writes the text once, is copied, then idle after 2000 ms", async () => {
    const writeText = installWorkingClipboard();
    const { result } = renderHook(() => useCopyToClipboard(SAMPLE_TEXT));
    await act(() => result.current.copyText());
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(SAMPLE_TEXT);
    expect(result.current.copyStatus).toBe("copied");
    act(() => vi.advanceTimersByTime(COPY_CONFIRMATION_MS - 1));
    expect(result.current.copyStatus).toBe("copied");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.copyStatus).toBe("idle");
  });

  it("AC-002-10 a second copy inside the window restarts the 2000 ms", async () => {
    const writeText = installWorkingClipboard();
    const { result } = renderHook(() => useCopyToClipboard(SAMPLE_TEXT));
    await act(() => result.current.copyText());
    act(() => vi.advanceTimersByTime(1500));
    await act(() => result.current.copyText());
    expect(writeText).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(1);
    act(() => vi.advanceTimersByTime(1500));
    expect(result.current.copyStatus).toBe("copied");
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.copyStatus).toBe("idle");
  });

  it("AC-002-10 unmounting inside the window leaves no pending timer", async () => {
    installWorkingClipboard();
    const { result, unmount } = renderHook(() => useCopyToClipboard(SAMPLE_TEXT));
    await act(() => result.current.copyText());
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("AC-002-10 unmounting while writeText is pending starts no timer on resolve", async () => {
    const pending = deferWriteText();
    const { result, unmount } = renderHook(() => useCopyToClipboard(SAMPLE_TEXT));
    let copyPromise: Promise<void> = Promise.resolve();
    act(() => {
      copyPromise = result.current.copyText();
    });
    unmount();
    pending.resolve();
    await copyPromise;
    expect(vi.getTimerCount()).toBe(0);
    expect(result.current.copyStatus).toBe("idle");
  });

  it("AC-002-10 calls writeText synchronously, before any other await", async () => {
    const pending = deferWriteText();
    const { result } = renderHook(() => useCopyToClipboard(SAMPLE_TEXT));
    let copyPromise: Promise<void> = Promise.resolve();
    act(() => {
      copyPromise = result.current.copyText();
    });
    expect(pending.writeText).toHaveBeenCalledTimes(1);
    expect(pending.writeText).toHaveBeenCalledWith(SAMPLE_TEXT);
    pending.resolve();
    await act(() => copyPromise);
    expect(result.current.copyStatus).toBe("copied");
  });
});

describe("AC-002-11 useCopyToClipboard (error path)", () => {
  it("AC-002-11 navigator.clipboard undefined → error, and the next call retries", async () => {
    setClipboard(undefined);
    const { result } = renderHook(() => useCopyToClipboard(SAMPLE_TEXT));
    await act(() => result.current.copyText());
    expect(result.current.copyStatus).toBe("error");
    const writeText = installWorkingClipboard();
    await act(() => result.current.copyText());
    expect(writeText).toHaveBeenCalledWith(SAMPLE_TEXT);
    expect(result.current.copyStatus).toBe("copied");
  });

  it("AC-002-11 writeText rejects → error that stays, and the next call retries", async () => {
    const writeText = vi
      .fn<(text: string) => Promise<void>>()
      .mockRejectedValueOnce(new Error("denied"))
      .mockResolvedValue(undefined);
    setClipboard({ writeText });
    const { result } = renderHook(() => useCopyToClipboard(SAMPLE_TEXT));
    await act(() => result.current.copyText());
    expect(result.current.copyStatus).toBe("error");
    expect(vi.getTimerCount()).toBe(0);
    act(() => vi.advanceTimersByTime(COPY_CONFIRMATION_MS * 2));
    expect(result.current.copyStatus).toBe("error");
    await act(() => result.current.copyText());
    expect(writeText).toHaveBeenCalledTimes(2);
    expect(result.current.copyStatus).toBe("copied");
  });

  it("AC-002-11 an error after a success clears the pending confirmation timer", async () => {
    const writeText = vi
      .fn<(text: string) => Promise<void>>()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("denied"));
    setClipboard({ writeText });
    const { result } = renderHook(() => useCopyToClipboard(SAMPLE_TEXT));
    await act(() => result.current.copyText());
    await act(() => result.current.copyText());
    expect(result.current.copyStatus).toBe("error");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("AC-002-11 unmounting while writeText is pending ignores a later rejection", async () => {
    const pending = deferWriteText();
    const { result, unmount } = renderHook(() => useCopyToClipboard(SAMPLE_TEXT));
    let copyPromise: Promise<void> = Promise.resolve();
    act(() => {
      copyPromise = result.current.copyText();
    });
    unmount();
    pending.reject(new Error("denied"));
    await copyPromise;
    expect(vi.getTimerCount()).toBe(0);
    expect(result.current.copyStatus).toBe("idle");
  });
});
