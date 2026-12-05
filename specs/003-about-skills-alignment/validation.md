# Validation — Spec 003 (consolidated) · Cycle 1/3

**Consolidated verdict: APPROVED.** None of the three focuses raised a BLOCKER or MAJOR finding.
Hernán approved four post-validation items on 2026-11-29: C-01 and C-04 (compliance), QS-02
(quality-security) and E-1 (e2e). They are fixed in T-10 `804c5fd` and T-11 `53a0fc4`, and the
reviewer re-verified them below. Each other suggestion is deferred and has a destination.
Consolidated by the compliance reviewer on 2026-11-29 (local, UTC-5) at HEAD `53a0fc4` (GENESIS
§C.3).
Self-correction cycles used: **1 of 3**.

| Focus | Verdict (HEAD `5a911e4`) | After cycle 1 (HEAD `53a0fc4`) | Findings |
|---|---|---|---|
| Compliance | APPROVED | APPROVED | 1 MINOR (C-01, fixed); 4 SUGGESTION (C-04 fixed; C-02, C-03 deferred; C-05 info) |
| e2e | APPROVED | APPROVED | 1 MINOR (E-1, fixed in docs); 2 SUGGESTION (E-2, E-3 deferred) |
| Quality-security | APPROVED | APPROVED | 0 new MINOR (C-01 confirmed); 4 SUGGESTION (QS-02 fixed; QS-01, QS-03, QS-04 deferred) |

**Range.** `origin/main...HEAD` on `feat/003-about-skills-alignment`:
- Spec commits: `f4a3451` (G-Spec), `b9a440f` and `81113d0` (plan, tasks, G-Plan).
- Tasks T-01 … T-08: `fa9d738` … `5a911e4`.
- Post-validation: `4aeb062` (T-10 / T-11 added to tasks.md), `804c5fd` (T-10), `53a0fc4`
  (T-11).

The branch is not pushed and there is no PR yet. Local `main` is behind `origin/main`, so the
diff base used is `origin/main` (`2d13178`); see C-05.

**Key evidence.**
- **AC-003-11, local half (HEAD `5a911e4`):** `format:check`, `lint`, `typecheck`, `test` (24
  files, **317 / 317**) and `build` all exit 0 (e2e and quality-security). The CI half waits
  for the PR.
- **Re-check after T-10 / T-11:** `lint`, `format:check` and `typecheck` exit 0 at `53a0fc4`.
  The two changed test files pass, 15 / 15 (see "Cycle 1 re-verification").
- **NFR-002:** initial JS **98.22 kB gzip**, CSS 4.44 kB, `AboutSection` chunk 1.61 kB. The
  budget is < 106.28 kB, so this passes (+0.18 kB over the 98.04 kB baseline). `skills.ts` is
  only in the lazy `AboutSection` chunk.
- **AC-003-10:** on build + preview (Chromium), 8 combinations (360 / 1280 × dark / light ×
  EN / ES). 288 / 288 chip checks pass. Grid height at 360×640: 552.9 px (15 px scrollbar)
  and 478.1 px (none); both are ≤ 700 px. The light hover is 3.14:1, as computed. The console
  shows only the Turnstile 110200 error.
- **BR-006:** the profile README is still at `20ff39c`. K-01 … K-06 match spec §7 byte for
  byte (12 / 12). The 36 labels equal the 36 README badges.
- **Mutations:** the planned M1 … M5 are all killed; the extra M6 … M9 are killed. M10 (chip
  step) survives, as designed: NFR-004 is verified by review (CL-15).

**Open items (not findings) → G-Merge.** See "G-Merge items" at the end:
- T-09 traceability;
- CI `frontend` green on the PR;
- no droplet deploy (no `api/` change).

---

## Cycle 1 re-verification (2026-11-29, HEAD `53a0fc4`)
Each fix was checked against `git diff 5a911e4..HEAD` and the files themselves, not against the
commit messages. The diff touches 6 files: `docs/roadmap.md`, `AboutSkillsGrid.test.tsx`,
`skills.test.ts`, `clarifications.md`, `spec.md` and `tasks.md`. Each is in the "Files" list of
T-10 or T-11. Hernán's dated approval is recorded in `tasks.md` ("approved by Hernán
2026-11-29, post-validation"; coordinator Procedure 5).

