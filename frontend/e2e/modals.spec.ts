import { expect, test, type Locator, type Page } from "@playwright/test";
import { enDictionary } from "../src/i18n/en";
import { esDictionary } from "../src/i18n/es";
import type { AppDictionary } from "../src/types/i18n";
import { attachConsoleGuard } from "./support/consoleGuard";
import { settleInView, waitForHydration } from "./support/contrast";
import { LANGUAGE_STORAGE_KEY, seedStorage } from "./support/storage";

const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 1280, height: 720 }
] as const;

type Language = "en" | "es";

/** How the dialog is closed (AC-004-18). */
type CloseMethod = "Esc" | "close button" | "backdrop";

const CLOSE_METHODS: readonly CloseMethod[] = ["Esc", "close button", "backdrop"];

/** YouTube embed URLs, answered locally so the player never depends on the network. */
const PLAYER_ROUTE = "https://www.youtube-nocookie.com/embed/**";

/**
 * Cross-origin stand-in for the YouTube player: two focusable controls, like the real player's
 * keyboard-reachable buttons. Keys pressed inside it never reach the page (F-T16-1).
 */
const PLAYER_STUB_HTML =
  "<!doctype html><html><head><title>player stub</title></head><body>" +
  '<button type="button">Play</button><button type="button">Settings</button></body></html>';

/** Accessible name of the stub's first focusable control. */
const PLAYER_STUB_FIRST_CONTROL = "Play";

/** Safety cap for the Tab presses of one full cycle through a dialog. */
const MAX_CYCLE_PRESSES = 12;

const DICTIONARIES: Record<Language, AppDictionary> = { en: enDictionary, es: esDictionary };

/**
 * Opens `/` in a fresh context with the language stored, answers the YouTube embed with the
 * local stub, and waits for hydration.
 *
 * @param page - Page of the test.
 * @param language - Stored language.
 * @returns Promise that resolves once the page is hydrated in that language.
 */
async function openHome(page: Page, language: Language): Promise<void> {
  await page.route(PLAYER_ROUTE, (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: PLAYER_STUB_HTML })
  );
  await seedStorage(page.context(), { [LANGUAGE_STORAGE_KEY]: language });
  await page.goto("/");
  await waitForHydration(page, language);
}

/**
 * Finds the first card button with the given name in the portfolio section and brings it into
 * view, fully opaque (DEBT-010).
 *
 * @param page - Hydrated page.
 * @param name - Exact accessible name of the card button.
 * @returns The trigger locator.
 */
async function findTrigger(page: Page, name: string): Promise<Locator> {
  const trigger = page.locator("#portfolio").getByRole("button", { name, exact: true }).first();
  await settleInView(trigger);
  return trigger;
}

/**
 * Opens a dialog from its trigger by keyboard (focus + Enter) and waits for it.
 *
 * @param page - Hydrated page.
 * @param trigger - Card button.
 * @returns The dialog locator.
 */
async function openByKeyboard(page: Page, trigger: Locator): Promise<Locator> {
  await trigger.focus();
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}

/**
 * Tells whether the focused element of the page is the dialog or inside it (an iframe inside
 * the dialog counts: the page sees the iframe as its active element).
 *
 * @param page - Page with an open dialog.
 * @returns `true` when focus is inside the dialog.
 */
async function focusIsInDialog(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    const active = document.activeElement;
    return dialog !== null && active !== null && dialog.contains(active);
  });
}

/**
 * Tells whether the page's focused element is the embedded player iframe.
 *
 * @param page - Page with the video dialog open.
 * @returns `true` when the iframe holds focus.
 */
async function focusIsInPlayer(page: Page): Promise<boolean> {
  return page.evaluate(() => document.activeElement?.tagName === "IFRAME");
}

/**
 * Waits until the video dialog is ready for keyboard tests: Close holds focus and the player
 * document has been parsed (its first control exists). Tab pressed while the embedded document
 * is still loading focuses the frame with no control in it, and the next Shift+Tab then moves to
 * the frame's last control instead of leaving it (DEBT-034 root cause, spec 005 debt-034.md).
 *
 * @param dialog - The open video dialog.
 * @param closeButton - Its Close button.
 * @returns The player's first control, inside the frame.
 */
async function waitForPlayerReady(dialog: Locator, closeButton: Locator): Promise<Locator> {
  await expect(closeButton).toBeFocused();
  const playerControl = dialog
    .locator("iframe")
    .contentFrame()
    .getByRole("button", { name: PLAYER_STUB_FIRST_CONTROL, exact: true });
  await expect(playerControl, "player document loaded").toBeAttached();
  return playerControl;
}

