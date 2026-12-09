import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";
import { enDictionary } from "@/i18n/en";
import { esDictionary } from "@/i18n/es";
import { CaseStudyLink } from "./CaseStudyLink";

/** FlyWorkFlow card title, taken from the project data. */
const flyworkflowTitle =
  projects.find((project) => project.id === "flyworkflow-incidents")?.title ?? "";

/**
 * Renders the FlyWorkFlow case study link with a given visible label.
 *
 * @param label - Visible link text (CS-01 in the active language).
 * @returns The rendered link element.
 */
function renderLink(label: string): HTMLElement {
  render(<CaseStudyLink slug="flyworkflow" projectTitle={flyworkflowTitle} label={label} />);
  return screen.getByRole("link", { name: (name) => name.startsWith(label) });
}

describe("AC-006-03 CaseStudyLink", () => {
  it("AC-006-03 EN: visible CS-01, same-tab href, name starts with CS-01 + project title", () => {
    const label = enDictionary.caseStudy.readCaseStudy;
    const link = renderLink(label);
    expect(flyworkflowTitle).not.toBe("");
    expect(link).toHaveAttribute("href", "/case-studies/flyworkflow");
    expect(link).not.toHaveAttribute("aria-label");
    expect(link).not.toHaveAttribute("target");
    expect(link).toHaveAccessibleName(`${label}, ${flyworkflowTitle}`);
    const hiddenSuffix = screen.getByText(`, ${flyworkflowTitle}`);
    expect(hiddenSuffix).toHaveClass("sr-only");
    expect(link.textContent?.replace(hiddenSuffix.textContent ?? "", "")).toBe(label);
  });

  it("AC-006-03 ES: the accessible name starts with the ES CS-01", () => {
    const label = esDictionary.caseStudy.readCaseStudy;
    const link = renderLink(label);
    expect(link).not.toHaveAttribute("aria-label");
    expect(link).toHaveAccessibleName(`${label}, ${flyworkflowTitle}`);
  });
});
