# Plan — Spec 006
Spec: `specs/006-case-studies/spec.md` v1.0 (Approved, G-Spec 2026-12-07, Hernán) · Planned:
2026-12-07 · Status: Approved (G-Plan 2026-12-07, Hernán; D-1 … D-6 (a)) · Branch: `feat/006-case-studies` at `18759e9` ·
Clarifications: `clarifications.md` (CL-01 … CL-27, all applied in spec v0.4) · Content:
`content-draft.md` v0.4 (EN + ES approved by Hernán 2026-12-07)

Code read for this plan (read-only, at `18759e9`): `frontend/{package.json,vite.config.ts,
vitest.prerender.config.ts,tsconfig.json,tsconfig.e2e.json,playwright.config.ts,eslint.config.js}`,
`src/{main,entry-server,routeComponents,App,NotFoundPage}.tsx`, `src/prerender.ts`,
`src/data/{routes,routes.test,projects}.ts`, `src/utils/{prerenderContent,prerenderTemplate,
prerenderOutput.check}.ts`, `src/context/LanguageContext.tsx`, `src/types/{i18n,project}.ts`,
`src/i18n/{en,headCopy.test}.ts`, `src/components/layout/{RouteHead,Navbar}.tsx`,
`src/components/ui/{ProjectCard,ProjectCardBody,ProjectCardActions,ProjectLink,ProjectKindLabel,
ProjectStackList}.tsx`, `src/components/ui/ProjectCard.test.tsx`, `src/entry-server.test.tsx`,
`e2e/{hydration,axe,notFound,modals}.spec.ts`, `e2e/support/{consoleGuard,storage,axe,contrast}.ts`,
and Vite 5.4.21 preview internals (`frontend/node_modules/vite/dist/node/chunks/dep-BK3b2jBa.js`:
`previewServer` sirv options, `toAssume`, `viaLocal`, `htmlFallbackMiddleware`, `shouldServeFile`).

## 0. Baselines and checks (sdd-plan step 4; measured 2026-12-07 on `18759e9`)
The planner's shell is read-only: no build was run. `frontend/dist/` was built 2026-12-06 23:21
(local `.env` present); the only later frontend commit is `3c4d4e9` (T-16a of spec 005, test
files only), so `dist/` matches the product code of `18759e9`. T-01 re-measures B-1 on a fresh
build with the same method.

| # | What the spec judges | Method | Today | Verdict |
|---|---|---|---|---|
| B-1 | Initial JS of `/` (AC-006-12, NFR-002) | gzip (Node `zlib.gzipSync`) of every `script[type=module][src]` and `link[rel=modulepreload][href]` in `dist/index.html` — the `prerenderOutput.check.ts` method | `assets/index-C0j4-0vG.js` **99 845 B**; no `modulepreload` link. Spec 005 value 99.85 kB (`specs/005-link-preview-seo/validation.md:59`, CI build). Budget 106 280 B (spec 000 baseline 96.62 kB + 10 %, `prerenderOutput.check.ts:36`); headroom **6 435 B (6.05 %)**; growth vs spec 000: +3.34 % | Pass. Not thin today (> 5 %), but this spec adds entry bytes (§1.1): projected ≈ 100.9–101.1 kB, headroom ≈ 5 % → risk R-2, re-measured in T-12 |
| B-2 | Size of both case study records (CL-07) | Clarifications measurement on the draft (source tags stripped) | EN 3 932 B + ES 4 408 B = **7 847 B gzip** | A static import would exceed the 6 435 B headroom: the lazy chunk is required (F-6) |
| B-3 | Lazy chunks today (AC-004-16 pattern) | `ls dist/assets/*.js` + gzip | `PortfolioSection` 9 882 B, `AboutSection` 1 624 B, `ContactSection` 2 137 B gzip; none referenced by `dist/index.html` | The case study chunk follows the same check (AC-006-12) |
| B-4 | Home LCP (NFR-001 "must not regress"; no AC of this spec) | Spec 004 `baseline.md` §1 command (Lighthouse 12.8.2 mobile, 5 runs, preview on 4173) | Spec 005 T-14 on `1be74cc`: 2056 / 2042 / 2115 / 2517 / 2044 ms, **median 2056 ms** (budget 2500, 17.8 % headroom), LCP element hero `h1` 5 / 5 | Pass. The card link adds no home critical-path code beyond ≈ 1 kB of entry JS; re-measured in T-12 for the record |
| B-5 | Built-preview routing of the new URLs (AC-006-04, -07, -09, -20 run on the preview) | Read Vite 5.4.21 preview code: sirv with `extensions: []` and `shouldServe` (case check on case-insensitive FS); `toAssume` tries `<path>` and `<path>/index` with no `.html`; `viaLocal` skips directories; then `htmlFallbackMiddleware` (SPA) rewrites to `/index.html`. The repo's `notFoundPreviewPlugin` runs first: `hasDistFile` accepts `<path>/index.html` and calls `next()` | (1) `/case-studies/<slug>` → **home `index.html`, 200** (SPA fallback); (2) `/case-studies/<slug>/` → rewritten to `…/index.html` (works); (3) `/…/index.html` → served (works); (4) `/case-studies`, `/case-studies/` → plugin 404 (works); (5) `/case-studies/FlyWorkFlow` on Windows → `hasDistFile` true (NTFS is case-insensitive), sirv refuses the wrong case, SPA fallback → **home, 200**; on Linux → 404 | (1) and (5) fail AC-006-04 / AC-006-20 on the preview as it is: the plugin needs a fix (§1.4, D-3). Confirmed red-first in T-08 |
| B-6 | Fonts actually loaded; 360 px layout (retro spec 004 H-8, DEBT-033) | Spec 005 B-5 (Playwright, CDP `CSS.getPlatformFontsForNode`); `frontend/index.html` unchanged since | No web font loaded: headings and body render Segoe UI on Windows, DejaVu Sans on Linux CI | The wide-font 360 px guard (`hydration.spec.ts`, AC-004-11 (g)) gains both case study routes (AC-006-08); paragraphs and source labels get `break-words` |
| B-7 | Reachability for M ACs and production | `curl -s -o /dev/null -w "%{http_code}"` | `https://portfolio-hernan-cardona.vercel.app/` 200; `/case-studies/flyworkflow` 404 (expected before merge). Vercel previews are behind Vercel Authentication (MEMORY) | AC-006-18 needs Hernán signed in (D-6); AC-006-14 runs on production after merge (agent) |
| B-8 | Source and project URLs (US-05, AC-006-14, AC-006-18) | `gh api repos/hervid2/<repo> --jq .default_branch`; `gh api …/contents/<path> --jq .html_url`; `curl` | Default branch `main` for both repos. 200: `github.com/hervid2/flyworkflowapp` (+ `blob/main/README.md`, `blob/main/docs/roadmap.md`), `github.com/hervid2/Slicing-edge-e-commerce` (+ `blob/main/README.md`, `blob/main/docs/engineering/ROADMAP.md`, `blob/main/CHANGELOG.md`), `hervid2.github.io/flyworkflowapp/architecture/flyworkflow.html`; demos: `flyworkflowapp.vercel.app` 307, `slicing-edge-e-commerce-web.vercel.app` 200 | All 2xx / 3xx today |
| B-9 | Copy lengths (AC-006-01, `headCopy.test.ts`) | Clarifications (Node, NFC), spec §7 | Summaries EN 142 / 143, ES 153 / 155; H-CS titles EN 45 / 46, ES 53 / 54 | Within 160 / 60; enforced by tests (T-02, T-06) |

