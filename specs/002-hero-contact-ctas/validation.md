# Validation — Spec 002 (consolidated) · Cycle 1/3

**Consolidated verdict: APPROVED.** No BLOCKER or MAJOR finding was raised in any focus. The
13 cycle-1 items selected by Hernán (5 MINOR compliance, 2 MINOR quality-security, 2 MINOR e2e,
4 SUGGESTION) are fixed in `83b971a` … `f5c247d` (T-17 … T-22) and re-verified below. The other
items are deferred with a destination (spec 004 or a later chore). Consolidated and re-verified
by the reviewer on 2026-11-28 (local, UTC-5) at HEAD `f5c247d` (GENESIS §C.3).
Self-correction cycles used: **1 of 3**.

| Focus | Verdict (HEAD `7ab8212`) | After cycle 1 (HEAD `f5c247d`) | Findings |
|---|---|---|---|
| Compliance | APPROVED | APPROVED | 5 MINOR (C-01 … C-05, fixed), 6 SUGGESTION (C-06, C-08 … C-11 fixed; C-07 deferred); new: C-12 SUGGESTION |
| e2e | APPROVED | APPROVED | 2 MINOR (E2E-01 fixed, E2E-02 fixed in docs → DEBT-027 / spec 004), 3 SUGGESTION (E2E-03 … E2E-05 → spec 004) |
| Quality-security | APPROVED | APPROVED | 2 MINOR (QS-01, QS-02, fixed), 8 SUGGESTION (QS-03 … QS-10, deferred); new: QS-11 SUGGESTION |

**Range.** `main...HEAD` on `feat/002-hero-contact-ctas`: the 19 original commits
(`96b449c` … `7ab8212`, T-00 … T-16) plus 7 cycle-1 commits (`2968e74` tasks, then T-17 … T-22).
Branch not pushed; no PR yet.

**Key evidence (HEAD `f5c247d`).**
- AC-002-16 (local half): `format:check`, `lint`, `typecheck`, `test` (20 files, **293 / 293**)
  and `build` all exit 0. The CI half waits for the PR.
- NFR-002: initial JS **98.04 kB gzip** (299.89 kB raw), CSS 4.42 kB; budget < 106.28 kB → PASS
  (8.24 kB headroom; +0.05 kB vs `7ab8212`, +1.24 kB vs the T-01 baseline 96.80 kB).
- AC-002-14b (pre-merge half): live `npm run check:cv-links` at 2026-11-29T04:26:39Z → EN and ES
  PASS.
- QS-02: mutation M1 is now **killed** (it survived 69/69 at `7ab8212`).
- AC-002-15 / AC-002-17: browser passes at `7ab8212` (e2e section), plus the T-19 re-measure on
  the built site after the cycle-1 UI change (fold, chip look, ES K-10 at 40 px).
- BR-006: profile README unchanged since `20ff39c`; cycle 1 changed no copy.

**Open items (not findings) → G-Merge.** See "G-Merge items" at the end: CI `frontend` green on
the PR, the first `workflow_dispatch` run of `cv-link-check.yml` after merge (ASM-002-14), the
traceability status confirmation, and no droplet deploy (no `api/` change).

---

## Cycle 1 re-verification (2026-11-28, HEAD `f5c247d`)
Every fix was checked against `git diff 7ab8212..HEAD` and the files, not against the commit
messages. Files in the diff: `AGENTS.md`, `docs/roadmap.md`, `ContactAlternatives.tsx`,
`CopyEmailControl.tsx` (+ test), `useCopyToClipboard.ts` (+ test), `cvLinkCheck.ts`, `plan.md`,
`tasks.md`. Each is in the "Files" list of its task (T-17 … T-22); nothing outside the plan.
All 7 commits follow Conventional Commits (`[T-17]` … `[T-22]`, `[002]`) and carry the
attribution trailer (`grep -c "Co-Authored-By: Claude"` → 7).

| Finding | Severity | Fix | Check (evidence) | Status |
|---|---|---|---|---|
| C-01 copy button ≠ chip look | MINOR | `cfdb044` (T-18), `6a6096b` (T-19) | `COPY_BUTTON_CLASSES` removed. The button uses `${OUTLINED_CHIP_CLASSES} ${COPY_BUTTON_EXTRA_CLASSES}` (`CopyEmailControl.tsx:96`). `OUTLINED_CHIP_CLASSES` (`:14-17`) is byte-identical to the old `CHIP_CLASSES` and is now the single source: `ContactAlternatives.tsx` imports it (`:2`, `:43`, `:77`). Test "AC-002-09 the copy button uses the outlined chip classes and keeps type button" passes. T-19 browser: the copy button (hero and card) computes like the card chips (radius 6 px, weight 400, 14 px, `text-secondary`: dark `rgb(196,202,216)`, light `rgb(58,76,104)`). Screenshot `.playwright-mcp/t19-360-es-dark-error.png` reviewed: outlined chip, regular weight | ✅ Fixed (spec §7 "outlined chip classes" option) |
| C-02 DEBT-027 hint fails AA, scope too narrow | MINOR | `f444f45` (T-21) | `docs/roadmap.md:57`: `accent-cyan-strong` hint gone (`! grep "DEBT-027.*accent-cyan-strong"` → no match). Scope now names `btn-secondary`, the contact chips, the Copy email button and the Download CV link, in the hero and the card. Measured 3.35:1 / 3.58:1. Remediation: a light-theme hover token measured at ≥ 4.5:1 on `surface-base` and `surface-card` | ✅ Fixed (docs); the hover itself → spec 004 |
| C-03 two components per file | MINOR | `cfdb044` (T-18), `6a6096b` (T-19) | `CopyIcon` → `renderCopyIcon()`, `AlternativeContactChip` → `renderAlternativeContactChip(link)` (`key` moved inside, `map(renderAlternativeContactChip)`). `grep -nE "^(export )?function [A-Z]"` → one component per file (`CopyEmailControl.tsx:83`, `ContactAlternatives.tsx:65`) | ✅ Fixed |
| C-04 missing `@async` / JSDoc | MINOR | `83b971a` (T-17), `3b0ac47` (T-20) | `copyText` has a JSDoc block with `@async` and `@returns` (`useCopyToClipboard.ts:50-57`); `grep -c "@async" cvLinkCheck.ts` → 3 (`defaultFetchPage`, `checkOne`, `checkCvLinks`) | ✅ Fixed |
| C-05 no component-level timer test | MINOR | `cfdb044` (T-18) | `CopyEmailControl.test.tsx` "AC-002-10 … (confirmation window, fake timers)": K-08 → K-07 at exactly 2000 ms (checked at 1999 ms as well); a second click restarts the window; unmount inside the window → `getTimerCount()` 1 → 0. All pass (17/17 in the file) | ✅ Fixed |
| C-06 `select-all` | SUGGESTION | `f5c247d` (T-22) | `plan.md:76-79` §1.4 note (accepted, A7, trade-off) | ✅ Fixed (recorded) |
| C-07 `[&>div]:justify-center` | SUGGESTION | — | Not taken, to keep `HeroSection.tsx` untouched in this cycle | ⏭ Deferred → later chore (`align` prop, with QS-03) |
| C-08 class order | SUGGESTION | `cfdb044` (T-18) | The appended part `justify-center min-w-40 text-sm text-text-secondary` is in constitution order. The rendered string still is not as a whole (chip classes first, then the extras), because T-18 kept `OUTLINED_CHIP_CLASSES` unchanged → residual noted as C-12 | ✅ Fixed as tasked (residual C-12) |
| C-09 AGENTS.md wording | SUGGESTION | `f444f45` (T-21) | `AGENTS.md:62`: "(network; weekly in CI, manual per release)". The row is 106 chars: the coordinator amended T-21's verify (option (a), docs table row exempt from the 100-char code limit; other rows of the same table already exceed 100) | ✅ Fixed |
| C-10 `CvLinkReport` | SUGGESTION | `f5c247d` (T-22) | `plan.md:173-175` §1.8 note | ✅ Fixed (recorded) |
| C-11 tasks header v1.1 | SUGGESTION | `f5c247d` (T-22) | `tasks.md:5` "Spec: `spec.md` v1.2" | ✅ Fixed |
| QS-01 late update / timer after unmount | MINOR | `83b971a` (T-17) | `isMountedRef` (`useCopyToClipboard.ts:29`), set in the mount effect (`:43`) and cleared in its cleanup with `clearTimer()` (`:45`); early return after the await on the success (`:61`) and the catch (`:69`) paths. `writeText` is still the first awaited call (`:60`). Test "unmounting while writeText is pending starts no timer on resolve" passes. **Mutation** (scratch copy): both guards removed → that test fails ("expected 1 to be +0"), 1 failed / 9 passed | ✅ Fixed |
| QS-02 Safari first-await rule untested | MINOR | `83b971a` (T-17) | Test "calls writeText synchronously, before any other await". **Mutation M1 re-run** in an isolated scratch copy (`scratchpad/fe`, `src` re-copied from HEAD, `diff -r` = identical before the mutation): `await Promise.resolve();` inserted before `await navigator.clipboard.writeText(text);` → "expected "spy" to be called 1 times, but got 0 times", **1 failed / 26 passed** (hook + control files). Copy restored (`diff -r` identical); checkout untouched (`git status --short` → only `M MEMORY.md`) | ✅ Fixed (M1 killed) |
| E2E-01 status region 48 px in ES | MINOR | `cfdb044` (T-18) | `text-sm` moved onto the `role="status"` div (`CopyEmailControl.tsx:102`: `min-h-10 text-sm`); the error `span` keeps only the color; JSDoc corrected ("reserves exactly two lines"). Test "the status region sets text-sm itself" passes. T-19 browser on the built site, ES K-10 forced at 360 px: status 40 → 40 px, hero GitHub / LinkedIn top 845 → 845 (dark and light), card status 40 px | ✅ Fixed |
| E2E-02 hover below AA | MINOR (known) | `f444f45` (T-21) | DEBT-027 scope now names the Copy email button and Download CV (see C-02) | ✅ Fixed (tracking); the contrast itself → spec 004 (DEBT-027) |
| E2E-03 WebKit Tab skips links | SUGGESTION | — | — | ⏭ Deferred → spec 004 |
| E2E-04 explicit focus ring token | SUGGESTION | — | — | ⏭ Deferred → spec 004 |
| E2E-05 Turnstile console noise | SUGGESTION | — | — | ⏭ Deferred → spec 004 |
| QS-03 `[&>div]` coupling | SUGGESTION | — | Same as C-07 | ⏭ Deferred → later chore |
| QS-04 `process.stdout.write` | SUGGESTION | — | — | ⏭ Deferred → later chore |
| QS-05 shared test helpers | SUGGESTION | — | Cycle 1 added a 6th `setClipboard`-style helper (`deferWriteText`) | ⏭ Deferred → later chore |
| QS-06 duplicated copy glyph | SUGGESTION | — | — | ⏭ Deferred → DEBT-025 / DEBT-026 (spec 004) |
| QS-07 workflow hardening | SUGGESTION | — | — | ⏭ Deferred → later chore |
| QS-08 fetch timeout, malformed-URL test | SUGGESTION | — | — | ⏭ Deferred → later chore |
| QS-09 redundant `aria-live` | SUGGESTION | — | Kept on purpose (older AT) | ⏭ Deferred / kept |
| QS-10 dev-only audit advisories | SUGGESTION | — | `package-lock.json` unchanged in cycle 1 | ⏭ Covered by DEBT-009 / DEBT-007 |

