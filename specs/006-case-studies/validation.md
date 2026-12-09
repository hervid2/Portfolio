# Validation — Spec 006 (consolidated) · Cycle 1/3
**Verdict:** APPROVED (2026-12-08), on HEAD `84e256c`, with one G-Merge condition: the CI of
PR #19 must be green (`frontend`, `api`, `e2e`) on the pushed HEAD (see "G-Merge conditions").

No BLOCKER or MAJOR finding is open. Compliance asked for changes on HEAD `3ad545f` (C-01 MAJOR,
C-02 and C-03 MINOR). Validation cycle 1 closed all three: T-14c (`4c506bc`, code move) and
T-14d (`84e256c`, docs only), both approved by Hernán on 2026-12-08 ("sí, apruebo todo con las
recomendadas"). The e2e and quality-security focuses were APPROVED with suggestions only. The
re-check found one new MINOR (V-01: AC-006-18 evidence gap), left for Hernán at G-Merge, and one
SUGGESTION (V-02).

- **Spec:** `specs/006-case-studies/spec.md` v1.1 (Status: Planned until G-Merge).
  **Plan:** `plan.md` (G-Plan 2026-12-07, D-1 … D-6 (a)). **Tasks:** `tasks.md` (T-01 … T-15
  and T-14c / T-14d done; T-16, T-17 after merge).
- **Branch:** `feat/006-case-studies`. **HEAD:** `84e256c`, **not pushed** at consolidation:
  `origin/feat/006-case-studies` and the PR #19 head are `27382aa` (`gh pr view 19` →
  `isDraft: true`, `state: OPEN`, `headRefOid` `27382aa…`).
- **Range:** `main..HEAD` has 31 commits. All 31 end in a `[T-NN]` / `[T-NNx]` / `[006]` id
  (`grep -vcE` → 0) and carry the attribution trailer (31 / 31); the longest subject is 73
  characters.
- **Consolidated by:** the reviewer (GENESIS §C.3), from the three focus logs, the cycle 1
  commits and the evidence in `tasks.md`.
- **Cycles used:**
  - implementation: **1 of 3** per task. T-06 hit a blocker (AC-003-03 vs D-1) that was solved
    by the lettered task T-06a, and T-06b stabilized a test; no task needed a second fix cycle;
  - validation: **1 of 3** (T-14c, T-14d).

| Focus | Result | HEAD reviewed | After cycle 1 (`84e256c`) | Findings |
|---|---|---|---|---|
| Compliance | CHANGES REQUESTED | `3ad545f` | Fixed: C-01, C-02, C-03 closed | C-01 MAJOR; C-02, C-03 MINOR; C-04, C-05 SUGGESTION |
| e2e | APPROVED | `3ad545f` | APPROVED (delta: 1 pure move + docs) | E-01, E-02 SUGGESTION |
| Quality-security | APPROVED | static `3ad545f`, dynamic `6069e95` | APPROVED (delta: 1 pure move + docs) | QS-01, QS-02 SUGGESTION |
| Consolidation re-check | — | `84e256c` | — | V-01 MINOR, V-02 SUGGESTION |

The quality-security review ran in two parts. The first reviewer did the static review on
`3ad545f` and handed back before the e2e reviewer released the build (`BUILD-RELEASED`), so no
dynamic step ran. A second reviewer ran the dynamic part on `6069e95` (only agent building).
`6069e95` differs from `3ad545f` only in `specs/006-case-studies/tasks.md`.

## Re-check of the cycle 1 fixes (HEAD `84e256c`)
`git show --stat 4c506bc 84e256c` and `git diff 6069e95..HEAD` (10 files, +59 / −34):
- **`4c506bc` (T-14c):** `CaseStudyContent.tsx` (import split), `CaseStudyItemList.tsx` (import
  path), new `CaseStudyParagraphs.tsx` (24 lines), `CaseStudySection.tsx` (−25), `tasks.md`.
  The diff moves `CaseStudyParagraphsProps`, `PARAGRAPH_CLASSES` and `CaseStudyParagraphs`
  verbatim (JSDoc, markup and classes unchanged). There is no other code change.
