import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { cvUrl, PUBLIC_EMAIL } from "@/data/contact";
import { useLanguage } from "@/hooks/useLanguage";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import { ContactAlternatives } from "./ContactAlternatives";
import { HeroSection } from "./HeroSection";
import type { AppDictionary, Language } from "@/types/i18n";

/** Accessible name of the test-only control that switches the language to ES. */
const SWITCH_TO_ES = "switch to es";

/** Storage key the `LanguageProvider` reads the initial language from. */
const LANGUAGE_STORAGE_KEY = "portfolio-language";

/** Each language with its dictionary, for the EN/ES cases. */
const LANGUAGE_CASES: Array<[Language, AppDictionary]> = [
  ["en", enDictionary],
  ["es", esDictionary]
];

/**
 * Test-only control that switches the active language to Spanish through the context.
 *
 * @returns A button that calls `setLanguage("es")`.
 */
function SwitchToSpanish(): JSX.Element {
  const { setLanguage } = useLanguage();
  return (
    <button type="button" onClick={() => setLanguage("es")}>
      {SWITCH_TO_ES}
    </button>
  );
}

/**
 * Renders the contact card inside a `#contact` section (as `ContactSection` does) under the
 * real `LanguageProvider`, in the given initial language. The full `ContactSection` is not
 * rendered because its form and Turnstile widget are outside this card.
 *
 * @param language - The language stored before the first render.
 * @param withHero - Also render the hero, to check that the two copy controls are independent.
 */
function renderCard(language: Language = "en", withHero = false): void {
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  render(
    <LanguageProvider>
      {withHero ? <HeroSection /> : null}
      <section id="contact">
        <ContactAlternatives />
      </section>
      <SwitchToSpanish />
    </LanguageProvider>
  );
}

/**
 * Returns a section element by id.
 *
 * @param id - The section id (`contact` or `home`).
 * @returns The section element.
 */
function getSection(id: string): HTMLElement {
  const section = document.getElementById(id);
  if (!section) {
    throw new Error(`section #${id} not rendered`);
  }
  return section;
}

/**
 * Installs (or removes, with `undefined`) a fake `navigator.clipboard` for one test.
 *
 * @param clipboard - The fake clipboard, or `undefined` to simulate a missing API.
 */
function setClipboard(clipboard: Pick<Clipboard, "writeText"> | undefined): void {
  Object.defineProperty(navigator, "clipboard", { value: clipboard, configurable: true });
}

/**
 * Asserts the Download CV link inside `#contact`: anchor, new tab, safe rel, URL and copy of
 * the given language (AC-002-05 / AC-002-06 with section `contact`).
 *
 * @param language - The active language.
 * @param dictionary - The active dictionary.
 * @returns The link element.
 */
function expectCvLink(language: Language, dictionary: AppDictionary): HTMLElement {
  const name = dictionary.contactActions.downloadCvAccessibleName;
  const link = within(getSection("contact")).getByRole("link", { name });
  expect(link.tagName).toBe("A");
  expect(link).toHaveAttribute("href", cvUrl[language]);
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveTextContent(dictionary.contactActions.downloadCv);
  const relTokens = (link.getAttribute("rel") ?? "").split(" ");
  expect(relTokens).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
  return link;
}

describe("AC-002-08 ContactAlternatives Download CV link", () => {
  it.each(LANGUAGE_CASES)(
    "AC-002-08 [%s] first render: anchor in #contact, CV of that language, new tab, safe rel",
    (language, dictionary) => {
      renderCard(language);
      expectCvLink(language, dictionary);
    }
  );

  it("AC-002-08 switching EN to ES updates the same link to the ES URL and copy", () => {
    renderCard();
    const enLink = expectCvLink("en", enDictionary);
    fireEvent.click(screen.getByRole("button", { name: SWITCH_TO_ES }));
    expect(expectCvLink("es", esDictionary)).toBe(enLink);
  });

  it("AC-002-08 the chips row is Download CV, then GitHub, then LinkedIn", () => {
    renderCard();
    const links = within(getSection("contact")).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      enDictionary.contactActions.downloadCv,
      "GitHub",
      "LinkedIn"
    ]);
  });
});

describe("AC-002-09 ContactAlternatives email control", () => {
  it.each(LANGUAGE_CASES)(
    "AC-002-09 [%s] shows the email, the copy button, an empty status and no mailto link",
    (language, dictionary) => {
      renderCard(language);
      const contact = within(getSection("contact"));
      expect(contact.getByText(PUBLIC_EMAIL)).toBeInTheDocument();
      const name = dictionary.contactActions.copyEmail;
      expect(contact.getByRole("button", { name })).toHaveAttribute("type", "button");
      expect(contact.getByRole("status")).toBeEmptyDOMElement();
      const hrefs = contact.getAllByRole("link").map((link) => link.getAttribute("href") ?? "");
      hrefs.forEach((href) => expect(href).not.toMatch(/^mailto/i));
    }
  );
});

describe("AC-002-10 ContactAlternatives copy state is independent from the hero", () => {
  afterEach(() => {
    setClipboard(undefined);
  });

  it("AC-002-10 copying in the hero leaves the contact card's control on K-07", async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    setClipboard({ writeText });
    renderCard("en", true);
    const copy = enDictionary.contactActions;
    const home = within(getSection("home"));
    await act(async () => {
      fireEvent.click(home.getByRole("button", { name: copy.copyEmail }));
    });
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(home.getByRole("button", { name: copy.emailCopied })).toBeInTheDocument();
    const contact = within(getSection("contact"));
    expect(contact.getByRole("button", { name: copy.copyEmail })).toBeInTheDocument();
    expect(contact.queryByRole("button", { name: copy.emailCopied })).not.toBeInTheDocument();
    expect(contact.getByRole("status")).toBeEmptyDOMElement();
  });
});

/**
 * Approximates what a screen reader announces for an element: every image `alt` plus its text.
 *
 * @param element - The link element.
 * @returns The non-empty parts joined by single spaces.
 */
function spokenText(element: HTMLElement): string {
  const alts = Array.from(element.querySelectorAll("img"), (image) => image.alt);
  return [...alts, element.textContent ?? ""].filter((part) => part !== "").join(" ");
}

describe("AC-004-20 ContactAlternatives profile chip icons are decorative", () => {
  it.each(["GitHub", "LinkedIn"])(
    "AC-004-20 the %s chip icons have alt='' and its accessible name reads the label once",
    (label) => {
      renderCard();
      const link = within(getSection("contact")).getByRole("link", { name: label });
      const images = Array.from(link.querySelectorAll("img"));
      expect(images.length).toBeGreaterThan(0);
      images.forEach((image) => expect(image).toHaveAttribute("alt", ""));
      expect(spokenText(link)).toBe(label);
    }
  );
});