**T-19 browser evidence review.** The commit body of `6a6096b` and the `tasks.md` Evidence line
match. The measurements were taken on the built site (`vite preview` :4173, Playwright MCP
Chrome) with the T-19 code. Since then, the only frontend change is `cvLinkCheck.ts`
(`git diff --stat 6a6096b HEAD -- frontend` → 3 JSDoc lines), which no app code imports (only
`cvLinkCheck.live.ts` and its test do). The re-measure therefore stands for HEAD, and I did not
re-run the browser. The six screenshots exist under `.playwright-mcp/t19-*.png` (gitignored). The
fold boxes (View my work 31,541,139,49 / Download CV 182,541,132,49, bottom 590 ≤ 640) equal the
e2e reviewer's at `7ab8212`: the chip change did not move the CTAs. No server was started by
this reviewer, so ports 4173 and 5173 were not touched.

### New findings (cycle-1 code)
| ID | Severity | File:line | Finding | Suggested action |
|---|---|---|---|---|
| C-12 | SUGGESTION | `frontend/src/components/ui/CopyEmailControl.tsx:14-17, 24, 96` | The copy button's rendered class string is not in constitution order as a whole (Title IV: layout → sizing → spacing → typography → colors → borders → …). `OUTLINED_CHIP_CLASSES` already puts the borders before `px-3 py-2`, and the appended `justify-center min-w-40 …` comes after the transitions. This is an accepted consequence of T-18 keeping the chip string byte-identical (C-01). Tailwind output is unaffected | Reorder `OUTLINED_CHIP_CLASSES` when C-07 / QS-03 touch these files (later chore), or let a class-sorting formatter own it |
| QS-11 | SUGGESTION | `frontend/src/hooks/useCopyToClipboard.ts:69`, `useCopyToClipboard.test.ts` "unmounting while writeText is pending ignores a later rejection" | Removing only the catch-path guard is not detected: the catch path starts no timer, and React 18 ignores a state update after unmount. Both "pending" tests also assert `result.current.copyStatus` after `unmount()`, which is the last rendered value and cannot change. The guard is correct but, for now, behaviorally inert | Accept as defensive code, or drop the stale `copyStatus` assertions in the shared-helper chore (QS-05) |

No BLOCKER, MAJOR or MINOR finding is new.

### Re-run of the pipeline (Windows 11, Git Bash, Node 22.17.0, working tree, `--prefix frontend`, HEAD `f5c247d`)
```text
format:check  exit 0   All matched files use Prettier code style!
lint          exit 0   eslint . --max-warnings 0 (no output)
typecheck     exit 0   tsc -b
test          exit 0   Test Files 20 passed (20) · Tests 293 passed (293)
build         exit 0
  dist/index.html                           0.79 kB │ gzip:  0.47 kB
  dist/assets/index-d6GygLuH.css           19.43 kB │ gzip:  4.42 kB
  dist/assets/AboutSection-BbnZUfXr.js      3.84 kB │ gzip:  1.20 kB
  dist/assets/ContactSection-CQpVFxDs.js    5.15 kB │ gzip:  2.13 kB
  dist/assets/PortfolioSection-ChxR-ZtK.js 29.43 kB │ gzip:  9.43 kB
  dist/assets/index-ChLx_GZk.js           299.89 kB │ gzip: 98.04 kB
git status --short after build → " M MEMORY.md" (Coordinator's, pre-existing)
check:cv-links (2026-11-29T04:26:39Z, live network)
  PASS en https://drive.google.com/file/d/1GWU6MBvnigqTEpdCfcVcLMPqUa60Cf-7/view — 200, /view,
       title contains Hernan_Cardona_CV_EN_ATS.pdf
  PASS es https://drive.google.com/file/d/1SnzOeIDChiTw8Oiac2KDDpGBrh5jGRun/view — 200, /view,
       title contains Hernan_Cardona_CV_ES_ATS.pdf
  Test Files 1 passed (1) · Tests 1 passed (1)
```
- **Bundle (NFR-002, AC-002-16):** initial JS 98.04 kB gzip < 106.28 kB budget (spec 000
  96.62 kB + 10 %) → **PASS**.
- The CSS hash is unchanged (`index-d6GygLuH.css`): every class used by the new chip look
  already existed in the stylesheet.
- No line over 100 chars in the six changed source and test files (`awk 'length > 100'` → none).
- The added lines contain no `console.`, `eslint-disable`, `TODO` or `dangerouslySetInnerHTML`.
- No dependency change in cycle 1.

---

## Focus: compliance (HEAD `7ab8212`, re-verified at `f5c247d`)
> Section kept as written at `7ab8212`. The status of each finding after cycle 1 is in "Cycle 1 re-verification" above.

Scope: spec `specs/002-hero-contact-ctas/spec.md` v1.2, `plan.md`, `tasks.md`, `baseline.md`, and
`git diff main...HEAD` on `feat/002-hero-contact-ctas` (19 commits, `96b449c` … `7ab8212`), checked
against `docs/constitution.md`, `AGENTS.md`, `docs/glossary.md`, `docs/traceability.md`, BR-005 /
BR-006 and the profile README. `MEMORY.md` (coordinator working copy) ignored. No code or tests
modified.

### Commands run (evidence)
| Command (from repo root) | Result |
|---|---|
| `npm run format:check --prefix frontend` | "All matched files use Prettier code style!" exit 0 |
| `npm run lint --prefix frontend` | exit 0 (`--max-warnings 0`) |
| `npm run typecheck --prefix frontend` | `tsc -b` exit 0 |
| `npm test --prefix frontend -- --coverage.enabled=false` | Test Files 20 passed (20) · Tests 284 passed (284) · exit 0 |
| `npm run build --prefix frontend` | built; `index-B-Z9z_bt.js` 299.78 kB / **97.99 kB gzip**, CSS 4.42 kB gzip; budget < 106.28 kB (spec 000 96.62 kB + 10 %) → PASS |
| `npm run check:cv-links --prefix frontend` (2026-11-29T00:18:03Z, Node v22.17.0) | `PASS en …/1GWU6MBvnigqTEpdCfcVcLMPqUa60Cf-7/view — 200, /view, title contains Hernan_Cardona_CV_EN_ATS.pdf` · `PASS es …/1SnzOeIDChiTw8Oiac2KDDpGBrh5jGRun/view — 200, /view, title contains Hernan_Cardona_CV_ES_ATS.pdf` · 1 passed |
| `grep -rn "mailto" frontend/src` (non-test) | no match (exit 1) |
| `gh api repos/hervid2/hervid2/readme` + latest commit | README unchanged since `20ff39c` (2026-11-20T22:21:31Z), same revision the spec traced |
| `awk 'length > 100'` over every changed source file | only `i18n/en.ts:14` (116) and `i18n/es.ts:14` (113), the K-03 string literals; `src/i18n/**` has `ignoreStrings` by ESLint config (ASM-000-01) → compliant |
| `git show --name-only` per commit vs `tasks.md` "Files" | every file is inside its task's list (plus `tasks.md` Evidence) — no out-of-plan file |

