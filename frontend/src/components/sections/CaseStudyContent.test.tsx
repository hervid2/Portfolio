import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { findCaseStudy } from "@/data/caseStudies";
import { projects } from "@/data/projects";
import { useLanguage } from "@/hooks/useLanguage";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import type { CaseStudySlug } from "@/types/caseStudy";
import type { AppDictionary, Language } from "@/types/i18n";
import { CaseStudyContent } from "./CaseStudyContent";

/** Both case study slugs (spec 006 §6). */
const SLUGS: CaseStudySlug[] = ["flyworkflow", "slicing-edge"];

/**
 * Test-only control that switches the provider's language, as the navbar button does.
 *
 * @returns A button that sets the language to ES.
 */
function LanguageSwitch(): JSX.Element {
  const { setLanguage } = useLanguage();
  return (
    <button type="button" onClick={() => setLanguage("es")}>
      switch-to-es
    </button>
  );
}

/**
 * Renders the case study content inside the real `LanguageProvider`, with a language switch.
 *
 * @param slug - Case study to render.
 */
function renderContent(slug: CaseStudySlug): void {
  render(
    <LanguageProvider>
      <LanguageSwitch />
      <CaseStudyContent slug={slug} />
    </LanguageProvider>
  );
}

/** Switches the rendered tree to ES through the provider. */
function switchToSpanish(): void {
  fireEvent.click(screen.getByRole("button", { name: "switch-to-es" }));
}

/**
 * Builds the expected h2 texts in page order: CS-02 … CS-06, then CS-07.
 *
 * @param dictionary - Dictionary of the active language.
 * @returns The six h2 texts.
 */
function expectedHeadings(dictionary: AppDictionary): string[] {
  const copy = dictionary.caseStudy;
  return [copy.problem, copy.role, copy.decisions, copy.mistakes, copy.result, copy.sources];
}

/**
 * Asserts the AC-006-05 structure for one case study in one language.
 *
 * @param slug - Rendered case study.
 * @param language - Active language.
 * @param dictionary - Dictionary of that language.
 */
function expectStructure(slug: CaseStudySlug, language: Language, dictionary: AppDictionary) {
  const study = findCaseStudy(slug);
  const copy = dictionary.caseStudy;
  const main = screen.getByRole("main");
  const h1s = within(main).getAllByRole("heading", { level: 1 });
  expect(h1s.map((h) => h.textContent)).toEqual([study.title[language]]);
  const h2s = within(main).getAllByRole("heading", { level: 2 });
  expect(h2s.map((h) => h.textContent)).toEqual(expectedHeadings(dictionary));

  const lists: Array<[string, typeof study.decisions]> = [
    [copy.decisions, study.decisions],
    [copy.mistakes, study.mistakes]
  ];
  for (const [heading, items] of lists) {
    const region = within(main).getByRole("region", { name: heading });
    const list = within(region).getByRole("list");
    expect(list.tagName).toBe("OL");
    const listItems = within(list).getAllByRole("listitem");
    expect(listItems).toHaveLength(items.length);
    listItems.forEach((item, index) => {
      const h3 = within(item).getByRole("heading", { level: 3 });
      expect(h3).toHaveTextContent(items[index].title[language]);
    });
  }

  const sources = within(main).getByRole("region", { name: copy.sources });
  const sourceLinks = within(sources).getAllByRole("link");
  expect(sourceLinks.map((link) => link.textContent)).toEqual(
    study.sources.map((source) => source.label[language])
  );

  const back = within(main).getByRole("link", { name: copy.backToProjects });
  expect(back).toHaveAttribute("href", "/#portfolio");
  const sourcesHeading = h2s[h2s.length - 1];
  const order = sourcesHeading.compareDocumentPosition(back);
  expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  const allLinks = within(main).getAllByRole("link");
  expect(allLinks[allLinks.length - 1]).toBe(back);
}

describe("AC-006-05 CaseStudyContent heading structure", () => {
  it.each(SLUGS)("AC-006-05 EN %s: h1, h2 CS-02 … CS-07 in order, ol + h3, back link", (slug) => {
    renderContent(slug);
    expectStructure(slug, "en", enDictionary);
  });

  it.each(SLUGS)("AC-006-05 ES %s after switching: ES labels and title.es", async (slug) => {
    renderContent(slug);
    switchToSpanish();
    await screen.findByRole("heading", { level: 1, name: findCaseStudy(slug).title.es });
    expectStructure(slug, "es", esDictionary);
  });
});

describe("AC-006-10 CaseStudyContent external links and credentials", () => {
  it.each(SLUGS)("AC-006-10 %s: every https link opens a new tab with noopener", (slug) => {
    renderContent(slug);
    const external = within(screen.getByRole("main"))
      .getAllByRole("link")
      .filter((link) => (link.getAttribute("href") ?? "").startsWith("https://"));
    expect(external).toHaveLength(findCaseStudy(slug).sources.length + 2);
    for (const link of external) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("AC-006-10 FlyWorkFlow: the page shows no demo credentials, EN or ES", async () => {
    const study = findCaseStudy("flyworkflow");
    const project = projects.find((candidate) => candidate.id === study.projectId);
    const secrets = (project?.demoCredentials ?? [])
      .flatMap((credential) => [credential.username, credential.password])
      .filter((value): value is string => Boolean(value));
    expect(secrets.length).toBeGreaterThan(0);
    renderContent("flyworkflow");
    const forbidden = [...secrets, enDictionary.portfolio.credentialsTitle];
    for (const value of forbidden) {
      expect(document.body.textContent).not.toContain(value);
    }
    switchToSpanish();
    await screen.findByRole("heading", { level: 1, name: study.title.es });
    for (const value of [...secrets, esDictionary.portfolio.credentialsTitle]) {
      expect(document.body.textContent).not.toContain(value);
    }
  });
});
