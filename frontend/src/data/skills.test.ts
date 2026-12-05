import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { enDictionary } from "@/i18n/en";
import { skills } from "./skills";

/** Absolute path of `frontend/public`, where the icon URLs are served from. */
const publicDir = resolve(__dirname, "../../public");

/** URL folder of the tech icons. */
const ICONS = "/assets/icons/tech";

/**
 * Builds the expected light / dark icon pair for one skill (spec 003 §6 "Icon" column).
 *
 * @param file - Base file name without extension.
 * @param hasDark - Whether a `-dark.svg` variant exists (false for Spring Boot, JavaScript).
 * @returns The expected `iconPath` and `iconPathDark`.
 */
function icon(file: string, hasDark = true): { iconPath: string; iconPathDark?: string } {
  const iconPath = `${ICONS}/${file}.svg`;
  return hasDark ? { iconPath, iconPathDark: `${ICONS}/${file}-dark.svg` } : { iconPath };
}

/** Spec 003 §6: id → icon pair, written out literally so a wrong icon fails (CL-02). */
const EXPECTED_ICONS: Record<string, { iconPath: string; iconPathDark?: string }> = {
  typescript: icon("typescript"),
  react: icon("react"),
  nextjs: icon("nextjs"),
  node: icon("nodejs"),
  nestjs: icon("nestjs"),
  postgresql: icon("postgresql"),
  java: icon("java"),
  springboot: icon("spring-boot", false),
  aws: icon("generic-tech"),
  javascript: icon("javascript", false),
  tailwind: icon("tailwindcss"),
  vite: icon("vite"),
  fastify: icon("fastify"),
  express: icon("express"),
  socketio: icon("socketio"),
  mysql: icon("mysql"),
  prisma: icon("prisma"),
  sequelize: icon("sequelize"),
  springdatajpa: icon("spring"),
  flyway: icon("flyway"),
  docker: icon("docker"),
  githubactions: icon("githubactions"),
  vercel: icon("vercel"),
  railway: icon("railway"),
  digitalocean: icon("digitalocean"),
  nginx: icon("nginx"),
  vitest: icon("vitest"),
  playwright: icon("playwright"),
  jest: icon("jest"),
  junit5: icon("junit5"),
  git: icon("git"),
  postman: icon("postman"),
  stripe: icon("stripe"),
  mapbox: icon("mapbox"),
  upstash: icon("upstash"),
  llmtoolcalling: icon("generic-tech")
};

/** The 4 Simple Icons 16.37.0 glyphs added by spec 003 (T-03), light and dark each. */
const NEW_ICON_SLUGS = ["vercel", "railway", "jest", "postman"] as const;

/**
 * Reads the opening `<svg …>` tag of a public icon file.
 *
 * @param fileName - File name inside `frontend/public/assets/icons/tech`.
 * @returns The file text and its opening `<svg>` tag.
 */
function readSvg(fileName: string): { text: string; svgTag: string } {
  const text = readFileSync(`${publicDir}${ICONS}/${fileName}`, "utf8");
  return { text, svgTag: /<svg[^>]*>/.exec(text)?.[0] ?? "" };
}

