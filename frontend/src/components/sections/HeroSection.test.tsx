import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { cvUrl, PUBLIC_EMAIL } from "@/data/contact";
import { useLanguage } from "@/hooks/useLanguage";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import { HERO_NAME } from "./HeroIntro";
import { HeroSection } from "./HeroSection";
import type { AppDictionary, Language } from "@/types/i18n";

/** Accessible name of the test-only control that switches the language to ES. */
const SWITCH_TO_ES = "switch to es";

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

/** Storage key the `LanguageProvider` reads the initial language from. */
const LANGUAGE_STORAGE_KEY = "portfolio-language";

/** Each language with its dictionary, for the EN/ES cases. */
const LANGUAGE_CASES: Array<[Language, AppDictionary]> = [
  ["en", enDictionary],
  ["es", esDictionary]
];

/**
 * Renders the hero section (plus the language switch and the two scroll targets) inside the
 * real `LanguageProvider`, in the given initial language.
 *
 * @param language - The language stored before the first render.
 */
function renderHero(language: Language = "en"): void {
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  render(
    <LanguageProvider>
      <HeroSection />
      <SwitchToSpanish />
      <section id="portfolio" />
      <section id="contact" />
    </LanguageProvider>
  );
}

/**
 * Returns the hero section element (`#home`).
 *
 * @returns The hero section.
 */
function getHomeSection(): HTMLElement {
  const home = document.getElementById("home");
  if (!home) {
    throw new Error("section #home not rendered");
  }
  return home;
}

/**
 * Finds the three hero CTAs by role and accessible name, in the order the spec requires.
 *
 * @param dictionary - Active dictionary.
 * @returns View my work (K-04), Download CV (K-05 / K-06) and Get in Touch (K-11).
 */
function getHeroCtas(dictionary: AppDictionary): HTMLElement[] {
  const home = within(getHomeSection());
  return [
    home.getByRole("button", { name: dictionary.hero.ctaPrimary }),
    home.getByRole("link", { name: dictionary.contactActions.downloadCvAccessibleName }),
    home.getByRole("button", { name: dictionary.hero.ctaSecondary })
  ];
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
 * Finds the four headline nodes in the order the spec requires (AC-002-03).
 *
 * @param dictionary - Active dictionary.
 * @returns The h1, role, stack and statement elements.
 */
function getHeadline(dictionary: AppDictionary): HTMLElement[] {
  return [
    screen.getByRole("heading", { level: 1, name: HERO_NAME }),
    screen.getByText(dictionary.hero.role),
    screen.getByText(dictionary.hero.stack),
    screen.getByText(dictionary.hero.statement)
  ];
}

/**
 * Asserts that every element is present and comes after the previous one in DOM order.
 *
 * @param elements - Elements in their expected order.
 */
function expectInDomOrder(elements: HTMLElement[]): void {
  elements.forEach((element, index) => {
    expect(element).toBeInTheDocument();
    if (index === 0) {
      return;
    }
    const previous = elements[index - 1];
    const position = previous.compareDocumentPosition(element);
    expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
}

describe("AC-002-03 HeroSection headline", () => {
  it("AC-002-03 in EN renders h1, role, stack and statement in that DOM order", () => {
    renderHero();
    expectInDomOrder(getHeadline(enDictionary));
  });

  it("AC-002-03 switching to ES shows the ES copy in the same order on the same nodes", () => {
    renderHero();
    const enNodes = getHeadline(enDictionary);
    fireEvent.click(screen.getByRole("button", { name: SWITCH_TO_ES }));
    const esNodes = getHeadline(esDictionary);
    expectInDomOrder(esNodes);
    esNodes.forEach((node, index) => expect(node).toBe(enNodes[index]));
    expect(screen.queryByText(enDictionary.hero.role)).not.toBeInTheDocument();
    expect(screen.queryByText(enDictionary.hero.statement)).not.toBeInTheDocument();
  });
});

describe("AC-004-04 HeroSection static h1", () => {
  it("AC-004-04 the h1 shows HERO_NAME with no inline style; the role line keeps one", () => {
    renderHero();
    const heading = screen.getByRole("heading", { level: 1 });
    expect(HERO_NAME).toBe("Hernán David Cardona");
    expect(heading).toHaveTextContent(HERO_NAME);
    expect(heading).not.toHaveAttribute("style");
    expect(screen.getByText(enDictionary.hero.role)).toHaveAttribute("style");
  });
});

describe("AC-002-05 HeroSection Download CV link", () => {
  it("AC-002-05 in EN is an anchor inside #home on the first render, new tab, safe rel", () => {
    renderHero();
    const name = enDictionary.contactActions.downloadCvAccessibleName;
    const link = within(getHomeSection()).getByRole("link", { name });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", cvUrl.en);
    expect(link).toHaveAttribute("target", "_blank");
    const relTokens = (link.getAttribute("rel") ?? "").split(" ");
    expect(relTokens).toEqual(expect.arrayContaining(["noopener", "noreferrer"]));
  });
});

describe("AC-002-07 HeroSection CTAs", () => {
  /** jsdom has no `scrollIntoView`; each test installs a spy on the prototype. */
  let scrollSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    scrollSpy = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      value: scrollSpy,
      configurable: true,
      writable: true
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  });

  it.each(LANGUAGE_CASES)(
    "AC-002-07 [%s] lists View my work, Download CV, Get in Touch in that DOM order",
    (language, dictionary) => {
      renderHero(language);
      const ctas = getHeroCtas(dictionary);
      expectInDomOrder(ctas);
      expect(ctas.map((cta) => cta.textContent)).toEqual([
        dictionary.hero.ctaPrimary,
        dictionary.contactActions.downloadCv,
        dictionary.hero.ctaSecondary
      ]);
    }
  );

  it("AC-002-07 switching EN to ES keeps the order with the ES copy", () => {
    renderHero();
    fireEvent.click(screen.getByRole("button", { name: SWITCH_TO_ES }));
    expectInDomOrder(getHeroCtas(esDictionary));
  });

  it("AC-002-07 View my work scrolls to #portfolio and Get in Touch to #contact", () => {
    renderHero();
    const [viewWork, , getInTouch] = getHeroCtas(enDictionary);
    fireEvent.click(viewWork);
    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy.mock.contexts[0]).toBe(document.getElementById("portfolio"));
    fireEvent.click(getInTouch);
    expect(scrollSpy).toHaveBeenCalledTimes(2);
    expect(scrollSpy.mock.contexts[1]).toBe(document.getElementById("contact"));
  });
});

