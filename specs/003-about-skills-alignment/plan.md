# Plan — Spec 003
Spec: `specs/003-about-skills-alignment/spec.md` v1.3 (Approved, G-Spec 2026-11-29, Hernán) ·
Planned: 2026-11-29 · Status: Approved (G-Plan 2026-11-29, Hernán; D-1 = A) · Branch: `feat/003-about-skills-alignment`
at `f4a3451`

Checked on 2026-11-29 (Art. 14):
- `npm view simple-icons@16.37.0 license` → `CC0-1.0` (published 2026-11-08 per the
  clarification review, 21 days old). Used only as a source of 4 copied SVG files, never as a
  dependency.
- `curl https://cdn.jsdelivr.net/npm/simple-icons@16.37.0/icons/<slug>.svg`: `vercel`,
  `railway`, `jest`, `postman` → 200; the files have `role="img"`, a 24×24 `viewBox`, a
  `<title>` and one `<path>`, and no `fill` attribute (the spec 001 convention, ASM-001-16).

Code read for this plan: `components/sections/{AboutSection,AboutBio,AboutSkillsGrid,
ContactSection,HeroSection.test}.tsx`, `components/ui/ThemeIcon.tsx`, `data/skills.ts`,
`types/{skill,i18n}.ts`, `i18n/{en,es,dictionaries.test}.ts`, `utils/{techIcons,
techIcons.test,motionPresets}.ts`, `hooks/{useLanguage,useTurnstileWidget,useContactForm}.ts`,
`context/LanguageContext.tsx`, `test/setup.ts`, `styles/index.css`, `App.tsx`,
`eslint.config.js`, `.github/workflows/ci.yml`, `docs/architecture/overview.md` (bundle
baseline), `docs/roadmap.md`, `docs/traceability.md`, `docs/ux/ui-brief.md`, and the
`testing-conventions`, `i18n-dictionaries`, `project-data` and `ui-tokens-motion` skills.

## 1. Technical approach (and discarded alternatives)

### 1.1 Copy (K-01 … K-06)
- `frontend/src/types/i18n.ts`: add `portraitAlt: string` to the `about` group.
- `frontend/src/i18n/en.ts`, `es.ts`: replace `about.bioParagraphOne/Two/Three`,
  `contact.title`, `contact.subtitle` and add `about.portraitAlt` with the exact §7 strings
  (typographic apostrophe ’ kept). `AppDictionary` enforces parity (NFR-006).
- `AboutBio.tsx`: `alt={dictionary.about.portraitAlt}`.
- Tests pin the approved strings literally (AC-003-01), as spec 002 AC-002-01 did. This is the
  deliberate exception to the skill rule "take copy from the dictionaries": the AC exists to
  catch an unapproved copy change.

### 1.2 Skills data (36 entries)
- `frontend/src/data/skills.ts`: the 36 entries of spec §6, in that order, with explicit
  `iconPath` / `iconPathDark` (D-4 choice). Today's 16 ids are kept; new ids as in §6. `Skill`
  type unchanged.
- **D-4 decision: keep explicit paths** in `skills.ts`.
  - Why: `resolveTechIconPath` falls back silently to `javascript.svg`, and `techIcons.ts` has no
    key for `aws`, `vercel`, `railway`, `jest` or `postman`. Deriving would mean adding 5 keys to
    a spec 001 map and its tests, for no visible gain.
  - Discarded: deriving chip icons from `resolveTechIconPath`, which removes the duplication but
    couples the grid to the card icon map; AC-003-04 would still catch a wrong icon (CL-02), but
    the change grows. The duplication stays recorded as spec D-4.

### 1.3 New icon files (4 × 2)
- `frontend/public/assets/icons/tech/{vercel,railway,jest,postman}.svg`: the Simple Icons
  16.37.0 file, byte for byte (`curl -s https://cdn.jsdelivr.net/npm/simple-icons@16.37.0/icons/<slug>.svg`).
- `…/{vercel,railway,jest,postman}-dark.svg`: the same file with `fill="white"` added on the
  `<svg>` element (`sed 's/<svg /<svg fill="white" /'`), as `nestjs-dark.svg`.

