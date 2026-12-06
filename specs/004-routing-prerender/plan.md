# Plan — Spec 004
Spec: `specs/004-routing-prerender/spec.md` v0.3 (Approved, G-Spec 2026-12-05, Hernán; amended
2026-12-05, F-T16-1; ASM-004-16 accepted) · Planned: 2026-12-05 · Status: Approved (G-Plan
2026-12-05, Hernán: D-1 A, D-2 A, D-3 A, D-4 DEBT-030, D-5 A, D-6 A) · Branch:
`feat/004-routing-prerender` at `c027c40` · Baselines: `specs/004-routing-prerender/baseline.md`

Checked on 2026-12-05 (Art. 14, `npm view`):
- `@playwright/test`: latest 1.65.2 (published 2026-12-01, 4 days old); 1.65.1 published
  2026-11-13; Apache-2.0; `engines.node >=20`; package 28.5 kB (+ `playwright` and
  `playwright-core` of the same version, ~5 MB; browsers downloaded separately).
- `axe-core`: latest 4.14.1 (published 2026-11-16, 19 days old); MPL-2.0; `engines.node >=4`;
  3.4 MB unpacked, `axe.min.js` 654 kB; no dependencies.
- `@axe-core/playwright` 4.14.1: MPL-2.0, `engines.node >=22.12.0`. Not used (§7).
- React 18.3: `renderToPipeableStream(…, { onAllReady, onShellError, onError })` is the Node
  API that waits for every Suspense boundary; `renderToString` emits the fallback for `lazy()`
  (React docs, "renderToPipeableStream" and "renderToString": "doesn't support streaming or
  waiting for data"). `startTransition` updates do not force a dehydrated Suspense boundary to
  client-render (React docs, "hydrateRoot": "Suspense boundaries … wrap in startTransition").
- Vite 5.4.21: `vite build --ssr <entry>`; `configurePreviewServer` hooks run before the
  internal static and SPA-fallback middlewares (Vite plugin API, "configurePreviewServer").

Code read for this plan: `frontend/{index.html,package.json,vite.config.ts,vitest.config.ts,
vitest.links.config.ts,tsconfig.json,tsconfig.node.json,eslint.config.js,.prettierignore}`,
`src/{main,App}.tsx`, `context/LanguageContext.tsx` (+ test), `hooks/{useLanguage,useThemeMode,
useMediaQuery,useModalBehavior,useCopyToClipboard}.ts`, `hooks/useThemeMode.test.ts`,
`components/layout/{Navbar,NavbarControls,Footer}.tsx`, `components/sections/{HeroSection,
HeroIntro,HeroProfileLinks,ContactForm,PortfolioModals}.tsx`, `components/ui/{CredentialsModal,
CredentialRow,VideoModal,ThemeIcon,ProjectCardActions,ProjectFilterBar}.tsx`,
`test/setup.ts`, `styles/index.css`, `tailwind.config.ts`, the tests that query icons
(`AboutSkillsGrid.test.tsx`) and copy `SwitchToSpanish` (5 files), `.github/workflows/ci.yml`,
`.gitignore`, `.harness/agents/reviewer.md`, `.harness/skills/{testing-conventions,
ui-tokens-motion}/SKILL.md`, `docs/{architecture/overview.md,roadmap.md,traceability.md,
glossary.md,ux/ui-brief.md,requirements/functional.md}`, ADR-0003.

## 0. Baselines (sdd-plan step 4; detail in `baseline.md`)
| Number the spec judges | AC | Method | Today | Threshold | Status |
|---|---|---|---|---|---|
| Mobile LCP, median of 5 | AC-004-15 | Lighthouse 12.8.2 mobile, build + preview | **7157 ms** (7105 … 7186) | ≤ 2500 ms | Fails (known, DEBT-028; render delay 6.7 s = the `h1` fade after the bundle) |
| CLS, median of 5 | AC-004-15 | same | 0.000 | ≤ 0.1 | Pass |
| LCP element | AC-004-15 | same | hero `h1`, 5 / 5 | `h1` every run | Pass |
| axe serious / critical on `/` | AC-004-12 | `axe-core@4.14.1` from a scratch install, 2 themes × 2 languages × 360 / 1280 | critical 0, **serious 3** (submit `label-content-name-mismatch` 8 / 8; `color-contrast` card buttons 3.37:1 and filter pill **2.99:1**, light only) | 0 | Fails (D-2, D-3) |
| Hero text boxes at 412 px | OQ-004-17 | text-node rects, 412×823 | `h1` 30 263 px² > statement 19 516 > role 15 971 > stack 9 274 (ES same order) | a fading line larger than the `h1` | **OQ-004-17 (a) does not apply** |
| Initial JS gzip | AC-004-16 | overview method, no `VITE_*` | 98.22 kB (CSS 4.46 kB) | < 106.28 kB | Pass (8.06 kB headroom) |
| Light accent contrast at rest / hover | AC-004-31, AC-004-21 | computed from tokens | 3.38 / 3.35 / 3.58 / 3.14:1 | ≥ 4.5:1 | Fails (known); `accent-cyan-strong` reaches only 4.05 … 4.36:1 on tinted, base and muted surfaces → D-2 |

No new OQ is raised for LCP (OQ-004-06 (a) already makes NFR-001 the gate, with escalation).
The axe and contrast findings are G-Plan decisions D-2 and D-3 (spec US-06: "fixed in Core or
excluded by rule id and node with a new debt").

## 1. Technical approach (and discarded alternatives)

### 1.1 Pipeline overview (ADR-0003 Option C)
`npm run build --prefix frontend` becomes
`tsc -b && vite build && vite build --ssr src/prerender.ts --outDir dist-ssr && node dist-ssr/prerender.js`.
1. `vite build`: client bundle into `dist/` (unchanged; `dist/index.html` is the template).
2. `vite build --ssr src/prerender.ts`: the pre-render runner and the server entry bundled for
   Node into `frontend/dist-ssr/` (gitignored). Same command, same default mode `production`,
   same `.env` resolution → identical `VITE_*` values (ASM-004-17, R-10).
3. `node dist-ssr/prerender.js`: reads the route table, renders each route, writes
   `dist/index.html` and `dist/404.html`. Any render error → non-zero exit naming the route (E1).

The script name stays `build` (Vercel build command unchanged, ASM-004-04). Vercel serves
`dist/404.html` with 404 for unmatched paths by default (no `vercel.json` needed; verified on the
preview by AC-004-08). **Discarded:** a Vite plugin doing the pre-render in `closeBundle`
(harder to test, mixes client and server builds in one process); `vite-ssg` /
`vite-plugin-ssr` (rejected in ADR-0003: new runtime/build dependency, React 18 support gaps);
a `vercel.json` catch-all rewrite (soft 404, OQ-004-01 (a)).

### 1.2 Route table (US-01, AC-004-01)
`frontend/src/data/routes.ts` (typed static data; Constitution Title III "content lives in
`data/`"; no new top-level folder):
```ts
export type AppRouteId = "home" | "notFound";
export interface AppRoute { id: AppRouteId; path: string | null; outputFile: string }
export const ROUTES: readonly AppRoute[] = [
  { id: "home", path: "/", outputFile: "index.html" },
  { id: "notFound", path: null, outputFile: "404.html" }
];
```
`path: null` = "any path not in the table". The id → component map lives in
`frontend/src/routeComponents.tsx` (`ROUTE_COMPONENTS: Record<AppRouteId, ComponentType>`), so
the content check can import the table without React components. Spec 006 adds entries; the
pipeline does not change. **Discarded:** a router library (ASM-004-02; nothing to navigate).

### 1.3 Server render (US-02, R-1 resolved, E1)
`frontend/src/entry-server.tsx` exports
`renderRoute(routeId): Promise<{ html: string; head: string }>` and the generic
`renderElementToHtml(element, routeId)` (tested with a fixture, AC-004-03). It wraps the route
component in `HelmetProvider context={…}` + `LanguageProvider` (EN, first render) and calls
`renderToPipeableStream`:
- `onAllReady` → pipe into a `node:stream` `Writable` that collects the string → resolve. With
  `onAllReady`, completed boundaries are written inline (`<!--$-->…<!--/$-->`), so the three
  `lazy()` sections are in the markup, never the "Loading..." fallback (R-1, E2).
- `onShellError` **and** `onError` → reject with `Error("Pre-render failed for route <id>: …")`.
  `onError` matters: an error inside a Suspense boundary (e.g. `window` in a lazy section) does
  not reach `onShellError`; React would emit a client-render fallback and the build would pass.
- `head` = `helmet.title.toString() + helmet.meta.toString()` read after `onAllReady`.
**R-1 decision: `renderToPipeableStream` + `onAllReady`.** Why: one `App` for server and
client, the sections stay `lazy()` chunks on the client (NFR-002), no module-graph tricks.
Discarded: preloading the lazy modules before `renderToString` (React 18 `lazy` still throws
on its first render even when the module is cached, so the fallback is emitted anyway, and it
needs a second, eager component map).

`frontend/src/utils/prerenderTemplate.ts` (pure, unit-tested): `injectRoute(template, { html,
head, routeId })` → replaces `<div id="root"></div>` with
`<div id="root" data-route="<id>">…</div>` and inserts `head` before `</head>`; throws if the
marker is missing (template drift). `frontend/src/prerender.ts` (runner, the SSR build input):
reads `dist/index.html` once, renders each `ROUTES` entry, writes `dist/<outputFile>`, prints
nothing on success (no `console` — Constitution Title II; failures surface as a thrown error →
Node prints it and exits 1).

### 1.4 Hydration (US-03, R-2 and R-8 resolved)
- `frontend/src/main.tsx`: `hydrateRoot(rootElement, <StrictMode><HelmetProvider>
  <LanguageProvider><RouteComponent/></LanguageProvider></HelmetProvider></StrictMode>)`, the
  component chosen by `rootElement.dataset.route` (`"home"` default). Why the data attribute and
  not `location.pathname`: `/index.html`, trailing slashes and `/404.html` (A6, A7) all hydrate
  the component that was actually pre-rendered into that file, with no path matching.
- `frontend/src/utils/safeStorage.ts`: `readStoredValue(key): string | null` and
  `writeStoredValue(key, value): void`, both in `try/catch` (AC-004-28).
- `LanguageContext.tsx`: `useState<Language>("en")`; a mount effect reads the stored value and,
  if it is `"es"`, applies it with `startTransition(() => updateLanguage("es"))`. **R-8
  decision: `startTransition`.** Why: a transition that reaches the dehydrated Suspense boundary
  waits for the lazy chunks and then hydrates, instead of switching the boundary to client
  rendering (no "Loading...", same DOM nodes, no recoverable error). Discarded: awaiting the
  three `import()` promises before setting the language (duplicates the lazy imports of
  `App.tsx`, and a fourth section would silently reintroduce R-8). The whole page stays EN
  until the chunks arrive; the EN → ES swap is accepted (ASM-004-11).
- `useThemeMode.ts`: `useState<ThemeMode>("dark")`; a mount effect sets the state from storage
  (no write, no class change). `toggleThemeMode` computes the next mode, writes storage,
  toggles `theme-light` on `<html>` and sets state. The old `[themeMode]` effect (I-21) is
  removed, so nothing but a toggle writes storage or removes `theme-light` (AC-004-27). Why
  not `useSyncExternalStore`: it is a valid fit for the theme alone, but the effect keeps both
  hooks on one pattern; the theme state only feeds the navbar (outside the Suspense boundary).
- `useMediaQuery.ts`: `useState(false)`; the existing effect sets the real value (I-06).
- `Footer.tsx`: `useState(BUILD_YEAR)` + mount effect `setYear(new Date().getFullYear())`
  (renders only if different). `BUILD_YEAR` comes from Vite `define:
  { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) }` in `vite.config.ts`, declared
  in `src/vite-env.d.ts`; both builds of one `npm run build` share the value (OQ-004-13 (b)).
- `index.html`: inline classic script first in `<head>` (OQ-004-04 (a), R-6):
  `try { if (localStorage.getItem("portfolio-theme") === "light")
  document.documentElement.classList.add("theme-light"); } catch (error) {}`; the static
  `<title>` and meta description are removed (OQ-004-12 (a)).
- `HeroIntro.tsx`: the `h1` becomes a plain `<h1>` (no `motion`, no variants), so the server
  HTML has no inline `opacity` / `transform` on it; role, stack and statement keep
  `fadeUpVariants` (OQ-004-05 (a); OQ-004-17 (a) not triggered, baseline §4). No `h1` ancestor
  sets `opacity: 0` (`createStaggerContainer` has an empty `hidden`; the `layout` wrapper writes
  no inline style on the server) — asserted by AC-004-04.

### 1.5 Not-found page (US-04, FR-023, UI-09)
- `frontend/src/NotFoundPage.tsx` (default export: a page component, Title II): Helmet with
  NF-01 title, `<meta name="description">` = NF-03 (D-5) and
  `<meta name="robots" content="noindex">`; `<Navbar variant="minimal" />`; `<main>` with one
  centered column (`mx-auto w-full max-w-3xl px-5 py-24 text-center md:px-8`): `h1.section-title`
  NF-02, `p.mt-4.text-text-secondary` NF-03, `a.btn-primary.mt-8` NF-04 `href="/"`; `<Footer />`.
  No motion.
- `Navbar.tsx`: new optional prop `variant?: "home" | "minimal"` (default `"home"`). Minimal: the
  brand is `<a href="/">` (ASM-004-14, I-22), no `NavbarSectionLinks`, no mobile menu.
- `NavbarControls.tsx`: `onToggleMenu` and `isMenuOpen` become optional; the menu button renders
  only when `onToggleMenu` is given.
- Dictionary group `notFound: { title; heading; message; homeLink }` = NF-01 … NF-04 (§7) in
  `types/i18n.ts`, `i18n/en.ts`, `i18n/es.ts`.

### 1.6 Preview parity (R-5 resolved)
`vite.config.ts` gets a local plugin `notFoundPreviewPlugin()` with `configurePreviewServer`
(pre-hook, runs before Vite's static and SPA-fallback middlewares): for `GET`/`HEAD` requests
whose `Accept` includes `text/html`, strip the query; if the path is not `/` and no file exists
at `dist/<path>` (and `dist/<path>/index.html`), answer `404` with the contents of
`dist/404.html` and `Content-Type: text/html; charset=utf-8`. Existing files (`/404.html`,
`/index.html`, assets) fall through to Vite (200), as on Vercel. Preview only: `apply` /
`configureServer` untouched, so `npm run dev` is unchanged. No dependency. Fallback (spec R-5)
kept only if this fails in T-11.

### 1.7 Content check and build assertions (US-05, NFR-005)
- `frontend/src/utils/prerenderContent.ts` (pure, in the normal suite):
  `extractRootText(html): string` (`DOMParser`, `#root` `textContent`, whitespace collapsed —
  entities decoded by the parser, attributes and `<head>` never read, R-4) and
  `getPrimaryText(routeId): string[]` (home: `"Hernán David Cardona"` (the literal of
  `HeroIntro`, exported from there as `HERO_NAME`, so there is one source), `hero.role`,
  `hero.stack`, `hero.statement`, `portfolio.title`, `portfolio.subtitle`, `about.title`,
  `about.skillsTitle`, `contact.title`, `contact.subtitle`, the three bio paragraphs, every
  `projects[].title` and `description.en`, every `skills[].label`; notFound: NF-02 … NF-04 EN)
  and `findMissingText(html, routeId): string[]`.
- `frontend/src/utils/prerenderOutput.check.ts` (runs only with
  `frontend/vitest.prerender.config.ts`: jsdom, `include: ["src/**/*.check.ts"]`, coverage off,
  extends `vite.config.ts` for `@/`): reads `dist/`; one `it` per primary string grouped by
  route (AC-004-05) plus the build assertions AC-004-02 (files, non-empty `#root`, hashed
  `/assets/index-*.js` module script and CSS link), AC-004-04 (`h1` text, no inline transform or
  `opacity: 0` on it or any ancestor, `<html lang="en">`), AC-004-30 (exactly one `<title>` /
  meta description per file, texts, `noindex` only in `404.html`, source `index.html` has no
  static `<title>` / description) and AC-004-16 (gzip of the initial JS referenced by
  `dist/index.html` via `node:zlib` `gzipSync` < 106.28 kB; the three section chunks exist and
  are not referenced by `index.html`).
- Script `check:prerender`: `vitest run --config vitest.prerender.config.ts`. CI `frontend` job:
  new step "Content check (NFR-005)" after "Build". Why Vitest and not a Node script: TS, `@/`
  alias, reporter and no `console` for free (the `check:cv-links` precedent).

### 1.8 e2e suite (US-06, NFR-003, NFR-007)
- `frontend/playwright.config.ts`: `testDir: "e2e"`, Chromium project only, `workers: 1`,
  `retries: 0`, `reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list"`,
  `webServer: { command: "npm run preview -- --port 4173 --strictPort", url:
  "http://localhost:4173", reuseExistingServer: false }` (Playwright starts and stops the
  preview itself — no stray preview PID). The suite expects a fresh `npm run build`.
- `frontend/e2e/support/axe.ts`: `injectAxe(page)` =
  `page.addScriptTag({ path: createRequire(import.meta.url).resolve("axe-core/axe.min.js") })`
  — local file only (AC-004-12, spec 003 H-4); `scanSections(page, ids)` = the baseline method
  (scroll each section into view, wait 2 s, `axe.run("#id")`, then `axe.run(document)`),
  needed because out-of-view sections reset to `opacity: 0` (DEBT-010).
- `frontend/e2e/support/consoleGuard.ts`: collects `pageerror` and console `error`s; allows only
  messages from `https://challenges.cloudflare.com` and "110200" (baseline: Turnstile logs both
  a 400 resource error and the 110200 warning on localhost; in CI no `VITE_*`, no widget).
- `frontend/e2e/support/contrast.ts`: WCAG ratio from computed `color` / effective background.
- Specs: `hydration.spec.ts` (AC-004-11), `axe.spec.ts` (AC-004-12), `notFound.spec.ts`
  (AC-004-13), `firstPaint.spec.ts` (AC-004-14), `contrast.spec.ts` (AC-004-31, AC-004-21),
  `modals.spec.ts` (AC-004-18 E, AC-004-23 E). Viewports 360×640 and 1280×720; each test in a
  fresh context; stored preferences set with `context.addInitScript` before navigation;
  "module request held back" = `page.route("**/assets/index-*.js")` held until released.
- `frontend/tsconfig.e2e.json` (composite, `emitDeclarationOnly`, `outDir`
  `node_modules/.tmp/tsconfig.e2e`, `include: ["e2e", "playwright.config.ts"]`, `types:
  ["node"]`), referenced from `tsconfig.json`, so `npm run typecheck` covers the suite.
- Script `e2e`: `playwright test`. CI: new job `e2e` (not required) — checkout, Node from
  `.nvmrc`, `npm ci`, cache `~/.cache/ms-playwright` keyed on `frontend/package-lock.json`,
  `npx playwright install --with-deps chromium` (cache miss) or `npx playwright install-deps
  chromium` (hit), `npm run build`, `npm run e2e`, upload `playwright-report/` on failure.
- `.gitignore`: `frontend/test-results/`, `frontend/playwright-report/`,
  `frontend/dist-ssr/`; the same three in `.prettierignore` and ESLint `ignores`.

### 1.9 Light-theme contrast (DEBT-021 Core, filter pill D-3, O-3) — per D-2 = A
Existing tokens only; dark theme untouched; light-only override with the Tailwind arbitrary
**variant** `[.theme-light_&]:` (a selector, not a color value — `ui-tokens-motion` rule 2 holds):
- Card accent buttons (`ProjectCardActions.tsx` `ACCENT_BUTTON_CLASSES`): add
  `[.theme-light_&]:text-text-primary` → 16.00:1 on `#f2fafb`; border, tint and dark theme
  unchanged (AC-004-31).
- Active filter pill (`ProjectFilterBar.tsx`): `[.theme-light_&]:text-text-primary` on the active
  label → 14.15:1 (D-3 = fix).
- O-3 hovers in light: `btn-secondary` (`index.css`), contact chips, Copy email button,
  Download CV link, skill chips: in light the hover keeps the text at `text-primary` and shows
  the accent on the border only (`[.theme-light_&]:hover:text-text-primary`, or the
  `html.theme-light .btn-secondary:hover` rule in `index.css` for the semantic class) →
  ≥ 14.85:1 on every surface (AC-004-21).

### 1.10 Optional groups
- **O-1 (AC-004-18):** `useModalBehavior(onClose, dialogRef)` gains: on mount, remember
  `document.activeElement` and focus the first focusable element in the dialog (the close
  button); a `keydown` Tab / Shift+Tab handler that wraps between the first and last focusable
  element; on unmount, focus the remembered trigger if still connected. Both modals pass a ref
  on the `role="dialog"` node. One shared hook (DEBT-014 shell not extracted).
- **O-2 (AC-004-19, AC-004-20):** `LanguageContext` effect sets
  `document.documentElement.lang = language` (client only; the pre-rendered `lang="en"` stays);
  `alt=""` on `AboutSkillsGrid`, `ProjectStackList` and the two `HeroProfileLinks` icons.
- **O-5 (AC-004-23, AC-004-24):** new dictionary keys (names fixed here): `common.close` (K-01),
  `portfolio.userLabel` (K-02), `portfolio.copyLabel` = `"Copy {label}"` / `"Copiar {label}"`
  (K-03, formatted with `.replace("{label}", …)`), K-04 reuses `contactActions.emailCopied`
  only if its text is "Copied!" / "¡Copiado!" (the implementer checks; otherwise
  `portfolio.copiedLabel`), `portfolio.copyFailed` (K-05), `navbar.menu` (K-06),
  `navbar.switchToLight` / `switchToDark` / `lightModeTitle` / `darkModeTitle` (K-07),
  `portfolio.videoDialogName` = `"{projectTitle} demo video"` / `"Video demo de
  {projectTitle}"` (K-08, also the iframe `title`, so the AC-004-24 grep for `` demo video` ``
  finds nothing), `common.loading` (K-09), `hero.githubProfileLabel` / `linkedinProfileLabel`
  (K-10, K-11). If a group named here already exists, the key joins it. `CredentialRow` copies
  with `useCopyToClipboard(value)` (one status per row; K-04 / K-05 in an `aria-live="polite"`
  span), shows the full label in a `w-20` gutter (OQ-004-11 (b)); `ContactForm` drops the
  submit `aria-label`.
- **O-6 (AC-004-26):** `frontend/src/test/SwitchToSpanish.tsx` (one helper), used by the 5 files
  that define their own today; `skills.test.ts` README order (C-02); AC-003-08 checks all 36
  labels (C-03); the redundant `toHaveTextContent` in `ContactSection.test.tsx` removed (QS-03).

## 2. Files to create / modify
| Path | Action | Reason |
|---|---|---|
| `frontend/src/data/routes.ts`, `routes.test.ts` | create | Route table (US-01, AC-004-01) |
| `frontend/src/routeComponents.tsx` | create | id → page component map (client and server) |
| `frontend/src/entry-server.tsx`, `entry-server.test.tsx` | create | Server render (US-02, R-1, E1; AC-004-03 node env) |
| `frontend/src/prerender.ts` | create | Pre-render runner, SSR build input |
| `frontend/src/utils/prerenderTemplate.ts`, `.test.ts` | create | Template injection (head, `#root`) |
| `frontend/src/utils/prerenderContent.ts`, `.test.ts` | create | Content check logic (AC-004-06) |
| `frontend/src/utils/prerenderOutput.check.ts` | create | Content check + build assertions (AC-004-02, 04, 05, 16, 30) |
| `frontend/vitest.prerender.config.ts` | create | `check:prerender` config |
| `frontend/src/utils/safeStorage.ts`, `.test.ts` | create | Storage in `try/catch` (AC-004-28) |
| `frontend/src/utils/themeBootScript.test.ts` | create | Runs the inline `index.html` script (AC-004-28) |
| `frontend/src/main.tsx` | modify | `hydrateRoot` by `data-route` (I-02) |
| `frontend/src/App.tsx` | modify | K-09 fallback (O-5); Helmet stays the single head source |
| `frontend/src/NotFoundPage.tsx`, `NotFoundPage.test.tsx` | create | UI-09 (AC-004-10) |
| `frontend/index.html` | modify | Inline theme script; static title / description removed (I-01, I-20) |
| `frontend/package.json`, `package-lock.json` | modify | `build`, `check:prerender`, `e2e` scripts; 2 dev deps (§7) |
| `frontend/vite.config.ts` | modify | `__BUILD_YEAR__` define; preview 404 plugin (R-5) |
| `frontend/vitest.config.ts` | modify | Coverage exclude `src/**/*.check.ts`, `src/prerender.ts` |
| `frontend/tsconfig.json`, `tsconfig.node.json`, `tsconfig.e2e.json` (create) | modify / create | Reference e2e project; `vitest.prerender.config.ts` in node include |
| `frontend/eslint.config.js`, `frontend/.prettierignore` | modify | Ignore `dist-ssr`, Playwright output; e2e test relaxations |
| `frontend/src/vite-env.d.ts` | modify | `declare const __BUILD_YEAR__: number` |
| `frontend/src/context/LanguageContext.tsx`, `.test.tsx` | modify | EN first, stored after mount in a transition, `lang` sync (I-04, O-2; AC-004-09, 19, 28) |
| `frontend/src/hooks/useThemeMode.ts`, `.test.ts` | modify | Dark first, only toggle writes (I-05, I-21; AC-004-27). Test edit: AC-000-05(f) "stored light sets theme-light" → the class is now the inline script's job |
| `frontend/src/hooks/useMediaQuery.ts` | modify | Server-safe start (I-06) |
| `frontend/src/hooks/useModalBehavior.ts` | modify | Focus in, trap, return (O-1) |
| `frontend/src/components/layout/Footer.tsx`, `Footer.test.tsx` (create) | modify / create | Build year → current year (I-16, AC-004-29) |
| `frontend/src/components/layout/Navbar.tsx`, `NavbarControls.tsx`, `NavbarControls.test.tsx` (create) | modify / create | Minimal variant (I-22); K-06, K-07 (I-10, I-11, I-17) |
| `frontend/src/components/sections/HeroIntro.tsx`, `HeroSection.test.tsx` | modify | Static `h1`, `HERO_NAME` (I-07); K-10/K-11 assertions |
| `frontend/src/components/sections/HeroProfileLinks.tsx` | modify | K-10, K-11, `alt=""` (I-18) |
| `frontend/src/components/sections/AboutSkillsGrid.tsx`, `.test.tsx` | modify | `alt=""`, light hover (O-2, O-3). Test edit: images queried by `alt` / role `img` → by selector (decorative images have no `img` role) |
| `frontend/src/components/ui/ProjectStackList.tsx`, `ProjectCard.test.tsx` | modify | `alt=""` (O-2); AC-004-20 stack chip assertion |
| `frontend/src/components/sections/ContactForm.tsx`, `ContactSection.test.tsx` | modify | Submit `aria-label` removed (I-19); QS-03 |
| `frontend/src/components/sections/ContactAlternatives.tsx`, `frontend/src/components/ui/CopyEmailControl.tsx`, `DownloadCvLink.tsx` | modify | Light hover (O-3) |
| `frontend/src/components/ui/CredentialsModal.tsx`, `CredentialRow.tsx`, `CredentialsModal.test.tsx` (create) | modify / create | K-01 … K-05, gutter, copy failure, focus (I-14, I-15; AC-004-18, 23) |
| `frontend/src/components/ui/VideoModal.tsx`, `VideoModal.test.tsx` (create) | modify / create | K-01, K-08, focus (I-12; AC-004-18, 24) |
| `frontend/src/components/ui/ProjectCardActions.tsx`, `ProjectFilterBar.tsx`, `ProjectFilterBar.test.tsx` | modify | DEBT-021 rest, filter pill (D-2, D-3) |
| `frontend/src/styles/index.css` | modify | `btn-secondary` light hover (O-3) |
| `frontend/src/types/i18n.ts`, `i18n/en.ts`, `i18n/es.ts`, `i18n/dictionaries.test.ts` | modify | `notFound` (AC-004-07); K-01 … K-11 (AC-004-24) |
| `frontend/src/test/SwitchToSpanish.tsx` | create | O-6 shared helper |
| `frontend/src/components/sections/{AboutSection,ContactAlternatives,HeroSection}.test.tsx`, `frontend/src/components/ui/DownloadCvLink.test.tsx`, `frontend/src/data/skills.test.ts` | modify | O-6 (QS-01, C-02, C-03) |
| `frontend/playwright.config.ts`, `frontend/e2e/**` | create | e2e suite (§1.8) |
| `.github/workflows/ci.yml` | modify | Content check step; `e2e` job; AC-000-12 guard (`api` job) |
| `.gitignore` | modify | `frontend/dist-ssr/`, `frontend/test-results/`, `frontend/playwright-report/` |
| `AGENTS.md` | modify | e2e row, `check:prerender` row |
| `.harness/agents/reviewer.md`, `.harness/skills/testing-conventions/SKILL.md`, `.claude/**` (regenerated) | modify | axe now local; e2e defined |
| `docs/glossary.md`, `docs/requirements/functional.md`, `docs/ux/ui-brief.md`, `docs/architecture/overview.md`, `docs/traceability.md`, `docs/roadmap.md` | modify | Spec "Docs" list |
| `specs/004-routing-prerender/baseline.md` | modify | After measurements (AC-004-15, 16) |

## 3. Data changes and migrations (with rollback strategy)
N/A — no database or API change. Static data: `data/routes.ts` (new) and dictionary keys
(additive). Rollback: revert the branch commits; Vercel redeploys the previous build.

## 4. Contracts (API, events, interfaces)
- `ROUTES: readonly AppRoute[]` and `AppRouteId` (§1.2) — consumed by `prerender.ts`,
  `main.tsx` (via `ROUTE_COMPONENTS`) and the content check.
- `renderRoute(routeId: AppRouteId): Promise<RenderedRoute>`, `RenderedRoute = { html: string;
  head: string }`; `renderElementToHtml(element: ReactElement, routeId: string)` rejects with an
  `Error` whose message contains the route id.
- `injectRoute(template: string, route: RenderedRoute & { routeId: AppRouteId }): string`.
- `extractRootText(html: string): string`, `getPrimaryText(routeId): string[]`,
  `findMissingText(html, routeId): string[]`.
- `readStoredValue(key: string): string | null`, `writeStoredValue(key: string, value: string):
  void`.
- `useModalBehavior(onClose: () => void, dialogRef: RefObject<HTMLElement>): void`.
- `<div id="root" data-route="home|notFound">` in each pre-rendered file.
- npm scripts: `build` (same name), `check:prerender`, `e2e`. CI job ids: `frontend`, `api`
  (required, unchanged), `e2e` (new, not required).
- API: unchanged (ASM-004-08).

## 5. UI components
- New: `NotFoundPage` (UI-09). Changed: `Navbar` (`variant`), `NavbarControls` (optional menu,
  K-06, K-07), `HeroIntro` (static `h1`), `Footer` (year), `CredentialsModal` / `CredentialRow`
  / `VideoModal` (focus, K-keys, gutter), `HeroProfileLinks`, `AboutSkillsGrid`,
  `ProjectStackList`, `ContactForm`, `ProjectCardActions`, `ProjectFilterBar`, light hovers.
- Tokens and semantic classes only; mobile-first; no new palette (D-2 = A). Not-found layout per
  spec §7. Home look unchanged except the `h1` without entry.

## 6. Testing strategy (unit, integration, e2e) mapped to each AC
Tests follow `testing-conventions` (AC id in `describe` / `it`, colocated, no network). e2e runs
on `npm run build` + Playwright's own preview; never `dev`.

| AC | Type | Test |
|---|---|---|
| AC-004-01 | U | `src/data/routes.test.ts` |
| AC-004-02 | B | `src/utils/prerenderOutput.check.ts` (+ `npm run build` exit 0 in CI) |
| AC-004-03 | U (node env) | `src/entry-server.test.tsx` (`@vitest-environment node`, fixture reads `window`) |
| AC-004-04 | B (+ C) | `prerenderOutput.check.ts`; `HeroSection.test.tsx` (`h1` has no `style`) |
| AC-004-05 | B | `prerenderOutput.check.ts` (one `it` per string, by route) |
| AC-004-06 | U | `src/utils/prerenderContent.test.ts` (fallback fixture, `<title>` / `alt` only, entity) |
| AC-004-07 | U | `src/i18n/dictionaries.test.ts` |
| AC-004-08 | M | `validation.md` (Hernán pushes; `curl` + Playwright MCP on the preview; prod after merge) |
| AC-004-09 | C | `src/context/LanguageContext.test.tsx` (`renderToString` then `hydrateRoot` in jsdom, `onRecoverableError` spy) |
| AC-004-10 | C | `src/NotFoundPage.test.tsx` |
| AC-004-11 | E | `e2e/hydration.spec.ts` |
| AC-004-12 | E (+ grep) | `e2e/axe.spec.ts`; `! grep -rnE "cdn\|cdnjs\|unpkg\|jsdelivr" frontend/e2e` |
| AC-004-13 | E | `e2e/notFound.spec.ts` |
| AC-004-14 | E | `e2e/firstPaint.spec.ts` |
| AC-004-15 | M | `baseline.md` After + `validation.md` (5 Lighthouse runs) |
| AC-004-16 | B | `prerenderOutput.check.ts` (gzip, chunks) |
| AC-004-17 | M | `validation.md` + `docs/roadmap.md` DEBT-010 (3 runs, fixed path) |
| AC-004-27 | C | `src/hooks/useThemeMode.test.ts` (server string + hydrate, `MutationObserver`) |
| AC-004-28 | U + C | `safeStorage.test.ts`, `themeBootScript.test.ts`, `LanguageContext.test.tsx`, `useThemeMode.test.ts` (throwing stub) |
| AC-004-29 | C | `src/components/layout/Footer.test.tsx` (fake timers, server string + hydrate) |
| AC-004-30 | B | `prerenderOutput.check.ts` |
| AC-004-31 | E | `e2e/contrast.spec.ts` |
| AC-004-18 | C + E | `CredentialsModal.test.tsx`, `VideoModal.test.tsx`; `e2e/modals.spec.ts` |
| AC-004-19 | C | `LanguageContext.test.tsx` |
| AC-004-20 | C | `AboutSkillsGrid.test.tsx`, `ProjectCard.test.tsx`, `HeroSection.test.tsx` |
| AC-004-21 | E | `e2e/contrast.spec.ts` |
| AC-004-23 | C + E | `CredentialsModal.test.tsx`; `e2e/modals.spec.ts` (360 px ES) |
| AC-004-24 | U + C | `dictionaries.test.ts`, `NavbarControls.test.tsx`, `VideoModal.test.tsx`, `HeroSection.test.tsx`, `ContactSection.test.tsx`; grep |
| AC-004-26 | U | the edited tests + count ≥ before |
| AC-004-25 | regression | five commands per code task + CI `frontend` and `e2e` green |

**Mutation spot-checks** (each named in its task; revert by the inverse edit, never a bare
`git checkout` on a dirty file — `testing-conventions` rule 11): `onError` not rejecting →
AC-004-03 red; `renderToString` instead of the stream → AC-004-05 / -06 red; language set
without `startTransition` → AC-004-11 (c) red; theme effect writing `"dark"` on mount →
AC-004-27 red; `h1` back to `motion.h1` → AC-004-04 / -14 red; preview plugin removed →
AC-004-13 status red; light override removed → AC-004-31 red.

## 7. New dependencies (justification per Art. 10)
No runtime dependency (ADR-0003, ASM-004-03). Two dev dependencies, pinned exactly:

| Package | Version | Purpose | Alternatives | License | Maintenance | Size |
|---|---|---|---|---|---|---|
| `@playwright/test` | **1.65.1** (D-6) | e2e runner (US-06); brings `playwright` / `playwright-core` 1.65.1 | Don't add it (keep manual MCP passes: NFR-007 gap, spec 001 … 003 pain); Cypress (heavier, no free parallel, weaker multi-tab/route control); Puppeteer + Vitest (hand-rolled runner, no fixtures/web server) | Apache-2.0 | Microsoft; monthly releases (1.65.2 on 2026-12-01) | 28.5 kB + ~5 MB core; Chromium headless shell ~110 MB downloaded to the Playwright cache (not in the repo) |
| `axe-core` | **4.14.1** | Accessibility engine injected from `node_modules` (AC-004-12) | Don't add it (axe from a CDN is blocked in agent sessions; manual passes only); `@axe-core/playwright` 4.14.1 (extra wrapper, `engines.node >=22.12`, same engine — `addScriptTag({ path })` is 1 line); Lighthouse a11y (subset of axe, slow) | MPL-2.0 (file-level copyleft; used unmodified as a test tool, not shipped) | Deque; regular releases (4.14.0 Oct, 4.14.1 Nov 2026) | 3.4 MB unpacked, no deps; not in the bundle |

## 8. Risks and mitigations
| Id | Risk | Mitigation |
|---|---|---|
| R-P1 | SSR externals interop (`react-helmet-async`, `motion` CJS/ESM in Node) breaks `node dist-ssr/prerender.js` | T-10 runs the real build; if an import fails, set `ssr.noExternal: ["react-helmet-async"]` (or `motion`) in `vite.config.ts` — listed in T-10 Files |
| R-P2 | The transition for stored ES still client-renders the boundary in some timing (R-8) | AC-004-11 (c) samples "Loading..." and node identity with the module held back; mutation without `startTransition` must turn it red |
| R-P3 | `MotionConfig` / `motion` renders inline styles differently on the server than on the client → hydration warning | e2e console guard (#418/#423/#425); `motion` 13 supports SSR; R-3 accepted |
| R-P4 | Turnstile console noise locally (400 resource error + 110200) makes the console guard flaky | Allow-list by origin `challenges.cloudflare.com` and "110200" only (baseline §3) |
| R-P5 | LCP still > 2500 ms after the change (e.g. font swap or CSS render-blocking on throttled mobile) | AC-004-15 escalates; the baseline shows the delay is render delay (6.7 s), which the static `h1` removes; FCP is 1.6 s today |
| R-P6 | Vercel does not serve `dist/404.html` with 404 (ASM-004-04) | AC-004-08 on the preview before G-Merge; fallback `frontend/vercel.json` only with Hernán's approval (Title VI) |
| R-P7 | Playwright downloads Chromium (~110 MB) to `%LOCALAPPDATA%\ms-playwright` on Hernán's machine | Per-user cache, not a global tool or Node upgrade; one-time `npx playwright install chromium`, named in AGENTS.md |
| R-P8 | e2e flakiness from animations (`once: false` replay) | Fixed scroll path and waits (baseline method); fresh context per test; `retries: 0` so flakes are visible |
| R-P9 | `onAllReady` hangs if a lazy import never resolves | `prerender.ts` wraps each render in a 30 s timeout that rejects with the route id |
| R-P10 | D-2 = A makes the light-theme accent labels dark instead of cyan | Border, tint and icons keep the accent; dark theme (the mockup theme, Title I.4) unchanged; alternative D-2 B needs a spec change |

## 9. New or affected ADRs
- ADR-0003 (Option C): implemented as decided; no new ADR. The architecture overview (T-31)
  documents the pipeline. React / Vite upgrade not needed (DEBT-007 unchanged).
- No other ADR affected.

## 10. Decisions for G-Plan (Hernán)
| Id | Decision | Options | Recommended |
|---|---|---|---|
| D-1 | R-8: how the stored language is applied after hydration | A `startTransition` in a mount effect; B wait for the three lazy chunks, then set it | **A** (§1.4). **Resolved 2026-12-05 (G-Plan, Hernán): A** |
| D-2 | How light-theme accent text reaches 4.5:1 (DEBT-021 Core, O-3), given `accent-cyan-strong` only reaches 4.05 … 4.36:1 on tinted, base and muted surfaces (baseline §3) | A existing tokens: in the light theme the affected labels / hovers use `text-primary`, the accent stays on border, tint and icon; B add a light-only darker text token (e.g. `#007087`, 5.0 … 5.7:1) — a new token, needs a spec change ("existing tokens only") and Title III review; C `accent-cyan-strong` on plain surfaces only — fails on `surface-base` (4.32) and `surface-muted` (4.05), so O-3 cannot pass | **A**. **Resolved 2026-12-05 (G-Plan, Hernán): A** |
| D-3 | New axe finding: active filter pill 2.99:1 (light) | A fix in Core with the D-2 mechanism (1 class, `ProjectFilterBar.tsx`); B exclude `color-contrast` on that node with **DEBT-031** | **A**. **Resolved 2026-12-05 (G-Plan, Hernán): A** |
| D-4 | Reduced-motion fade replay debt id (OQ-004-18 (a)) | **DEBT-030** (next free id) | DEBT-030. **Resolved 2026-12-05 (G-Plan, Hernán): DEBT-030** |
| D-5 | Not-found meta description (AC-004-30 needs one; §7 gives no text) | A NF-03 sentence (approved copy, EN pre-rendered, ES after hydration); B new copy | **A**. **Resolved 2026-12-05 (G-Plan, Hernán): A** |
| D-6 | `@playwright/test` pin | A 1.65.1 (22 days old, release cooldown); B 1.65.2 (4 days old) | **A**. **Resolved 2026-12-05 (G-Plan, Hernán): A** |

## 11. Change log
| Date | Change | Approved by |
|---|---|---|
| 2026-12-05 | Initial plan (Status: Draft — awaiting G-Plan), baselines in `baseline.md`, decisions D-1 … D-6 | — |
| 2026-12-05 | Approved at G-Plan ("sí, adelante con todas las recomendaciones"): D-1 A (`startTransition`), D-2 A (light-theme labels / hovers use `text-primary`, accent on border / tint / icon), D-3 A (filter pill fixed in Core), D-4 DEBT-030, D-5 A (not-found meta description = NF-03), D-6 A (`@playwright/test` 1.65.1). Status → Approved | Hernán (G-Plan 2026-12-05) |