- **`84e256c` (T-14d):** docs only: `docs/roadmap.md`, `docs/traceability.md`,
  `specs/003-about-skills-alignment/spec.md`, `specs/006-case-studies/{content-draft,spec,tasks}.md`.
- **Regression scan:**
  - `git diff --check 6069e95..HEAD` → clean;
  - the two touched components have no line over 100 characters;
  - `grep -rn CaseStudyParagraphs frontend/src`: imported only from
    `@/components/ui/CaseStudyParagraphs` (`CaseStudyContent.tsx:3`, `CaseStudyItemList.tsx:1`);
    no import from the old path is left;
  - no change to tests, `package.json`, `package-lock.json` or `api/`.
- **Gates after the move:** T-14c Evidence (2026-12-08): format:check, lint and typecheck clean;
  46 files / 514 tests; build OK; check:prerender 180 / 180; e2e subset `caseStudies`,
  `caseStudyHydration`, `axe` → 60 passed (Windows); initial JS 100 766 B gzip (= T-12). The full
  Linux e2e on the final HEAD is the G-Merge condition below.

| Finding | Fix | Check on `84e256c` | Result |
|---|---|---|---|
| C-01 MAJOR | T-14d | `grep -n "Scoped exception to spec 003 AC-003-03" specs/006-case-studies/spec.md` → §5 (line 114); `grep -n "Amendment 2026-12-08" specs/003-about-skills-alignment/spec.md` → line 432 under AC-003-03, plus change-log row (line 560); `docs/traceability.md:25` FR-018 cites "AC-003-03 … scoped to exempt the spec 006 head descriptions H-CS-03 / H-CS-04". Exempted keys = the two in `dictionaries.test.ts` `FULL_STACK_EXEMPT_HEAD_DESCRIPTIONS` | **Closed** |
| C-02 MINOR | T-14d | `content-draft.md:2` "Status: v0.5 … T-02a US spelling … (colour → color)"; `spec.md` change-log row "1.1 \| 2026-12-07 \| T-02a" | **Closed** |
| C-03 MINOR | T-14c | `grep -n "^export" frontend/src/components/ui/CaseStudySection.tsx` → 1 (line 18, `CaseStudySection`); `CaseStudyParagraphs.tsx:14` its only export | **Closed** |
| C-04 SUGGESTION | T-14d | `spec.md` ASM-006-09 lists "the B AC AC-006-15 (checked by the T-11 / T-13 Verify greps …)" | **Closed** |
| C-05 SUGGESTION | T-14d (part) | `docs/traceability.md:20` FR-013 cites run 48205215174. `MEMORY.md:6` still reads "Next: T-14 → P-2 → Validate" (stale). The spec status and the push are G-Merge steps | **Partly fixed:** MEMORY → coordinator at phase close; push → G-Merge condition |
| QS-01 SUGGESTION | T-14d | `docs/roadmap.md` DEBT-035 row now records the bounded waits of `CaseStudyPage.test.tsx` (10 s, 30 s, 45 s; T-06b; QS-01) | **Deferred:** DEBT-035 |
| QS-02 SUGGESTION | T-14d | `grep -n "DEBT-043" docs/roadmap.md` → `toDistPath` guards untested | **Deferred:** DEBT-043 |
| E-01 SUGGESTION | — | `grep -n "DEBT-042" docs/roadmap.md` → Turnstile on every route (spec 006 CL-27) | **Deferred:** DEBT-042 (existing) |
| E-02 SUGGESTION | T-14d | `grep -n "DEBT-044" docs/roadmap.md` → new-tab cue | **Deferred:** DEBT-044 |