## 1. Technical approach (and discarded alternatives)

### 1.1 Lazy chunk and hydration (CL-07, F-6 — the main risk)
**Chosen: a `React.lazy` content component inside a `Suspense` boundary of an eagerly loaded page
shell — the same mechanism the three home sections use today (AC-004-09, AC-004-16).**
- `frontend/src/CaseStudyPage.tsx` (new, default export, in the entry chunk): renders
  `<RouteHead routeId={CASE_STUDY_ROUTE_IDS[slug]} />`, then `<MotionConfig reducedMotion="user">`
  around `Navbar variant="minimal"`, a `<Suspense>` whose fallback is the K-09 loading text (as in
  `App.tsx`), and `Footer`. Inside the boundary: `CaseStudyContent`, declared as
  `lazy(() => import("@/components/sections/CaseStudyContent").then((m) => ({ default:
  m.CaseStudyContent })))`. The shell imports nothing new beyond `RouteHead`, `Navbar`, `Footer`,
  `MotionConfig` and `routes.ts`, all already in the entry chunk.
- `frontend/src/components/sections/CaseStudyContent.tsx` (new, the lazy chunk root): the only
  client module that imports `data/caseStudies.ts` (and `data/projects.ts`); it renders `<main>`
  with the header, the five sections, the sources and the back link.
- **Server:** `renderElementToHtml` already pipes only in `onAllReady`, so the lazy content is in
  the markup and no fallback is written (AC-004-06 runs on every `ROUTES` entry).
- **Client:** `hydrateRoot` hydrates the shell; the boundary's content stays as server HTML (a
  dehydrated Suspense boundary) until the chunk arrives, then hydrates — no mismatch, no fallback.
  A stored `es` is applied by `LanguageProvider` inside `startTransition`, so the dehydrated
  boundary waits for its chunk instead of switching to client rendering (the AC-004-09 rule).
  The shell (navbar language / theme buttons) is interactive at once; the content holds only
  plain anchors, which work before hydration (E2).