| File | Source URL | License |
|---|---|---|
| `vercel.svg`, `vercel-dark.svg` | `https://cdn.jsdelivr.net/npm/simple-icons@16.37.0/icons/vercel.svg` | CC0-1.0 (code); Vercel trademark, nominative use |
| `railway.svg`, `railway-dark.svg` | `…/icons/railway.svg` | CC0-1.0; Railway trademark, nominative use |
| `jest.svg`, `jest-dark.svg` | `…/icons/jest.svg` | CC0-1.0; Jest trademark (OpenJS Foundation), nominative use |
| `postman.svg`, `postman-dark.svg` | `…/icons/postman.svg` | CC0-1.0; Postman trademark, nominative use |

### 1.4 Skills grid (`AboutSkillsGrid.tsx`)
- Chip class, mobile-first (constitution class order; Tailwind scale only, no new token, CL-03):
  `px-3 py-1.5 text-xs … sm:px-4 sm:py-2 sm:text-sm` (today: `px-4 py-2 text-sm`). The rest of
  `SKILL_CHIP_CLASS_NAME` (colors, border, hover, transition) is unchanged.
- Grid: `gap-2 sm:gap-3` (today `gap-3`).
- `SKILL_CHIP_STEP_SECONDS`: 0.03 → 0.015 (CL-07, ASM-003-15). No new preset.
- Discarded: a `useMediaQuery` switch (JS for a pure CSS concern) and a new `@apply` class
  (one user only).

### 1.5 Docs
- `docs/roadmap.md`: DEBT-010 count (34 on `f4a3451`, measured; 54 expected after 003),
  DEBT-027 adds the skill chips (light hover 3.14:1), new DEBT-029 for the mixed icon styles
  (3 color logos among monochrome glyphs; Hibernate glyph for Spring Data JPA), CL-08/09/10/17.
- `docs/ux/ui-brief.md`: UI-04 FR column adds FR-018; §7 "Time zone shown: UTC-5 (About,
  Contact)" (CL-13).
- `docs/traceability.md` at G-Merge: FR-009 → AC-003-04, AC-003-07; FR-018 → AC-003-01 …
  AC-003-11 (CL-13).

## 2. Files to create / modify
| Path | Action | Reason | Task |
|---|---|---|---|
| `frontend/src/types/i18n.ts` | modify | `about.portraitAlt` | T-01 |
| `frontend/src/i18n/en.ts`, `frontend/src/i18n/es.ts` | modify | K-01 … K-06 | T-01 |
| `frontend/src/i18n/dictionaries.test.ts` | modify | AC-003-01, -02, -03 | T-01 |
| `frontend/src/components/sections/AboutBio.tsx` | modify | portrait alt from the dictionary | T-02 |
| `frontend/src/components/sections/AboutSection.test.tsx` | create | AC-003-08 | T-02 |
| `frontend/public/assets/icons/tech/{vercel,railway,jest,postman}{,-dark}.svg` | create (8) | §1.3 | T-03 |
| `frontend/src/data/skills.ts` | modify | 36 entries in §6 order | T-04 |
| `frontend/src/data/skills.test.ts` | create | AC-003-04, -05, -06 | T-04 |
| `frontend/src/components/sections/AboutSkillsGrid.tsx` | modify | compact chips below `sm`, chip step 0.015 | T-05 |
| `frontend/src/components/sections/AboutSkillsGrid.test.tsx` | create | AC-003-07 | T-05 |
| `frontend/src/components/sections/ContactSection.test.tsx` | create | AC-003-09 | T-06 |
| `docs/roadmap.md` | modify | DEBT-010, DEBT-027, DEBT-029 | T-07 |
| `docs/ux/ui-brief.md` | modify | UI-04 FR-018, §7 time zone | T-08 |
| `docs/traceability.md` | modify | FR-009, FR-018 rows (G-Merge) | T-09 |
| `specs/003-about-skills-alignment/{tasks,validation}.md` | modify / create | evidence, validation | all / validate |

Not touched: `frontend/src/utils/techIcons.ts` (D-4), `ThemeIcon.tsx`, `App.tsx`, `index.html`,
the hero, `api/`.

## 3. Data changes and migrations (with rollback strategy)
N/A — no database or API change. Static content only; rollback = `git revert` of the task
commits (each task is one commit).

## 4. Contracts (API, events, interfaces)
- `AppDictionary.about` gains `portraitAlt: string` (type-level contract; both dictionaries must
  implement it, NFR-006).
- `Skill` unchanged. No API or event.

