# Tasks — Spec 006
> [P] = parallelizable (does not share files with other pending [P] tasks).

Source: `specs/006-case-studies/plan.md` v0.1 (approved at G-Plan 2026-12-07, Hernán) · Spec: `spec.md` v1.0
(Approved, G-Spec 2026-12-07, Hernán) · Baselines: plan §0 (B-1 … B-9) · Written: 2026-12-07.

**Owner approvals copied here (AC-006-17):** Hernán approved the EN text of
`content-draft.md` (OQ-006-01, 2026-12-07) and then the ES text ("la traducción al español está
bien, apruebo", 2026-12-07), including the CL-12 fixes; the v0.4 clarification fixes were approved
with "recomendadas" (2026-12-07). Spec v1.0 approved at G-Spec ("sí, apruebo todo con las
recomendadas", 2026-12-07).

**Conventions for every task**
- One task = one commit: `<type>(<scope>): <description> [T-NN]`, ending with the attribution
  line from the session. Branch `feat/006-case-studies`; never amend; never push (pushes are the
  coordinator's, at the marked points, from the main checkout after `gh auth status`).
- All `Verify` commands run from the repository root in Git Bash.
- Every code task also passes, with `--prefix frontend`: `npm run format:check`, `npm run lint`,
  `npm run typecheck`, `npm test`, `npm run build`, `npm run check:prerender` (AC-006-16). They
  are implied and not repeated in each `Verify`. The full e2e suite (`npm run e2e --prefix
  frontend` after `npm run build`) is implied from T-04 on.
- Write the failing test first (GENESIS §C.2), then the change; the commit holds both. Each task
  names its mutation spot-check; record mutation and result in Evidence; revert by the inverse
  edit, or `git checkout -- <file>` only on a file that was clean before (`testing-conventions`
  rule 11).
- Tests follow `testing-conventions` (AC id in `describe` / `it`; expected copy from the
  dictionaries or `src/data/`). Strings follow `i18n-dictionaries`; UI follows `ui-tokens-motion`.
- Browser evidence and e2e run on `npm run build --prefix frontend && npm run preview --prefix
  frontend` (or Playwright's `webServer`), never `npm run dev` (it shows home on
  `/case-studies/*`, CL-20). UI tasks: EN / ES, dark / light, 360 / 1280 px. Stop a manual
  preview by PID. Measurements: quiet machine (no other agent, build or suite running), fresh
  browser context, fixed viewport, scroll path and waits, or a range over ≥ 3 runs.
- Import guard (plan §1.1): only `CaseStudyContent.tsx`, `prerenderContent.ts` and test / check
  files may import `@/data/caseStudies`. T-04 and T-06 check it with
  `test -z "$(grep -rln 'from "@/data/caseStudies' frontend/src | grep -vE
  '(CaseStudyContent\.tsx|prerenderContent\.ts|\.test\.tsx?|\.check\.ts)$')"`.
- `<scratchpad>` in a `Verify` is the session scratchpad path of the agent running it.
- [P] is logical only (every task appends its evidence to this file). Commit-producing agents run
  **one at a time** in this checkout.
- **Files:** each task lists every file it may touch (plan §2). Any other file → stop and ask
  Hernán first; record the dated approval here as a lettered task (coordinator Procedure 5).
- **Verify dry-run (sdd-tasks step 2): partial, planner 2026-12-07.** Done on `18759e9`: the B-1
  gzip command (prints `assets/index-C0j4-0vG.js 99845`, exit 0); the import guard (exit 0 today; with a
  planted `CaseStudyPage.tsx` importing the data → exit 1; with only `prerenderContent.ts` → exit
  0); `! grep -rn dangerouslySetInnerHTML frontend/src` and `! grep -rnE 'language === "(es|en)" \?'
  frontend/src` (no match today); the doc parts of T-11 / T-13 / T-17 fail today for the intended
  reason (rows and terms missing; "pipeline does not change" still at `overview.md:75`), the
  `sed` NFR-range check finds `AC-004-16` in the NFR-002 block (planted positive), and the T-16
  canonical grep matches production `/` (positive; the case study URLs are 404 today). Not done (read-only planner shell): the `npm test` / `build` /
  `e2e` parts. **Each implementer dry-runs its task's `Verify` before starting**, confirms it
  fails for the intended reason (missing file, missing test, red assertion) and records
  "Verify dry-run: <result>" in its Evidence line.
- **G-Plan approved by Hernán, 2026-12-07** ("sí, apruebo todo con las recomendadas, abre tú el
  PR"): D-1 (a), D-2 (a), D-3 (a), D-4 (a), D-5 (a), D-6 (a). At P-1 the coordinator opens the
  draft PR itself (`gh pr create --draft`), then checks `isDraft`.

## Phase A — Baseline and data

- [x] **T-01** — Re-measure B-1 on a fresh build (plan §0): `npm run build --prefix frontend`,
  `npm run check:prerender --prefix frontend`, then the gzip command below; record in Evidence
  the asset names, the initial JS in bytes, the headroom to 106 280 B, `ls frontend/dist/assets/*.js`
  with gzip sizes, whether a local `frontend/.env` was present, and the Vite version (`node -p
  "require('./frontend/node_modules/vite/package.json').version"` → 5.4.21, the B-5 source). Write
  the number as `initial JS <n> B` (e.g. `initial JS 99 845 B`). No code change; commit `docs(spec): record spec 006 baselines [T-01]` · AC: AC-006-12 (baseline) ·
  Files: `specs/006-case-studies/tasks.md` · Verify: `npm run build --prefix frontend && npm run
  check:prerender --prefix frontend && node -e "const f=require('fs'),z=require('zlib');const
  d='frontend/dist/';const h=f.readFileSync(d+'index.html','utf8');const s=[...h.matchAll(/<(?:script
  type=\"module\"[^>]*src|link rel=\"modulepreload\"[^>]*href)=\"\/(assets\/[^\"]+\.js)\"/g)].map(m=>m[1]);const
  t=s.reduce((a,p)=>a+z.gzipSync(f.readFileSync(d+p)).length,0);console.log(s.join(','),t);process.exit(t<106280?0:1)"
  && grep -qE "^- T-01 ✅ .*initial JS [0-9 ]+ B" specs/006-case-studies/tasks.md` · Depends on: —
- [x] **T-02** [P] — Case study types and data (plan §1.6, §4): `types/caseStudy.ts`
  (`CaseStudySlug`, `LocalizedText`, `LocalizedParagraphs`, `CaseStudyItem`, `CaseStudySource`,
  `CaseStudy`); `data/caseStudies.ts` with both records copied from `content-draft.md` v0.4 §1–§3
  (source tags and backticks removed, one array item per paragraph, decision / mistake headings as
  `title`, sources per plan §1.6 with D-4 labels) and `findCaseStudy(slug)` (throws on an unknown
  slug). Test first `data/caseStudies.test.ts`: AC-006-01 (slugs `flyworkflow`, `slicing-edge`,
  unique; `projectId` values `flyworkflow-incidents`, `the-slicing-edge`; every `{ en; es }` field
  non-empty; every paragraph array ≥ 1 item, each non-empty; 3–5 decisions, 2–4 mistakes;
  `summary` ≤ 160 by `normalize("NFC").length` per language; every `sources[].url` starts with
  `https://`; no string contains a backtick, `**` or a source tag `/\[(FW|SE)-|\[H\]|\[CV\]|\[GAP\]/`)
  and a typed fixture missing `es` under `// @ts-expect-error` (NFR-006). AC-006-17: run a
  scratchpad Node script (not committed) that extracts each paragraph and heading of draft §1–§3
  (tags and backticks stripped, whitespace collapsed) and compares it with the records; record
  "AC-006-17 comparison: <n> strings, 0 differences" and the script's SHA-256 in Evidence ·
  Mutation: delete one FlyWorkFlow decision until 2 remain → AC-006-01 red; inverse edit · AC:
  AC-006-01, AC-006-17 · Files: `frontend/src/types/caseStudy.ts`,
  `frontend/src/data/caseStudies.ts`, `frontend/src/data/caseStudies.test.ts`,
  `specs/006-case-studies/tasks.md` · Verify: `npm test --prefix frontend --
  src/data/caseStudies.test.ts && npm run typecheck --prefix frontend && grep -n
  "@ts-expect-error" frontend/src/data/caseStudies.test.ts && grep -q "AC-006-17 comparison: [0-9]*
  strings, 0 differences" specs/006-case-studies/tasks.md` · Depends on: —
- [x] **T-02a** — US spelling in FlyWorkFlow mistake 3 ("colour" → "color", "coloured" → "colored") in content-draft.md and data/caseStudies.ts. Approved by Hernán 2026-12-07 ("sí, cámbialo a color"); outside the original task list, recorded per coordinator Procedure 5.
- [x] **T-03** [P] — Case study UI copy (spec §7 CS-01 … CS-09): `types/i18n.ts` gains
  `caseStudy: { readCaseStudy; eyebrow; problem; role; decisions; mistakes; result; sources;
  backToProjects }`; `en.ts` / `es.ts` fill it verbatim from spec §7. Test first
  `i18n/caseStudyCopy.test.ts`: the nine EN and nine ES values equal spec §7 exactly (this test is
  the one place the copy literals live) · Mutation: EN `readCaseStudy` → "Read the case study" →
  red; inverse edit · AC: AC-006-03 (copy), AC-006-05 (copy) · Files:
  `frontend/src/types/i18n.ts`, `frontend/src/i18n/en.ts`, `frontend/src/i18n/es.ts`,
  `frontend/src/i18n/caseStudyCopy.test.ts`, `specs/006-case-studies/tasks.md` · Verify: `npm test
  --prefix frontend -- src/i18n/caseStudyCopy.test.ts && npm run typecheck --prefix frontend &&
  grep -nF 'readCaseStudy: "Read case study"' frontend/src/i18n/en.ts && grep -nF 'readCaseStudy:
  "Leer caso de estudio"' frontend/src/i18n/es.ts` · Depends on: —

## Phase B — Card action, content and routes

- [x] **T-04** — Card action (plan §1.3): `types/project.ts` `caseStudySlug?: CaseStudySlug`;
  `projects.ts` sets `flyworkflow` / `slicing-edge`; `routes.ts` exports `toCaseStudyPath(slug)`
  (no new route id yet); `tsconfig.e2e.json` adds `src/types/caseStudy.ts` (routes import,
  TS6307); `components/ui/CaseStudyLink.tsx` (plain `<a>`, `href` `toCaseStudyPath(slug)`, neutral
  card-link classes + `whileHover` lift, CS-01 + `<span className="sr-only">, {projectTitle}</span>`,
  no `aria-label`, no `target`); `ProjectCardActions.tsx` renders it last when the slug is set.
  Tests first: `projects.test.ts` AC-006-02 (FlyWorkFlow and Slicing Edge slugs resolve through
  `findCaseStudy` to a record whose `projectId` is that project; the two Sushi Burrito projects
  have no slug; every case study is referenced by exactly one project); `CaseStudyLink.test.tsx`
  AC-006-03 (EN: role link, visible text `enDictionary.caseStudy.readCaseStudy`, `href`
  `/case-studies/flyworkflow`, no `aria-label`, accessible name starts with CS-01 and contains the
  project title; ES: starts with the ES CS-01); `ProjectCard.test.tsx` AC-006-03 (FlyWorkFlow card
  shows the link, a Sushi Burrito card has no link named CS-01); `routes.test.ts`
  (`toCaseStudyPath("slicing-edge")` = `/case-studies/slicing-edge`) · Mutation: add
  `aria-label` to the link → AC-006-03 red; render the link without the slug check → card test red;
  inverse edits · AC: AC-006-02, AC-006-03 · Files: `frontend/src/types/project.ts`,
  `frontend/src/data/projects.ts`, `frontend/src/data/projects.test.ts`,
  `frontend/src/data/routes.ts`, `frontend/src/data/routes.test.ts`, `frontend/tsconfig.e2e.json`,
  `frontend/src/components/ui/CaseStudyLink.tsx`, `frontend/src/components/ui/CaseStudyLink.test.tsx`,
  `frontend/src/components/ui/ProjectCardActions.tsx`, `frontend/src/components/ui/ProjectCard.test.tsx`,
  `specs/006-case-studies/tasks.md` · Verify: `npm test --prefix frontend --
  src/data/projects.test.ts src/data/routes.test.ts src/components/ui/CaseStudyLink.test.tsx
  src/components/ui/ProjectCard.test.tsx && npm run typecheck --prefix frontend && test -z "$(grep
  -rln 'from "@/data/caseStudies' frontend/src | grep -vE
  '(CaseStudyContent\.tsx|prerenderContent\.ts|\.test\.tsx?|\.check\.ts)$')" && ! grep -n
  "aria-label" frontend/src/components/ui/CaseStudyLink.tsx` · Depends on: T-02, T-03
- [x] **T-05** — Case study content components (plan §5), not routed yet:
  `components/sections/CaseStudyContent.tsx` (`CaseStudyContent({ slug })`: `findCaseStudy`, the
  project from `projects`, `useLanguage`; `<main>` with header, five sections in FR-013 order,
  sources, back link `href="/#portfolio"` CS-08) and `components/ui/CaseStudyHeader.tsx`,
  `CaseStudySection.tsx`, `CaseStudyItemList.tsx`, `CaseStudySources.tsx`. No `motion` import, no
  `initial` / `whileInView`, no `dangerouslySetInnerHTML`, tokens only. Tests first
  `CaseStudyContent.test.tsx` (real `LanguageProvider`): AC-006-05 (EN: the h2 texts in order are
  CS-02 … CS-06 then CS-07; decisions and mistakes are `<ol>` items each with an `<h3>` equal to the
  record titles; then the CS-08 link with `href="/#portfolio"`; ES after switching: the ES labels
  and `title.es`); AC-006-10 (every link with an `https://` `href` has `target="_blank"` and
  `rel="noopener noreferrer"`; the FlyWorkFlow page text contains no `demoCredentials` username or
  password of the project and no CS credentials label). Browser check deferred to T-06 (not routed
  yet) · Mutation: render Role before Problem → AC-006-05 red; drop `rel` on the sources → AC-006-10
  red; inverse edits · AC: AC-006-05, AC-006-10 · Files:
  `frontend/src/components/sections/CaseStudyContent.tsx`,
  `frontend/src/components/sections/CaseStudyContent.test.tsx`,
  `frontend/src/components/ui/CaseStudyHeader.tsx`, `frontend/src/components/ui/CaseStudySection.tsx`,
  `frontend/src/components/ui/CaseStudyItemList.tsx`, `frontend/src/components/ui/CaseStudySources.tsx`,
  `specs/006-case-studies/tasks.md` · Verify: `npm test --prefix frontend --
  src/components/sections/CaseStudyContent.test.tsx && cd frontend/src/components && ! grep -nE
  'from "motion|whileInView|initial=|dangerouslySetInnerHTML|\[#|rgb\(' sections/CaseStudyContent.tsx
  ui/CaseStudyHeader.tsx ui/CaseStudySection.tsx ui/CaseStudyItemList.tsx ui/CaseStudySources.tsx`
  · Depends on: T-04
- [x] **T-06** — Routes and pipeline (plan §1.1, §1.2; one commit because `AppRouteId` keys
  `ROUTE_COMPONENTS` and `head`, so ids, components and head copy must land together):
  `routes.ts` ids `caseStudyFlyworkflow` / `caseStudySlicingEdge`, two `ShareableRoute` entries
  (`outputFile` `case-studies/<slug>/index.html`, home `preview`), `CASE_STUDY_ROUTE_IDS`,
  `findCaseStudySlug`, comment corrected; `en.ts` / `es.ts` `head` entries H-CS-01 … H-CS-04
  (descriptions = the summaries, D-1 (a)); `CaseStudyPage.tsx` (RouteHead, `MotionConfig
  reducedMotion="user"`, minimal Navbar, Suspense with the K-09 fallback around the `lazy()`
  content, Footer); `routeComponents.tsx` wrappers; `prerender.ts` `mkdir(dirname(target), {
  recursive: true })`; `prerenderContent.ts` case-study branch. Tests first: `routes.test.ts`
  (AC-004-01 exact table with four entries; each case study route: path `/case-studies/<slug>`,
  `outputFile`, `preview` equal to home's, `findCaseStudySlug` round trip); `headCopy.test.ts`
  (H-CS-01 … 04 titles exact EN / ES; `head.<id>.description === findCaseStudy(slug).summary[lang]`);
  `prerenderContent.test.ts` (case-study primary text includes title, summary, a decision title and
  the last source label; home text not in it); `entry-server.test.tsx` (`renderRoute` of each case
  study: H1 = EN title, no K-09 fallback, head has the canonical
  `https://portfolio-hernan-cardona.vercel.app/case-studies/<slug>`); `CaseStudyPage.test.tsx`
  (AC-006-05: after the lazy content resolves, exactly one `h1`; AC-006-07 U: server HTML from
  `renderRoute` in a container, `portfolio-language=es` stored, `hydrateRoot` with an
  `onRecoverableError` spy and a `console.error` spy, wait for the ES H1 → both spies uncalled;
  `react-dom/server` resolves to its Node build under Vitest, as in `entry-server.test.tsx`).
  Browser check on the preview with the trailing-slash URL (the extensionless one needs T-08):
  `/case-studies/flyworkflow/` EN / ES, dark / light, 360 / 1280 · Mutation: remove `mkdir` →
  `npm run build` fails with ENOENT; remove the case-study branch → `check:prerender` AC-004-05
  red; H1 from `typeof window === "undefined" ? title.en : title.es` → AC-006-07 U red; inverse
  edits · AC: AC-006-05, AC-006-06, AC-006-07 · Files: `frontend/src/data/routes.ts`,
  `frontend/src/data/routes.test.ts`, `frontend/src/i18n/en.ts`, `frontend/src/i18n/es.ts`,
  `frontend/src/i18n/headCopy.test.ts`, `frontend/src/CaseStudyPage.tsx`,
  `frontend/src/CaseStudyPage.test.tsx`, `frontend/src/routeComponents.tsx`,
  `frontend/src/prerender.ts`, `frontend/src/utils/prerenderContent.ts`,
  `frontend/src/utils/prerenderContent.test.ts`, `frontend/src/entry-server.test.tsx`,
  `specs/006-case-studies/tasks.md` · Verify: `npm test --prefix frontend --
  src/data/routes.test.ts src/i18n/headCopy.test.ts src/CaseStudyPage.test.tsx
  src/entry-server.test.tsx src/utils/prerenderContent.test.ts && npm run build --prefix frontend
  && npm run check:prerender --prefix frontend && grep -c 'data-route="caseStudyFlyworkflow"'
  frontend/dist/case-studies/flyworkflow/index.html && grep -c 'data-route="caseStudySlicingEdge"'
  frontend/dist/case-studies/slicing-edge/index.html && grep -n "mkdir" frontend/src/prerender.ts
  && test -z "$(grep -rnE '^import .*CaseStudyContent' frontend/src --include=*.tsx | grep -v
  '\.test\.tsx')" && test -z "$(grep -rln 'from "@/data/caseStudies' frontend/src | grep -vE
  '(CaseStudyContent\.tsx|prerenderContent\.ts|\.test\.tsx?|\.check\.ts)$')"` · Depends on: T-05
- [x] **T-06a** — Scope AC-003-03 (dictionaries.test.ts, outside the plan's file list) to exempt the H-CS-03 / H-CS-04 case study head descriptions, which mirror the approved summaries ("full stack" in lowercase, CL-26). Approved by Hernán 2026-12-07 ("adelante con a"), coordinator Procedure 5.
- [x] **T-06b** — Stabilize CaseStudyPage.test.tsx under full-suite load (lazy chunk timing; failed 3 of 4 full runs in T-07). Test-only change in a T-06 file. Approved by Hernán 2026-12-08 ("sí, adelante con a").
- [x] **T-07** — Content check (plan §1.1, §6): `prerenderOutput.check.ts` new describe AC-006-06
  (per case study file: `<html lang="en">`; `og:image` = `toAbsoluteUrl(OG_IMAGE_PATH)`; no element
  in `#root main`, nor `main`'s ancestors, with an inline `opacity: 0`) and AC-006-12 (exactly one
  `CaseStudyContent-*.js`, not contained in `dist/index.html`; per record, the ASCII probe of
  `problem.en[0]` — first match of `/[A-Za-z0-9 ,.]{20,}/` — is in none of the initial scripts of
  `index.html` and in exactly one other `dist/assets/*.js`); the budget describe is renamed
  "AC-004-16 / AC-005-16 / AC-006-12 …" (assertions unchanged). Record the initial JS bytes vs
  spec 005 (99 845 B) in Evidence · Mutation: static `import { CaseStudyContent }` in
  `CaseStudyPage.tsx` instead of `lazy()` → AC-006-12 red; `style={{ opacity: 0 }}` on a
  `CaseStudySection` → AC-006-06 red; inverse edits · AC: AC-006-06, AC-006-12 · Files:
  `frontend/src/utils/prerenderOutput.check.ts`, `specs/006-case-studies/tasks.md` · Verify: `npm
  run build --prefix frontend && npm run check:prerender --prefix frontend && grep -c "AC-006-06"
  frontend/src/utils/prerenderOutput.check.ts && grep -c "AC-006-12"
  frontend/src/utils/prerenderOutput.check.ts` · Depends on: T-06

## Phase C — e2e (Linux CI before validation)

- [x] **T-08** — Navigation e2e + preview fix (plan §1.4). Test first `e2e/caseStudies.spec.ts`
  (expected copy from `src/data/caseStudies.ts`, `src/data/projects.ts` and the dictionaries;
  `tsconfig.e2e.json` adds `src/data/caseStudies.ts`, `src/data/projects.ts`,
  `src/types/project.ts`): AC-006-04 (360×640 and 1280×720, each case study: card link found by
  role link name starting with CS-01 inside `#portfolio`, brought into view with `settleInView`;
  click → `/case-studies/<slug>` and H1 = EN title; again with focus + Enter); AC-006-09 (from a
  hydrated case study page: CS-08 → `pathname` `/`, `hash` `#portfolio`, after home's `h1`
  hydrates `expect.poll` of `#portfolio` `getBoundingClientRect().top` in `[-1, innerHeight)`;
  brand link → `pathname` `/`); AC-006-11 (`/case-studies/unknown` → 404, NF-02 heading);
  AC-006-20 (`/case-studies/flyworkflow/` and `/case-studies/flyworkflow/index.html` → status 200,
  same H1; `/case-studies`, `/case-studies/`, `/case-studies/FlyWorkFlow` → 404 and the NF-02
  heading); AC-006-08 (both case studies at 360×640 in EN and ES: no horizontal scroll; home at
  360×640 in ES after scrolling `#portfolio` into view: no horizontal scroll); AC-006-12 (loading
  `/` and scrolling to the footer requests no `**/assets/CaseStudyContent-*.js`). Run it red first
  on the T-07 build: AC-006-04 and the extensionless part fail (home is served, B-5), and on
  Windows `/case-studies/FlyWorkFlow` answers 200; record the failures. Then `vite.config.ts`
  `notFoundPreviewPlugin`: case-exact `hasDistFile` (segment check with `readdirSync`) and the
  rewrite of an extensionless HTML request to `<path>/index.html` when that file exists (query
  kept), helpers ≤ 40 lines with JSDoc · Mutation: remove the rewrite → AC-006-04 red; CS-08
  `href="/"` → AC-006-09 red; inverse edits · AC: AC-006-04, AC-006-08, AC-006-09, AC-006-11,
  AC-006-12, AC-006-20 · Files: `frontend/e2e/caseStudies.spec.ts`, `frontend/vite.config.ts`,
  `frontend/tsconfig.e2e.json`, `specs/006-case-studies/tasks.md` · Verify: `npm run build --prefix
  frontend && npm run e2e --prefix frontend -- e2e/caseStudies.spec.ts && npm run e2e --prefix
  frontend && grep -n "readdirSync" frontend/vite.config.ts` · Depends on: T-07
- [x] **T-09** — Hydration and reduced-motion e2e. Move `holdModules` and `waitForHydration` from
  `e2e/hydration.spec.ts` to `e2e/support/hydration.ts` (same code, JSDoc kept; `hydration.spec.ts`
  imports them, no assertion changed). Test `e2e/caseStudyHydration.spec.ts`: AC-006-07 (360×640
  and 1280×720, each case study, `portfolio-language=es` seeded: hold the entry and
  `**/assets/CaseStudyContent-*.js`, tag the pre-rendered `h1`, release the entry, wait for the
  shell, wait 500 ms, release the chunk; then H1 = `title.es`, the six h2 = ES CS-02 … CS-07, the
  first problem paragraph ES, CS-08 ES, `document.title` = H-CS ES; the tagged `h1` node
  survives; "Loading…" (EN / ES K-09) never visible (first-paint probe); `consoleGuard` empty;
  set `window.__noReload = true`, click the EN language button → EN H1 and title, marker still
  set); AC-006-13 (`reducedMotion: "reduce"`, 1280×720, each case study, hydrated: scroll from 0
  to `scrollHeight` in steps of `innerHeight / 2` with 300 ms waits; at each step no element
  intersecting the viewport has a computed `opacity` of 0 or a transform whose `translateY` is not
  0) · Mutation: H1 from `typeof window === "undefined" ? title.en : title.es` → AC-006-07 red
  (#418 in the guard); inline `transform: translateY(8px)` on one `h2` → AC-006-13 red; inverse
  edits · AC: AC-006-07, AC-006-13 · Files: `frontend/e2e/caseStudyHydration.spec.ts`,
  `frontend/e2e/support/hydration.ts`, `frontend/e2e/hydration.spec.ts`,
  `specs/006-case-studies/tasks.md` · Verify: `npm run build --prefix frontend && npm run e2e
  --prefix frontend -- e2e/caseStudyHydration.spec.ts e2e/hydration.spec.ts && grep -n
  'from "./support/hydration"' frontend/e2e/hydration.spec.ts` · Depends on: T-08
- [x] **T-10** — Accessibility and wide-font e2e (AC-006-08): `e2e/axe.spec.ts` `ROUTES` gains
  `{ name: "case-study-flyworkflow", path: "/case-studies/flyworkflow", sectionIds: [] }` and the
  Slicing Edge one (no entry animation: one whole-document run, like the 404 page); 2 routes × 2
  viewports × 2 themes × 2 languages; `e2e/hydration.spec.ts` `WIDE_FONT_ROUTES` adds both
  routes · Mutation (temporary, reverted before the commit; both files clean before, so `git
  checkout -- <file>` is allowed): `text-surface-muted` on the summary paragraph of
  `CaseStudyHeader.tsx` → axe `color-contrast` red; `whitespace-nowrap` on the list of
  `CaseStudySources.tsx` → wide-font overflow red · AC: AC-006-08 · Files:
  `frontend/e2e/axe.spec.ts`, `frontend/e2e/hydration.spec.ts`, `specs/006-case-studies/tasks.md` · Verify: `npm run build --prefix frontend && npm
  run e2e --prefix frontend -- e2e/axe.spec.ts e2e/hydration.spec.ts && for f in axe hydration; do
  grep -q "/case-studies/slicing-edge" frontend/e2e/$f.spec.ts || exit 1; done` · Depends on: T-09
- **🚩 P-1 — push point (coordinator + Hernán, D-2):** after T-10 the coordinator runs `gh auth
  status` and pushes `feat/006-case-studies` from the main checkout; Hernán opens a **draft PR**
  `feat/006-case-studies` → `main` (or approves the coordinator running `gh pr create --draft`);
  right after, the coordinator runs `gh pr view <n> --json isDraft` and reports any mismatch. CI
  (`frontend`, `api`, `e2e`) runs on Linux; the Vercel preview of the PR appears (AC-006-18).
- [x] **T-10b** — Linux CI evidence of P-1: read the PR's run (`gh pr checks <n>`, `gh run view
  <id> --json conclusion,jobs`); record in Evidence the run id, commit, and per job the conclusion
  and the e2e "passed / failed / skipped" counts from the log. A failing Linux-only case is fixed
  in a lettered task (T-10c …, its files approved per Procedure 5 if outside T-08 … T-10) and
  re-pushed by the coordinator · AC: AC-006-04, AC-006-07, AC-006-08, AC-006-09, AC-006-11,
  AC-006-13, AC-006-20 (Linux) · Files: `specs/006-case-studies/tasks.md` · Verify: `id=$(grep -E
  "^- T-10b ✅ .*e2e success" specs/006-case-studies/tasks.md | grep -oE "run [0-9]+" | head -1 |
  cut -d" " -f2) && test -n "$id" && gh run view "$id" --json conclusion --jq .conclusion | grep
  -qx success` · Depends on: T-10, P-1

## Phase D — Docs, measurements, final regression

- [x] **T-11** [P] — Docs (plan §1.7, D-5): `docs/glossary.md` rows `| Case study link |`
  (`CaseStudyLink`, CS-01 + CS-10 suffix, `Project.caseStudySlug`), `| Case study source |`
  (`CaseStudy.sources`, `CaseStudySource`), and the "Route / route table" row lists
  `"caseStudyFlyworkflow"` and `"caseStudySlicingEdge"`; `docs/domain/model.md` `### CaseStudy`
  (heading without "(new)") with the spec §6 fields (`summary`, flat paragraph arrays,
  `{ title; body }` items, `{ label; url }` sources, plain text) and `caseStudySlug?` no longer
  "new"; `docs/ux/ui-brief.md` UI-05 row (minimal navbar, five sections, sources, back link, no
  entry animation, spec 006); `docs/architecture/overview.md` pre-render section (nested
  `outputFile` + `mkdir`, the lazy content of a case study route and why, the preview rewrite and
  case check; "the pipeline does not change" replaced) · AC: AC-006-15 (part) · Files:
  `docs/glossary.md`, `docs/domain/model.md`, `docs/ux/ui-brief.md`,
  `docs/architecture/overview.md`, `specs/006-case-studies/tasks.md` · Verify: `for t in "| Case
  study link |" "| Case study source |" "Project.caseStudySlug" '"caseStudyFlyworkflow"'
  '"caseStudySlicingEdge"'; do grep -qF "$t" docs/glossary.md || exit 1; done && sed -n
  '/^### CaseStudy/,/^### ArchitectureMap/p' docs/domain/model.md | grep -q "summary" && ! grep -q
  "^### CaseStudy (new)" docs/domain/model.md && grep "^| UI-05" docs/ux/ui-brief.md | grep -q
  "spec 006" && grep -q "mkdir" docs/architecture/overview.md && ! grep -q "pipeline does not
  change" docs/architecture/overview.md && test -z "$(git diff main -- docs | grep '^+' | grep
  -iwE 'article|blog')"` · Depends on: T-06
- [x] **T-12** — Measurements after the change (R-2, B-4), quiet machine: (1) initial JS with the
  T-01 command on a fresh build → Evidence and a new row "spec 006" in the
  `docs/architecture/overview.md` bundle table (commit, initial JS, CSS, "vs spec 005 99.85 kB");
  headroom < 5 % → note "DEBT-043 needed" for T-13; (2) home LCP with the spec 004 `baseline.md`
  §1 command, 5 runs into `<scratchpad>/lh-006/runN.json`, LCP / CLS / LCP element per run and the
  median in Evidence (NFR-001 record, no AC; median > 2500 ms → stop and report to the
  coordinator); stop the preview by PID · AC: AC-006-12 · Files: `docs/architecture/overview.md`,
  `specs/006-case-studies/tasks.md` · Verify: `npm run build --prefix frontend && node -e "const
  f=require('fs'),z=require('zlib');const d='frontend/dist/';const h=f.readFileSync(d+'index.html','utf8');const s=[...h.matchAll(/<(?:script
  type=\"module\"[^>]*src|link rel=\"modulepreload\"[^>]*href)=\"\/(assets\/[^\"]+\.js)\"/g)].map(m=>m[1]);const
  t=s.reduce((a,p)=>a+z.gzipSync(f.readFileSync(d+p)).length,0);console.log(s.join(','),t);process.exit(t<106280?0:1)"
  && grep -q "spec 006" docs/architecture/overview.md && node -e "const
  f=require('fs');const d=process.argv[1];const l=[1,2,3,4,5].map(n=>JSON.parse(f.readFileSync(d+'/run'+n+'.json')).audits['largest-contentful-paint'].numericValue).sort((a,b)=>a-b);console.log(l);process.exit(l[2]<=2500?0:1)"
  <scratchpad>/lh-006` · Depends on: T-10b, T-11
- [x] **T-13** — Close-out docs: `docs/roadmap.md` row 006 → `Implemented` (merge is the release;
  no `api/` change, ASM-006-07), and DEBT-043 (initial JS headroom < 5 %) only if T-12 says so;
  `docs/traceability.md` FR-013 row → AC-006-01 … AC-006-20 with test files (status "🧪 Tested
  (spec 006)"), NFR-002 + AC-006-12, NFR-003 + AC-006-08, NFR-004 + AC-006-13, NFR-005 +
  AC-006-06, NFR-011 + AC-006-10, NFR-012 + AC-006-08, NFR-013 + AC-006-14 / AC-006-18, FR-019
  note AC-006-10; `MEMORY.md` current status (spec 006 Validated / Implemented, OF-5 date) — the
  coordinator may do this part with /memory · AC: AC-006-15 · Files: `docs/roadmap.md`,
  `docs/traceability.md`, `MEMORY.md`, `specs/006-case-studies/tasks.md` · Verify: `grep -nE "^\|
  006 .*\| Implemented" docs/roadmap.md && grep "^| FR-013" docs/traceability.md | grep -q
  "AC-006-20" && for p in NFR-002:AC-006-12 NFR-003:AC-006-08 NFR-004:AC-006-13
  NFR-005:AC-006-06; do sed -n "/^- ${p%%:*}/,/^- /p" docs/traceability.md | grep -q "${p##*:}" ||
  exit 1; done && grep -qE "[Ss]pec 006 .*(Validated|Implemented)" MEMORY.md && test -z "$(git diff main -- docs MEMORY.md | grep
  '^+' | grep -iwE 'article|blog')"` · Depends on: T-12
- [x] **T-14** — Final local regression: the five commands + `check:prerender` + full e2e; `git
  diff --stat main -- frontend/package.json frontend/package-lock.json api` empty; then **🚩 P-2**
  the coordinator pushes (after `gh auth status`) · AC: AC-006-16 · Files:
  `specs/006-case-studies/tasks.md` · Verify: `npm run format:check --prefix frontend && npm run
  lint --prefix frontend && npm run typecheck --prefix frontend && npm test --prefix frontend &&
  npm run build --prefix frontend && npm run check:prerender --prefix frontend && npm run e2e
  --prefix frontend && test -z "$(git diff --stat main -- frontend/package.json
  frontend/package-lock.json api)"` · Depends on: T-13
- [x] **T-14b** — CI evidence of P-2: the draft PR's checks `frontend`, `api`, `e2e` green on the
  T-14 commit (`gh pr checks <n> --watch`); run id and counts in Evidence · AC: AC-006-16 (CI) ·
  Files: `specs/006-case-studies/tasks.md` · Verify: `id=$(grep -E "^- T-14b ✅ .*e2e success"
  specs/006-case-studies/tasks.md | grep -oE "run [0-9]+" | head -1 | cut -d" " -f2) && test -n
  "$id" && gh run view "$id" --json conclusion --jq .conclusion | grep -qx success` · Depends on:
  T-14, P-2
- [x] **T-15** — AC-006-18 on the PR's Vercel preview (M, before G-Merge, D-6 (a)): Hernán, signed
  in, opens `/case-studies/flyworkflow`, `/case-studies/flyworkflow/`,
  `/case-studies/flyworkflow/index.html` and the same three for `slicing-edge` → 200, own
  `<title>` and canonical; `/case-studies/unknown` with no `Accept` header → 404 (DevTools Network
  or `curl` with his bypass, his choice); the agent runs `curl -s -o /dev/null -w "%{http_code}"`
  on every source and project URL of plan §0 B-8 → 2xx / 3xx. Results (URL, status, title,
  canonical) in Evidence · AC: AC-006-18 · Files: `specs/006-case-studies/tasks.md` · Verify: `for
  u in https://github.com/hervid2/flyworkflowapp https://github.com/hervid2/flyworkflowapp/blob/main/README.md
  https://github.com/hervid2/flyworkflowapp/blob/main/docs/roadmap.md
  https://hervid2.github.io/flyworkflowapp/architecture/flyworkflow.html
  https://github.com/hervid2/Slicing-edge-e-commerce
  https://github.com/hervid2/Slicing-edge-e-commerce/blob/main/README.md
  https://github.com/hervid2/Slicing-edge-e-commerce/blob/main/docs/engineering/ROADMAP.md
  https://github.com/hervid2/Slicing-edge-e-commerce/blob/main/CHANGELOG.md
  https://flyworkflowapp.vercel.app/ https://slicing-edge-e-commerce-web.vercel.app/; do curl -s -o
  /dev/null -w "%{http_code}" "$u" | grep -qE "^[23]" || exit 1; done && grep -q "AC-006-18
  preview:" specs/006-case-studies/tasks.md` · Depends on: T-14b
- [x] **T-14c** — Validation cycle 1, C-03: move CaseStudyParagraphs to its own file (Constitution Title IV, one component per file). New file outside the plan's list. Approved by Hernán 2026-12-08 ("sí, apruebo todo con las recomendadas").
  Evidence: 2026-12-08, pure move (markup and classes unchanged; importers CaseStudyContent, CaseStudyItemList updated): `grep -c "^export" frontend/src/components/ui/CaseStudySection.tsx` → 1; frontend format:check / lint / typecheck clean; test 46 files / 514 passed; build OK; check:prerender 180/180; `npm run e2e --prefix frontend -- caseStudies caseStudyHydration axe` → 60 passed (Windows, no flake); initial JS `assets/index-ZcCU70kv.js`, no modulepreload → 100 766 B gzip (Node zlib, = T-12).
- [x] **T-14d** — Validation cycle 1 doc fixes: C-01 (AC-003-03 exception recorded in spec 006 v1.1, spec 003 note, traceability FR-018), C-02, C-04, C-05 (traceability), QS-01 (DEBT-035 note), QS-02 (DEBT-043), E-02 (DEBT-044). Files outside the plan (spec 003, roadmap, traceability). Approved by Hernán 2026-12-08 ("sí, apruebo todo con las recomendadas").
  Evidence: 2026-12-08, parent HEAD 4c506bc, docs only: `specs/006-case-studies/spec.md` → v1.1 (§5 scoped exception to AC-003-03 for H-CS-03 / H-CS-04; ASM-006-09 adds AC-006-15; change-log rows for T-02a and T-14d; Status stays Planned); `content-draft.md` → v0.5 (T-02a note); `specs/003-about-skills-alignment/spec.md` AC-003-03 dated amendment note + change-log row; `docs/traceability.md` FR-013 (P-2 run 48205215174) and FR-018 (scoped exemption); `docs/roadmap.md` DEBT-035 note (bounded waits), new DEBT-043 (`toDistPath` guards untested) and DEBT-044 (new-tab cue). `git diff --ignore-cr-at-eol` reviewed: 6 files, additions only plus the edited lines.

## Phase E — After merge and follow-up

- [x] **T-16** — AC-006-14 production check (after the Vercel deployment of `main`; evidence via a
  close-out PR): `curl` both case study URLs → 200 with their own `<title>` and canonical;
  `/case-studies/unknown` → 404; every source / project link 2xx / 3xx (T-15 loop). A failure is
  fixed forward in a `fix/006-…` PR with Hernán's approval · AC: AC-006-14 · Files:
  `specs/006-case-studies/validation.md` · Verify: `b=https://portfolio-hernan-cardona.vercel.app;
  for s in flyworkflow slicing-edge; do curl -s "$b/case-studies/$s" | grep -qF
  "rel=\"canonical\" href=\"$b/case-studies/$s\"" || exit 1; done && test "$(curl -s -o /dev/null -w
  "%{http_code}" $b/case-studies/unknown)" = 404 && grep -q "AC-006-14"
  specs/006-case-studies/validation.md` · Depends on: merge
- [ ] **T-17** — AC-006-19 follow-up, **not a G-Merge item**, on or after 2027-01-20 (OF-5): either
  a dated `MEMORY.md` note that the Slicing Edge assistant answers on its live demo (checked by
  Hernán or an agent in a browser), or a spec 006 amendment that changes the copy (Art. 9), then
  OF-5 closed in `docs/roadmap.md` · AC: AC-006-19 · Files: `MEMORY.md`, `docs/roadmap.md`, or
  `specs/006-case-studies/spec.md` (+ data, by amendment) · Verify: `grep -nE "^\| OF-5 .*\|
  Closed" docs/roadmap.md` · Depends on: 2027-01-20

## AC coverage
| AC | Tasks |
|---|---|
| AC-006-01 | T-02 |
| AC-006-02 | T-04 |
| AC-006-03 | T-03, T-04 |
| AC-006-04 | T-08, T-10b |
| AC-006-05 | T-03, T-05, T-06 |
| AC-006-06 | T-06, T-07 |
| AC-006-07 | T-06, T-09, T-10b |
| AC-006-08 | T-08, T-10, T-10b |
| AC-006-09 | T-08, T-10b |
| AC-006-10 | T-05 |
| AC-006-11 | T-08, T-10b |
| AC-006-12 | T-01, T-07, T-08, T-12 |
| AC-006-13 | T-09, T-10b |
| AC-006-14 | T-16 |
| AC-006-15 | T-11, T-13 |
| AC-006-16 | every task, T-14, T-14b |
| AC-006-17 | T-02 (approval copied above) |
| AC-006-18 | T-15 |
| AC-006-19 | T-17 (follow-up) |
| AC-006-20 | T-08, T-10b |

## Evidence
- T-01 ✅ 2026-12-07, HEAD 2d4ce68 (product code = 18759e9), fresh build: initial JS 99 845 B (`assets/index-C0j4-0vG.js`, no modulepreload) = B-1 unchanged; headroom to 106 280 B: 6 435 B (6.05 %). `dist/assets/*.js` raw / gzip B: index-C0j4-0vG 304 513 / 99 845, PortfolioSection-CeYAHk8H 30 835 / 9 882, AboutSection-DeHbj9La 6 414 / 1 624, ContactSection-BwzyWboM 5 110 / 2 137. Local `frontend/.env` present. Vite 5.4.21 (B-5). check:prerender 89/89 passed. Verify dry-run: build + check + gzip exit 0, final evidence grep exit 1 (line missing) → intended. No code change, no mutation (no AC test).
- T-02 ✅ 2026-12-07, parent HEAD 3b13049 (this commit adds `types/caseStudy.ts`, `data/caseStudies.ts`, `data/caseStudies.test.ts`). Verify dry-run: `npm test -- src/data/caseStudies.test.ts` exit 1 "No test files found", grep exit 2 (file missing) → intended. Red first: suite failed to resolve `@/data/caseStudies`; green: 11/11. AC-006-17 comparison: 156 strings, 0 differences (titles, summaries, every paragraph, decision / mistake titles and bodies, paragraph and item counts, source labels; EN + ES; draft §1–§3 with source tags and backticks stripped, whitespace collapsed); script `<scratchpad>/t02/compare.mjs` (not committed) SHA-256 ed9b5610e55ed0b517fee92bff2f07ac98856826ded2e594190dd409683e9f44; positive control: "simplest shape" → "simplest form" in the data → 1 difference, reverted byte-identical. Mutations (each reverted to a byte-identical backup, file untracked): FlyWorkFlow decisions cut to 2 → "3–5 decisions and 2–4 mistakes" red; `http://` source → https test red; FW EN summary > 160 → summary test red; backtick in a paragraph → plain-text test red; `@ts-expect-error` line removed → typecheck TS2741 (`es` missing). Gates (`--prefix frontend`): format:check 0, lint 0, typecheck 0, build 0, check:prerender 89/89, test 474/474 on run 3 (runs 1–2 each had one unrelated 5 s timeout, `AboutSection` AC-003-08 then `PortfolioSection` AC-001-20, both pass alone = DEBT-035). Note: the approved EN draft spells "colour" / "coloured" (FW mistake 3); copied verbatim (AC-006-17).
- T-02a ✅ 2026-12-07, parent HEAD 020bacf. `grep -n -i colour` before: 4 occurrences, all in FW mistake 3 (caseStudies.ts:138 title, :143 "colour" + "coloured"; content-draft.md:82 title + "colour", :84 "coloured"); all changed, no other occurrence. `! grep -rni "colour" frontend/src/data/caseStudies.ts specs/006-case-studies/content-draft.md` exit 0. AC-006-17 comparison: 156 strings, 0 differences (`<scratchpad>/t02/compare.mjs`, same SHA-256 ed9b5610…9f44). Copy-only, no new AC test, no mutation. Gates (`--prefix frontend`): `src/data/caseStudies.test.ts` 11/11, format:check 0, lint 0, typecheck 0, build 0, check:prerender 89/89, test 485/485 on run 2 (run 1: one DEBT-035 failure in untouched `PortfolioSection` AC-001-20 'Desktop').
- T-03 ✅ 2026-12-07, parent HEAD 11c5705 (this commit adds the `caseStudy` group to `types/i18n.ts`, `en.ts`, `es.ts` and `i18n/caseStudyCopy.test.ts`). Verify dry-run: `npm test -- src/i18n/caseStudyCopy.test.ts` exit 1 (no test file), `readCaseStudy` grep exit 1 → intended. Red first: 2/2 failed ("expected undefined to strictly equal { …(9) }"); green 2/2; Verify chain exit 0 (en.ts:103, es.ts:105). Mutation: EN `readCaseStudy` → "Read the case study" → EN test red (1 failed / 1 passed); reverted by the inverse edit, `cmp` byte-identical to a backup. Gates (`--prefix frontend`): format:check 0, lint 0, typecheck 0, build 0, check:prerender 89/89, test 476/476 on run 1 (no DEBT-035 timeout).
- T-04 ✅ 2026-12-07, parent HEAD 0701fc9 (this commit adds `caseStudySlug` to `types/project.ts` and the two projects, `toCaseStudyPath` in `routes.ts`, `src/types/caseStudy.ts` in `tsconfig.e2e.json`, `components/ui/CaseStudyLink.tsx` rendered last by `ProjectCardActions.tsx` through a `renderCaseStudyLink` helper (lint max 40 lines), and tests). Verify dry-run: exit 0 vacuously (vitest skips the missing `CaseStudyLink.test.tsx`; `! grep` on a missing file is 0), so not a red signal; red came from the tests written first: 5 failed (AC-006-02 ×3, `toCaseStudyPath`, FlyWorkFlow card link) + `CaseStudyLink.test.tsx` failed to import. Green: Verify chain exit 0 (4 files, 58/58; typecheck 0; import guard 0; no `aria-label` in `CaseStudyLink.tsx`; JSDoc worded "no ARIA name override" so the grep does not match prose). Mutations (each restored from a byte-identical backup, `cmp` 0): `aria-label={label}` on the link → AC-006-03 red (3 failed: CaseStudyLink EN + ES, card); slug check removed in `renderCaseStudyLink` (`?? "flyworkflow"`) → "Sushi Burrito card has no link" red; Slicing Edge slug → `flyworkflow` → AC-006-02 red (2 failed); inverse edit. Gates (`--prefix frontend`): format:check 0, lint 0, typecheck 0, build 0, check:prerender 89/89, test 485/485 on run 4 (runs 1–3 each had DEBT-035 failures in untouched files: AboutSection AC-003-08 timeout, PortfolioSection AC-001-20 'Desktop' 5 s timeout / `waitFor` gave up at 5.4 s; both files pass alone 11/11; PortfolioSection alone tests 3.2 s at HEAD vs 3.6 s with the change), e2e 67/67 (6.0 min, Windows). Initial JS gzip 100 075 B (`assets/index-DutteeQM.js`; +230 B vs B-1; headroom 6 205 B, 5.84 %). Pre-rendered `dist/index.html` has `href="/case-studies/flyworkflow"` and `/slicing-edge`. Browser (built preview :4173, stopped by PID): EN / ES × dark / light × 360 / 1280: both links render last in their action row, text "Read case study, <title>" / "Leer caso de estudio, <title>" (suffix sr-only), no `aria-label`, no `target`, token colors (dark text rgb(196,202,216) / light rgb(58,76,104)), no horizontal overflow (scrollWidth 345 / 1266 at 360 / 1280 with scrollbar); console errors are only Turnstile 110200 on localhost (pre-existing). Card screenshots `<scratchpad>/t04/card-<w>-<lang>-<theme>.png`, SHA-256 prefixes: 1280-en-dark 45a9135edff0, 1280-en-light 2613c0b74521, 1280-es-dark 13040003304f, 1280-es-light 6a0ce8e0e8d1, 360-en-dark 9f6313f3ba95, 360-en-light 5d8dce729a58, 360-es-dark bdd241815ec7, 360-es-light 3f07a5ec9a95.
- T-05 ✅ 2026-12-07, parent HEAD 4789e39 (this commit adds `components/sections/CaseStudyContent.tsx` + test and `components/ui/CaseStudyHeader.tsx`, `CaseStudySection.tsx` (also exports `CaseStudyParagraphs`), `CaseStudyItemList.tsx`, `CaseStudySources.tsx`; not routed yet). Verify dry-run: test part exit 1 (no test file); grep part exit 0 vacuously (files missing), so red came from the test written first: suite failed to resolve `./CaseStudyContent`. Green: Verify chain exit 0 (7/7: AC-006-05 EN + ES-after-switch for both slugs, AC-006-10 target / rel on every https link for both slugs (sources + Live demo + Code), FlyWorkFlow text has no credential username / password nor EN / ES `credentialsTitle`). Mutations (each restored from a byte-identical scratchpad backup, `cmp` 0; files untracked): Role section before Problem → AC-006-05 red (4 failed); `rel` dropped on the sources links → AC-006-10 red (2 failed); `portfolio.credentialsTitle` span in the header → credentials test red (1 failed). Deviation (class only, flagged to the coordinator): the CS-09 eyebrow adds `[.theme-light_&]:text-text-primary` to the plan §5 classes, because light accent text-sm on surface-base is ≈ 3.35:1 (< 4.5:1, AC-006-08 axe); same pattern as the card accent buttons. Gates (`--prefix frontend`): format:check 0, lint 0, typecheck 0, test 492/492 on run 1 (no DEBT-035 timeout), build 0, check:prerender 89/89, import guard exit 0, e2e 67/67 (5.3 min, Windows). Initial JS gzip 100 078 B (`assets/index-DcU1Umd-.js`; components unreferenced until T-06). Browser check deferred to T-06 (not routed).
- T-06a ✅ 2026-12-07, parent HEAD 0cc73d3 (committed before T-06 so every commit stays green: the exemption names keys that T-06 adds and is inert until then). `dictionaries.test.ts` AC-003-03: the "Full Stack" rule skips only `head.caseStudyFlyworkflow.description` and `head.caseStudySlicingEdge.description` (their titles and every other leaf are still checked; the 'U.S.' check still reads every leaf). Found in T-06: H-CS-04 (= Slicing Edge summary, "A full stack monorepo store" / "Tienda full stack") failed AC-003-03 EN + ES. Mutation (T-06 in the tree): `head.home.description` "Full Stack Developer" → "full stack Developer" in `en.ts` → AC-003-03 red (1 failed, `['full stack']`); restored from a scratchpad backup, `cmp` 0. Gates on this commit's tree (T-06 stashed): format:check 0, lint 0, typecheck 0, test 492/492 on run 2 (run 1: 2 DEBT-035 failures in untouched `NotFoundPage.test.tsx` AC-004-10, `AboutSection.test.tsx` AC-003-08; both pass on re-run), build 0, check:prerender 89/89.
- T-06 ✅ 2026-12-07, parent HEAD 4dbe0b6 (T-06a, committed first). This commit adds the route ids, the two `ShareableRoute` entries, `CASE_STUDY_ROUTE_IDS` and `findCaseStudySlug` (comment corrected) in `routes.ts`; H-CS-01 … 04 in `en.ts` / `es.ts`; `CaseStudyPage.tsx` (lazy `CaseStudyContent` in Suspense with the K-09 fallback); two wrappers in `routeComponents.tsx`; `mkdir` in `prerender.ts`; the case-study branch of `getPrimaryText`; tests. Verify dry-run (on 0cc73d3): the `data-route` greps failed (no `dist/case-studies`) and so did the `mkdir` grep (exit 1); both import guards were already exit 0, so vacuous. Red came from the tests written first: `CaseStudyPage.test.tsx` could not resolve `./CaseStudyPage`; the routes, headCopy, entry-server and prerenderContent AC-006-06 tests failed (missing ids / undefined). Green: Verify chain exit 0 (5 files, 59/59). AC-006-07 U: server HTML from `renderRoute` with `window` stubbed out, fresh client modules (`vi.resetModules`, so the lazy content suspends), ES stored, `hydrateRoot` under StrictMode: ES H1, h2 and `document.title`; no fallback; `onRecoverableError` never called. Deviations: (1) the `console.error` check ignores only the React dev message "Detected multiple renderers concurrently rendering the same context provider" (server and client renderers share the externalized `motion` contexts in one Vitest process; impossible in production); every other console.error, hydration warnings included, still fails; (2) the page tests wait up to 8 s for the lazy chunk (test timeout 20 s), because the default 1 s failed under full-suite load (DEBT-035). Mutations (restored from scratchpad backups, `cmp` 0, or `git checkout` on a clean file): H1 from `typeof window === "undefined" ? title.en : title.es` in `CaseStudyHeader.tsx` → AC-006-07 U red ("Text content does not match server-rendered HTML", via `onRecoverableError`) and AC-006-05 red; `mkdir` removed → build fails with ENOENT on `dist\case-studies\flyworkflow\index.html`; case-study branch removed → check:prerender AC-004-05 red on `caseStudyFlyworkflow`. Gates (`--prefix frontend`): format:check 0, lint 0, typecheck 0, test 514/514 on run 1, build 0, check:prerender 173/173, e2e 67/67 (5.8 min, Windows, same build output `index-BpZhBasX.js`). Initial JS gzip 100 766 B (`assets/index-BpZhBasX.js`, local `.env` present; +921 B vs B-1 99 845 B; headroom 5 514 B, 5.19 %). `dist/index.html` has 0 references to `CaseStudyContent` (`CaseStudyContent-CqdKdqvA.js` 9 227 B gzip). `dist/assets/*.js` gzip: AboutSection 1 658, CaseStudyContent 9 227, ContactSection 2 158, PortfolioSection 6 819, ProjectStackList 3 642 (R-6 shared chunk), index 100 567. curl on the preview (`Accept: text/html`, trailing slash): both routes 200, with the H-CS-01 / 02 EN title, one canonical `https://portfolio-hernan-cardona.vercel.app/case-studies/<slug>`, the EN H1, the right `data-route` and no "Loading...". Browser (built preview :4173, stopped by PID 24928): 2 slugs × EN / ES × dark / light × 360 / 1280: one h1 each, the ES title / `lang` where stored, theme class applied, no horizontal overflow, no fallback, 0 console errors. Screenshots in `<scratchpad>/t06-browser/`.
- T-07 ✅ 2026-12-08, parent HEAD b14dcaa (this commit changes only `utils/prerenderOutput.check.ts`: new describes AC-006-06 (per case study file `<html lang="en">`, `og:image` = `toAbsoluteUrl(OG_IMAGE_PATH)`, no inline `opacity: 0` in `#root main`, its descendants or its ancestors) and AC-006-12 (exactly one `CaseStudyContent-*.js`, absent from `dist/index.html`; per record the ASCII probe of `problem.en[0]` is in no initial script and in exactly one other `dist/assets/*.js`); budget describe renamed "AC-004-16 / AC-005-16 / AC-006-12 …", assertions unchanged). Verify dry-run (on b14dcaa): build 0, check:prerender 173/173, both `grep -c` printed 0 (exit 1) → intended red. The new checks pass on the T-06 product code (no product change in T-07), so red came from the mutations: static `import { CaseStudyContent }` in `CaseStudyPage.tsx` instead of `lazy()` → 4 failed (AC-006-12 ×3 + AC-004-16 budget), run again on the final test code with the same result; `style={{ opacity: 0 }}` on the `CaseStudySection` `<section>` → AC-006-06 red (2 failed, both case studies); both reverted with `git checkout` on clean files, rebuilt. Verify chain exit 0 (check:prerender 180/180; `grep -c` 3 and 4). Gates (`--prefix frontend`): format:check 0, lint 0, typecheck 0, build 0, check:prerender 180/180, test 514/514 on run 4 (runs 1–3 each failed `CaseStudyPage.test.tsx` AC-006-07 flyworkflow (lazy content not found within the wait under full-suite load; run 1 also `PortfolioSection` AC-001-20 'Desktop'); the file passes alone 4/4 in 2.2 s and took 25.8 s inside run 4 = DEBT-035 class, T-06 file untouched here, flagged), e2e 67/67 (5.3 min, Windows). Initial JS gzip 100 766 B (`assets/index-BpZhBasX.js`, Node `gzipSync` as in the check; same output as T-06) vs spec 005 99 845 B: +921 B (+0.92 %); headroom to 106 280 B: 5 514 B (5.19 %). `CaseStudyContent-CqdKdqvA.js` has 0 references in `dist/index.html`.
- T-06b ✅ 2026-12-08, parent HEAD 3f9e081 (this commit changes only `CaseStudyPage.test.tsx`; no product code). The AC-006-05 page tests load `@/components/sections/CaseStudyContent` in a `beforeAll` (bounded 30 s), so their `lazy()` import resolves from the module cache. The AC-006-07 U hydration test keeps the real suspension: it hydrates the fresh graph (`vi.resetModules`) first, then awaits the same content module in that graph before the ES H1 wait (10 s; test timeout 45 s). A temporary diagnostic, not committed, showed the H1 was still the server EN text after `hydrateRoot` and before the module load, so the boundary was still dehydrated and suspended. Mutations (restored from scratchpad backups, `cmp` 0, `git diff --quiet`): H1 from `typeof window === "undefined" ? title.en : title.es` in `CaseStudyHeader.tsx` → AC-006-07 red ("Text content does not match server-rendered HTML") + AC-006-05 red; `<RouteHead>` removed from `CaseStudyPage.tsx` → AC-006-07 red ×2 (`document.title`). Five consecutive full `npm test --prefix frontend` runs: 514/514 each, 0 failures (`CaseStudyPage.test.tsx` 7.1 s, 6.2 s, 7.3 s, 7.0 s, 6.1 s; no DEBT-035 flake in other files). Gates (`--prefix frontend`): format:check 0, lint 0, typecheck 0, build 0, check:prerender 180/180.
- T-08 ✅ 2026-12-08, parent HEAD eb79f96 (this commit adds `e2e/caseStudies.spec.ts` (22 tests: AC-006-04 ×8, AC-006-09 ×2, AC-006-11 / AC-006-20 not-found ×4, AC-006-20 URL variants ×2, AC-006-08 ×5, AC-006-12 ×1), three `tsconfig.e2e.json` includes, and the `vite.config.ts` `notFoundPreviewPlugin` fix: `hasExactCase` (segment check with `readdirSync`), `isExactDistFile`, `toDistPath`, `isHtmlPageRequest`, `findDirectoryIndexUrl` (extensionless HTML `GET` / `HEAD` → `<path>/index.html`, query kept), each ≤ 40 lines with JSDoc). Verify dry-run (on eb79f96): build 0, `e2e -- e2e/caseStudies.spec.ts` exit 1 "No tests found", `grep readdirSync` exit 1 → intended. Red before the fix (T-07 build, Windows): 16 failed / 6 passed: AC-006-04 ×8 (H1 "Hernán David Cardona" = home served, B-5 (1)); AC-006-09 ×2 and AC-006-08 case study ×4 (extensionless URL served home: no CS-08 link / wrong H1); `/case-studies/FlyWorkFlow` status 200 (expected 404, B-5 (5)); AC-006-12 timed out on `waitForLoadState("networkidle")` (Turnstile / looping media keep the network busy; a test defect, not product): replaced by settling `#about h2`, the card link, `#contact h2` and the footer, then `load`; it then passed on the unfixed build (the check does not depend on the plugin). Passing before the fix, as B-5 predicted: `/case-studies/unknown`, `/case-studies`, `/case-studies/` 404; `/…/` and `/…/index.html` 200; home ES 360 no overflow. Green: Verify chain exit 0 (build 0; caseStudies 22/22 in 29.8 s; full e2e 89/89 in 4.8 min, Windows; `readdirSync` at vite.config.ts:3, :32). Mutations: rewrite removed (`req.url = indexUrl` dropped), in one run together with the case check disabled → AC-006-04 red (6 of 6 selected), AC-006-08 red, `/…/` and `/…/index.html` still green; then the case check disabled (`false && …` in `hasExactCase`) alone → `/case-studies/FlyWorkFlow` red, the other not-found paths and AC-006-04 still green; both restored from a scratchpad backup, `cmp` 0. CS-08 `href="/"` in `CaseStudyContent.tsx` + rebuild → AC-006-09 CS-08 red (hash "" vs "#portfolio"), brand test green; `git checkout` on the clean file, rebuilt. AC-006-12 positive control (temporary, test side): a visit to `/case-studies/flyworkflow` before the assertion → red (3 chunk requests); restored, `cmp` 0. Final caseStudies run after the restores and rebuild: 22/22. Gates (`--prefix frontend`): format:check 0, lint 0, typecheck 0, test 514/514 on run 1 (no DEBT-035 flake), build 0, check:prerender 180/180. No product code change (preview config and tests only), so initial JS is unchanged from T-07 (100 766 B gzip).
- T-09 ✅ 2026-12-08, parent HEAD ba6f9aa (this commit adds `e2e/support/hydration.ts` with `holdModules` and `waitForHydration` moved verbatim from `hydration.spec.ts` (JSDoc kept, now exported; `hydration.spec.ts` imports them, no assertion changed), and `e2e/caseStudyHydration.spec.ts` (6 tests: AC-006-07 × 2 viewports × 2 case studies, AC-006-13 × 2 case studies); no product code). Verify dry-run (on ba6f9aa): build 0, e2e 8/8 (only `hydration.spec.ts`; the new file did not exist), `grep 'from "./support/hydration"'` exit 1 → intended red. The new tests pass on the T-06 product code (regression guards), so red came from the mutations (product files clean before; each restored from a scratchpad backup, `cmp` 0, `git diff --quiet -- src`, rebuilt): H1 `typeof window === "undefined" ? study.title.en : study.title.es` in `CaseStudyHeader.tsx` → AC-006-07 red 4/4 (first failure "same h1 node after hydration"; with a temporary test-side guard assertion moved first (restored, `cmp` 0) the guard held React #425 and #418 ×7); inline `style={{ transform: "translateY(8px)" }}` on the `CaseStudySection` `<h2>` → AC-006-13 red 2/2 (`y=0: h2#case-study-problem … matrix(1, 0, 0, 1, 0, 8)`). Shell wait = `waitForHydration(page, ["header"])` (the navbar `<header>` is the first in the document; the content header is inside the held boundary). Verify chain exit 0 (fresh build; caseStudyHydration + hydration 14/14 in 40.1 s; grep hydration.spec.ts:6). Gates (`--prefix frontend`): format:check 0, lint 0, typecheck 0, test 514/514 on run 1 (no DEBT-035 flake), build 0, check:prerender 180/180, full e2e 95/95 (5.1 min, Windows). DEBT-040 (`waitForHydratedPage` in three files) not touched: outside T-09's files.
- T-10 ✅ 2026-12-08, parent HEAD 07ce2ec (this commit changes only `e2e/axe.spec.ts` and `e2e/hydration.spec.ts`; no product code). `axe.spec.ts`: `AxeRoute` gains an `ac` field (titles keep `AC-004-12` for home / not-found, `AC-006-08` for the new routes); `ROUTES` adds `/case-studies/flyworkflow` and `/case-studies/slicing-edge` with `sectionIds: []` (one whole-document run, no entry animation); 2 routes × 2 viewports × 2 themes × 2 languages = 16 new tests. `hydration.spec.ts`: `WIDE_FONT_ROUTES` becomes `{ ac; path }` and adds both case study paths (titles `AC-006-08 <path>: the page fits with a wide fallback font`; the check is `documentElement.scrollWidth > clientWidth`, so the whole page counts, not only the navbar). Verify dry-run (on 07ce2ec): build 0, e2e axe + hydration 24/24, `grep -q "/case-studies/slicing-edge" frontend/e2e/axe.spec.ts` exit 1 → intended red. The new tests pass on the T-06 product code (regression guards); red came from the mutations (product files clean before, reverted with `git checkout`, rebuilt): `text-surface-muted` on the summary `<p>` of `CaseStudyHeader.tsx` → AC-006-08 axe red 16/16 (`color-contrast` in every route / viewport / theme / language); `whitespace-nowrap` on the `<ul>` of `CaseStudySources.tsx` → wide-font red on `/case-studies/slicing-edge` (scrollsSideways true); `/case-studies/flyworkflow` stayed green, because its EN source labels fit on one line at 360 px even with Verdana and no wrapping. axe results (Windows, Chromium): both case studies × 360 / 1280 × dark / light × EN / ES → 0 serious, 0 critical (16/16). Verify chain exit 0 (fresh build; axe + hydration 42/42 in 2.9 min; grep 0 for both files). Gates (`--prefix frontend`): format:check 0, lint 0 (first run: max-len 101 on the new describe title, fixed with a `size` const; titles unchanged), typecheck 0, test 514/514 on run 1, build 0, check:prerender 180/180, full e2e run 1 112/113 (DEBT-035 class: untouched `modals.spec.ts` AC-004-18 1280 'Tab enters the player and focus never leaves the dialog'; `modals.spec.ts` alone 22/22), run 2 113/113 (6.3 min, Windows). Home ES 360 overflow stays covered by T-08 (`caseStudies.spec.ts`, green in the full run). Linux font check pending in T-10b (DejaVu Sans fallback).
- T-10b ✅ 2026-12-08, P-1 Linux CI on draft PR #19 (`gh pr view 19 --json isDraft,headRefOid` → `isDraft: true`, head 27e4dd43599c8c7974a7915005626c0ddd3300b6 = T-10 commit 27e4dd4): CI run 48200103853 (`gh run view 48200103853` → conclusion success): `frontend` success 1m16s (job 147949936398), `api` success 23s (job 147949936056), e2e success 5m44s (job 147949936628); Vercel preview deployment completed and Vercel Preview Comments pass (`gh pr checks 19`). e2e job log (`gh api --allow-escape-sequences repos/hervid2/Portfolio/actions/jobs/147949936628/logs`, ANSI stripped): "Running 113 tests using 1 worker" → "113 passed (4.9m)"; 0 failed, 0 skipped, 0 flaky (no "flaky" / "skipped" line; `playwright.config.ts` `retries: 0`, so no test was retried). The CI `github` reporter prints dots only, so per-file membership comes from `npx playwright test --list` at the same HEAD: total 113 tests in 9 files (= the Linux count), of which `caseStudies.spec.ts` 22, `caseStudyHydration.spec.ts` 6, AC-006-08 axe 16 (2 case-study routes × 2 viewports × 2 themes × 2 languages) + wide-font 2 (`/case-studies/flyworkflow`, `/case-studies/slicing-edge`); all inside the 113 passed. `grep -rnE "test\.(skip|fixme|fail)\b|\.only\(" frontend/e2e` → no match. No Linux-only failure, so no T-10c.
- T-11 ✅ 2026-12-08, parent HEAD de80ced (this commit changes `docs/glossary.md` (rows "Case study link" with `CaseStudyLink`, CS-01 + CS-10 suffix, `Project.caseStudySlug`; "Case study source" with `CaseStudy.sources` / `CaseStudySource`; "Route / route table" lists `"caseStudyFlyworkflow"`, `"caseStudySlicingEdge"` and `CASE_STUDY_ROUTE_IDS`), `docs/domain/model.md` (`### CaseStudy` without "(new)", spec §6 fields: `summary`, flat paragraph arrays, `{ title; body }` items, `{ label; url }` sources, plain text; `caseStudySlug?` no longer "new"), `docs/ux/ui-brief.md` (UI-05 row: minimal navbar, header, five sections CS-02 … CS-06, Sources, CS-08 back link, no entry animation, spec 006), `docs/architecture/overview.md` (nested `outputFile` and `mkdir(dirname(target), { recursive: true })`, the case study routes paragraph with the lazy `CaseStudyContent` and why (AC-006-12, import guard, `onAllReady`, CL-21), the content-check branch, the preview `<path>/index.html` rewrite and exact-case check; "the pipeline does not change" removed)). Verify dry-run (on de80ced): exit 1 at the first glossary term `| Case study link |` → intended. Verify after the edits: exit 0 (no added `docs` line vs `main` matches `article` / `blog`). Docs only: no test, no mutation; no file under `frontend/` touched, so no code gates. `docs/traceability.md`, `docs/roadmap.md` and `MEMORY.md` (rest of AC-006-15) stay with T-13 / the coordinator.
- T-12 ✅ 2026-12-08, parent HEAD 9551885 (this commit adds the "spec 006" row to the `docs/architecture/overview.md` bundle table; no code). Context: only agent running; no build, suite or other agent; ports 4173 / 5173 / 4000 free; i5-12450H CPU load 34 / 27 / 28 % (3 samples, `Win32_Processor.LoadPercentage`), higher than spec 005 T-14 (1–9 %): VS Code with its idle updater, the 2 Playwright MCP servers (idle) and a Chrome window playing a video were open, so the machine met the task's "quiet" definition but was not idle; runs 1 and 4 carry Lighthouse's "slower CPU than expected" warning. Verify dry-run: not run before starting; on 9551885 it would fail at the last step (`<scratchpad>/lh-006` absent; `grep "spec 006" overview.md` already matched T-11 text). (1) Initial JS, T-01 command on a fresh `npm run build --prefix frontend` (Vite 5.4.21, local `frontend/.env` present; check:prerender 180/180): `assets/index-BpZhBasX.js`, no modulepreload → initial JS 100 766 B (= T-07 / T-08); vs spec 005 / T-01 99 845 B: +921 B (+0.92 %); vs spec 000 96 620 B: +4.29 %; headroom to 106 280 B: 5 514 B (5.19 %) ≥ 5 % → DEBT-043 not needed (R-2 closed without debt). Initial CSS `index-DlZ4v0t_.css` 4 678 B gzip. Lazy chunks (Node gzip): CaseStudyContent 9 144 B, PortfolioSection 6 802 B, ProjectStackList 3 599 B, ContactSection 2 137 B, AboutSection 1 625 B; `grep -c CaseStudyContent frontend/dist/index.html` → 0. (2) Home LCP, B-4 method (spec 004 `baseline.md` §1): `npm run preview --prefix frontend -- --port 4173 --strictPort` (PID 2900), `npx -y lighthouse@12.8.2 http://localhost:4173 --form-factor=mobile --only-categories=performance --output=json --output-path=runN.json --quiet --chrome-flags="--headless=new"`, Lighthouse 12.8.2, Chrome 158, 5 runs in a row into `<scratchpad>/lh-006/`. LCP ms / CLS / FCP ms / TBT ms / score: run 1 2822 / 0.000 / 1906 / 396 / 0.84; run 2 1726 / 0.000 / 1651 / 87 / 0.99; run 3 1623 / 0.000 / 1623 / 75 / 0.99; run 4 2045 / 0.000 / 1595 / 129 / 0.97; run 5 1559 / 0.000 / 1559 / 83 / 0.99. LCP element `section#home > div.w-full > div > h1.font-display` in 5 / 5. **Median LCP 1726 ms** (range 1559 … 2822) vs B-4 spec 005 median 2056 ms (−330 ms, no regression) and NFR-001 budget 2500 ms (774 ms, 31.0 % headroom). Run 1 alone is over 2500 ms (a slow-CPU warning run; spec 005 also had one outlier at 2517 ms): DEBT-031 noise, the median passes. CLS 0.000 in 5 / 5. SHA-256 (first 8 hex): run1 026fbffc, run2 436e1613, run3 57618cee, run4 425dce08, run5 a861d995. Preview stopped by PID (`Stop-Process -Id 2900`; port 4173 free after). Verify chain after the edit: exit 0 (fresh build prints `assets/index-BpZhBasX.js 100766`; `grep "spec 006"` 0; LCP sorted [1559, 1623, 1726, 2045, 2822], median ≤ 2500). Docs only: no test, no mutation, no code gates.
- T-13 ✅ 2026-12-08, parent HEAD 7fb9577 (this commit changes `docs/roadmap.md` (row 006 → "Implemented (on merge of PR #19; no `api/` change)", ASM-006-07; DEBT-035 row gains the spec 006 sightings: AboutSection AC-003-08, PortfolioSection AC-001-20, NotFoundPage AC-004-10, CaseStudyPage AC-006-07 (stabilized in T-06b), e2e `modals.spec.ts` AC-004-18; no DEBT-043, since T-12 measured 5.19 % headroom ≥ 5 %), `docs/traceability.md` (FR-013 row → AC-006-01 … AC-006-20 with test files, status "🧪 Tested (spec 006)", AC-006-14 / AC-006-18 manual pending, AC-006-19 follow-up; NFR-001 spec 006 record (median LCP 1726 ms, CLS 0, no AC); NFR-002 + AC-006-12 (100 766 B gzip); NFR-003 + AC-006-08; NFR-004 + AC-006-13; NFR-005 + AC-006-06; NFR-007 / 008 + AC-006-16; new NFR-011 + AC-006-10, NFR-012 + AC-006-08, NFR-013 + AC-006-18 / AC-006-14; FR-019 note AC-006-10), `MEMORY.md` (current status: Spec 006 tasks T-01 … T-13 Implemented, spec Implemented at merge, next T-14 → P-2 → Validate, the T-12 numbers; 49 lines) and this file). Verify dry-run (on 7fb9577): exit 1 at the first step (roadmap row 006 still "Planned") → intended. Verify after the edits: exit 0 (roadmap row 11 matches; FR-013 has AC-006-20; the four NFR blocks hold their AC; MEMORY matches; no added `docs` / `MEMORY.md` line vs `main` matches `article` / `blog`). Docs only: no test, no mutation, no code gates.
- T-14 ✅ 2026-12-08, parent HEAD 67c070b (this commit changes only this file; evidence only, no code). Only agent running; clean tree before. Verify chain run step by step from the repo root (Git Bash, `--prefix frontend`), every step exit 0: `format:check` 6 s ("All matched files use Prettier code style!"); `lint` 39 s (`eslint . --max-warnings 0`, 0 problems); `typecheck` 8 s (`tsc -b`); `npm test` 110 s → 46 files / 514 tests passed (Vitest duration 104.39 s); `build` 16 s (Vite, `assets/index-BpZhBasX.js` 307.25 kB / gzip 100.77 kB, = T-12); `check:prerender` 13 s → 1 file / 180 tests passed; `e2e` 489 s → 113 passed (8.1 m), Playwright `retries: 0`, 0 flaky, 0 failed, 0 re-runs (no DEBT-035 sighting in this run). `git diff --stat main -- frontend/package.json frontend/package-lock.json api` → empty; `git diff --stat origin/main -- api/` → empty (no `api/` change, so no droplet deploy). Import guard (plan §1.1) → exit 0. Verify dry-run: not separately run (regression task; the chain itself is the check). Next: 🚩 P-2 (coordinator push after `gh auth status`), then T-14b.
- T-14b ✅ 2026-12-08, P-2 Linux CI on draft PR #19 (`gh pr view 19 --json isDraft,headRefOid` → `isDraft: true`, head 27382aa2b259bb2d5252c1c551b4c0d4c5400880 = T-14 commit 27382aa): CI run 48205215174 (`gh run view 48205215174` → all jobs ✓): `frontend` success 1m0s (job 147967308475), `api` success 21s (job 147967308680), e2e success 5m44s (job 147967308273); Vercel preview deployment completed and Vercel Preview Comments pass (`gh pr checks 19`; branch alias https://portfolio-git-feat-006-case-studies-hervid2s-projects.vercel.app). e2e job log (`gh api --allow-escape-sequences repos/hervid2/Portfolio/actions/jobs/147967308273/logs`, ANSI stripped): "Running 113 tests using 1 worker" → "113 passed (5.0m)"; 0 failed, 0 skipped, 0 flaky (no "failed" / "flaky" / "skipped" line; `frontend/playwright.config.ts` `retries: 0`, so no test was retried); same 113 as P-1 (T-10b) and the local T-14 run. No code change since P-1 beyond docs (T-11 … T-14).
- T-15 ✅ 2026-12-08, AC-006-18 preview: Hernán, signed in to Vercel, checked the PR #19 preview (https://portfolio-git-feat-006-case-studies-hervid2s-projects.vercel.app, head 27382aa) — `/case-studies/{flyworkflow,slicing-edge}` plus the trailing-slash and `/index.html` variants open the right page with its own tab title, `/case-studies/unknown` shows the not-found page, and the cards' "Read case study" links reach the right page: "revisé el preview, todo bien" (2026-12-08). Unauthenticated `curl` of the preview → 302 (Vercel Authentication, confirms the protection). Agent public-link check (coordinator, 2026-12-08, `curl -s -o /dev/null -w "%{http_code}"`): flyworkflowapp repo 200, README 200, docs/roadmap.md 200, Archify architecture page 200, Slicing-edge-e-commerce repo 200, README 200, docs/engineering/ROADMAP.md 200, CHANGELOG.md 200, https://flyworkflowapp.vercel.app/ 307, https://slicing-edge-e-commerce-web.vercel.app/ 200 (all 2xx / 3xx).
- T-16 ✅ 2026-12-09, AC-006-14 production (PR #19 merged 2026-12-09T02:36Z as `51f5309`, Vercel production deployment `success`; coordinator `curl` on https://portfolio-hernan-cardona.vercel.app): `/case-studies/flyworkflow` 200, `<title>` "FlyWorkFlow case study | Hernán David Cardona", canonical and `og:url` https://portfolio-hernan-cardona.vercel.app/case-studies/flyworkflow; `/case-studies/slicing-edge` 200, "Slicing Edge case study | Hernán David Cardona", canonical and `og:url` …/case-studies/slicing-edge; `/case-studies/flyworkflow/` 200 and `/case-studies/slicing-edge/index.html` 200; `/case-studies/unknown` 404, `/case-studies/FlyWorkFlow` 404, `/case-studies` 404; `/` 200 with `href="/case-studies/flyworkflow"` and `href="/case-studies/slicing-edge"`; the FlyWorkFlow page HTML contains "Uploads never pass through the API" (pre-rendered text). Source / project links: the T-15 loop (10 URLs, 200 / 307, 2026-12-08). This also closes V-01 by Hernán's G-Merge decision (a) (2026-12-08): canonical and 404 are proven here.
