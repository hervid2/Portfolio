import { expect, test, type Locator, type Page } from "@playwright/test";
import { enDictionary } from "../src/i18n/en";
import {
  MIN_TEXT_CONTRAST,
  measureLabel,
  readTokenColor,
  settleInView,
  waitForHydration,
  type ContrastReading
} from "./support/contrast";
import { LANGUAGE_STORAGE_KEY, THEME_STORAGE_KEY, seedStorage } from "./support/storage";

const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 1280, height: 720 }
] as const;

type Theme = "dark" | "light";

/** Time the hover color gets to reach its final value (AC-004-21, E-3). */
const HOVER_FINAL_MS = 300;

/** One measured control: a readable name and its locator on the page. */
interface ContrastTarget {
  name: string;
  locator: Locator;
}

const { contactActions, hero, portfolio } = enDictionary;

/**
 * Accent card buttons ("Demo Credentials", "Watch Demo Video") and the active filter pill label
 * of the portfolio section (AC-004-31, rest state).
 *
 * @param page - Hydrated page.
 * @returns Every target, one per button instance.
 */
async function restTargets(page: Page): Promise<ContrastTarget[]> {
  const section = page.locator("#portfolio");
  const pill = section.locator('button[aria-pressed="true"]');
  await expect(pill).toHaveText(portfolio.filterAll);
  const targets: ContrastTarget[] = [{ name: "active filter pill", locator: pill }];
  for (const label of [portfolio.credentialsTitle, portfolio.watchDemo]) {
    const buttons = await section.getByRole("button", { name: label, exact: true }).all();
    buttons.forEach((locator, index) => targets.push({ name: `${label} #${index}`, locator }));
  }
  expect(targets.length, "pill plus at least one accent card button").toBeGreaterThan(1);
  return targets;
}

/**
 * Hover targets of AC-004-21 on each surface they appear on: `btn-secondary` (hero, surface-base),
 * Copy email (hero and contact card), Download CV (contact card), the contact chips (contact
 * card, surface-card) and a skill chip (surface-muted).
 *
 * @param page - Hydrated page.
 * @returns The hover targets.
 */
function hoverTargets(page: Page): ContrastTarget[] {
  const home = page.locator("#home");
  const contact = page.locator("#contact");
  const cvName = contactActions.downloadCvAccessibleName;
  return [
    { name: "hero btn-secondary Download CV", locator: home.getByRole("link", { name: cvName }) },
    {
      name: "hero btn-secondary Get in Touch",
      locator: home.getByRole("button", { name: hero.ctaSecondary })
    },
    {
      name: "hero Copy email",
      locator: home.getByRole("button", { name: contactActions.copyEmail })
    },
    {
      name: "contact Copy email",
      locator: contact.getByRole("button", { name: contactActions.copyEmail })
    },
    { name: "contact Download CV", locator: contact.getByRole("link", { name: cvName }) },
    { name: "contact GitHub chip", locator: contact.getByRole("link", { name: "GitHub" }) },
    { name: "contact LinkedIn chip", locator: contact.getByRole("link", { name: "LinkedIn" }) },
    { name: "skill chip", locator: page.locator("#about span.rounded-full").first() }
  ];
}

/**
 * Opens `/` in a fresh context with the theme stored, EN, and waits for hydration.
 *
 * @param page - Page of the test.
 * @param theme - Stored theme.
 * @returns Promise that resolves once the page is hydrated in that theme.
 */
async function openHome(page: Page, theme: Theme): Promise<void> {
  await seedStorage(page.context(), { [THEME_STORAGE_KEY]: theme, [LANGUAGE_STORAGE_KEY]: "en" });
  await page.goto("/");
  await waitForHydration(page, "en");
  await (theme === "light"
    ? expect(page.locator("html")).toHaveClass(/theme-light/)
    : expect(page.locator("html")).not.toHaveClass(/theme-light/));
}

/**
 * Records one reading as a test annotation (visible in the JSON / HTML reports).
 *
 * @param name - Target name.
 * @param reading - Its contrast reading.
 */
function record(name: string, reading: ContrastReading): void {
  test.info().annotations.push({
    type: "contrast",
    description:
      `${name}: "${reading.text}" ${reading.color} on ${reading.background} = ` +
      `${reading.ratio}:1`
  });
}

/**
 * Asserts one reading: the label color equals the expected token and, when asked, the ratio is
 * at least 4.5:1.
 *
 * @param name - Target name for the messages.
 * @param reading - Its contrast reading.
 * @param expectedColor - Token color the label must have.
 * @param gateRatio - Whether the ≥ 4.5:1 gate applies (light theme).
 */
function assertReading(
  name: string,
  reading: ContrastReading,
  expectedColor: string,
  gateRatio: boolean
): void {
  record(name, reading);
  expect(reading.color, `${name} label color`).toBe(expectedColor);
  if (gateRatio) {
    expect(reading.ratio, `${name} contrast on ${reading.background}`).toBeGreaterThanOrEqual(
      MIN_TEXT_CONTRAST
    );
  }
}

/**
 * Hovers a target and reads its label after 300 ms and again after 600 ms; both readings must
 * match, so the hover color is final within 300 ms of hover start (E-3).
 *
 * @param target - Control to hover, settled in view.
 * @returns The reading taken 300 ms after hover start.
 */
async function measureHover(target: ContrastTarget): Promise<ContrastReading> {
  await target.locator.hover();
  await target.locator.page().waitForTimeout(HOVER_FINAL_MS);
  const atFinal = await measureLabel(target.locator);
  await target.locator.page().waitForTimeout(HOVER_FINAL_MS);
  const later = await measureLabel(target.locator);
  expect(later.color, `${target.name} hover color final within ${HOVER_FINAL_MS} ms`).toBe(
    atFinal.color
  );
  return atFinal;
}

/** Expected label token per theme: light uses text-primary, dark keeps the accent (unchanged). */
const EXPECTED_TOKEN: Readonly<Record<Theme, string>> = {
  light: "--text-primary",
  dark: "--accent-cyan"
};

for (const viewport of VIEWPORTS) {
  test.describe(`AC-004-31 accent labels at rest at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    for (const theme of ["light", "dark"] as const) {
      test(`AC-004-31 ${theme}: card accent buttons and active pill use ${EXPECTED_TOKEN[theme]}${
        theme === "light" ? ", >= 4.5:1" : " (unchanged)"
      }`, async ({ page }) => {
        await openHome(page, theme);
        const expectedColor = await readTokenColor(page, EXPECTED_TOKEN[theme]);
        await page.mouse.move(0, 0);
        for (const target of await restTargets(page)) {
          await settleInView(target.locator);
          const reading = await measureLabel(target.locator);
          assertReading(target.name, reading, expectedColor, theme === "light");
        }
      });
    }
  });

  test.describe(`AC-004-21 hover labels at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });

    for (const theme of ["light", "dark"] as const) {
      test(`AC-004-21 ${theme}: hovered labels use ${EXPECTED_TOKEN[theme]}${
        theme === "light" ? ", >= 4.5:1" : " (unchanged)"
      }, final within 300 ms`, async ({ page }) => {
        await openHome(page, theme);
        const expectedColor = await readTokenColor(page, EXPECTED_TOKEN[theme]);
        for (const target of hoverTargets(page)) {
          await settleInView(target.locator);
          const reading = await measureHover(target);
          assertReading(`${target.name} (hover)`, reading, expectedColor, theme === "light");
        }
      });
    }
  });
}
