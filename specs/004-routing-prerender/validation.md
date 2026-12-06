# Validation — Spec 004 (consolidated) · Cycle 3/3 · Implemented

**Final verdict (2026-12-06): IMPLEMENTED.** G-Merge approved by Hernán; PR #15 merged as
`f28de9a`. AC-004-08 verified in production and AC-004-25 CI part green on PR #15 (see
"Post-merge / PR CI" and "G-Merge items"). Cycle 3 was the PR CI (T-18a); T-25a was decided by
Hernán beyond the 3-cycle limit (DEBT-034, spec 005).

**Consolidated verdict at cycle 2: APPROVED, pending AC-004-08 and AC-004-25 (CI part) evidence
and T-33.** No BLOCKER or MAJOR finding is open. Cycle 1 (HEAD `cdad758`) ended CHANGES
REQUIRED because of one MAJOR (QS-01, confirmed from e2e E-1). Hernán approved two fixes on 2026-12-06 ("sí, adelante
con las dos"): T-20a `8829ac1` (QS-01 / E-1) and T-12a `3511a81` (QS-02). The quality-security
reviewer re-verified both at `3511a81` (cycle 2) and approved. QS-03, QS-04 and QS-05 are
deferred to T-33 by Hernán's decision (2026-12-06).

- **Spec:** `specs/004-routing-prerender/spec.md` v0.3 (G-Spec 2026-12-05; amended 2026-12-05,
  F-T16-1). **Plan:** `plan.md` (G-Plan 2026-12-05).
- **Branch:** `feat/004-routing-prerender`. **HEAD:** `3511a81`. Not pushed; no PR yet.
- **Date:** 2026-12-06. Consolidated by the reviewer (GENESIS §C.3) from the three focus reports.
- **Self-correction cycles used: 2 of 3** at consolidation; **3 of 3** after the PR CI (T-18a),
  and T-25a beyond the limit by Hernán's decision (see "Post-merge / PR CI").

| Focus | Cycle 1 (HEAD `cdad758`) | Cycle 2 (HEAD `3511a81`) | Findings |
|---|---|---|---|
| Compliance | APPROVED | APPROVED (delta: 2 test / check files + `tasks.md`) | 4 MINOR (C-01 G-Merge preconditions; C-02 accepted; C-03 → T-33; C-04 → G-Merge); 5 SUGGESTION (C-05 … C-09 accepted) |
| e2e | APPROVED | APPROVED (no production file changed; e2e 60 / 60 re-run in cycle 2 by quality-security) | 1 MINOR (E-1, fixed by T-20a); 4 SUGGESTION (E-2 accepted; E-3, E-4 info; E-5 → T-33) |
| Quality-security | **CHANGES REQUIRED** (QS-01 MAJOR) | APPROVED | 1 MAJOR (QS-01, fixed); 4 MINOR (QS-02 fixed; QS-03, QS-04, QS-05 → T-33); 5 SUGGESTION (QS-S1 … S4 open; QS-06 → T-33) |

**Range.** `main..HEAD`: 45 commits. 7 `[004]` spec commits before implementation; T-01 … T-32
with the lettered approvals T-09a, T-13a, T-14a; the `[004]` spec v0.3 amendment `424433c`;
the post-validation tasks T-20a `8829ac1` and T-12a `3511a81`. Every subject is a Conventional
Commit with a `[T-NN]`, `[T-NNa]` or `[004]` id and carries the attribution trailer.

**Key evidence.**
- **Local pipeline (cycle 2, HEAD `3511a81`):** `format:check`, `lint` (0 warnings),
  `typecheck`, `build` exit 0. `npm test --prefix frontend` 3 runs in a row: 36 files,
  **416 / 416** each (36.6 / 41.1 / 37.6 s); AC-003-08 "switching" 2559 / 1722 / 1698 ms.
  `check:prerender` **77 / 77**. `npm run e2e --prefix frontend` **60 / 60**.
- **e2e (cycle 1, HEAD `cdad758`):** full suite twice, 60 / 60, 0 flaky (axe 16, contrast 8,
  firstPaint 4, hydration 6, modals 22, notFound 4). `curl` on the preview: `/` 200 with the
  pre-rendered content; `/does-not-exist` and `/a/b/c` **404** with the not-found page and
  `noindex`.
- **NFR-001 (AC-004-15):** `baseline.md` §7, median LCP **2488 ms** ≤ 2500 (before 7157 ms),
  CLS 0.000, LCP element the hero `h1` 5 / 5. Margin 12 ms; runs bimodal (DEBT-031).
- **NFR-002 (AC-004-16):** initial JS **99.20 kB gzip** < 106.28 kB; Portfolio 9.88, About 1.62,
  Contact 2.14 kB gzip as separate lazy chunks.
- **Security:** 0 production advisories in `frontend`; dev audit identical to `main`; no secret
  in `dist/` or `dist-ssr/`; build passes with no `.env`; no injection in the boot script or the
  template; no path traversal in the preview 404 plugin.
- **Mutations:** cycle 1 M1 … M5 (M1 caught only by unit tests → QS-02); cycle 2 M1 killed by
  `check:prerender`, AC-003-08 remount on the last skill killed.

**Open items (not findings) → G-Merge.** AC-004-08 (Vercel preview after Hernán pushes, then
production), AC-004-25 CI part (PR run), T-33, FR-023 priority confirmation, `MEMORY.md` at phase
close. No `api/` change, so no droplet deploy.

---

## Cycle 2 re-verification (2026-12-06, HEAD `3511a81`)
Scope: `git diff cdad758..HEAD`, 3 files: `frontend/src/components/sections/AboutSection.test.tsx`,
`frontend/src/utils/prerenderOutput.check.ts`, `specs/004-routing-prerender/tasks.md`. No
production file changed. Both tasks carry Hernán's dated approval in `tasks.md` (task lines 194
and 344, change-log rows 2026-12-06; coordinator Procedure 5).