### AC → test / evidence traceability
| AC | Type | Test / evidence | Verdict |
|---|---|---|---|
| AC-002-01 | U | `i18n/dictionaries.test.ts` "AC-002-01 …" (EN/ES role, stack, statement literals; K-05…K-10; K-04/K-11 unchanged) | ✅ |
| AC-002-02 | U | `i18n/dictionaries.test.ts` "AC-002-02 no %s hero string contains …" | ✅ |
| AC-002-03 | C | `HeroSection.test.tsx` AC-002-03 ×2 (DOM order via `compareDocumentPosition`; same nodes after EN→ES) | ✅ |
| AC-002-04 | U | `data/contact.test.ts` AC-002-04 ×4 (exact BR-005 URLs, keys, file names) | ✅ |
| AC-002-05 | C | `HeroSection.test.tsx` (inside `#home`, first render, href/target/rel), `DownloadCvLink.test.tsx` | ✅ |
| AC-002-06 | C | `DownloadCvLink.test.tsx` (switch without remount; stored `es` → ES URL first render) | ✅ |
| AC-002-07 | C | `HeroSection.test.tsx` AC-002-07 ×4 (order EN/ES, switch, `scrollIntoView` context `#portfolio` / `#contact`) | ✅ |
| AC-002-08 | C | `ContactAlternatives.test.tsx` AC-002-08 ×4 (in `#contact`, EN/ES, switch same node, chip order) | ✅ |
| AC-002-09 | C | `HeroSection.test.tsx`, `ContactAlternatives.test.tsx`, `CopyEmailControl.test.tsx` (email text, K-07 button, empty `role="status"`, no `mailto`) | ✅ |
| AC-002-10 | C | `CopyEmailControl.test.tsx` (native `button[type=button]`, click → `writeText(PUBLIC_EMAIL)` once per activation, K-08 + K-09, EN/ES), `HeroSection.test.tsx` (hero click → K-08), `ContactAlternatives.test.tsx` (independence), `useCopyToClipboard.test.ts` (2000 ms revert, restart, unmount `getTimerCount()` 0) | ✅ with C-05 |
| AC-002-11 | C | `CopyEmailControl.test.tsx` AC-002-11 ×4 (undefined clipboard, rejected write, K-10 in status, email kept, retry, EN/ES), `useCopyToClipboard.test.ts` | ✅ |
| AC-002-12 | U | `data/contact.test.ts` AC-002-12; README line 13 / 110 `hdcardonab@gmail.com` | ✅ |
| AC-002-13 | C | `HeroSection.test.tsx` AC-002-13 | ✅ |
| AC-002-14a | U | `utils/cvLinkCheck.test.ts` 12 tests (exact `cvUrl.en`/`cvUrl.es` fetched; pass; 404; sign-in host; other host; 429; 200 anti-bot; swapped name; other id; name outside `<title>`) | ✅ |
| AC-002-14b | M | Live run above (and T-11 run 2026-11-29T00:02Z); workflow: `schedule` cron `0 13 * * 1`, `workflow_dispatch`, `permissions: contents: read`, no `secrets.`/`env`, header notes 60-day disable + false alarms. First green `workflow_dispatch` after merge = G-Merge follow-up (ASM-002-14) | ✅ (pre-merge part) |
| AC-002-15 | M | Owned by Reviewer B (e2e). `baseline.md` after runs: 2914 / 7252 / 4642 ms, median 4642 ≤ 7456 ms, CLS 0.000, LCP element h1 → PASS; T-13 correctly skipped. Implementer fold/copy evidence was on `npm run dev`; the AC requires the built site (`npm run preview`) | ⏳ e2e |
| AC-002-16 | regression | Local five commands green (above); bundle +1.19 kB vs T-01, < budget. CI `frontend` job on the PR pending (no PR yet) | ⏳ CI on PR |
| AC-002-17 | M | Owned by Reviewer B (WebKit, fresh session; `playwright-webkit` server added by T-12) | ⏳ e2e |

`docs/traceability.md`: FR-010, FR-011, FR-017 rows list the same AC sets and test files as the
grep of AC ids in the test files; the cross-cutting AC-002-15/16/17 paragraph points to
`validation.md`. Status "🧪 Tested (spec 002), to be confirmed at G-Merge" — consistent.

