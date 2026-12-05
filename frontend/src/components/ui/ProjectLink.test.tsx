import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import { ProjectLink } from "./ProjectLink";
import type { AppDictionary, Language } from "@/types/i18n";

/** Each language with its dictionary, for the EN/ES cases. */
const LANGUAGE_CASES: Array<[Language, AppDictionary]> = [
  ["en", enDictionary],
  ["es", esDictionary]
];

/** Icon paths used by the code link in `ProjectCardActions`. */
const CODE_ICON = "/assets/icons/actions/code.svg";
const CODE_ICON_DARK = "/assets/icons/actions/code-dark.svg";

/**
 * Renders a code link with the given dictionary's labels.
 *
 * @param dictionary - The active dictionary.
 * @param url - Destination URL, or null for the pending placeholder.
 * @returns The container element.
 */
function renderCodeLink(dictionary: AppDictionary, url: string | null): HTMLElement {
  const { container } = render(
    <ProjectLink
      label={dictionary.portfolio.code}
      url={url}
      pendingLabel={dictionary.portfolio.pending}
      iconPath={CODE_ICON}
      iconPathDark={CODE_ICON_DARK}
    />
  );
  return container;
}

/**
 * Approximates what a screen reader announces for an element: every image `alt` plus its text.
 *
 * @param element - The link or placeholder element.
 * @returns The non-empty parts joined by single spaces.
 */
function spokenText(element: Element): string {
  const alts = Array.from(element.querySelectorAll("img"), (image) => image.alt);
  return [...alts, element.textContent ?? ""].filter((part) => part !== "").join(" ");
}

/**
 * Asserts that every icon inside the element is decorative (`alt=""`).
 *
 * @param element - The link or placeholder element.
 */
function expectDecorativeIcons(element: Element): void {
  const images = Array.from(element.querySelectorAll("img"));
  expect(images.length).toBeGreaterThan(0);
  images.forEach((image) => expect(image).toHaveAttribute("alt", ""));
}

describe("AC-004-20 ProjectLink icons are decorative", () => {
  it.each(LANGUAGE_CASES)(
    "AC-004-20 [%s] link icons have alt='' and its accessible name reads the label once",
    (_language, dictionary) => {
      renderCodeLink(dictionary, "https://github.com/hervid2/example");
      const label = dictionary.portfolio.code;
      const link = screen.getByRole("link", { name: label });
      expectDecorativeIcons(link);
      expect(spokenText(link)).toBe(label);
    }
  );

  it.each(LANGUAGE_CASES)(
    "AC-004-20 [%s] placeholder icons have alt='' and its text reads the label once",
    (_language, dictionary) => {
      const container = renderCodeLink(dictionary, null);
      const placeholder = container.firstElementChild;
      if (!placeholder) {
        throw new Error("placeholder not rendered");
      }
      expectDecorativeIcons(placeholder);
      const { code, pending } = dictionary.portfolio;
      expect(spokenText(placeholder)).toBe(`${code}: ${pending}`);
    }
  );
});
