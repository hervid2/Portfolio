# Tasks — Spec 002
> [P] = parallelizable (does not share files with other pending [P] tasks).

Source: `specs/002-hero-contact-ctas/plan.md` (Approved, G-Plan 2026-11-28, Hernán: D-1 = A,
D-2 = A, D-3 = A, D-4 pre-approved) · Spec: `spec.md` v1.2 (G-Spec 2026-11-28; AC-002-10 amended
by T-00; AC-002-15 no-regression criterion, Hernán option A) · Written: 2026-11-28.

**Conventions for every task**
- One task = one commit: `<type>(<scope>): <description> [T-NN]` (Conventional Commits), ending
  with the attribution line from the session. Branch `feat/002-hero-contact-ctas`; never push
  without asking.
- All `Verify` commands run from the repository root in Git Bash.
- Every code task (T-02 … T-11, T-13) also passes these five commands with `--prefix frontend`:
  `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`
  (AGENTS.md; AC-002-16). They are implied and not repeated in each `Verify`.
- Write the failing test first (GENESIS §C.2), then the change; the commit holds both.
- Tests follow the `testing-conventions` skill: AC id in `describe` / `it`, copy from the
  dictionaries and `data/contact.ts`, `fireEvent` only (unless D-1 = B), no network.
- Strings follow the `i18n-dictionaries` skill; UI classes follow `ui-tokens-motion` (tokens and
  the Tailwind scale only).
- [P] is logical only. Commit-producing agents run **one at a time** in this checkout (MEMORY.md:
  parallel agents break `node_modules`).
- **Files:** each task lists every file it may touch. Any other file → stop and ask Hernán
  first; record the dated approval here as a lettered task (coordinator Procedure 5).
- **Human gates:** ⛔ marks a task that needs Hernán's G-Plan decision (D-1 … D-4) before it
  starts.

## Phase 0 — Spec and baseline

- [x] **T-00** (D-1 = A, approved G-Plan 2026-11-28) — Amend AC-002-10 in the spec (v1.1, Art. 13). Replace "by
  click, by Enter and by Space (`user.keyboard`)" with "by click on a native
  `<button type="button">` (Enter / Space activation is verified in the browser by AC-002-15 and
  AC-002-17)", and add a change-log row · AC: AC-002-10 · Files:
  `specs/002-hero-contact-ctas/spec.md` · Verify:
  `grep -n "native \`<button type=\"button\">\`" specs/002-hero-contact-ctas/spec.md && grep -n "^| 1.1 |" specs/002-hero-contact-ctas/spec.md`
  · Depends on: G-Plan (D-1)
- [x] **T-01** (D-3 = A approved G-Plan 2026-11-28) — Record the "before" baseline in a new
  `specs/002-hero-contact-ctas/baseline.md`, measured on the current branch head before any code
  task:
  - Lighthouse mobile, 3 runs on `npm run preview --prefix frontend`, run as
    `npx -y lighthouse@12.8.2 http://localhost:4173 --form-factor=mobile --only-categories=performance --output=json --quiet`;
  - for each run: the LCP element, LCP (ms) and CLS, then the median;
  - the initial JS / CSS gzip from `npm run build --prefix frontend` (method of `overview.md`
    "Bundle baseline").

  · AC: AC-002-15 (LCP part), AC-002-16 (bundle part) · Files:
  `specs/002-hero-contact-ctas/baseline.md` · Verify:
  `grep -cE "^\| run [123] \|" specs/002-hero-contact-ctas/baseline.md` → 3, and
  `grep -n "Initial JS" specs/002-hero-contact-ctas/baseline.md` · Depends on: G-Plan (D-3)

## Phase A — Data and copy

- [x] **T-02** [P] — Create `data/contact.ts` with `PUBLIC_EMAIL`, `cvUrl: Record<Language, string>`
  and `CV_FILE_NAME` (plan §1.1), plus tests for AC-002-04 (BR-005 URLs, exact) and AC-002-12
  (README email) · AC: AC-002-04, AC-002-12 · Files: `frontend/src/data/contact.ts`,
  `frontend/src/data/contact.test.ts` · Verify:
  `npm test --prefix frontend -- src/data/contact.test.ts && grep -c "AC-002-04\|AC-002-12" frontend/src/data/contact.test.ts`
  · Depends on: —
- [x] **T-03** [P] — Dictionary changes (plan §1.2). In `AppDictionary`, `en.ts` and `es.ts`, in
  the same commit:
  - add `hero.stack`;
  - set the new `hero.role` and `hero.statement` (K-01 … K-03 exactly as spec §7);
  - add the `contactActions` group (K-05 … K-10, EN/ES).

  Extend `dictionaries.test.ts` with AC-002-01 (exact values) and AC-002-02 (no
  "desktop" / "escritorio" under `hero`). `hero.ctaPrimary` and `hero.ctaSecondary` stay
  unchanged · AC: AC-002-01, AC-002-02 · Files: `frontend/src/types/i18n.ts`,
  `frontend/src/i18n/en.ts`, `frontend/src/i18n/es.ts`, `frontend/src/i18n/dictionaries.test.ts`
  · Verify:
  `npm test --prefix frontend -- src/i18n/dictionaries.test.ts && ! grep -niE "desktop|escritorio" frontend/src/i18n/en.ts frontend/src/i18n/es.ts`
  · Depends on: —

## Phase B — Copy behavior and shared controls

