# Spec 003 — About and Skills alignment
Status: Implemented (G-Merge 2026-12-05, PR #13, 25b6536) · Version: 1.3 · Branch: feat/003-about-skills-alignment ·
FR: FR-018 (FR-009 kept) · BR: BR-006, BR-001 · NFR: NFR-002, NFR-003, NFR-004, NFR-006,
NFR-007, NFR-008, NFR-012 · Backlog: PO-8 · Screens: UI-03, UI-04 · Depends on: 000, 002

## 1. Objective
A recruiter who scrolls past the hero reads About and Contact to answer "where is he, can we
hire him remotely, and does he know our stack?". Today both sections contradict the GitHub
profile README (BR-006): they offer him only to "the U.S. & Canada" (the README says US, Canada
and LATAM), say "Colombia" with no city or time zone, and spell the role "Full-Stack" while the
hero (spec 002) says "Full Stack". The skills grid also misses three technologies FR-018 names
(NestJS, Prisma, AWS). This spec aligns the About and Contact copy with the profile README
(FR-018), makes the skills grid mirror the README "Tech stack" section in full (OQ-003-04 (c)),
and closes the deferred items of spec 002 §8.3 D-1 and CL-15.

## 2. Scope
**Includes**
- **Market wording (FR-018; spec 002 D-1):** every statement of the target market in About and
  Contact says "the US, Canada and LATAM" (EN) / "Estados Unidos, Canadá y LATAM" (ES)
  (OQ-003-02 (a)). No "U.S." and no "U.S. & Canada" / "Estados Unidos y Canadá" without LATAM
  remains in the dictionaries.
- **Location (FR-018, ASM-006):** About and Contact both state "Girón, Colombia (UTC-5)"
  (OQ-003-02 (a)). Today Contact states no location at all.
- **"Full Stack" spelling (spec 002 CL-15):** `about.bioParagraphOne` and `contact.title` use the
  README form "Full Stack" (EN) / "Full Stack" inside Spanish text (ES), matching hero K-01.
- **About bio (PO-8):** the three bio paragraphs are rewritten from the README "About" section
  (OQ-003-01 option B, K-01 … K-03 in §7).
- **Contact header:** `contact.title` and `contact.subtitle` as approved (§7, K-04, K-05;
  OQ-003-03).
- **Skills grid (FR-018, FR-009; OQ-003-04 (c), OQ-003-05 (a), OQ-003-06):** the grid lists the
  README "Tech stack" badges in full: 36 chips (including "LLM tool calling (Groq)",
  OQ-003-09 (a)), one flat grid, the nine hero-stack technologies first in hero order, then
  the rest in README order (§6, §7). AWS is labelled "AWS" with the `generic-tech` icon.
  Below `sm` the chips are compact (CL-03, §7); from `sm` up they keep today's size.
- **New icon files (4):** Vercel, Railway, Jest and Postman have no asset in the repository;
  each gets a light and a dark SVG from Simple Icons 16.37.0 (CC0-1.0), copied as files with
  the spec 001 convention (ASM-001-16), no npm dependency (§8.1).
- **Portrait alt text (constitution Title III; OQ-003-07 (a)):** the hardcoded English `alt` in
  `AboutBio.tsx` becomes a bilingual dictionary string (K-06).
- **Docs (plan tasks, not edited during Specify):**
  - `docs/traceability.md`: FR-018 row, and FR-009 row → AC-003-07 (its first test), at
    G-Merge (CL-13).
  - `docs/ux/ui-brief.md`: UI-04 FR column adds FR-018; §7 "Time zone shown: UTC-5 (About,
    Contact)" (CL-13).
  - `docs/roadmap.md`: DEBT-027 adds "skill chips (light hover 3.14:1)" (CL-09); DEBT-010
    count updated with the value AC-003-10 records (CL-08); a new debt for icon-style
    consistency (3 color logos among monochrome glyphs, CL-10, CL-17), targeted at spec 004 or
    later.
  - `docs/glossary.md`: only if a new term appears.

**Does not include**
- The hero (spec 002 K-01 … K-12): unchanged. It already matches the README.
- `<title>`, meta description and Open Graph tags (`App.tsx` lines 24 and 35, `index.html`
  lines 8 and 12, which say "Full-stack"): spec 005 (FR-020; spec 002 D-2). See §8.3 D-1.
- The skill chip icon `alt` redundancy ("Next.js icon Next.js"): DEBT-023, spec 004. The new
  chips follow the current pattern. See §8.3 D-2.
- The light-theme hover contrast of chips and buttons: DEBT-027, spec 004 (see §8.3 D-9).
- `<html lang>` sync: DEBT-016, spec 004.
- The contact form, its labels and messages, the "Other ways to connect" card, the API (`api/`)
  and Turnstile: unchanged. No API deploy is needed.
- Project cards (`data/projects.ts`) and their stacks: unchanged (spec 001).
- The profile photo file itself, the section layout and the motion presets: unchanged (only
  the chip step constant and the chip size below `sm` change, CL-07, CL-03).
- Replacing the three existing color logos (JavaScript, Spring Boot, MySQL) or the Spring Data
  JPA icon: logged as debt (CL-10, CL-17).
- A skill-level indicator (years, stars, bars): not requested; Title I.3 favors evidence.
- Category subheadings in the grid (OQ-003-05 option (b), not chosen).
- The README "Also familiar with" concepts (JWT + RBAC, multi-tenancy, SOLID, clean/layered
  architecture): not technology badges; excluded (OQ-003-10 (a), 2026-11-29; §8.3 D-13).
- e2e automation and the full axe run: spec 004. Browser checks here are manual (ASM-003-06;
  one-off NFR-007 exception approved, OQ-003-08).

## 3. Actors and permissions
| Actor | Role in this spec | Permissions |
|---|---|---|
| Recruiter / hiring manager (visitor) | Reads About (bio, location, market, skills) and the Contact header | Read-only, public site |
| Hernán (owner) | Answered OQ-003-01 … OQ-003-10 and CL-03, CL-04, CL-05, CL-06, CL-16 (2026-11-29); approves the EN and ES copy at G-Spec; keeps the profile README as the source of truth | Full |
| GitHub profile README (external) | Source of truth for location, market, role spelling and stack (BR-006) | N/A |

No new roles or API permissions (`docs/requirements/roles-permissions.md` unchanged).

## 4. Flows
### 4.1 Main flow
**A. Visitor reads About (UI-03)**
1. The visitor scrolls (or uses the navbar "About Me") to section `about`.
2. The section shows, top to bottom: the title (`about.title`, unchanged), the portrait (alt
   text K-06), the three bio paragraphs (K-01 … K-03), the skills title (`about.skillsTitle`,
   unchanged) and the skills grid.
3. The bio states the role as "Full Stack", the location Girón, Colombia with UTC-5, and the
   market US, Canada and LATAM (K-01 … K-03).
4. The skills grid shows one chip per `Skill` entry (FR-009): icon plus label, in the order of
   §6 (OQ-003-05 (a)). It holds exactly the README tech-stack badges (§5), so it includes every
   hero-stack technology and Prisma (FR-018).

**B. Visitor reads the Contact header (UI-04)**
1. The visitor reaches section `contact` (navbar, hero "Get in Touch" or scroll).
2. The header shows the title K-04 (role "Full Stack", market US, Canada and LATAM) and the
   subtitle K-05 (location Girón, Colombia, UTC-5).
