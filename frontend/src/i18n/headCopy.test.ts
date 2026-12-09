import { describe, expect, it } from "vitest";
import { findCaseStudy } from "@/data/caseStudies";
import { CASE_STUDY_ROUTE_IDS, ROUTES } from "@/data/routes";
import type { CaseStudySlug } from "@/types/caseStudy";
import type { AppDictionary, Language } from "@/types/i18n";
import { enDictionary } from "./en";
import { esDictionary } from "./es";

/** Spec 005 limit for a `<title>` (CL-16), counted on NFC text. */
const MAX_TITLE_LENGTH = 60;

/** Spec 005 limit for a meta description (CL-16), counted on NFC text. */
const MAX_DESCRIPTION_LENGTH = 160;

/** Both dictionaries, labelled by language, for table-driven tests. */
const DICTIONARIES: ReadonlyArray<[string, AppDictionary]> = [
  ["en", enDictionary],
  ["es", esDictionary]
];

/** Every route id of the route table, sorted. */
const ROUTE_IDS = ROUTES.map((route) => route.id).sort();

describe("AC-005-01 every route id has head copy in EN and ES", () => {
  it.each(DICTIONARIES)("AC-005-01 %s head has exactly the route-table ids", (_lang, dict) => {
    expect(Object.keys(dict.head).sort()).toEqual(ROUTE_IDS);
  });

  it.each(DICTIONARIES)("AC-005-01 %s head titles and descriptions are non-empty", (_l, dict) => {
    for (const id of ROUTE_IDS) {
      expect(dict.head[id].title.trim(), `${id} title`).not.toBe("");
      expect(dict.head[id].description.trim(), `${id} description`).not.toBe("");
    }
  });
});

describe("AC-005-07 head copy follows BR-006 and the length limits", () => {
  it("AC-005-07 the home title contains the hero role of its language", () => {
    expect(enDictionary.head.home.title).toContain(enDictionary.hero.role);
    expect(esDictionary.head.home.title).toContain(esDictionary.hero.role);
  });

  it.each(DICTIONARIES)("AC-005-07 no %s head value contains 'Full-stack'", (_lang, dict) => {
    const values = Object.values(dict.head).flatMap(({ title, description }) => [
      title,
      description
    ]);
    expect(values.filter((value) => value.includes("Full-stack"))).toEqual([]);
  });

  it.each(DICTIONARIES)("AC-005-07 %s titles ≤ 60 and descriptions ≤ 160 (NFC)", (_l, dict) => {
    for (const id of ROUTE_IDS) {
      const { title, description } = dict.head[id];
      expect(title.normalize("NFC").length, `${id} title`).toBeLessThanOrEqual(MAX_TITLE_LENGTH);
      expect(description.normalize("NFC").length, `${id} description`).toBeLessThanOrEqual(
        MAX_DESCRIPTION_LENGTH
      );
    }
  });

  it("AC-005-07 home head copy H-01 / H-02 matches spec §7 exactly", () => {
    expect(enDictionary.head.home).toEqual({
      title: "Hernán David Cardona | Full Stack Developer",
      description:
        "Full Stack Developer building web apps end to end, with client work in production. " +
        "Open to remote roles in the US, Canada and LATAM. Girón, Colombia (UTC-5)."
    });
    expect(esDictionary.head.home).toEqual({
      title: "Hernán David Cardona | Desarrollador Full Stack",
      description:
        "Desarrollador Full Stack: apps web de punta a punta, con cliente en producción. " +
        "Roles remotos en EE. UU., Canadá y LATAM. Girón, Colombia (UTC-5)."
    });
  });

  it.each(DICTIONARIES)("AC-005-07 %s notFound description is the NF-03 message", (_l, dict) => {
    expect(dict.head.notFound.description).toBe(dict.notFound.message);
  });
});

/** Case study slug, language and dictionary, for table-driven head-copy tests. */
const CASE_STUDY_CASES: ReadonlyArray<[CaseStudySlug, Language, AppDictionary]> = [
  ["flyworkflow", "en", enDictionary],
  ["flyworkflow", "es", esDictionary],
  ["slicing-edge", "en", enDictionary],
  ["slicing-edge", "es", esDictionary]
];

describe("AC-006-06 case study head copy (H-CS-01 … H-CS-04)", () => {
  it("AC-006-06 H-CS-01 / H-CS-02 titles match spec §7 exactly in EN and ES", () => {
    expect(enDictionary.head.caseStudyFlyworkflow.title).toBe(
      "FlyWorkFlow case study | Hernán David Cardona"
    );
    expect(esDictionary.head.caseStudyFlyworkflow.title).toBe(
      "Caso de estudio de FlyWorkFlow | Hernán David Cardona"
    );
    expect(enDictionary.head.caseStudySlicingEdge.title).toBe(
      "Slicing Edge case study | Hernán David Cardona"
    );
    expect(esDictionary.head.caseStudySlicingEdge.title).toBe(
      "Caso de estudio de Slicing Edge | Hernán David Cardona"
    );
  });

  it.each(CASE_STUDY_CASES)(
    "AC-006-06 %s %s head description is the case study summary (D-1)",
    (slug, language, dict) => {
      const routeId = CASE_STUDY_ROUTE_IDS[slug];
      expect(dict.head[routeId].description).toBe(findCaseStudy(slug).summary[language]);
    }
  );
});