| Finding | Severity | Fix | Check (evidence) | Status |
|---|---|---|---|---|
| QS-01 / E-1: AC-003-08 "switching EN to ES" made ~75 whole-document queries and timed out once (8.3 s vs 5 s) in a required check | MAJOR | `8829ac1` (T-20a) | `collectSkillChips(section)`: one `querySelectorAll("*")` over `#about`; exactly 1 element per label before and after, `toBe` identity per index. 3 full runs 416 / 416, test 1.7–2.6 s (was 3.1–4.0 s unloaded, one 8.3 s timeout). No timeout change. Reviewer mutation: last skill (`llmtoolcalling`) keyed `skill.id + language` → 1 failed / 2; reverted, 2 / 2 | ✅ Fixed |
| QS-02: content check passed a streamed document with unresolved Suspense boundaries (spec E2) | MINOR | `3511a81` (T-12a) | New describe "AC-004-06 no unresolved Suspense boundary in the built HTML (E2)", one `it` per route; markers `<template id="B:`, `hidden id="S:`, `$RC(`, `enDictionary.common.loading`. Mutation M1 (`onAllReady` → `onShellReady`), rebuild → `check:prerender` 1 failed / 76: `route "home" has unresolved Suspense markup …`; reverted, 77 / 77 | ✅ Fixed |

### Deferred and accepted (with destination)
| Finding | Severity | Destination / decision |
|---|---|---|
| C-01: AC-004-08 and AC-004-25 CI part have no evidence yet | MINOR | Closed 2026-12-06: AC-004-08 in production, AC-004-25 on PR #15 CI ("Post-merge / PR CI") |
| C-02: T-09 and T-16 commits amended (unpushed, `tasks.md` only) | MINOR | Accepted; retrospective input |
| C-03: `plan.md:2` cites spec v0.2; T-21 Verify uses `git check-ignore -q` with two paths; T-33 file list lacks `plan.md` / `tasks.md` | MINOR | T-33 (or a `[004]` spec commit) |
| C-04: FR-023 priority set to Must (CL-13 suggested Could / Should) | MINOR | Keep Must; Hernán confirms at G-Merge |
| QS-03: dev audit 18 advisories (same as `main`), DEBT-009 lists only 7 | MINOR | T-33 (Hernán 2026-12-06): refresh DEBT-009 |
| QS-04: `api/src/app.test.ts` `beforeAll` cold-start timeout, 2 / 6 runs (pre-existing, `api/` untouched) | MINOR | T-33 (Hernán 2026-12-06): log a debt |
| QS-05: preview 404 only with `Accept: text/html`; plain `curl` gets 200 | MINOR | T-33 (Hernán 2026-12-06): document the `Accept` header |
| QS-06: T-33 text does not yet list QS-03 / 04 / 05 | SUGGESTION | T-33: add the three items to its description and Verify |
| E-2: `break-all` wraps demo passwords mid-token at 360 px | SUGGESTION | Accepted as is (demo values; copy and `select-all` available) |
| E-5: LCP margin 12 ms; LCP debt not yet in `docs/roadmap.md` | SUGGESTION | T-33: add DEBT-031 (id named by Hernán; the plan's D-3 option B mention was rejected, so no roadmap clash) |
| C-05 … C-09, E-3, E-4, QS-S1 … QS-S4 | SUGGESTION | Accepted / open for later specs (see the focus tables) |

---

## Post-merge / PR CI (2026-12-06, PR #15)
The first CI runs on PR #15 (Linux runner) found two problems that the local Windows runs did
not. Both fixes carry Hernán's dated approval in `tasks.md` (coordinator Procedure 5).

| Task | Commit | Trigger (CI) | Fix | Evidence | Cycle |
|---|---|---|---|---|---|
| T-18a | `8d5c51d` | `e2e`: horizontal scroll at 360 px on `/`; the Linux fallback font (DejaVu Sans) is wider than Segoe UI, because the brand fonts are never loaded (DEBT-033) | `Navbar.tsx` header row `flex-wrap gap-x-3 gap-y-2 md:flex-nowrap`; durable guard AC-004-11 (g) in `hydration.spec.ts` with a wide fallback font injected | Red first on the pre-fix build; mutation (`flex-wrap` removed) red, reverted; 416 / 416, 77 / 77, e2e 62 / 62; 16 / 16 browser matrix with scrollWidth = viewport | 3 of 3 (Hernán: "sí, apruebo T-18a y DEBT-033, opción A") |
| T-25a | `fb36a91` | `e2e` run 47689943362: 6 video-dialog cases "Tab into the player, Shift+Tab back to Close, {Esc \| close button \| backdrop} closes" (360×640, 1280×720) fail with "Received: inactive" (2 failed, then 4 on rerun); pass on Windows | `test.fixme(!!process.env.CI, "DEBT-034: …")` on those 6 cases only; no production code | `CI=` → 22 / 22; `CI=1` → exactly 6 skipped, 16 passed | Beyond the limit: option C decided by Hernán 2026-12-06; root cause and lifting the skip in spec 005 (DEBT-034) |

**Correction cycles:** 3 of 3 used (cycle 1 validation → T-20a, T-12a; cycle 2 re-verification;
cycle 3 PR CI → T-18a). T-25a went beyond the limit by Hernán's explicit decision (GENESIS
Supreme Law 8: escalated, not self-corrected).