- [x] **T-04** [P] — Create `hooks/useCopyToClipboard.ts` (plan §1.3):
  - `try { await navigator.clipboard.writeText(text) … } catch`, with `writeText` as the first
    awaited call;
  - a 2000 ms timer in a ref, restarted on every success;
  - cleanup on unmount.

  Tests with fake timers:
  - success → `copied` → `idle` after 2000 ms; a second call restarts the window;
  - unmount inside the window → `vi.getTimerCount()` is 0;
  - `navigator.clipboard` undefined → `error`; `writeText` rejects → `error`; the next call
    retries.

  · AC: AC-002-10, AC-002-11 · Files: `frontend/src/hooks/useCopyToClipboard.ts`,
  `frontend/src/hooks/useCopyToClipboard.test.ts` · Verify:
  `npm test --prefix frontend -- src/hooks/useCopyToClipboard.test.ts && grep -n "await navigator.clipboard.writeText" frontend/src/hooks/useCopyToClipboard.ts`
  · Depends on: —
- [ ] ~~**T-04b**~~ **Dropped** (D-1 = A at G-Plan 2026-11-28; no user-event) — Add `@testing-library/user-event` `14.6.10` as an exact
  devDependency (`npm install -D --save-exact @testing-library/user-event@14.6.10 --prefix frontend`),
  update `testing-conventions` rule 3 to allow it for keyboard activation, and regenerate the
  Claude adapters (`node .harness/sync-claude-code.mjs`) · AC: AC-002-10 · Files:
  `frontend/package.json`, `frontend/package-lock.json`,
  `.harness/skills/testing-conventions/SKILL.md`, `.claude/skills/testing-conventions/SKILL.md`
  · Verify:
  `npm ls @testing-library/user-event --prefix frontend | grep "14.6.10" && grep -n "user-event" .claude/skills/testing-conventions/SKILL.md`
  · Depends on: G-Plan (D-1)
- [x] **T-05** — Create `components/ui/CopyEmailControl.tsx` (plan §1.4):
  - the address as plain text, then a native `<button type="button">` with the copy glyph
    (`currentColor`, `aria-hidden`), label K-07 / K-08;
  - one `role="status"` region, empty on mount: K-09 `sr-only` on success, K-10 visible
    (`text-text-secondary`) on error;
  - a min-width from the Tailwind scale that fits "Copiar correo" + icon, and `min-h-10` on the
    status region.

  Tests in EN and ES:
  - text, button and empty status region before activation;
  - a click calls the mocked `writeText(PUBLIC_EMAIL)` once per activation and shows K-08 / K-09;
  - clipboard undefined and a rejected write → K-10, email still rendered, retry;
  - the control is a native `<button type="button">` activated with `fireEvent.click` (D-1 = A).

  · AC: AC-002-09, AC-002-10, AC-002-11 · Files:
  `frontend/src/components/ui/CopyEmailControl.tsx`,
  `frontend/src/components/ui/CopyEmailControl.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/ui/CopyEmailControl.test.tsx && ! grep -nE "green-|red-|mailto:" frontend/src/components/ui/CopyEmailControl.tsx`
  · Depends on: T-02, T-03, T-04, T-00
- [x] **T-06** — Create `components/ui/DownloadCvLink.tsx` (plan §1.4):
  - a `motion.a` with `href={cvUrl[language]}`, `target="_blank"`, `rel="noopener noreferrer"`;
  - `aria-label` K-06, text K-05, a `className` prop, and the shared hover presets.

  Tests:
  - EN href / target / rel / name;
  - switching to ES updates href, label and name without a remount;
  - stored `"es"` before render → ES URL on the first render.

  · AC: AC-002-05, AC-002-06 · Files:
  `frontend/src/components/ui/DownloadCvLink.tsx`,
  `frontend/src/components/ui/DownloadCvLink.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/ui/DownloadCvLink.test.tsx && grep -n 'rel="noopener noreferrer"' frontend/src/components/ui/DownloadCvLink.tsx`
  · Depends on: T-02, T-03

## Phase C — Hero and contact

- [x] **T-07** — Change `HeroIntro`:
  - the role from `hero.role`;
  - a new stack paragraph (`mt-3 text-sm text-text-secondary`) from `hero.stack`;
  - statement classes `mx-auto mt-5 max-w-2xl text-lg text-text-secondary md:mt-7 md:text-xl`.

  Create `HeroSection.test.tsx` with AC-002-03 (h1 → role → stack → statement in DOM order, EN
  then ES, same nodes, no remount) · AC: AC-002-03 · Files:
  `frontend/src/components/sections/HeroIntro.tsx`,
  `frontend/src/components/sections/HeroSection.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/sections/HeroSection.test.tsx && grep -n "hero.stack" frontend/src/components/sections/HeroIntro.tsx`
  · Depends on: T-03
