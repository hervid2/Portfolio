import { describe, expect, it } from "vitest";
import { enDictionary } from "./en";
import { esDictionary } from "./es";

/**
 * Tells whether a value is a nested node (plain object or array) rather than a leaf.
 *
 * @param value - Any dictionary value.
 * @returns `true` when the value has child keys to walk.
 */
function isNode(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Collects every key path of a dictionary at any depth, as dot-separated strings.
 *
 * @param node - The dictionary (or sub-tree) to walk.
 * @param prefix - The path of `node` inside the root dictionary.
 * @returns The sorted list of every key path, including intermediate nodes.
 */
function collectKeyPaths(node: unknown, prefix = ""): string[] {
  if (!isNode(node)) return [];
  const paths = Object.entries(node).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return [path, ...collectKeyPaths(value, path)];
  });
  return paths.sort();
}

/**
 * Collects the paths of every leaf that is an empty (or whitespace-only) string.
 *
 * @param node - The dictionary (or sub-tree) to walk.
 * @param prefix - The path of `node` inside the root dictionary.
 * @returns The list of paths whose value is an empty string.
 */
function collectEmptyStringPaths(node: unknown, prefix = ""): string[] {
  if (typeof node === "string") return node.trim() === "" ? [prefix] : [];
  if (!isNode(node)) return [];
  return Object.entries(node).flatMap(([key, value]) =>
    collectEmptyStringPaths(value, prefix ? `${prefix}.${key}` : key)
  );
}

describe("AC-000-05(a) EN/ES dictionaries", () => {
  it("AC-000-05(a) en and es have deep-equal key sets", () => {
    expect(collectKeyPaths(esDictionary)).toEqual(collectKeyPaths(enDictionary));
  });

  it("AC-000-05(a) en has no empty string at any depth", () => {
    expect(collectEmptyStringPaths(enDictionary)).toEqual([]);
  });

  it("AC-000-05(a) es has no empty string at any depth", () => {
    expect(collectEmptyStringPaths(esDictionary)).toEqual([]);
  });
});

describe("AC-000-05(a) dictionary walkers detect drift", () => {
  it("AC-000-05(a) a nested key missing in one dictionary changes the key set", () => {
    const reference = { nav: { home: "Home", about: "About" } };
    const drifted = { nav: { home: "Inicio" } };
    expect(collectKeyPaths(drifted)).not.toEqual(collectKeyPaths(reference));
    expect(collectKeyPaths(reference)).toContain("nav.about");
  });

  it("AC-000-05(a) an empty string at depth is reported by its path", () => {
    const dictionary = { contact: { form: { name: "Name", email: "  " } }, list: ["", "x"] };
    expect(collectEmptyStringPaths(dictionary)).toEqual(["contact.form.email", "list.0"]);
  });
});

describe("AC-001-11 spec 001 copy K-01 … K-04 is pinned to the approved literals", () => {
  it("AC-001-11 en portfolio copy matches spec §7 byte for byte", () => {
    const { kind, coldStartNotice, subtitle } = enDictionary.portfolio;
    expect(kind.client).toBe("Client project");
    expect(kind.personal).toBe("Personal project");
    expect(kind.personalQualifier).toBe("deployed");
    expect(subtitle).toBe(
      "A selection of client work and personal projects deployed to production."
    );
    expect(coldStartNotice).toBe(
      "Heads-up: the first load may be slow while the demo server wakes up."
    );
  });

  it("AC-001-11 es portfolio copy matches spec §7 byte for byte", () => {
    const { kind, coldStartNotice, subtitle } = esDictionary.portfolio;
    expect(kind.client).toBe("Proyecto de cliente");
    expect(kind.personal).toBe("Proyecto personal");
    expect(kind.personalQualifier).toBe("desplegado");
    expect(subtitle).toBe(
      "Una selección de trabajo para clientes y proyectos personales desplegados en producción."
    );
    expect(coldStartNotice).toBe(
      "Aviso: la primera carga puede ser lenta mientras el servidor de la demo se activa."
    );
  });
});

