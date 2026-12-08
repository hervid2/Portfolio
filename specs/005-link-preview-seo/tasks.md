# Tasks — Spec 005
> [P] = parallelizable (does not share files with other pending [P] tasks).

Source: `specs/005-link-preview-seo/plan.md` v1.0 (Approved, G-Plan 2026-12-06, Hernán: D-1 … D-6 (a)) · Spec: `spec.md` v1.0
(Approved, G-Spec 2026-12-06, Hernán) · Baselines: plan §0 (B-1 … B-9) · Written: 2026-12-06.

**Conventions for every task**
- One task = one commit: `<type>(<scope>): <description> [T-NN]`, ending with the attribution
  line from the session. Branch `feat/005-link-preview-seo`; never amend; never push (pushes are
  the coordinator's, at the marked points, from the main checkout after `gh auth status`).
- All `Verify` commands run from the repository root in Git Bash.
- Every code task also passes, with `--prefix frontend`: `npm run format:check`, `npm run lint`,
  `npm run typecheck`, `npm test`, `npm run build`, `npm run check:prerender` (AC-005-19). They
  are implied and not repeated in each `Verify`. Full e2e (`npm run e2e --prefix frontend` after
  `npm run build`) is implied from T-08 on; while the probe exists (T-02 … T-04) run it as
  `npm run e2e --prefix frontend -- --grep-invert "DEBT-034 probe"` (the probe fails on purpose,
  plan D-2).
- Write the failing test first (GENESIS §C.2), then the change; the commit holds both. Each task
  names its mutation spot-check; revert by the inverse edit, or `git checkout -- <file>` only on
  a file that was clean before (`testing-conventions` rule 11).
- Tests follow `testing-conventions` (AC id in `describe` / `it`, expected copy from the
  dictionaries or `src/data/`). Strings follow `i18n-dictionaries`.
- Browser evidence and e2e run on `npm run build --prefix frontend && npm run preview --prefix
  frontend` (or Playwright's `webServer`), never `npm run dev`; stop a manual preview by PID.
  Measurements: quiet machine (no other agent, build or suite running), fresh browser context,
  fixed viewport and waits, or a range over ≥ 3 runs.
- [P] is logical only (every task appends its evidence to this file). Commit-producing agents
  run **one at a time** in this checkout.
- **Files:** each task lists every file it may touch (plan §2). Any other file → stop and ask
  Hernán first; record the dated approval here as a lettered task (coordinator Procedure 5).
- G-Plan decisions (plan §10), approved 2026-12-06 by Hernán ("apruebo todo"): D-1 (a) local
  Linux reproduction in Docker (Docker Desktop already running; applies from T-02), D-2 (a)
  probe fails on purpose on CI, D-3 (a) market line as an EN constant, D-4 (a) `notFound.title`
  moved to `head.notFound.title`, D-5 (a) ui-brief and overview updated, D-6 (a) render font
  `Segoe UI`. The tasks below already assume these options; no task changes.

## Phase A — DEBT-034 diagnosis (early: CI turnaround is the long pole)

- [x] **T-01** — Read the existing CI evidence, no push. `gh run download 47689943362 -n
  playwright-report -D <scratchpad>/r1` and the same for 47687006116 (`r2`); open the traces of
  the failing "Shift+Tab back to Close" cases (`npx --prefix frontend playwright show-trace
  <trace.zip>` or unzip and read the action log, console and DOM snapshots). Create
  `specs/005-link-preview-seo/debt-034.md` with sections `## Environment` (runner image, Node,
  Playwright 1.65.1, Chromium of the run), `## Evidence from existing traces` (per failing case:
  was the stub document loaded at Tab, where focus was after Shift+Tab, timings),
  `## Hypotheses` (H-a … H-d from spec §8.3 F-8, each marked open / weakened / supported with the
  evidence line), `## Root cause` (placeholder "pending T-03"). No code change · AC: AC-005-10
  (part) · Files: `specs/005-link-preview-seo/debt-034.md`, `specs/005-link-preview-seo/tasks.md`
  · Verify: `f=specs/005-link-preview-seo/debt-034.md && grep -q "47689943362" $f && grep -q
  "47687006116" $f && for h in "## Environment" "## Evidence from existing traces" "##
  Hypotheses" "## Root cause"; do grep -qF "$h" $f || exit 1; done` · Depends on: —
- [x] **T-02** — Temporary probe `frontend/e2e/debt034.probe.spec.ts` (plan §1.6 step 2):
  `describe("DEBT-034 probe")`, viewports 360×640 and 1280×720, variants V-1 … V-5 (as today;
  wait for frame load + focus on the stub's first button; `channel: "chromium"` full Chromium;
  React-free `setContent` page with the same structure and stub route; `bringToFront` + click on
  the dialog body). Each variant logs frame load state, focused element inside the frame,
  `document.hasFocus()`, a page `focusin` / `focusout` / `keydown` (`shiftKey`) log and
  `document.activeElement` at 0 / 100 / 500 / 2000 ms after Shift+Tab. The test ends with a
  deliberate failing assertion whose message starts with `DEBT-034 probe summary` followed by
  the JSON (plan D-2). `modals.spec.ts` is not touched. Probe adjustments after CI results are
  lettered tasks T-02a, T-02b … on the same file · AC: AC-005-10 (part) · Files:
  `frontend/e2e/debt034.probe.spec.ts`, `specs/005-link-preview-seo/tasks.md` · Verify: `npm run
  build --prefix frontend && npm run e2e --prefix frontend -- e2e/debt034.probe.spec.ts 2>&1 |
  grep -q "DEBT-034 probe summary"` · Depends on: T-01
- **🚩 P-1 — push point (coordinator + Hernán):** after T-02 the coordinator runs `gh auth
  status` and pushes `feat/005-link-preview-seo` from the main checkout; **Hernán opens a draft
  PR** `feat/005-link-preview-seo` → `main` (CL-01 (a)); CI (`frontend`, `api`, `e2e`) then runs
  on every push. D-1 = (a) (Docker Desktop already running): the probe also runs in
  `mcr.microsoft.com/playwright:v1.65.1-noble` (headed with `xvfb-run` for the A7 evidence).
- [x] **T-03** — Root cause. Read the probe output of the draft-PR `e2e` job (`gh run view <id>
  --log-failed`, plus the `playwright-report` artifact traces) and the Docker run (D-1 (a))
  (`docker run --rm -v <copy>:/work -w /work/frontend mcr.microsoft.com/playwright:v1.65.1-noble
  bash -lc "npm ci && npm run build && npx playwright test e2e/debt034.probe.spec.ts"`; headed:
  the same with `xvfb-run`). Update `debt-034.md`: `## Linux runs` (run ids, commit, container
  command), per-variant results, `## Root cause` (mechanism with evidence, the hypothesis that
  held or a new one, why Windows passes) and a line `Classification: product` or
  `Classification: test` · AC: AC-005-10 · Files: `specs/005-link-preview-seo/debt-034.md`,
  `specs/005-link-preview-seo/tasks.md` · Verify: `f=specs/005-link-preview-seo/debt-034.md &&
  grep -q "## Linux runs" $f && grep -qE "^Classification: (product|test)$" $f && ! grep -q
  "pending T-03" $f` · Depends on: T-02, P-1
- [x] **T-04** — Fix by classification and lift the exception (one fix attempt = one cycle; max
  3, then the spec §2 O-B stall rule). Product: fix in `useModalBehavior.ts` and/or
  `VideoModal.tsx`; the red-first test and the mutation (revert of the fix) run on Linux (CI on
  the draft PR or the container), recorded in `debt-034.md` with run id or command. Test: fix
  waits / helpers in `modals.spec.ts` (or an existing `e2e/support/*.ts` helper) keeping every
  assertion of the 6 cases (Tab from Close enters the player; Shift+Tab puts focus on Close; the
  close method returns focus to the trigger). Both: remove the 6 `test.fixme` and delete
  `debt034.probe.spec.ts`; `playwright.config.ts` untouched · Mutation: re-add one `test.fixme`
  → AC-005-11 grep prints it · AC: AC-005-11, AC-005-13 · Files:
  `frontend/e2e/modals.spec.ts`, `frontend/e2e/debt034.probe.spec.ts` (delete),
  `frontend/e2e/support/*.ts` (only if the cause is there), `frontend/src/hooks/useModalBehavior.ts`
  and `.test.ts`, `frontend/src/components/ui/VideoModal.tsx` and `.test.tsx` (only if product),
  `specs/005-link-preview-seo/debt-034.md`, `specs/005-link-preview-seo/tasks.md` · Verify:
  `! grep -rnE "\.(fixme|skip)\(|process\.env\.CI" frontend/e2e && grep -nE "^\s*retries: 0,$"
  frontend/playwright.config.ts && test ! -e frontend/e2e/debt034.probe.spec.ts && npm run build
  --prefix frontend && CI= npm run e2e --prefix frontend -- e2e/modals.spec.ts && CI=1 npm run e2e
  --prefix frontend -- e2e/modals.spec.ts` · Depends on: T-03
- **🚩 P-2 — push point (coordinator):** push T-04; the draft PR's CI runs.
- [x] **T-05** — Acceptance on Linux CI (AC-005-12): 3 consecutive full `e2e` runs green (0
  failed, 0 skipped) on a commit whose `modals.spec.ts`, `playwright.config.ts`,
  `useModalBehavior.ts` and `VideoModal.tsx` are final; re-runs (`gh run rerun <id>`, by the
  coordinator) of the same commit count; cancelled runs do not; any failure resets the count.
  `debt-034.md` gets `## Acceptance runs` with one line per run in the form `- Run <id> attempt
  <n> on <sha>: e2e success, 0 failed, 0 skipped`, and `## Linux evidence` (AC-005-13: product →
  red-first + mutation run ids; test → original case passing headed on Linux via `xvfb-run`, or a
  trace / CDP probe with real key events showing focus back on Close) · AC: AC-005-10, AC-005-12,
  AC-005-13 · Files: `specs/005-link-preview-seo/debt-034.md`, `specs/005-link-preview-seo/tasks.md`
  · Verify: `f=specs/005-link-preview-seo/debt-034.md && test $(grep -cE "^- Run [0-9]+ attempt
  [0-9]+ on [0-9a-f]{7,40}: e2e success, 0 failed, 0 skipped$" $f) -ge 3 && grep -q "## Linux
  evidence" $f` (and, per listed run, `gh run view <id> --json conclusion --jq .conclusion` →
  `success`) · Depends on: T-04, P-2

## Phase B — O-A link preview

- [x] **T-06** [P] — `frontend/src/data/linkPreview.ts`: `SITE_ORIGIN`, `OG_IMAGE_PATH`
  (`/og-image.png`), `OG_IMAGE_WIDTH` 1200, `OG_IMAGE_HEIGHT` 630, `OG_IMAGE_ALT` (H-03 verbatim
  from spec §7), `OG_IMAGE_MARKET_LINE` ("Remote · US, Canada and LATAM · UTC-5"), `OG_LOCALE`,
  `OG_TYPE`, `TWITTER_CARD`, `toAbsoluteUrl`; no component import. `routes.ts`: `AppRoute` =
  `ShareableRoute | UnlistedRoute` (plan §4), `home.preview`, `isShareableRoute`. Tests first:
  `routes.test.ts` AC-005-01 (every `path !== null` route has `preview.imagePath` and
  `preview.imageAlt`; a typed fixture of a shareable route without `preview` under
  `// @ts-expect-error`), `linkPreview.test.ts` AC-005-07 (H-03 contains `HERO_NAME`,
  `enDictionary.hero.role`, `enDictionary.hero.stack` verbatim with U+00B7; H-03 ≤ 160 by
  `normalize("NFC").length`; `toAbsoluteUrl("/")` = `SITE_ORIGIN + "/"`) · Mutation: make
  `preview` optional in `ShareableRoute` → `npm run typecheck` fails on the unused
  `@ts-expect-error` · AC: AC-005-01, AC-005-07 · Files: `frontend/src/data/linkPreview.ts`,
  `frontend/src/data/linkPreview.test.ts`, `frontend/src/data/routes.ts`,
  `frontend/src/data/routes.test.ts`, `specs/005-link-preview-seo/tasks.md` · Verify: `npm test
  --prefix frontend -- src/data/routes.test.ts src/data/linkPreview.test.ts && npm run typecheck
  --prefix frontend && grep -n "@ts-expect-error" frontend/src/data/routes.test.ts && ! grep -nE
  "from \"@/components" frontend/src/data/linkPreview.ts` · Depends on: —
- [x] **T-07** — Dictionaries: `types/i18n.ts` `head: Record<AppRouteId, { title; description
  }>` and `notFound.title` removed (D-4); `en.ts` / `es.ts` `head.home` = H-01 / H-02 (spec §7
  verbatim), `head.notFound` = NF-01 title + the NF-03 text shared with `notFound.message`
  through a local constant; `NotFoundPage.tsx` reads `dictionary.head.notFound.title` (Helmet
  stays until T-08); `NotFoundPage.test.tsx`, `e2e/notFound.spec.ts` and the `notFound` entry of
  `prerenderOutput.check.ts` use `head.notFound.title`; `tsconfig.e2e.json` adds
  `src/data/routes.ts`, `src/data/linkPreview.ts` (TS6307, plan R-7). Test first:
  `src/i18n/headCopy.test.ts` AC-005-01 (every `AppRouteId` in `head` for `en` and `es`, non-
  empty) and AC-005-07 (EN home title contains `enDictionary.hero.role`, ES contains
  `esDictionary.hero.role`; no `head` value contains "Full-stack"; every title ≤ 60 and
  description ≤ 160 in EN and ES by `normalize("NFC").length`) · Mutation: `head.home.title` EN →
  "… | Full-stack Developer" → AC-005-07 red · AC: AC-005-01, AC-005-07 · Files:
  `frontend/src/types/i18n.ts`, `frontend/src/i18n/en.ts`, `frontend/src/i18n/es.ts`,
  `frontend/src/i18n/headCopy.test.ts`, `frontend/src/NotFoundPage.tsx`,
  `frontend/src/NotFoundPage.test.tsx`, `frontend/e2e/notFound.spec.ts`,
  `frontend/src/utils/prerenderOutput.check.ts`, `frontend/tsconfig.e2e.json`,
  `specs/005-link-preview-seo/tasks.md` · Verify: `npm test --prefix frontend --
  src/i18n/headCopy.test.ts src/NotFoundPage.test.tsx && npm run typecheck --prefix frontend && !
  grep -rn "notFound\.title" frontend/src frontend/e2e && grep -nF "Hernán David Cardona |
  Desarrollador Full Stack" frontend/src/i18n/es.ts` · Depends on: T-06
- [x] **T-07a** — Outside the plan, approved by Hernán on 2026-12-07 ("si, apruebo T-07a"):
  `frontend/src/i18n/dictionaries.test.ts`. The AC-004-07 describe and its literals stay; its 2
  assertions pin the `notFound` group without `title` (heading, message, home link), and a new
  `it` pins the NF-01 title at `head.notFound.title` with the same literals in EN and ES. No
  assertion weakened. Committed with T-07 · Files: `frontend/src/i18n/dictionaries.test.ts`,
  `specs/005-link-preview-seo/tasks.md` · Depends on: T-07
- [x] **T-08** — `components/layout/RouteHead.tsx` (plan §1.2): title / description from
  `dictionary.head[routeId]` (active language); for shareable routes the canonical link, the 10
  `og:*` tags as `<meta property>` with EN values and `og:site_name` = `HERO_NAME`, and
  `<meta name="twitter:card">`; for `notFound` `robots noindex` only; URLs from `toAbsoluteUrl`,
  never `window.location`. `App.tsx` and `NotFoundPage.tsx` use it (`META_DESCRIPTION` and both
  `<Helmet>` blocks removed); `entry-server.tsx` `readHead` adds `helmet.link`. Tests first:
  `entry-server.test.tsx` AC-005-02 (head of `renderRoute("home")`: one of each tag, attributes,
  values from `enDictionary.head.home` and `linkPreview.ts`, no `twitter:site` /
  `twitter:creator`) and AC-005-04 (`renderRoute("notFound")`: no `og:` / `twitter:` /
  canonical, `noindex`); `RouteHead.test.tsx` AC-005-05 (component level: with ES active the
  title is `esDictionary.head.home.title` and `og:title` stays EN) · Mutation: drop
  `helmet.link` from `readHead` → AC-005-02 canonical red; `og:title` with `name=` → attribute
  check red · AC: AC-005-02, AC-005-04, AC-005-05, AC-005-06 · Files:
  `frontend/src/components/layout/RouteHead.tsx`, `frontend/src/components/layout/RouteHead.test.tsx`,
  `frontend/src/App.tsx`, `frontend/src/NotFoundPage.tsx`, `frontend/src/entry-server.tsx`,
  `frontend/src/entry-server.test.tsx`, `specs/005-link-preview-seo/tasks.md` · Verify: `npm test
  --prefix frontend -- src/entry-server.test.tsx src/components/layout/RouteHead.test.tsx
  src/NotFoundPage.test.tsx && grep -n "helmet.link" frontend/src/entry-server.tsx && ! grep -nE
  "META_DESCRIPTION|<title>|<Helmet" frontend/src/App.tsx frontend/src/NotFoundPage.tsx` ·
  Depends on: T-07
- [x] **T-08a** — Outside T-08's file list, approved by Hernán on 2026-12-07 ("si, apruebo
  T-08a"): in `frontend/src/utils/prerenderOutput.check.ts` the home entry of `EXPECTED_HEAD`
  becomes `enDictionary.head.home`, so `check:prerender` passes once T-08 changes the home copy;
  the two AC-004-30 home constants it used (`HOME_TITLE`, `HOME_DESCRIPTION`) are deleted with it
  (otherwise unused: lint / typecheck fail). T-09 does the rest of that file. Committed with
  T-08 · Files: `frontend/src/utils/prerenderOutput.check.ts`, `specs/005-link-preview-seo/tasks.md`
  · Depends on: T-08
- [x] **T-09** — Content check (plan §1.3): `EXPECTED_HEAD` from `enDictionary.head` (AC-004-30
  home literals removed, CL-15); new describes AC-005-02 (`dist/index.html`: exactly one of each
  tag with `property` for `og:*` and `name` for `twitter:card`, values, absolute URLs on
  `SITE_ORIGIN`, no `twitter:site` / `twitter:creator` / `noindex`), AC-005-04 (`dist/404.html`
  matches none of `meta[property^="og:"]`, `meta[name^="og:"]`, `meta[name^="twitter:"]`,
  `link[rel="canonical"]`), AC-005-06 (the check's expected title / description are the
  `enDictionary.head` objects; `App.tsx` source has no `<title>` and no `name="description"`),
  AC-005-09 (one `meta charset`, one `meta viewport`, the favicon link in both files) ·
  Mutation: add `og:title` to `notFound` in `RouteHead` → AC-005-04 red · AC: AC-005-02,
  AC-005-04, AC-005-06, AC-005-09, AC-005-16 · Files: `frontend/src/utils/prerenderOutput.check.ts`,
  `specs/005-link-preview-seo/tasks.md` · Verify: `npm run build --prefix frontend && npm run
  check:prerender --prefix frontend && ! grep -nE "Full-stack|modern web solutions"
  frontend/src/utils/prerenderOutput.check.ts && grep -c "AC-005-0[2469]"
  frontend/src/utils/prerenderOutput.check.ts` · Depends on: T-08
- [x] **T-10** [P] — `frontend/src/og/ogImageTemplate.ts` (plan §1.4): `readThemeColors(css)`
  (parses the `:root` block of `src/styles/index.css`), `OG_IMAGE_LINES` = `[HERO_NAME,
  enDictionary.hero.role, enDictionary.hero.stack, OG_IMAGE_MARKET_LINE]`, `OG_IMAGE_FONT =
  "Segoe UI"` (D-6), `OG_RENDER_ENV` (OS, Chromium 159.0.8154.6 or the version measured at
  render, font), `buildOgImageHtml({ lines, colors, fontFamily })` with the text box at ≥ 60 px
  from every edge and inside y 15 … 615. Test first `ogImageTemplate.test.ts`: AC-005-07 (lines
  = role / README stack / "US, Canada and LATAM" market; template and lines contain no
  "Full-stack"), CL-18 (built HTML has no `#hex` and no `rgb(` value that is not one of the
  parsed variables), CL-08 (padding ≥ 60 and band constants), colors parsed from a fixture CSS
  string · Mutation: write `#000` in the template → CL-18 test red · AC: AC-005-07 · Files:
  `frontend/src/og/ogImageTemplate.ts`, `frontend/src/og/ogImageTemplate.test.ts`,
  `specs/005-link-preview-seo/tasks.md` · Verify: `npm test --prefix frontend --
  src/og/ogImageTemplate.test.ts && ! grep -nE "#[0-9a-fA-F]{3,8}\b"
  frontend/src/og/ogImageTemplate.ts` · Depends on: T-06
- [x] **T-11** — Render and add the image (plan §1.4): `src/og/renderOgImage.og.ts`,
  `vitest.og.config.ts` (node environment, `include: ["src/**/*.og.ts"]`, coverage off),
  `tsconfig.node.json` include, `package.json` script `og:image` (no dependency change);
  `src/utils/imageHeader.ts` + test (PNG IHDR, JPEG SOFn, unknown → `null`); content check
  AC-005-03 (file at `OG_IMAGE_PATH` in `dist/`, signature PNG / JPEG, 1200×630, ≤ 300 000 B).
  Run `npm run og:image --prefix frontend`; it writes `frontend/public/og-image.png` (JPEG
  fallback per CL-06 if > 300 000 B, then `OG_IMAGE_PATH` changes in the same commit) and the
  three approval renders to `frontend/test-results/og-approval/`. **Gate (M):** Hernán approves
  the three renders (1200×630, 600×315, 2:1 crop) before the commit; record the approval date
  here · Mutation: `readImageHeader` swaps width / height → unit test red · AC: AC-005-03 ·
  Files: `frontend/src/og/renderOgImage.og.ts`, `frontend/vitest.og.config.ts`,
  `frontend/tsconfig.node.json`, `frontend/package.json`, `frontend/src/utils/imageHeader.ts`,
  `frontend/src/utils/imageHeader.test.ts`, `frontend/src/utils/prerenderOutput.check.ts`,
  `frontend/public/og-image.png` (or `.jpg`), `frontend/src/data/linkPreview.ts` (only for the
  JPEG fallback), `specs/005-link-preview-seo/tasks.md` · Verify: `npm run og:image --prefix
  frontend && npm test --prefix frontend -- src/utils/imageHeader.test.ts && test $(wc -c <
  frontend/public/og-image.png) -le 300000 && npm run build --prefix frontend && npm run
  check:prerender --prefix frontend && git diff --quiet main -- frontend/package-lock.json` (JPEG
  fallback: the size test on `og-image.jpg`) · Depends on: T-09, T-10
- [x] **T-12** — `frontend/e2e/linkPreview.spec.ts` AC-005-05 (plan §1.5): (a) fresh context,
  hydrated: one of each tag, values equal to the pre-rendered EN ones, title / description EN;
  (b) stored ES: title / description ES, `og:*` / `twitter:card` / canonical unchanged; (c) EN →
  click the ES language button → title / description ES, still one of each; (d) `GET` of the
  `og:image` path on the preview origin → 200 with `image/png` (or `image/jpeg`); (e)
  `/?utm_source=test#portfolio` → `og:url` and canonical = `SITE_ORIGIN + "/"`. Then the full
  suite (AC-005-17) · Mutation: build `og:url` from `window.location.href` → (e) red · AC:
  AC-005-05, AC-005-17 · Files: `frontend/e2e/linkPreview.spec.ts`,
  `specs/005-link-preview-seo/tasks.md` · Verify: `npm run build --prefix frontend && npm run e2e
  --prefix frontend -- e2e/linkPreview.spec.ts && npm run e2e --prefix frontend -- --grep-invert
  "DEBT-034 probe"` · Depends on: T-11
- [x] **T-13** [P] — Docs (plan §1.7, D-5): `docs/glossary.md` rows *Head metadata*
  (`RouteHead`, `AppDictionary.head`), *Open Graph image* (`OG_IMAGE_PATH`, `og:image`),
  *Shareable route* (`ShareableRoute`, `path !== null`); `docs/requirements/functional.md` FR-020
  `Priority: Should`; `docs/discovery/brief.md` PO-10 moved under **Should**;
  `docs/ux/ui-brief.md` §8 OG image line → "1200×630, dark/cyan, rendered by `npm run og:image`
  (spec 005)"; `docs/architecture/overview.md` pre-render section: head metadata via `RouteHead`
  + `helmet.link`, and the manual OG image script · AC: AC-005-18 (part) · Files:
  `docs/glossary.md`, `docs/requirements/functional.md`, `docs/discovery/brief.md`,
  `docs/ux/ui-brief.md`, `docs/architecture/overview.md`, `specs/005-link-preview-seo/tasks.md` ·
  Verify: `for t in "| Head metadata |" "| Open Graph image |" "| Shareable route |"; do grep -qF
  "$t" docs/glossary.md || exit 1; done && sed -n '/^## FR-020/,/^## FR-021/p'
  docs/requirements/functional.md | grep -q "Priority:\*\* Should" && sed -n
  '/^\*\*Should\*\*/,/^\*\*Could\*\*/p' docs/discovery/brief.md | grep -q "PO-10" && grep -q "og:image"
  docs/ux/ui-brief.md && grep -q "RouteHead" docs/architecture/overview.md` · Depends on: T-08
  (identifiers exist)
- [x] **T-14** — Re-measure NFR-001 (AC-005-15, flagged thin / noisy margin, DEBT-031): quiet
  machine; build + `npm run preview --prefix frontend -- --port 4173 --strictPort`; 5 runs of the
  plan §0 B-4 command into `<scratchpad>/lh-after/runN.json`; record each LCP / CLS / LCP element
  and the median here (Evidence); stop the preview by PID. If the median > 2500 ms: 5 runs of
  `main` (worktree-free: `git stash` is not used; build `main` in a scratch clone) and 5 of the
  branch in the same session (CL-05 (a)); `main` also failing → stop and report both numbers to
  the coordinator; only the branch failing → regression, stop and report · AC: AC-005-15 · Files:
  `specs/005-link-preview-seo/tasks.md` · Verify: `node -e "const f=require('fs');const
  d=process.argv[1];const l=[1,2,3,4,5].map(n=>JSON.parse(f.readFileSync(d+'/run'+n+'.json')).audits['largest-contentful-paint'].numericValue).sort((a,b)=>a-b);console.log(l);process.exit(l[2]<=2500?0:1)"
  <scratchpad>/lh-after` · Depends on: T-12
- [x] **T-15** — `docs/roadmap.md`: row 005 Status "Validated (date); Implemented after G-Merge";
  DEBT-034 Closed with the root cause and the T-04 commit (or, under the O-B stall rule approved
  by Hernán, Open with the `debt-034.md` findings); DEBT-031 / DEBT-033 proposals → "a later
  dedicated spec (spec 005 OQ-005-06 (a))"; Future ideas add `robots.txt`, `sitemap.xml`, JSON-LD
  (spec 006 candidates). `docs/traceability.md`: FR-020 row → AC-005-01 … AC-005-09 with test
  files; NFR-003 row adds AC-005-10 … AC-005-14 (next to AC-004-18) and AC-005-17; NFR-001 row
  adds AC-005-15; NFR-002 row adds AC-005-16; FR-012 row notes "AC-004-30 home copy superseded
  by AC-005-02" · AC: AC-005-18 · Files: `docs/roadmap.md`, `docs/traceability.md`,
  `specs/005-link-preview-seo/tasks.md` · Verify: `grep -nE "^\| DEBT-034 .*\| Closed" docs/roadmap.md
  && grep -n "sitemap.xml" docs/roadmap.md && for a in AC-005-09 AC-005-14 AC-005-15 AC-005-16
  AC-005-17; do grep -q "$a" docs/traceability.md || exit 1; done && grep -q "AC-004-30 home copy
  superseded" docs/traceability.md` · Depends on: T-05, T-13, T-14
- [x] **T-16** — Final regression before validation: the five commands + `check:prerender` +
  full e2e locally; `git diff --stat main -- frontend/package-lock.json api` empty (no
  dependency, no `api/` change); then **🚩 P-3** the coordinator pushes and the draft PR's CI
  shows `frontend`, `api`, `e2e` green (`gh pr checks --watch`, Linux, MEMORY rule) · AC:
  AC-005-17, AC-005-19 · Files: `specs/005-link-preview-seo/tasks.md` · Verify: `npm run
  format:check --prefix frontend && npm run lint --prefix frontend && npm run typecheck --prefix
  frontend && npm test --prefix frontend && npm run build --prefix frontend && npm run
  check:prerender --prefix frontend && npm run e2e --prefix frontend && test -z "$(git diff
  --stat main -- frontend/package-lock.json api)"` · Depends on: T-15
- [x] **T-16a** — Validation cycle 1: QS-01, QS-03, QS-04 test fixes, approved by Hernán
  2026-12-07, option (a). QS-02 deferred (it touches `frontend/vitest.config.ts`, outside the
  plan) · AC: AC-005-03, AC-005-06, AC-005-07 · Files:
  `frontend/src/utils/imageHeader.test.ts`, `frontend/src/og/ogImageTemplate.test.ts`,
  `frontend/src/utils/prerenderOutput.check.ts`, `specs/005-link-preview-seo/tasks.md` (test
  files only, no product code) · Verify: the five commands + `check:prerender` · Depends on: T-16

## Phase C — after merge (last G-Merge item; evidence in `validation.md` via a close-out PR)
- [x] **T-17** — Production checks (spec §2, CL-13): after the Vercel deployment of `main`,
  AC-005-08: opengraph.xyz in a real browser (agent with Playwright, B-6 method) and LinkedIn Post
  Inspector (Hernán, his session), each after a re-scrape (ASM-005-12): approved image, title and
  description, no missing FR-020 tag; AC-005-14: Hernán (Windows, real YouTube) at 360 and 1280
  px: Tab enters the player, Shift+Tab back to Close, Esc closes with focus on the trigger. Also
  `curl -s https://portfolio-hernan-cardona.vercel.app/og-image.png -o /dev/null -w
  "%{http_code} %{content_type}"` → `200 image/png`. A failure is fixed forward in a new
  `fix/005-…` PR with Hernán's approval · AC: AC-005-08, AC-005-14 · Files:
  `specs/005-link-preview-seo/validation.md` · Verify: `curl -s -o /dev/null -w "%{http_code}
  %{content_type}" https://portfolio-hernan-cardona.vercel.app/og-image.png | grep -q "^200
  image/png" && grep -q "AC-005-08" specs/005-link-preview-seo/validation.md && grep -q "AC-005-14"
  specs/005-link-preview-seo/validation.md` · Depends on: merge

## AC coverage
| AC | Tasks |
|---|---|
| AC-005-01 | T-06, T-07 |
| AC-005-02 | T-08, T-09 |
| AC-005-03 | T-11 |
| AC-005-04 | T-08, T-09 |
| AC-005-05 | T-08, T-12 |
| AC-005-06 | T-08, T-09 |
| AC-005-07 | T-06, T-07, T-10 |
| AC-005-08 | T-17 |
| AC-005-09 | T-09 |
| AC-005-10 | T-01, T-02, T-03, T-05 |
| AC-005-11 | T-04 |
| AC-005-12 | T-05 |
| AC-005-13 | T-04, T-05 |
| AC-005-14 | T-17 |
| AC-005-15 | T-14 |
| AC-005-16 | T-09 (every build) |
| AC-005-17 | T-12, T-16 |
| AC-005-18 | T-13, T-15 |
| AC-005-19 | every task, T-16 |
| AC-005-20, AC-005-21 | Retired (spec §10) |

## Evidence
- T-01 ✅ (this commit) · `playwright-report` artifacts of 47687006116 (16004025922) and
  47689943362 attempt 1 (16004646512, fetched by artifact id: `-n` returns only the latest
  attempt; plan B-8 size mapping corrected in `debt-034.md`) and attempt 2 (16005515753) read in
  the scratchpad; 6 failing traces: keys sent 22–40 ms after the stub fulfil, frame not
  committed (4/6) or focus on the stub's last button (2/6); the same 6 cases passed on
  47687006116 → H-a supported, H-b / H-c weakened, H-d open · T-01 Verify → exit 0 · docs only
  (no package touched, so no package checks)
- T-02 ✅ (this commit) · `frontend/e2e/debt034.probe.spec.ts`: 2 viewports × V-1 … V-5, 4
  fresh-context iterations each, page + frame focus / key logs, samples at 0 / 100 / 500 / 2000
  ms, deliberate failure `DEBT-034 probe summary {json}` · T-02 Verify → exit 0 · local runs
  (D-1 (a)): Windows 40/40, Docker `mcr.microsoft.com/playwright:v1.65.1-noble` headless 40/40
  and headed (`xvfb-run`) 40/40 iterations pass: CI failure not reproduced locally (stub loaded
  before Tab in 119/120), results in `debt-034.md` § Probe local runs · probe fix during the
  task: `setContent`'s `document.open()` drops listeners → `installProbeLog(force)` · no AC unit
  test or mutation (diagnostic probe, plan D-2) · format:check, lint, typecheck, test (36 files,
  416 passed), build, check:prerender (77 passed) green · e2e `--grep-invert "DEBT-034 probe"` →
  62 passed · `modals.spec.ts` untouched
- T-03 ✅ (this commit) · CI run 47718391544 on `3b75af3` (PR #17): probe 38/40 iterations pass,
  2 fail, both V-1 (360 #2, 1280 #1): Tab arrived 13–15 ms after the stub document was created
  and 11–14 ms before its `DOMContentLoaded` → frame focused with `activeElement` BODY, Shift+Tab
  delivered to the frame (no page `keydown`) moved to the stub's last button "Settings"; V-2 …
  V-5 8/8 each; screencast confirms · Docker headless / headed 40/40 each (§ Probe local runs) ·
  H-a held, H-b / H-c / H-d rejected · `Classification: test` · T-03 Verify → exit 0 · docs
  only (no package touched)
- T-04 ✅ (this commit) · classification test (A7), cycle 1/3: `modals.spec.ts` helper
  `waitForPlayerReady` (Close focused + stub "Play" attached in the frame) before Tab in the 6
  cases, new assertion "Play" focused after Tab, all existing assertions kept; 6 CI `test.fixme`
  removed; probe deleted · T-04 Verify → exit 0 (grep empty, `retries: 0,` at config line 12,
  probe gone, `CI=` modals 22 passed, `CI=1` modals 22 passed) · mutation: `test.fixme` re-added
  → AC-005-11 grep printed `modals.spec.ts:259`; inverse edit → empty · format:check, lint,
  typecheck, test (36 files, 416 passed), build, check:prerender (77 passed) green · full e2e →
  62 passed · Linux runs pending T-05 (P-2)
- T-05 ✅ (this commit) · CI run 47720460390 on `e77028a`, attempts 1 / 2 / 3 (e2e jobs
  146306689145, 146308297115, 146309995684): each log "Running 62 tests" → "62 passed", no
  failed / skipped / flaky line; `frontend`, `api` success each attempt; `gh api …/attempts/<n>
  --jq .conclusion` → success ×3 · `## Acceptance runs` (3 lines), `## Linux evidence` (A7:
  headed V-1 8/8 in Docker, CI probe run 47718391544, the 6 cases green ×3), `## Status`
  Resolved in `debt-034.md`; roadmap row left to T-15 · T-05 Verify → exit 0 · docs only
- T-06 ✅ (this commit) · red first (routes.test.ts, linkPreview.test.ts: `./linkPreview` did not
  resolve, 2 files failed) → `npm test --prefix frontend -- src/data/routes.test.ts
  src/data/linkPreview.test.ts` → 10 passed; AC-004-01 table assertion now includes `home.preview`
  · mutation: `preview?:` in `ShareableRoute` → `npm run typecheck` fails (TS2578 unused
  `@ts-expect-error` at routes.test.ts:46); reverted by inverse edit → typecheck green · T-06
  Verify → exit 0 · format:check, lint, typecheck, test (37 files, 423 passed), build,
  check:prerender (77 passed) green · no browser check: data only, nothing renders it yet
- T-07 + T-07a ✅ (this commit) · red first (`headCopy.test.ts`: 12 failed, `head` missing) →
  green; `npm test --prefix frontend -- src/i18n/headCopy.test.ts src/NotFoundPage.test.tsx
  src/i18n/dictionaries.test.ts` → 3 files passed · mutation: EN `head.home.title` → "… |
  Full-stack Developer" → 3 AC-005-07 tests red; inverse edit → green · T-07 Verify: tests and
  typecheck pass, the es.ts grep prints line 106; the step `! grep -rn "notFound\.title"` cannot
  pass as written, because the task itself puts `head.notFound.title` in the test, e2e and
  check files (the pattern is a substring of the new key); the intended check `grep -rn
  "notFound\.title" frontend/src frontend/e2e | grep -v "head\.notFound\.title"` → empty
  (deviation reported to the coordinator) · format:check, lint, typecheck, test (38 files, 436
  passed), build, check:prerender (77 passed) green · `e2e/notFound.spec.ts` → 4 passed · no
  visible change (title text identical; Helmet stays until T-08)
- T-08 + T-08a ✅ (this commit) · red first (`entry-server.test.tsx` 4 AC-005-02 tests failed;
  `RouteHead.test.tsx` did not resolve; the AC-005-04 test already held, plan B-2, kept as a
  guard) → `npm test --prefix frontend -- src/entry-server.test.tsx
  src/components/layout/RouteHead.test.tsx src/NotFoundPage.test.tsx` → 15 passed · mutations
  (each reverted by inverse edit, file identical after): M1 drop `helmet.link` from `readHead` →
  AC-005-02 canonical red; M2 `og:*` with `name=` → AC-005-02 "one meta property per og tag" red;
  M3 `og:title` added to `notFound` → both AC-005-04 tests red; M4 title / description from
  `enDictionary` instead of the active language → AC-005-05 red · T-08 Verify → exit 0 ·
  format:check, lint, typecheck, test (39 files, 444 passed), build, check:prerender (77 passed,
  after T-08a; 1 failed before it: AC-004-30 home literals) green · full e2e → 62 passed · built
  `dist/index.html` head: one title, description, canonical, 10 `og:*` (`property`),
  `twitter:card` (`name`); `dist/404.html`: title, description, `noindex`, no preview tag ·
  browser (Playwright script on preview, PID stopped): `/` at 360 and 1280 px, EN and ES,
  `colorScheme` dark and light (head-only change, theme irrelevant): title / description follow
  the language (H-01 / H-02), `og:title` stays EN, one canonical, `scrollWidth` = viewport;
  `/does-not-exist` title NF-01
- T-09 ✅ (this commit) · `EXPECTED_HEAD = enDictionary.head`; new describes AC-005-02 (per
  shareable route: 10 `og:*` by `property` with values, no `meta[name^="og:"]`, canonical and
  `og:url` / `og:image` on `SITE_ORIGIN`, only `twitter:card`, no `noindex`), AC-005-04 (4
  selectors on `404.html`), AC-005-06 (`EXPECTED_HEAD` is `enDictionary.head`; `App.tsx` has no
  `<title` / `name="description"`), AC-005-09 (one charset, one viewport, the source favicon link,
  both files); AC-004-16 describe also labelled AC-005-16 · no red-first run: the tests check
  output T-08 already ships, so each new AC test is proven by a mutation (build +
  check:prerender, each reverted, file identical after): P1 `og:title` on `notFound` → AC-005-04
  `meta[property^="og:"]` red; P2 `twitter:site` on home → AC-005-02 twitter red; P3 Helmet
  `<meta charSet>` → AC-005-09 red (both routes); P4 `EXPECTED_HEAD = { ...enDictionary.head }` →
  AC-005-06 identity red; P5 `<title>` in a JSX comment of `App.tsx` → AC-005-06 source red ·
  T-09 Verify → exit 0 (check:prerender 88 passed, no "Full-stack" / "modern web solutions",
  `AC-005-0[2469]` count 14) · format:check, lint, typecheck, test (39 files, 444 passed), build
  green · full e2e → 62 passed · no browser check: check-file change only, nothing rendered
- T-10 ✅ (this commit) · `ogImageTemplate.ts`: `readThemeColors` (`:root` `--name: R G B;` →
  `rgb(R G B)`, throws on a missing variable), `OG_IMAGE_LINES`, `OG_IMAGE_FONT` "Segoe UI",
  `OG_RENDER_ENV` (Windows 11, Chromium 159.0.8154.6 / Playwright 1.65.1, plan B-5; confirm at
  render in T-11), `OG_SAFE_PADDING` 60, `OG_SAFE_BAND` 15 … 615, `buildOgImageHtml` (text box
  `inset: 60px`, stack / market lines 26 px) · red first (test written first; with the module
  moved aside the file failed to resolve) → `npm test --prefix frontend --
  src/og/ogImageTemplate.test.ts` → 8 passed · mutations (each reverted by inverse edit, file
  identical after): Q1 `#000` as the bar background → CL-18 red; Q2 role line "Full-stack
  Developer" → 2 AC-005-07 tests red; Q3 `OG_SAFE_PADDING` 40 → CL-08 red · T-10 Verify → exit 0
  · format:check, lint, typecheck, build, check:prerender (88 passed) green; test 40 files: one
  full run had 1 failed / 451 passed (the failing name was not captured), then 4 runs in a row
  452 passed: an intermittent flake, not reproduced (the existing AC-004-10 `NotFoundPage` test
  takes ~1.4 s under the full suite with 1 s `waitFor` timeouts; reported to the coordinator) ·
  full e2e → 62 passed · no browser check: nothing on the site renders the template (T-11 does)
- T-11 ✅ (this commit) · **Gate (M): Hernán approved the three renders on 2026-12-07** ("si,
  apruebo la imagen"): `og-1200x630.png` (40 460 B), `og-600x315.png` (22 772 B),
  `og-crop-1200x600.png` (40 224 B, band y 15 … 615) · `npm run og:image --prefix frontend` → 2
  passed; Chromium at render 159.0.8154.6 (Playwright 1.65.1) = `OG_RENDER_ENV`, no change;
  platform fonts: name / stack / market "Segoe UI", role (weight 600) "Segoe UI Semibold" ·
  `frontend/public/og-image.png`: PNG, 1200×630, 40 460 B (≤ 300 000, no JPEG fallback,
  `linkPreview.ts` untouched); `dist/og-image.png` byte-identical · deviation: the plan's font
  assertion ("the font actually used is `OG_IMAGE_FONT`") failed on the role line, whose 600 face
  Chromium names "Segoe UI Semibold" (same family, as plan B-5 saw on the site); the script now
  accepts "Segoe UI" or any "Segoe UI <face>", rejects any other family and writes the faces to
  `font-faces.json` · red first (`imageHeader.test.ts`: module did not resolve) → 5 passed ·
  mutations (each reverted, file identical after): R1 PNG width / height swapped → PNG test red;
  R2 JPEG width / height swapped → 3 JPEG tests red · T-11 Verify → exit 0 (check:prerender 89
  passed incl. AC-005-03; `package-lock.json` unchanged vs `main`) · format:check, lint,
  typecheck, build green; full e2e → 62 passed · `npm test`: load-dependent timeouts in tests
  unrelated to T-11 (run 1: 5 failed at 5.8–6.9 s each; run 2: 1 failed; run 3: 457 passed;
  different tests each time; no leftover project process) → re-check on a quiet machine and on
  Linux CI · note: `vitest.config.ts` coverage lists `renderOgImage.og.ts` at 0 % (file outside
  this task; coverage is not gated)
- T-12 ✅ (this commit) · `frontend/e2e/linkPreview.spec.ts`: 5 tests (a) … (e); pre-rendered
  tags read from `request.get("/")` parsed with `DOMParser`, live tags read after hydration
  (`h1` fiber + `<html lang>`) and two animation frames (Helmet writes the client head in a
  `requestAnimationFrame`, so an earlier read would still see the pre-rendered tags and hide a
  client-side regression) · no red-first run: the e2e checks behaviour T-08 / T-11 already
  ship, so the AC test is proven by the mutation: `og:url` = `window.location.href` on the
  client (`typeof window` guard so the pre-render still builds) → build → (a), (b), (c) and (e)
  red ("og:url equals the pre-rendered EN value", "(e) og:url"), (d) green; inverse edit,
  `RouteHead.tsx` identical after (`git status` clean) · T-12 Verify → exit 0
  (`linkPreview.spec.ts` 5 passed; full e2e `--grep-invert "DEBT-034 probe"` → 67 passed, no
  skipped / flaky: axe, hydration, not-found, contrast, first-paint, modals green, AC-005-17) ·
  format:check, lint, typecheck, test (41 files, 457 passed, no intermittent failure), build,
  check:prerender (89 passed) green · no browser check: test file only, nothing rendered changed
  · no preview left running (Playwright `webServer`; ports 4173 / 5173 free after the run)
- T-13 ✅ (this commit) · `docs/glossary.md`: rows *Shareable route* (`ShareableRoute`, `path
  !== null`, `isShareableRoute`), *Head metadata* (`RouteHead`, `AppDictionary.head`), *Open
  Graph image* (`OG_IMAGE_PATH`, `og:image`, `npm run og:image`), text from spec §6 ·
  `functional.md` FR-020 Priority Should (was Could, OQ-005-09 (a)); its Status stays
  "Approved": plan §1.7 says "+ status", but no FR moves to Implemented before G-Merge (FR-012 /
  FR-023 of spec 004 are still "Approved"), so the status update is left to the close-out ·
  `brief.md` PO-10 moved under **Should**, Could now "None today" · `ui-brief.md` §8 OG image
  line → 1200×630, dark/cyan, `npm run og:image` (spec 005), `/og-image.png` ·
  `overview.md` pre-render section: route-table union, `head` = title + meta + link (canonical),
  new paragraphs *Head metadata* (`RouteHead`, EN preview tags on `SITE_ORIGIN`, `helmet.link`,
  `data-rh` takeover) and *Open Graph image* (manual script, approval renders,
  `OG_RENDER_ENV`), not-found paragraph now names `RouteHead` · T-13 Verify → exit 0 · added
  prose lines ≤ 100 chars (glossary rows follow the existing one-line table style) · docs only
  (no package touched, so no package checks)
- T-14 ✅ (this commit) · quiet machine per the coordinator (Hernán closed his browser,
  2026-12-07) · context before the runs: i5-12450H (8 cores / 12 threads), CPU load 1–9 % (3
  samples, `Win32_Processor.LoadPercentage`); running: VS Code (20 processes) and its silent
  updater (`CodeSetup … /verysilent /update`, idle), 10 background `msedge` processes with no
  window (CPU ≤ 4 s total), the 2 Playwright MCP servers (idle); no build, suite or other agent;
  ports 4173 / 5173 / 4000 free · method = plan §0 B-4 (spec 004 `baseline.md` §1): `npm run
  build --prefix frontend` on `a66f48b` (local `frontend/.env` present), `npm run preview
  --prefix frontend -- --port 4173 --strictPort`, `npx -y lighthouse@12.8.2
  http://localhost:4173 --form-factor=mobile --only-categories=performance --output=json
  --output-path=runN.json --quiet --chrome-flags="--headless=new"`, Chrome 158, 5 runs in a row
  into `<scratchpad>/lh-after/` · LCP runs 2056 / 2042 / 2115 / 2517 / 2044 ms → **median 2056
  ms** (≤ 2500; baseline B-4 2116 ms on `682238c`: −60 ms, inside the run noise; one 2517 ms
  outlier, as B-4 had 3118 ms) · CLS 0.000 × 5 · LCP element
  `section#home > div.w-full > div > h1.font-display` 5 / 5 · median ≤ 2500, so the CL-05 (a)
  A/B against `main` was not needed · T-14 Verify → exit 0 (sorted LCPs, median 2056.3) ·
  preview stopped by PID (node 14744); port 4173 free afterwards · no code change, so no package
  checks
- T-15 ✅ (this commit) · `docs/roadmap.md`: row 005 Status "In progress: T-01 … T-15 done …
  (2026-12-07); Validated (date set by `/sdd-validate`); Implemented after G-Merge" (the task's
  "Validated (date)" cannot carry a date before validation, so the date is left to
  `/sdd-validate`), feature text adds the DEBT-034 objective; DEBT-034 → Closed with the root
  cause (test timing, H-a), the fix `e77028a` (T-04) and the 3 green Linux runs (47720460390);
  DEBT-031 / DEBT-033 proposals → "a later dedicated spec (spec 005 OQ-005-06 (a))", DEBT-031
  also records the T-14 re-measurement (median 2056 ms, `1be74cc`); Future ideas add
  `robots.txt`, `sitemap.xml`, JSON-LD `Person` (spec 006 candidates) · `docs/traceability.md`:
  FR-020 row → AC-005-01 … AC-005-09 with test files, AC-005-08 manual (T-17); NFR-003 adds
  AC-005-10 … AC-005-14 next to AC-004-18, and AC-005-17; NFR-001 adds AC-005-15; NFR-002 adds
  AC-005-16; FR-012 row notes "AC-004-30 home copy superseded by AC-005-02" · T-15 Verify → exit
  0 · docs only (no package touched, so no package checks)
- T-16 local part ✅ (this commit; the box stays open until P-3) · on `ed95d32`: format:check,
  lint, typecheck green; `npm test` 41 files, 457 passed (61.6 s, no intermittent failure, one
  run); build green; check:prerender 89 passed (incl. AC-005-16 bundle budget); full e2e `npm
  run e2e --prefix frontend` (no grep filter) → 67 passed, 0 failed / skipped / flaky (6.1 min);
  AC-005-11 grep `grep -rnE "\.(fixme|skip)\(|process\.env\.CI" frontend/e2e` → no match,
  `retries: 0,` at `playwright.config.ts:12`; `git diff --stat main -- frontend/package-lock.json
  api` → empty (no dependency, no `api/` change: no api checks or droplet deploy needed;
  `frontend/package.json` differs only by the `og:image` script) · T-16 Verify (local) → exit 0
  · browser check (Playwright 1.65.1 script on a manual preview, PID 11216 stopped, port 4173
  free): `/` and `/does-not-exist` × 360 / 1280 px × EN / ES × dark / light (16 loads): no page
  error, no horizontal scroll, `theme-light` as stored, title per language (H-01 EN / ES,
  NF-01 EN / ES), `/` one canonical + 10 `og:*`, `/does-not-exist` `noindex` and no preview tag;
  screenshots checked (360 ES light, 1280 EN dark) · pending: **P-3** push by the coordinator
  and CI `frontend`, `api`, `e2e` green on the PR (Linux)
- T-16 ✅ (this commit, closes the box) · **P-3** done by the coordinator: `743f493` pushed to
  PR #17; Linux CI run 47744040622 green: `e2e` job 146381632562 → 67 passed; `frontend` job
  146381632981 → 457 unit tests passed, check:prerender 89 passed; `api` passed (AC-005-17,
  AC-005-19)
- T-16a ✅ (this commit) · QS-01 `imageHeader.test.ts` +5 cases (JPEG cut at 28 bytes, FF fill
  byte, PNG first chunk not IHDR, non-FF byte at a marker, no frame header); QS-04
  `ogImageTemplate.test.ts` +1 case (`<b>&</b>` → `&lt;b&gt;&amp;&lt;/b&gt;`); QS-03
  `prerenderOutput.check.ts`: tautological `EXPECTED_HEAD` test replaced by the source check
  on `src/NotFoundPage.tsx` (no `<title`, no `name="description"`), looped with `src/App.tsx`
  · mutations, each reverted by the inverse edit and byte-compared to HEAD with `cmp`:
  M1 `imageHeader.ts` `offset + 9` → `offset + 8` → killed (28-byte case); M4 fill-byte skip
  removed → killed (fill case); M5 IHDR check removed → killed (IHDR case); M6 non-0xFF guard
  removed → killed (non-FF case); M15 `escapeHtml` removed (`ogImageTemplate.ts:92` and
  `:127`; the brief's :187-189 / :222 do not exist in the 139-line file) → killed (escape
  case); QS-03 `{/* <title>mutation</title> */}` in `NotFoundPage.tsx` + rebuild →
  check:prerender 1 failed / 88 passed, exit 1 → killed · checks: format:check, lint,
  typecheck, build exit 0; check:prerender 89 passed; `npm test` 463 tests (457 + 6): 462
  passed, 1 timed out at 5000 ms (`AboutSection.test.tsx` AC-003-08, twice) under load (user
  Chrome open, CPU 30 % idle); the same suite on HEAD with the changes stashed also timed out
  1 test (`NotFoundPage.test.tsx` AC-004-10), so the timeout comes from load, not from this
  change (QS-02 territory, deferred); the timed-out and changed files pass alone (4 files, 23
  passed)
- T-17 ✅ (close-out commit) · PR #17 merged as `24062223`
  (G-Merge, Hernán 2026-12-07 UTC) · AC-005-08 ✅ 2026-12-07 on production, agent part:
  `curl -H "Accept: text/html" /` → title H-01, description H-02, 10 `og:*` (`property`),
  `twitter:card` `summary_large_image` (`name`), canonical
  `https://portfolio-hernan-cardona.vercel.app/`; `/og-image.png` → `200 image/png`,
  Content-Length 40460; `/does-not-exist` → 404; opengraph.xyz (Playwright MCP, real browser)
  11 passed / 2 warnings, none about a missing FR-020 tag ("Image is missing conversion text":
  marketing hint, image approved as is; "og:description 157 characters, ~125 shown": within the
  160 limit); X falls back to `og:*` (ASM-005-14 confirmed); screenshot
  `.playwright-mcp/opengraph-xyz-prod.png` (gitignored, not committed) · LinkedIn Post
  Inspector (Hernán, retry after LinkedIn was down earlier the same day) after a fresh scrape:
  approved image, title H-01, domain shown; Fetched and Canonical URL both
  `https://portfolio-hernan-cardona.vercel.app/`; 1 redirect hop, 206 Success; image via
  `media.licdn.com`; description H-02 EN; Type "Article" (LinkedIn's label; we emit `og:type`
  `website`); "No author / publication date found" expected, not FR-020 · AC-005-14 ✅ by owner decision
  **(b)** (Hernán 2026-12-07; deviates from the spec's "Hernán's manual pass"): (1) the e2e
  reviewer's real-YouTube keyboard pass at validation (Windows, real network player, 360 and
  1280 px, closing with Esc, Close and backdrop: 6 / 6; Enter focuses Close, Tab enters the
  iframe, Shift+Tab returns to Close, focus back on the trigger); (2) Hernán's manual Enter open
  / Enter on Close at 360 and 1280 px · details in
  `validation.md` § Post-merge production checks (T-17)

## Change log
| Date | Change | Approved by |
|---|---|---|
| 2026-12-06 | Initial task list from plan v0.1 (T-01 … T-17, push points P-1 … P-3) | — |
| 2026-12-06 | G-Plan approved: D-1 … D-6 (a); Docker Desktop running (D-1 from T-02) | Hernán (G-Plan 2026-12-06, "apruebo todo") |
| 2026-12-07 | T-07a: `frontend/src/i18n/dictionaries.test.ts` added outside the plan (AC-004-07 pins `head.notFound.title`) | Hernán (2026-12-07, "si, apruebo T-07a") |
| 2026-12-07 | T-08a: home entry of `EXPECTED_HEAD` in `prerenderOutput.check.ts` moved into the T-08 commit | Hernán (2026-12-07, "si, apruebo T-08a") |
| 2026-12-07 | T-11 gate: three Open Graph image renders approved | Hernán (2026-12-07, "si, apruebo la imagen") |
| 2026-12-07 | T-16a: validation cycle 1, QS-01 / QS-03 / QS-04 test fixes; QS-02 deferred | Hernán (2026-12-07, option (a)) |
| 2026-12-07 | T-17: AC-005-14 accepted on two-part evidence (e2e reviewer's real-YouTube pass 6 / 6 + Hernán's Enter open / close check), deviating from the spec's "Hernán's manual pass" | Hernán (2026-12-07, option (b)) |