/**
 * Closes the open dialog with the given method.
 *
 * @param page - Page with an open dialog.
 * @param dialog - The dialog.
 * @param method - Esc, the close button (pointer) or a backdrop click outside the panel.
 * @param closeName - Accessible name of the close button (K-01).
 * @returns Promise that resolves once the close action is sent.
 */
async function closeWith(
  page: Page,
  dialog: Locator,
  method: CloseMethod,
  closeName: string
): Promise<void> {
  if (method === "Esc") {
    await page.keyboard.press("Escape");
  } else if (method === "close button") {
    await dialog.getByRole("button", { name: closeName, exact: true }).click();
  } else {
    const viewport = page.viewportSize();
    const y = (viewport?.height ?? 640) - 4;
    await dialog.locator("xpath=..").click({ position: { x: 4, y } });
  }
}

/**
 * Asserts the dialog is gone (after its exit animation) and focus is back on the trigger.
 *
 * @param page - Page of the test.
 * @param trigger - Card button that opened the dialog.
 * @returns Promise that resolves once both hold.
 */
async function expectClosedWithFocusOnTrigger(page: Page, trigger: Locator): Promise<void> {
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
}

for (const viewport of VIEWPORTS) {
  test.describe(`AC-004-18 credentials dialog at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });
    const { common, portfolio } = enDictionary;

    test("AC-004-18 opened by keyboard → focus on Close; Tab / Shift+Tab cycle inside", async ({
      page
    }) => {
      await openHome(page, "en");
      const trigger = await findTrigger(page, portfolio.credentialsTitle);
      const dialog = await openByKeyboard(page, trigger);
      const closeButton = dialog.getByRole("button", { name: common.close, exact: true });
      await expect(closeButton).toBeFocused();

      const copyButtons = dialog.getByRole("button", {
        name: new RegExp(`^${portfolio.copyLabel.replace("{label}", "")}`)
      });
      const copyCount = await copyButtons.count();
      expect(copyCount, "copy buttons in the dialog").toBeGreaterThan(0);
      for (let press = 1; press <= copyCount; press += 1) {
        await page.keyboard.press("Tab");
        await expect(copyButtons.nth(press - 1)).toBeFocused();
      }
      await page.keyboard.press("Tab");
      await expect(closeButton, "Tab on the last element wraps to Close").toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(copyButtons.last(), "Shift+Tab on Close wraps to the last").toBeFocused();
      expect(await focusIsInDialog(page)).toBe(true);
    });

    for (const method of CLOSE_METHODS) {
      test(`AC-004-18 ${method} closes, focus returns to the trigger (also after Tab)`, async ({
        page
      }) => {
        await openHome(page, "en");
        const trigger = await findTrigger(page, portfolio.credentialsTitle);

        let dialog = await openByKeyboard(page, trigger);
        await closeWith(page, dialog, method, common.close);
        await expectClosedWithFocusOnTrigger(page, trigger);

        dialog = await openByKeyboard(page, trigger);
        await page.keyboard.press("Tab");
        await page.keyboard.press("Tab");
        expect(await focusIsInDialog(page), "focus inside after Tab").toBe(true);
        await closeWith(page, dialog, method, common.close);
        await expectClosedWithFocusOnTrigger(page, trigger);
      });
    }
  });

  test.describe(`AC-004-18 video dialog at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });
    const { common, portfolio } = enDictionary;

    test("AC-004-18 Tab enters the player and focus never leaves the dialog", async ({ page }) => {
      await openHome(page, "en");
      const trigger = await findTrigger(page, portfolio.watchDemo);
      const dialog = await openByKeyboard(page, trigger);
      const closeButton = dialog.getByRole("button", { name: common.close, exact: true });
      await expect(closeButton).toBeFocused();

      let visitedPlayer = false;
      let backOnClose = false;
      for (let press = 1; press <= MAX_CYCLE_PRESSES && !backOnClose; press += 1) {
        await page.keyboard.press("Tab");
        expect(await focusIsInDialog(page), `focus inside after Tab #${press}`).toBe(true);
        visitedPlayer ||= await focusIsInPlayer(page);
        backOnClose = await closeButton.evaluate((element) => element === document.activeElement);
      }
      expect(visitedPlayer, "Tab entered the embedded player").toBe(true);
      expect(backOnClose, "the cycle came back to Close").toBe(true);
    });

    test("AC-004-18 Esc on Close at open closes, focus returns to the trigger", async ({
      page
    }) => {
      await openHome(page, "en");
      const trigger = await findTrigger(page, portfolio.watchDemo);
      const dialog = await openByKeyboard(page, trigger);
      await expect(dialog.getByRole("button", { name: common.close, exact: true })).toBeFocused();
      await closeWith(page, dialog, "Esc", common.close);
      await expectClosedWithFocusOnTrigger(page, trigger);
    });

    for (const method of CLOSE_METHODS) {
      test(`AC-004-18 Tab into the player, Shift+Tab back to Close, ${method} closes`, async ({
        page
      }) => {
        await openHome(page, "en");
        const trigger = await findTrigger(page, portfolio.watchDemo);
        const dialog = await openByKeyboard(page, trigger);
        const closeButton = dialog.getByRole("button", { name: common.close, exact: true });
        const playerControl = await waitForPlayerReady(dialog, closeButton);

        await page.keyboard.press("Tab");
        expect(await focusIsInPlayer(page), "Tab from Close enters the player").toBe(true);
        await expect(playerControl, "Tab lands on the player's first control").toBeFocused();
        await page.keyboard.press("Shift+Tab");
        await expect(closeButton, "Shift+Tab from the player returns to Close").toBeFocused();
        await closeWith(page, dialog, method, common.close);
        await expectClosedWithFocusOnTrigger(page, trigger);
      });
    }
  });
}

