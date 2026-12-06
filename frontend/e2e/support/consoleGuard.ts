import type { Page } from "@playwright/test";

/** Origin of the Turnstile widget, whose localhost noise is allowed (plan §1.8, R-P4). */
export const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";

/** Turnstile error code logged on localhost (unregistered hostname, baseline §3). */
export const TURNSTILE_LOCALHOST_CODE = "110200";

/** Collected page errors and disallowed console errors of one page. */
export interface ConsoleGuard {
  /** Each entry is `pageerror: <message>` or `console: <text> (<source url>)`. */
  readonly errors: string[];
}

/**
 * Tells whether a console error is the known Turnstile noise: it comes from the Turnstile
 * origin (e.g. its 400 resource error) or carries the 110200 code.
 *
 * @param text - Console message text.
 * @param sourceUrl - URL of the script or resource that logged it ("" when unknown).
 * @returns `true` when the message is allowed.
 */
export function isAllowedConsoleError(text: string, sourceUrl: string): boolean {
  return sourceUrl.startsWith(TURNSTILE_ORIGIN) || text.includes(TURNSTILE_LOCALHOST_CODE);
}

/**
 * Starts collecting every `pageerror` and every console `error` that is not Turnstile noise.
 * Minified React hydration errors (#418, #423, #425) arrive through one of these channels.
 *
 * @param page - Page to observe; attach before the first navigation.
 * @returns Guard whose `errors` array fills while the page runs.
 */
export function attachConsoleGuard(page: Page): ConsoleGuard {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`);
  });
  page.on("console", (message) => {
    if (message.type() !== "error") {
      return;
    }
    const sourceUrl = message.location().url;
    if (!isAllowedConsoleError(message.text(), sourceUrl)) {
      errors.push(`console: ${message.text()} (${sourceUrl})`);
    }
  });
  return { errors };
}