3. The rest of the section (the "Other ways to connect" card and the form) is unchanged.

### 4.2 Alternative flows
- **A2. Language switch while on the page (BR-001):** EN ↔ ES; K-01 … K-06 change without a
  reload. Skill labels do not change (proper names, ASM-003-07).
- **A3. Stored ES preference on first load (BR-001):** About and Contact render in ES from the
  first render.
- **A4. Theme switch (FR-003):** each chip renders two images (`ThemeIcon`: `.theme-icon-dark`
  with `iconPathDark ?? iconPath`, `.theme-icon-light` with `iconPath`) and CSS on
  `html.theme-light` shows one, so the dark variant is shown when it exists (FR-009); the new
  chips have both variants (§6).
- **A5. Reduced motion (NFR-004):** the new chips use the existing stagger and hover presets
  (`MotionConfig reducedMotion="user"` already turns off the hover lift); no new animation.
  DEBT-010 (entry offset under reduced motion) has the same cause, but its element count grows
  by the 20 new chips (about 32 → 52); AC-003-10 records the count (CL-08).
- **A6. Narrow viewport (360 px):** the 36 compact chips wrap into about 15 centered rows,
  about 550–650 px of grid height, ≤ 700 px (§7, CL-03); the longer Contact title wraps; no
  horizontal scroll (AC-003-10).

### 4.3 Error flows
- **E1. Skill icon file missing** (wrong path in `data/skills.ts`): the browser shows a broken
  image. Prevented by a unit test that every `iconPath` / `iconPathDark` exists under
  `frontend/public` (AC-003-04), as spec 001 does for `techIcons`.
- **E2. README changes after this spec** (market, location or stack): the site drifts. BR-006
  says the README wins; the owner updates it and a new spec (or `/bug`) re-aligns. The unit
  tests pin the approved copy, so a drift is a deliberate change, not a silent one.
- **E3. Loading / empty / error states:** N/A — all content is static and bundled.

## 5. Applicable business rules
- **BR-006 — Source of truth for positioning.** Profile README `hervid2/hervid2`, fetched
  2026-11-29 with `gh api repos/hervid2/hervid2/readme`; last profile commit `20ff39c`
  (2026-11-20), the same commit spec 002 used.
  - **Location, market, time zone, README line 9:** "Girón, Santander, Colombia · Remote (US,
    Canada, LATAM) · UTC-5 · Spanish (native) / English (professional)".
  - **Market, README line 107:** "Open to remote Full Stack roles in the US, Canada and Latin
    America."
  - **Role and hero stack, README line 5:** "Full Stack Developer · TypeScript · React/Next.js ·
    Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS".
  - **About, README lines 19 and 21:** "I build web applications end to end, and I care about
    what comes after the code: tests, CI/CD, deployment and monitoring. A restaurant in
    Bucaramanga runs its daily operations on the point-of-sale system I built, and I take my
    personal projects to production with the same standards." · "For more than five years I've
    worked in English every day with US clients and teams, in customer service and freight
    logistics. AI-assisted tools are part of my daily workflow, with one rule: I need to
    understand, explain and defend every line of code that reaches `main`."
  - **Tech stack, README lines 78–88** (the allow-list for skills): Frontend: React, Next.js,
    TypeScript, JavaScript, Tailwind CSS, Vite · Backend: Node.js, NestJS, Fastify, Express,
    Socket.IO, Java, Spring Boot · Databases & ORMs: PostgreSQL, MySQL, Prisma, Sequelize,
    Spring Data JPA, Flyway · Cloud & DevOps: AWS (Lambda, API Gateway, S3, CloudWatch),
    Docker, GitHub Actions, Vercel, Railway, DigitalOcean, Nginx · Testing & tools: Vitest,
    Playwright, Jest, JUnit 5, Git, Postman · Integrations & AI: Stripe, Mapbox GL, Upstash
    Redis, LLM tool calling (Groq).
  - 36 badges in total (6 + 7 + 6 + 7 + 6 + 4). The "Also familiar with" line (README line 90)
    lists concepts, not badges (§8.3 D-13).
  - Examples: About says "U.S. and Canada" → violation (no LATAM) · Contact title says
    "Full-Stack" → violation of the hero/README spelling (CL-15) · a skill "Kubernetes" (not in
    the README) → violation · the grid lacks NestJS (in the hero stack) → violation of FR-018 ·
    the grid lacks Jest (a README badge) → violation of the approved scope (OQ-003-04 (c)).
  - The README is EN only, so the ES copy is Hernán's approved translation (ASM-003-09).
- **FR-018 set rule (§8.3 D-10):** required skills ⊇ the hero-stack technologies {TypeScript,
  React, Next.js, Node.js, NestJS, PostgreSQL, Java, Spring Boot, AWS} ∪ {Prisma}. Today's grid
  lacks NestJS, Prisma and AWS.
- **Approved scope rule (OQ-003-04 (c), 2026-11-29):** skill labels = the README tech-stack
  badges of the list above, exactly (set equality), with "AWS" standing for the badge "AWS
  (Lambda, API Gateway, S3, CloudWatch)" (OQ-003-06) and "LLM tool calling (Groq)" kept
  (OQ-003-09 (a), 2026-11-29). This rule implies the FR-018 rule.
- **Order rule (OQ-003-05 (a), 2026-11-29):** the nine hero-stack technologies first, in hero
  order (README line 5), then every other badge in README order (lines 78–88). Prisma is not in
  the hero stack, so it sits in the README "Databases & ORMs" position.
- **BR-001 — Initial language and persistence:** decides the language of the first render
  (§4.2 A3).

## 6. Data
**Affected entities:** none persisted. Typed static content only.

