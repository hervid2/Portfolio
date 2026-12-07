# Validation — Spec 005 (consolidated) · Cycle 1/3
**Verdict:** APPROVED (2026-12-07 UTC), pending the post-merge production checks of T-17
(AC-005-08, AC-005-14), which are the last G-Merge item (spec §2, CL-13).

No BLOCKER or MAJOR finding is open. The three focus reviews on HEAD `9804976` were each
APPROVED. Validation cycle 1 (T-16a, `3c4d4e9`) fixed QS-01, QS-03 and QS-04 with test-only
changes. Hernán chose option (a) on 2026-12-07 (UTC). QS-02 is deferred: it touches
`frontend/vitest.config.ts`, which is outside the plan. The final Linux CI on `3c4d4e9` is green.

- **Spec:** `specs/005-link-preview-seo/spec.md` v0.4. **Plan:** `plan.md` (G-Plan 2026-12-06).
  **Tasks:** `tasks.md` (T-01 … T-16a done; T-17 after merge).
- **Branch:** `feat/005-link-preview-seo`. **HEAD:** `3c4d4e9`, pushed. It is the head of draft
  PR #17 (`gh pr view 17` → `isDraft: true`, `headRefOid` `3c4d4e9…`).
- **Range:** `main..HEAD` has 21 commits: 3 `[005]` spec commits, then T-01 … T-16 and T-16a.
  Each one is a Conventional Commit with an id and the attribution trailer.
- **Consolidated by:** the reviewer (GENESIS §C.3), from the three focus logs and the T-16a
  evidence in `tasks.md`.
- **Cycles used:**
  - implementation and DEBT-034: **1 of 3** (T-04 was the first fix attempt, and it held);
  - validation: **1 of 3** (T-16a).

| Focus | Result on `9804976` | After T-16a (`3c4d4e9`) | Findings |
|---|---|---|---|
| Compliance | APPROVED | APPROVED (test-only delta) | C-01 … C-12: 0 BLOCKER, 0 MAJOR |
| e2e | APPROVED | APPROVED: Linux CI e2e passed 67, skipped 0 | E-01 MINOR; E-02, E-03 SUGGESTION |
| Quality-security | APPROVED | APPROVED: 18 of 18 mutations killed | QS-01, QS-02 MINOR; QS-03 … QS-05 SUGGESTION |

### Date convention (C-10)
Approvals dated 2026-12-07 in `tasks.md`, `debt-034.md` and the change logs use the **UTC** date.
The local date (UTC−5) was still 2026-12-06, and the commit dates show 2026-12-06 -0500. The
dates in this file follow the same convention: dates are UTC unless marked local.

## Acceptance criteria coverage
Kinds: U unit, B build or CI script, E e2e, M recorded evidence (ASM-005-08).
"CI final" means run 47749342740 on `3c4d4e9` (see Runs).