All 3 commits follow Conventional Commits (`[003]`, `[T-10]`, `[T-11]`) and carry the
attribution trailer.

| Finding | Severity | Fix | Check (evidence) | Status |
|---|---|---|---|---|
| C-01: AC-003-07 counts taken from `skills`, not the DOM | MINOR | `804c5fd` (T-10) | `AboutSkillsGrid.test.tsx` "AC-003-07 the rendered grid holds exactly 36 chips and 72 chip images". It takes the grid as the parent of the first chip and asserts `grid.children` has length 36 and `within(grid).getAllByRole("img")` has length 72. A stray chip or image now fails the test. T-10 evidence: one extra chip makes this test red. `npm test --prefix frontend -- src/components/sections/AboutSkillsGrid.test.tsx src/data/skills.test.ts` → 2 files, **15 passed** | ✅ Fixed |
| QS-02: light "no fill" check could pass vacuously | SUGGESTION | `804c5fd` (T-10) | `skills.test.ts:112-113`: `expect(light.svgTag).toMatch(/^<svg\b/)` and the same for `dark`, before the `fill` assertions. T-10 evidence: removing the `<svg>` tag from `jest.svg` makes the new assertion fail | ✅ Fixed |
| E-1: DEBT-010 count "54" depends on the scroll path | MINOR | `53a0fc4` (T-11) | `docs/roadmap.md` DEBT-010 now says: 54 is an upper bound that depends on the scroll path; the T-07 four-section method gave 18 twice in validation; the cause is the `once: false` replay (`REPLAY_VIEWPORT`); with the grid in view, 0 About elements are offset; spec 004 rewords the debt. The T-07 Evidence line in `tasks.md` is corrected to match | ✅ Fixed (docs); rewording and fix → spec 004 |
| C-04: regex backslash lost in docs | SUGGESTION | `53a0fc4` (T-11) | `clarifications.md` CL-11 row and the `spec.md` v1.3 change-log row now read `/full[\s-]?stack/gi` | ✅ Fixed |

### Deferred (with destination)
| Finding | Severity | Destination |
|---|---|---|
| C-02: in-group order of `README_TECH_STACK` lines 78 and 80 is the §6 order, not the README order | SUGGESTION | Spec 004 test hygiene (reorder the two literals; set equality is unaffected) |
| C-03: AC-003-08 checks only `skills[0]` as the "unchanged" label | SUGGESTION | Spec 004 test hygiene (optionally check all 36 nodes) |
| QS-01: the `SwitchToSpanish` helper is copied in 5 test files | SUGGESTION | Spec 004: extract it to `src/test/` |
| QS-03: redundant `toHaveTextContent` next to the exact `textContent` check in `ContactSection.test.tsx:34` | SUGGESTION | Spec 004 test hygiene, with QS-01 |
| QS-04: new-icon test does not assert the absence of active SVG content | SUGGESTION | Spec 004, with DEBT-029 (the icon replacement touches the same files) |
| E-2: axe not run (CDN injection blocked; manual a11y pass done) | SUGGESTION | Spec 004: axe as a dev dependency in the e2e suite (already planned) |
| E-3: chip hover color settles after > 800 ms although the transition is 200 ms | SUGGESTION | Spec 004, with DEBT-027 (same chip hover) |
| C-05: local `main` behind `origin/main` | info | Done: fast-forwarded to `2d13178` before the PR and to `25b6536` after the merge |

---

## Focus: compliance (HEAD `5a911e4`, re-verified at `53a0fc4`)
Read-only reviewer: no build and no server.

