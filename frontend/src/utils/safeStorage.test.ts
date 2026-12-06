import { describe, expect, it, vi } from "vitest";
import { readStoredValue, writeStoredValue } from "./safeStorage";

/** A key used only by these tests. */
const KEY = "safe-storage-test";

/**
 * Makes every `Storage.prototype` access of the given method throw, as in a browser with
 * blocked site data.
 *
 * @param method - The storage method to break.
 */
function breakStorage(method: "getItem" | "setItem"): void {
  vi.spyOn(Storage.prototype, method).mockImplementation(() => {
    throw new DOMException("blocked", "SecurityError");
  });
}

describe("AC-004-28 safeStorage", () => {
  it("AC-004-28 readStoredValue returns the stored string, or null when nothing is stored", () => {
    expect(readStoredValue(KEY)).toBeNull();
    localStorage.setItem(KEY, "es");
    expect(readStoredValue(KEY)).toBe("es");
  });

  it("AC-004-28 readStoredValue returns null when getItem throws", () => {
    breakStorage("getItem");
    expect(() => readStoredValue(KEY)).not.toThrow();
    expect(readStoredValue(KEY)).toBeNull();
  });

  it("AC-004-28 writeStoredValue persists the value", () => {
    writeStoredValue(KEY, "light");
    expect(localStorage.getItem(KEY)).toBe("light");
  });

  it("AC-004-28 writeStoredValue does not throw when setItem throws", () => {
    breakStorage("setItem");
    expect(() => writeStoredValue(KEY, "light")).not.toThrow();
  });
});
