import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

/** Source of the HTML shell that Vite turns into every pre-rendered file. */
const indexHtml = readFileSync(resolve(__dirname, "../../index.html"), "utf8");

/** Class the theme boot script adds to `<html>` for a stored light theme. */
const LIGHT_THEME_CLASS = "theme-light";

/** Storage key shared with `useThemeMode`. */
const THEME_STORAGE_KEY = "portfolio-theme";

/**
 * Parses the HTML shell with the jsdom parser, without running any script.
 *
 * @returns The parsed document.
 */
function parseShell(): Document {
  return new DOMParser().parseFromString(indexHtml, "text/html");
}

/**
 * Returns the source of the inline theme boot script: the first `<script>` in `<head>`.
 *
 * @returns The inline script text.
 */
function readBootScript(): string {
  const firstScript = parseShell().head.querySelector("script");
  if (!firstScript || firstScript.hasAttribute("src")) {
    throw new Error("The first <script> in <head> is not an inline script");
  }
  return firstScript.textContent ?? "";
}

/** Runs the inline boot script as the browser would, in the jsdom globals. */
function runBootScript(): void {
  new Function(readBootScript())();
}

/**
 * Tells whether `<html>` carries the light-theme class.
 *
 * @returns `true` when `theme-light` is set.
 */
function hasLightClass(): boolean {
  return document.documentElement.classList.contains(LIGHT_THEME_CLASS);
}

afterEach(() => {
  document.documentElement.classList.remove(LIGHT_THEME_CLASS);
});

describe("AC-004-28 theme boot script in index.html", () => {
  it("AC-004-28 the first script in <head> is an inline classic script", () => {
    const firstScript = parseShell().head.querySelector("script");
    expect(firstScript).not.toBeNull();
    expect(firstScript?.hasAttribute("src")).toBe(false);
    expect(firstScript?.getAttribute("type")).toBeNull();
  });

  it("AC-004-28 a stored 'light' theme adds theme-light to <html>", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    runBootScript();
    expect(hasLightClass()).toBe(true);
  });

  it("AC-004-28 nothing stored or a stored 'dark' theme leaves <html> without theme-light", () => {
    runBootScript();
    expect(hasLightClass()).toBe(false);
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    runBootScript();
    expect(hasLightClass()).toBe(false);
  });

  it("AC-004-28 a throwing getItem does not throw and leaves the theme dark", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    expect(() => runBootScript()).not.toThrow();
    expect(hasLightClass()).toBe(false);
  });
});

describe("AC-004-30 index.html head tags (source part)", () => {
  it("AC-004-30 the source shell has no static <title> and no meta description", () => {
    const shell = parseShell();
    expect(shell.querySelector("title")).toBeNull();
    expect(shell.querySelector('meta[name="description"]')).toBeNull();
  });
});