## Acceptance criteria coverage
Kinds: U unit, B build or check script, E e2e (Chromium, 360×640 and 1280×720), M recorded
evidence (ASM-006-09). "CI P-2" means run 48205215174 on `27382aa` (`frontend`, `api`, `e2e`
success; e2e 113 / 113). "Local" means Windows: the e2e focus on `3ad545f`, the QS dynamic run
on `6069e95` and T-14c on `4c506bc`.

| AC | Test(s) | Result | e2e / M evidence |
|---|---|---|---|
| AC-006-01 (U + typecheck) | `src/data/caseStudies.test.ts` (https-only sources at the AC-006-01 case) + `npm run typecheck` | Pass: CI P-2; local 514 / 514 | — |
| AC-006-02 (U) | `src/data/projects.test.ts` | Pass | — |
| AC-006-03 (U) | `src/components/ui/CaseStudyLink.test.tsx`, `ProjectCard.test.tsx`, `src/data/routes.test.ts`, `src/i18n/caseStudyCopy.test.ts` | Pass | Browser: two "Read case study" links on home with no `aria-label`; ES "Leer caso de estudio" |
| AC-006-04 (E) | `e2e/caseStudies.spec.ts` (×8) | Pass: CI P-2; local 113 / 113 | MCP: click and focus + Enter, both cards, 360 and 1280 → right path, H1 and title; 0 app console errors (8 / 8) |
| AC-006-05 (U) | `CaseStudyContent.test.tsx`, `src/CaseStudyPage.test.tsx` | Pass | Mutation M2 (decisions heading → mistakes) killed (4 failed) |
| AC-006-06 (B) | `src/utils/prerenderOutput.check.ts`, `entry-server.test.tsx`, `headCopy.test.ts`, `prerenderContent.test.ts` | Pass: check:prerender 180 / 180 (local and CI P-2) | `curl` of the built preview: `lang="en"`, `data-route`, 1 canonical, `og:url`, general `og:image`, own description, 0 `opacity:0`, all 7 headings |
| AC-006-07 (E + U) | `e2e/caseStudyHydration.spec.ts`, `src/CaseStudyPage.test.tsx` | Pass | MCP: ES stored, both slugs at 360 and 1280, ES title / H1 / H2s / back link; EN switch with no reload (same H1 node); 0 hydration errors; no "Loading…" seen |
| AC-006-08 (E) | `e2e/axe.spec.ts` (16 new), `e2e/hydration.spec.ts` (wide font), `e2e/caseStudies.spec.ts` (overflow) | Pass | MCP: slicing-edge {EN, ES} × {dark, light} × {360, 1280}, overflow 0 (screenshots `e2e-slicing-*.png`, session scratchpad); home ES 360 overflow 0 |
| AC-006-09 (E) | `e2e/caseStudies.spec.ts` (×2) | Pass | MCP: back link → `/#portfolio`, section top ≈ 0 px after hydration; brand link → `/` |
| AC-006-10 (U) | `CaseStudyContent.test.tsx` (target / rel on every https link; no credentials) | Pass | Mutation M1 (`rel` → "noreferrer") killed; MCP: 6 / 6 external links `target=_blank rel="noopener noreferrer"` |
| AC-006-11 (E) | `e2e/caseStudies.spec.ts` | Pass | `curl -H "Accept: text/html" /case-studies/unknown` → 404 not-found page (DEBT-038 caveat: 200 without the header) |
| AC-006-12 (B + E) | `prerenderOutput.check.ts` (lazy chunk, probes, budget), `e2e/caseStudies.spec.ts` | Pass | Initial JS 100 766 B gzip (spec 005: 99 845 B, +921 B; spec 000 +4.29 %; headroom 5 514 B = 5.19 %); `CaseStudyContent` not referenced by `dist/index.html`; not requested on home (MCP) |
| AC-006-13 (E) | `e2e/caseStudyHydration.spec.ts` (×2) | Pass | MCP: reduced motion, both pages scrolled: 0 elements with opacity 0 or translateY |
| AC-006-14 (M) | — | **Pending (T-16, after merge)** | Production `curl` of both routes, `/case-studies/unknown` 404, link loop |
| AC-006-15 (B) | T-11 / T-13 Verify greps (no committed test; ASM-006-09 v1.1) | Pass (compliance re-ran both on `3ad545f`, exit 0) | Glossary, domain model, ui-brief UI-05, roadmap 006, traceability. `MEMORY.md` reflects the spec; its "Next" line is stale (C-05) |
| AC-006-16 (B) | The five commands for every task; CI | Pass | T-14 local chain; CI P-1 (run 48200103853) and P-2 green; T-14c gates; final HEAD: G-Merge condition |
| AC-006-17 (M) | — (one-time comparison) | Pass | EN and ES approvals 2026-12-07 in `tasks.md`; T-02 / T-02a: 156 strings, 0 differences; compliance re-ran its own comparison: 136 compared, 0 differences |
| AC-006-18 (M) | — | **Pass with an evidence gap (V-01)** | T-15: Hernán checked the preview ("revisé el preview, todo bien", 2026-12-08): 6 URL variants with their own tab title; unknown → not-found page; agent link loop 10 / 10 2xx / 3xx. Canonical and the 404 status code are not recorded |
| AC-006-19 (M, follow-up) | — | **Open by design (T-17 / OF-5, by 2027-01-20)** | Not a G-Merge item |
| AC-006-20 (E) | `e2e/caseStudies.spec.ts` (×6) | Pass | `curl`: `/`, `/index.html`, `?x=1` variants → 200, own canonical; `/case-studies`, `/case-studies/`, `/case-studies/FlyWorkFlow` → 404 |