describe("AC-002-09 HeroSection email row", () => {
  it.each(LANGUAGE_CASES)(
    "AC-002-09 [%s] shows the email, the copy button, an empty status and no mailto link",
    (language, dictionary) => {
      renderHero(language);
      const home = within(getHomeSection());
      expect(home.getByText(PUBLIC_EMAIL)).toBeInTheDocument();
      const name = dictionary.contactActions.copyEmail;
      expect(home.getByRole("button", { name })).toHaveAttribute("type", "button");
      expect(home.getByRole("status")).toBeEmptyDOMElement();
      const hrefs = home.getAllByRole("link").map((link) => link.getAttribute("href") ?? "");
      hrefs.forEach((href) => expect(href).not.toMatch(/^mailto/i));
    }
  );
});

describe("AC-002-10 HeroSection copy email", () => {
  afterEach(() => {
    setClipboard(undefined);
  });

  it("AC-002-10 a click copies PUBLIC_EMAIL once and the button shows K-08", async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    setClipboard({ writeText });
    renderHero();
    const home = within(getHomeSection());
    const name = enDictionary.contactActions.copyEmail;
    await act(async () => {
      fireEvent.click(home.getByRole("button", { name }));
    });
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(PUBLIC_EMAIL);
    const copied = enDictionary.contactActions.emailCopied;
    expect(home.getByRole("button", { name: copied })).toBeInTheDocument();
  });
});

describe("AC-002-13 HeroSection without the clipboard API", () => {
  it("AC-002-13 renders without error when navigator.clipboard is undefined", () => {
    setClipboard(undefined);
    expect(navigator.clipboard).toBeUndefined();
    expect(() => renderHero()).not.toThrow();
    const name = enDictionary.contactActions.copyEmail;
    expect(within(getHomeSection()).getByRole("button", { name })).toBeInTheDocument();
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

describe("AC-004-20 HeroSection profile link icons are decorative", () => {
  it.each(["GitHub", "LinkedIn"])(
    "AC-004-20 the %s link icons have alt='' and its text reads the label once",
    (label) => {
      renderHero();
      const link = within(getHomeSection()).getByRole("link", { name: new RegExp(label) });
      const images = Array.from(link.querySelectorAll("img"));
      expect(images.length).toBeGreaterThan(0);
      images.forEach((image) => expect(image).toHaveAttribute("alt", ""));
      expect(spokenText(link)).toBe(label);
    }
  );
});

describe("AC-004-24 HeroSection profile link names follow the language", () => {
  it.each(LANGUAGE_CASES)("AC-004-24 in %s the links are named by K-10 and K-11", (lang, dict) => {
    renderHero(lang);
    const home = within(getHomeSection());
    const github = home.getByRole("link", { name: dict.hero.githubProfileLabel });
    const linkedin = home.getByRole("link", { name: dict.hero.linkedinProfileLabel });
    expect(github).toHaveAttribute("href", "https://github.com/hervid2");
    expect(linkedin.getAttribute("href")).toContain("linkedin.com");
  });
});