## 5. UI components
- `AboutBio` (alt text only), `AboutSkillsGrid` (data-driven chips, compact classes below `sm`,
  faster step). `AboutSection`, `ContactSection`, `ThemeIcon`: unchanged.
- Render safety for spec 004 (ADR-0003): no `window` / `navigator` access is added.

## 6. Testing strategy mapped to each AC

### 6.1 Baselines (measured before G-Plan, H-1)
Method: `npm run build --prefix frontend` and `npm run preview --prefix frontend -- --port 4185`
on `f4a3451`, Playwright MCP (Chromium), viewport set with `setViewportSize`. Layout probes
inject the 36 §6 labels by cloning today's chip (DOM only, no file changed; preview stopped by
PID afterwards; `git status` clean).

| Value (AC) | Today (16 chips) | 36 chips, today's chip | 36 chips, compact below `sm` (CL-03) | Threshold |
|---|---|---|---|---|
| Grid height at 360×640, 15 px scrollbar (AC-003-10) | 383 px, 8 rows | 877 px, 18 rows | **553 px, 15 rows** (chip 29 px tall) | ≤ 700 px (target ~550–650) |
| Grid height at 360×640, no scrollbar (as on a phone) | — | — | **478 px, 13 rows** (grid 320 px wide) | ≤ 700 px |
| Grid height at 1280×720 (desktop unchanged) | 87 px, 2 rows | 235 px, 5 rows | n/a (from `sm` up unchanged) | recorded |
| Horizontal overflow at 360 | none | none | none | none |
| About section height at 360 | 1,562 px | (reviewer: 2,056 px) | — | recorded |
| DEBT-010: elements left at a non-identity transform under reduced motion (AC-003-10) | **34** (30 × `translateY(24px)` incl. 16 chips, 4 × card `scale(0.96) translateY(24px)`) | expected 54 (+20 chips) | same | recorded, not judged |
| Initial JS gzip (NFR-002, AC-003-11) | **98.04 kB** (`index-*.js`); CSS 4.42 kB; `AboutSection` chunk 1.20 kB | — | — | < 106.28 kB (spec 000 baseline 96.62 kB + 10 %) |
| Light chip hover contrast (D-9) | 3.14:1 (tokens, reviewer CL-09) | same | same | known fail, DEBT-027 |
| Chip label at rest | 7.6:1 light (`text-secondary` on `surface-muted`) | same | same | ≥ 4.5:1 |

Notes:
- The compact result is at or below the target range in both cases and well under the 700 px
  limit; no baseline fails a threshold. The "below target" case is G-Plan decision D-1 (§10).
- DEBT-010 is 34 today, not the 32 in `docs/roadmap.md`: spec 002 added two hero elements
  (stack line, email row) with the same fade-up. T-07 records both numbers.

### 6.2 AC → test
| AC | Test | Task |
|---|---|---|
| AC-003-01 | `i18n/dictionaries.test.ts`: `about.bioParagraphOne/Two/Three`, `contact.title`, `contact.subtitle`, `about.portraitAlt` equal the §7 strings (EN, ES), literal expected values | T-01 |
| AC-003-02 | same file: joined `about` and `contact` groups contain "Girón, Colombia (UTC-5)" and the EN / ES market phrase | T-01 |
| AC-003-03 | same file: walk every leaf string of both dictionaries; none contains "U.S."; every `/full[\s-]?stack/gi` match equals "Full Stack" | T-01 |
| AC-003-04 | `data/skills.test.ts`: unique ids and labels; every path exists in `frontend/public` (`existsSync`, as `techIcons.test.ts`); a literal id → `{ iconPath, iconPathDark }` table from §6 equals the data; only `javascript` uses `javascript.svg`; the 8 new SVGs: light `<svg …>` tag has no `fill`, dark tag has `fill="white"`, no `/#[0-9a-fA-F]{3,8}\b/` | T-04 |
| AC-003-05 | same file: 36 README labels hardcoded, grouped as on the README, with commit `20ff39c` in a comment; set equality with the skill labels; `enDictionary.hero.stack` split on " · " and "/" ⊂ labels, plus "Prisma" | T-04 |
| AC-003-06 | same file: a separate ordered literal list (§6) equals `skills.map(s => s.label)` | T-04 |
| AC-003-07 | `AboutSkillsGrid.test.tsx` (inside `LanguageProvider`): for each skill, `getByText(label)` once, in DOM order (`compareDocumentPosition`); `getAllByAltText(\`${label} icon\`)` has exactly two images: `.theme-icon-dark` with `src` = `iconPathDark ?? iconPath`, `.theme-icon-light` with `src` = `iconPath`; total chip images = 72; each chip's class has `text-xs` and `sm:text-sm` (CL-03 at class level) | T-05 |
| AC-003-08 | `AboutSection.test.tsx`: EN render → switch to ES (test-only button, as `HeroSection.test.tsx`) → bio paragraphs K-01 … K-03 (ES) after the portrait in DOM order, portrait `getByRole("img", { name: K-06 ES })`, a skill label unchanged, same DOM node (stayed mounted); stored `portfolio-language = "es"` → first render in ES | T-02 |
| AC-003-09 | `ContactSection.test.tsx`: `vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "")` (widget disabled, no script), inside `LanguageProvider`, EN then ES: `getByRole("heading", { level: 2 })` = K-04, subtitle text = K-05 | T-06 |
| AC-003-10 | Manual (one-off NFR-007 exception): reviewer, validation phase, on build + preview, per spec §10; compares with §6.1 | validate |
| AC-003-11 | The five commands per task; CI `frontend` job; bundle row compared with §6.1 | every code task |