## Findings
Final status values: **fixed** (closed by a commit), **resolved** (closed by a process step),
**deferred** (logged as debt or a follow-up), **no change** (accepted as it is), **open**.

### Compliance
| ID | Severity | File:line | Description | Final status |
|---|---|---|---|---|
| C-01 | MAJOR | `frontend/src/i18n/dictionaries.test.ts` (`FULL_STACK_EXEMPT_HEAD_DESCRIPTIONS`); `specs/003-about-skills-alignment/spec.md` AC-003-03 | T-06a narrowed AC-003-03 (two head descriptions exempt) but the change was recorded only in `tasks.md`, not in any spec or in traceability (Art. 9) | **fixed** (T-14d, `84e256c`): spec 006 v1.1 §5, spec 003 amendment note and change-log row, traceability FR-018 |
| C-02 | MINOR | `specs/006-case-studies/content-draft.md:2`, `spec.md` change log | T-02a changed approved copy ("colour" → "color") with no version or change-log line | **fixed** (T-14d): draft v0.5 note, spec change-log row 1.1 |
| C-03 | MINOR | `frontend/src/components/ui/CaseStudySection.tsx` | Two components in one file (Constitution Title IV) | **fixed** (T-14c, `4c506bc`): `CaseStudyParagraphs.tsx` |
| C-04 | SUGGESTION | `spec.md` ASM-006-09 | AC-006-15 has no committed automated test | **fixed** (T-14d): listed as an accepted exception |
| C-05 | SUGGESTION | `MEMORY.md:6`, `docs/traceability.md:20`, `spec.md` header | Stale "Next" in MEMORY; FR-013 cited only P-1; status at G-Merge; push the final HEAD | **partly fixed:** traceability (T-14d). **Open:** MEMORY (coordinator at phase close), spec status (G-Merge), push (G-Merge condition) |

### e2e
| ID | Severity | File:line | Description | Final status |
|---|---|---|---|---|
| E-01 | SUGGESTION | `frontend/index.html:12` | Turnstile `api.js` loads on every pre-rendered route, case studies included (no form); 110200 console errors on localhost. Present on `main` before this spec | **deferred:** DEBT-042 (existing, CL-27) |
| E-02 | SUGGESTION | `CaseStudyHeader.tsx`, `CaseStudySources.tsx` (and project cards) | `target="_blank"` links have no "opens in a new tab" cue (WCAG G201). Site-wide pattern | **deferred:** DEBT-044 |