**Final CI on `fb36a91`** (run 47691803445): `frontend` (with the content check), `api`, `e2e`
(60 run, 6 skipped on CI per DEBT-034) and Vercel all green → AC-004-25 CI part Pass.

**Production (coordinator, 2026-12-06)** after the Vercel production deployment completed at
19:35:50 UTC, on https://portfolio-hernan-cardona.vercel.app (option A: the Vercel preview is
behind Vercel Authentication, so AC-004-08 is judged on production):
- `/` → 200, `data-route="home"`, `h1` "Hernán David Cardona", "My Portfolio", "About Me" and
  the project titles in the raw HTML; 0 "Loading..."; one meta description; `<html lang="en">`;
  no `noindex`.
- `/does-not-exist` → 404 `text/html`, `data-route="notFound"`, `h1` "Page not found", `noindex`
  present. `/404.html` → 200 with the not-found page and `noindex`. `/favicon.svg` → 200.
- Browser (Playwright 1.65.1 Chromium) at 360 and 1280: titles correct, no horizontal scroll,
  0 `pageerror` on `/` and `/does-not-exist` → AC-004-08 Pass.
- API `GET /health` → 200; `api/` unchanged, so no droplet deploy.

---

## Focus: compliance (HEAD `cdad758`; delta to `3511a81` reviewed in cycle 2)
Read-only: git, grep, the GitHub API (profile README `20ff39c`), ESLint and Prettier in check
mode. No build, preview or test run (owned by e2e / quality-security).

### Runs
| Check | Result |
|---|---|
| Commits `main..HEAD` | Conventional + id: 0 nonconforming; attribution in every commit |
| Files vs task lists | Every file in its task's list or a dated lettered approval (T-09a, T-13a, T-14a; later T-20a, T-12a) |
| `npx eslint --max-warnings 0` / `npx prettier --check` on changed files | exit 0 / all formatted |
| New dependencies | dev only, exact: `@playwright/test` 1.65.1, `axe-core` 4.14.1 (D-6 A); no runtime dependency |
| AC-004-24 pattern grep; AC-004-12 CDN grep in `frontend/e2e` | no match; no match |
| AC-004-26: local `SwitchToSpanish` copies; `toHaveTextContent` in `ContactSection.test.tsx` | none; 0 |
| EN / ES parity; copy vs spec §7 | same keys in both; verbatim |
| BR-006 (README `20ff39c`) | tech stack lines 78–88 match `README_TECH_STACK`; no positioning copy changed |
| BR-007 / secrets / hardcoded colors | none added; tokens only |
| `.harness/` vs `.claude/` hunks (T-32) | identical |

### Findings
| ID | Severity | File:line | Finding | Status |
|---|---|---|---|---|
| C-01 | MINOR | `tasks.md:468-469`; spec §10 | AC-004-08 and the AC-004-25 CI part have no evidence yet, as planned | ✅ Closed at G-Merge (2026-12-06) |
| C-02 | MINOR | reflog `4339563 → c5dcaf3` (T-09), `b2e7d1c → 6e35eec` (T-16) | Two unpushed `tasks.md`-only amends; project prefers new commits | ✅ Accepted |
| C-03 | MINOR | `plan.md:2`; `tasks.md:354`; `tasks.md:459-464` | Plan cites v0.2; T-21 Verify command invalid with two paths; T-33 file list incomplete | ⏭ T-33 |
| C-04 | MINOR | `docs/requirements/functional.md` FR-023 | Priority Must (consistent with US-04 Core, roadmap row 004 Must) but never fixed by Hernán | ✅ Confirmed by Hernán 2026-12-06 at G-Merge ("las preguntas que me hiciste las apruebo") |
| C-05 | SUGGESTION | `prerenderOutput.check.ts:30-32` vs `App.tsx:25,40` | Home title / description literals duplicated (AC-004-30 pins them) | ⏭ Spec 005 (head copy to data) |
| C-06 | SUGGESTION | `skills.test.ts:152-172` | README prose transcribed a second time in the test | ✅ Accepted (optional weekly README diff) |
| C-07 | SUGGESTION | `main.tsx:33-38` | `createRoot` fallback for an empty `#root` (dev) not in plan §1.4 | ✅ Accepted (AC-004-02 guards production) |
| C-08 | SUGGESTION | `useModalBehavior.ts:70-79` | `focusin` guard beyond plan wording; spec v0.3 R-11 names it | ✅ Accepted |
| C-09 | SUGGESTION | `frontend/package.json:8` | `build` script line 121 chars (JSON, verbatim from T-10) | ✅ Accepted |

Not a finding: the home `<title>` says "Full-stack Developer" (README: "Full Stack"); pre-existing,
kept until spec 005 (ASM-004-10, ASM-003-04).

### Verdict
**APPROVED**: 0 BLOCKER, 0 MAJOR, 4 MINOR, 5 SUGGESTION.

---

## Focus: e2e (HEAD `cdad758`; built site)
### Environment
- **Built site:** `npm run build --prefix frontend` then `npm run preview --prefix frontend --
  --port 4180 --strictPort`. Not `npm run dev` (one dev probe of the T-10 fallback is labelled
  exploratory).
- **Browser:** Playwright MCP (Chromium) for the first half of the manual pass. After a session
  interruption the MCP server did not reconnect (CONNECT_TIMEOUT); the rest ran with a Playwright
  script on `frontend/node_modules/playwright` 1.65.1 (`scratchpad/manual-pass.cjs`). Hernán
  approved finishing the pass this way on 2026-12-06.
- **Clean-up:** previews and the dev probe stopped by PID; no listener left on 4170–4199, 5173,
  5199. Working tree clean before and after.

