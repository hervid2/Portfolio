import { describe, expect, it } from "vitest";
import type { AppDictionary } from "@/types/i18n";
import { enDictionary } from "./en";
import { esDictionary } from "./es";

/**
 * Approved copy CS-01 … CS-09 of spec 006 §7, keyed by the `caseStudy` dictionary keys.
 * This test is the one place where the copy literals live (tasks.md T-03).
 */
const EXPECTED_COPY: Record<"en" | "es", AppDictionary["caseStudy"]> = {
  en: {
    readCaseStudy: "Read case study",
    eyebrow: "Case study",
    problem: "Problem",
    role: "My role",
    decisions: "Decisions and why",
    mistakes: "Mistakes and how I solved them",
    result: "Result",
    sources: "Sources",
    backToProjects: "Back to projects"
  },
  es: {
    readCaseStudy: "Leer caso de estudio",
    eyebrow: "Caso de estudio",
    problem: "Problema",
    role: "Mi rol",
    decisions: "Decisiones y por qué",
    mistakes: "Errores y cómo los resolví",
    result: "Resultado",
    sources: "Fuentes",
    backToProjects: "Volver a proyectos"
  }
};

describe("AC-006-03 AC-006-05 case study UI copy equals spec 006 §7", () => {
  it("AC-006-03 AC-006-05 the nine EN values equal CS-01 … CS-09 exactly", () => {
    expect(enDictionary.caseStudy).toStrictEqual(EXPECTED_COPY.en);
  });

  it("AC-006-03 AC-006-05 the nine ES values equal CS-01 … CS-09 exactly", () => {
    expect(esDictionary.caseStudy).toStrictEqual(EXPECTED_COPY.es);
  });
});
