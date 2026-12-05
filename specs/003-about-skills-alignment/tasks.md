# Tasks — Spec 003
> [P] = parallelizable (does not share files with other pending [P] tasks).

Source: `specs/003-about-skills-alignment/plan.md` (Approved, G-Plan 2026-11-29, Hernán: D-1 = A) · Spec: `spec.md` v1.3
(Approved, G-Spec 2026-11-29, Hernán) · Written: 2026-11-29.

**Conventions for every task**
- One task = one commit: `<type>(<scope>): <description> [T-NN]`, ending with the attribution
  line from the session. Branch `feat/003-about-skills-alignment`; never push without asking.
- All `Verify` commands run from the repository root in Git Bash.
- Every code task (T-01, T-02, T-04, T-05, T-06) also passes, with `--prefix frontend`:
  `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`
  (AGENTS.md; AC-003-11). They are implied and not repeated in each `Verify`. T-05 also records
  the initial JS gzip from the build output in Evidence (< 106.28 kB; baseline 98.04 kB).
- Write the failing test first (GENESIS §C.2), then the change; the commit holds both.
- Tests follow `testing-conventions` (AC id in `describe` / `it`, `fireEvent` only, no network,
  real `LanguageProvider`). AC-003-01 and AC-003-05 / -06 use literal expected values on
  purpose (plan §1.1, §6.2). Strings follow `i18n-dictionaries`; data follows `project-data`
  conventions for icons; classes follow `ui-tokens-motion` (Tailwind scale and tokens only).
- Browser evidence uses `npm run build --prefix frontend && npm run preview --prefix frontend`,
  never `npm run dev`; stop the preview by PID.
- [P] is logical only. Commit-producing agents run **one at a time** in this checkout.
- **Files:** each task lists every file it may touch. Any other file → stop and ask Hernán
  first; record the dated approval here as a lettered task (coordinator Procedure 5).
- G-Plan decision D-1 = A (Hernán, 2026-11-29): T-05 uses `text-xs px-3 py-1.5` and `gap-2` below `sm`.

## Phase 1 — Copy

- [x] **T-01** [P] — Add `portraitAlt: string` to `about` in `AppDictionary`; set
  `about.bioParagraphOne/Two/Three`, `about.portraitAlt`, `contact.title` and
  `contact.subtitle` in EN and ES to the exact spec §7 strings (K-01 … K-06, typographic ’).
  Tests first in `dictionaries.test.ts`: AC-003-01 (literal K-01 … K-06 per language), AC-003-02
  (joined `about` / `contact` groups contain "Girón, Colombia (UTC-5)" and "the US, Canada and
  LATAM" / "Estados Unidos, Canadá y LATAM"), AC-003-03 (no leaf contains "U.S."; every
  `/full[\s-]?stack/gi` match equals "Full Stack") · AC: AC-003-01, AC-003-02, AC-003-03 ·
  Files: `frontend/src/types/i18n.ts`, `frontend/src/i18n/en.ts`, `frontend/src/i18n/es.ts`,
  `frontend/src/i18n/dictionaries.test.ts` · Verify:
  `npm test --prefix frontend -- src/i18n/dictionaries.test.ts && grep -c "AC-003-0[123]" frontend/src/i18n/dictionaries.test.ts && ! grep -nE "U\.S\.|Full-Stack|Full-stack" frontend/src/i18n/en.ts frontend/src/i18n/es.ts`
  · Depends on: —
- [x] **T-02** — `AboutBio.tsx`: `alt={dictionary.about.portraitAlt}`. Test first: new
  `AboutSection.test.tsx` (AC-003-08): EN render, switch to ES with a test-only button (as
  `HeroSection.test.tsx`), the three bio paragraphs show K-01 … K-03 (ES) after the portrait in
  DOM order, the portrait is `getByRole("img", { name: esDictionary.about.portraitAlt })`, a
  skill label is unchanged, the section node is the same (stayed mounted); with
  `portfolio-language = "es"` stored, the first render is in ES · AC: AC-003-08 · Files:
  `frontend/src/components/sections/AboutBio.tsx`,
  `frontend/src/components/sections/AboutSection.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/sections/AboutSection.test.tsx && grep -n "dictionary.about.portraitAlt" frontend/src/components/sections/AboutBio.tsx && ! grep -n 'alt="Portrait' frontend/src/components/sections/AboutBio.tsx`
  · Depends on: T-01
