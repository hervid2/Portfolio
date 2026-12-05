/**
 * Reads a value from `localStorage`, tolerating browsers where storage access throws
 * (blocked site data, private windows, sandboxed frames).
 *
 * @param key - The storage key to read.
 * @returns The stored string, or `null` when nothing is stored or storage is unavailable.
 */
export function readStoredValue(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Writes a value to `localStorage`; a storage failure is ignored, so the preference only
 * lasts for the session.
 *
 * @param key - The storage key to write.
 * @param value - The string to store.
 */
export function writeStoredValue(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage unavailable: keep the in-memory state only (AC-004-28).
  }
}