- [x] **T-08** — Change `HeroActions` and `HeroSection`:
  - **`HeroActions` (plan §1.5):** CTAs in the order View my work (`btn-primary`) →
    `DownloadCvLink` (`btn-secondary`) → Get in Touch (`btn-secondary`). Each adds
    `px-4 md:px-6`; the group uses `mt-8 gap-3 md:mt-10 md:gap-4`. The existing scroll behavior
    stays.
  - **`HeroSection`:** adds the `CopyEmailControl` row as a `fadeUpVariants` child after the
    CTAs, centered.
  - **Tests (extend `HeroSection.test.tsx`):**
    - AC-002-05: the link is inside `#home` on the first render;
    - AC-002-07: the CTA order K-04, K-05, K-11 in EN and ES, and the `scrollIntoView` spy
      targets `#portfolio` / `#contact`;
    - AC-002-09: no `a[href^="mailto:"]`;
    - AC-002-10: a hero copy shows K-08;
    - AC-002-13: renders with `navigator.clipboard` undefined.
  - **Browser fold re-measure:** Playwright MCP on `npm run dev`, 360×640 EN/ES, both themes.
    The "Download CV" box must lie inside the viewport and share row 1 with "View my work".
    Record the boxes in the commit body. If it fails, apply the pre-approved fallback row
    (plan §1.5) in this same task (D-4).

  · AC: AC-002-05, AC-002-07, AC-002-09, AC-002-10, AC-002-13, AC-002-15 (fold input) ·
  Files: `frontend/src/components/sections/HeroActions.tsx`,
  `frontend/src/components/sections/HeroSection.tsx`,
  `frontend/src/components/sections/HeroSection.test.tsx`, `frontend/src/components/sections/HeroIntro.tsx`
  (only for the fallback row's statement / stack classes) · Verify:
  `npm test --prefix frontend -- src/components/sections/HeroSection.test.tsx && ! grep -rn "mailto:" frontend/src`
  · Depends on: T-05, T-06, T-07
- [x] **T-09** — Change `ContactAlternatives` (plan §1.6):
  - chips row: `DownloadCvLink` (chip classes) → GitHub → LinkedIn;
  - then `CopyEmailControl`, left-aligned, inside the card.

  Create `ContactAlternatives.test.tsx`:
  - AC-002-08: the AC-002-05 / -06 assertions inside the card, EN and ES;
  - AC-002-09: email text, K-07, no `mailto:`;
  - AC-002-10 independence: render `HeroSection` and `ContactAlternatives` under one
    `LanguageProvider`, copy in the hero, and the card still shows K-07.

  Then run the "after" Lighthouse mobile (3 runs, the T-01 command) and append the results to
  `baseline.md`, judged by the spec v1.2 no-regression criterion: median LCP ≤ 7456 ms, CLS
  ≤ 0.1 in every run, LCP element per run. If the median is above 7456 ms, run 3 more
  (`after run 4…6`), and the 6-run median decides. Record pass or fail and the element · AC: AC-002-08, AC-002-09, AC-002-10, AC-002-15 (LCP input) · Files:
  `frontend/src/components/sections/ContactAlternatives.tsx`,
  `frontend/src/components/sections/ContactAlternatives.test.tsx`,
  `specs/002-hero-contact-ctas/baseline.md` · Verify:
  `npm test --prefix frontend -- src/components/sections/ContactAlternatives.test.tsx && grep -cE "^\| after run [123] \|" specs/002-hero-contact-ctas/baseline.md`
  → 3 · Depends on: T-08, T-01

## Phase D — CV link check

- [x] **T-10** — Create `utils/cvLinkCheck.ts` (plan §1.8):
  - `evaluateCvLinkResponse`: 200 + final URL `https://drive.google.com/file/d/<id>/view` +
    `<title>` contains the file name;
  - `checkCvLinks(fetchPage = defaultFetchPage)`, which reads `cvUrl` / `CV_FILE_NAME` from
    `data/contact.ts`.

  Unit tests with a fake `fetchPage`:
  - it is called with exactly `cvUrl.en` and `cvUrl.es`;
  - the pass case;
  - failures for 404, a sign-in host, a 429 / anti-bot body, and the swapped file name.

  · AC: AC-002-14a · Files: `frontend/src/utils/cvLinkCheck.ts`,
  `frontend/src/utils/cvLinkCheck.test.ts` · Verify:
  `npm test --prefix frontend -- src/utils/cvLinkCheck.test.ts && ! grep -n "drive.google.com/file/d/1" frontend/src/utils/cvLinkCheck.ts`
  (no copied URL) · Depends on: T-02
- [x] **T-11** — Add the live runner and the workflow (plan §1.8):
  - `utils/cvLinkCheck.live.ts`;
  - `vitest.links.config.ts` (node env, no setup, `include: ["src/**/*.live.ts"]`);
  - the `check:cv-links` script;
  - a coverage exclude for `*.live.ts`;
  - `tsconfig.node.json` includes the new config;
  - `.github/workflows/cv-link-check.yml`: cron `0 13 * * 1` + `workflow_dispatch`,
    `permissions: contents: read`, no secrets, Node from `.nvmrc`, `npm ci` + `npm run
    check:cv-links` in `frontend`, and a header comment on the 60-day disable and false alarms.

  Run the live check locally (network) and paste its output and date in the commit body (R-4: if
  the title is missing for Node, stop and escalate) · AC: AC-002-14b (local run + workflow
  shape) · Files: `frontend/src/utils/cvLinkCheck.live.ts`, `frontend/vitest.links.config.ts`,
  `frontend/vitest.config.ts`, `frontend/tsconfig.node.json`, `frontend/package.json`,
  `.github/workflows/cv-link-check.yml` · Verify:
  `npm run check:cv-links --prefix frontend && grep -n "workflow_dispatch" .github/workflows/cv-link-check.yml && grep -n "cron: \"0 13 \* \* 1\"" .github/workflows/cv-link-check.yml && grep -n "contents: read" .github/workflows/cv-link-check.yml && ! grep -n "secrets\." .github/workflows/cv-link-check.yml && ! (npm test --prefix frontend 2>&1 | grep -q "cvLinkCheck.live")`
  (the live file is not in the normal suite) · Depends on: T-10

## Phase E — WebKit and contingency

- [x] **T-12** (D-2 = A approved G-Plan 2026-11-28) — Install WebKit at the MCP's exact Playwright version:
  `npx -y playwright@1.66.0-alpha-2026-11-18 install webkit` (ASM-002-15).
  - Add the `playwright-webkit` server (`["-y", "@playwright/mcp@0.0.86", "--browser", "webkit",
    "--isolated"]`) to the table and the `json mcp` block of `.harness/mcp.md`, dated with
    Hernán's approval.
  - Regenerate `.mcp.json` with `node .harness/sync-claude-code.mjs`.
  - Record in the commit body that AC-002-17 runs in a fresh session.

  · AC: AC-002-17 (enabler) · Files: `.harness/mcp.md`, `.mcp.json` · Verify:
  `ls "$LOCALAPPDATA/ms-playwright" | grep -i webkit && grep -n '"--browser", "webkit"' .mcp.json`
  · Depends on: G-Plan (D-2)
- [x] ~~**T-13**~~ **Skipped — not triggered** (D-4 pre-approved G-Plan 2026-11-28; conditional) — Only if the T-09 result
  fails the no-regression criterion (spec v1.2) **and** the "after" LCP element is the role,
  the stack line or the statement (if it fails with the h1 as LCP: stop and escalate; that is
  DEBT-028):
  - give that element the h1 treatment (no stagger delay: `transition={{ delay: 0 }}` on that
    element only, plan §1.7);
  - re-run the 3 Lighthouse runs and append them to `baseline.md`.

  If not triggered, record "T-13 skipped: LCP element = <element>, median <ms>" in Evidence ·
  AC: AC-002-15 (NFR-001) · Files: `frontend/src/components/sections/HeroIntro.tsx`,
  `frontend/src/components/sections/HeroSection.test.tsx` (only if a test must assert the
  change), `specs/002-hero-contact-ctas/baseline.md` · Verify:
  `grep -cE "^\| contingency run [123] \|" specs/002-hero-contact-ctas/baseline.md` → 3, median
  LCP ≤ 7456 ms and CLS ≤ 0.1 (no-regression criterion) · Depends on: T-09

## Phase F — Documentation

- [x] **T-14** [P] — Make the docs decided at G-Spec:
  - in `docs/discovery/brief.md`, set ASM-009 to "Confirmed (Hernán, 2026-11-28; spec 002 §8.2:
    `/view` titles, PDF downloads 36,886 B EN / 39,977 B ES, content language checked by Hernán)";
  - in `docs/roadmap.md`, add DEBT-026 (credentials-dialog copy has no error handling, D-4,
    target 004 with DEBT-025) and DEBT-027 (light-theme hover of `btn-secondary` and the
    contact chips 3.35:1, D-7, target 004 with DEBT-021) and DEBT-028 ("NFR-001 fails on
    mobile (baseline median LCP 6.8 s, h1 fade-in rendered after the CSR bundle) — fix in spec
    004: pre-rendered h1 without opacity-0 entry, measured against NFR-001");
  - in `docs/requirements/non-functional.md`, replace the NFR-013 "Verification method" with
    the plan §1.11 text.

  · AC: — (spec §2 Docs; OQ-002-03, -07, -08, -09) · Files: `docs/discovery/brief.md`,
  `docs/roadmap.md`, `docs/requirements/non-functional.md` · Verify:
  `grep -n "ASM-009.*Confirmed" docs/discovery/brief.md && grep -cE "^\| DEBT-02[678] \|" docs/roadmap.md`
  → 3 `&& grep -n "cv-link-check.yml" docs/requirements/non-functional.md` · Depends on: —
- [x] **T-15** — Make the harness docs:
  - `docs/glossary.md`: a "CV link check" row;
  - `docs/architecture/overview.md` "Testing strategy": the live link check, its config, script
    and workflow;
  - `AGENTS.md` "Project commands": a row `npm run check:cv-links --prefix frontend` (network;
    weekly in CI and manual per release).

  · AC: — · Files: `docs/glossary.md`, `docs/architecture/overview.md`, `AGENTS.md` · Verify:
  `grep -n "CV link check" docs/glossary.md && grep -n "check:cv-links" AGENTS.md docs/architecture/overview.md`
  (CI's AC-000-12 harness guard stays green) · Depends on: T-11
- [x] **T-16** — Add the `docs/traceability.md` rows FR-010, FR-011, FR-017: the ACs, the test
  files from plan §6, and the manual ACs pointing to `validation.md`. Status "🧪 Tested (spec
  002)", to be confirmed at G-Merge · AC: — (DoD) · Files: `docs/traceability.md` · Verify:
  `grep -nE "^\| FR-01(0|1|7) \|.*002.*AC-002" docs/traceability.md | wc -l` → 3 · Depends on:
  T-02 … T-11, T-13

## Validation cycle 1 (fixes)
**Decision:** Hernán, 2026-11-28. Validation came back with all three focuses APPROVED
(compliance, e2e, quality-security; 0 blocker or major). He chose to fix the MINOR findings now
(cycle 1 of max 3), with **C-01 option (a)**: the copy button takes the outlined contact chip
look. The listed SUGGESTION items are fixed in the same tasks.

Every file below is already in plan §2. `plan.md` and `tasks.md` are the spec's own documents.
Same conventions as above:
- one commit per task, ending `[T-NN]`;
- red-first where a test is added;
- the five `--prefix frontend` commands on every code task (T-17 … T-20).

- [x] **T-17** — Copy hook hardening (QS-01, QS-02, C-04 `copyText`).
  - Add an `isMountedRef`: set `true` in the mount effect and `false` in its cleanup.
  - After `await navigator.clipboard.writeText(text)`, return early when unmounted: no
    `setCopyStatus`, no new timer. The same applies on the `catch` path.
  - `writeText` stays the first awaited call.
  - Add a JSDoc block to `copyText` (`@async`, `@returns`).
  - **Tests:**
    - (a) QS-01: a deferred `writeText` (a manually resolved promise) is still pending; unmount;
      resolve; then `vi.getTimerCount()` is 0 and no state update runs. Red first: 1 timer left
      today.
    - (b) QS-02: call `copyText()` without awaiting, then assert synchronously that `writeText`
      has been called once. This must fail under mutation M1 (an `await` before `writeText`);
      record the mutation result in Evidence.
  - AC: AC-002-10 · Findings: QS-01, QS-02, C-04 (part)
  - Files: `frontend/src/hooks/useCopyToClipboard.ts`,
    `frontend/src/hooks/useCopyToClipboard.test.ts`
  - Verify: `npm test --prefix frontend -- src/hooks/useCopyToClipboard.test.ts && grep -n "isMountedRef" frontend/src/hooks/useCopyToClipboard.ts && grep -n "@async" frontend/src/hooks/useCopyToClipboard.ts`
  - Depends on: —
- [x] **T-18** — Copy control fixes (C-01 (a), C-03 `CopyIcon`, C-05, E2E-01, C-08).
  - **(C-01 a) chip look:**
    - Move the outlined contact chip classes (today `CHIP_CLASSES` in `ContactAlternatives.tsx`)
      into `CopyEmailControl.tsx` as an exported constant, `OUTLINED_CHIP_CLASSES`, unchanged.
    - The copy button uses `OUTLINED_CHIP_CLASSES` plus `justify-center min-w-40 text-sm
      text-text-secondary`, so it looks the same as the GitHub / LinkedIn chips in the card and
      in the hero. It keeps `type="button"`.
    - The old `COPY_BUTTON_CLASSES` (`rounded-lg`, `font-semibold`, `text-text-primary`) is
      removed.
  - **(C-08) class order:** order the string as layout → sizing → spacing → typography → colors →
    borders → transitions (`inline-flex items-center justify-center gap-2 min-w-40 …`).
  - **(C-03) one component per file:** `CopyIcon` becomes the render helper `renderCopyIcon()`,
    as `CredentialRow` does.
  - **(E2E-01) error spacing:** put `text-sm` on the `role="status"` div itself, so a 2-line K-10
    is 40 px and fits `min-h-10`. Correct the "reserves two lines" comment to match.
  - **(C-05) component test:** a fake-timer test on `CopyEmailControl`:
    - click → K-08 → advance 2000 ms → K-07;
    - a second click inside the window restarts the 2000 ms;
    - unmount inside the window → `vi.getTimerCount()` is 0.
  - **Extra asserts:** the button still has `type="button"`; no element of the control carries
    `font-semibold`, `green-` or `red-`.
  - AC: AC-002-09, AC-002-10, AC-002-11 · Findings: C-01, C-03 (part), C-05, C-08, E2E-01
  - Files: `frontend/src/components/ui/CopyEmailControl.tsx`,
    `frontend/src/components/ui/CopyEmailControl.test.tsx`
  - Verify: `npm test --prefix frontend -- src/components/ui/CopyEmailControl.test.tsx && ! grep -nE "^function CopyIcon|COPY_BUTTON_CLASSES|font-semibold|green-|red-" frontend/src/components/ui/CopyEmailControl.tsx && grep -n 'role="status"' frontend/src/components/ui/CopyEmailControl.tsx | grep "text-sm"`
  - Depends on: T-17
- [x] **T-19** — Contact card and browser re-measure (C-03 `AlternativeContactChip`, C-01 shared
  classes, fold re-check).
  - **Code:**
    - `ContactAlternatives` imports `OUTLINED_CHIP_CLASSES` from `CopyEmailControl.tsx` and
      deletes its local `CHIP_CLASSES`, leaving one source for the chip look.
    - `AlternativeContactChip` becomes the render helper `renderAlternativeContactChip(link)`.
    - The `ContactAlternatives.test.tsx` suite runs unchanged and green.
  - **Browser re-measure:** Playwright MCP on `npm run preview --prefix frontend`, Chromium.
    - At 360×640, EN and ES, dark and light: the "Download CV" box lies fully inside the viewport
      and shares row 1 with "View my work" (AC-002-15 fold rule).
    - The Copy email button looks like the chips: same radius, weight and text color.
    - Trigger the ES K-10 error at 360 px: the status region stays at 40 px and the profile links
      do not move (E2E-01).
    - Record the boxes and screenshot names in the commit body. If the fold fails, stop and
      escalate; the §1.5 fallback is pre-approved (D-4) only for `HeroActions` / `HeroIntro`.
  - AC: AC-002-08, AC-002-09, AC-002-15 (fold and E2E-01 re-check) · Findings: C-01, C-03
    (part), E2E-01 (browser proof)
  - Files: `frontend/src/components/sections/ContactAlternatives.tsx`
  - Verify: `npm test --prefix frontend -- src/components/sections/ContactAlternatives.test.tsx && ! grep -nE "^function AlternativeContactChip|^const CHIP_CLASSES" frontend/src/components/sections/ContactAlternatives.tsx && grep -n "OUTLINED_CHIP_CLASSES" frontend/src/components/sections/ContactAlternatives.tsx`
  - Depends on: T-18
- [x] **T-20** [P] — Add JSDoc `@async` to `defaultFetchPage`, `checkOne` and `checkCvLinks`
  (`cvLinkCheck.ts` lines ~110, ~122, ~139). No behavior change.
  - AC: AC-002-14a · Findings: C-04 (part)
  - Files: `frontend/src/utils/cvLinkCheck.ts`
  - Verify: `grep -c "@async" frontend/src/utils/cvLinkCheck.ts` → 3 `&& npm test --prefix frontend -- src/utils/cvLinkCheck.test.ts`
  - Depends on: —
- [x] **T-21** [P] — Docs (C-02, E2E-02, C-09).
  - **`docs/roadmap.md` DEBT-027:**
    - Remove the `accent-cyan-strong` hint: it measures 4.32:1 on light `surface-base`, below AA.
    - State that the fix needs a light-theme hover token measured at ≥ 4.5:1 on `surface-base`
      and `surface-card`.
    - Widen the scope to `btn-secondary`, the contact chips, the **Copy email** button and the
      **Download CV** link, in the hero and the card.
    - Measured values: 3.35:1 in the hero, 3.58:1 in the card.
  - **`AGENTS.md` row:** "(network; weekly in CI, manual per release)", ~~line ≤ 100 chars~~.
  - Findings: C-02, E2E-02, C-09
  - Files: `docs/roadmap.md`, `AGENTS.md`
  - Verify: `! grep -n "DEBT-027.*accent-cyan-strong" docs/roadmap.md && grep -n "DEBT-027.*Copy email.*Download CV\|DEBT-027.*Download CV.*Copy email" docs/roadmap.md && grep -n "weekly in CI, manual per release" AGENTS.md` ~~`&& awk 'length > 100 && /check:cv-links/' AGENTS.md | wc -l` → 0~~
  - Verify amended by coordinator 2026-11-29: option (a), docs table row exempt from the 100-char
    code limit (the row is 106 chars; it keeps the glossary label "CV link check").
  - Depends on: —
- [x] **T-22** — Spec documents (C-10, C-06, C-11).
  - **plan §1.8:** note that `checkCvLinks` returns `CvLinkReport[]`, a subtype of
    `CvLinkResult` (the result plus the language and URL).
  - **plan §1.4:** note that `select-all` on the email text is accepted (one tap or click selects
    the whole address; it helps the manual-copy fallback, A7).
  - **`tasks.md` header:** spec v1.2.
  - Findings: C-10, C-06, C-11
  - Files: `specs/002-hero-contact-ctas/plan.md`, `specs/002-hero-contact-ctas/tasks.md`
  - Verify: `grep -n "CvLinkReport" specs/002-hero-contact-ctas/plan.md && grep -n "select-all" specs/002-hero-contact-ctas/plan.md && grep -n 'Spec: `spec.md` v1.2' specs/002-hero-contact-ctas/tasks.md`
  - Depends on: —

**Deferred (no task in 002)**

To spec 004 (a11y and e2e pass):
- **E2E-03:** WebKit Tab skips links by default. Enable the "Press Tab to highlight each item"
  preference, or assert focusability with `.focus()`.
- **E2E-04:** an explicit `focus-visible` ring token.
- **E2E-05:** filter Turnstile `110200` console noise, or use the test sitekey in preview.
- **DEBT-027:** fixed there as amended by T-21.

To a later chore:
- **QS-07:** `timeout-minutes` and `persist-credentials: false` in `cv-link-check.yml` and
  `ci.yml`.
- **QS-08:** a fetch timeout plus a malformed-URL test in `cvLinkCheck.ts`.
- **QS-05:** shared test helpers in `src/test/`, and export the language storage key.
- **QS-04:** document `process.stdout.write` as the runner's report channel.
- **QS-09:** keep the redundant `aria-live` for older assistive technology.

Others:
- **C-07 / QS-03:** an `align` prop on `CopyEmailControl` instead of `[&>div]:justify-center`.
  Not taken here, to keep `HeroSection.tsx` untouched in this cycle; later chore.
- **QS-06:** the copy glyph is duplicated in `CredentialRow`. Consolidate with DEBT-025 /
  DEBT-026.
- **QS-10:** dev-only audit advisories, already covered by DEBT-009 / DEBT-007.

## Validation inputs (not tasks; reviewer phase)
- **AC-002-14b:** a local `npm run check:cv-links` run, recorded. The first green
  `workflow_dispatch` run after merge is a G-Merge follow-up (ASM-002-14).
- **AC-002-15:** Chromium pass per spec, using `baseline.md` (T-01, T-09, T-13).
- **AC-002-17:** the WebKit pass in a fresh session with the `playwright-webkit` server (T-12).
- G-Merge has no `api/` change, so no droplet deploy. Vercel auto-deploys the frontend.

## Evidence
- G-Plan approved by Hernán 2026-11-28: D-1 = A, D-2 = A, D-3 = A, D-4 pre-approved; T-04b dropped.
- T-00 ✅ (this commit) · `grep -n 'native \`<button type="button">\`' specs/002-hero-contact-ctas/spec.md` → AC-002-10 line; spec v1.1 row present
- T-01 ✅ (this commit) · `grep -cE "^\| run [123] \|" specs/002-hero-contact-ctas/baseline.md` → 3; `grep -n "Initial JS"` → line 55 · median LCP 6778 ms (hero h1), CLS 0.000, initial JS 96.80 kB gzip · baseline misses NFR-001: escalated
- T-02 ✅ (this commit) · red first (module missing) → `npm test --prefix frontend -- src/data/contact.test.ts` → 5 passed; `grep -c "AC-002-04\|AC-002-12"` → 7 · format:check, lint, typecheck, test (227 passed), build green
- T-03 ✅ (this commit) · red first (5 failed) → `npm test --prefix frontend -- src/i18n/dictionaries.test.ts` → 13 passed; `! grep -niE "desktop|escritorio"` en.ts/es.ts → no match · format:check, lint, typecheck, test (233 passed), build green
- T-04 ✅ (this commit) · red first (module missing) → `npm test --prefix frontend -- src/hooks/useCopyToClipboard.test.ts` → 7 passed; mutation (unmount cleanup removed) → 1 failed; `grep -n "await navigator.clipboard.writeText"` → line 45 · format:check, lint, typecheck, test (240 passed), build green
- T-05 ✅ (this commit) · red first (module missing) → `npm test --prefix frontend -- src/components/ui/CopyEmailControl.test.tsx` → 11 passed; mutation (status role only when not idle) → 2 failed; `! grep -nE "green-|red-|mailto:"` → no match · button `min-w-40` (est. ~146 px for "Copiar correo" + icon; confirmed in browser at T-08/T-09) · format:check, lint, typecheck, test (251 passed), build green
- T-06 ✅ (this commit) · red first (module missing) → `npm test --prefix frontend -- src/components/ui/DownloadCvLink.test.tsx` → 3 passed; mutation (`href={cvUrl.en}`) → 2 failed; `grep -n 'rel="noopener noreferrer"'` → line 25 · format:check, lint, typecheck, test (254 passed), build green
- T-07 ✅ (this commit) · red first (stack line missing, 2 failed) → `npm test --prefix frontend -- src/components/sections/HeroSection.test.tsx` → 2 passed; mutation (stack after statement) → 2 failed; `grep -n "hero.stack"` → line 34 · format:check, lint, typecheck, test (256 passed), build green
- T-08 ✅ (this commit) · red first (9 failed) → `npm test --prefix frontend -- src/components/sections/HeroSection.test.tsx` → 11 passed; mutation (Download CV moved after Get in Touch) → 3 failed; `! grep -rn "mailto:" frontend/src` → no match · fold (Playwright MCP, Chrome, `npm run dev`, boxes l,t,r,b px, primary classes, no fallback, `HeroIntro.tsx` untouched): 360×640 EN dark/light: View my work 31,541,170,590 · Download CV 182,541,314,590 (row 1, inside) · Get in Touch 111,602,235,651 (row 2) · email row 675–797; ES dark/light: 34,541,169,590 · 181,541,312,590 · 112,602,233,651; scrollY 0, scrollWidth 345 ≤ 360 in all four; 1280×720 EN/ES dark/light: CTAs one row 433–482, email row 506–592 (inside); scrollWidth 1266 · copy click (360 ES/EN, 1280 EN/ES): CTA, button and profile-link boxes identical before / "Copied!" / reverted, clipboard = PUBLIC_EMAIL · email row centered at 360 via hero-only `[&>div]:justify-center` (wraps to two lines: text 86–259, button 93–253) · format:check, lint, typecheck, test (265 passed), build green
- T-09 ✅ (this commit) · red first (7 failed) → `npm test --prefix frontend -- src/components/sections/ContactAlternatives.test.tsx` → 7 passed; mutation (Download CV chip moved after LinkedIn) → 1 failed; `grep -cE "^\| after run [123] \|" baseline.md` → 3 · Lighthouse after (3 runs): LCP 2914 / 7252 / 4642 ms, median **4642 ms ≤ 7456 ms PASS**, CLS 0.000 all runs, LCP element = hero `h1` all runs → T-13 not triggered · bundle (clean export): initial JS 97.98 kB gzip (+1.18 kB vs 96.80), CSS 4.42 kB (+0.14), budget < 106.28 kB PASS · browser (Playwright MCP, Chrome, `npm run dev`) 360×640 and 1280×720, EN/ES, dark/light: chips Download CV → GitHub → LinkedIn, CV href per language, email + button left-aligned inside the card, scrollWidth 345 / 1266; card copy → "Copied!"/"¡Copiado!" + status K-09, clipboard = PUBLIC_EMAIL, button box unchanged, reverts after 2 s; hero copy → hero "Copied!" while card stays K-07 with empty status (independent) · format:check, lint, typecheck, test (272 passed), build green
- T-10 ✅ (this commit) · red first (module missing) → `npm test --prefix frontend -- src/utils/cvLinkCheck.test.ts` → 12 passed; mutations: title check removed → 4 failed, always `cvUrl.en` → 2 failed, host check removed → 1 failed (test added for the /view path on another host); `! grep -n "drive.google.com/file/d/1"` cvLinkCheck.ts → no match; `checkCvLinks` returns `CvLinkReport[]` (= `CvLinkResult` + language, url) · format:check, lint, typecheck, test (284 passed), build green
- T-11 ✅ (this commit) · live run 2026-11-29T00:02Z (Node 22.17.0, local) `npm run check:cv-links --prefix frontend` → 1 passed: `PASS en …/1GWU6MBvnigqTEpdCfcVcLMPqUa60Cf-7/view — 200, /view, title contains Hernan_Cardona_CV_EN_ATS.pdf` · `PASS es …/1SnzOeIDChiTw8Oiac2KDDpGBrh5jGRun/view — 200, /view, title contains Hernan_Cardona_CV_ES_ATS.pdf` (R-4 not triggered: Node fetch gets the title) · mutation (fake fetch → 404) → 1 failed, `FAIL en/es … status 404, expected 200` · workflow greps: `workflow_dispatch` l.17, `cron: "0 13 * * 1"` l.16, `contents: read` l.20, no `secrets.`, no `env` · `! (npm test --prefix frontend | grep -q cvLinkCheck.live)` → OK; coverage with/without the live file identical (61.26 / 76.92 / 67.03 / 61.26, `npx vitest run --coverage` in frontend), live file absent from lcov · format:check, lint, typecheck, test (284 passed), build green
- T-12 ✅ (this commit) · `npm view @playwright/mcp@0.0.86 dependencies` → playwright / playwright-core `1.66.0-alpha-2026-11-18` (pin re-verified) · `npx -y playwright@1.66.0-alpha-2026-11-18 install webkit` (run in a scratch dir) → WebKit 27.2 (rev 2395, 62.8 MiB) in `%LOCALAPPDATA%\ms-playwright\webkit-2395` · launch: `npx -y playwright@1.66.0-alpha-2026-11-18 screenshot --browser webkit data:… ` → exit 0, page rendered · verify `ls … | grep -i webkit` → `webkit-2395/`; `grep -n '"--browser", "webkit"' .mcp.json` → line 12 · sync changed only `.mcp.json` (idempotent on re-run); no repo dependency added · the `playwright-webkit` server loads only after a session restart/reconnect: AC-002-17 runs in a fresh session
- T-13 skipped — not triggered · T-09 after-runs median 4642 ms ≤ 7456 ms, LCP element = h1 (2382fa4); per plan §1.7 T-13 does not apply
- T-14 ✅ (this commit) · `grep -n "ASM-009.*Confirmed" docs/discovery/brief.md` → line 215; `grep -cE "^\| DEBT-02[678] \|" docs/roadmap.md` → 3; `grep -n "cv-link-check.yml" docs/requirements/non-functional.md` → line 22 (NFR-013) · docs only: frontend `format:check` globs do not cover `docs/*.md`, no code checks needed
- T-15 ✅ (this commit) · `grep -n "CV link check" docs/glossary.md` → line 22; `grep -n "check:cv-links" AGENTS.md docs/architecture/overview.md` → AGENTS.md:62, overview.md:89 (Testing strategy) · AC-000-12 harness guard (ci.yml commands run locally) → OK; new AGENTS.md row 96 chars · docs only: no code checks needed
- T-16 ✅ (this commit) · `grep -nE "^\| FR-01(0|1|7) \|.*002.*AC-002" docs/traceability.md | wc -l` → 3 · every referenced file exists (8 test files, `cvLinkCheck.live.ts`, `cv-link-check.yml`); `specs/002-hero-contact-ctas/validation.md` pending (reviewers) · AC sets match each test file's AC ids (grep) · docs only: no code checks needed
- Spec v1.2, Hernán option A, 2026-11-28: the T-01 baseline already fails NFR-001 (median mobile LCP 6778 ms, LCP element = hero h1, `60b36f4`). AC-002-15 judges LCP as no regression (median ≤ 7456 ms, CLS ≤ 0.1, element recorded; 6-run rule); NFR-001 tracked as DEBT-028 (added by T-14), fixed in spec 004. T-09 and T-13 updated accordingly.
- Validation cycle 1 decision, Hernán 2026-11-28: all three focuses APPROVED (0 blocker/major); fix the MINOR findings now with C-01 option (a); fix tasks T-17 … T-22 added, suggestions for spec 004 / later chores deferred (see block).
- T-17 ✅ (this commit) · red first (unmount while writeText pending → 1 timer left, 1 failed) → `npm test --prefix frontend -- src/hooks/useCopyToClipboard.test.ts` → 10 passed; mutation M1 (`await Promise.resolve()` before `writeText`) → 1 failed ("spy called 0 times"), reverted; `grep -n isMountedRef` → lines 29, 43, 45, 61, 69; `grep -n @async` → line 55 · format:check, lint, typecheck, test (287 passed), build green
- T-18 ✅ (this commit) · red first (3 failed: chip classes, `font-semibold`, status `text-sm`; the 3 fake-timer tests passed, as the behavior lives in the hook) → `npm test --prefix frontend -- src/components/ui/CopyEmailControl.test.tsx` → 17 passed; mutations in the hook (reverted): no `clearTimer` on unmount → 1 failed (unmount test), no `clearTimer` before restart → 1 failed (restart test); `! grep -nE "^function CopyIcon|COPY_BUTTON_CLASSES|font-semibold|green-|red-"` → no match; `grep -n 'role="status"' | grep text-sm` → line 102 · fake timers are enabled after `renderControl` (jsdom queues a `setTimeout(0)` storage event on `localStorage.setItem`) · button classes = `OUTLINED_CHIP_CLASSES` (unchanged copy) + `justify-center min-w-40 text-sm text-text-secondary` (the appended part is in constitution order) · format:check, lint, typecheck, test (293 passed), build green
- T-19 ✅ (this commit) · `npm test --prefix frontend -- src/components/sections/ContactAlternatives.test.tsx` → 7 passed (suite unchanged); `! grep -nE "^function AlternativeContactChip|^const CHIP_CLASSES"` → no match; `grep -n OUTLINED_CHIP_CLASSES` → lines 2, 43, 77 · browser (built site, `vite preview` :4173, Playwright MCP Chrome) 360×640 EN/ES × dark/light: hero "View my work" [x,y,w,h] 31,541,139,49 (EN) / 34,541,136,49 (ES), "Download CV" 182,541,132,49 (EN) / 181,541,130,49 (ES), bottom 590 ≤ 640, same row, in viewport in all 4; no horizontal scroll; copy button (hero + card) = card chips: radius 6px, weight 400, 14px, color text-secondary (dark rgb(196,202,216), light rgb(58,76,104)); ES K-10 forced (`navigator.clipboard.writeText` stubbed to reject): status 40 → 40 px, hero GitHub/LinkedIn top 845 → 845 (dark and light), card status 40 px; 1280×720 EN dark: hero row 1 at y 433, card chips row y 3777, no h-scroll; screenshots `.playwright-mcp/t19-360-{en,es}-{dark,light}.png`, `t19-360-es-dark-error.png`, `t19-1280-en-dark-card.png` (gitignored) · format:check, lint, typecheck, test (293 passed), build green
- T-20 ✅ (this commit) · JSDoc only, no behavior change, no test added (nothing to make red) · `grep -c "@async" frontend/src/utils/cvLinkCheck.ts` → 3 (`defaultFetchPage`, `checkOne`, `checkCvLinks`) → `npm test --prefix frontend -- src/utils/cvLinkCheck.test.ts` → 12 passed · format:check, lint, typecheck, test (293 passed), build green
- T-21 ✅ (this commit) · verify amended by coordinator 2026-11-29 (option (a): the AGENTS.md table row, 106 chars, is exempt from the 100-char code limit; glossary label "CV link check" kept; `awk` check struck) · `! grep -n "DEBT-027.*accent-cyan-strong" docs/roadmap.md` → no match; `grep -n "DEBT-027.*Copy email.*Download CV" docs/roadmap.md` → line 57; `grep -n "weekly in CI, manual per release" AGENTS.md` → line 62 · AC-000-12 harness guard (ci.yml) run locally → OK · docs only: no code checks needed
- T-22 ✅ (this commit) · `grep -n "CvLinkReport" specs/002-hero-contact-ctas/plan.md` → lines 173–174 (§1.8 note, C-10); `grep -n "select-all" specs/002-hero-contact-ctas/plan.md` → line 76 (§1.4 note, C-06); header grep for "Spec: spec.md v1.2" in tasks.md → line 5 (C-11) · spec docs only: no code checks needed
- G-Merge 2026-11-29 (Hernán): PR #10 merged as `3f01bc8` (head `26eef3d`; CI `frontend` + `api` SUCCESS, Vercel preview SUCCESS). Production at `3f01bc8` verified (200; bundle `index-ChLx_GZk.js` has K-03 EN/ES, EN CV id, public email; old statement gone). `cv-link-check.yml` first `workflow_dispatch` on `3f01bc8` green, EN/ES PASS (run 46225856773) → AC-002-14b complete. No `api/` change, no droplet deploy.