- [x] **T-06** — New `ContactSection.test.tsx` (AC-003-09): `vi.stubEnv("VITE_TURNSTILE_SITE_KEY",
  "")` in `beforeEach`, `vi.unstubAllEnvs()` in `afterEach`; render inside `LanguageProvider`
  in EN, then switch to ES; the level-2 heading equals `contact.title` and the subtitle text
  equals `contact.subtitle` in the active language. Test only; no component change · AC:
  AC-003-09 · Files: `frontend/src/components/sections/ContactSection.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/sections/ContactSection.test.tsx && grep -c "AC-003-09" frontend/src/components/sections/ContactSection.test.tsx`
  · Depends on: T-01

## Phase 2 — Skills

- [x] **T-03** [P] — Add the 4 Simple Icons files (plan §1.3): for each slug in `vercel railway
  jest postman`, `curl -s https://cdn.jsdelivr.net/npm/simple-icons@16.37.0/icons/<slug>.svg`
  saved unchanged as `<slug>.svg`, and a copy with `fill="white"` added on the `<svg>` element
  as `<slug>-dark.svg` (ASM-001-16). No other file · AC: AC-003-04 (files) · Files:
  `frontend/public/assets/icons/tech/{vercel,railway,jest,postman}.svg`,
  `frontend/public/assets/icons/tech/{vercel,railway,jest,postman}-dark.svg` · Verify:
  `cd frontend/public/assets/icons/tech && for s in vercel railway jest postman; do curl -s https://cdn.jsdelivr.net/npm/simple-icons@16.37.0/icons/$s.svg | cmp - $s.svg && grep -o '<svg[^>]*>' $s-dark.svg | grep -q 'fill="white"' && ! grep -qE '#[0-9a-fA-F]{3,8}' $s.svg $s-dark.svg || exit 1; done && echo ICONS-OK`
  · Depends on: —
- [x] **T-04** — Replace `skills` with the 36 entries of spec §6, in that order, with explicit
  `iconPath` / `iconPathDark` (plan §1.2; today's 16 ids kept). Test first: new
  `data/skills.test.ts`:
  - AC-003-04: unique ids and labels; every path exists under `frontend/public`; a literal
    id → `{ iconPath, iconPathDark }` table from §6 equals the data (AWS and LLM tool calling →
    `generic-tech`; Spring Boot and JavaScript → no `iconPathDark`); only `javascript` uses
    `javascript.svg`; the 8 new SVGs: light `<svg>` tag has no `fill`, dark tag has
    `fill="white"`, no hex color;
  - AC-003-05: the 36 README labels hardcoded, grouped as on the README, with commit `20ff39c` in
    a comment; set equality with the labels; `enDictionary.hero.stack` split on " · " and "/"
    plus "Prisma" ⊂ labels;
  - AC-003-06: a separate ordered literal list (§6) equals `skills.map((skill) => skill.label)`.
  · AC: AC-003-04, AC-003-05, AC-003-06 · Files: `frontend/src/data/skills.ts`,
  `frontend/src/data/skills.test.ts` · Verify:
  `npm test --prefix frontend -- src/data/skills.test.ts && test "$(grep -c 'id: "' frontend/src/data/skills.ts)" -eq 36 && grep -c "AC-003-0[456]" frontend/src/data/skills.test.ts`
  · Depends on: T-03
- [x] **T-05** (D-1 = A, approved G-Plan 2026-11-29) — `AboutSkillsGrid.tsx`: chip class mobile-first
  `px-3 py-1.5 text-xs` with `sm:px-4 sm:py-2 sm:text-sm` (rest of the class unchanged, class
  order per the constitution); grid `gap-2 sm:gap-3` (D-1 = A);
  `SKILL_CHIP_STEP_SECONDS = 0.015`. Test first: new `AboutSkillsGrid.test.tsx` (AC-003-07),
  inside `LanguageProvider`: each label appears once, in `skills` order (`compareDocumentPosition`);
  `getAllByAltText(\`${label} icon\`)` returns exactly two images, `.theme-icon-dark` with `src`
  = `iconPathDark ?? iconPath` and `.theme-icon-light` with `src` = `iconPath`; 72 chip images
  in total; each chip's class contains `text-xs` and `sm:text-sm` · AC: AC-003-07 (and the
  class-level part of the CL-03 check in AC-003-10) · Files:
  `frontend/src/components/sections/AboutSkillsGrid.tsx`,
  `frontend/src/components/sections/AboutSkillsGrid.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/sections/AboutSkillsGrid.test.tsx && grep -n "SKILL_CHIP_STEP_SECONDS = 0.015" frontend/src/components/sections/AboutSkillsGrid.tsx && grep -n "sm:text-sm" frontend/src/components/sections/AboutSkillsGrid.tsx && grep -n "gap-2 sm:gap-3" frontend/src/components/sections/AboutSkillsGrid.tsx`
  · Depends on: T-04