### Commands run (evidence)
| Command | Result |
|---|---|
| `npm run lint --prefix frontend` / `typecheck` / `format:check` | exit 0 / exit 0 / "All matched files use Prettier code style!" (again at `53a0fc4`: 0 / 0 / 0) |
| `npm test --prefix frontend -- src/i18n/dictionaries.test.ts src/data/skills.test.ts src/components/sections/{AboutSection,AboutSkillsGrid,ContactSection,HeroSection}.test.tsx` | 6 files, **48 passed** (hero tests unchanged and green) |
| `gh api repos/hervid2/hervid2/readme -H "Accept: application/vnd.github.raw"`; latest commit | `20ff39c` (2026-11-20T22:21:31Z); lines 5, 9, 19, 21, 78–88, 90 and 107 match spec §5 |
| Node script: each K-01 … K-06 EN / ES cell of spec §7 searched as a literal in `en.ts` / `es.ts` | 12 / 12 found byte for byte |
| `curl …/simple-icons@16.37.0/icons/<slug>.svg \| cmp` (vercel, railway, jest, postman) | 4 / 4 light files identical; 4 / 4 dark files = light + `fill="white"` |
| `grep -rniE "full[- ]?stack\|U\.S\.\|Estados Unidos y Canad"` (non-test files in `frontend/src`, `index.html`) | Only `App.tsx:24,35` and `index.html:8,12`, out of scope (spec §8.3 D-1 → spec 005) |

### Findings
| ID | Severity | File:line | Finding | Status |
|---|---|---|---|---|
| C-01 | MINOR | `AboutSkillsGrid.test.tsx:24-26, 45-49` | The "exactly 36 chips" and "72 images" counts were derived from `skills`, not from the DOM | ✅ `804c5fd` |
| C-02 | SUGGESTION | `skills.test.ts:537-544` | README groups for lines 78 and 80 are in §6 hero-first order, not README order | ⏭ spec 004 |
| C-03 | SUGGESTION | `AboutSection.test.tsx:224,230` | "Skill labels unchanged" is checked on one label (matches the plan) | ⏭ spec 004 |
| C-04 | SUGGESTION | `clarifications.md` CL-11; `spec.md` v1.3 log | `/full[s-]?stack/gi`: backslash lost | ✅ `53a0fc4` |
| C-05 | SUGGESTION (info) | local `main` | `be51101` is behind `origin/main` `2d13178`, so `main...HEAD` also lists 5 OQ-005 files from PR #12 | Coordinator |

### Scope and constitution
| Check | Result |
|---|---|
| FR-018: location and market in About and Contact; skills ⊇ hero stack ∪ {Prisma} | Met (K-03; K-04 + K-05, D-11; AC-003-05) |
| FR-009: icon + label, dark variant | Met in data and DOM (AC-003-04, AC-003-07); variant shown per theme confirmed by AC-003-10 |
| BR-006 | No contradiction. K-02 "the main branch" (CL-06) and "every day" carry the same facts as README l.21. "LATAM" is the l.9 form (D-7). "Santander" is dropped (D-6). No added figure (CL-16). README l.90 is excluded (OQ-003-10) |
| Diff ⊆ plan §2 (+ T-10 / T-11 approved files) | Yes; no file outside the plan. Not touched, as planned: `techIcons.ts`, `ThemeIcon.tsx`, `App.tsx`, `index.html`, the hero, `api/` |
| One task, one commit; Conventional Commits | T-01 `fa9d738`, T-02 `0984cf9`, T-06 `7f546d7`, T-03 `ee30478`, T-04 `4bf48b8`, T-05 `0fec3af`, T-07 `924ff6d`, T-08 `5a911e4`, T-10 `804c5fd`, T-11 `53a0fc4`. Each has an id and the trailer |
| JSDoc, ≤ 100 chars, ≤ 40 lines per function, named exports | ESLint green. Long lines appear only in `i18n/**` / `data/**` strings (`ignoreStrings` override, ASM-000-01) |
| i18n, tokens, class order, no hardcoded colors | Portrait alt moved into the dictionaries. Chip classes change only Tailwind scale utilities, with responsive variants last. No new color or token, and no hex in the new SVGs |
| tasks.md Evidence | Lines for T-01 … T-08, T-10 and T-11, with commands, results and mutation proof ("(this commit)", spec 002 convention) |
| Clarifications CL-01 … CL-18 | All applied. CL-12 is covered by e2e. The CL-13 traceability part is T-09 at G-Merge. The CL-11 doc typo is fixed (C-04) |
| Docs | Roadmap DEBT-010 (after T-11), DEBT-027 (skill chips 3.14:1) and DEBT-029 (Open, spec 004 or later) are correct. ui-brief: UI-04 FR-018 at l.26, "UTC-5 (About, Contact)" at l.68 |