### Quality-security
| ID | Severity | File:line | Description | Final status |
|---|---|---|---|---|
| QS-01 | SUGGESTION | `frontend/src/CaseStudyPage.test.tsx` (`CHUNK_WAIT`, `MODULE_LOAD_TIMEOUT_MS`, `TEST_TIMEOUT_MS`) | Bounded waits of 10 s / 30 s / 45 s (T-06b) delay a real failure by up to 10 s; justified by DEBT-035 | **deferred:** noted in DEBT-035 |
| QS-02 | SUGGESTION | `frontend/vite.config.ts` (`toDistPath`) | The preview-only traversal and malformed-URI guards have no automated test (the dynamic probe passed) | **deferred:** DEBT-043 |

### Consolidation re-check (HEAD `84e256c`)
| ID | Severity | File:line | Description | Final status |
|---|---|---|---|---|
| V-01 | MINOR | `specs/006-case-studies/tasks.md` (Evidence, `^- T-15 ✅`) | AC-006-18 asks that each preview URL "answers 200 with its own title **and canonical**" and that `/case-studies/unknown` "answers **404**". T-15 records the tab title and "shows the not-found page", but neither the canonical nor the status code. Risk is low: Vercel serves the same build artifacts whose canonical is checked by check:prerender (AC-006-06), production served 404 for unknown paths since spec 004, and T-16 `curl`s both after the merge. It is still a deviation from the AC text, as AC-005-14 was in spec 005 | **open, for Hernán at G-Merge:** (a, recommended) accept the T-15 evidence as is, recorded as an owner decision as in spec 005 AC-005-14 (b), with T-16 as the curl proof; or (b) a 1-minute DevTools check on the preview (status column for unknown; `link[rel=canonical]` on one page) added to T-15 |
| V-02 | SUGGESTION | `specs/006-case-studies/plan.md:191` | The plan's file row still says `CaseStudySection.tsx` renders "`<section>` + `<h2>` + paragraphs"; the paragraphs moved to `CaseStudyParagraphs.tsx` in T-14c. `tasks.md` T-14c records the move and the approval | **no change** (traceable through T-14c) |

**Mutations (quality-security, `6069e95`):** 3 run, 3 killed (M1 `rel`, M2 decisions heading,
M3 slicing-edge `outputFile`), each reverted by the inverse edit; `git status --short` empty
after. Implementation-time mutations are in each task's Evidence (T-02 … T-10).

### Follow-ups logged as debt (cycle 1; `docs/roadmap.md` § Technical debt, all Open)
| Debt | Source | Item |
|---|---|---|
| DEBT-035 | QS-01 | Note added: bounded waits in `CaseStudyPage.test.tsx` because of this flake class |
| DEBT-042 | E-01 | Existing (CL-27): load Turnstile only where the contact form renders |
| DEBT-043 | QS-02 | Unit test for `toDistPath` (traversal and bad encoding) |
| DEBT-044 | E-02 | Visually hidden, translated "(opens in a new tab)" suffix on every `target="_blank"` link |