/** K-02: the stack line, identical in EN and ES (spec 002 §7). */
const HERO_STACK =
  "TypeScript · React/Next.js · Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS";

describe("AC-002-01 spec 002 hero copy K-01 … K-03 is pinned to the approved literals", () => {
  it("AC-002-01 en hero role, stack and statement match spec §7 exactly", () => {
    const { role, stack, statement } = enDictionary.hero;
    expect(role).toBe("Full Stack Developer");
    expect(stack).toBe(HERO_STACK);
    expect(statement).toBe(
      "Custom web apps, end to end: I think like the client, decide like an engineer " +
        "and add AI where it pays off."
    );
  });

  it("AC-002-01 es hero role, stack and statement match spec §7 exactly", () => {
    const { role, stack, statement } = esDictionary.hero;
    expect(role).toBe("Desarrollador Full Stack");
    expect(stack).toBe(HERO_STACK);
    expect(statement).toBe(
      "Aplicaciones web a la medida, de punta a punta: pienso como el cliente, " +
        "decido como ingeniero y sumo IA."
    );
  });

  it("AC-002-01 contactActions copy K-05 … K-10 matches spec §7 in en and es", () => {
    expect(enDictionary.contactActions).toEqual({
      downloadCv: "Download CV",
      downloadCvAccessibleName: "Download CV (PDF, opens in a new tab)",
      copyEmail: "Copy email",
      emailCopied: "Copied!",
      emailCopiedAnnouncement: "Email copied to the clipboard",
      copyEmailError: "Couldn't copy. Select the email to copy it."
    });
    expect(esDictionary.contactActions).toEqual({
      downloadCv: "Descargar CV",
      downloadCvAccessibleName: "Descargar CV (PDF, se abre en una pestaña nueva)",
      copyEmail: "Copiar correo",
      emailCopied: "¡Copiado!",
      emailCopiedAnnouncement: "Correo copiado al portapapeles",
      copyEmailError: "No se pudo copiar. Selecciona el correo para copiarlo."
    });
  });

  it("AC-002-01 hero CTA labels K-04 and K-11 stay unchanged", () => {
    expect(enDictionary.hero.ctaPrimary).toBe("View My Work");
    expect(enDictionary.hero.ctaSecondary).toBe("Get in Touch");
    expect(esDictionary.hero.ctaPrimary).toBe("Ver mi trabajo");
    expect(esDictionary.hero.ctaSecondary).toBe("Contáctame");
  });
});

describe("AC-002-02 hero copy drops the desktop claim", () => {
  it.each([
    ["en", enDictionary],
    ["es", esDictionary]
  ])("AC-002-02 no %s hero string contains 'desktop' or 'escritorio'", (_language, dictionary) => {
    const offending = Object.entries(dictionary.hero).filter(([, value]) =>
      /desktop|escritorio/.test(value.toLowerCase())
    );
    expect(offending).toEqual([]);
  });
});

/**
 * Collects every leaf string of a dictionary at any depth.
 *
 * @param node - The dictionary (or sub-tree) to walk.
 * @returns Every string value found under `node`.
 */
function collectLeafStrings(node: unknown): string[] {
  if (typeof node === "string") return [node];
  if (!isNode(node)) return [];
  return Object.values(node).flatMap(collectLeafStrings);
}