### Verdict
**APPROVED**: 0 BLOCKER, 0 MAJOR, 1 MINOR (fixed), 4 SUGGESTION.

---

## Focus: e2e (HEAD `5a911e4`; built site)
### Environment
- **Built site:** `npm run build --prefix frontend` then `npm run preview --prefix frontend --
  --port 4190 --strictPort` (PID 17120). Not `npm run dev`.
- **Browser:** Playwright MCP, Chromium, headed.
- **Clean-up:** the preview was stopped by PID; the port shows no listener afterwards. The
  browser was closed.
- **Screenshots:** in the e2e reviewer's session scratchpad, `validation-003\`. The list is
  below.

### AC-003-10: 8 combinations (stored theme and language, reload, scroll to load lazy icons)
| Combo | K-01..03 exact, after portrait | K-06 | K-04 / K-05 | Chips correct | Grid h (rows) | Chip font · pad · gap | Scrollbar | H-overflow |
|---|---|---|---|---|---|---|---|---|
| 360 dark EN / ES | yes | EN / ES | yes | 36 / 36 each | 552.9 px (15) | 12px · 6/12 · 8px | 15 px | no |
| 360 light EN / ES | yes | EN / ES | yes | 36 / 36 each | 552.9 (15) | 12px · 6/12 · 8px | 15 | no |
| 1280 dark EN / ES | yes | EN / ES | yes | 36 / 36 each | 234.9 (5) | 14px · 8/16 · 12px | 14 | no |
| 1280 light EN / ES | yes | EN / ES | yes | 36 / 36 each | 234.9 (5) | 14px · 8/16 · 12px | 14 | no |

A chip counts as "correct" when all of these hold:
- the label equals §6 at that index;
- exactly one image has computed `display` ≠ `none`;
- that image's `src` is `iconPathDark ?? iconPath` (dark) or `iconPath` (light);
- its `naturalWidth` is > 0.

288 / 288 checks pass. This covers Spring Boot and JavaScript (light-only files on dark chips)
and the 4 new icons.

**Other runs**
- **360×640 with no scrollbar** (`isMobile`, `hasTouch`, DPR 2): grid 478.1 px, 13 rows, 0
  overflowing elements.
- **Contrast (1280×720):**
  - dark at rest: 10.64:1;
  - light at rest: 7.63:1;
  - light hover: **3.14:1**, as computed (D-9, DEBT-027).
- **Language switch:** the same `#about` node keeps a marker property and there is no reload
  (EN → ES → EN). K-04 ES is shown. The labels are unchanged. `portfolio-language = "es"` is
  stored.
- **Reduced motion:** the content is present. With the grid in view for 4 s, chip opacity is
  1 / 1 and 0 About elements are offset. DEBT-010 count: see E-1.
- **Console:** every error is a Cloudflare challenge 400 or a Turnstile 110200 warning (the
  known localhost error, CL-12). There are 0 other errors.
- **Manual a11y pass (axe blocked, E-2):**
  - one `h1` on the page;
  - About headings are `h2` → `h3`;
  - all 73 images have a non-empty alt (redundancy logged as DEBT-023);
  - Contact headings are `h2` = K-04 → `h3`;
  - 0 unlabeled inputs and 0 duplicate ids.
- **Screenshots:**
  - `about-{360,1280}-{dark,light}-{en,es}.png` (8);
  - `contact-title-{360,1280}-{dark,light}-{en,es}.png` (8);
  - `grid-viewport-1280-{dark,light}.png`;
  - `grid-mobile-360-noscrollbar-dark-en.png`;
  - `reduced-motion-1280-dark-en.png`.