| AC | Test(s) | Result | e2e / M evidence |
|---|---|---|---|
| AC-005-01 (U + typecheck) | `src/data/routes.test.ts` (with the `@ts-expect-error` fixture), `src/i18n/headCopy.test.ts` | Pass: CI final, 463 unit tests; typecheck | — |
| AC-005-02 (B) | `src/utils/prerenderOutput.check.ts`, `src/entry-server.test.tsx`, `src/components/layout/RouteHead.test.tsx` | Pass: check:prerender 89 / 89 (CI final) | e2e `curl /`: 1 title, 1 description, 10 `og:*`, `twitter:card`, canonical; 0 `noindex` / `twitter:site` / `twitter:creator` |
| AC-005-03 (B) | `prerenderOutput.check.ts`, `src/utils/imageHeader.test.ts` (+5 cases in T-16a) | Pass | PNG 1200×630, 40 460 B; preview `/og-image.png` → 200 `image/png` |
| AC-005-04 (B) | `prerenderOutput.check.ts`, `entry-server.test.tsx`, `RouteHead.test.tsx` | Pass | `curl -H "Accept: text/html" /does-not-exist` → 404, NF-01 / NF-03, `noindex`, no preview tag |
| AC-005-05 (E) | `e2e/linkPreview.spec.ts` (a) … (e) | Pass: CI final e2e 67 / 67 | Browser: 8 combinations {360, 1280} × {EN, ES} × {dark, light}, a language switch, and utm / hash; M-E1 mutation killed |
| AC-005-06 (U) | `prerenderOutput.check.ts`: source check on `src/App.tsx` and `src/NotFoundPage.tsx`, with no `<title` or `name="description"` (T-16a, QS-03); expected values imported from `enDictionary.head` | Pass | QS-03 mutation killed (1 failed / 88 passed) |
| AC-005-07 (U) | `headCopy.test.ts`, `src/data/linkPreview.test.ts`, `src/og/ogImageTemplate.test.ts` (+ escape case, T-16a) | Pass | BR-006 checked against the profile README (compliance step 3) |
| AC-005-08 (M) | — (opengraph.xyz and LinkedIn Post Inspector on production) | **Pending: T-17, after merge** | Last G-Merge item |
| AC-005-09 (B) | `prerenderOutput.check.ts` | Pass | — |
| AC-005-10 (M) | — | Pass | [`debt-034.md`](debt-034.md) § Root cause: H-a held, Classification: test |
| AC-005-11 (B) | `grep -rnE "\.(fixme\|skip)\(\|process\.env\.CI" frontend/e2e` | Pass: no match (exit 1) on `3c4d4e9`; `playwright.config.ts:12` is `retries: 0,` | — |
| AC-005-12 (E, Linux CI) | `e2e/modals.spec.ts`, the 6 AC-004-18 Shift+Tab cases | Pass | Run 47720460390 attempts 1–3 on `e77028a`: 62 passed, 0 skipped each. CI final: 67 passed, 0 skipped |
| AC-005-13 (E + M) | `e2e/modals.spec.ts` (all assertions kept, plus a "Play focused" assertion) | Pass | [`debt-034.md`](debt-034.md) § Linux evidence: headed `xvfb-run` V-1 8 / 8; CI probe 38 / 40 |
| AC-005-14 (M, Windows) | — (real YouTube on production) | **Pending: T-17, after merge** | Pre-merge probe, local preview with the real player: 6 / 6 (e2e step 3c). Not AC evidence |
| AC-005-15 (M) | — | Pass | T-14: median LCP 2056 ms, CLS 0, `h1` 5 / 5 (see M evidence) |
| AC-005-16 (B) | `prerenderOutput.check.ts` (AC-004-16 / AC-005-16) | Pass | Initial JS 99.85 kB gzip, under the 106.28 kB budget; lazy chunks separate (CI final build log) |
| AC-005-17 (E) | axe, hydration, notFound, contrast, firstPaint and modals suites | Pass: CI final e2e 67 / 67 | Steady-state axe: 0 serious or critical (8 + 8 combinations, and the dialog) |
| AC-005-18 (B) | T-15 Verify grep | Pass | Compliance step 6: roadmap, traceability, functional, brief |
| AC-005-19 (B) | The five commands plus check:prerender for each task; the final PR CI | Pass | CI final: `frontend`, `api` and `e2e` green |
| AC-005-20 | — | **Retired** (ASM-005-13) | — |
| AC-005-21 | — | **Retired** (ASM-005-13) | — |

### M evidence (ASM-005-08)
- **DEBT-034 diagnosis (AC-005-10, AC-005-13):** [`debt-034.md`](debt-034.md) covers the
  environment, the evidence, the hypotheses, the probe runs, the Linux runs, the root cause, the
  fix, the acceptance runs, the Linux evidence and the status.
- **DEBT-034 acceptance (AC-005-12):** run 47720460390 on `e77028a`, attempts 1, 2 and 3 all
  succeeded (verified with `gh api …/runs/47720460390/attempts/{1,2,3}`).
  - e2e jobs: 146306689145, 146308297115 and 146309995684.
  - Each job ran 62 tests: 62 passed, 0 skipped, 0 failed.
  - The four DEBT-034 files are unchanged from `e77028a` to HEAD.
- **LCP (AC-005-15, T-14, `1be74cc`):** 5 Lighthouse 12.8.2 mobile runs, on a quiet machine,
  following the spec 004 §7 method.
  - LCP per run: 2056 / 2042 / 2115 / 2517 / 2044 ms, so the **median is 2056 ms** (budget 2500).
  - CLS is 0 in all 5 runs.
  - The LCP element is the hero `h1` in 5 of 5 runs.
  - The CL-05 A/B run against `main` was not needed. The margin is still DEBT-031.