## Phase 3 — Docs

- [x] **T-07** — `docs/roadmap.md` (CL-08, CL-09, CL-10, CL-17):
  - DEBT-010: update the count: "34 on `f4a3451` (spec 002 added 2 hero elements); after spec
    003: <N>", where N is measured on build + preview at 1280×720 with emulated reduced motion
    (elements with a non-identity computed transform after scrolling through every section,
    1500 ms per section, as `specs/000-quality-baseline/visual-baseline.md` item 9; expected
    54). Record the command and N in Evidence;
  - DEBT-027: add "the skill chips (`accent-cyan` on `surface-muted`, light hover 3.14:1, spec
    003)";
  - new row DEBT-029: mixed icon styles on the skills grid and cards (JavaScript, Spring Boot,
    MySQL are color logos among monochrome Simple Icons glyphs; Spring Data JPA uses
    `spring.svg` while the README badge shows Hibernate) · Impact: visual inconsistency · Proposal:
    monochrome Simple Icons files (and the Hibernate glyph) in spec 004 or later · Open.
  · AC: — (spec §2 Docs) · Files: `docs/roadmap.md` · Verify:
  `grep -E "^\| DEBT-010 \|.*spec 003" docs/roadmap.md && grep -E "^\| DEBT-027 \|.*3\.14:1" docs/roadmap.md && grep -E "^\| DEBT-029 \|.*Hibernate.*\| Open \|$" docs/roadmap.md`
  · Depends on: T-05
- [x] **T-08** [P] — `docs/ux/ui-brief.md` (CL-13): UI-04 FR column
  "FR-008, FR-010, FR-011, FR-018"; §7 "Time zone shown: UTC-5 (About, Contact)." · AC: — (spec
  §2 Docs) · Files: `docs/ux/ui-brief.md` · Verify:
  `grep -n "FR-008, FR-010, FR-011, FR-018" docs/ux/ui-brief.md && grep -n "Time zone shown:\*\* UTC-5 (About, Contact)" docs/ux/ui-brief.md`
  · Depends on: —

## Phase 4 — Validation and G-Merge

- Validation (not a task; `/sdd-validate 003`, three focuses in parallel, plan §6.3 – §6.4):
  AC-003-10 on build + preview, compared with plan §6.1; mutation spot-checks M1 … M5.
  Result 2026-11-29: compliance, e2e and quality-security APPROVED.