### Findings
| ID | Severity | Where | Finding | Status |
|---|---|---|---|---|
| E-1 | MINOR | `docs/roadmap.md` DEBT-010; `tasks.md` T-07 evidence | "54" depends on the scroll path. The T-07 method gave 18 twice; a full slow walk gave 54. The cause is the `once: false` replay, not entries that "never finish" | ✅ `53a0fc4` (docs); rewording → spec 004 |
| E-2 | SUGGESTION | AC-003-10 axe item | Injecting axe-core from cdnjs was denied by the permission classifier; a manual pass was done instead, as the AC allows | ⏭ spec 004 (axe as dev dependency) |
| E-3 | SUGGESTION | `AboutSkillsGrid.tsx` chip class | The hover color settles after > 800 ms (the transition is 200 ms), probably an interaction with motion's inline styles; cosmetic | ⏭ spec 004 with DEBT-027 |

### Verdict
**APPROVED**: 0 BLOCKER, 0 MAJOR, 1 MINOR (fixed), 2 SUGGESTION.

---

## Focus: quality-security (HEAD `5a911e4`)
### Runs
| Check | Result |
|---|---|
| `format:check`, `lint`, `typecheck` | exit 0 |
| `npx vitest run --coverage` | 24 files, **317 / 317**. All changed source files are at 100 % (statements, branches, functions, lines): `AboutBio`, `AboutSkillsGrid`, `AboutSection`, `ContactSection`, `skills.ts`, `en.ts`, `es.ts` |
| `npm run build` | exit 0. `index-*.js` 98.22 kB gzip; `AboutSection` 1.61 kB; `ContactSection` 2.13 kB; CSS 4.44 kB |
| `npm audit --omit=dev --prefix frontend` | 0 vulnerabilities. `package.json` and the lockfile are identical to main (no new dependency, Art. 10) |
| Secrets grep on added lines | Only false positives. `.env` is git-ignored and untracked |

### Security and performance
- **New SVGs (8 files):** 0 hits for script, `on*=` handlers, `href` / `xlink`, `<use>`,
  `<image>`, `url(`, `<style>`, `javascript:`, `data:`, entity or doctype declarations,
  `<foreignObject>` and `<a>`. Each file holds only `<svg>`, `<title>` and one `<path>`. The
  icons are loaded through `<img>`, where SVG scripts never run.
- **OWASP:** static content only. No input handling, no network call, no
  `dangerouslySetInnerHTML`, no browser globals at render (ADR-0003).
- **Bundle:** `skills.ts` is only in the lazy chunk. The 68 icon files referenced are about 91
  kB uncompressed; the 8 new files add 10.0 kB. All icons load with `loading="lazy"`.

### Mutation spot-checks (plan §6.3)
| # | Mutation | Result |
|---|---|---|
| M1 | AWS `iconPath` → `javascript.svg` | Killed (2 failed, AC-003-04) |
| M2 | swap Node.js / NestJS | Killed (AC-003-06) |
| M3 | EN `contact.title` "Full-Stack" | Killed (AC-003-01, AC-003-03) |
| M4 | drop Jest | Killed (5 failed: AC-003-04, -05, -06, -07) |
| M5 | `iconPathDark` not passed in the grid | Killed (AC-003-07) |
| M6 … M9 (extra) | drop `sm:text-sm`; hardcoded EN alt; hardcoded EN contact title; remount on language switch | All killed (AC-003-07, -08, -09, -08) |
| M10 (extra) | chip step 0.015 → 0.03 | Survived, as designed (no AC; NFR-004 checked by review, CL-15) |

### Findings
| ID | Severity | File:line | Finding | Status |
|---|---|---|---|---|
| C-01 | MINOR (known) | `AboutSkillsGrid.test.tsx:25, 49` | Confirmed from compliance | ✅ `804c5fd` |
| QS-01 | SUGGESTION | `AboutSection.test.tsx:22-29`, `ContactSection.test.tsx:18-25` | `SwitchToSpanish` duplicated in 5 test files | ⏭ spec 004 |
| QS-02 | SUGGESTION | `skills.test.ts:76, 108-115` | An empty `svgTag` would pass the light "no fill" check vacuously | ✅ `804c5fd` |
| QS-03 | SUGGESTION | `ContactSection.test.tsx:34-35` | Redundant `toHaveTextContent` | ⏭ spec 004 |
| QS-04 | SUGGESTION | `skills.test.ts:108-115` | No assertion against active SVG content | ⏭ spec 004 (with DEBT-029) |