test.describe("AC-004-23 credentials dialog at 360x640", () => {
  test.use({ viewport: { width: 360, height: 640 } });

  for (const language of ["en", "es"] as const) {
    test(`AC-004-23 ${language}: K-01 / K-02 / K-03 names, full labels, no overflow`, async ({
      page
    }) => {
      const { common, portfolio } = DICTIONARIES[language];
      await openHome(page, language);
      const trigger = await findTrigger(page, portfolio.credentialsTitle);
      const dialog = await openByKeyboard(page, trigger);

      await expect(dialog.getByRole("button", { name: common.close, exact: true })).toBeVisible();
      for (const label of [portfolio.userLabel, portfolio.passwordLabel]) {
        const copyName = portfolio.copyLabel.replace("{label}", label);
        await expect(
          dialog.getByRole("button", { name: copyName, exact: true }).first()
        ).toBeVisible();
        await expect(dialog.getByText(label, { exact: true }).first()).toBeVisible();
      }
      const overflowing = await dialog.evaluate((panel) =>
        [panel, ...Array.from(panel.querySelectorAll<HTMLElement>("div, span, code, p"))]
          .filter((element) => element.scrollWidth > element.clientWidth)
          .map((element) => `${element.tagName}.${element.className}`)
      );
      expect(overflowing, "panel, rows and gutter labels without horizontal overflow").toEqual([]);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        ),
        "no page horizontal scroll"
      ).toBe(false);
    });
  }

  test("AC-004-23 es: copy writes the value and announces K-04 politely", async ({
    context,
    page
  }) => {
    const { contactActions, portfolio } = esDictionary;
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openHome(page, "es");
    const dialog = await openByKeyboard(page, await findTrigger(page, portfolio.credentialsTitle));

    const copyName = portfolio.copyLabel.replace("{label}", portfolio.userLabel);
    await dialog.getByRole("button", { name: copyName, exact: true }).first().click();
    const status = dialog.locator('p[aria-live="polite"]').first();
    await expect(status).toHaveText(contactActions.emailCopied);
    const firstValue = await dialog.locator("code").first().textContent();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(firstValue);
  });

  test("AC-004-23 es: rejected writeText → K-05 in the polite region, no page error", async ({
    page
  }) => {
    const { portfolio } = esDictionary;
    const guard = attachConsoleGuard(page);
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error("denied")) }
      });
    });
    await openHome(page, "es");
    const dialog = await openByKeyboard(page, await findTrigger(page, portfolio.credentialsTitle));

    const copyName = portfolio.copyLabel.replace("{label}", portfolio.userLabel);
    await dialog.getByRole("button", { name: copyName, exact: true }).first().click();
    const status = dialog.locator('p[aria-live="polite"]').first();
    await expect(status).toHaveText(portfolio.copyFailed);
    await expect(status).toBeVisible();
    await page.waitForTimeout(500);
    expect(guard.errors, "no unhandled rejection or page error").toEqual([]);
  });
});