- **Open Graph image renders (T-11 gate, C-01):** Hernán approved them on 2026-12-07 (UTC):
  "si, apruebo la imagen".
  - The originals in `frontend/test-results/og-approval/` were wiped by later e2e runs, because
    Playwright cleans `test-results`.
  - The approved copies kept in the session scratchpad `og/` folder were re-hashed at
    consolidation:

  | File | Size (B) | Dimensions | SHA-256 |
  |---|---|---|---|
  | `og-1200x630.png` | 40 460 | 1200×630 | `dba596c77e22edf32474ce7a1c893c9cdb28478989c6a203dd5211e9eda25e0a` |
  | `og-600x315.png` | 22 772 | 600×315 | `ddc6fceb986bb60fe319905ff2a35784cef006096c103997639850c6a6c27276` |
  | `og-crop-1200x600.png` | 40 224 | 1200×600 | `e2164cf8b408f1277f6db7a2e50893abe5b0c34081b144ef0956791f4664f9e2` |

  - `frontend/public/og-image.png` is **byte-identical** to `og-1200x630.png`: `cmp` reports no
    difference and the SHA-256 is the same. It is 40 460 B, PNG, 1200×630 (IHDR
    `000004b0 00000276`).
  - These hashes are the durable record. The scratchpad copies are temporary.
- **AC-005-08, AC-005-14:** pending. T-17 records them in this file through a close-out PR.

## Findings
Final status values:
- **fixed**: closed by a commit;
- **resolved**: closed by a process step;
- **deferred**: logged as debt or a follow-up;
- **no change**: accepted as it is.

The compliance log did not number its findings. C-01, C-04, C-06, C-08, C-09, C-10 and C-12 keep
the ids the coordinator used. C-02, C-03, C-05, C-07 and C-11 were numbered at consolidation, in
the order of the log.

### Compliance
| ID | Severity | File:line | Description | Final status |
|---|---|---|---|---|
| C-01 | MINOR | `frontend/test-results/og-approval/` | The approval renders (M evidence) were wiped by e2e | **resolved:** the scratchpad copies are hashed above |
| C-02 | MINOR | — | HEAD `9804976` was not pushed, so the PR head did not match the validated HEAD (duplicate of E-01) | **resolved:** `3c4d4e9` pushed; it is the PR head |
| C-03 | SUGGESTION | `frontend/src/data/routes.test.ts` | The `@ts-expect-error` fixture covers a missing `preview`, but not a `preview` without `imageAlt`. The types make both fields required | **no change** |
| C-04 | MINOR | `frontend/src/og/renderOgImage.og.ts` (font check) | The `startsWith("Segoe UI ")` check would also accept other families, such as "Segoe UI Emoji" | **deferred:** follow-up, an explicit face allowlist |
| C-05 | MINOR | `specs/005-link-preview-seo/tasks.md` (T-07 Verify) | The T-07 Verify grep was defective; the intended grep is empty | **no change** (harness retrospective input) |
| C-06 | MINOR | `frontend/` unit suite | Intermittent local unit timeouts under load (T-04, T-11, T-16a). One also happened on HEAD `9804976` with the T-16a changes stashed (`NotFoundPage.test.tsx` AC-004-10). Linux CI is always green | **deferred:** proposed DEBT-035 |
| C-07 | MINOR | `frontend/vitest.config.ts` | Duplicate of QS-02 | **deferred** (see QS-02) |
| C-08 | MINOR | `743f493`, `9804976` | T-16 has two commits, one per push point (one task, one commit) | **no change** (retrospective input) |
| C-09 | MINOR | `3b75af3` | The T-02 commit touched `debt-034.md`, which is not in its file list | **no change** (retrospective input) |
| C-10 | MINOR | `tasks.md`, change logs | Approvals use the UTC date (2026-12-07); the commits show 2026-12-06 -0500 | **resolved:** convention recorded above |
| C-11 | SUGGESTION | `docs/requirements/functional.md` FR-020 | Status stays "Approved" until the close-out, following the project convention | **no change** (the close-out sets Implemented) |
| C-12 | MINOR | `docs/roadmap.md` row 005 | The Validated date was left for `/sdd-validate` | **fixed:** set to 2026-12-07 in this commit |