### Verdict
**APPROVED**: 0 BLOCKER, 0 MAJOR, 4 SUGGESTION.

---

## Acceptance criteria → evidence (AC-003-01 … AC-003-11, HEAD `53a0fc4`)
| AC | Type | Evidence | Status |
|---|---|---|---|
| AC-003-01 | U | `dictionaries.test.ts` "AC-003-01 en/es …": literal K-01 … K-06. Spec cross-check 12 / 12. M3 killed | ✅ Pass |
| AC-003-02 | U | Same file, "AC-003-02": the joined `about` and `contact` groups each contain "Girón, Colombia (UTC-5)" and the EN / ES market phrase | ✅ Pass |
| AC-003-03 | U | Same file, "AC-003-03": no "U.S."; every `/full[\s-]?stack/gi` match is "Full Stack" (non-vacuity guard). M3 killed | ✅ Pass |
| AC-003-04 | U | `skills.test.ts` "AC-003-04": unique ids and labels; every path exists; literal §6 icon table; only `javascript` uses `javascript.svg`; new SVGs have an `<svg>` tag (T-10), no `fill` in light, `fill="white"` in dark, no hex. M1 killed. Light files byte-identical to Simple Icons 16.37.0 | ✅ Pass |
| AC-003-05 | U | Same file, "AC-003-05": 36 hardcoded README labels (`20ff39c`) form the same set as the skill labels; the 9 hero names and Prisma are labels. M4 killed. Live README: 36 / 36 | ✅ Pass |
| AC-003-06 | U | Same file, "AC-003-06": separate ordered literal. M2 killed | ✅ Pass |
| AC-003-07 | C | `AboutSkillsGrid.test.tsx` (4 tests): label order; two images per chip with the right `src`; **36 chips and 72 images counted from the DOM** (T-10); compact classes. M4, M5, M6 killed | ✅ Pass |
| AC-003-08 | C | `AboutSection.test.tsx` (2 tests): EN → ES, K-06 ES accessible name, K-01 … K-03 ES in DOM order after the portrait, same nodes; stored ES on first render. M7 and M9 killed. Confirmed in the browser (e2e run 3b) | ✅ Pass |
| AC-003-09 | C | `ContactSection.test.tsx`: empty Turnstile key (read at render); h2 = K-04 and subtitle = K-05 in EN and ES. M8 killed. Confirmed in the browser (e2e run 1) | ✅ Pass |
| AC-003-10 | M | e2e focus, build + preview: 8 combinations, 288 / 288 chip checks, ≤ 700 px (552.9 / 478.1 px), contrast at rest AA, light hover 3.14:1, reduced motion with content present, console clean except Turnstile 110200, screenshots. axe blocked, manual pass done (E-2). DEBT-010 recorded as an upper bound (E-1) | ✅ Pass (one-off NFR-007 exception, OQ-003-08) |
| AC-003-11 | Regression | `format:check`, `lint`, `typecheck`, `test` 317 / 317 and `build` exit 0 at `5a911e4`. Lint, format and typecheck again at `53a0fc4`, plus the changed tests 15 / 15. Initial JS 98.22 kB gzip (< 106.28 kB). Hero tests unchanged and green | ✅ Pass · CI on PR #13: `frontend`, `api` and Vercel SUCCESS |

## Definition of Done checklist (GENESIS §C.6)
- [x] Every AC-003-01 … 09 has an automated test that asserts what the AC says
- [x] AC-003-10 manual evidence on build + preview (EN / ES, dark / light, 360 / 1280)
- [x] Local pipeline green (`format:check`, `lint`, `typecheck`, `test`, `build`)
- [x] CI `frontend` job green on the PR: PR #13, `frontend`, `api` and Vercel SUCCESS
- [x] FR-018 and FR-009 met; BR-006 copy and the 36 labels consistent with README `20ff39c`
- [x] EN / ES parity (enforced by type; `portraitAlt` in both)
- [x] Diff touches only planned or approved files; one task, one commit; Conventional Commits
      with ids
- [x] Constitution: JSDoc, line and function limits, named exports, i18n, tokens, class order,
      no hardcoded colors
- [x] No new dependency; 0 production vulnerabilities; no secrets; new SVGs free of active
      content