### Runs
| Step | Result |
|---|---|
| Build | exit 0; `dist/index.html` 66 652 B (`data-route="home"`), `dist/404.html` 2 511 B (`data-route="notFound"`); initial JS 99.20 kB gzip |
| `check:prerender` | 75 / 75 (77 / 77 after T-12a, cycle 2) |
| `npm run e2e --prefix frontend` ×2 | 60 / 60 each, 0 flaky (~4.5 min each) |
| `curl -H "Accept: text/html"` | `/` 200, title, one meta description, `h1` without inline style, sections present, no "Loading...", no `noindex`; `/does-not-exist` and `/a/b/c` 404 with the not-found page and `noindex`; `/404.html` 200 |
| Manual pass 360 / 768 / 1280 × EN / ES × dark / light | hero `h1` opacity 1; role follows language; `<html lang>` and `theme-light` follow storage; four section ids; one title and one description after hydration; no "Loading..."; no horizontal scroll (all 4 / 4 per viewport) |
| Persistence, not-found page, modals by keyboard, contrast spot | ES + light persist after reload; not-found page in ES with "Volver al inicio" → `/`; credentials and video dialogs trap focus and return it (Esc inside the YouTube iframe not observable, spec v0.3); light card button label `rgb(16, 29, 48)` |
| Console | `/`: Turnstile noise only (400, 110200), no `pageerror`, no React #418 / #423 / #425; `/does-not-exist`: plus the inherent document 404 message (E-4) |

