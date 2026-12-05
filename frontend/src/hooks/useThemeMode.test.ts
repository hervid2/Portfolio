import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useThemeMode } from "./useThemeMode";

/** localStorage key the hook reads and writes (the persisted contract of BR-002). */
const THEME_STORAGE_KEY = "portfolio-theme";

/** Class the hook toggles on `<html>` for the light theme. */
const LIGHT_THEME_CLASS = "theme-light";

/** Captured `toggleThemeMode` from the latest probe render. */
let toggleRef: (() => void) | undefined;

/** Roots hydrated by a test, unmounted in `afterEach`. */
const hydratedRoots: Root[] = [];

/**
 * Reports whether the light-theme class is currently set on `<html>`.
 *
 * @returns True when `<html>` carries the light-theme class.
 */
function hasLightClass(): boolean {
  return document.documentElement.classList.contains(LIGHT_THEME_CLASS);
}

/**
 * Test-only consumer that prints the theme mode and captures the toggle.
 *
 * @returns A paragraph with the current theme mode.
 */
function ThemeProbe(): JSX.Element {
  const { themeMode, toggleThemeMode } = useThemeMode();
  toggleRef = toggleThemeMode;
  return createElement("p", { "data-testid": "theme" }, themeMode);
}

/**
 * Server-renders the probe, then hydrates that markup in a jsdom container.
 *
 * @returns The server markup, the hydrated container and the `onRecoverableError` spy.
 */
async function serverRenderThenHydrate() {
  const serverMarkup = renderToString(createElement(ThemeProbe));
  const container = document.createElement("div");
  container.innerHTML = serverMarkup;
  document.body.appendChild(container);
  const onRecoverableError = vi.fn();
  await act(async () => {
    hydratedRoots.push(hydrateRoot(container, createElement(ThemeProbe), { onRecoverableError }));
  });
  return { serverMarkup, container, onRecoverableError };
}

/**
 * Makes `Storage.prototype.getItem` and `setItem` throw, as with blocked site data.
 */
function breakStorage(): void {
  const blocked = (): never => {
    throw new DOMException("blocked", "SecurityError");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
}

afterEach(() => {
  act(() => hydratedRoots.splice(0).forEach((root) => root.unmount()));
  document.body.innerHTML = "";
  document.documentElement.classList.remove(LIGHT_THEME_CLASS);
});

describe("AC-000-05(f) useThemeMode", () => {
  it("AC-000-05(f) stored 'light' returns light after mount and leaves <html> untouched", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    const { result } = renderHook(() => useThemeMode());
    expect(result.current.themeMode).toBe("light");
    expect(hasLightClass()).toBe(false);
  });

  it("AC-000-05(f) nothing stored returns dark without theme-light", () => {
    const { result } = renderHook(() => useThemeMode());
    expect(result.current.themeMode).toBe("dark");
    expect(hasLightClass()).toBe(false);
  });

  it("AC-000-05(f) an unknown stored value ('blue') falls back to dark", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "blue");
    const { result } = renderHook(() => useThemeMode());
    expect(result.current.themeMode).toBe("dark");
    expect(hasLightClass()).toBe(false);
  });

  it("AC-000-05(f) toggling persists the new value and updates <html>", () => {
    const { result } = renderHook(() => useThemeMode());
    act(() => result.current.toggleThemeMode());
    expect(result.current.themeMode).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(hasLightClass()).toBe(true);

    act(() => result.current.toggleThemeMode());
    expect(result.current.themeMode).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(hasLightClass()).toBe(false);
  });
});

describe("AC-004-27 useThemeMode server render and hydration", () => {
  it("AC-004-27 stored light: server markup dark, light on mount, <html> untouched", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    document.documentElement.classList.add(LIGHT_THEME_CLASS);
    const observer = new MutationObserver(() => undefined);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
      attributeOldValue: true
    });
    const setItem = vi.spyOn(Storage.prototype, "setItem");

    const { serverMarkup, container, onRecoverableError } = await serverRenderThenHydrate();
    const classRecords = observer.takeRecords();
    observer.disconnect();

    expect(serverMarkup).toContain(">dark<");
    expect(container.querySelector("[data-testid='theme']")).toHaveTextContent("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(classRecords).toHaveLength(0);
    expect(hasLightClass()).toBe(true);
    expect(setItem).not.toHaveBeenCalled();
    expect(onRecoverableError).not.toHaveBeenCalled();
  });

  it("AC-004-27 only a toggle call writes localStorage", async () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    document.documentElement.classList.add(LIGHT_THEME_CLASS);
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    await serverRenderThenHydrate();
    expect(setItem).not.toHaveBeenCalled();

    act(() => toggleRef?.());
    expect(setItem).toHaveBeenCalledTimes(1);
    expect(setItem).toHaveBeenCalledWith(THEME_STORAGE_KEY, "dark");
    expect(hasLightClass()).toBe(false);
  });
});

describe("AC-004-28 useThemeMode with throwing storage", () => {
  it("AC-004-28 mounts dark with no error, and toggle still flips the class", () => {
    breakStorage();
    const consoleError = vi.spyOn(console, "error");
    const { result } = renderHook(() => useThemeMode());
    expect(result.current.themeMode).toBe("dark");

    act(() => result.current.toggleThemeMode());
    expect(result.current.themeMode).toBe("light");
    expect(hasLightClass()).toBe(true);
    expect(consoleError).not.toHaveBeenCalled();
  });
});