- [x] NFR-002 budget met; icons lazy and outside the bundle
- [x] Mutations M1 … M5 killed
- [x] CL-01 … CL-18 applied
- [x] Docs: roadmap DEBT-010 / 027 / 029, ui-brief
- [x] T-09 `docs/traceability.md` (FR-009, FR-018 rows), confirmed at G-Merge 2026-12-05
- [x] Spec, `traceability.md` and `roadmap.md` set to Implemented at close-out (`chore/003-closeout`)
- [x] Human approval of the merge (G-Merge): Hernán; PR #13 merged 2026-12-05 as `25b6536`
- [x] tasks.md Evidence present for T-01 … T-08, T-10, T-11

## G-Merge items (closed 2026-12-05)
1. [x] **T-09:** `docs/traceability.md` FR-009 → AC-003-04, AC-003-07; FR-018 → AC-003-01 … 11
   (AC-003-10 manual); both confirmed at G-Merge.
2. [x] **PR:** PR #13 merged as `25b6536`; checks `frontend`, `api` and Vercel SUCCESS →
   AC-003-11 Pass.
3. [x] **API:** no `api/` change → no droplet deploy (ASM-003-08).
4. [x] **Production** (coordinator, 2026-12-05, `curl` on
   https://portfolio-hernan-cardona.vercel.app): bundle `assets/index-C4_lqycH.js` contains
   "Girón, Colombia (UTC-5)", "the US, Canada and LATAM", "Estados Unidos, Canadá y LATAM",
   "Open to Remote Full Stack Roles", "Retrato de Hernán David Cardona" and "the main branch";
   no "U.S." and no "Full-Stack". The lazy chunk `AboutSection-CIQOyHFO.js` references the 36
   light tech icons; `vercel`, `railway`, `jest`, `postman` and `generic-tech` SVGs → 200.
5. [x] **Local `main` (C-05):** fast-forwarded to `origin/main` (`2d13178`) before the PR, and to
   `25b6536` after the merge; `chore/003-closeout` starts from `25b6536`.

## Retrospective inputs (for GENESIS §C.9)
Process frictions observed in this validation; proposals need Hernán's approval:
1. **Mutation revert with `git checkout` on a dirty tree.** Plan §6.3 tells the reviewer to
   revert with `git checkout -- <file>`. That is only safe on a clean file and conflicts with
   the reviewer rule against `git checkout`. Spec 002 used an isolated scratch copy. Proposal:
   make the scratch-copy method (or `cmp` against a saved copy) the standard in the plan
   template and in `testing-conventions`.
2. **The DEBT-010 count could not be reproduced with the T-07 method.** The four-section
   `scrollIntoView` path gave 18; only a slow full walk gave 54 (E-1). Proposal: any measured
   count recorded in a debt must state the exact scroll path and be marked as path-dependent
   when the animation replays (`once: false`).
3. **axe injection from a CDN was blocked by the permission classifier** (E-2). Browser a11y
   checks that depend on injecting remote scripts are not reliable in agent sessions.
   Proposal: axe as a pinned dev dependency (spec 004) and served locally.
4. **Worktree isolation failed at session start.** A path-case redirect (`c:` vs `C:`) sent
   the isolated worktree back to the main checkout. Proposal: record in `.harness/` that
   parallel reviewers run in the main checkout as read-only, with a single writer, and use
   normalized absolute paths.
5. **The classifier blocked `git push` from a worktree path.** Pushes must run from the main
   checkout, and only with Hernán's approval. Proposal: document this in coordinator
   Procedure 4 / the G-Merge steps.

## Retrospective (GENESIS §C.9)
1. **Missing or ambiguous instructions:**
   - **Mutation revert on a dirty tree.** Plan §6.3 told the reviewer to revert each mutation
     with `git checkout -- <file>`. That discards any uncommitted change in the file and
     contradicts the reviewer's rule against `git checkout`. No harness file says how to revert
     a mutation safely.
   - **Non-deterministic measurement in a task.** T-07 asked for a DEBT-010 count "after
     scrolling through every section". With the `once: false` replay the result depends on the
     scroll path: 54 in T-07, 18 twice in validation (E-1, fixed in T-11 as an upper bound).
   - **Parallel validation order was implicit.** It worked because the coordinator let e2e own
     the single build / preview and started the quality-security mutations after it; the
     harness does not say so.
2. **Repeated errors:**
   - **Remote script injection blocked.** As in spec 001, axe from a CDN was blocked by the
     permission classifier (E-2); a manual a11y pass replaced it again.
   - **Session tooling.** Worktree isolation failed at session start (`c:` vs `C:` path-case
     redirect back to the main checkout), and `.claude/worktrees/` is not gitignored, so it
     appeared as untracked in every `git status`. `git push` from a worktree path was blocked by
     the classifier, and the `gh` token expired between sessions (HTTP 401) before the PR steps.
3. **What can be made deterministic:** the revert rule for mutations, measurement procedures
   (fresh browser context, fixed viewport, fixed scroll path and waits, or a range over ≥ 3
   runs), the validation order, axe as a local dev dependency, and the ignore rule for
   worktrees. See H-1 … H-8 below (applied 2026-12-05, approved by Hernán).
4. **Correction cycles:** 1 of 3. Validation raised no BLOCKER or MAJOR. Hernán approved four
   post-validation items (C-01, C-04, QS-02, E-1), fixed as T-10 `804c5fd` and T-11 `53a0fc4`
   and re-verified. Every task closed on its first attempt; no limit was reached.

**What worked:**
- Measuring the grid before G-Plan (spec 002 H-1) turned CL-03 into a concrete bound (≤ 700 px)
  that validation confirmed (552.9 / 478.1 px).
- Pinning the approved copy and the README badge set in tests made BR-006 checkable; the
  production bundle check at G-Merge confirmed the same strings.
- Mutation spot-checks M1 … M9 were all killed, and C-01 (counts taken from the data, not the
  DOM) was found by reading the tests against the AC.
- One owner of build / preview (e2e) with quality-security after it avoided the `node_modules`
  lock seen in earlier specs.

**Harness improvements: APPLIED 2026-12-05 (approved by Hernán)** in commit
`chore(harness): apply spec 003 retrospective improvements [003]` on `chore/003-closeout`; Claude
Code adapters regenerated with `node .harness/sync-claude-code.mjs`.
| # | File | Change (status: APPLIED 2026-12-05, approved by Hernán) |
|---|---|---|
| H-1 | `.harness/skills/testing-conventions/SKILL.md` (rule 11) and `.harness/agents/reviewer.md` | Revert a mutation by the inverse edit, or with `git checkout -- <file>` only if `git status --porcelain <file>` was empty before the mutation; never on a dirty file |
| H-2 | `.harness/commands/sdd-plan.md` (step 3) | A plan's mutation spot-checks name the revert method from H-1, never a bare `git checkout` |
| H-3 | `.harness/commands/sdd-tasks.md` (step 2) and `.harness/agents/planner.md` | Every measurement in a task is deterministic (fresh browser context, fixed viewport, fixed scroll path and waits) or is recorded as a range over ≥ 3 runs; counts affected by replaying animations state the path |
| H-4 | `.harness/agents/reviewer.md` (e2e focus) and `docs/roadmap.md` row 004 | No axe injection from a CDN in agent sessions; until spec 004 adds `axe-core` as a pinned dev dependency served locally, record "blocked" plus a manual a11y pass |
| H-5 | `.gitignore` | Add `.claude/worktrees/` |
| H-6 | `.harness/agents/coordinator.md` (Procedure 2) and `.harness/commands/sdd-validate.md` | Do not rely on worktree isolation (path-case redirect); parallel reviewers run read-only in the main checkout with normalized absolute paths, one writer at a time |
| H-7 | `.harness/agents/coordinator.md` (Procedure 4, G-Merge) | Run `gh auth status` before push / PR steps (tokens expire between sessions) and push only from the main checkout path, with Hernán's approval |
| H-8 | `.harness/commands/sdd-validate.md` (step 3) and `.harness/agents/coordinator.md` (Procedure 2) | Parallel validation order: e2e owns the single build / preview; quality-security mutations start after e2e releases it; compliance runs anytime; one reviewer consolidates |