**`Skill` entries (`frontend/src/data/skills.ts`; type `frontend/src/types/skill.ts` unchanged:
`id`, `label`, `iconPath`, `iconPathDark?`)**
The full grid, in display order (OQ-003-04 (c), OQ-003-05 (a)). Icon files live in
`frontend/public/assets/icons/tech/`; "existing" means the file is in the repository on
`be51101`; "Simple Icons" means the slug returned `200` on
`https://cdn.jsdelivr.net/npm/simple-icons@16.37.0/icons/<slug>.svg` (checked 2026-11-29). The
`id` values are proposals; the plan confirms them (today's 16 ids are kept).

| # | `label` | `id` | Status today | Icon (light / dark) | Icon source | README |
|---|---|---|---|---|---|---|
| 1 | TypeScript | `typescript` | Keep | `typescript.svg` / `-dark` | Existing | l.5, l.78 |
| 2 | React | `react` | Keep | `react.svg` / `-dark` | Existing | l.5, l.78 |
| 3 | Next.js | `nextjs` | Keep | `nextjs.svg` / `-dark` | Existing | l.5, l.78 |
| 4 | Node.js | `node` | Keep | `nodejs.svg` / `-dark` | Existing | l.5, l.80 |
| 5 | NestJS | `nestjs` | **Add** | `nestjs.svg` / `-dark` | Existing (spec 001) | l.5, l.80 |
| 6 | PostgreSQL | `postgresql` | Keep | `postgresql.svg` / `-dark` | Existing | l.5, l.82 |
| 7 | Java | `java` | Keep | `java.svg` / `-dark` | Existing | l.5, l.80 |
| 8 | Spring Boot | `springboot` | Keep | `spring-boot.svg` / — (no dark file) | Existing | l.5, l.80 |
| 9 | AWS | `aws` | **Add** | `generic-tech.svg` / `-dark` | `generic-tech` fallback (no Simple Icons glyph; OQ-003-06) | l.5, l.84 |
| 10 | JavaScript | `javascript` | Keep | `javascript.svg` / — (no dark file) | Existing | l.78 |
| 11 | Tailwind CSS | `tailwind` | Keep | `tailwindcss.svg` / `-dark` | Existing | l.78 |
| 12 | Vite | `vite` | **Add** | `vite.svg` / `-dark` | Existing (spec 001) | l.78 |
| 13 | Fastify | `fastify` | Keep | `fastify.svg` / `-dark` | Existing | l.80 |
| 14 | Express | `express` | Keep | `express.svg` / `-dark` | Existing | l.80 |
| 15 | Socket.IO | `socketio` | **Add** | `socketio.svg` / `-dark` | Existing (spec 001) | l.80 |
| 16 | MySQL | `mysql` | Keep | `mysql.svg` / `-dark` | Existing | l.82 |
| 17 | Prisma | `prisma` | **Add** | `prisma.svg` / `-dark` | Existing (spec 001) | l.82 |
| 18 | Sequelize | `sequelize` | **Add** | `sequelize.svg` / `-dark` | Existing (spec 001) | l.82 |
| 19 | Spring Data JPA | `springdatajpa` | **Add** | `spring.svg` / `-dark` | Existing (spec 001 map; README badge shows the Hibernate logo, ASM-003-13) | l.82 |
| 20 | Flyway | `flyway` | **Add** | `flyway.svg` / `-dark` | Existing (spec 001) | l.82 |
| 21 | Docker | `docker` | Keep | `docker.svg` / `-dark` | Existing | l.84 |
| 22 | GitHub Actions | `githubactions` | Keep | `githubactions.svg` / `-dark` | Existing | l.84 |
| 23 | Vercel | `vercel` | **Add** | `vercel.svg` / `-dark` | **New asset** — Simple Icons `vercel` | l.84 |
| 24 | Railway | `railway` | **Add** | `railway.svg` / `-dark` | **New asset** — Simple Icons `railway` | l.84 |
| 25 | DigitalOcean | `digitalocean` | **Add** | `digitalocean.svg` / `-dark` | Existing (spec 001) | l.84 |
| 26 | Nginx | `nginx` | **Add** | `nginx.svg` / `-dark` | Existing (spec 001) | l.84 |
| 27 | Vitest | `vitest` | **Add** | `vitest.svg` / `-dark` | Existing | l.86 |
| 28 | Playwright | `playwright` | **Add** | `playwright.svg` / `-dark` | Existing | l.86 |
| 29 | Jest | `jest` | **Add** | `jest.svg` / `-dark` | **New asset** — Simple Icons `jest` | l.86 |
| 30 | JUnit 5 | `junit5` | **Add** | `junit5.svg` / `-dark` | Existing (spec 001) | l.86 |
| 31 | Git | `git` | Keep | `git.svg` / `-dark` | Existing | l.86 |
| 32 | Postman | `postman` | **Add** | `postman.svg` / `-dark` | **New asset** — Simple Icons `postman` | l.86 |
| 33 | Stripe | `stripe` | Keep | `stripe.svg` / `-dark` | Existing | l.88 |
| 34 | Mapbox GL | `mapbox` | **Add** | `mapbox.svg` / `-dark` | Existing (spec 001) | l.88 |
| 35 | Upstash Redis | `upstash` | **Add** | `upstash.svg` / `-dark` | Existing (spec 001) | l.88 |
| 36 | LLM tool calling (Groq) | `llmtoolcalling` | **Add** (OQ-003-09 (a)) | `generic-tech.svg` / `-dark` | `generic-tech` fallback (`groq` 404; not a product, §8.3 D-14) | l.88 |

**Summary:** 36 chips = 16 kept + 20 added. Icons: 30 existing files (2 of them light-only:
Spring Boot, JavaScript, as today), 2 `generic-tech` fallbacks (AWS, LLM tool calling), **4 new
assets** (Vercel, Railway, Jest, Postman: 8 SVG files). No duplicate label; no item conflicts
with a kept one. Near-duplicates recorded, not merged: Spring Boot and Spring Data JPA both show
a Spring leaf (§8.3 D-12); Java/Spring Boot and Node.js/NestJS are separate badges in the
README. Validation: ids and labels unique; every path exists under `frontend/public`; the new
SVGs follow ASM-001-16 (AC-003-04).

**Dictionary changes** (`frontend/src/types/i18n.ts`, `i18n/en.ts`, `i18n/es.ts`; parity by
`AppDictionary` and `dictionaries.test.ts`, NFR-006):
- New values: `about.bioParagraphOne`, `about.bioParagraphTwo`, `about.bioParagraphThree`,
  `contact.title`, `contact.subtitle` (K-01 … K-05).
- New key `about.portraitAlt` (K-06; OQ-003-07 (a)). The plan confirms the name.
- Unchanged: `about.title`, `about.skillsTitle`, every `hero.*`, `contactActions.*` and the rest
  of `contact.*`.

**Current-value inventory (everything that must change; file:line on `be51101`)**
| # | File:line | Key / item | Current value | Proposed value | Reason |
|---|---|---|---|---|---|
| I-01 | `frontend/src/i18n/en.ts:47-48` | `about.bioParagraphOne` | "I’m Hernán David Cardona, a Full-Stack Developer focused on building scalable and maintainable web applications." | K-01 EN (§7) | "Full-Stack" → "Full Stack" (CL-15); adjectives → evidence (Title I.3, OQ-003-01) |
| I-02 | `frontend/src/i18n/es.ts:49-50` | `about.bioParagraphOne` | "Soy Hernán David Cardona, desarrollador Full-Stack enfocado en la construcción de aplicaciones web escalables y mantenibles." | K-01 ES | Same |
| I-03 | `frontend/src/i18n/en.ts:49-50` | `about.bioParagraphTwo` | "I specialize in React and Node.js, designing clean user experiences and robust backend architectures with security and performance in mind." | K-02 EN | Narrower than the README stack; adjectives (OQ-003-01 B) |
| I-04 | `frontend/src/i18n/es.ts:51-52` | `about.bioParagraphTwo` | "Me especializo en React y Node.js, diseñando experiencias de usuario limpias y arquitecturas backend robustas, con la seguridad y el rendimiento como prioridades." | K-02 ES | Same |
| I-05 | `frontend/src/i18n/en.ts:51-52` | `about.bioParagraphThree` | "Based in Colombia and open to remote opportunities across the U.S. and Canada, I thrive in collaborative environments where communication, ownership, and continuous improvement drive impactful products." | K-03 EN | No city / UTC-5; market lacks LATAM (D-1 of 002) |
| I-06 | `frontend/src/i18n/es.ts:53-54` | `about.bioParagraphThree` | "Radicado en Colombia y abierto a oportunidades remotas en Estados Unidos y Canadá, me desenvuelvo mejor en entornos colaborativos donde la comunicación, la responsabilidad y la mejora continua impulsan productos de alto impacto." | K-03 ES | Same |
| I-07 | `frontend/src/i18n/en.ts:56` | `contact.title` | "Open to Remote Full-Stack Opportunities in the U.S. & Canada" | K-04 EN | "Full-Stack", "U.S. & Canada" (D-1, CL-15) |
| I-08 | `frontend/src/i18n/es.ts:58` | `contact.title` | "Abierto a oportunidades remotas como Full-Stack Developer en Estados Unidos y Canadá" | K-04 ES | Same; also English role words inside Spanish |
| I-09 | `frontend/src/i18n/en.ts:57-58` | `contact.subtitle` | "Let’s build scalable, high-quality software together. Feel free to reach out, and I’ll respond as soon as possible." | K-05 EN | Contact must state the location (FR-018); adjectives (OQ-003-03) |
| I-10 | `frontend/src/i18n/es.ts:59-60` | `contact.subtitle` | "Construyamos juntos software escalable y de alta calidad. Envíame un mensaje y te responderé pronto." | K-05 ES | Same |
| I-11 | `frontend/src/components/sections/AboutBio.tsx:21` | portrait `alt` | "Portrait of Hernán David Cardona" (hardcoded, EN only) | `dictionary.about.portraitAlt` (K-06) | Constitution Title III; OQ-003-07 (a) |
| I-12 | `frontend/src/types/i18n.ts:44-50` | `about` group type | 5 keys | + `portraitAlt: string` | NFR-006 |
| I-13 | `frontend/src/data/skills.ts` (16 entries, lines 3–94) | skills list | 16 chips in an ad hoc order; no NestJS, Prisma or AWS | The 36 entries of the table above, in that order | FR-018; OQ-003-04 (c), OQ-003-05 (a) |
| I-14 | `frontend/public/assets/icons/tech/` | icon files | No Vercel, Railway, Jest or Postman icon | + `vercel`, `railway`, `jest`, `postman` (`.svg` and `-dark.svg` each, 8 files) | §8.1 |

Not changed here, recorded for traceability: `frontend/src/App.tsx:24,35` and
`frontend/index.html:8,12` ("full-stack" / "Full-stack", "modern web solutions", "scalable and
elegant web solutions") → spec 005 (§8.3 D-1). `frontend/src/data/projects.ts:27-28`
("Bucaramanga, Colombia") is the client's location, not Hernán's, and is correct.

**Migrations:** N/A — no database or API change.
**Sensitivity:** city-level location and time zone are public on the README by the owner's
choice (ASM-006, confirmed 2026-11-26). No street address. No secret.

## 7. Interface
**Screens:** UI-03 (Home — About + Skills), UI-04 (Home — Contact header). Layout, tokens,
semantic classes (`section-title`, `section-subtitle`) and motion presets unchanged; the chip
class changes only below `sm` (CL-03); both themes; mobile-first.

**UI-03**
- Portrait, then the three bio paragraphs, as today. Paragraph lengths may change with the new
  copy; at 360 px and 1280 px the text wraps with no horizontal scroll.
- Skills grid: one flat grid (OQ-003-05 (a)), same chip look, same nested stagger and hover
  lift. New chips look like the existing ones. Order: the §6 table (#1–#9 hero stack in hero
  order, #10–#36 README order).
- **Chip size (CL-03, Hernán 2026-11-29):** below `sm` (< 640 px) the chips are compact:
  `text-xs px-3 py-1.5` and grid `gap-2` (Tailwind scale, no new token; text stays ≥ 12 px).
  From `sm` up, today's `text-sm px-4 py-2` and `gap-3` are unchanged.
- **Layout impact of 36 chips (measured by the reviewer on the built site, Chromium, 36 labels
  injected into today's grid, 2026-11-29; CL-03):**
  - 1280×720: 235 px, 5 rows (today about 2–3 rows).
  - 360×640 with today's chip: 877 px, 18 rows (today 383 px) — rejected.
  - 360×640 compact below `sm`: about 553 px, 15 rows (`text-xs px-3 py-1.5` + `gap-2`).
    Bound: **≤ 700 px** at 360×640, measured in AC-003-10 together with the scrollbar width
    (the headed browser had a 15 px scrollbar; a phone has none, so the real value is lower).
  - Both themes: the 4 new icons have dark variants; Spring Boot and JavaScript stay light-only
    as today, and AC-003-10 checks they are displayed and loaded on the dark chip.
- **Entry stagger (CL-07):** the About section staggers its own children at 0.14 s, so the grid
  starts at about 0.84 s. `SKILL_CHIP_STEP_SECONDS` changes from 0.03 to **0.015**, so the
  36-chip wave lasts 35 × 0.015 ≈ 0.53 s, as the 16-chip wave does today (15 × 0.03 = 0.45 s).
  No new preset (ASM-003-15).

**UI-04**
- Header: title K-04 in `section-title`, subtitle K-05 in `section-subtitle`. The longer title
  wraps at 360 px with no overflow.

**States:** loading / empty / error / success: N/A — static content (§4.3 E3).

**Colors:** tokens only (constitution Title III). The new chips reuse the existing chip class;
no new color. At rest the chip label is `text-secondary` on `surface-muted` (7.6:1 light;
higher in dark). The light-theme hover (`accent-cyan` on `surface-muted`) is **3.14:1**,
computed from the tokens (CL-09): below AA, added to DEBT-027 by a docs task, confirmed in the
browser by AC-003-10, not fixed here (§8.3 D-9).

**Key copy.** Approved by Hernán on 2026-11-29: OQ-003-01 B (K-01 … K-03 rewritten from the
README "About"), OQ-003-02 (a) (EN "the US, Canada and LATAM", ES "Estados Unidos, Canadá y
LATAM", location "Girón, Colombia (UTC-5)"), OQ-003-03 (K-04, K-05), OQ-003-07 (a) (K-06), and
the clarification answers CL-04 (K-03 split: location apart from the five years), CL-05 (K-05
ES "Vivo en …"), CL-06 (K-02 "the main branch" / "la rama principal") and CL-16 (no "about 200
customers a day" figure). These are the exact strings AC-003-01 pins.

| Key | EN | ES | Source |
|---|---|---|---|
| K-01 `about.bioParagraphOne` | I’m Hernán David Cardona, a Full Stack Developer. I build web applications end to end, and I care about what comes after the code: tests, CI/CD, deployment and monitoring. | Soy Hernán David Cardona, desarrollador Full Stack. Construyo aplicaciones web de punta a punta y me importa lo que viene después del código: pruebas, CI/CD, despliegue y monitoreo. | README lines 5, 19 |
| K-02 `about.bioParagraphTwo` | A restaurant in Bucaramanga runs its daily operations on the point-of-sale system I built, and I take my personal projects to production with the same standards. I use AI-assisted tools every day, with one rule: I need to understand, explain and defend every line of code that reaches the main branch. | Un restaurante en Bucaramanga opera a diario con el sistema POS que construí, y llevo mis proyectos personales a producción con los mismos estándares. Uso herramientas de IA todos los días, con una regla: debo entender, explicar y defender cada línea de código que llega a la rama principal. | README lines 19, 21; CL-06 |
| K-03 `about.bioParagraphThree` | I’m based in Girón, Colombia (UTC-5). For more than five years I’ve worked in English every day with US clients and teams, in customer service and freight logistics. I’m open to remote Full Stack roles in the US, Canada and LATAM. | Vivo en Girón, Colombia (UTC-5). Desde hace más de cinco años trabajo a diario en inglés con clientes y equipos de Estados Unidos, en servicio al cliente y logística de carga. Busco roles remotos como desarrollador Full Stack en Estados Unidos, Canadá y LATAM. | README lines 9, 21, 107; CL-04 |
| K-04 `contact.title` | Open to Remote Full Stack Roles in the US, Canada and LATAM | Abierto a roles remotos como desarrollador Full Stack en Estados Unidos, Canadá y LATAM | README line 107 |
| K-05 `contact.subtitle` | Based in Girón, Colombia (UTC-5). Feel free to reach out, and I’ll respond as soon as possible. | Vivo en Girón, Colombia (UTC-5). Envíame un mensaje y te responderé pronto. | README line 9; second sentence kept from today; CL-05 |
| K-06 `about.portraitAlt` | Portrait of Hernán David Cardona | Retrato de Hernán David Cardona | Today's EN alt (I-11) |
| K-07 skill labels | The 36 labels of the §6 table (proper names and one technical term, ASM-003-07) | (same as EN) | README lines 5, 78–88 |

Typography note: the existing copy uses the typographic apostrophe (’); the new copy keeps it.
K-02 says "the main branch" / "la rama principal" instead of the README literal `main`, so a
non-technical reader understands it (CL-06); same fact.

## 8. Integrations and contracts
### 8.1 External systems
- **GitHub profile README (read only, at spec time):** the source of truth (BR-006). The site
  does not fetch it at runtime. No new runtime or dev dependency is expected; any one needs a
  justification in the plan (Art. 10).
- **Simple Icons (CC0-1.0), files only, no npm dependency:** 4 new brand glyphs, `vercel`,
  `railway`, `jest` and `postman`, all `200` on
  `https://cdn.jsdelivr.net/npm/simple-icons@16.37.0/icons/<slug>.svg` (checked 2026-11-29).
  They are copied as SVG files with the spec 001 convention (ASM-001-16: the light file is the
  Simple Icons SVG unchanged, default black fill; the `-dark` file adds `fill="white"` on the
  `<svg>` element; no brand hex colors). The plan lists each file, its source URL and license,
  as spec 001 did (OQ-001-03).
- **Trademarks:** the Simple Icons SVG code is CC0, but the logos stay trademarks of their
  owners. They are used nominatively (to name a technology Hernán uses), with no implied
  endorsement (ASM-003-12). The 4 new icons are monochrome, unmodified Simple Icons glyphs.
  Three existing icons on the grid (JavaScript `#f7df1e`, Spring Boot `#8bc34a`, MySQL
  `#00678C`) are full-color logos; they stay unchanged because the project cards (spec 001)
  use the same files, and the mixed style is logged as a debt (CL-10). Simple Icons
  has no AWS glyph (`amazonaws.svg`, `amazonwebservices.svg`, `aws.svg` → `404`) and no Groq
  glyph (`groq.svg` → `404`), so AWS and LLM tool calling use the repository's `generic-tech`
  icon, as spec 001 did for AWS Lambda, Amazon S3 and LLM tool calling (OQ-003-06,
  ASM-003-05). An official AWS logo is not used (it would need AWS's trademark guidelines and a
  new asset).

### 8.2 Contracts
N/A — no API, event or interface contract changes. `Skill` keeps its shape.

### 8.3 Recorded discrepancies (do not resolve by guessing)
- **D-1 (out of scope):** `App.tsx` `<title>` "Full-stack Developer" (line 35) and meta
  description "full-stack developer focused on modern web solutions" (line 24); `index.html`
  lines 8 and 12 say the same with "scalable and elegant web solutions". Spec 005 (FR-020;
  spec 002 D-2). After 003 they are the only "Full-stack" spellings left on the site.
- **D-2 (out of scope):** skill chips use `alt="<label> icon"` next to the visible label
  (DEBT-023, spec 004). The 20 new chips inherit it, so the redundancy now affects 36 chips.
- **D-3 (resolved):** the portrait `alt` was hardcoded English and no debt listed it. Moved to
  the dictionaries here (OQ-003-07 (a), 2026-11-29).
- **D-4 (plan's choice):** `data/skills.ts` repeats icon paths that `utils/techIcons.ts` also
  maps (two sources for the same icon). With 36 chips the duplication grows; the plan may
  derive chip icons from `resolveTechIconPath` (adding the 4 new keys to the map) or keep
  explicit paths. The spec only requires AC-003-04.
- **D-5 (resolved):** the bio and the Contact subtitle were built on adjectives, against
  constitution Title I.3. Rewritten (OQ-003-01 B, OQ-003-03, 2026-11-29).
- **D-6 (resolved):** FR-018 and the UI brief say "Girón, Colombia (UTC-5)"; README line 9 says
  "Girón, Santander, Colombia". Hernán chose the FR-018 form (OQ-003-02 (a), 2026-11-29).
- **D-7 (resolved):** the README writes the market two ways (line 9 "US, Canada, LATAM", line
  107 "US, Canada and Latin America"). Hernán chose "LATAM" (OQ-003-02 (a), 2026-11-29).
- **D-8 (known limitation):** `<html lang>` stays `en` in ES (DEBT-016, spec 004), so screen
  readers read K-01 … K-06 (ES) with English pronunciation.
- **D-9 (known AA fail, logged):** the light-theme skill chip hover, `accent-cyan` (0 148 177)
  on `surface-muted` (231 241 255), is 3.14:1 computed from the tokens (AA needs 4.5:1 for
  14 px text; CL-09). A docs task adds "skill chips (hover 3.14:1)" to DEBT-027 (fix in spec
  004); AC-003-10 confirms the ratio in the browser. No fix in 003.
- **D-10:** FR-018 lists Prisma among "every technology in the hero stack", but the hero stack
  (spec 002 K-02, README line 5) does not include Prisma. FR-018 is applied literally (hero
  stack ∪ {Prisma}); with OQ-003-04 (c) Prisma is in the grid anyway. No FR change.
- **D-11:** FR-018 says "in About and Contact"; the Contact section has a title and a subtitle
  only, so the location goes into the subtitle (K-05) and the market into the title (K-04).
- **D-12 (near-duplicate, kept):** Spring Boot (`spring-boot.svg`) and Spring Data JPA
  (`spring.svg`) both show a Spring leaf, so two chips look alike. The README badge for Spring
  Data JPA uses the Hibernate logo instead. The spec keeps `spring.svg`, consistent with the
  project cards (spec 001), and does not merge the two chips: they are separate README badges
  (ASM-003-13). The Hibernate glyph (Simple Icons `hibernate`, 200) is revisited with the
  icon-style debt (CL-17).
- **D-13 (not technology chips):** README line 90, "Also familiar with: JWT + RBAC,
  multi-tenancy, SOLID and clean/layered architecture", lists concepts, not badges. Excluded
  from the grid (OQ-003-10 (a), Hernán, 2026-11-29).
- **D-14 (capability, not a product):** "LLM tool calling (Groq)" is a README badge, but it
  names a technique plus a provider, not a tool like the other 35. Kept (OQ-003-09 (a),
  Hernán, 2026-11-29; it is a badge, the AI work is a README highlight, and the Slicing Edge card already uses the same
  label and generic icon).
- **D-15 (layout, resolved by CL-03):** with today's chip the full stack made the grid 877 px
  tall at 360 px (2.3× today's 383 px). Compact chips below `sm` bring it to about 550–650 px
  (bound ≤ 700 px), measured by AC-003-10.

## 9. Applicable non-functional requirements
| NFR | How it applies here | Verified by |
|---|---|---|
| NFR-001 | Not judged: About and Contact are below the fold; the 36 chip icons are small SVGs loaded with `loading="lazy"` (`ThemeIcon`); the LCP element is the hero h1 (spec 002 D-10, DEBT-028) | — (ASM-003-11) |
| NFR-002 | No new runtime dependency; icons are static files in `public/`, not in the bundle; `AboutSection` is a lazy chunk, so `skills.ts` is not in the initial bundle (98.04 kB gzip on `2d13178`, reviewer); initial JS gzip grows < 10 % vs the spec 000 baseline (the plan records the current size before G-Plan) | AC-003-11 |
| NFR-003 | Portrait alt in both languages (K-06); AA contrast of the chips at rest in both themes; light hover 3.14:1 is a known fail logged in DEBT-027 (D-9); light-only icons displayed in dark; axe attempted on About and Contact | AC-003-08, AC-003-10 |
| NFR-004 | No new animation: no new preset; only `SKILL_CHIP_STEP_SECONDS` changes (0.03 → 0.015, CL-07); the hover lift is already off under reduced motion (`MotionConfig reducedMotion="user"`) | Review (CL-15) + AC-003-10 (content present under reduced motion; DEBT-010 count recorded) |
| NFR-006 | New or changed keys exist in EN and ES; parity by `AppDictionary` and `dictionaries.test.ts` | `npm run typecheck`, AC-003-01 |
| NFR-007 | Every AC has ≥ 1 automated test, except the browser check AC-003-10. **One-off recorded-verification exception approved by Hernán on 2026-11-29 (OQ-003-08)**, as in spec 002 | CI, AC-003-11 |
| NFR-008 | JSDoc, ≤ 100 chars/line, ≤ 40 lines/function | ESLint + review (AC-003-11) |
| NFR-012 | Chromium at 360 px and 1280 px; WebKit, Firefox and real Safari not run (text and chip wrapping only; ASM-003-06) | AC-003-10 |
| NFR-013 | No new external URL (icons are local files) | Review |

## 10. Acceptance criteria
Verification types: **U** unit (Vitest), **C** component (Testing Library), **M** manual
evidence in `validation.md` (Playwright MCP on `npm run build` + `npm run preview`, not `dev`).
Component tests assert presence, text and DOM order, not `toBeVisible()` (jsdom: `opacity: 0`
entry and a stub `IntersectionObserver`, as spec 002 CL-07). jsdom does not load
`styles/index.css`, so component tests cannot observe which theme image is displayed; that is
checked in the browser (AC-003-10, CL-01).

**FR-018 — copy**
- **AC-003-01** (U) — Given the EN and ES dictionaries, when `about.bioParagraphOne`,
  `about.bioParagraphTwo`, `about.bioParagraphThree`, `contact.title`, `contact.subtitle` and
  `about.portraitAlt` are read, then each equals the K-01 … K-06 string of §7 exactly in that
  language.
- **AC-003-02** (U) — Given the `about` and the `contact` groups of each dictionary, when the
  strings of each group are joined, then each joined text contains "Girón, Colombia (UTC-5)"
  and the market phrase "the US, Canada and LATAM" (EN) / "Estados Unidos, Canadá y LATAM"
  (ES).
- **AC-003-03** (U) — Given every string in both dictionaries, when each is checked, then no
  string contains "U.S.", and every match of `/full[\s-]?stack/gi` equals "Full Stack" exactly
  (README form; spec 002 CL-15; CL-11).
  *Amendment 2026-12-08 (spec 006 T-06a, approved by Hernán 2026-12-07; recorded at spec 006
  validation cycle 1):* the "Full Stack" check exempts exactly the two case study head
  descriptions `head.caseStudyFlyworkflow.description` and `head.caseStudySlicingEdge.description`
  (spec 006 H-CS-03 / H-CS-04), which mirror the approved summaries with lowercase "full stack"
  (spec 006 CL-26). The rule governs the role title (BR-006); the "U.S." check has no exemption.
  See spec 006 §5.

**FR-018 / FR-009 — skills**
- **AC-003-04** (U) — Given `skills` in `data/skills.ts`, when it is read, then:
  - ids are unique and labels are unique;
  - every `iconPath` and `iconPathDark` points to a file that exists under `frontend/public`;
  - for each id, `iconPath` and `iconPathDark` equal the §6 "Icon" column exactly (AWS and LLM
    tool calling → `generic-tech.svg` / `generic-tech-dark.svg`; Spring Boot and JavaScript →
    no `iconPathDark`), and no chip other than JavaScript uses `javascript.svg` (CL-02; holds
    whichever D-4 option the plan picks);
  - given the 8 new SVG files (Vercel, Railway, Jest, Postman, light and dark), each light file
    has no `fill` attribute on its `<svg>`, each dark file has `fill="white"` on its `<svg>`,
    and none contains a hex color (ASM-001-16).
- **AC-003-05** (U) — Given the skill labels, when they are compared with the 36 README
  tech-stack labels hardcoded in the test (grouped as on the README, with commit `20ff39c` in a
  comment, not derived from `skills.ts`; "AWS" standing for "AWS (Lambda, API Gateway, S3,
  CloudWatch)"), then the two sets are equal (BR-006, OQ-003-04 (c), CL-18); and given
  `hero.stack` from the EN dictionary split on " · " and "/", then every name (TypeScript,
  React, Next.js, Node.js, NestJS, PostgreSQL, Java, Spring Boot, AWS) and "Prisma" equals a
  skill label (FR-018).
- **AC-003-06** (U) — Given `skills`, when the labels are read in array order, then they equal
  the §6 table order exactly (a separate ordered list in the test): the first nine are the
  hero-stack technologies in hero order (TypeScript, React, Next.js, Node.js, NestJS,
  PostgreSQL, Java, Spring Boot, AWS), and the rest follow README order (OQ-003-05 (a)).
- **AC-003-07** (C) — Given the About section rendered in EN, when the skills grid is queried by
  its chip elements (not by `getAllByRole("img")`: 72 chip images plus the portrait), then it
  shows exactly 36 chips in `skills` array order, each with its label and exactly two images:
  `.theme-icon-dark` with `src = iconPathDark ?? iconPath` and `.theme-icon-light` with
  `src = iconPath` (FR-009; CL-01). The displayed variant per theme is AC-003-10.

**FR-018 — rendering and language**
- **AC-003-08** (C) — Given the About section rendered in EN, when the language switches to ES,
  then the three bio paragraphs show K-01 … K-03 (ES) in DOM order after the portrait, the
  portrait's accessible name is K-06 (ES), skill labels are unchanged, and the component stayed
  mounted (no reload); and given a stored ES preference, the first render is already in ES
  (BR-001).
- **AC-003-09** (C) — Given the Contact section rendered inside `LanguageProvider` with the
  Turnstile hook mocked (or the site key empty), in EN and then in ES, when its header is
  queried, then the `h2` shows K-04 and the subtitle shows K-05 in the active language (CL-18).

**Cross-cutting**
- **AC-003-10** (M; one-off NFR-007 exception, OQ-003-08) — Given the built site
  (`npm run build --prefix frontend` then `npm run preview --prefix frontend`) in Chromium,
  when About and the Contact header are checked in EN and ES, dark and light themes, at 360×640
  and 1280×720, then:
  - no horizontal scroll; bio, Contact title and chip grid wrap cleanly;
  - for each chip, the displayed image (computed `display` ≠ `none`) has `naturalWidth > 0` and
    the §6 source for the active theme (dark: `iconPathDark ?? iconPath`; light: `iconPath`);
    the light-only (Spring Boot, JavaScript) and the 4 new icons are also shown in a dark-theme
    screenshot (CL-12);
  - chip size: below `sm` the chips use the compact classes and from `sm` up today's classes
    (§7); the skills grid height and row count are recorded at 360×640 and 1280×720 with the
    scrollbar width; at 360×640 the grid is ≤ 700 px (CL-03, ASM-003-14);
  - measured contrast of a chip label at rest passes AA in both themes; the light hover ratio
    is recorded and matches the computed 3.14:1 (D-9, DEBT-027);
  - with emulated `prefers-reduced-motion: reduce` the section content is present, and the
    number of elements left at `translateY(24px)` is recorded for DEBT-010 (CL-08);
  - axe is attempted on `about` and `contact` (0 serious / critical); if blocked, a manual
    a11y pass and the reason are recorded, as in specs 001 and 002;
  - console: Turnstile error 110200 (localhost is not an allowed domain) is the known,
    pre-existing error; any other console error is a finding (CL-12);
  - screenshots or snapshots are recorded in `validation.md`.
- **AC-003-11** (regression) — Given every code task, when `format:check`, `lint`, `typecheck`,
  `test` and `build` run with `--prefix frontend`, then all pass, the initial JS gzip grows
  < 10 % vs the spec 000 baseline, the existing hero and contact tests still pass unchanged
  (hero copy untouched), and CI's `frontend` job is green on the PR.

**Requirement → AC map**
| Requirement / decision | ACs |
|---|---|
| FR-018 location and market | AC-003-01, AC-003-02, AC-003-08, AC-003-09 |
| FR-018 "Full Stack" spelling (spec 002 CL-15) | AC-003-01, AC-003-03 |
| FR-018 skills ⊇ hero stack ∪ {Prisma} | AC-003-05 |
| OQ-003-04 (c) full README stack; OQ-003-05 (a) order | AC-003-05, AC-003-06, AC-003-07 |
| FR-009 icon + label, dark variant | AC-003-04, AC-003-07, AC-003-10 |
| OQ-003-07 portrait alt (Title III) | AC-003-01, AC-003-08 |
| BR-001 language | AC-003-08, AC-003-09 |
| CL-03 compact chips, ≤ 700 px | AC-003-10 |
| NFR-002, NFR-007, NFR-008 | AC-003-11 |
| NFR-003, NFR-004, NFR-012 | AC-003-10 (+ review for NFR-004) |

## 11. Assumptions and open questions
OQ-003-01 … OQ-003-10 were answered by Hernán on 2026-11-29. The clarifications CL-01 …
CL-18 were resolved on 2026-11-29: CL-03, CL-04, CL-05, CL-06 and CL-16 by Hernán; the others
with the reviewer's recommended option (`clarifications.md`). No open question remains.

| ID | Type | Statement | Owner | Status |
|---|---|---|---|---|
| ASM-003-01 | ASM | The location form is "Girón, Colombia (UTC-5)" (FR-018, UI brief §7); "Santander" is left out (D-6) | human | Confirmed (Hernán, OQ-003-02 (a), 2026-11-29) |
| ASM-003-02 | ASM | Colombia has no daylight saving time, so "UTC-5" is static text; no live clock or time conversion | agent | Proposed |
| ASM-003-03 | ASM | The hero (spec 002) stays as is; "Full Stack" (README form) is the target spelling everywhere, unhyphenated, with "Full Stack" capitalized also inside Spanish text, as hero K-01 ES | agent | Proposed |
| ASM-003-04 | ASM | `<title>`, meta description and `index.html` keep "Full-stack" until spec 005 (spec 002 D-2, OQ-002-06) | agent | Proposed |
| ASM-003-05 | ASM | The AWS chip is labelled "AWS" and uses the repository's `generic-tech` icon, as spec 001 did for AWS Lambda and Amazon S3, because Simple Icons has no AWS glyph (§8.1) | human | Confirmed (Hernán, OQ-003-06, 2026-11-29) |
| ASM-003-06 | ASM | Browser checks are manual with Playwright MCP on the built site, recorded in `validation.md`; Chromium only (text and wrapping changes, no new interaction); e2e and full axe stay in spec 004 | human | Confirmed (Hernán, OQ-003-08, 2026-11-29) |
| ASM-003-07 | ASM | Skill labels are technology proper names plus one technical term ("LLM tool calling (Groq)"), identical in EN and ES and kept as the README label, as in `Project.stack` (`projects.ts:78` uses the same string); plain `Skill.label` strings, not dictionary entries. A bilingual label would change `Skill` and break the README set equality (CL-14) | agent | Accepted (CL-14, 2026-11-29) |
| ASM-003-08 | ASM | No `api/` change, so no droplet deploy; Vercel auto-deploys the frontend | agent | Proposed |
| ASM-003-09 | ASM | The README is EN only; the ES copy (K-01 … K-06) is a translation Hernán approved through OQ-003-01 … 03 and CL-04 … CL-06 (2026-11-29); final sign-off at G-Spec | human | Confirmed (Hernán, 2026-11-29) |
| ASM-003-10 | ASM | The README "About" text can be adapted (trimmed, reordered, "main" → "the main branch") for the site as long as no fact changes and nothing contradicts it (BR-006); no figure is added beyond the README "About" text (CL-16: no "about 200 customers a day") | human | Confirmed (Hernán, OQ-003-01 B, CL-06, CL-16, 2026-11-29) |
| ASM-003-11 | ASM | NFR-001 is not judged in 003: the changes are below the fold, the icons load lazily, and the LCP element is the hero h1 (spec 002 baseline) | agent | Proposed |
| ASM-003-12 | ASM | Brand icons are used nominatively (no endorsement implied). The new ones are monochrome Simple Icons glyphs; three existing color logos (JavaScript, Spring Boot, MySQL) stay unchanged and are logged as an icon-style debt (CL-10). If an owner objects, the chip falls back to `generic-tech` | agent | Accepted (CL-10, 2026-11-29) |
| ASM-003-13 | ASM | Spring Data JPA keeps the `spring.svg` icon (spec 001 map) instead of the README badge's Hibernate logo, and stays a separate chip from Spring Boot (D-12); Hibernate is revisited with the icon-style debt | agent | Accepted (CL-17, 2026-11-29) |
| ASM-003-14 | ASM | Below `sm` the chips are compact: `text-xs px-3 py-1.5`, grid `gap-2` (Tailwind scale, no new token); from `sm` up they are unchanged. Target about 550–650 px of grid height at 360×640, bound ≤ 700 px measured in AC-003-10. No grouping and no "show more" control | human | Confirmed (Hernán, CL-03, 2026-11-29) |
| ASM-003-15 | ASM | `SKILL_CHIP_STEP_SECONDS` = 0.015 (36-chip wave ≈ 0.53 s, as the 16-chip wave today); no new motion preset; checked by review | agent | Accepted (CL-07, 2026-11-29) |
| OQ-003-01 | OQ | About bio: (A) minimal edit or (B) rewrite from the README "About"? | Hernán | Closed 2026-11-29: **B**; final strings in §7 after CL-04, CL-06, CL-16 |
| OQ-003-02 | OQ | Market and location wording? | Hernán | Closed 2026-11-29: **(a)** EN "the US, Canada and LATAM" / ES "Estados Unidos, Canadá y LATAM"; location "Girón, Colombia (UTC-5)" |
| OQ-003-03 | OQ | Contact header K-04 and K-05? | Hernán | Closed 2026-11-29: approved as proposed; K-05 ES then changed to "Vivo en …" by CL-05 |
| OQ-003-04 | OQ | Which skills to add: (a) FR-018 minimum, (b) plus Vitest and Playwright, (c) the full README tech stack? | Hernán | Closed 2026-11-29: **(c)** the full README tech stack (36 badges; not the recommended (b)) |
| OQ-003-05 | OQ | Skills order? | Hernán | Closed 2026-11-29: **(a)** one flat grid, hero stack first in hero order, then README order |
| OQ-003-06 | OQ | AWS chip label and icon? | Hernán | Closed 2026-11-29: label "AWS" with the `generic-tech` icon |
| OQ-003-07 | OQ | Portrait alt text: dictionaries in 003 or debt? | Hernán | Closed 2026-11-29: **(a)** moves to the EN/ES dictionaries in this spec (K-06) |
| OQ-003-08 | OQ | Same one-off NFR-007 exception as spec 002 for the manual browser check? | Hernán | Closed 2026-11-29: **yes**, for AC-003-10 |
| OQ-003-09 | OQ | "LLM tool calling (Groq)" chip: (a) keep with `generic-tech`; (b) drop | Hernán | Closed 2026-11-29: **(a)** kept (36 chips) |
| OQ-003-10 | OQ | README line 90 "Also familiar with": (a) leave out; (b) chips; (c) text line | Hernán | Closed 2026-11-29: **(a)** left out of the grid |

## 12. Change log
| Version | Date | Change | Approved by |
|---|---|---|---|
| 1.0 | 2026-11-29 | Initial draft (Status: Draft) from the roadmap row 003, FR-018, FR-009, BR-006, ASM-006, the UI brief, spec 002 §8.3 D-1 and CL-15, the current About / Skills / Contact code on `be51101`, and the profile README (fetched 2026-11-29, commit `20ff39c`). Inventory I-01 … I-13; OQ-003-01 … OQ-003-08 open | — |
| 1.1 | 2026-11-29 | Applied Hernán's answers to OQ-003-01 … OQ-003-08. Bio rewritten from the README (option A copy removed); market "the US, Canada and LATAM" / "Estados Unidos, Canadá y LATAM" and location "Girón, Colombia (UTC-5)"; Contact header approved; portrait alt K-06 in scope; AWS = "AWS" + `generic-tech`; one-off NFR-007 exception for the browser check. Skills grid = the full README tech stack (OQ-003-04 (c)): 36-row table in display order with id, icon file and source (30 existing, 2 `generic-tech`, 4 new Simple Icons assets: Vercel, Railway, Jest, Postman); order rule (hero stack first, then README order; Prisma in README position); layout impact at 360 / 1280 px; trademark note. New I-14, D-12 … D-15, ASM-003-12 … 15, OQ-003-09 (LLM chip), OQ-003-10 ("Also familiar with"). ACs: AC-003-01 adds K-06; AC-003-04 checks the new SVGs; AC-003-05 is set equality with the README; new AC-003-06 (order, unit); old AC-003-06 … 10 renumbered AC-003-07 … 11; the browser AC measures grid height and light-only icons in dark | Answers: Hernán 2026-11-29 · G-Spec pending |
| 1.2 | 2026-11-29 | Closed OQ-003-09 (a): "LLM tool calling (Groq)" stays as chip #36 with `generic-tech` (36 chips, AC-003-05 / AC-003-07 conditionals removed) and OQ-003-10 (a): README line 90 "Also familiar with" stays out of the grid (D-13, §2). No open question remains | Answers: Hernán 2026-11-29 · G-Spec pending |
| 1.3 | 2026-11-29 | Applied `clarifications.md` CL-01 … CL-18. Owner answers: CL-03 compact chips below `sm` (`text-xs px-3 py-1.5`, `gap-2`; ≤ 700 px at 360×640; ASM-003-14 rewritten); CL-04 K-03 split (location apart from the five years); CL-05 K-05 ES "Vivo en …"; CL-06 K-02 "the main branch" / "la rama principal"; CL-16 no "200 customers" figure. Planner items with the recommended option: AC-003-07 checks the two `ThemeIcon` images, theme shown only in the browser (CL-01); AC-003-04 pins each icon to §6 and bans stray `javascript.svg` (CL-02); chip step 0.015 s (CL-07, ASM-003-15); DEBT-010 count recorded and DEBT-027 gains the skill chips at 3.14:1 (CL-08, CL-09, D-9); trademark wording fixed and an icon-style debt (CL-10, CL-17); AC-003-03 uses `/full[\s-]?stack/gi` (CL-11); concrete AC-003-10 checks and Turnstile 110200 as known error (CL-12); UI brief and traceability docs tasks (CL-13); ASM-003-07 covers the LLM term (CL-14); NFR-004 verified by review (CL-15); AC-003-05 hardcodes the README list and AC-003-09 mocks Turnstile (CL-18). New requirement → AC map in §10. No open question remains | Answers: Hernán 2026-11-29 · G-Spec pending |
| 1.3 | 2026-11-29 | Approved at G-Spec: K-01 … K-06 signed off exactly as in §7. Status → Approved | Hernán (G-Spec 2026-11-29) |
| 1.3 | 2026-12-05 | Status → Implemented. Validation cycle 1 APPROVED (3 focuses, 1 of 3 cycles; post-validation T-10 / T-11 approved by Hernán 2026-11-29). G-Merge approved by Hernán; PR #13 merged as `25b6536` (CI `frontend` + `api` SUCCESS, Vercel SUCCESS). Production (Vercel, 2026-12-05): bundle `index-C4_lqycH.js` carries the new About / Contact copy EN/ES, no "U.S." and no "Full-Stack"; `AboutSection-CIQOyHFO.js` references the 36 light icons; the new icons return 200. No `api/` change, no droplet deploy | Hernán (G-Merge) |
| 1.3 | 2026-12-08 | Amendment note on AC-003-03: scoped exemption of the spec 006 case study head descriptions H-CS-03 / H-CS-04 from the "Full Stack" check (spec 006 T-06a, CL-26; spec 006 validation cycle 1 C-01). No other change; Status unchanged | Hernán (2026-12-08, spec 006 validation cycle 1) |