### e2e
| ID | Severity | File:line | Description | Final status |
|---|---|---|---|---|
| E-01 | MINOR | — | HEAD not pushed (as C-02) | **resolved** |
| E-02 | SUGGESTION | `frontend/vite.config.ts` (`isUnknownPageRequest`) | The preview 404 plugin answers 404 only for `Accept: text/html`; a plain `curl` gets 200. Production answers 404 for any Accept header. Spec 004 behavior, present before this spec | **deferred:** follow-up (document the header or widen the plugin) |
| E-03 | SUGGESTION | Hero CTA and GitHub social link | axe flags transient color contrast 800 ms after scrolling back to the top, during the entry animation; 0 at steady state. UI from before this spec | **deferred:** follow-up debt note |

### Quality-security
| ID | Severity | File:line | Description | Final status |
|---|---|---|---|---|
| QS-01 | MINOR | `frontend/src/utils/imageHeader.test.ts` | Mutations M1, M4, M5 and M6 on the guards survived | **fixed** (T-16a, `3c4d4e9`): +5 cases; M1, M4, M5 and M6 killed |
| QS-02 | MINOR | `frontend/vitest.config.ts` (`coverage.exclude`) | `*.og.ts` is not excluded, so `renderOgImage.og.ts` shows 0 % and pulls down "All files" | **deferred:** outside the plan; needs a lettered task or a later spec |
| QS-03 | SUGGESTION | `frontend/src/utils/prerenderOutput.check.ts` | The AC-005-06 `EXPECTED_HEAD` assertion was tautological | **fixed** (T-16a): source check on `NotFoundPage.tsx` / `App.tsx`; mutation killed |
| QS-04 | SUGGESTION | `frontend/src/og/ogImageTemplate.ts:92`, `:127` | `escapeHtml` had no test, so M15 survived. The log cited :187-189 and :222; T-16a found the real lines | **fixed** (T-16a): `<b>&</b>` case; M15 killed |
| QS-05 | SUGGESTION | `frontend/e2e/linkPreview.spec.ts:106` | A third copy of `waitForHydratedPage` (others in `notFound.spec.ts:21`, `axe.spec.ts:39`) | **deferred:** follow-up, `e2e/support/hydration.ts` |

**Mutations:**
- At validation: 12 killed (11 unit + M-E1 e2e) and 5 survived (M1, M4, M5, M6, M15).
- After T-16a: M1, M4, M5, M6 and M15 are killed, plus the new QS-03 mutation.
- **Total: 18 killed, 0 survived.** Each mutation was reverted by the inverse edit and compared
  byte for byte with HEAD.

### Follow-ups to log as debt (coordinator, with Hernán)
| Proposed | Source | Item |
|---|---|---|
| DEBT-035 | C-06 | Intermittent local unit timeouts under load (`waitFor` 1 s, test timeout 5 s); seen on several HEADs, including `9804976`; never on Linux CI |
| debt | QS-02 (= C-07) | Add `src/**/*.og.ts` to `coverage.exclude` in `frontend/vitest.config.ts` |
| debt | C-04 | Replace the `startsWith("Segoe UI ")` font check with an explicit allowlist of faces |
| debt | E-02 | Preview 404 plugin and the Accept header: document `curl -H "Accept: text/html"` or match production |
| debt | E-03 | Transient contrast during the entry animation (hero CTA, GitHub link) |
| debt | QS-05 | Move the duplicated `waitForHydratedPage` into `e2e/support/hydration.ts` |

## Runs
Local runs were on Windows. CI runs were on Linux (GitHub Actions). Job logs were fetched with
`gh api --allow-escape-sequences repos/hervid2/Portfolio/actions/jobs/<id>/logs`, with the ANSI
escapes stripped.

- **Final CI, run 47749342740** (`pull_request`, attempt 1, head `3c4d4e9`, success). The
  counts were re-checked at consolidation:
  - **frontend**, job 146398338231: the format check, lint, type check, test, build, content
    check and guards all passed.
    - Unit tests: "Test Files 41 passed (41)" and "Tests **463** passed (463)".
    - check:prerender: "Tests **89** passed (89)".
    - Initial JS: `index-HdNYtLlH.js` is 99.85 kB gzip.
  - **e2e**, job 146398338528: "Running 67 tests using 1 worker", then "**67 passed** (3.6m)".
    The log has no skipped, flaky or fixme line (`grep -ci` → 0).
  - **api**, job 146398338491: success, with 4 test files and 40 tests passed.