Screenshots (e2e reviewer's scratchpad): `shot-360-light-es-hero.png`,
`shot-360-dark-es-404.png`, `shot-360-dark-es-credentials.png`,
`shot-1280-light-es-credentials.png`, `shot-360-{dark,light}-es-home-fallback.png`.

### Findings
| ID | Severity | File:line | Finding | Status |
|---|---|---|---|---|
| E-1 | MINOR | `AboutSection.test.tsx:74-89` | AC-003-08 test slow enough to time out in a required check (raised to MAJOR as QS-01) | ✅ `8829ac1` (T-20a) |
| E-2 | SUGGESTION | `CredentialRow.tsx:19-22` | `break-all` wraps passwords mid-token at 360 px; readable, no overflow | ✅ Accepted as is |
| E-3 | SUGGESTION | `VideoModal.tsx` (behavior) | Tab before the iframe loads stays on Close; harmless | ℹ No action |
| E-4 | SUGGESTION | `e2e/notFound.spec.ts`, `e2e/axe.spec.ts` | No console guard on the not-found page; the document 404 message is inherent | ℹ Treat as known noise in AC-004-08 |
| E-5 | SUGGESTION | `baseline.md` §7; `docs/roadmap.md` | LCP margin 12 ms; LCP debt (DEBT-031) not yet in the roadmap | ⏭ T-33 |

Informational: below-the-fold content ships with inline `opacity:0` (by design, OQ-004-17);
Turnstile noise on localhost (R-10); the local build had an untracked `frontend/.env` (the
no-`.env` build is evidenced by quality-security's clean clone, T-27 and CI).

### Verdict
**APPROVED**: 0 BLOCKER, 0 MAJOR, 1 MINOR (fixed), 4 SUGGESTION.

---

## Focus: quality-security (cycle 1 HEAD `cdad758`; cycle 2 HEAD `3511a81`)
Mutations in cycle 1 ran in a throwaway clean clone (`npm ci`, no `.env`); in cycle 2 in the main
checkout by inverse edit on clean files (`testing-conventions` rule 11). Main checkout clean at
the end of both cycles; ports free.

### Runs
| Check | Cycle 1 | Cycle 2 |
|---|---|---|
| `format:check`, `lint`, `typecheck` (frontend, api) | exit 0 | exit 0 (frontend) |
| `npm test --prefix frontend` | 1 of 3 runs **failed** (AC-003-08 timeout 8.3 s, loaded machine); 2 runs 416 / 416 | 3 / 3 runs 416 / 416 |
| Coverage | statements 92.4 %, branches 87.32 %, functions 86.46 %, lines 92.4 % (not gated, ASM-011) | — |
| `npm run build --prefix frontend` | exit 0; initial 99.20 kB gzip | exit 0; unchanged |
| `check:prerender` | 75 / 75; clean clone with no `.env` 75 / 75 | 77 / 77 |
| `npm run e2e --prefix frontend` | — (e2e focus) | 60 / 60 (4.2 min) |
| `npm test --prefix api` | 4 / 6 runs green (QS-04, pre-existing) | — |
| `npm audit --omit=dev` | frontend 0; api 2 high (DEBT-019, unchanged) | — |
| `npm audit` (frontend, all) | 18, identical to `main` (QS-03) | — |
| Secrets grep of `.env` values over `dist/`, `dist-ssr/` | only public values (`VITE_*`, public contact email) | — |

### Mutations
| # | Mutation | Result |
|---|---|---|
| M1 (c1) | `entry-server.tsx` `onAllReady` → `onShellReady` | `check:prerender` passed; unit test AC-004-03 failed → QS-02 |
| M1 (c2) | same, after T-12a | `check:prerender` 1 failed / 76 (`home`): killed |
| M2 | `startTransition` removed in `LanguageContext.tsx` | `hydration.spec.ts` 2 failed: killed |
| M3 | `noindex` removed from `NotFoundPage.tsx` | `check:prerender` 1 failed: killed |
| M4a / M4b | `safeStorage.ts` read / write catch removed | 3 failed each: killed |
| M5 | boot script try/catch removed | `themeBootScript.test.ts` 1 failed: killed |
| AC-003-08 remount (c2) | last skill keyed `skill.id + language` | 1 failed / 2: killed |

### Security
Inline theme boot script static (no interpolation); `prerenderTemplate.ts` uses replacer
functions and a closed route union; preview 404 plugin serves only the fixed `dist/404.html`
(traversal probes return 404 or the index, `package.json` never leaks); CI `permissions:
contents: read`, no `pull_request_target`, sound Playwright cache key; new devDependencies exact
and dev-only; axe loaded from `node_modules`.

### Findings
| ID | Severity | File:line | Finding | Status |
|---|---|---|---|---|
| QS-01 | MAJOR | `AboutSection.test.tsx:78, 84-87` | 72 whole-document queries; 1 timeout in 3 runs of a required check | ✅ `8829ac1` (T-20a) |
| QS-02 | MINOR | `prerenderOutput.check.ts:194-207` vs spec E2 | Content check did not fail on unresolved Suspense boundaries | ✅ `3511a81` (T-12a) |
| QS-03 | MINOR | `docs/roadmap.md:39` (DEBT-009) | Dev audit list outdated (18 vs 7 documented; same as `main`) | ⏭ T-33 (Hernán 2026-12-06) |
| QS-04 | MINOR | `api/src/app.test.ts:55-63` | `beforeAll` cold-start timeout, 2 / 6 runs (pre-existing) | ⏭ T-33 (Hernán 2026-12-06) |
| QS-05 | MINOR | `frontend/vite.config.ts:51-53` | Preview 404 only with `Accept: text/html` | ⏭ T-33 (Hernán 2026-12-06) |
| QS-06 | SUGGESTION | `tasks.md:475-480` | T-33 text does not list QS-03 / 04 / 05 yet | ⏭ T-33 |
| QS-S1 | SUGGESTION | `frontend/src/main.tsx:18` | `in` walks the prototype chain; use `Object.hasOwn` | Open |
| QS-S2 | SUGGESTION | `index.html:6`, `useThemeMode.ts:5` | Theme storage key duplicated without a guard test | Open |
| QS-S3 | SUGGESTION | `.github/workflows/ci.yml` | Actions pinned by major tag, not SHA (pre-existing) | Open (later hardening) |
| QS-S4 | SUGGESTION | `prerenderOutput.check.ts:22` | NFR-002 headroom ~7 kB gzip | Open (watch in 005 / 006) |

### Verdict
Cycle 1: **CHANGES REQUIRED** (QS-01). Cycle 2: **APPROVED**: 0 BLOCKER, 0 MAJOR, 3 MINOR
deferred to T-33 by Hernán, 5 SUGGESTION.

---

## Acceptance criteria → evidence (AC-004-01 … AC-004-31, HEAD `3511a81`)
30 active ACs; AC-004-22 is retired (O-4 dropped at G-Spec, ASM-004-12).

| AC | Type | Test(s) / evidence | e2e / run evidence | Status |
|---|---|---|---|---|
| AC-004-01 | U | `src/data/routes.test.ts` (3 `it`) | — | ✅ Pass |
| AC-004-02 | B | `prerenderOutput.check.ts` AC-004-02 ×4 | Build exit 0, both files non-empty `#root`; clean clone with no `.env` 75 / 75 | ✅ Pass |
| AC-004-03 | U (node) | `src/entry-server.test.tsx` (5 `it`) | Killed M1 in cycle 1 | ✅ Pass |
| AC-004-04 | C + B | `HeroSection.test.tsx`; `prerenderOutput.check.ts` ×3 | Raw `dist/index.html`: `h1` text, no inline style on `h1` or ancestors, `lang="en"` | ✅ Pass |
| AC-004-05 | B | `prerenderOutput.check.ts` (one `it` per string: home 61, notFound 3) | `check:prerender` 77 / 77 | ✅ Pass |
| AC-004-06 | U + B | `prerenderContent.test.ts` (5 `it`); T-12a Suspense-marker describe in `prerenderOutput.check.ts` | M1 → `check:prerender` red (cycle 2) | ✅ Pass |
| AC-004-07 | U | `dictionaries.test.ts` (EN / ES literals) | — | ✅ Pass |
| AC-004-08 | M | Vercel preview `curl` + browser load, then production `curl` | Local equivalents pass (preview `curl`, §e2e); production 2026-12-06 (option A, preview behind Vercel Authentication): `/` 200 pre-rendered home, `/does-not-exist` 404 not-found page + `noindex`, `/404.html` 200, browser 360 / 1280 with 0 `pageerror` ("Post-merge / PR CI") | ✅ Pass (production) |
| AC-004-09 | C | `LanguageContext.test.tsx` (`renderToString` + `hydrateRoot` + `onRecoverableError` spy) | M2 killed by `hydration.spec.ts` | ✅ Pass |
| AC-004-10 | C | `NotFoundPage.test.tsx` (2 `it`) | — | ✅ Pass |
| AC-004-11 | E | `e2e/hydration.spec.ts` (2 viewports × none / es / light) | 6 / 6 ×2 runs + cycle 2; manual pass | ✅ Pass |
| AC-004-12 | E | `e2e/axe.spec.ts` (16) with local `axe-core` (`e2e/support/axe.ts`) | 16 / 16, 0 serious / critical; CDN grep empty | ✅ Pass |
| AC-004-13 | E | `e2e/notFound.spec.ts` (2 viewports × 2) | 4 / 4 ×2; `curl` 404; manual pass | ✅ Pass |
| AC-004-14 | E | `e2e/firstPaint.spec.ts` (2 viewports × reduced motion on / off) | 4 / 4 ×2 | ✅ Pass |
| AC-004-15 | M | `baseline.md` §7 (T-27): 5 Lighthouse runs | Median LCP 2488 ms ≤ 2500, CLS 0.000, LCP element `h1` 5 / 5 | ✅ Pass (12 ms margin, DEBT-031) |
| AC-004-16 | B | `prerenderOutput.check.ts` AC-004-16 ×4; `baseline.md` §7 | 99.20 kB < 106.28 kB; 3 lazy chunks | ✅ Pass |
| AC-004-17 | M | `baseline.md` §8 (T-28): fixed path, 3 identical runs | DEBT-010 closed by design; DEBT-030 Open | ✅ Pass |
| AC-004-18 | C + E | `CredentialsModal.test.tsx`, `VideoModal.test.tsx`; `e2e/modals.spec.ts` | 18 tests ×2; manual keyboard pass (Esc inside the iframe excluded, spec v0.3) | ✅ Pass |
| AC-004-19 | C | `LanguageContext.test.tsx` (2 `it`); `lang="en"` in `prerenderOutput.check.ts` | `<html lang>` follows the toggle (manual) | ✅ Pass |
| AC-004-20 | C | `AboutSkillsGrid`, `ProjectCard`, `HeroSection`, `ContactAlternatives`, `ProjectLink` tests | — | ✅ Pass |
| AC-004-21 | E | `e2e/contrast.spec.ts` AC-004-21 (light / dark, 2 viewports) | 4 / 4 ×2 | ✅ Pass |
| AC-004-22 | — | Retired (O-4 dropped at G-Spec) | — | N/A |
| AC-004-23 | C + E | `CredentialsModal.test.tsx`; `e2e/modals.spec.ts` (360 px, EN / ES) | 4 / 4 ×2; manual 360 ES (E-2 accepted) | ✅ Pass |
| AC-004-24 | U + C | `dictionaries.test.ts` K-01 … K-11; `NavbarControls`, `VideoModal`, `HeroSection`, `ContactSection` tests | Pattern grep clean | ✅ Pass |
| AC-004-25 | Regression | Five commands per task (`tasks.md` Evidence); full rerun cycle 2 | Local: green at `3511a81` (416 / 416 ×3, 77 / 77, 60 / 60) | ✅ Pass · CI on PR #15, final run 47691803445 on `fb36a91`: `frontend` (with content check), `api`, `e2e` (60 run, 6 skipped on CI, DEBT-034) and Vercel green |
| AC-004-26 | U | `skills.test.ts` AC-004-26; `AboutSection.test.tsx` AC-003-08 (36 labels, T-20a); shared `src/test/SwitchToSpanish.tsx` | Remount mutation killed (cycle 2) | ✅ Pass |
| AC-004-27 | C | `useThemeMode.test.ts` (2 `it`) | — | ✅ Pass |
| AC-004-28 | U + C | `safeStorage`, `themeBootScript`, `LanguageContext`, `useThemeMode` tests | M4a, M4b, M5 killed | ✅ Pass |
| AC-004-29 | C | `Footer.test.tsx` (2 `it`) | — | ✅ Pass |
| AC-004-30 | U + B | `themeBootScript.test.ts`; `prerenderOutput.check.ts` AC-004-30 ×4 | M3 killed; `curl`: `noindex` only on the 404 | ✅ Pass |
| AC-004-31 | C + E | `ProjectFilterBar.test.tsx`, `ProjectCard.test.tsx`; `e2e/contrast.spec.ts` AC-004-31 | 4 / 4 ×2; spot `rgb(16, 29, 48)` | ✅ Pass |

## Definition of Done checklist (GENESIS §C.6)
- [x] Spec approved (G-Spec), plan approved (G-Plan); v0.3 amendment approved and recorded
- [x] Every automated AC has a test that asserts what the AC says; M ACs AC-004-15 and AC-004-17
      have recorded evidence (`baseline.md` §7, §8)
- [x] Local pipeline green at `3511a81` (`format:check`, `lint`, `typecheck`, `test` ×3, `build`,
      `check:prerender`, `e2e`)
- [x] e2e evidence on build + preview: EN / ES, dark / light, 360 / 768 / 1280; `curl` of the raw
      HTML; screenshots
- [x] Every commit Conventional with an id; one task per commit; attribution present
- [x] Every changed file in its task's list or a dated lettered approval (T-09a, T-13a, T-14a,
      T-20a, T-12a)
- [x] Constitution: JSDoc, ≤ 100 chars per line, ≤ 40 lines per function, named exports, strings
      in i18n, tokens only
- [x] New dependencies only `@playwright/test` 1.65.1 and `axe-core` 4.14.1, exact, dev, approved
- [x] EN / ES parity; BR-006 consistent with README `20ff39c`; BR-007 no third-party data
- [x] No secrets; 0 production advisories; no injection or traversal found
- [x] NFR-001 (median LCP 2488 ms) and NFR-002 (99.20 kB gzip) met
- [x] Docs: glossary, FR-023, UI-09, architecture overview, AGENTS.md, CI guard, harness and
      adapters
- [x] No BLOCKER or MAJOR open (QS-01 fixed in cycle 2)
- [x] AC-004-08: production `curl` + browser load 2026-12-06 (option A: the Vercel preview is
      behind Vercel Authentication)
- [x] AC-004-25 CI part: `frontend` (with content check), `api`, `e2e` and Vercel green on PR #15
      (run 47691803445 on `fb36a91`; 6 video-dialog cases skipped on CI only, DEBT-034)
- [x] T-33 (`6d17bb9`): roadmap row 004 and debt closures, DEBT-031 … DEBT-032, traceability
      FR-012 / FR-023 rows, C-03 and QS-03 / 04 / 05 (QS-06); DEBT-033 (T-18a) and DEBT-034
      (T-25a) added on the PR
- [x] Post-merge / PR CI tasks T-18a `8d5c51d` and T-25a `fb36a91` approved by Hernán and recorded
- [x] FR-023 priority Must confirmed by Hernán (C-04): 2026-12-06 at G-Merge, when he opened
      PR #15: "las preguntas que me hiciste las apruebo" (FR-023 stays Must; roadmap row 004
      "Validated" interim status)