- **Proof of no mismatch:** (1) U — `CaseStudyPage.test.tsx` renders the route with
  `renderRoute`, puts the HTML in a container, seeds `portfolio-language=es`, calls `hydrateRoot`
  with an `onRecoverableError` spy and a `console.error` spy, waits for the ES H1: both spies
  uncalled; (2) E — `caseStudyHydration.spec.ts` holds the `CaseStudyContent-*.js` request until
  500 ms after the shell hydrates (the `hydration.spec.ts` method), tags the pre-rendered `h1`,
  releases, then asserts ES text, the same `h1` node, "Loading…" never visible, and no
  `pageerror` / console error (React #418 / #423 / #425 included, `consoleGuard`).
- **Proof that `dist/index.html` does not reference the chunk (AC-006-12):** the content check
  finds exactly one `CaseStudyContent-*.js`, absent from `dist/index.html`; and for each record an
  ASCII probe of its first problem paragraph (first run of ≥ 20 chars of `[A-Za-z0-9 ,.]`, so
  esbuild's escaping of non-ASCII cannot hide it) is in none of the initial scripts and in exactly
  one non-initial chunk. An e2e test also asserts that loading `/` requests no
  `CaseStudyContent-*.js`.
- **Guard against leaks into other chunks:** only `CaseStudyContent.tsx`, `prerenderContent.ts`
  (check-only) and tests may import `@/data/caseStudies`; the card link uses `toCaseStudyPath`
  from `routes.ts`. Otherwise the 7.8 kB of text would ride in the `PortfolioSection` chunk on
  every home visit (T-04 / T-06 verify greps).
- **Entry growth (R-2):** the `caseStudy` dictionary group (CS-01 … CS-09) and the four head
  entries (forced by `head: Record<AppRouteId, …>`, spec 005) live in `en.ts` / `es.ts`, plus two
  route entries, the shell and two wrappers: ≈ 1.0–1.2 kB gzip (estimate; measured in T-07, T-12).

*Discarded:*
- **(b) Load the chunk before `hydrateRoot`** (`main.tsx` awaits a per-route loader, no Suspense):
  `main.tsx`, `entry-server.tsx` and `ROUTE_COMPONENTS` become async-aware, and *all* hydration
  (including the navbar) waits for the chunk round-trip; top-level `await` is unavailable (client
  target es2020, the reason `prerender.ts` uses `.catch`). More new code for no gain over (a).
- **(b′) Same as (b) plus a `modulepreload` link in the case study HTML** (needs `build.manifest`
  and a chunk lookup in `prerender.ts`): only saves one round-trip before the content hydrates;
  the content is static text and anchors, readable at first paint. Not worth the pipeline change.
- **(c) A second Vite HTML entry per case study** (multi-page build): a second template, a second
  client entry and a different pre-render input; far beyond the §8.2 "two minimal changes".
- **(d) Static import with smaller data:** B-2 shows the records alone exceed the headroom.
- **(e) Fetch the records as JSON at runtime:** the client would need the data before hydration
  (inline JSON or a mismatch), duplicating the text in each page.
- **(f) Whole page lazy (shell included):** works too, but the navbar stays dehydrated until the
  chunk arrives; (a) costs nothing extra because the shell modules are already in the entry chunk.

### 1.2 Routes and pre-render pipeline (US-04, CL-18, CL-19)
- `data/routes.ts`: `AppRouteId` gains `"caseStudyFlyworkflow" | "caseStudySlicingEdge"` (names
  fixed here, §6 of the spec). Two `ShareableRoute` entries: `path` `/case-studies/<slug>`,
  `outputFile` `case-studies/<slug>/index.html`, `preview` = the home values (`OG_IMAGE_PATH`,
  `OG_IMAGE_ALT`, ASM-006-05). New exports: `CASE_STUDY_ROUTE_IDS: Readonly<Record<CaseStudySlug,
  AppRouteId>>`, `toCaseStudyPath(slug)` and `findCaseStudySlug(routeId)` (inverse, `null` for
  other ids). The "pipeline does not change" comment is corrected. Only a type import from
  `types/caseStudy.ts`, so the module stays React-free and data-free.
- `routeComponents.tsx`: two named wrappers (`FlyworkflowCaseStudyRoute`,
  `SlicingEdgeCaseStudyRoute`) that render `<CaseStudyPage slug="…" />`; `main.tsx` and
  `entry-server.tsx` do not change (`readRouteId` accepts any key of `ROUTE_COMPONENTS`).
- `prerender.ts`: `await mkdir(dirname(target), { recursive: true })` before `writeFile` (CL-19);
  asset URLs are already absolute (`/assets/…`), so nested files resolve them.
- `utils/prerenderContent.ts`: `getPrimaryText` gains a case-study branch through
  `findCaseStudySlug`: EN title, summary, CS-09, the CS-02 … CS-08 labels, every paragraph of
  problem / role / result, every decision and mistake title and paragraph, every source label.
- *Discarded:* `outputFile` `case-studies/<slug>.html` (needs `cleanUrls` in a `vercel.json`, a
  Vercel config change; F-7). *Discarded:* one route id with a slug parameter: `AppRouteId` keys
  the head copy and `data-route`; one id per page keeps both typed.

### 1.3 Card action (US-03, CL-04, CL-16)
`Project.caseStudySlug?: CaseStudySlug`; `projects.ts` sets `flyworkflow` and `slicing-edge`.
`components/ui/CaseStudyLink.tsx` (new): a plain `<a href={toCaseStudyPath(slug)}>` (same tab, no
`target`), classes of the neutral card link (`INTERACTIVE_BASE_CLASSES` + border / text tokens +
the accent hover, as `ProjectLink`) with the same `whileHover` lift (`motion.a`, `HOVER_SPRING`);
visible text CS-01, then `<span className="sr-only">, {projectTitle}</span>` (CS-10). No
`aria-label`. The ", " separator is the same in EN and ES (spec §7 CS-10), so it is markup, not a
dictionary key. `ProjectCardActions` renders it last, only when `caseStudySlug` is set.

### 1.4 Built preview behaves like Vercel (B-5, D-3)
`vite.config.ts` `notFoundPreviewPlugin` (preview only; `npm run dev` and the build unaffected):
- `hasDistFile` becomes case-exact: each path segment under `dist/` must appear verbatim in
  `readdirSync` of its parent (Vite's own `hasCorrectCase` approach), so `/case-studies/FlyWorkFlow`
  is 404 on Windows as on Linux and Vercel.
- An HTML request (`GET` / `HEAD`, `Accept` includes `text/html`) for a path with no extension
  whose `<path>/index.html` exists is rewritten to `<path>/index.html` (query kept) before sirv,
  as Vercel serves a directory index without `cleanUrls`. Unknown paths keep the 404 behavior.
- Split into small helpers (≤ 40 lines each), JSDoc on each.
*Discarded:* card `href` with a trailing slash (contradicts AC-006-03 and the canonical);
e2e on trailing-slash URLs only (the card click would still open home); a platform-conditional
test (forbidden pattern, AC-005-11).

### 1.5 Page UI (US-02, CL-06, CL-17, CL-21)
See §5. No entry animation, no `initial` / `whileInView`, no `motion` import in the new content
files (only the reused `ProjectLink` / `ProjectStackList` keep their hover lift). Plain text only:
paragraphs are `<p>` per array item; no `dangerouslySetInnerHTML` (CL-14).

### 1.6 Content (US-01, US-05, AC-006-17)
`data/caseStudies.ts` copies `content-draft.md` v0.4 §1–§3 verbatim with source tags (`[FW-R]`,
`[H]`, `[CV]`, …) and backticks removed and each paragraph one array item; numbered decision /
mistake headings become `title`. Sources (labels verbatim from the draft's "Sources" / "Fuentes"
lines, D-4; URLs from B-8):
- FlyWorkFlow: repository `https://github.com/hervid2/flyworkflowapp`; README `…/blob/main/README.md`;
  roadmap (docs/roadmap.md) `…/blob/main/docs/roadmap.md`; interactive architecture page
  `https://hervid2.github.io/flyworkflowapp/architecture/flyworkflow.html` (OQ-006-04 (a)).
- Slicing Edge: repository `https://github.com/hervid2/Slicing-edge-e-commerce`; README
  `…/blob/main/README.md`; roadmap (docs/engineering/ROADMAP.md) `…/blob/main/docs/engineering/
  ROADMAP.md`; changelog `…/blob/main/CHANGELOG.md`.
AC-006-17 one-time comparison (T-02): a scratchpad Node script (not committed) extracts each
draft paragraph (tags and backticks stripped, whitespace collapsed) and compares it with the
records; its output and SHA-256 go into `tasks.md` Evidence.
`summary` and the head description (D-1 (a)): the same literal in `caseStudies.ts` and in
`head.<id>.description`; `headCopy.test.ts` asserts equality per language, so they cannot drift.

### 1.7 Docs (AC-006-15, D-5)
Glossary (case study link, `Project.caseStudySlug`, case study source, route ids in "Route /
route table"); domain model `CaseStudy` to the spec §6 shape, "(new)" removed; ui-brief UI-05 row
(spec 006 layout); `docs/architecture/overview.md` (nested output files and `mkdir`, the lazy
content of a route, the preview rewrite, the bundle row of spec 006); traceability; roadmap row
006 → Implemented; MEMORY.

## 2. Files to create / modify
Every file any task may touch. Anything else → stop and ask Hernán (coordinator Procedure 5).

| Path | Action | Reason |
|---|---|---|
| `frontend/src/types/caseStudy.ts` | create | `CaseStudySlug`, `CaseStudy` and its parts (§4) |
| `frontend/src/data/caseStudies.ts` | create | The two records (US-01, §1.6); `findCaseStudy` |
| `frontend/src/data/caseStudies.test.ts` | create | AC-006-01, NFR-006 `@ts-expect-error` fixture |
| `frontend/src/types/i18n.ts` | modify | `caseStudy` group (CS-01 … CS-09) |
| `frontend/src/i18n/en.ts`, `frontend/src/i18n/es.ts` | modify | `caseStudy` group; `head.caseStudyFlyworkflow`, `head.caseStudySlicingEdge` (H-CS-01 … 04) |
| `frontend/src/i18n/caseStudyCopy.test.ts` | create | CS-01 … CS-09 exact EN / ES (spec §7) |
| `frontend/src/i18n/headCopy.test.ts` | modify | H-CS-01 … 04 exact; description = `summary` (D-1) |
| `frontend/src/types/project.ts` | modify | `caseStudySlug?: CaseStudySlug` |
| `frontend/src/data/projects.ts` | modify | `caseStudySlug` on FlyWorkFlow and Slicing Edge |
| `frontend/src/data/projects.test.ts` | modify | AC-006-02 |
| `frontend/src/data/routes.ts` | modify | Ids, entries, `CASE_STUDY_ROUTE_IDS`, `toCaseStudyPath`, `findCaseStudySlug` (§1.2) |
| `frontend/src/data/routes.test.ts` | modify | AC-004-01 table, AC-006 route entries, helpers |
| `frontend/tsconfig.e2e.json` | modify | `include` + `src/types/caseStudy.ts` (routes import, TS6307), `src/data/caseStudies.ts`, `src/data/projects.ts`, `src/types/project.ts` (e2e expected copy) |
| `frontend/src/components/ui/CaseStudyLink.tsx` (+ `.test.tsx`) | create | Card action (§1.3), AC-006-03 |
| `frontend/src/components/ui/ProjectCardActions.tsx` | modify | Render `CaseStudyLink` when `caseStudySlug` is set |
| `frontend/src/components/ui/ProjectCard.test.tsx` | modify | AC-006-03 (card with / without slug, EN / ES) |
| `frontend/src/components/sections/CaseStudyContent.tsx` (+ `.test.tsx`) | create | Lazy content root (§1.1, §5); AC-006-05, AC-006-10 |
| `frontend/src/components/ui/CaseStudyHeader.tsx` | create | H1, CS-09, summary, kind, stack, links |
| `frontend/src/components/ui/CaseStudySection.tsx` | create | `<section>` + `<h2>` + paragraphs |
| `frontend/src/components/ui/CaseStudyItemList.tsx` | create | `<ol>` of `<h3>` + paragraphs (decisions, mistakes) |
| `frontend/src/components/ui/CaseStudySources.tsx` | create | `<h2>` CS-07 + external links list |
| `frontend/src/CaseStudyPage.tsx` (+ `.test.tsx`) | create | Shell + Suspense + lazy content (§1.1); AC-006-05 (page), AC-006-07 (U hydration) |
| `frontend/src/routeComponents.tsx` | modify | Two wrappers |
| `frontend/src/prerender.ts` | modify | `mkdir` of the parent folder (CL-19) |
| `frontend/src/utils/prerenderContent.ts` (+ `.test.ts`) | modify | Case-study primary text (CL-19) |
| `frontend/src/entry-server.test.tsx` | modify | `renderRoute` of both case studies: text, no fallback, head |
| `frontend/src/utils/prerenderOutput.check.ts` | modify | AC-006-06 (lang, opacity, og:image), AC-006-12 (chunk, probes, budget naming) |
| `frontend/vite.config.ts` | modify | Preview plugin: directory index rewrite, case-exact (§1.4) |
| `frontend/e2e/caseStudies.spec.ts` | create | AC-006-04, -08 (overflow), -09, -11, -20; home requests no case study chunk |
| `frontend/e2e/caseStudyHydration.spec.ts` | create | AC-006-07, AC-006-13 |
| `frontend/e2e/support/hydration.ts` | create | `holdModules`, `waitForHydration` moved out of `hydration.spec.ts` (shared) |
| `frontend/e2e/hydration.spec.ts` | modify | Import the moved helpers; wide-font routes + case studies (AC-006-08) |
| `frontend/e2e/axe.spec.ts` | modify | Both case study routes (AC-006-08) |
| `docs/glossary.md` | modify | AC-006-15 terms |
| `docs/domain/model.md` | modify | `CaseStudy` §6 shape; `caseStudySlug` not "new" |
| `docs/ux/ui-brief.md` | modify | UI-05 row |
| `docs/architecture/overview.md` | modify | Pipeline + bundle row (D-5) |
| `docs/traceability.md` | modify | FR-013, NFR rows |
| `docs/roadmap.md` | modify | Row 006 → Implemented; DEBT-043 only if T-12 headroom < 5 % (R-2) |
| `MEMORY.md` | modify | Spec 006 status (AC-006-15; the coordinator may do it with /memory) |
| `specs/006-case-studies/plan.md`, `tasks.md` | create / update | This plan; task evidence |
| `specs/006-case-studies/validation.md` | create (validation phase; AC-006-14 after merge) | Evidence |

Not touched: `frontend/src/main.tsx`, `entry-server.tsx`, `App.tsx`, `NotFoundPage.tsx`,
`components/layout/{RouteHead,Navbar,NavbarControls,Footer}.tsx`, `utils/prerenderTemplate.ts`,
`frontend/index.html`, `frontend/package.json` / `package-lock.json`, `playwright.config.ts`,
`.github/workflows/ci.yml`, any `api/` file, `vercel.json` (none exists; F-7),
`docs/constitution.md` (spec §5).

## 3. Data changes and migrations (with rollback strategy)
No database, no `api/` change, no migration. Front-end static data only: `CaseStudy` records,
`Project.caseStudySlug`, two route entries, dictionary keys. Rollback: revert the task commits;
Vercel redeploys the previous build (the new URLs then answer 404, as today).

## 4. Contracts (API, events, interfaces)
```ts
// types/caseStudy.ts
export type CaseStudySlug = "flyworkflow" | "slicing-edge";
export interface LocalizedText { en: string; es: string }
export interface LocalizedParagraphs { en: string[]; es: string[] }
export interface CaseStudyItem { title: LocalizedText; body: LocalizedParagraphs }
export interface CaseStudySource { label: LocalizedText; url: string }
export interface CaseStudy {
  slug: CaseStudySlug; projectId: string; title: LocalizedText; summary: LocalizedText;
  problem: LocalizedParagraphs; role: LocalizedParagraphs; decisions: CaseStudyItem[];
  mistakes: CaseStudyItem[]; result: LocalizedParagraphs; sources: CaseStudySource[];
}
// data/caseStudies.ts
export const caseStudies: readonly CaseStudy[];
export function findCaseStudy(slug: CaseStudySlug): CaseStudy; // throws on an unknown slug
// types/project.ts
caseStudySlug?: CaseStudySlug;
// data/routes.ts
export type AppRouteId = "home" | "notFound" | "caseStudyFlyworkflow" | "caseStudySlicingEdge";
export const CASE_STUDY_ROUTE_IDS: Readonly<Record<CaseStudySlug, AppRouteId>>;
export function toCaseStudyPath(slug: CaseStudySlug): string; // "/case-studies/<slug>"
export function findCaseStudySlug(routeId: AppRouteId): CaseStudySlug | null;
// types/i18n.ts
caseStudy: { readCaseStudy; eyebrow; problem; role; decisions; mistakes; result; sources;
  backToProjects: string };            // CS-01, CS-09, CS-02 … CS-08
// CaseStudyPage.tsx (default)         props { slug: CaseStudySlug }
// components/sections/CaseStudyContent.tsx  export function CaseStudyContent({ slug })
// components/ui/CaseStudyLink.tsx     export function CaseStudyLink({ slug, projectTitle, label })
```
Output files: `dist/case-studies/flyworkflow/index.html`, `dist/case-studies/slicing-edge/index.html`
(`data-route` = route id). Head contract: spec 005 AC-005-02 per shareable route.

## 5. UI components
UI-05, mobile-first, tokens only (`ui-tokens-motion`), no new token or palette:
- **Shell (`CaseStudyPage`):** `div.min-h-screen bg-surface-base text-text-primary` → `Navbar
  variant="minimal"` → Suspense(content) → `Footer` (as `NotFoundPage`). No skip link (DEBT-041).
- **`CaseStudyContent`:** `<main className="mx-auto w-full max-w-3xl px-5 py-16 md:px-8 md:py-24">`
  (`max-w-3xl` ≈ 48 rem, as `NotFoundPage`: ~70–80 characters per line).
- **`CaseStudyHeader`:** CS-09 eyebrow (`text-sm font-semibold text-accent-cyan`, placed above the
  H1 — the spec does not place CS-09; this is the plan's choice), `h1.section-title` (`title`),
  summary `p` (`text-lg text-text-secondary`), `ProjectKindLabel`, `ProjectStackList`, then
  `ProjectLink` Live demo and Code (`target="_blank"`, `rel="noopener noreferrer"`). No video
  button, no credentials (A5, OQ-006-05).
- **`CaseStudySection`:** `<section aria-labelledby>` + `<h2>` (`font-display text-2xl
  font-semibold`) + paragraphs (`mt-4 break-words leading-relaxed text-text-secondary`).
- **`CaseStudyItemList`:** inside its section, `<ol>`; each `<li>` has an `<h3>` (`text-lg
  font-semibold text-text-primary`) and its paragraphs.
- **`CaseStudySources`:** `<h2>` CS-07 and a `<ul>` of external links (label in the active
  language, `target="_blank"`, `rel="noopener noreferrer"`, `break-words`, accent underline on
  hover / focus).
- **Back link:** `<a href="/#portfolio" className="btn-secondary mt-12">` CS-08.
Order in `<main>`: header, Problem, My role, Decisions and why (`<ol>`), Mistakes and how I solved
them (`<ol>`), Result, Sources, back link. One `<h1>` per page (the layout has no heading).
States: none of its own (static); unknown slug = existing 404 page (E1).
Browser checks per UI task: preview, EN / ES, dark / light, 360 / 1280 px (AGENTS.md).

## 6. Testing strategy (unit, integration, e2e) mapped to each AC
| AC | Test | Type | Task |
|---|---|---|---|
| AC-006-01 | `data/caseStudies.test.ts`: every field EN + ES non-empty, paragraph arrays ≥ 1 non-empty, 3–5 decisions, 2–4 mistakes, `summary` ≤ 160 NFC, `https://` sources, plain text (no backtick, `**`, source tag); `@ts-expect-error` fixture without `es` + `npm run typecheck` | U + typecheck | T-02 |
| AC-006-02 | `data/projects.test.ts`: the two projects' slugs resolve to a case study with their `projectId`; the other two have none; every case study is referenced by one project | U | T-04 |
| AC-006-03 | `CaseStudyLink.test.tsx` (visible text, `href`, no `aria-label`, name starts with CS-01 and contains `Project.title`, EN / ES), `ProjectCard.test.tsx` (card with / without slug) | U | T-04 |
| AC-006-04 | `e2e/caseStudies.spec.ts`: both cards, 360 / 1280, click and focus + Enter → URL and H1 | E | T-08 |
| AC-006-05 | `CaseStudyContent.test.tsx` (h2 order EN / ES, `<ol>` + `<h3>`, Sources h2, back link `href`), `CaseStudyPage.test.tsx` (exactly one `<h1>` with the layout) | U | T-05, T-06 |
| AC-006-06 | `prerenderOutput.check.ts`: generic per-route checks (AC-004-02 `data-route`, AC-004-05 full EN text via `getPrimaryText`, AC-004-30 title / description, AC-005-02 canonical / `og:url` / tags) + new AC-006-06 describe (`<html lang="en">`, `og:image` = the general image, no inline `opacity: 0` in `#root main` or its ancestors); `entry-server.test.tsx` (server markup and head) | B + U | T-06, T-07 |
| AC-006-07 | `CaseStudyPage.test.tsx` (`hydrateRoot` of server HTML, ES stored: no recoverable error, no `console.error`); `e2e/caseStudyHydration.spec.ts` (held chunk, ES text + `document.title`, same `h1` node, no fallback, EN switch without reload, console guard) | U + E | T-06, T-09 |
| AC-006-08 | `e2e/axe.spec.ts` (+2 routes × 2 themes × 2 languages × 2 viewports); `e2e/caseStudies.spec.ts` (no overflow at 360 EN / ES; home ES 360 with the card action); `e2e/hydration.spec.ts` wide-font routes | E | T-08, T-10 |
| AC-006-09 | `e2e/caseStudies.spec.ts`: back link → `/`, `#portfolio`, section top in viewport after home hydrates; brand link → `/` | E | T-08 |
| AC-006-10 | `CaseStudyContent.test.tsx`: every external link `target` / `rel`; no credential username / password of the project in the page text | U | T-05 |
| AC-006-11 | `e2e/caseStudies.spec.ts`: `/case-studies/unknown` → 404 + NF-02 heading | E | T-08 |
| AC-006-12 | `prerenderOutput.check.ts`: one `CaseStudyContent-*.js` not in `index.html`; record probes outside initial JS, inside one lazy chunk; budget test (describe renamed to include AC-006-12); e2e: `/` requests no case study chunk; value recorded vs spec 005 (T-07, T-12, overview row) | B + E | T-07, T-08, T-12 |
| AC-006-13 | `e2e/caseStudyHydration.spec.ts`: reduced motion, fixed scroll path, no `translateY ≠ 0` / `opacity: 0` in view | E | T-09 |
| AC-006-14 | Production `curl` + link checks after merge | M | T-16 |
| AC-006-15 | Doc greps (glossary, model, ui-brief, traceability, roadmap, MEMORY, forbidden synonyms) | B | T-11, T-13 |
| AC-006-16 | The five `--prefix frontend` commands on every task; CI `frontend` | B | every task, T-14 |
| AC-006-17 | Approval copied into `tasks.md`; one-time draft ↔ data comparison | M | T-02 |
| AC-006-18 | Vercel preview checks (Hernán signed in) + agent `curl` of links | M | T-15 |
| AC-006-19 | Follow-up on / after 2027-01-20 (not a G-Merge item) | M | T-17 |
| AC-006-20 | `e2e/caseStudies.spec.ts`: `/…/` and `/…/index.html` same H1; `/case-studies`, `/case-studies/`, `/case-studies/FlyWorkFlow` → not-found page | E | T-08 |

Mutation spot-checks (revert by the inverse edit; `git checkout -- <file>` only on a file clean
before the mutation, `testing-conventions` rule 11): drop a decision → AC-006-01 red; summary
> 160 → red; `http://` source → red; remove FlyWorkFlow's slug → AC-006-02 red; add an
`aria-label` → AC-006-03 red; swap Problem / My role → AC-006-05 red; drop `rel` on a source →
AC-006-10 red; render the H1 from `typeof window === "undefined" ? en : es` → AC-006-07 U and E
red (#418); static import of `CaseStudyContent` in `CaseStudyPage` → AC-006-12 red; inline
`style={{ opacity: 0 }}` on a section → AC-006-06 red; inline `translateY(8px)` on an `h2` →
AC-006-13 red; remove the preview rewrite → AC-006-04 / -20 red; remove `mkdir` → build fails
with ENOENT; remove the case-study branch of `getPrimaryText` → AC-004-05 red on both files;
`whitespace-nowrap` on the sources list → wide-font overflow red.

## 7. New dependencies (justification per Art. 10)
None, runtime or dev. `React.lazy` / `Suspense` (React 18.3), `motion` 13, `react-helmet-async`
2, Vitest 3, Testing Library and Playwright 1.65.1 are already present; Node `fs` covers the
preview fix. No `npm install` in any task; `git diff main -- frontend/package.json
frontend/package-lock.json` stays empty (T-14).

## 8. Risks and mitigations
| ID | Risk | Mitigation |
|---|---|---|
| R-1 | Lazy-route hydration mismatch or client-render fallback (CL-07), e.g. with a stored ES | Same mechanism as the home sections (AC-004-09); U hydration test + e2e with the chunk held; mutation proves both go red |
| R-2 | **Thin JS headroom after the change:** today 6.05 %; projected ≈ 5 % (≈ 101 kB of 106.28 kB) | Text of the records stays in the lazy chunk (import guard); T-07 and T-12 measure; if headroom < 5 %, T-13 records **DEBT-043** (initial JS headroom) and the G-Merge summary flags it |
| R-3 | Preview ≠ Vercel for directory URLs and case (B-5) | Plugin fix (§1.4) red-first in T-08; Vercel side checked by AC-006-18 before merge and AC-006-14 after |
| R-4 | Vercel does not serve `/case-studies/<slug>` from `…/index.html` as assumed (CL-18) | AC-006-18 on the PR preview catches it before merge; fallback (Hernán's call): `vercel.json` `cleanUrls` / `trailingSlash` — a Vercel config change he applies |
| R-5 | Linux CI layout / font differences at 360 px (DEBT-033) | Wide-font guard on both routes; `break-words`; Linux e2e at P-1 and P-2 before validation (MEMORY) |
| R-6 | Shared chunk naming: `projects.ts` and the card UI become a chunk shared by `PortfolioSection` and `CaseStudyContent` | No index.html reference (dynamic deps only); AC-004-16 still finds one `PortfolioSection-*.js`; T-06 lists `dist/assets/*.js` in Evidence |
| R-7 | Copy drift between draft and data, or summary vs head description | AC-006-17 comparison (T-02); D-1 equality test |
| R-8 | Title I.1 exception (spec R-1, Slicing Edge assistant) | Not a G-Merge item; T-17 / OF-5 on or after 2027-01-20 |
| R-9 | Vercel preview behind authentication (MEMORY) | D-6: Hernán opens it signed in; agent checks public links; production check after merge |
| R-10 | Parallel agents break `node_modules` and skew timings (MEMORY) | One writer at a time; T-12 on a quiet machine |
| R-11 | `cancel-in-progress` cancels a CI run on a new push | Wait for a run to finish before the next push; cancelled runs do not count |

## 9. New or affected ADRs
None new. ADR-0003 (Option C) is used as designed: one route-table entry and one component map
entry per page; the two changes (`mkdir`, content-check branch) are the ones §8.2 of the spec
allows, and the lazy route content reuses the existing Suspense hydration rule. The preview-only
plugin change does not affect production. `docs/architecture/overview.md` is updated (D-5).

## 10. Decisions for G-Plan (Hernán)
| ID | Decision | Options | Recommended |
|---|---|---|---|
| D-1 | Where the `summary` / head-description text lives | (a) the same literal in `caseStudies.ts` and in `head.<id>.description`, with a test that they are equal; (b) the data `summary` references the dictionary value (one literal; the data module then imports the dictionaries) | (a): data stays free of UI imports, each chunk boundary stays obvious, and the test stops drift |
| D-2 | Draft-PR point for Linux CI e2e (coordinator §4, MEMORY) | (a) **P-1 after T-10** (all e2e in place): the coordinator runs `gh auth status`, pushes `feat/006-case-studies` from the main checkout; Hernán opens a **draft** PR → `main` (or approves the coordinator running `gh pr create --draft`); the coordinator runs `gh pr view <n> --json isDraft`; T-10b records the CI run. **P-2 after T-14** (final). (b) one push at T-14 only | (a): Linux layout feedback before docs and measurements; the draft PR also creates the Vercel preview for AC-006-18 |
| D-3 | Preview plugin fix in `vite.config.ts` (§1.4, B-5) | (a) yes; (b) no (the card link would open home on the preview; AC-006-04 / -20 cannot pass) | (a) |
| D-4 | Source labels | (a) verbatim from the approved draft: "repository", "README", "roadmap (docs/roadmap.md)", "interactive architecture page", "changelog" (ES "repositorio", "README", "roadmap (…)", "página interactiva de arquitectura", "changelog"); (b) sentence case ("Repository", …) — a copy change, so a spec v1.1 first | (a) |
| D-5 | Also update `docs/architecture/overview.md` (its "the pipeline does not change" line is no longer true) | (a) yes; (b) no | (a) |
| D-6 | AC-006-18 on the protected Vercel preview | (a) Hernán opens the URLs signed in and shares status, title and canonical (DevTools or screenshots); the agent `curl`s the public source / project links; (b) Hernán creates a Vercel bypass token for the agent (a Vercel settings change, his) | (a) |

## 11. Change log
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-07 | Initial plan from spec v1.0: baselines B-1 … B-9, lazy-chunk mechanism, preview fix, files, AC map, risks, decisions D-1 … D-6 | — |