- **Earlier CI:**
  - Run 47744040622 on `743f493`: 457 unit tests, check:prerender 89, e2e 67 passed.
  - Run 47720460390, attempts 1–3 on `e77028a`: e2e 62 passed each (DEBT-034 acceptance).
  - Run 47718391544 on `3b75af3`: DEBT-034 probe 38 of 40 passed.
- **e2e focus (local, HEAD `9804976`):**
  - build, then check:prerender: 89 / 89;
  - `npm run e2e`: 67 passed, 0 skipped;
  - `curl` checks on the built preview;
  - Playwright MCP checks: 8 combinations for `/` and 8 for `/does-not-exist`, a language
    switch, utm / hash, the real-player dialog keyboard path (6 / 6), and axe from the pinned
    `node_modules/axe-core` 4.14.1;
  - screenshots: `home-360-en-dark.png`, `home-360-es-light.png`, `home-1280-en-dark.png`,
    `home-1280-es-light.png`, `nf-1280-en-dark.png` and `nf-360-es-light.png` (session
    scratchpad).
- **Quality-security focus (local, HEAD `9804976`):**
  - format:check, lint (0 warnings) and typecheck: 0 errors;
  - unit tests: 457 / 457;
  - coverage: 89.37 % statements, 86.94 % branches;
  - `npm audit --omit=dev`: 0 advisories. The dev advisories are the DEBT-009 set, and
    `package-lock.json` is identical to `main`;
  - no secret and no `innerHTML` / `eval` sink in the diff;
  - Helmet escapes the attribute values;
  - mutations: see above.
- **T-16a (local, `3c4d4e9`):**
  - format:check, lint, typecheck and build: exit 0;
  - check:prerender: 89;
  - unit tests: 463, with 1 load timeout (C-06); the changed files pass alone (23 / 23);
  - CI final confirms 463 / 463 on Linux.
- **Consolidation checks on `3c4d4e9`:**
  - the AC-005-11 grep finds no match (exit 1);
  - `retries: 0,` is at `playwright.config.ts:12`;
  - `git diff --stat main -- frontend/package-lock.json api` is empty;
  - `frontend/e2e/` has no DEBT-034 probe file left.

## Definition of Done checklist (GENESIS §C.6)
- [x] All tasks completed with evidence: T-01 … T-16a. T-17 is the post-merge production item,
  by design (spec §2).
- [x] Every AC is covered by at least one green test, except the M ACs (ASM-005-08). AC-005-08
  and AC-005-14 are pending T-17; AC-005-20 and AC-005-21 are retired.
- [x] Linter, formatter, type checking and the full suite are green, locally and in CI (run
  47749342740).
- [x] The spec's flows were validated in e2e, with evidence (local and Linux CI, 67 / 67, 0
  skipped).
- [x] No secrets, no `TODO` without a ticket, no dead code or debug logs (the DEBT-034 probe was
  removed).
- [x] Spec, `traceability.md` and `roadmap.md` are updated (row 005 Validated 2026-12-07).
  `MEMORY.md` is updated at phase close by the coordinator. No ADR is needed.
- [ ] APPROVED verdict from the Reviewer (**done**) and human approval of the merge (G-Merge,
  Hernán). After the merge, T-17 is the last item.

## Harness retrospective inputs (GENESIS §C.9, for the coordinator)
1. **T-07 Verify grep defect (C-05):** the planned Verify command did not express what it meant,
   because it did not exclude `head.notFound.title`. Verify commands could be dry-run at G-Plan.
2. **Approval renders in a folder that e2e wipes (C-01):** `test-results/` is cleaned by
   Playwright. M evidence should go in a durable path, or be hashed into `tasks.md` at the gate.
3. **One task, two commits at a push point (C-08):** T-16 had one commit before P-3 and one after
   it. Either allow a "close" commit by rule, or split push-point tasks.
4. **T-02 touched `debt-034.md` outside its file list (C-09):** diagnostic tasks that write their
   log should list it.
5. **PR opened as ready instead of draft:** CL-01 (a) required a draft PR. It is now a draft;
   the PR step should check `isDraft`.
6. **Subagent rate-limit interruptions:** the incremental scratchpad logs limited the loss.
   Keep the rule, and consider smaller reviewer scopes.
7. **5 surviving mutations caught only at validation (QS-01, QS-04):** the guard and escape
   branches had no implementation-time mutation. The implementer could mutate every new guard
   or escape before handing back.
8. **Cycle limit:** not reached (implementation 1 of 3, validation 1 of 3).