- [x] Spec, `traceability.md` and `roadmap.md` set to Implemented at close-out (`chore/004-closeout`)
- [x] `MEMORY.md` updated at phase close (`chore/004-closeout`)
- [x] Human approval of the merge (G-Merge): Hernán; PR #15 merged 2026-12-06 as `f28de9a`
- [x] No `api/` change → no droplet deploy

## Decisions recorded
| ID | Decision | By / date |
|---|---|---|
| D-2 | Light-theme accent text reaches 4.5:1 with existing tokens: labels and hovers use `text-primary`; the accent stays on border, tint and icon (option A; no new token) | Hernán, G-Plan 2026-12-05 |
| D-3 | Active filter pill (2.99:1) fixed in Core with the D-2 mechanism (option A); option B (axe exclusion with a debt) rejected | Hernán, G-Plan 2026-12-05 |
| T-09a | Guard window-dependent shims in `frontend/src/test/setup.ts` (file outside the plan; Procedure 5) | Hernán 2026-12-05 ("si") |
| T-13a | Keep the card button icons accent-colored in the light theme per D-2 A (`ProjectCardActions.tsx`, `ProjectCard.test.tsx`) | Hernán 2026-12-05 ("A, adelante") |
| T-14a | Decorative `alt=""` on ContactAlternatives and ProjectLink icons (DEBT-023) | Hernán 2026-12-05 ("sobre 14a adelante, si") |
| F-T16-1 → spec v0.3 | Esc inside the cross-origin YouTube iframe is not observable; accepted as a browser limitation (option A); AC-004-18 narrowed for `VideoModal`; A9 and R-11 added; making the iframe non-focusable rejected | Hernán 2026-12-05 ("A, adelante") |
| T-20a, T-12a | Post-validation fixes for QS-01 / E-1 and QS-02 | Hernán 2026-12-06 ("sí, adelante con las dos") |
| QS-03 / 04 / 05 | Deferred to T-33 (not regressions of this branch) | Hernán 2026-12-06 |
| e2e tooling | Manual pass finished with a Playwright script after the MCP server timed out | Hernán 2026-12-06 |
| DEBT-031 | New debt for the thin LCP margin (12 ms, bimodal runs); added to `docs/roadmap.md` in T-33 | Hernán (id); T-33 |
| E-2 | `break-all` on demo passwords at 360 px accepted as is | Accepted at consolidation (2026-12-06) |
| FR-023 | Priority Must, set in T-30 (C-04) | Confirmed by Hernán 2026-12-06 at G-Merge ("las preguntas que me hiciste las apruebo") |
| T-18a | Navbar header row wraps on small screens; DEBT-033 (brand fonts never loaded); AC-004-08 verified in production after merge (option A) | Hernán 2026-12-06 ("sí, apruebo T-18a y DEBT-033, opción A") |
| T-25a | Skip the 6 video-dialog Shift+Tab e2e cases on CI only (option C, beyond the 3-cycle limit); DEBT-034, root cause and lifting in spec 005 | Hernán 2026-12-06 |
| G-Merge | PR #15 merged as `f28de9a` | Hernán 2026-12-06 |