describe("AC-003-04 skills data and icon files", () => {
  it("AC-003-04 ids are unique and labels are unique", () => {
    expect(new Set(skills.map((skill) => skill.id)).size).toBe(skills.length);
    expect(new Set(skills.map((skill) => skill.label)).size).toBe(skills.length);
  });

  it("AC-003-04 every iconPath and iconPathDark exists under frontend/public", () => {
    const paths = skills.flatMap((skill) => [skill.iconPath, skill.iconPathDark ?? []].flat());
    const missing = paths.filter((path) => !existsSync(`${publicDir}${path}`));
    expect(missing).toEqual([]);
  });

  it("AC-003-04 each id has exactly the icon pair of the spec §6 table", () => {
    const actual = Object.fromEntries(
      skills.map(({ id, iconPath, iconPathDark }) => [
        id,
        iconPathDark === undefined ? { iconPath } : { iconPath, iconPathDark }
      ])
    );
    expect(actual).toEqual(EXPECTED_ICONS);
  });

  it("AC-003-04 only the JavaScript chip uses javascript.svg", () => {
    const users = skills.filter((skill) =>
      [skill.iconPath, skill.iconPathDark].some((path) => path?.endsWith("/javascript.svg"))
    );
    expect(users.map((skill) => skill.id)).toEqual(["javascript"]);
  });

  it.each(NEW_ICON_SLUGS)("AC-003-04 new '%s' icon: light has no fill, dark is white", (slug) => {
    const light = readSvg(`${slug}.svg`);
    const dark = readSvg(`${slug}-dark.svg`);
    // A file with no <svg> tag must fail here, not pass the "no fill" check vacuously (QS-02).
    expect(light.svgTag).toMatch(/^<svg\b/);
    expect(dark.svgTag).toMatch(/^<svg\b/);
    expect(light.svgTag).not.toMatch(/\bfill=/);
    expect(dark.svgTag).toMatch(/\bfill="white"/);
    expect(light.text).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(dark.text).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});

/**
 * The 36 tech-stack badges of the GitHub profile README (hervid2/hervid2, commit 20ff39c),
 * grouped by README line, written out by hand so the test does not derive them from
 * `skills.ts` (BR-006, CL-18). "AWS" stands for "AWS (Lambda, API Gateway, S3, CloudWatch)".
 */
const README_TECH_STACK: Record<string, readonly string[]> = {
  "line 78": ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Vite"],
  "line 80": ["Node.js", "NestJS", "Fastify", "Express", "Socket.IO", "Java", "Spring Boot"],
  "line 82": ["PostgreSQL", "MySQL", "Prisma", "Sequelize", "Spring Data JPA", "Flyway"],
  "line 84": ["AWS", "Docker", "GitHub Actions", "Vercel", "Railway", "DigitalOcean", "Nginx"],
  "line 86": ["Vitest", "Playwright", "Jest", "JUnit 5", "Git", "Postman"],
  "line 88": ["Stripe", "Mapbox GL", "Upstash Redis", "LLM tool calling (Groq)"]
};

describe("AC-003-05 skills match the README tech stack", () => {
  const labels = skills.map((skill) => skill.label);

  it("AC-003-05 the skill labels and the 36 README labels are the same set", () => {
    const readme = Object.values(README_TECH_STACK).flat();
    expect(readme).toHaveLength(36);
    expect(new Set(labels)).toEqual(new Set(readme));
    expect(labels).toHaveLength(readme.length);
  });

  it("AC-003-05 every hero stack name and Prisma is a skill label", () => {
    const heroNames = enDictionary.hero.stack.split(" · ").flatMap((part) => part.split("/"));
    expect(heroNames).toHaveLength(9);
    [...heroNames, "Prisma"].forEach((name) => expect(labels).toContain(name));
  });
});

/**
 * README lines 78–88 as written in the README (spec 003 §3 quote), one group per line. A second,
 * prose transcription that pins the in-line order of `README_TECH_STACK` (spec 003 C-02).
 */
const README_TECH_STACK_PROSE = [
  "Frontend: React, Next.js, TypeScript, JavaScript, Tailwind CSS, Vite",
  "Backend: Node.js, NestJS, Fastify, Express, Socket.IO, Java, Spring Boot",
  "Databases & ORMs: PostgreSQL, MySQL, Prisma, Sequelize, Spring Data JPA, Flyway",
  "Cloud & DevOps: AWS, Docker, GitHub Actions, Vercel, Railway, DigitalOcean, Nginx",
  "Testing & tools: Vitest, Playwright, Jest, JUnit 5, Git, Postman",
  "Integrations & AI: Stripe, Mapbox GL, Upstash Redis, LLM tool calling (Groq)"
];

describe("AC-004-26 README tech stack fixture order", () => {
  it("AC-004-26 each README_TECH_STACK line lists its badges in README order", () => {
    const groups = README_TECH_STACK_PROSE.map((line) =>
      line.slice(line.indexOf(": ") + 2).split(", ")
    );
    expect(Object.values(README_TECH_STACK)).toEqual(groups);
  });
});

/** Spec 003 §6 display order: hero stack in hero order (#1–#9), then README order. */
const EXPECTED_ORDER = [
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "NestJS",
  "PostgreSQL",
  "Java",
  "Spring Boot",
  "AWS",
  "JavaScript",
  "Tailwind CSS",
  "Vite",
  "Fastify",
  "Express",
  "Socket.IO",
  "MySQL",
  "Prisma",
  "Sequelize",
  "Spring Data JPA",
  "Flyway",
  "Docker",
  "GitHub Actions",
  "Vercel",
  "Railway",
  "DigitalOcean",
  "Nginx",
  "Vitest",
  "Playwright",
  "Jest",
  "JUnit 5",
  "Git",
  "Postman",
  "Stripe",
  "Mapbox GL",
  "Upstash Redis",
  "LLM tool calling (Groq)"
];

describe("AC-003-06 skills display order", () => {
  it("AC-003-06 labels follow the spec §6 table order exactly", () => {
    expect(skills.map((skill) => skill.label)).toEqual(EXPECTED_ORDER);
  });
});