- [x] **T-10** (approved by Hernán 2026-11-29, post-validation; C-01, QS-02) — Harden two
  tests. C-01: in `AboutSkillsGrid.test.tsx`, count the chips (36) and the chip images (72) from
  the rendered DOM, not from the `skills` array length, so a grid that drops or duplicates
  chips fails. QS-02: in `skills.test.ts`, the `readSvg`-based light-file `fill` check asserts
  that the extracted `<svg …>` tag is non-empty, so a file with no `<svg>` tag fails instead of
  passing vacuously. Tests only · AC: AC-003-04, AC-003-07 · Files:
  `frontend/src/components/sections/AboutSkillsGrid.test.tsx`,
  `frontend/src/data/skills.test.ts` · Verify:
  `npm test --prefix frontend -- src/components/sections/AboutSkillsGrid.test.tsx src/data/skills.test.ts && test "$(grep -cE '\b(36|72)\b' frontend/src/components/sections/AboutSkillsGrid.test.tsx)" -ge 2 && bash -c 'f=frontend/public/assets/icons/tech/jest.svg; printf "<path d=\"M0 0\"/>" > $f; ! npm test --prefix frontend -- src/data/skills.test.ts > /dev/null 2>&1; rc=$?; git checkout -- $f; exit $rc'`
  (the last step is a mutation check: a light file without an `<svg>` tag must make the test
  fail; the file is restored either way) · Depends on: validation
- [x] **T-11** (approved by Hernán 2026-11-29, post-validation; E-1, C-04) — Docs fixes.
  E-1: in `docs/roadmap.md` DEBT-010, record 54 as a scroll-path-dependent upper bound (the T-07
  method repeated gave 18 twice; 54 appears only after a slow full-page walk), and describe the
  real behaviour: sections scrolled off screen reset to hidden because of the `once: false`
  replay, and with the skills grid in view 0 About elements stay offset; say that spec 004
  should reword the debt. Correct the T-07 Evidence line in this file to match. C-04: restore
  the backslash in `/full[\s-]?stack/gi` in the CL-11 row of `clarifications.md` and in the
  spec v1.3 change-log row of `spec.md` · AC: — (spec §2 Docs; CL-08, CL-11) · Files:
  `docs/roadmap.md`, `specs/003-about-skills-alignment/clarifications.md`,
  `specs/003-about-skills-alignment/spec.md`, `specs/003-about-skills-alignment/tasks.md` ·
  Verify:
  `grep -E "^\| DEBT-010 \|.*upper bound.*spec 004" docs/roadmap.md && grep -F 'full[\s-]?stack' specs/003-about-skills-alignment/clarifications.md | grep -q '^| CL-11 |' && grep -F 'full[\s-]?stack' specs/003-about-skills-alignment/spec.md | grep -q '^| 1.3 |'`
  · Depends on: validation
- [x] **T-09** — At G-Merge: `docs/traceability.md` rows: FR-009 → AC-003-04, AC-003-07,
  tests `frontend/src/data/skills.test.ts`, `frontend/src/components/sections/AboutSkillsGrid.test.tsx`,
  status tested (spec 003); FR-018 → AC-003-01 … AC-003-11, tests `dictionaries.test.ts`,
  `skills.test.ts`, `AboutSkillsGrid.test.tsx`, `AboutSection.test.tsx`,
  `ContactSection.test.tsx`, AC-003-10 manual, status implemented · AC: — (spec §2 Docs) ·
  Files: `docs/traceability.md` · Verify:
  `grep -E "^\| FR-009 \|.*AC-003-07" docs/traceability.md && grep -E "^\| FR-018 \|.*AC-003-01" docs/traceability.md`
  · Depends on: validation APPROVED

## AC coverage
| AC | Task(s) |
|---|---|
| AC-003-01, AC-003-02, AC-003-03 | T-01 |
| AC-003-04 | T-03 (files), T-04 (test) |
| AC-003-05, AC-003-06 | T-04 |
| AC-003-07 | T-05 |
| AC-003-08 | T-02 |
| AC-003-09 | T-06 |
| AC-003-10 | Validation (manual, one-off NFR-007 exception) |
| AC-003-11 | Every code task (five commands) + CI |