## G-Merge conditions
1. **CI green on the pushed HEAD.** HEAD `84e256c` is not pushed; the last CI (run 48205215174)
   covers `27382aa`. The delta is a pure component move plus docs, but the consolidated verdict
   rests on the Linux `e2e` job (spec 004 rule). Before G-Merge the coordinator pushes (after
   `gh auth status`, with Hernán's approval), runs `gh pr checks 19 --watch`, and records the run
   id: `frontend`, `api` and `e2e` success, e2e 113 / 113 with 0 skipped. If it fails, the
   verdict returns to CHANGES REQUIRED.
2. **V-01:** Hernán's decision (a) or (b), dated in `tasks.md` (T-15).
3. **At G-Merge:** `spec.md` Status → Implemented and `MEMORY.md` updated (C-05). No `api/`
   change (`git diff --stat main -- api` empty), so no droplet deploy (ASM-006-07).

## Open items after the merge
- **T-16, AC-006-14 (production check):** after Vercel deploys `main`, `curl` both case study
  URLs → 200 with their own `<title>` and canonical; `/case-studies/unknown` → 404; the source and
  project link loop → 2xx / 3xx. The evidence goes into this file through a close-out PR. A
  failure is fixed forward in a `fix/006-…` PR with Hernán's approval.
- **T-17, AC-006-19 / OF-5 (by 2027-01-20, not a G-Merge item):** either a dated `MEMORY.md`
  note that the Slicing Edge assistant answers on its live demo, or a spec 006 amendment that
  changes the copy (Art. 9); then OF-5 → Closed in `docs/roadmap.md`.

## Runs
Local runs were on Windows; CI runs were on Linux (GitHub Actions).
- **CI P-1, run 48200103853** (head `27e4dd4`, T-10): `frontend`, `api` and `e2e` success; e2e
  "113 passed (4.9m)", 0 skipped, 0 flaky (T-10b).
- **CI P-2, run 48205215174** (head `27382aa`, T-14): `frontend`, `api` and `e2e` success; e2e
  "113 passed (5.0m)", 0 failed / skipped / flaky (T-14b). Vercel preview completed.
- **e2e focus (`3ad545f`):**
  - build → check:prerender 180 / 180;
  - `curl` route matrix on `vite preview` (Accept: text/html): 7 × 200 and 4 × 404, as expected;
  - Playwright MCP (Chromium): AC-006-04, 07, 08, 09, 10, 11, 13 and 20; keyboard order and
    focus ring; network (no 4xx on case study pages);
  - full `npm run e2e`: 113 passed (6.2 m), 0 flaky;
  - screenshots `e2e-slicing-{en,es}-{dark,light}-{360,1280}.png`,
    `e2e-focus-*-dark-1280.png`, `e2e-home-es-360-card.png` (session scratchpad).
- **Quality-security, static (`3ad545f`):**
  - no new dependency (`package.json` / lock diff empty) and no `api/` change;
  - no secret, no `dangerouslySetInnerHTML` / `eval`; OWASP A03 and A05 reviewed (preview plugin
    path guards);
  - JSDoc, line and function limits respected;
  - the T-06a exemption is narrow (two keys; the "U.S." check is unchanged).
- **Quality-security, dynamic (`6069e95`, only agent building):**
  - format:check, lint (0 warnings) and typecheck: exit 0;
  - `vitest run --coverage`: 46 files / 514 tests (102.6 s), no DEBT-035 flake; new files fully
    covered except the unreachable "Project not found" throw in `CaseStudyContent`;
  - build and check:prerender 180 / 180; initial JS 100 766 B gzip;
  - `npm audit --omit=dev`: 0 vulnerabilities;
  - 3 / 3 mutations killed;
  - preview plugin probes (`/Case-Studies/…`, `..%2f`, `%2e%2e`, malformed `%E0%A4%A`) → 404, no
    traversal.
- **Compliance (`3ad545f`):**
  - file scope versus plan §2: two out-of-plan files, both with dated approvals (T-02a, T-06a);
  - its own draft vs data comparison: 136 compared, 0 differences;
  - BR-006 against the profile README (`gh api repos/hervid2/hervid2/readme`); BR-007: no third
    party named;
  - AC → test grep; T-11 / T-13 Verify re-run: exit 0.
- **T-14c (`4c506bc`):** five gates, check:prerender 180 / 180, e2e subset 60 passed.
- **Consolidation (`84e256c`):**
  - `git show --stat 4c506bc 84e256c`;
  - `git diff 6069e95..HEAD` (read in full);
  - `git diff --check` clean;
  - the `grep -n` checks in the re-check table;
  - commit hygiene (31 / 31);
  - `gh pr view 19` (draft, head `27382aa`).
  No build or e2e run here: the delta since the dynamic review is the T-14c move (gated in
  T-14c) and docs.

## Definition of Done checklist (GENESIS §C.6)
- [x] All tasks completed with evidence: T-01 … T-15, T-02a, T-06a, T-06b, T-10b, T-14b, T-14c,
  T-14d. T-16 (production) and T-17 (follow-up) come after the merge by design.
- [x] Every AC is covered by at least one green test, except the accepted M / B exceptions
  (ASM-006-09: AC-006-14, 15, 17, 18, 19). AC-006-18 has evidence with a gap (V-01).
- [ ] Linter, formatter, type check and the full suite are green in CI **on the final HEAD**.
  They are green locally (T-14c) and in CI on `27382aa`; `84e256c` still needs a push and a
  green run (G-Merge condition 1).
- [x] The spec's flows were validated in e2e with evidence: local, Linux CI P-1 and P-2, 113 /
  113, 0 skipped.
- [x] No secrets, no `TODO` without a ticket, no dead code or debug logs.
- [x] Spec v1.1, `traceability.md` and `roadmap.md` are updated. `MEMORY.md` is updated at
  phase close by the coordinator (C-05). No ADR is needed.
- [ ] APPROVED verdict from the reviewer (done) and human approval of the merge (G-Merge,
  pending).
- [ ] T-16 production check (after merge); T-17 by 2027-01-20.

## Harness retrospective inputs (GENESIS §C.9, for the coordinator)
Facts seen during this validation; the coordinator writes the retrospective after the merge.
1. **A reviewer handed back before `BUILD-RELEASED`.** The first quality-security reviewer
   armed a Monitor for the e2e reviewer's release signal, then had to hand back ("handback forced
   before BUILD-RELEASED"). Its dynamic steps did not run, and a second reviewer re-did them on
   a later HEAD (`6069e95`). The single-build ordering (e2e first, QS mutations after) depends on
   one agent waiting for another, which a subagent may not be able to do long enough.
   Possible change: run the QS dynamic part sequentially after e2e, as a separate invocation,
   instead of waiting inside a parallel one.
2. **DEBT-035 flake pressure keeps growing.** Spec 006 sightings: `AboutSection` AC-003-08,
   `PortfolioSection` AC-001-20, `NotFoundPage` AC-004-10 (T-04, T-02a, T-06a, T-07),
   `CaseStudyPage` AC-006-07 (T-07), e2e `modals.spec.ts` AC-004-18 (T-10). Gates often passed
   only "on run 2", and T-06b had to widen the waits (QS-01). Linux CI stayed green. The debt
   now changes how tests are written, so it may need its own chore before spec 007.
3. **T-06 blocker from a plan defect: AC-003-03 vs D-1.** D-1 (a) made each head description
   the same literal as the case study `summary`. The approved summaries use lowercase
   "full stack", and spec 003 AC-003-03 requires every dictionary match to be "Full Stack". The
   plan did not check the new dictionary strings against existing dictionary-wide ACs, so the
   conflict showed up only in T-06. T-06a (approved) narrowed the test, but no spec recorded it
   until validation (C-01, MAJOR). Possible change: at `/sdd-plan`, grep the existing tests for
   rules that scan every dictionary leaf (or every data record) and check the new copy against
   them; and any lettered task that narrows another spec's AC must amend that spec in the same
   task.
4. **Approved copy change outside the spec (C-02).** T-02a changed the approved copy with
   Hernán's approval but bumped neither the draft version nor the spec change log. Same lesson
   as 3: an approval of a file edit is not a spec amendment; the lettered task's Files list
   should include the spec when copy or an AC changes.
5. **One component per file is not enforced (C-03).** `react/no-multi-comp` is still deferred
   (since spec 001), so only review catches it. Possible change: enable the rule, or add a grep
   to the implementer's checklist (`grep -c "^export function"` per new component file).
6. **AC evidence wording vs the owner's check (V-01).** The T-15 Verify checks only the agent
   link loop and the "AC-006-18 preview:" marker, so the owner part was recorded without the
   canonical and the status code the AC names. Possible change: M-task evidence lists each
   property the AC names, and the coordinator asks for each one.
7. **HEAD under review moved during validation.** Compliance and e2e reviewed `3ad545f`, QS
   dynamic `6069e95`, and the fixes land on `84e256c`; only docs and a move in between, but it
   needed an explicit delta check. The spec 005 practice (push, then one final CI run) stays the
   closing step.
8. **Cycle limit:** not reached (implementation 1 of 3 per task; validation 1 of 3).

## G-Merge and closure (coordinator, 2026-12-09)
- **V-01:** resolved by Hernán's decision (a) at G-Merge ("opción a, adelante", 2026-12-08): the owner's
  preview check is accepted, and the canonical and 404 status are proven in production by T-16, as
  spec 005 did for AC-005-14.
- **G-Merge:** approved by Hernán ("sí, apruebo, haz el merge con la opción a", 2026-12-08). Final CI on
  `a14806b`: run 48213284576 — `frontend` 1m5s, `api` 19s, `e2e` 5m24s, Vercel preview pass. The
  coordinator marked PR #19 ready and merged it with a merge commit: `51f5309` (2026-12-09T02:36Z).
- **Production:** T-16 passed (see `tasks.md` Evidence). No `api/` change, so no droplet deploy.
- **Status:** Implemented.

## Harness retrospective (GENESIS §C.9, coordinator, 2026-12-09)
1. **Missing or ambiguous instruction:** `/sdd-plan` does not ask to check new copy against
   existing dictionary-wide / data-wide test rules (T-06 blocked on AC-003-03 vs D-1). A lettered
   task that changes approved copy or narrows another spec's AC did not have to amend that spec
   (C-01, C-02). The parallel-validation order assumed a subagent can wait for another's release
   signal; it could not (first QS reviewer handed back twice before `BUILD-RELEASED`).
2. **Repeated error:** DEBT-035 local flakes (≈ 8 sightings; gates passing "on run 2–4"); a new
   flaky test was introduced and stabilized in T-06b. Spec-amendment gaps (C-01, C-02) are the
   same mistake twice.
3. **What can be made deterministic:** a plan-time grep for tests that scan every dictionary
   leaf / data record; `react/no-multi-comp` (or a grep in the implementer checklist) for one
   component per file (C-03); M-task evidence that lists each property the AC names (V-01).
4. **Cycle limit:** not hit. Implementation had 2 blockers resolved with Hernán (T-06a, T-06b);
   validation needed 1 of 3 cycles. One session interruption (rate limit) resumed from saved
   state without loss.

**Amendments: APPROVED by Hernán ("sí, apruebo todo con las recomendadas", 2026-12-09) and applied:**
- **H-1** `sdd-plan`: before G-Plan, grep existing tests for rules that scan every dictionary
  leaf or data record, and check the new copy against them.
- **H-2** `coordinator.md` Procedure 5: a lettered task that changes approved copy or narrows
  another spec's AC lists that spec in its Files and amends it (change-log row) in the same task.
- **H-3** `coordinator.md` Validate order: run the quality-security dynamic part as a separate,
  sequential invocation after the e2e reviewer finishes, not as a wait inside a parallel one.
- **H-4** `implementer.md` checklist: one component per file (`grep -c "^export function"` on new
  component files), until `react/no-multi-comp` is enabled.
- **H-5** `sdd-tasks`: an M task's Evidence lists every property its AC names (status, title,
  canonical…), and the coordinator asks the owner for each.
- **H-6** Roadmap: schedule a DEBT-035 chore (local test timeouts) before spec 007.
