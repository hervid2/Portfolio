import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/context/LanguageContext";
import { skills } from "@/data/skills";
import { AboutSkillsGrid } from "./AboutSkillsGrid";

/**
 * Renders the skills grid inside the real `LanguageProvider`.
 *
 * Chips are found through their label text and their icons' alt text. If a later spec makes
 * the chip icons decorative (`alt=""`, DEBT-023), it updates these queries (plan R-1).
 */
function renderGrid(): void {
  render(
    <LanguageProvider>
      <AboutSkillsGrid />
    </LanguageProvider>
  );
}

describe("AC-003-07 AboutSkillsGrid renders every skill chip", () => {
  it("AC-003-07 shows each label once, in skills array order", () => {
    renderGrid();
    const chips = skills.map((skill) => screen.getByText(skill.label));
    expect(chips).toHaveLength(36);
    chips.slice(1).forEach((chip, index) => {
      const position = chips[index].compareDocumentPosition(chip);
      expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
  });

  it("AC-003-07 each chip has a dark and a light icon with the right sources", () => {
    renderGrid();
    skills.forEach((skill) => {
      const chip = screen.getByText(skill.label);
      const images = screen.getAllByAltText(`${skill.label} icon`);
      expect(images).toHaveLength(2);
      images.forEach((image) => expect(chip).toContainElement(image));
      const dark = images.find((image) => image.classList.contains("theme-icon-dark"));
      const light = images.find((image) => image.classList.contains("theme-icon-light"));
      expect(dark).toHaveAttribute("src", skill.iconPathDark ?? skill.iconPath);
      expect(light).toHaveAttribute("src", skill.iconPath);
    });
  });

  it("AC-003-07 the rendered grid holds exactly 36 chips and 72 chip images", () => {
    renderGrid();
    // Counted from the DOM, not from `skills`, so a dropped or extra chip fails (C-01).
    const grid = screen.getByText(skills[0].label).parentElement;
    if (!grid) {
      throw new Error("skills grid not rendered");
    }
    expect(grid.children).toHaveLength(36);
    expect(within(grid).getAllByRole("img")).toHaveLength(72);
  });

  it("AC-003-07 every chip is compact below sm and keeps today's size from sm up", () => {
    renderGrid();
    skills.forEach((skill) => {
      const classes = screen.getByText(skill.label).className.split(/\s+/);
      expect(classes).toEqual(expect.arrayContaining(["px-3", "py-1.5", "text-xs"]));
      expect(classes).toEqual(expect.arrayContaining(["sm:px-4", "sm:py-2", "sm:text-sm"]));
    });
  });
});