## G-Merge items (closed 2026-12-06)
1. [x] **T-33:** `6d17bb9`, roadmap debts and traceability rows (FR-012, FR-023).
2. [x] **PR:** PR #15 merged as `f28de9a`; final CI run 47691803445 on `fb36a91`: `frontend`,
   `api`, `e2e` (60 run, 6 skipped on CI) and Vercel green → AC-004-25 Pass.
3. [x] **Production:** AC-004-08 Pass on https://portfolio-hernan-cardona.vercel.app (coordinator,
   2026-12-06, after the deployment completed 19:35:50 UTC; evidence in "Post-merge / PR CI").
4. [x] **API:** no `api/` change → no droplet deploy; `GET /health` → 200.
5. [x] **FR-023 priority (C-04):** Must, confirmed by Hernán 2026-12-06 when he opened PR #15:
   "las preguntas que me hiciste las apruebo" (both G-Merge decisions: FR-023 stays Must;
   roadmap row 004 "Validated" interim status).

## Overall verdict
**IMPLEMENTED (2026-12-06).** Validation APPROVED at cycle 2; PR CI fixes T-18a (cycle 3 of 3)
and T-25a (beyond the limit, Hernán's decision); 0 BLOCKER and 0 MAJOR open. AC-004-08 verified in
production and AC-004-25 CI part green on PR #15; FR-023 priority Must confirmed (C-04). Open
after merge: DEBT-031 … DEBT-034 (DEBT-034 in spec 005).

## Retrospective (GENESIS §C.9)
1. **Missing or ambiguous instructions:**
   - **Validation ran on Windows only.** Build, preview, unit and e2e evidence all came from
     Hernán's Windows machine. The first Linux run was PR #15 CI, after validation was APPROVED.
     It found a 360 px horizontal scroll (DejaVu Sans is wider than Segoe UI, because the brand
     fonts are never loaded: T-18a, DEBT-033) and 6 flaky video-dialog Shift+Tab cases (T-25a,
     DEBT-034). No harness rule says on which OS the e2e evidence must run.
   - **Vercel preview protection was not planned for.** AC-004-08 asked for a `curl` on the
     Vercel preview, but the preview is behind Vercel Authentication. The check moved to
     production after merge (option A, decided late in T-18a). G-Plan did not check that an M AC
     can reach its target.
   - **Shared machine during measurements.** One agent ran the whole frontend suite while
     another was measuring; the loaded machine pushed AC-003-08 to an 8.3 s timeout (QS-01 /
     E-1). The validate order (spec 003 H-8) covers build / preview and mutations, not test runs
     during a measurement.
   - **No early write of partial results.** A rate-limit interruption hit mid-validation; the
     reviewer had to rebuild state because its findings were not yet on disk.
2. **Repeated errors:**
   - **Amends despite the "new commit" rule.** T-09 and T-16 amended unpushed `tasks.md`-only
     commits (C-02). The rule lives in the coordinator prompt (Bash tool guidance) but not in
     `implementer.md`.
   - **`$` in a JS `String.replace` replacement** corrupted `tasks.md` once (`$&`, `$1` and
     similar patterns are special in the replacement string); it was caught and repaired.
     Close-out briefs since say "plain string replace".
   - **Playwright MCP `CONNECT_TIMEOUT`** after a session interruption (as at spec 001 session
     start). The script fallback on `frontend/node_modules/playwright` 1.65.1 worked and Hernán
     approved it.
3. **What can be made deterministic:** a Linux e2e run before APPROVED, a reachability check of
   every M AC target at G-Plan, partial-result files from the first minute of each focus, a
   quiet-machine rule for measurements, an explicit no-amend rule, a file-edit rule that avoids
   regex replacement strings, the Playwright script fallback, and an earlier risk check of
   thin budgets (LCP margin 12 ms, DEBT-031) and fonts (DEBT-033). See H-1 … H-8 below.
4. **Correction cycles:** 3 of 3 used. Cycle 1: QS-01 MAJOR (T-20a) and QS-02 (T-12a);
   cycle 2: re-verification APPROVED; cycle 3: PR CI found the navbar overflow (T-18a). The
   Shift+Tab flake (T-25a) would have been a fourth cycle: it was escalated, and Hernán chose
   option C (skip on CI only, DEBT-034) with root cause and lifting in spec 005. The limit was
   reached because Linux was first exercised after validation, not because fixes failed.

**What worked:**
- The CI `e2e` job on the PR did its job: it caught two OS-dependent problems before merge.
- Baselines and measurements before G-Plan (spec 002 H-1) made NFR-001 / NFR-002 judgeable:
  median LCP 2488 ms (from 7157 ms) and 99.20 kB gzip.
- Local `axe-core` (spec 003 H-4) ran 16 / 16 axe checks in CI with no CDN injection.
- Mutations by inverse edit (spec 003 H-1) killed every planted fault in cycle 2; QS-02 came from
  a surviving mutant (M1) in cycle 1.
- Escalation instead of a fourth self-correction (T-25a) kept the limit honest and the debt
  visible.
- Production verification (option A) gave strong AC-004-08 evidence: status codes, raw HTML,
  `noindex` and a browser pass at 360 / 1280.

**Harness improvements: APPLIED 2026-12-06 (approved by Hernán)** in commit
`chore(harness): apply spec 004 retrospective improvements [004]` on `chore/004-closeout`; Claude
Code adapters regenerated with `node .harness/sync-claude-code.mjs`.
| # | File | Change (status: APPLIED 2026-12-06, approved by Hernán) |
|---|---|---|
| H-1 | `.harness/commands/sdd-validate.md` (e2e focus) and `.harness/agents/coordinator.md` (Procedure 2) | Before a consolidated APPROVED, the e2e suite must pass on Linux: push the feature branch (with Hernán's approval) and wait for the CI `e2e` job with `gh pr checks --watch`, or run it in a Linux container; Windows-only local e2e is not enough |
| H-2 | `.harness/agents/implementer.md` (Rules) | Never `git commit --amend`, even unpushed; every fix or evidence update is a new commit with the same task id |
| H-3 | `.harness/agents/implementer.md`, `.harness/agents/planner.md` and `.harness/agents/reviewer.md` | Edit files with the Edit tool or a plain substring replace; never pass doc text as the replacement of a JS `String.replace` (or `sed`) where `$&`, `$1`, `\1` are special; check `git diff` after every scripted edit |
| H-4 | `.harness/commands/sdd-plan.md` (step 4) | For every M AC and production check, the plan names the target URL and confirms it is reachable by an agent (e.g. Vercel preview behind Vercel Authentication → verify in production after merge, decided at G-Plan) |
| H-5 | `.harness/commands/sdd-validate.md` and `.harness/agents/reviewer.md` | Each focus writes `<scratchpad>/validation-<focus>.md` from its first step and appends after every run, so an interruption (rate limit, session loss) loses at most one step |
| H-6 | `.harness/agents/reviewer.md` (e2e focus) and `.harness/mcp.md` | If the Playwright MCP server does not connect (CONNECT_TIMEOUT), fall back to a Playwright script on `frontend/node_modules/playwright` (same pinned version) and record it; no need to wait for a new session |
| H-7 | `.harness/commands/sdd-validate.md` (parallel order) and `.harness/skills/testing-conventions/SKILL.md` | No full test suite, build or e2e run while another agent measures (timings, Lighthouse, timeouts); a measurement states that the machine was otherwise idle, or is recorded as a range over ≥ 3 runs |
| H-8 | `.harness/commands/sdd-plan.md` (baseline) and `.harness/commands/sdd-tasks.md` | A baseline that meets its budget with < 5 % headroom (e.g. LCP 2488 / 2500 ms) is flagged as a risk at G-Plan with a debt id; the plan lists which brand fonts are actually loaded and checks layout with a wide fallback font at 360 px |