describe("AC-003-01 spec 003 copy K-01 … K-06 is pinned to the approved literals", () => {
  it("AC-003-01 en about and contact copy matches spec §7 exactly", () => {
    const { about, contact } = enDictionary;
    expect(about.bioParagraphOne).toBe(
      "I’m Hernán David Cardona, a Full Stack Developer. I build web applications end to end, " +
        "and I care about what comes after the code: tests, CI/CD, deployment and monitoring."
    );
    expect(about.bioParagraphTwo).toBe(
      "A restaurant in Bucaramanga runs its daily operations on the point-of-sale system I " +
        "built, and I take my personal projects to production with the same standards. I use " +
        "AI-assisted tools every day, with one rule: I need to understand, explain and defend " +
        "every line of code that reaches the main branch."
    );
    expect(about.bioParagraphThree).toBe(
      "I’m based in Girón, Colombia (UTC-5). For more than five years I’ve worked in English " +
        "every day with US clients and teams, in customer service and freight logistics. I’m " +
        "open to remote Full Stack roles in the US, Canada and LATAM."
    );
    expect(contact.title).toBe("Open to Remote Full Stack Roles in the US, Canada and LATAM");
    expect(contact.subtitle).toBe(
      "Based in Girón, Colombia (UTC-5). Feel free to reach out, and I’ll respond as soon as " +
        "possible."
    );
    expect(about.portraitAlt).toBe("Portrait of Hernán David Cardona");
  });

  it("AC-003-01 es about and contact copy matches spec §7 exactly", () => {
    const { about, contact } = esDictionary;
    expect(about.bioParagraphOne).toBe(
      "Soy Hernán David Cardona, desarrollador Full Stack. Construyo aplicaciones web de punta " +
        "a punta y me importa lo que viene después del código: pruebas, CI/CD, despliegue y " +
        "monitoreo."
    );
    expect(about.bioParagraphTwo).toBe(
      "Un restaurante en Bucaramanga opera a diario con el sistema POS que construí, y llevo " +
        "mis proyectos personales a producción con los mismos estándares. Uso herramientas de " +
        "IA todos los días, con una regla: debo entender, explicar y defender cada línea de " +
        "código que llega a la rama principal."
    );
    expect(about.bioParagraphThree).toBe(
      "Vivo en Girón, Colombia (UTC-5). Desde hace más de cinco años trabajo a diario en " +
        "inglés con clientes y equipos de Estados Unidos, en servicio al cliente y logística " +
        "de carga. Busco roles remotos como desarrollador Full Stack en Estados Unidos, " +
        "Canadá y LATAM."
    );
    expect(contact.title).toBe(
      "Abierto a roles remotos como desarrollador Full Stack en Estados Unidos, Canadá y LATAM"
    );
    expect(contact.subtitle).toBe(
      "Vivo en Girón, Colombia (UTC-5). Envíame un mensaje y te responderé pronto."
    );
    expect(about.portraitAlt).toBe("Retrato de Hernán David Cardona");
  });
});

describe("AC-003-02 about and contact state the location and the market", () => {
  it.each([
    ["en", enDictionary, "the US, Canada and LATAM"],
    ["es", esDictionary, "Estados Unidos, Canadá y LATAM"]
  ])("AC-003-02 %s about and contact groups each contain both phrases", (_lang, dict, market) => {
    for (const group of [dict.about, dict.contact]) {
      const joined = collectLeafStrings(group).join(" ");
      expect(joined).toContain("Girón, Colombia (UTC-5)");
      expect(joined).toContain(market);
    }
  });
});

// Spec 006 T-06a: these head descriptions mirror CaseStudy.summary, where "full stack" describes
// the store, not the role title BR-006 governs.
const FULL_STACK_EXEMPT_HEAD_DESCRIPTIONS: readonly string[] = [
  "caseStudyFlyworkflow",
  "caseStudySlicingEdge"
];

/**
 * Collects the leaf strings the "Full Stack" rule checks: every leaf except the description of
 * the head keys in {@link FULL_STACK_EXEMPT_HEAD_DESCRIPTIONS} (their titles are still checked).
 *
 * @param dict - A dictionary.
 * @returns The leaf strings under the rule.
 */
function collectFullStackLeaves(dict: typeof enDictionary): string[] {
  const head = Object.entries(dict.head).map(([key, entry]) =>
    FULL_STACK_EXEMPT_HEAD_DESCRIPTIONS.includes(key) ? { title: entry.title } : entry
  );
  return collectLeafStrings({ ...dict, head });
}