### 6.3 Mutation spot-checks (validation, as in spec 002)
The quality reviewer applies each mutation locally, runs the named test, expects a failure, and
reverts (`git checkout -- <file>`):
- M1: AWS `iconPath` → `javascript.svg` (AC-003-04 must fail).
- M2: swap NestJS and Node.js in `skills.ts` (AC-003-06 must fail).
- M3: `contact.title` EN "Full-Stack" (AC-003-01 and AC-003-03 must fail).
- M4: drop "Jest" from `skills.ts` (AC-003-05 must fail).
- M5: `ThemeIcon` usage with `iconPathDark` ignored in the grid (AC-003-07 must fail).

### 6.4 Validation focuses (parallel, write to `scratchpad/validation-<focus>.md`)
compliance (spec, copy, BR-006, docs tasks) · e2e (AC-003-10 on build + preview, EN/ES,
dark/light, 360/1280) · quality-security (tests, mutation, lint rules, no secrets, no new
dependency). One reviewer consolidates into `validation.md`.

## 7. New dependencies (justification per Art. 10)
None. The 4 icons are copied files (CC0), as in spec 001. No `package.json` change.

## 8. Risks and mitigations
| Risk | Mitigation |
|---|---|
| R-1 A future DEBT-023 fix (decorative `alt=""`) breaks AC-003-07's `getAllByAltText` query | Accepted; that spec updates the test (it changes the same chips). Noted in the test's JSDoc |
| R-2 Copy pinned literally in tests makes a later wording tweak need a spec change | Intended (Art. 9, spec-anchored) |
| R-3 Compact chips land below the 550–650 px target (478–553 px) | Under the hard limit; D-1 asks Hernán to accept |
| R-4 New icons look different from the 3 existing color logos | Logged as DEBT-029 (T-07); fix in spec 004 or later |
| R-5 DEBT-010 grows to ~54 elements under reduced motion | Recorded (T-07, AC-003-10); fixed in spec 004 |
| R-6 A Simple Icons file changes upstream | Pinned version URL `@16.37.0`; files committed |
| R-7 Parallel agents break `node_modules` (MEMORY) | Commit-producing tasks run one at a time; [P] is logical only |

## 9. New or affected ADRs
None. ADR-0003 (pre-rendering) is respected: no browser globals at render. ADR-0004 not
touched.

## 10. Decisions for Hernán at G-Plan
| ID | Decision | Options | Recommended |
|---|---|---|---|
| D-1 | The measured compact grid is 553 px (with a 15 px desktop scrollbar) and 478 px (no scrollbar, as on a phone) at 360 px: at or below the ~550–650 px target, under the 700 px limit | A: accept `text-xs px-3 py-1.5` + `gap-2` as decided in CL-03. B: keep `gap-3` below `sm` to land closer to the target (the reviewer measured 650 px with the 15 px scrollbar for `text-xs px-3 py-1.5` alone, CL-03) | **A**: shorter is better for a recruiter on a phone; 700 px is the limit, 550–650 was an estimate. **Resolved 2026-11-29 (G-Plan, Hernán): A** — `text-xs px-3 py-1.5`, `gap-2` below `sm`; 478 px phone / 553 px with scrollbar, limit 700 px |