### BR-006 / EN-ES parity
- K-01 "Full Stack Developer" and K-02 stack line equal README line 5 verbatim; K-03 EN/ES equal
  the G-Spec-approved literals (spec §7); no "desktop"/"escritorio" in `hero`; email equals README.
  No copy on the branch contradicts the README (the README's `mailto:` badge is the README's own
  channel; the site's copy-only rule is the owner decision of 2026-11-26).
- `AppDictionary` gains `hero.stack` and `contactActions` (6 keys); `en.ts` / `es.ts` both
  typed `AppDictionary` → parity enforced by `tsc`; values pinned by AC-002-01.
- No hard-coded user-visible string in the new components (email comes from `data/contact.ts`,
  K-12; the SVG is `aria-hidden`).
- Colors: tokens only (`text-text-primary`, `text-text-secondary`, `border-border-subtle`,
  `accent-cyan`); no `green-`/`red-`/hex.

### Implementer-flagged items — judgement
| Item | Judgement |
|---|---|
| `select-all` on the email (T-05, `CopyEmailControl.tsx:84`) | **Accepted.** CSS `user-select: all` keeps the address selectable (spec A7 only forbids `user-select: none`), is not programmatic selection (ASM-002-06 is about JS selection / `execCommand`), and makes K-10's instruction "Select the email to copy it" one tap. Trade-off: partial selection is no longer possible. Record it in plan §1.4 at close; e2e/WebKit pass should confirm tap behaviour (C-06). |
| Hero `items-center [&>div]:justify-center` (T-08, `HeroSection.tsx:18`) | **Accepted.** No token rule is broken (an arbitrary *variant*, not an arbitrary color or value; `min-h-[calc(…)]` already exists in the same file). It couples `HeroSection` to `CopyEmailControl`'s internal DOM, so an `align` prop would be cleaner (C-07). |
| `min-w-40` estimate (T-05) | **Accepted.** 160 px; T-08 browser evidence shows the button box 93–253 px unchanged across idle / "Copied!" / revert in EN and ES at 360 px and 1280 px (CL-12). Reviewer B re-confirms on `preview`. |
| `CvLinkReport` type deviation (T-10) | **Accepted.** `CvLinkReport extends CvLinkResult` with `language` and `url`; still assignable to the plan's `CvLinkResult[]`, needed by the live runner's per-language output. Note it in plan §1.8 at close (C-10). |
| AGENTS.md row wording (T-15, `AGENTS.md:62`) | **Minor wording loss:** "(network; weekly CI, per release)" drops "manual" from the task's "(weekly in CI and manual per release)". Shortening to 96 chars was not required (AGENTS.md table rows already exceed 100). CI harness guard unaffected (C-09). |
| DEBT-026 / DEBT-027 extra wording (T-14) | DEBT-026 hint ("e.g. reuse `useCopyToClipboard`") is fine. DEBT-027 hint ("e.g. `accent-cyan-strong` in the light theme") is **wrong**: measured 4.32:1 on light `surface-base` (fails AA 4.5:1). See C-02. |

### Findings
| ID | Severity | File:line | Finding | Recommended fix |
|---|---|---|---|---|
| C-01 | MINOR | `frontend/src/components/ui/CopyEmailControl.tsx:14-17` | Spec §7 (email row): "The button uses `btn-secondary` or the outlined chip classes." `COPY_BUTTON_CLASSES` is a third style (`rounded-lg`, `font-semibold`, `text-text-primary`, `px-3 py-2`), so in the contact card it differs from the adjacent chips (`rounded-md`, `text-text-secondary`, regular weight) and in the hero from `btn-secondary` (padding/size). Tokens only, so no a11y/brand break. | Use the chip classes (plus `min-w-40 justify-center`) or `btn-secondary` with responsive padding; or, if Hernán prefers the current look, amend spec §7 (Art. 13) before G-Merge. |
| C-02 | MINOR | `docs/roadmap.md:57` (DEBT-027) | The remediation hint "e.g. `accent-cyan-strong` in the light theme" fails AA: `rgb(0 128 153)` on light `surface-base` `rgb(242 248 255)` = **4.32:1** (< 4.5:1; 4.62:1 only on `surface-card`). Also the scope names "`btn-secondary` and the contact chips" but not the new hero/contact "Copy email" button, which has the same `hover:text-accent-cyan` (3.35:1 on `surface-base` in the hero). AC-002-15 relies on DEBT-027 to excuse that hover. | Drop or correct the hint (a darker light-theme token, measured), and add the Copy email button to DEBT-027's scope. |
| C-03 | MINOR | `frontend/src/components/ui/CopyEmailControl.tsx:24` (`CopyIcon`), `frontend/src/components/sections/ContactAlternatives.tsx:49` (`AlternativeContactChip`) | Constitution Title IV (React): "One component per file." These are the first files in `components/` with two components (checked: none on `main`). The repo precedent is a render helper (`CredentialRow.tsx` `renderCopyIcon`). | Turn them into render helpers (`renderCopyIcon()`, `renderAlternativeContactChip(link)`) or move them to their own files. |
| C-04 | MINOR | `frontend/src/utils/cvLinkCheck.ts:110,122,139`; `frontend/src/hooks/useCopyToClipboard.ts:43` | Constitution Title IV JSDoc: "`@async` where it applies". `defaultFetchPage`, `checkOne`, `checkCvLinks` lack `@async`; `copyText` has no JSDoc at all (its sibling `clearTimer` has one). Precedent: `services/api/contactApi.ts`, `hooks/useContactForm.ts`. ESLint does not enforce it, so the gate passed. | Add `@async` to the three functions and a JSDoc block (with `@async`, `@returns`) to `copyText`. |
| C-05 | MINOR | `frontend/src/components/ui/CopyEmailControl.test.tsx`, `HeroSection.test.tsx` | AC-002-10 is type (C) on "the hero Copy email control", but the 2000 ms revert to K-07, the restart and the unmount `getTimerCount()` are only asserted on the hook (`useCopyToClipboard.test.ts`). A component regression (e.g. a sticky local "copied" label) would not be caught. Traceability is still valid. | Add one fake-timer component test: click → K-08 → advance 2000 ms → K-07; unmount inside the window → `vi.getTimerCount()` 0. |
| C-06 | SUGGESTION | `CopyEmailControl.tsx:84` | `select-all` accepted (see table). | Record in plan §1.4 at close; Reviewer B checks tap/selection in WebKit. |
| C-07 | SUGGESTION | `HeroSection.tsx:18` | `[&>div]:justify-center` depends on `CopyEmailControl`'s child `div`s. | Replace with an `align?: "center" \| "start"` prop when C-01/C-03 are touched. |
| C-08 | SUGGESTION | `CopyEmailControl.tsx:15` | Class order (constitution Title IV / `ui-tokens-motion` rule 5): `items-center justify-center` (layout) come after `min-w-40` (sizing). | Reorder to `inline-flex items-center justify-center min-w-40 …`. |
| C-09 | SUGGESTION | `AGENTS.md:62` | Row says "weekly CI, per release"; task text and NFR-013 say manual per release. | "(network; weekly in CI, manual per release)". |
| C-10 | SUGGESTION | `specs/002-hero-contact-ctas/plan.md` §1.8 | Plan names `checkCvLinks(): Promise<CvLinkResult[]>`; code returns `CvLinkReport[]` (subtype). | Note the subtype in plan §1.8 at close. |
| C-11 | SUGGESTION | `specs/002-hero-contact-ctas/tasks.md:5` | Header still says "Spec: `spec.md` v1.1"; spec is v1.2 (T-09/T-13 already cite v1.2). | Update the header at close. |

No BLOCKER or MAJOR findings.

### Definition of Done (compliance view)
- [x] Every file in the diff belongs to its task's "Files" list (or `tasks.md` Evidence); no out-of-plan edit, no new dependency (`package.json` gains only a script).
- [x] One task = one commit; Conventional Commits with `[T-NN]` / `[002]`; attribution line on all 19 commits.
- [x] Every AC-002-01 … AC-002-14a has ≥ 1 automated test with the AC id in its name; AC-002-14b pre-merge part evidenced.
- [x] `docs/traceability.md` rows FR-010 / FR-011 / FR-017 match the tests.
- [x] EN/ES parity (typed `AppDictionary`, AC-002-01 literals); copy matches the profile README (BR-006, `20ff39c`).
- [x] BR-005 URLs exact; `rel="noopener noreferrer"` + `target="_blank"` (NFR-011); no `mailto:`.
- [x] Tokens only; no hex / default palette colors.
- [x] ≤ 100 chars/line (except the K-03 literals, allowed in `src/i18n/**`); ≤ 40 lines/function (lint green).
- [ ] JSDoc complete incl. `@async` (C-04).
- [ ] One component per file (C-03).
- [x] format:check, lint, typecheck, test (284/284), build green locally; bundle 97.99 kB gzip < 106.28 kB.
- [x] Docs tasks: ASM-009 Confirmed, DEBT-026/027/028 added, NFR-013 updated, glossary / overview / AGENTS rows added (DEBT-027 wording: C-02).
- [ ] AC-002-15 and AC-002-17 browser passes on the built site — Reviewer B (e2e).
- [ ] AC-002-16 CI `frontend` job green on the PR — at PR time.
- [ ] AC-002-14b first green `workflow_dispatch` after merge — G-Merge follow-up (ASM-002-14).
- [x] No `api/` change → no droplet deploy needed.

### Verdict
**APPROVED (compliance)** — no BLOCKER or MAJOR findings; 5 MINOR (C-01 … C-05) and 6
SUGGESTION (C-06 … C-11). The MINORs are cheap and recommended before G-Merge (C-01 needs a
Hernán call: fix the code or amend spec §7). Final G-Merge still depends on Reviewer B's AC-002-15
/ AC-002-17 and the PR's CI run.

---

## Focus: e2e (HEAD `7ab8212`; built site; T-19 re-measure at `6a6096b`)
> Section kept as written at `7ab8212`. The status of each finding after cycle 1 is in "Cycle 1 re-verification" above.

**Branch / commit:** `feat/002-hero-contact-ctas` @ `7ab8212` (working tree: only `MEMORY.md`
modified, not by this reviewer). **Focus:** e2e — AC-002-15 (Chromium) and AC-002-17 (WebKit
approximation). **Verdict:** **APPROVED** (0 BLOCKER, 0 MAJOR; 2 MINOR, 3 SUGGESTION).

### Environment
- Built site: `npm run build --prefix frontend` at `7ab8212` (Vite 5.4.21; `index-B-Z9z_bt.js`
  299.78 kB raw / 97.99 kB gzip, `index-d6GygLuH.css` 4.42 kB gzip, same as the T-09 record),
  then `npm run preview --prefix frontend -- --port 4173 --strictPort` (`http://localhost:4173`).
  The `npm run dev` checks of T-08 were **not** reused.
- **Chromium pass (AC-002-15):** Playwright MCP `@playwright/mcp@0.0.86`, installed Chrome
  (headed). At "360 px" Chrome keeps a classic 15 px scrollbar, so the layout width is 345 px
  (`clientWidth`): stricter than a phone with overlay scrollbars.
- **WebKit pass (AC-002-17), "WebKit approximation", not real Safari (ASM-002-11):** Playwright
  CLI library `1.66.0-alpha-2026-11-18`, WebKit 27.2 (rev 2395, already installed), headless,
  driven by `scratchpad/webkit/webkit-pass.cjs` run with
  `npx -y -p playwright@1.66.0-alpha-2026-11-18 -c "node webkit-pass.cjs"`. Nothing was added
  to the repository.
  - **Deviation from D-2 (recorded):** D-2 = A planned the `playwright-webkit` MCP server, but it
    was not loaded in this session. Hernán approved option A on 2026-11-28: use the pinned
    Playwright CLI/library instead, with the same Playwright version and WebKit revision as the
    MCP pin.
- Theme and language were set through `localStorage` (`portfolio-theme`,
  `portfolio-language`) and the page was reloaded. The live switch was also tested through the
  ES button.
- Evidence files (absolute paths). Chromium screenshots are under
  `C:\Users\hervi\AppData\Local\Temp\claude\59be369d87910c15\05006d0f-d271-41ce-8ed8-bbe47b278633\scratchpad\shots\`.
  WebKit screenshots are under
  `C:\Users\hervi\AppData\Local\Temp\claude\59be369d87910c15\05006d0f-d271-41ce-8ed8-bbe47b278633\scratchpad\webkit\shots\`,
  and the raw WebKit output is
  `C:\Users\hervi\AppData\Local\Temp\claude\59be369d87910c15\05006d0f-d271-41ce-8ed8-bbe47b278633\scratchpad\webkit\webkit-results.json`.

### AC-002-15 — Chromium, built site

**Fold and layout (hero).** Boxes were taken after the entrance animation, with no scroll
(`scrollY = 0`). Values are CSS px, given as x, y, w×h, bottom.

| Combo | View my work | Download CV | Get in Touch | In viewport? | `scrollWidth` = `clientWidth` |
|---|---|---|---|---|---|
| EN dark 360×640 | 31.2, 540.7, 139.1×49.4, b590.1 | 182.3, 540.7, 132×49.4, b590.1 (r314.3) | 110.7, 602.1, row 2, centered (center 172.75 = 345/2) | CV fully inside (590.1 ≤ 640, 314.3 ≤ 345) | 345 = 345 |
| EN light 360×640 | same as dark | same | same | yes | 345 = 345 |
| ES dark 360×640 | 33.6, 540.7, 135.8×49.4 | 181.4, 540.7, 130.4×49.4, b590.1 (r311.8) | 112.4, 602.1, row 2 | yes | 345 = 345 |
| ES light 360×640 | same as ES dark | same | same | yes | 345 = 345 |
| EN dark/light 1280×720 | 395.2, 432.8 | 566.3, 432.8 | 730.3, 432.8 (one row) | CTAs b482.2; email row: copy button b543.6, status b591.6, all < 720 | 1266 = 1266 |
| ES dark/light 1280×720 | 399.4, 432.8 | 567.2, 432.8 | 729.6, 432.8 (one row) | same | 1266 = 1266 |

- **Result:** row 1 holds View my work and Download CV, and Get in Touch sits on row 2 at 360 px
  in EN and ES. At 1280×720 all three CTAs share one row, and the email row is inside the
  viewport. **PASS.**
- **Screenshots:** `shots\chrome-hero-{en,es}-{dark,light}-{360x640,1280x720}.png` (8 files).

**Contact card.** At 360 px in EN and ES, dark and light: the card is 305.5 px wide
(`scrollWidth` 304 = `clientWidth` 304), with no page horizontal scroll (345 = 345).
- Chip rows: [Download CV, GitHub] on row 1, then [LinkedIn].
- The email (173.4 px wide) and "Copy email" (160 px) stack inside the card.
- At 1280 px everything is on one line.
- `a[href^="mailto:"]` count = 0 in every combo.
- Screenshots: `shots\chrome-contact-card-{en,es}-{dark,light}-{360,1280}.png`.

**Copy does not move the CTAs (CL-12).**
- Method: positions of the h1 and the three CTAs (document coordinates) before and after a copy.
- 1280 EN/ES, keyboard Enter: positions identical. The button width stays 160 px with "Copied!" and
  with "¡Copiado!".
- 360 dark and light, click: positions identical.
- Error state (clipboard set to `undefined`), 360 and 1280, EN and ES: CTA positions identical
  (see MINOR E2E-01 for the region below the CTAs).

**Tab order and visible focus.** Tabbing from the hero h1, the order is identical in EN and ES:

| Step | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Control | View my work (`BUTTON`) | Download CV (`A`) | Get in Touch (`BUTTON`) | Copy email (`BUTTON`) | GitHub | LinkedIn |

- Every step matches `:focus-visible`, with Chrome's `outline: auto` dual ring (dark #101010 inner,
  white outer). **Matches §7.**
- Contact card, from its h3: Download CV → GitHub → LinkedIn → Copy email, all `:focus-visible`.
- Screenshots: `shots\chrome-focus-{dark,light}-{view,cv,touch,copy}.png`.

**Enter AND Space on the native button, with a real clipboard (D-1 = A).**
- Setup: `grantPermissions(['clipboard-read','clipboard-write'])`, then the clipboard is preloaded
  with `SENTINEL`.
- Hero EN: Enter → `readText()` = `hdcardonab@gmail.com`, label "Copied!", status "Email copied
  to the clipboard". After 2.3 s: "Copy email", status empty. Space (clipboard reset to
  `SENTINEL2`) → `readText()` = `hdcardonab@gmail.com`, "Copied!" and K-09.
- Hero ES: the same, with "¡Copiado!" / "Correo copiado al portapapeles", and "Copiar correo"
  after the window.
- Contact EN: Enter and Space each → "Copied!" + K-09 + clipboard = email. At the same moment
  the hero control still reads "Copy email" (independent state, ASM-002-04).
- MutationObserver timeline (click, EN): "Copied!" at 67 ms, "Copy email" at 2080 ms
  (2000 ms window).
- **PASS.** Screenshot: `shots\chrome-copied-enter-{en,es}-1280.png`.

**Error state (E1).**
- Setup: `navigator.clipboard` redefined as `undefined`.
- Result: K-10 is visible inside the status region, the label stays K-07, and the email is still
  rendered. EN text: "Couldn't copy. Select the email to copy it."; ES: "No se pudo copiar.
  Selecciona el correo para copiarlo.".
- No `pageerror` events.
- Screenshots: `shots\chrome-contact-error-{dark,light}.png`, `shots\chrome-hero-error-{en,es}-{360,1280}.png`.

**Download CV opens the right file in a new tab.** The popup is caught with
`context.waitForEvent('page')`.

| Lang | Hero popup URL | Popup title | Contact popup |
|---|---|---|---|
| EN | `https://drive.google.com/file/d/1GWU6MBvnigqTEpdCfcVcLMPqUa60Cf-7/view` | `Hernan_Cardona_CV_EN_ATS.pdf - Google Drive` | same URL and title |
| ES | `https://drive.google.com/file/d/1SnzOeIDChiTw8Oiac2KDDpGBrh5jGRun/view` | `Hernan_Cardona_CV_ES_ATS.pdf - Google Drive` | same URL and title |

- `window.opener === null` in the popup, and the site tab stays at `/` with `scrollY = 0`.
- Live switch from EN to ES through the ES button, without a reload (a `window` marker
  survived): `href` EN → ES URL, `aria-label` "Descargar CV (PDF, se abre en una pestaña nueva)".
- Screenshots: `shots\chrome-cv-tab-{en,es}.png`.

**Contrast.** WCAG ratios computed from the computed colours against the effective background,
at 1280 EN.

| Control | Dark rest | Dark hover | Dark focus (text) | Light rest | Light hover | Light focus (text) |
|---|---|---|---|---|---|---|
| Hero View my work (`btn-primary`, 16 px / 600) | 12.08 | 10.12 | 12.08 | 5.87 | 4.55 | 5.87 |
| Hero Download CV (`btn-secondary`) | 18.60 | 11.46 | 18.60 | 15.84 | **3.35** (DEBT-027) | 15.84 |
| Hero Get in Touch (`btn-secondary`) | 18.60 | 11.46 | 18.60 | 15.84 | **3.35** (DEBT-027) | 15.84 |
| Hero Copy email (14 px / 600) | 18.60 | 11.46 | 18.60 | 15.84 | **3.35** (DEBT-027 pattern) | 15.84 |
| Hero email text | 18.60 | — | — | 15.84 | — | — |
| Contact Download CV chip (14 px / 400) | 11.42 | 10.79 | 11.42 | 8.70 | **3.58** (DEBT-027) | 8.70 |
| Contact Copy email | 17.50 | 10.79 | 17.50 | 16.93 | **3.58** (DEBT-027 pattern) | 16.93 |
| Contact email text | 17.50 | — | — | 16.93 | — | — |
| K-10 error text (`text-text-secondary`, 14 px) | 11.42 (card) | — | — | 8.70 (card) | — | — |

- **Focus ring:** Chrome draws a UA dual ring.
  - Dark theme: the white outer ring is 19.93:1 on `surface-base` and 18.76:1 on `surface-card`.
  - Light theme: the #101010 inner ring is 17.80:1 on `surface-base` and 19.03:1 on white.
  - On the cyan `btn-primary`: #101010 is 10.94:1 (dark theme) and 5.32:1 (light theme).
  - So at least one ring passes 3:1 (WCAG 1.4.11) everywhere.
- **Result:** rest and focus pass AA in both themes. Light-theme hover fails as already known
  (DEBT-027). The new Copy email button shares the same hover pattern (see E2E-02).

**Reduced motion (NFR-004).** With `emulateMedia({reducedMotion:'reduce'})`
(`matchMedia(...).matches = true`), the click confirmation still appears in EN and ES:
- MutationObserver timeline, EN: "Copied!" + K-09 at 62 ms, then "Copy email" at 2074 ms.
- ES: "¡Copiado!" + K-09 at 63 ms, then reset at 2075 ms.
- The clipboard holds the email.
- **PASS.** Screenshot: `shots\chrome-reduced-motion-copied-en-1280.png`.

**axe (attempted, ran).** axe-core 4.10.2 was injected from cdnjs (one-off, not added to the
repo).
- Run 1: `#home` + `#contact`, all rules, dark and light × EN and ES → **0 violations**.
- Run 2: WCAG 2A/2AA/2.1AA/2.2AA + best-practice tags, 360 and 1280 × dark and light, EN.
  - `#home`: 0 violations, 0 incomplete, 20 passes.
  - `#contact`: 0 violations, 25 passes, 1 incomplete. The incomplete item is `color-contrast`
    on the pre-existing form `#message` textarea ("background partially obscured"), which is
    outside this spec.
- **0 serious / critical. PASS.**

**Console and network.**
- No `pageerror` on any flow.
- The only console errors and warnings during the whole session are Cloudflare Turnstile
  `110200` / HTTP 400 from `challenges.cloudflare.com`. This is the widget refusing
  `localhost`: pre-existing and unrelated (E2E-05).
- Grep of the MCP console log (318 lines) for "error" lines without cloudflare or turnstile:
  none.

**LCP no-regression: record verified, not rerun.** The `baseline.md` "After (T-09)" table
holds 3 runs: 2914 / 7252 / 4642 ms.
- Median 4642 ms ≤ 7456 ms; CLS 0.000 in all 3 runs; LCP element = `section#home h1` in all 3.
  PASS as recorded.
- No re-run was needed: `git diff --stat 2382fa4 HEAD -- frontend/` shows only
  `utils/cvLinkCheck*`, Vitest configs, `tsconfig.node.json` and `package.json` scripts.
- None of those files is imported by app code (grep), and the built initial JS today
  (299.78 kB raw) is byte-for-byte the T-09 size.
- NFR-001 itself stays failed (DEBT-028, known).

**Pre-render `curl` check:** N/A. Spec 002 does not pre-render (that is spec 004); the routes
are unchanged.

### AC-002-17 — WebKit approximation (Playwright WebKit 27.2 on Windows; not real Safari)

| Combo | View my work (y, bottom) | Download CV box | Get in Touch | H-scroll (`scrollWidth`/`clientWidth`) | Contact card (`scrollWidth`/`clientWidth`) |
|---|---|---|---|---|---|
| EN dark/light 360×640 | 541, b591 | 187.9, 541, 137.1×50, b591, r325 (inside 360×640) | 114.7, 603 (row 2) | 360/360 | 318/318 |
| ES dark/light 360×640 | 541, b591 | 186.4, 541, 139×50, b591, r325.4 (inside) | 117.2, 603 (row 2) | 360/360 | 318/318 |
| EN/ES dark/light 1280×720 | 433, b483 | one row | one row | 1280/1280 | 830/830 |

- **Fold rule:** holds in EN and ES at 360×640. **No horizontal scroll** in any of the 8 combos.
  `mailto:` count = 0.
- **Contact links:** Download CV has `target=_blank` and `rel="noopener noreferrer"`, with the
  per-language URL.
- **Screenshots:** `webkit\shots\webkit-hero-{en,es}-{dark,light}-{360x640,1280x720}.png`.

**Clipboard in WebKit.**
- `grantPermissions(['clipboard-read','clipboard-write'])` → "Unknown permission:
  clipboard-write". This is a WebKit limitation, recorded.
- `clipboard-read` alone was granted. WebKit allows `writeText` on a user gesture without a
  permission.

**Enter, Space and click on the copy button (1280, dark).** MutationObserver timelines:

| Lang | Enter → reset | Space → reset | Click → reset | `readText()` after Enter / Space |
|---|---|---|---|---|
| EN | "Copied!" + "Email copied to the clipboard" at 12 ms → "Copy email" at 2050 ms | 3 ms → 2038 ms | 67 ms → 2102 ms | `hdcardonab@gmail.com` |
| ES | "¡Copiado!" + K-09 at 8 ms → reset at 2047 ms | 4 ms → 2046 ms | 52 ms → 2084 ms | `hdcardonab@gmail.com` |

- The success path runs only after `writeText` resolves, so the user-activation rule
  (`writeText` is the first awaited call, CL-10) holds in WebKit.
- **Error path** (clipboard `undefined`): K-10 is visible in EN and ES, the label stays K-07, and
  no error escapes.
- **Download CV popup URL:** EN → `.../1GWU6MBvnigqTEpdCfcVcLMPqUa60Cf-7/view`, ES →
  `.../1SnzOeIDChiTw8Oiac2KDDpGBrh5jGRun/view`.
- **Screenshot:** `webkit\shots\webkit-copied-{en,es}-1280.png`.

**Tab in WebKit.**
- Tab from the h1 visits View my work → Get in Touch → Copy email → (portfolio filter "All").
- It skips the `<a>` Download CV, as Safari does by default ("Press Tab to highlight each item"
  is off). `Alt+Tab` through Playwright on Windows did not change this.
- Not an app defect; see E2E-03.
- **pageerror:** 12 entries, all "Blocked a frame with origin https://challenges.cloudflare.com
  ..." (Turnstile on http localhost). None come from app code.

**Result:** AC-002-17 **PASS** (WebKit approximation). Real Safari and iOS are untested
(ASM-002-11), and D-9 (email auto-linking) is still an optional owner check.

### Findings
| ID | Severity | Where | Finding | Evidence |
|---|---|---|---|---|
| E2E-01 | MINOR | `frontend/src/components/ui/CopyEmailControl.tsx:90` (`min-h-10`); comment at `:68` | The status region reserves 40 px, but its line boxes take the inherited 24 px line height (the `text-sm` span does not set the block's strut). So a 2-line K-10 is 48 px. In ES at 360 px the hero region grew from 40 to 48 px and `#home` from 788.1 to 796.1 px, pushing the profile links down 8 px. The CTAs did not move, so CL-12 as written still holds. The comment "reserves two lines" is inaccurate. Fix: `text-sm` on the status `div` itself (20 px lines → 40 px), or `min-h-12`. | `chrome-hero-error-es-360.png`. Measured status: `[20, 305.5 w, 48 h]` after the error, `[.., 0 w, 40 h]` before |
| E2E-02 | MINOR (known, tracked) | `CopyEmailControl.tsx:15-17` (`COPY_BUTTON_CLASSES`), `.btn-secondary`, contact `CHIP_CLASSES` | Light-theme hover is below AA: 3.35:1 in the hero, 3.58:1 in the card. The new controls (Download CV, and the Copy email button, which copies the same hover pattern) inherit the DEBT-027 failure. Accepted by OQ-002-08. Confirm DEBT-027's scope names the Copy email button too, so spec 004 fixes it in one place. | Contrast table above |
| E2E-03 | SUGGESTION | — (browser default) | With WebKit's default Tab, links (Download CV, GitHub, LinkedIn) are skipped, as in Safari with "Press Tab to highlight each item" off. Spec 004's WebKit e2e should either enable that preference or assert focusability with `.focus()` rather than with the Tab sequence. | `webkit-results.json` `tabOrder` / `altTabOrder` |
| E2E-04 | SUGGESTION | `frontend/src/styles/index.css` (no focus style) | Visible focus relies on the browser's default ring. It passes in Chrome in both themes (≥ 5.32:1), but it varies by browser. An explicit `focus-visible` ring token belongs to the spec 004 a11y pass. | `chrome-focus-*.png`; computed `outline: auto rgb(16,16,16)` |
| E2E-05 | SUGGESTION (pre-existing) | Turnstile widget | On `localhost`, Turnstile logs `110200` / HTTP 400 (Chrome) and cross-origin frame errors (WebKit). This is noise for any console-clean e2e assertion in spec 004: filter it or use the Turnstile test sitekey in preview. | MCP console log; `webkit-results.json` `pageErrors` |

### Definition of Done (e2e scope)
- [x] Built site (`build` + `preview` on :4173), not `dev`.
- [x] EN and ES, dark and light, 360×640 and 1280×720 in Chromium: fold rule, row rule, no
  horizontal scroll, boxes recorded.
- [x] Contact card does not overflow at 360 px; no `mailto:`.
- [x] Tab order matches §7, with visible focus; contact card order recorded.
- [x] Enter and Space activate the native copy button; clipboard read back (Chromium, WebKit).
- [x] Copy does not move the CTAs (success and error).
- [x] Download CV opens the per-language Drive file in a new tab (`opener` null).
- [x] Contrast measured for rest, hover and focus in both themes; only the known DEBT-027 hover
  failure.
- [x] Reduced motion: confirmation still appears.
- [x] axe ran: 0 violations (0 serious / critical).
- [x] LCP no-regression record verified (median 4642 ms ≤ 7456 ms, CLS 0.000, h1); no rerun
  needed (no app code change since T-09).
- [x] WebKit approximation: layout, fold, Enter / Space / click copy, error path; deviation from
  D-2 recorded.
- [x] Console and network checked: only third-party Turnstile noise.
- [x] Servers stopped (vite preview PID 15776 and its cmd parent PID 2852 ended; ports 4173 and
  5173 free; no esbuild or vite process left); MCP browser closed; the WebKit browser closed by
  the script.
- [x] No repository file modified by this reviewer (`git status`: only the pre-existing
  `M MEMORY.md`). `.playwright-mcp/` is gitignored.

**Verdict: APPROVED** — no BLOCKER or MAJOR. E2E-01 is a small layout fix and can go in a
follow-up task or spec 004. E2E-02 is already tracked (DEBT-027).

---

## Focus: quality-security (HEAD `7ab8212`, re-verified at `f5c247d`)
> Section kept as written at `7ab8212`. The status of each finding after cycle 1 is in "Cycle 1 re-verification" above.
**Verdict:** APPROVED (no BLOCKER or MAJOR findings; 2 MINOR, 8 SUGGESTION).

Scope: `git diff main...HEAD` on `feat/002-hero-contact-ctas` (40 files, 19 commits T-00 … T-16).
Read: spec v1.2, plan, tasks, baseline. No code or test file in the checkout was modified;
mutations and probes ran in an isolated scratch copy (`scratchpad/fe`, `src` + configs copied,
`node_modules` as a junction), and `git status --short` shows only the coordinator's
`MEMORY.md` before and after every run.

### Runs (Windows 11, Node 22.17.0, `--prefix frontend`)
| Command | Result |
|---|---|
| `npm run format:check` | exit 0, "All matched files use Prettier code style!" |
| `npm run lint` (`--max-warnings 0`) | exit 0 |
| `npm run typecheck` (`tsc -b`) | exit 0 |
| `npx vitest run --coverage` (PowerShell, in `frontend`) | 20 files, **284 / 284 passed**, exit 0; no unhandled errors or rejections. All files 61.26 % stmts / 76.92 % branches / 67.03 % funcs. New code: `useCopyToClipboard.ts`, `CopyEmailControl.tsx`, `DownloadCvLink.tsx`, `ContactAlternatives.tsx`, `HeroSection.tsx`, `HeroIntro.tsx`, `data/contact.ts` 100 %; `HeroActions.tsx` 93.75 % (pre-existing `jumpToSection` null branch); `cvLinkCheck.ts` 86.2 % (QS-08) |
| `npm run build` | exit 0. `dist/index.html` references only `index-B-Z9z_bt.js` and `index-d6GygLuH.css`. **Initial JS 97.99 kB gzip** (299.78 kB raw), CSS 4.42 kB. Build left the tree clean (DEBT-005 guard condition holds) |
| `npm run check:cv-links` (live, 2026-11-29T00:21:30Z) | 1 passed: `PASS en …/1GWU6MBvnigqTEpdCfcVcLMPqUa60Cf-7/view — 200, /view, title contains Hernan_Cardona_CV_EN_ATS.pdf` · `PASS es …/1SnzOeIDChiTw8Oiac2KDDpGBrh5jGRun/view — 200, /view, title contains Hernan_Cardona_CV_ES_ATS.pdf` |
| `npm audit --prefix frontend --omit=dev` | **0 vulnerabilities** (runtime) |
| `npm audit --prefix frontend` (full) | 17 dev-only (vitest/tinypool critical, vite/postcss/… high). `package-lock.json` md5 identical to `main` (`eee604dc…`): pre-existing, already accepted as DEBT-009 / DEBT-007; nothing introduced by 002 |

### Bundle (AC-002-16, NFR-002)
| Asset (gzip) | spec 000 baseline | 002 before (`daadccf`) | 002 HEAD | Budget |
|---|---|---|---|---|
| Initial JS | 96.62 kB | 96.80 kB | **97.99 kB** | < 106.28 kB → **PASS** (8.29 kB headroom; +1.4 % vs spec 000) |
| Initial CSS | — | 4.28 kB | 4.42 kB | — |

Matches the T-09 record (97.98 kB from a clean export; the working-tree build differs by 0.01 kB).

### Code review
- **Hook `useCopyToClipboard`:** `await navigator.clipboard.writeText(text)` is the first
  expression in the `try` (Safari first-await rule, spec §8.1 / CL-10); `onClick={() => void
  copyText()}` calls it synchronously in the click (probe: `writeText` called before any
  microtask). One `try / catch` covers the synchronous `TypeError` (E1) and the rejection (E2).
  Timer id in a ref, restarted on every success, cleared on error and on unmount
  (`useEffect(() => clearTimer, [clearTimer])`); `useCallback` deps are complete
  (`react-hooks/exhaustive-deps` is `error` and lint is clean). One edge case leaks: QS-01.
- **Render safety for spec 004 (ADR-0003):** `navigator` is read only inside `copyText`; the new
  components touch no `window` / `document` at render. Probe: `renderToString` in a Vitest
  `node` environment (`typeof window === "undefined"`), with `useLanguage` mocked, renders
  `HeroSection`, `ContactAlternatives`, `CopyEmailControl` and `DownloadCvLink` without error;
  the HTML contains the EN CV URL, `PUBLIC_EMAIL` and the empty `role="status"` (7144 chars).
  `LanguageProvider`'s `localStorage` read is pre-existing and belongs to spec 004.
- **No `execCommand`, no `dangerouslySetInnerHTML` / `innerHTML` / `eval`, no `eslint-disable`,
  no `console.*`, no `TODO`** in the diff (grep). No `user-select: none`; the address uses
  `select-all` (A7 holds).
- **Size and style:** all functions ≤ 40 lines and lines ≤ 100 chars (ESLint `max-lines-per-function`
  / `max-len`, clean); the only > 100-char lines are dictionary strings, exempted by the
  `src/i18n/**` override (ASM-000-01). JSDoc on every function and component. Named exports.
- **Naming (glossary):** `PUBLIC_EMAIL` (Public email), `cvUrl` (CV), `checkCvLinks` /
  `cv-link-check.yml` (CV link check) match `docs/glossary.md` rows 21–23. `contactActions`,
  `CopyStatus`, `CV_FILE_NAME` are plan §1.1–1.3 names.
- **Duplication:** `ContactAlternatives` now extracts `CHIP_CLASSES` and
  `AlternativeContactChip` (less duplication than `main`). Remaining duplication: QS-05, QS-06.
- **Files vs plan:** every changed file is in plan §2; the "not touched" list
  (`CredentialsModal`, `CredentialRow`, `ContactSection`, `App.tsx`, `ci.yml`, `api/`, …) is
  untouched. `package.json` adds only the `check:cv-links` script; no dependency added or
  changed (Art. 10).

### Security
- **New-tab links (NFR-011):** both `target="_blank"` added in the diff
  (`DownloadCvLink.tsx:25`, `ContactAlternatives.tsx` `AlternativeContactChip`) carry
  `rel="noopener noreferrer"`; tests assert both tokens (mutation M3/M6 kill them).
- **No `mailto:`:** `grep -rn "mailto:" frontend/src` → none; tests assert no `mailto` href in
  `#home` and `#contact`.
- **Secrets:** none in the diff (pattern scan for key / secret / token / password / private key
  markers; matches are only prose and the `contents: read` line). Email and CV URLs are public
  by owner decision (NFR-009 N/A).
- **XSS:** all copy is rendered through React text nodes; no HTML injection path.
- **Workflow `.github/workflows/cv-link-check.yml`:** triggers `schedule` (`0 13 * * 1`) +
  `workflow_dispatch` only; top-level `permissions: contents: read`; no `secrets.`, no `env`,
  no `${{ }}` expressions at all (no injection surface); `actions/checkout@v7` and
  `actions/setup-node@v7` with `node-version-file: .nvmrc` (22) and the npm cache, the same
  tags as `ci.yml` (tag pins, not SHAs, consistent with the repo). Hardening ideas: QS-07.
- **Checker (`cvLinkCheck.ts`):** URLs come only from `data/contact.ts`; the final-URL check
  parses with `new URL` and compares exact origin + path (rejects `docs.google.com`, sign-in and
  `/sorry` hosts); the two regexes are anchored / lazy with no nested quantifiers (no ReDoS on
  Drive HTML).
- **`.mcp.json` `playwright-webkit`:** `npx -y @playwright/mcp@0.0.86 --browser webkit
  --isolated`, `env: {}`; same pin as the approved server; the JSON block in `.harness/mcp.md`
  parses equal to `.mcp.json` (node check → `true`); approval dated in `mcp.md`
  (Hernán, 2026-11-28, D-2 = A).

### Test quality and mutation spot-checks
Tests follow the conventions: AC id in every `describe` / `it`, copy read from the dictionaries
and `data/contact.ts`, real `LanguageProvider`, `fireEvent` only, presence + DOM order instead of
`toBeVisible`. AC-002-01 / -04 / -12 pin literals (as the plan requires). Mutations were applied
one at a time in the scratch copy against the 8 spec 002 test files (69 tests), each reverted by
re-copying the original file:

| # | Mutation | Result |
|---|---|---|
| M1 | `await Promise.resolve()` before `writeText` (breaks the Safari first-await rule) | **Survived** (69/69 pass) → QS-02 |
| M2 | Remove the unmount cleanup effect | Killed (1 failed) |
| M3 | `rel="noopener"` only on `DownloadCvLink` | Killed (5 failed) |
| M4 | No `clearTimer()` on error | Killed (1 failed) |
| M5 | No `clearTimer()` before a new success timer (no restart) | Killed (1 failed) |
| M6 | Remove `target="_blank"` | Killed (5 failed) |
| M7 | Remove `aria-live="polite"` from the status region | Killed (2 failed) |
| M8 | K-10 not rendered on error | Killed (4 failed) |
| M9 | `COPY_CONFIRMATION_MS = 3000` | Killed (1 failed) |

Probe (scratch only): `writeText` held pending → `unmount()` → resolve →
`vi.getTimerCount()` = **1** (QS-01).

### Findings
| ID | Severity | Focus | File:line | Description | Suggested action |
|---|---|---|---|---|---|
| QS-01 | MINOR | quality-security | `frontend/src/hooks/useCopyToClipboard.ts:45-51` | If the control unmounts while `writeText` is still pending, the continuation runs after the cleanup: `setCopyStatus("copied")` on an unmounted component and a new 2000 ms timer that nothing clears (probe: 1 timer left after unmount). React 18 ignores the late update, so no user impact today, but spec §4.2 A6 says "no state update runs after unmount". AC-002-10 itself (unmount inside the 2000 ms window) passes | Track mount state (e.g. an `isMountedRef` set false in the cleanup, checked after the `await`), and add a test with a deferred `writeText`. Keep `writeText` the first await |
| QS-02 | MINOR | quality-security | `frontend/src/hooks/useCopyToClipboard.test.ts` | No test guards the Safari first-await rule (spec §8.1, CL-10): mutation M1 (an `await` before `writeText`) passes the whole suite; only the T-04 `grep` checks it, and only for the string's presence, not its position | Add a test that calls `copyText()` without awaiting and asserts `writeText` was already called synchronously (the probe above does exactly this) |
| QS-03 | SUGGESTION | quality-security | `frontend/src/components/sections/HeroSection.tsx:18` | `HERO_EMAIL_ROW_CLASSES = "items-center [&>div]:justify-center"` styles `CopyEmailControl`'s internal child `div`s from outside, so a refactor of the control's markup silently breaks the hero centering | Give `CopyEmailControl` an `align?: "start" \| "center"` prop (or a `rowClassName`) |
| QS-04 | SUGGESTION | quality-security | `frontend/src/utils/cvLinkCheck.live.ts:23` | Output is written with `process.stdout.write`, which sidesteps the intent of the repo's `no-console` rule; plan §1.8 said results are reported through `expect` messages | Accept as the runner's report channel (document it in the file header) or rely on the `expect` messages only |
| QS-05 | SUGGESTION | quality-security | `HeroSection.test.tsx`, `ContactAlternatives.test.tsx`, `CopyEmailControl.test.tsx`, `DownloadCvLink.test.tsx`, `useCopyToClipboard.test.ts` | Test helpers copied across files: `setClipboard` (5×), `LANGUAGE_STORAGE_KEY` (4×, a literal of `LanguageContext`'s private `STORAGE_KEY`), `SwitchToSpanish` (3×), `LANGUAGE_CASES` (3×) | Move them to `src/test/` helpers (and export the storage key from the context) in a later chore |
| QS-06 | SUGGESTION | quality-security | `frontend/src/components/ui/CopyEmailControl.tsx:26-39` | Copy glyph SVG duplicated from `CredentialRow` (planned, plan §1.4, to leave `CredentialRow` untouched) | Consolidate into one icon component when DEBT-025 / DEBT-026 migrate the credentials dialog to `useCopyToClipboard` |
| QS-07 | SUGGESTION | quality-security | `.github/workflows/cv-link-check.yml:22-38` | Hardening: no `timeout-minutes` (default 360 min) and `actions/checkout` keeps the default `persist-credentials: true` (read-only token written to `.git/config` while `npm ci` runs dependency scripts). Same as `ci.yml`, so not a regression | Add `timeout-minutes: 10` to the job and `with: persist-credentials: false` to checkout (here and in `ci.yml`, in a later chore) |
| QS-08 | SUGGESTION | quality-security | `frontend/src/utils/cvLinkCheck.ts:110-113, 125-127` | `defaultFetchPage` has no request timeout (only Vitest's 30 s test timeout bounds it) and is uncovered; the "data URL is not a Drive /view URL" branch is uncovered | `fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15_000) })`; a unit test with a malformed data URL (via `vi.mock` of `data/contact`) |
| QS-09 | SUGGESTION | quality-security | `frontend/src/components/ui/CopyEmailControl.tsx:90` | `role="status"` already implies `aria-live="polite"`; the explicit attribute is redundant (harmless, and M7 shows the tests depend on it) | Keep for older AT, or drop both the attribute and the test assertion |
| QS-10 | SUGGESTION | quality-security | `frontend/package-lock.json` (unchanged) | Full `npm audit` reports 17 dev-only advisories (2 critical in vitest / tinypool); the new weekly workflow runs Vitest in CI, the same exposure as `ci.yml` (read-only token, no secrets). Pre-existing and accepted in DEBT-009 / DEBT-007 | None in 002; keep DEBT-009 / DEBT-007 as the path |

### Definition of Done checklist (GENESIS §C.6), quality-security view
- [x] All implementation tasks completed with evidence (T-00 … T-16; T-04b dropped, T-13 not
  triggered, both recorded in `tasks.md`).
- [x] Every automated AC (AC-002-01 … -14a, -16) has a green test with its AC id; the manual ACs
  (AC-002-14b recorded part, -15, -17) are the approved NFR-007 exception (other foci).
- [x] Formatter, linter, type check, full suite (284 / 284) and build green locally at `7ab8212`.
- [ ] Green in CI on the PR: not yet run (no PR opened; push needs Hernán's go-ahead).
- [n/a] e2e validation: e2e focus.
- [x] No secrets, no `TODO` without a ticket, no dead code or debug logs (the live runner's
  stdout report is intentional, QS-04).
- [x] No new dependencies (`package-lock.json` identical to `main`); runtime `npm audit` 0.
- [x] Bundle within NFR-002: 97.99 kB < 106.28 kB.
- [x] Workflow: `contents: read`, no secrets, no expressions, action tags consistent with `ci.yml`.
- [ ] `MEMORY.md` and the G-Merge items: coordinator.
- [ ] Human approval of the merge (G-Merge).

---

## Acceptance criteria → evidence (AC-002-01 … AC-002-17, HEAD `f5c247d`)
| AC | Type | Test(s) / check | Result | Evidence |
|---|---|---|---|---|
| AC-002-01 | U | `i18n/dictionaries.test.ts` | ✅ Pass | 293/293; EN/ES literals equal README line 5 and spec §7 |
| AC-002-02 | U | `i18n/dictionaries.test.ts` | ✅ Pass | No "desktop" / "escritorio" in `hero` |
| AC-002-03 | C | `HeroSection.test.tsx` | ✅ Pass | DOM order; same nodes after EN → ES |
| AC-002-04 | U | `data/contact.test.ts` | ✅ Pass | Exact BR-005 URLs and file names |
| AC-002-05 | C | `HeroSection.test.tsx`, `DownloadCvLink.test.tsx` | ✅ Pass | `target="_blank"` + `rel="noopener noreferrer"`; popup `opener` null (e2e) |
| AC-002-06 | C | `DownloadCvLink.test.tsx` | ✅ Pass | Live switch without remount (unit and Chromium) |
| AC-002-07 | C | `HeroSection.test.tsx` | ✅ Pass | CTA order EN/ES, scroll targets |
| AC-002-08 | C | `ContactAlternatives.test.tsx` | ✅ Pass | Suite unchanged by T-19, 7/7 |
| AC-002-09 | C | `HeroSection`, `ContactAlternatives`, `CopyEmailControl` tests | ✅ Pass | + chip-look and no-`font-semibold` tests (C-01) |
| AC-002-10 | C | `CopyEmailControl.test.tsx`, `useCopyToClipboard.test.ts`, `HeroSection`, `ContactAlternatives` | ✅ Pass | + component fake-timer tests (C-05), pending-unmount (QS-01), first-await (QS-02, M1 killed) |
| AC-002-11 | C | `CopyEmailControl.test.tsx`, `useCopyToClipboard.test.ts` | ✅ Pass | + status `text-sm` (E2E-01); browser ES K-10 at 40 px (T-19) |
| AC-002-12 | U | `data/contact.test.ts` | ✅ Pass | Email equals README |
| AC-002-13 | C | `HeroSection.test.tsx` | ✅ Pass | — |
| AC-002-14a | U | `utils/cvLinkCheck.test.ts` (12) | ✅ Pass | JSDoc-only change in cycle 1 |
| AC-002-14b | M | Live run + workflow review + first post-merge dispatch | ✅ Pass | 2026-11-29T04:26:39Z EN/ES PASS (local). Post-merge `workflow_dispatch` on `3f01bc8`: success, EN and ES PASS (200, `/view`, file name in title), https://github.com/hervid2/Portfolio/actions/runs/46225856773 (ASM-002-14) |
| AC-002-15 | M | Chromium pass on the built site (e2e) + T-19 re-measure | ✅ Pass | Fold, rows, no h-scroll, copy without shift, Download CV tabs, contrast (DEBT-027 hover known), axe 0, reduced motion, LCP median 4642 ≤ 7456 ms, CLS 0.000 |
| AC-002-16 | M, CI | Local five commands + CI on the PR | ✅ Pass | Local: 5/5 exit 0, bundle 98.04 kB < 106.28 kB. CI on PR #10 head `26eef3d`: `frontend` SUCCESS, `api` SUCCESS, Vercel preview SUCCESS |
| AC-002-17 | M | WebKit approximation (e2e) | ✅ Pass | WebKit 27.2 via the pinned Playwright library (D-2 deviation recorded, Hernán option A); real Safari / iOS untested (ASM-002-11) |

## Definition of Done checklist (GENESIS §C.6)
- [x] All implementation tasks completed with evidence: T-00 … T-16 (T-04b dropped, T-13 not
  triggered) and cycle-1 T-17 … T-22.
- [x] Every AC covered by a green automated test or the approved manual exception (AC-002-14b,
  -15, -17).
- [x] Formatter, linter, type check, full suite (293/293) and build green locally at `f5c247d`.
- [x] Green in CI on the PR (AC-002-16): PR #10 head `26eef3d`, `frontend` and `api` SUCCESS.
- [x] e2e validation of the spec's flows with evidence, on the built site (Chromium + WebKit
  approximation), plus the T-19 re-measure after the cycle-1 UI change.
- [x] No secrets, no new dependencies, no `TODO` without a ticket, no debug logs.
- [x] Bundle within NFR-002 (98.04 kB < 106.28 kB).
- [x] Constitution: one component per file, JSDoc with `@async`, tokens only, ≤ 100 chars /
  ≤ 40 lines in code (C-03, C-04 fixed). Residual class-order suggestion C-12.
- [x] Spec docs: plan §1.4 / §1.8 notes, tasks header v1.2, roadmap DEBT-026/027/028,
  NFR-013, glossary, overview and AGENTS rows. `traceability.md` FR-010 / FR-011 / FR-017 still
  match the tests ("🧪 Tested (spec 002), to be confirmed at G-Merge").
- [x] Spec, `traceability.md` and `roadmap.md` set to Implemented at close-out (`chore/002-closeout`).
- [ ] `MEMORY.md` at phase close: Coordinator.
- [x] Human approval of the merge (G-Merge): Hernán; PR #10 merged 2026-11-29 as `3f01bc8`.

## G-Merge items (closed 2026-11-29)
1. [x] **CI:** PR #10, head `26eef3d`: `frontend` SUCCESS, `api` SUCCESS, Vercel preview SUCCESS
   → AC-002-16 Pass.
2. [x] **CV link check workflow (ASM-002-14):** first `workflow_dispatch` run on `3f01bc8`
   completed with success, EN and ES PASS: https://github.com/hervid2/Portfolio/actions/runs/46225856773 → AC-002-14b Pass.
3. [x] **Traceability:** FR-010 / FR-011 / FR-017 confirmed; spec v1.3 Implemented; roadmap row
   002 Implemented (2026-11-29).
4. [x] **No `api/` change** → no droplet deploy. Vercel Production at `3f01bc8`
   (2026-11-29T04:40:51Z): https://portfolio-hernan-cardona.vercel.app/ → 200; bundle
   `/assets/index-ChLx_GZk.js` contains "decide like an engineer", "decido como ingeniero", the EN
   CV file id and `hdcardonab@gmail.com`; "for the web and desktop" is gone.
5. Known and accepted for spec 004: DEBT-027 (light hover contrast), DEBT-028 (NFR-001 LCP),
   E2E-03 … E2E-05.

## G-Merge close-out (2026-11-29)
- PR #10 merged 2026-11-29T04:40:29Z as `3f01bc8` (head `26eef3d`): CI `frontend` and `api`
  SUCCESS, Vercel preview SUCCESS.
- Production (Vercel at `3f01bc8`, 2026-11-29T04:40:51Z) verified: the new copy, the EN CV id and
  the public email are in the served bundle; the old statement is gone.
- AC-002-14b is completed by the first `cv-link-check.yml` dispatch run (46225856773, EN / ES
  PASS).
- No `api/` change, so no droplet deploy.
- The "Range" note above ("Branch not pushed; no PR yet") describes the state at validation
  time.

## Retrospective (GENESIS §C.9)
1. **Missing or ambiguous instructions:**
   - **Baselines measured too late.** The LCP baseline was measured only at T-01, after G-Plan,
     and it already failed NFR-001 (median 6778 ms, h1 render delay). This forced a spec
     amendment (v1.2, no-regression criterion, DEBT-028). Neither the plan command nor the
     planner requires measuring numeric baselines before G-Plan.
   - **Dev server instead of the built site.** The planner wrote the T-08 fold re-measure "on
     `npm run dev`", while AC-002-15 requires the built site (`vite preview`). The e2e reviewer
     re-ran everything on preview (`validation.md`, e2e environment), so no evidence was lost,
     but the task wording was wrong.
   - **New MCP server mid-session.** D-2 = A assumed the new `playwright-webkit` MCP server
     could be used. MCP servers load only at session start, so the validation fell back to the
     pinned Playwright library at the same version (deviation recorded; Hernán, option A).
2. **Repeated errors:**
   - **Task verify steps that cannot pass as written.** T-21 required the exact AGENTS.md wording
     and a ≤ 100-char line, which conflict (the row is 106 chars); the coordinator amended the
     verify step. Same family as spec 001's bare-`motion` grep.
   - **Coverage duplicates in Git Bash.** Running coverage from Git Bash with a `/c/...` cwd
     listed files twice, as the lowercase `c:` case in `testing-conventions` rule 8 does; the
     rule names only cmd.
3. **What can be made deterministic:** see the proposals below. None are applied; they need
   Hernán's approval.
4. **Correction cycles:** 1 of 3 at validation (13 selected items, all fixed in T-17 … T-22),
   and at most 1 per task. No limit was reached. The API rate-limit interruption mid-task
   resumed cleanly from the files (context travels through files).

**What worked:**
- Measuring the fold by DOM injection at plan time gave a concrete layout rule and a
  pre-approved fallback, and T-08 / T-19 confirmed it on the real component.
- The three validators wrote separate scratch files, consolidated once, with no write
  conflicts.
- Mutation spot-checks found real gaps: the T-10 host check, and M1 (an `await` before
  `writeText`), which survived the whole suite until the QS-02 test.
- Pre-approving the conditional work (D-4) avoided an extra gate: T-13 was correctly skipped.

**Harness improvements: APPLIED (H-1 … H-7, Hernán approved 2026-11-29)** in commit
`chore(harness): apply spec 002 retrospective improvements [002]` on `chore/002-closeout`; Claude
Code adapters regenerated with `node .harness/sync-claude-code.mjs`.
| # | File | Change (status: APPLIED 2026-11-29) |
|---|---|---|
| H-1 | `.harness/commands/sdd-plan.md` (and `.harness/agents/planner.md`, Rules) | Before G-Plan, measure the current value of every numeric NFR or AC the spec judges (LCP / CLS, bundle, fold boxes) with the method the AC names, and record it in the plan. If the baseline already fails its threshold, raise an OQ to Hernán before G-Plan instead of finding it at the first task |
| H-2 | `.harness/commands/sdd-tasks.md` | Task-authoring self-check: every `Verify` must be satisfiable by its own exact wording. When a task fixes both exact text and a limit (length, count), compute it (`awk '{print length}'`, `wc`) while writing the task; no two assertions may contradict each other |
| H-3 | `.harness/commands/sdd-tasks.md` + `.harness/agents/reviewer.md` (e2e focus) | Browser evidence for an AC that names the built site uses `npm run build --prefix frontend && npm run preview --prefix frontend`, never `npm run dev`. `npm run dev` is allowed only for exploratory probes, which are labelled as such |
| H-4 | `.harness/mcp.md` (Rules) + `.harness/agents/coordinator.md` | MCP servers load only at session start. Any plan that adds an MCP server states (a) that the validation runs in a fresh session and (b) the fallback at the same pinned version (e.g. the Playwright library or CLI), so that the switch is planned, not a deviation |
| H-5 | `.harness/skills/testing-conventions/SKILL.md` rule 8 | Extend the Windows note: Git Bash with a `/c/...` cwd also duplicates coverage rows. Run coverage from PowerShell in `C:\…`, or `cd C:/ADSO/...` first |
| H-6 | `.harness/skills/testing-conventions/SKILL.md` (new rule 11) + `.harness/agents/implementer.md` | A behavioral rule (e.g. "`writeText` is the first await") is proven by a behavioral test, not a grep. For every new AC test, run one mutation that must turn it red, and record the result in the task Evidence (done ad hoc in 001 and 002; make it required) |
| H-7 | `.harness/commands/sdd-validate.md` | Codify the parallel pattern: each focus writes `scratchpad/validation-<focus>.md`; the coordinator consolidates them into `validation.md` once, with one findings table per focus and a consolidated AC → evidence table |