describe("AC-003-03 dictionaries use the README spelling", () => {
  it.each([
    ["en", enDictionary],
    ["es", esDictionary]
  ])("AC-003-03 no %s string has 'U.S.' and every full stack is 'Full Stack'", (_lang, dict) => {
    const leaves = collectLeafStrings(dict);
    expect(leaves.filter((leaf) => leaf.includes("U.S."))).toEqual([]);
    const matches = collectFullStackLeaves(dict).flatMap(
      (leaf) => leaf.match(/full[\s-]?stack/gi) ?? []
    );
    expect(matches.length).toBeGreaterThan(0);
    expect(matches.filter((match) => match !== "Full Stack")).toEqual([]);
  });
});

describe("AC-004-07 spec 004 not-found copy NF-01 … NF-04 is pinned to the approved literals", () => {
  it("AC-004-07 en notFound group matches spec §7 exactly", () => {
    expect(enDictionary.notFound).toEqual({
      heading: "Page not found",
      message: "The page you’re looking for doesn’t exist or has moved.",
      homeLink: "Back to home"
    });
  });

  it("AC-004-07 es notFound group matches spec §7 exactly", () => {
    expect(esDictionary.notFound).toEqual({
      heading: "Página no encontrada",
      message: "La página que buscas no existe o se ha movido.",
      homeLink: "Volver al inicio"
    });
  });

  it("AC-004-07 NF-01 title lives at head.notFound.title in en and es (spec 005 D-4)", () => {
    expect(enDictionary.head.notFound.title).toBe("Page not found | Hernán David Cardona");
    expect(esDictionary.head.notFound.title).toBe("Página no encontrada | Hernán David Cardona");
  });
});

describe("AC-004-24 spec 004 accessibility copy K-01 … K-11 is pinned to the approved literals", () => {
  it("AC-004-24 en keys K-01 … K-11 match spec §7 exactly", () => {
    const { common, navbar, portfolio, contactActions, hero } = enDictionary;
    expect(common).toEqual({ close: "Close", loading: "Loading..." });
    expect(portfolio.userLabel).toBe("User");
    expect(portfolio.copyLabel).toBe("Copy {label}");
    expect(contactActions.emailCopied).toBe("Copied!");
    expect(portfolio.copyFailed).toBe("Couldn't copy. Select the text to copy it.");
    expect(navbar).toEqual({
      menu: "Menu",
      switchToLight: "Switch to light mode",
      switchToDark: "Switch to dark mode",
      lightModeTitle: "Light mode",
      darkModeTitle: "Dark mode"
    });
    expect(portfolio.videoDialogName).toBe("{projectTitle} demo video");
    expect(hero.githubProfileLabel).toBe("Visit GitHub profile");
    expect(hero.linkedinProfileLabel).toBe("Visit LinkedIn profile");
  });

  it("AC-004-24 es keys K-01 … K-11 match spec §7 exactly", () => {
    const { common, navbar, portfolio, contactActions, hero } = esDictionary;
    expect(common).toEqual({ close: "Cerrar", loading: "Cargando..." });
    expect(portfolio.userLabel).toBe("Usuario");
    expect(portfolio.copyLabel).toBe("Copiar {label}");
    expect(contactActions.emailCopied).toBe("¡Copiado!");
    expect(portfolio.copyFailed).toBe("No se pudo copiar. Selecciona el texto para copiarlo.");
    expect(navbar).toEqual({
      menu: "Menú",
      switchToLight: "Cambiar a modo claro",
      switchToDark: "Cambiar a modo oscuro",
      lightModeTitle: "Modo claro",
      darkModeTitle: "Modo oscuro"
    });
    expect(portfolio.videoDialogName).toBe("Video demo de {projectTitle}");
    expect(hero.githubProfileLabel).toBe("Visitar perfil de GitHub");
    expect(hero.linkedinProfileLabel).toBe("Visitar perfil de LinkedIn");
  });
});