## Evidence
(filled by the implementer, one line per task: `T-NN ✅ <hash> · <command> → <result>`)
- T-01 ✅ (this commit) · red first (6 failed: AC-003-01/02/03 en+es) → `npm test --prefix frontend -- src/i18n/dictionaries.test.ts` → 19 passed; `grep -c "AC-003-0[123]"` → 7; no "U.S." / "Full-Stack" / "Full-stack" in en.ts, es.ts · K-01 … K-06 cross-checked against the spec §7 table, 12/12 identical · mutations: EN `contact.title` "Full-Stack" → AC-003-01 + AC-003-03 red; EN `contact.subtitle` without "Girón," → AC-003-01 + AC-003-02 red; both reverted · format:check, lint, typecheck, test (299 passed), build green (initial JS 98.22 kB gzip)
- T-02 ✅ (this commit) · red first (2 failed: no img named K-06 ES) → `npm test --prefix frontend -- src/components/sections/AboutSection.test.tsx` → 2 passed; `grep -n "dictionary.about.portraitAlt"` → line 21; no `alt="Portrait` left · mutation: alt hardcoded to the EN literal → both AC-003-08 tests red; reverted · format:check, lint, typecheck, test (301 passed), build green (initial JS 98.22 kB gzip)
- T-06 ✅ (this commit) · test only, green on first run (component already reads the dictionary) → `npm test --prefix frontend -- src/components/sections/ContactSection.test.tsx` → 1 passed; `grep -c "AC-003-09"` → 2 · mutations: h2 renders `contact.altContactTitle` → red; ContactSection pinned to `enDictionary` (ignores the language) → red; both reverted (an ES `contact.title` value change stays green by design: copy is pinned by AC-003-01) · format:check, lint, typecheck, test (302 passed), build green (initial JS 98.22 kB gzip)
- T-03 ✅ (this commit) · `curl -s https://cdn.jsdelivr.net/npm/simple-icons@16.37.0/icons/<slug>.svg` saved as `<slug>.svg`, `sed 's/<svg /<svg fill="white" /'` → `<slug>-dark.svg` (vercel, railway, jest, postman) · task Verify → `ICONS-OK` (light files byte-identical to the CDN via `cmp`; dark `<svg>` has `fill="white"`; no hex color; no CR, `eol=lf` is a no-op) · Verify can fail: hex fill in `jest-dark.svg` → red; one changed byte in `railway.svg` → red; both reverted · format:check, lint, typecheck, test (302 passed), build green (initial JS 98.22 kB gzip; 8 files in `dist/assets/icons/tech`)
- T-04 ✅ (this commit) · red first (4 failed: icon table, README set, hero names, order) → `npm test --prefix frontend -- src/data/skills.test.ts` → 11 passed; `grep -c 'id: "' skills.ts` → 36; `grep -c "AC-003-0[456]"` → 11; today's 16 ids kept · mutations (plan §6.3): M1 AWS `iconPath` → `javascript.svg` → 2 red (AC-003-04); M2 NestJS ↔ Node.js → 1 red (AC-003-06); M4 "Jest" dropped → 2 red (AC-003-05, -06); reverted, file byte-identical (`cmp`) · format:check, lint, typecheck, test (313 passed), build green (initial JS 98.22 kB gzip; `AboutSection` chunk 1.59 kB)
- T-05 ✅ (this commit) · red first (1 failed: chip classes) → `npm test --prefix frontend -- src/components/sections/AboutSkillsGrid.test.tsx` → 4 passed; the three `grep -n` (0.015, `sm:text-sm`, `gap-2 sm:gap-3`) match · mutations: M5 `iconPathDark` ignored → red; `sm:text-sm` dropped → red; chips reversed → red; reverted, file byte-identical (`cmp`) · format:check, lint, typecheck, test (317 passed), build green · **initial JS 98.22 kB gzip** (< 106.28 kB; baseline 98.04 kB), CSS 4.44 kB, `AboutSection` chunk 1.61 kB · build + preview (port 4186, Chromium, Playwright MCP): 360×640 (15 px scrollbar) grid 553 px, 15 rows, 36 chips, chip 29 px, 12 px font, padding 6/12 px, gap 8 px, no horizontal overflow, About 1,936 px; 1280×720 grid 235 px, 5 rows (`offsetTop`), 14 px font, padding 8/16 px, gap 12 px; console: Turnstile 110200 only (localhost, CL-12); preview stopped by PID
- T-07 ✅ (this commit) · N = **54** in this run (expected 54). Corrected by T-11 (E-1): 54 is a scroll-path-dependent upper bound; the same four-section method repeated in validation gave 18 twice, and 54 appeared only after a slow full-page walk. Method used: `npm run build --prefix frontend && npm run preview --prefix frontend -- --port 4187 --strictPort`, then Playwright MCP `browser_run_code_unsafe`: viewport 1280×720, `emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" })`, EN/dark in localStorage, reload, `scrollIntoView` on #home, #portfolio, #about, #contact with 1500 ms each, then count `body *` whose computed `transform` is not `none` / `matrix(1, 0, 0, 1, 0, 0)` (visual-baseline item 9) → 50 × `matrix(1, 0, 0, 1, 0, 24)` + 4 × `matrix(0.96, 0, 0, 0.96, 0, 24)`; preview stopped by PID · task Verify: the three `grep -E` (DEBT-010 spec 003, DEBT-027 3.14:1, DEBT-029 Hibernate … Open) → 1 / 1 / 1
- T-08 ✅ (this commit) · `grep -n "FR-008, FR-010, FR-011, FR-018" docs/ux/ui-brief.md` → line 26 (UI-04); `grep -n "Time zone shown:\*\* UTC-5 (About, Contact)" docs/ux/ui-brief.md` → line 68
- T-10 ✅ (this commit) · C-01: the 72-images test now counts the rendered grid (`grid.children` → 36, `within(grid).getAllByRole("img")` → 72); mutation: one extra chip in `AboutSkillsGrid.tsx` → that test red, the other 3 green; reverted (`git diff` clean) · QS-02: `light.svgTag` / `dark.svgTag` must match `^<svg`; mutation: `jest.svg` without an `<svg>` tag → the new assertion fails (line 112); restored with `git checkout` (file was clean) · task Verify → 15 passed, `grep -cE '\b(36|72)\b'` ≥ 2, mutation step exit 0 · format:check, lint, typecheck, test (317 passed), build green (initial JS 98.22 kB gzip)
- T-11 ✅ (this commit) · E-1: DEBT-010 records 54 as a scroll-path-dependent upper bound (18 twice with the T-07 method in validation), the real `once: false` replay behaviour (0 About elements offset with the grid in view) and that spec 004 rewords it; T-07 Evidence line corrected · C-04: `/full[\s-]?stack/gi` backslash restored in the CL-11 row of `clarifications.md` and the v1.3 change-log row of `spec.md` (one token each; the other occurrence in each file already had it) · task Verify → all three checks pass
- T-09 ✅ (this commit) · `docs/traceability.md`: FR-009 → AC-003-04, AC-003-07 (`skills.test.ts`, `AboutSkillsGrid.test.tsx`, incl. T-10), 🧪 Tested (spec 003); FR-018 → AC-003-01 … AC-003-11 (five test files, AC-003-10 manual in `validation.md`, AC-003-11 commands + CI), ✅ Implemented (spec 003) · task Verify: both `grep -E` match
- G-Merge 2026-12-05 (Hernán): PR #13 merged as `25b6536` (checks `frontend`, `api`, Vercel SUCCESS). Production verified by the coordinator with `curl` on https://portfolio-hernan-cardona.vercel.app: bundle `assets/index-C4_lqycH.js` contains "Girón, Colombia (UTC-5)", "the US, Canada and LATAM", "Estados Unidos, Canadá y LATAM", "Open to Remote Full Stack Roles", "Retrato de Hernán David Cardona", "the main branch"; no "U.S.", no "Full-Stack"; lazy chunk `AboutSection-CIQOyHFO.js` references 36 light tech icons; `vercel`, `railway`, `jest`, `postman`, `generic-tech` SVGs → HTTP 200. No `api/` change, no droplet deploy.
