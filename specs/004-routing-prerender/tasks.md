# Tasks — Spec 004
> [P] = parallelizable (does not share files with other pending [P] tasks).

Source: `specs/004-routing-prerender/plan.md` (Approved, G-Plan 2026-12-05, Hernán: D-1 A, D-2 A,
D-3 A, D-4 DEBT-030, D-5 A, D-6 A) · Spec: `spec.md` v0.3
(Approved, G-Spec 2026-12-05, Hernán; AC-004-18 narrowed 2026-12-05, F-T16-1) · Baselines: `baseline.md` · Written: 2026-12-05.

**Conventions for every task**
- One task = one commit: `<type>(<scope>): <description> [T-NN]`, ending with the attribution
  line from the session. Branch `feat/004-routing-prerender`; never push without asking.
- All `Verify` commands run from the repository root in Git Bash.
- Every code task (T-01 … T-26) also passes, with `--prefix frontend`: `npm run format:check`,
  `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` (AGENTS.md; AC-004-25). They
  are implied and not repeated in each `Verify`. From T-12 on, `npm run check:prerender
  --prefix frontend` is implied too; from T-21 on, `npm run e2e --prefix frontend` for the specs
  that exist (after `npm run build`).
- Write the failing test first (GENESIS §C.2), then the change; the commit holds both. Each
  task names its mutation spot-check; revert it by the inverse edit, or `git checkout -- <file>`
  only on a file that was clean before (`testing-conventions` rule 11).
- Tests follow `testing-conventions` (AC id in `describe` / `it`, `fireEvent` only, no network,
  real `LanguageProvider`). Strings follow `i18n-dictionaries`; classes follow
  `ui-tokens-motion` (tokens only; the `[.theme-light_&]:` variant is a selector, not a color).
- Browser evidence uses `npm run build --prefix frontend && npm run preview --prefix frontend`
  (or Playwright's own `webServer` in e2e), never `npm run dev`; stop a manual preview by PID.
  Measurements are deterministic (fresh context, fixed viewport, fixed scroll path and waits) or
  a range over ≥ 3 runs.
- [P] is logical only. Commit-producing agents run **one at a time** in this checkout.
- **Files:** each task lists every file it may touch. Any other file → stop and ask Hernán
  first; record the dated approval here as a lettered task (coordinator Procedure 5).
- G-Plan decisions (plan §10), approved 2026-12-05 by Hernán ("sí, adelante con todas las
  recomendaciones"): D-1 A (`startTransition`), D-2 A (light-theme labels / hovers use
  `text-primary`; accent on border, tint, icon), D-3 A (filter pill fixed in Core), D-4 DEBT-030,
  D-5 A (not-found meta description = NF-03), D-6 A (`@playwright/test` 1.65.1). The tasks
  below already assume these options; no task changes.

## Phase 1 — Core: hydration-safe state

- [x] **T-01** — `frontend/src/utils/safeStorage.ts`: `readStoredValue` / `writeStoredValue`
  in `try/catch`. `LanguageContext.tsx`: `useState<Language>("en")`; mount effect reads the
  stored value and applies `"es"` inside `startTransition`; `setLanguage` uses
  `writeStoredValue`. Tests first: `safeStorage.test.ts` (throwing `getItem` / `setItem` → `null`
  / no throw, AC-004-28); `LanguageContext.test.tsx` AC-004-09 (`renderToString` with `es`
  stored → EN markup; `hydrateRoot` into a jsdom container with an `onRecoverableError` spy →
  ES after `act`, spy not called; nothing stored → EN) and AC-004-28 (throwing storage → EN, no
  error, `setLanguage("es")` still switches). Existing AC-000-05(e) tests stay; if "stored 'es'
  resolves to Spanish" needs an `await act` to flush the effect, that is the only edit (reason:
  the stored value now applies after mount) · Mutation: `updateLanguage` without
  `startTransition` keeps tests green here (jsdom has no dehydrated boundary) — the R-8 guard is
  AC-004-11 (c) in T-21; mutation for this task: read storage in the `useState` initializer →
  AC-004-09 red · AC: AC-004-09, AC-004-28 · Files:
  `frontend/src/utils/safeStorage.ts`, `frontend/src/utils/safeStorage.test.ts`,
  `frontend/src/context/LanguageContext.tsx`, `frontend/src/context/LanguageContext.test.tsx`
  · Verify:
  `npm test --prefix frontend -- src/utils/safeStorage.test.ts src/context/LanguageContext.test.tsx && grep -n "startTransition" frontend/src/context/LanguageContext.tsx && ! grep -n "window.localStorage" frontend/src/context/LanguageContext.tsx`
  · Depends on: —
- [x] **T-02** — `useThemeMode.ts`: `useState<ThemeMode>("dark")`; mount effect sets the state
  from `readStoredValue` (no write, no class change); `toggleThemeMode` writes storage, toggles
  `theme-light` and sets state; the `[themeMode]` effect is removed (I-21). Tests first in
  `useThemeMode.test.ts`: AC-004-27 (`renderToString` of a probe with `light` stored → dark
  markup; `hydrateRoot` → `themeMode` `light` after mount, `localStorage` still `"light"`, a
  `MutationObserver` on `<html>` with `theme-light` preset records no removal; only `toggle`
  writes) and AC-004-28 (throwing storage → dark, toggle still flips the class). **Test edit
  (listed):** AC-000-05(f) "stored 'light' … sets theme-light on `<html>`" becomes "stored
  'light' returns light after mount and leaves `<html>` untouched" (reason: the class on first
  paint is now the inline script's job, T-03); the toggle test stays as is · Mutation: restore a
  mount write of `"dark"` → AC-004-27 red · AC: AC-004-27, AC-004-28 · Files:
  `frontend/src/hooks/useThemeMode.ts`, `frontend/src/hooks/useThemeMode.test.ts` · Verify:
  `npm test --prefix frontend -- src/hooks/useThemeMode.test.ts && grep -c "AC-004-27" frontend/src/hooks/useThemeMode.test.ts && ! grep -n "useState<ThemeMode>(() =>" frontend/src/hooks/useThemeMode.ts`
  · Depends on: T-01
- [x] **T-03** — `frontend/index.html`: inline classic script first in `<head>` (plan §1.4,
  storage in `try/catch`); remove the static `<title>` and meta description (OQ-004-12 (a)).
  Test first: `src/utils/themeBootScript.test.ts` reads `frontend/index.html` with `node:fs`,
  extracts the inline script and runs it with `new Function`: `light` stored → `theme-light`
  added; nothing / `dark` → not added; throwing `getItem` → no throw, not added (AC-004-28); the
  file has no `<title>` and no `name="description"` (AC-004-30 source part) · Mutation: drop
  the `try` → throwing-storage case red · AC: AC-004-28, AC-004-30 · Files:
  `frontend/index.html`, `frontend/src/utils/themeBootScript.test.ts` · Verify:
  `npm test --prefix frontend -- src/utils/themeBootScript.test.ts && grep -n "portfolio-theme" frontend/index.html && ! grep -nE "<title>|name=\"description\"" frontend/index.html`
  · Depends on: T-02
- [x] **T-04** — `vite.config.ts`: `define: { __BUILD_YEAR__: JSON.stringify(new
  Date().getFullYear()) }`; `src/vite-env.d.ts`: `declare const __BUILD_YEAR__: number`;
  `Footer.tsx`: `useState(__BUILD_YEAR__)` + mount effect with the current year;
  `useMediaQuery.ts`: `useState(false)` (I-06). Test first: new `Footer.test.tsx` AC-004-29
  (fake timers: system year = `__BUILD_YEAR__` for `renderToString`, then +1 for `hydrateRoot`;
  server markup has the build year, hydrated footer the later year, `onRecoverableError` spy not
  called) · Mutation: `new Date().getFullYear()` back in render → spy called / red · AC:
  AC-004-29 · Files: `frontend/vite.config.ts`, `frontend/src/vite-env.d.ts`,
  `frontend/src/components/layout/Footer.tsx`, `frontend/src/components/layout/Footer.test.tsx`,
  `frontend/src/hooks/useMediaQuery.ts` · Verify:
  `npm test --prefix frontend -- src/components/layout/Footer.test.tsx && grep -n "__BUILD_YEAR__" frontend/vite.config.ts frontend/src/vite-env.d.ts frontend/src/components/layout/Footer.tsx && ! grep -n "useState<boolean>(() => window" frontend/src/hooks/useMediaQuery.ts`
  · Depends on: T-03
- [x] **T-05** — `HeroIntro.tsx`: export `HERO_NAME = "Hernán David Cardona"`; the `h1` becomes
  a plain `<h1>` rendering it (no `motion`, no variants); role, stack, statement unchanged
  (OQ-004-05 (a); OQ-004-17 (a) not triggered, baseline §4). Test first in
  `HeroSection.test.tsx`: AC-004-04 (component part) — the `h1` has text `HERO_NAME` and no
  `style` attribute, while the role paragraph still has one (motion initial state) · Mutation:
  back to `motion.h1` with `fadeUpVariants` → red · AC: AC-004-04 · Files:
  `frontend/src/components/sections/HeroIntro.tsx`,
  `frontend/src/components/sections/HeroSection.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/sections/HeroSection.test.tsx && grep -n "export const HERO_NAME" frontend/src/components/sections/HeroIntro.tsx && ! grep -n "motion.h1" frontend/src/components/sections/HeroIntro.tsx`
  · Depends on: —

## Phase 2 — Core: routes, not-found page, pipeline

- [x] **T-06** [P] — `frontend/src/data/routes.ts`: `AppRouteId`, `AppRoute`, `ROUTES` (plan
  §1.2, JSDoc). Test first: `routes.test.ts` AC-004-01 (exactly `home` → `/`, `index.html` and
  `notFound` → `404.html`; ids, non-null paths and output files unique; every non-null path
  starts with `/`) · Mutation: duplicate output file → red · AC: AC-004-01 · Files:
  `frontend/src/data/routes.ts`, `frontend/src/data/routes.test.ts` · Verify:
  `npm test --prefix frontend -- src/data/routes.test.ts && grep -c "AC-004-01" frontend/src/data/routes.test.ts`
  · Depends on: —
- [x] **T-07** — `notFound` group (`title`, `heading`, `message`, `homeLink`) in `AppDictionary`,
  EN and ES with NF-01 … NF-04 exactly (§7, typographic ’ in NF-03 EN). Test first in
  `dictionaries.test.ts`: AC-004-07 (literal NF-01 … NF-04 per language) · Mutation: ES
  `message` with "ha movido" → red · AC: AC-004-07 · Files: `frontend/src/types/i18n.ts`,
  `frontend/src/i18n/en.ts`, `frontend/src/i18n/es.ts`, `frontend/src/i18n/dictionaries.test.ts`
  · Verify:
  `npm test --prefix frontend -- src/i18n/dictionaries.test.ts && grep -n "Página no encontrada" frontend/src/i18n/es.ts && grep -c "AC-004-07" frontend/src/i18n/dictionaries.test.ts`
  · Depends on: —
- [x] **T-08** — `NotFoundPage.tsx` (default export; plan §1.5: Helmet NF-01 title, NF-03
  description (D-5), `noindex`; minimal navbar; `h1.section-title` NF-02; NF-03; `a.btn-primary`
  NF-04 to `/`; footer; no motion). `Navbar.tsx`: `variant?: "home" | "minimal"` (minimal: brand
  `<a href="/">`, no section links, no menu). `NavbarControls.tsx`: menu props optional, button
  only when `onToggleMenu` is given. Test first: `NotFoundPage.test.tsx` AC-004-10 (EN, then a
  language switch to ES: `h1` NF-02, sentence NF-03, link NF-04 with `href="/"`; no
  "Menu" button; brand link `href="/"`) · Mutation: link `href="#home"` → red · AC: AC-004-10 ·
  Files: `frontend/src/NotFoundPage.tsx`, `frontend/src/NotFoundPage.test.tsx`,
  `frontend/src/components/layout/Navbar.tsx`,
  `frontend/src/components/layout/NavbarControls.tsx` · Verify:
  `npm test --prefix frontend -- src/NotFoundPage.test.tsx && grep -n "noindex" frontend/src/NotFoundPage.tsx && grep -n 'href="/"' frontend/src/components/layout/Navbar.tsx`
  · Depends on: T-04, T-07
- [x] **T-09** — `frontend/src/routeComponents.tsx` (`ROUTE_COMPONENTS`), `entry-server.tsx`
  (`renderElementToHtml`, `renderRoute`; `renderToPipeableStream` + `onAllReady`; `onError` and
  `onShellError` reject with the route id; Helmet head string) and
  `utils/prerenderTemplate.ts` (`injectRoute`). Tests first: `entry-server.test.tsx`
  (`// @vitest-environment node`): AC-004-03 — a fixture component reading `window.innerWidth`
  inside a `Suspense` + `lazy` boundary and one outside → both reject with a message containing
  the fixture route id; `renderRoute("home")` resolves with the hero name, a project title and
  no "Loading..."; `head` has one `<title>`. `prerenderTemplate.test.ts`: injects into
  `#root` with `data-route`, head before `</head>`, throws on a template without the marker ·
  Mutation: `onError` only records (no reject) → the in-boundary case red; `renderToString`
  instead of the stream → "no Loading..." red · AC: AC-004-03 · Files:
  `frontend/src/routeComponents.tsx`, `frontend/src/entry-server.tsx`,
  `frontend/src/entry-server.test.tsx`, `frontend/src/utils/prerenderTemplate.ts`,
  `frontend/src/utils/prerenderTemplate.test.ts` · Verify:
  `npm test --prefix frontend -- src/entry-server.test.tsx src/utils/prerenderTemplate.test.ts && grep -n "onAllReady" frontend/src/entry-server.tsx && grep -n "@vitest-environment node" frontend/src/entry-server.test.tsx && ! grep -n "renderToString" frontend/src/entry-server.tsx`
  · Depends on: T-05, T-06, T-08
- [x] **T-09a** — Approved by Hernán 2026-12-05: guard window-dependent shims in
  `frontend/src/test/setup.ts` so node-environment tests can load it; outside the original plan,
  Procedure 5. Wrap the `matchMedia` shim, the `IntersectionObserver` shim and
  `localStorage.clear()` in `typeof window !== "undefined"`; nothing else · AC: none (enables
  AC-004-03 in T-09) · Files: `frontend/src/test/setup.ts` · Verify:
  `npm test --prefix frontend` (jsdom suites unchanged) · Depends on: — · Blocks: T-09
- [x] **T-10** — `frontend/src/prerender.ts` (runner: read `dist/index.html`, render each
  `ROUTES` entry with a 30 s timeout, write `dist/<outputFile>`); `package.json` `build` =
  `tsc -b && vite build && vite build --ssr src/prerender.ts --outDir dist-ssr && node dist-ssr/prerender.js`;
  `main.tsx`: `hydrateRoot` with the component from `data-route`; ignore `dist-ssr/` in
  `.gitignore` (`frontend/dist-ssr/`), `frontend/.prettierignore` and ESLint `ignores`;
  `vitest.config.ts` coverage excludes `src/prerender.ts`. If the SSR bundle fails on a CJS/ESM
  import (plan R-P1), add `ssr.noExternal` for that package in `vite.config.ts`. Exploratory
  browser check (Playwright MCP, build + preview): `/` loads with no console error other than
  Turnstile, EN and ES, dark and light; preview stopped by PID · Mutation: rename a route
  component import → build exits non-zero naming the route · AC: AC-004-02 (build part) ·
  Files: `frontend/src/prerender.ts`, `frontend/package.json`, `frontend/src/main.tsx`,
  `.gitignore`, `frontend/.prettierignore`, `frontend/eslint.config.js`,
  `frontend/vitest.config.ts`, `frontend/vite.config.ts` · Verify:
  `npm run build --prefix frontend && grep -c 'data-route="home"' frontend/dist/index.html && grep -c 'data-route="notFound"' frontend/dist/404.html && grep -q "Hernán David Cardona" frontend/dist/index.html && ! grep -q "Loading\.\.\." frontend/dist/index.html && grep -n "hydrateRoot" frontend/src/main.tsx && [ -z "$(git status --porcelain frontend/dist-ssr)" ]`
  · Depends on: T-09
- [x] **T-11** — `vite.config.ts`: `notFoundPreviewPlugin()` (`configurePreviewServer`
  pre-hook, plan §1.6; JSDoc; ≤ 40 lines per function) · Mutation: plugin removed → `/does-not-exist`
  answers 200 · AC: AC-004-13 (local status precondition; asserted in T-23) · Files:
  `frontend/vite.config.ts` · Verify (Git Bash; preview started in the background and stopped
  by PID):
  `npm run build --prefix frontend && (npm run preview --prefix frontend -- --port 4174 --strictPort &) && curl -s --retry 15 --retry-connrefused --retry-delay 1 -o /dev/null http://localhost:4174/ && [ "$(curl -s -o /dev/null -w '%{http_code}' -H 'Accept: text/html' http://localhost:4174/does-not-exist)" = 404 ] && curl -s -H 'Accept: text/html' http://localhost:4174/does-not-exist | grep -q "Page not found" && [ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:4174/)" = 200 ] && [ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:4174/404.html)" = 200 ]`
  then stop the preview by PID (`Get-NetTCPConnection -LocalPort 4174` → `Stop-Process`) ·
  Depends on: T-10
- [x] **T-12** — Content check (plan §1.7): `utils/prerenderContent.ts`
  (`extractRootText`, `getPrimaryText`, `findMissingText`), `utils/prerenderOutput.check.ts`
  (AC-004-05 one `it` per string grouped by route; AC-004-02, AC-004-04, AC-004-30, AC-004-16
  assertions), `vitest.prerender.config.ts` (jsdom, `src/**/*.check.ts`, coverage off),
  `tsconfig.node.json` include, `vitest.config.ts` coverage exclude `src/**/*.check.ts`,
  `package.json` script `check:prerender`, CI `frontend` job step "Content check (NFR-005)"
  after "Build". Tests first: `prerenderContent.test.ts` AC-004-06 (fixture with the
  "Loading..." fallback → reports the missing strings and route; a string only in `<title>` or
  an `alt` → fails; "’" as `&#x2019;` → passes) · Mutation: delete one project title from the
  built `dist/index.html` (untracked; the next build restores it) → `check:prerender` red,
  naming the string · AC: AC-004-02, AC-004-04, AC-004-05, AC-004-06, AC-004-16, AC-004-30 ·
  Files: `frontend/src/utils/prerenderContent.ts`, `frontend/src/utils/prerenderContent.test.ts`,
  `frontend/src/utils/prerenderOutput.check.ts`, `frontend/vitest.prerender.config.ts`,
  `frontend/tsconfig.node.json`, `frontend/vitest.config.ts`, `frontend/package.json`,
  `.github/workflows/ci.yml` · Verify:
  `npm test --prefix frontend -- src/utils/prerenderContent.test.ts && npm run build --prefix frontend && npm run check:prerender --prefix frontend && grep -n "check:prerender" .github/workflows/ci.yml`
  · Depends on: T-11
- [x] **T-12a** — Approved by Hernán 2026-12-06 ("sí, adelante con las dos"): content check fails
  on unresolved Suspense boundaries (QS-02, spec E2, validation cycle 1). In
  `prerenderOutput.check.ts`, one AC-004-06 assertion per route that the built HTML holds no
  `<template id="B:`, no `hidden id="S:`, no `$RC(` and no `enDictionary.common.loading`, with a
  failure message naming the route · Mutation M1: `onAllReady` → `onShellReady` in
  `entry-server.tsx`, rebuild → `check:prerender` red naming `home` · AC: AC-004-06 · Files:
  `frontend/src/utils/prerenderOutput.check.ts` · Verify:
  `npm run build --prefix frontend && npm run check:prerender --prefix frontend` · Depends on: T-12

## Phase 3 — Core: light-theme contrast at rest (D-2 = A, D-3 = A)

- [x] **T-13** — `ProjectCardActions.tsx` `ACCENT_BUTTON_CLASSES` and the active label in
  `ProjectFilterBar.tsx`: add `[.theme-light_&]:text-text-primary` (dark theme, border, tint
  unchanged). Test in `ProjectFilterBar.test.tsx`: the active filter label carries the light
  override class (AC-004-31 is asserted in the browser in T-24). Exploratory browser check
  (build + preview, light, 1280 px): computed card button and active pill text color =
  `rgb(16, 29, 48)`; dark unchanged · Mutation: class removed → the component assertion red ·
  AC: AC-004-31 (prep), AC-004-12 (prep) · Files:
  `frontend/src/components/ui/ProjectCardActions.tsx`,
  `frontend/src/components/ui/ProjectFilterBar.tsx`,
  `frontend/src/components/ui/ProjectFilterBar.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/ui/ProjectFilterBar.test.tsx && [ "$(grep -l '\[.theme-light_&\]:text-text-primary' frontend/src/components/ui/ProjectCardActions.tsx frontend/src/components/ui/ProjectFilterBar.tsx | wc -l)" -eq 2 ]`
  · Depends on: T-12
- [x] **T-13a** — Approved by Hernán 2026-12-05 ("A, adelante"): keep the card button icons
  accent-colored in the light theme per D-2 A (T-13 follow-up). KeyIcon / PlayIcon stroke
  `currentColor`, so after T-13 they took the light label color. In `ProjectCardActions.tsx`
  wrap the icon of each accent button in a decorative `<span aria-hidden="true">` with
  `text-accent-cyan` (tokens only; label, border and tint unchanged; KeyIcon / PlayIcon files
  untouched). Test first in `ProjectCard.test.tsx`: AC-004-31 (icon wrapper is `aria-hidden`
  with `text-accent-cyan`; the button keeps `[.theme-light_&]:text-text-primary`) · Mutation:
  `text-accent-cyan` removed from the wrapper → red · AC: AC-004-31 (prep) · Files:
  `frontend/src/components/ui/ProjectCardActions.tsx`,
  `frontend/src/components/ui/ProjectCard.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/ui/ProjectCard.test.tsx` · Depends on: T-13

## Phase 4 — Optional groups (kept at G-Spec)

- [x] **T-14** — O-2: `LanguageContext.tsx` effect sets `document.documentElement.lang`;
  `alt=""` on the skill chip icons (`AboutSkillsGrid.tsx`), the stack chip icons
  (`ProjectStackList.tsx`) and the GitHub / LinkedIn icons (`HeroProfileLinks.tsx`). Tests first:
  `LanguageContext.test.tsx` AC-004-19 (ES then EN → `lang` `es` then `en`);
  AC-004-20 in `AboutSkillsGrid.test.tsx`, `ProjectCard.test.tsx`, `HeroSection.test.tsx`
  (images have `alt=""`; each chip's accessible text is its label once). **Test edit
  (listed):** `AboutSkillsGrid.test.tsx` AC-003-07 queries images by `getAllByAltText("<label>
  icon")` and counts `getAllByRole("img")` (72) → query by `img` selector (decorative images have
  no `img` role) · Mutation: one chip `alt` back to `` `${skill.label} icon` `` → red · AC:
  AC-004-19, AC-004-20 · Files: `frontend/src/context/LanguageContext.tsx`,
  `frontend/src/context/LanguageContext.test.tsx`,
  `frontend/src/components/sections/AboutSkillsGrid.tsx`,
  `frontend/src/components/sections/AboutSkillsGrid.test.tsx`,
  `frontend/src/components/ui/ProjectStackList.tsx`,
  `frontend/src/components/ui/ProjectCard.test.tsx`,
  `frontend/src/components/sections/HeroProfileLinks.tsx`,
  `frontend/src/components/sections/HeroSection.test.tsx` · Verify:
  `npm test --prefix frontend -- src/context/LanguageContext.test.tsx src/components/sections/AboutSkillsGrid.test.tsx src/components/ui/ProjectCard.test.tsx src/components/sections/HeroSection.test.tsx && grep -n "documentElement.lang" frontend/src/context/LanguageContext.tsx && ! grep -n ' icon`}' frontend/src/components/sections/AboutSkillsGrid.tsx frontend/src/components/ui/ProjectStackList.tsx && ! grep -nE '"(GitHub|LinkedIn) icon"' frontend/src/components/sections/HeroProfileLinks.tsx`
  · Depends on: T-13
- [x] **T-14a** — Approved by Hernán 2026-12-05 ("sobre 14a adelante, si"): decorative alt on
  ContactAlternatives and ProjectLink icons (T-14 follow-up, DEBT-023). `alt=""` on the GitHub /
  LinkedIn chip icons in `ContactAlternatives.tsx` (the unused `iconAlt` field is removed) and on
  the `ProjectLink.tsx` icon (link and pending placeholder). Tests first: AC-004-20 in
  `ContactAlternatives.test.tsx` and a new `ProjectLink.test.tsx` (images have `alt=""`; the
  accessible name / text reads the label once, EN and ES) · Mutation: `ProjectLink` alt back to
  `` `${label} icon` `` → red · AC: AC-004-20 · Files:
  `frontend/src/components/sections/ContactAlternatives.tsx`,
  `frontend/src/components/sections/ContactAlternatives.test.tsx`,
  `frontend/src/components/ui/ProjectLink.tsx`, `frontend/src/components/ui/ProjectLink.test.tsx`
  · Verify:
  `npm test --prefix frontend -- src/components/sections/ContactAlternatives.test.tsx src/components/ui/ProjectLink.test.tsx`
  · Depends on: T-14
- [x] **T-15** — O-5 dictionary: keys of plan §1.10 for K-01 … K-11 in `AppDictionary`, EN and
  ES exactly as §7 (K-04: reuse `contactActions.emailCopied` only if it equals "Copied!" /
  "¡Copiado!", else add `portfolio.copiedLabel`; record which in Evidence). Test first in
  `dictionaries.test.ts`: AC-004-24 (dictionary part, literal per language) · Mutation: ES K-07
  title "Modo Claro" → red · AC: AC-004-24 · Files: `frontend/src/types/i18n.ts`,
  `frontend/src/i18n/en.ts`, `frontend/src/i18n/es.ts`, `frontend/src/i18n/dictionaries.test.ts`
  · Verify:
  `npm test --prefix frontend -- src/i18n/dictionaries.test.ts && grep -n "Cargando..." frontend/src/i18n/es.ts && grep -n "Visitar perfil de LinkedIn" frontend/src/i18n/es.ts`
  · Depends on: T-07
- [x] **T-16** — O-1: `useModalBehavior(onClose, dialogRef)` (plan §1.10: focus in, Tab /
  Shift+Tab trap, return focus on unmount); both modals pass a ref on the `role="dialog"` node.
  Tests first: new `CredentialsModal.test.tsx` and `VideoModal.test.tsx` AC-004-18 (trigger
  button focused, modal mounted → focus inside the dialog; Tab from the last focusable → first,
  Shift+Tab from the first → last; Esc, close button, backdrop click and Tab-then-Esc → unmount
  and focus back on the trigger) · Mutation: no focus return → red · AC: AC-004-18 (C part) ·
  Files: `frontend/src/hooks/useModalBehavior.ts`,
  `frontend/src/components/ui/CredentialsModal.tsx`,
  `frontend/src/components/ui/CredentialsModal.test.tsx`,
  `frontend/src/components/ui/VideoModal.tsx`, `frontend/src/components/ui/VideoModal.test.tsx`
  · Verify:
  `npm test --prefix frontend -- src/components/ui/CredentialsModal.test.tsx src/components/ui/VideoModal.test.tsx && grep -c "AC-004-18" frontend/src/components/ui/CredentialsModal.test.tsx frontend/src/components/ui/VideoModal.test.tsx`
  · Depends on: T-14
- [x] **T-17** — O-5 credentials dialog: close `aria-label` K-01; user row label K-02;
  `CredentialRow` copy button name K-03, full label in a `w-20` gutter (no `slice`), copy through
  `useCopyToClipboard(value)` with K-04 / K-05 in an `aria-live="polite"` span; the modal-level
  `handleCopy` is removed. Tests first in `CredentialsModal.test.tsx`: AC-004-23 (EN then ES:
  close name, "Usuario" / "Contraseña" gutter text, copy names; `writeText` rejecting → K-05 in
  the live region, no unhandled rejection) · Mutation: `label.slice(0, 4)` back → red · AC:
  AC-004-23 (C part) · Files: `frontend/src/components/ui/CredentialsModal.tsx`,
  `frontend/src/components/ui/CredentialRow.tsx`,
  `frontend/src/components/ui/CredentialsModal.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/ui/CredentialsModal.test.tsx && ! grep -nE 'aria-label="Close"|label="User"|slice\(0, 4\)' frontend/src/components/ui/CredentialsModal.tsx frontend/src/components/ui/CredentialRow.tsx && ! grep -nF '`Copy ${' frontend/src/components/ui/CredentialRow.tsx`
  · Depends on: T-15, T-16
- [x] **T-18** — O-5 remaining strings: `NavbarControls.tsx` K-06, K-07 (`aria-label` and
  `title`, both theme states); `VideoModal.tsx` K-01, K-08 (dialog name and iframe `title`);
  `App.tsx` K-09 fallback; `HeroProfileLinks.tsx` K-10, K-11; `ContactForm.tsx` submit
  `aria-label` removed. Tests first: new `NavbarControls.test.tsx` (ES: "Menú", K-07 in dark and
  light states); `VideoModal.test.tsx` (ES dialog name, close name); `HeroSection.test.tsx`
  (K-10, K-11 in ES); `ContactSection.test.tsx` (submit has no `aria-label`, name = visible label
  in EN and ES); K-09: a test that renders `App` with a never-resolving lazy section is not
  practical → covered by the AC-004-24 grep plus the dictionary test (T-15) · Mutation: submit
  `aria-label` back → red · AC: AC-004-24 · Files:
  `frontend/src/components/layout/NavbarControls.tsx`,
  `frontend/src/components/layout/NavbarControls.test.tsx`,
  `frontend/src/components/ui/VideoModal.tsx`, `frontend/src/components/ui/VideoModal.test.tsx`,
  `frontend/src/App.tsx`, `frontend/src/components/sections/HeroProfileLinks.tsx`,
  `frontend/src/components/sections/HeroSection.test.tsx`,
  `frontend/src/components/sections/ContactForm.tsx`,
  `frontend/src/components/sections/ContactSection.test.tsx` · Verify:
  `npm test --prefix frontend -- src/components/layout/NavbarControls.test.tsx src/components/ui/VideoModal.test.tsx src/components/sections/HeroSection.test.tsx src/components/sections/ContactSection.test.tsx && ! grep -rnF -e 'aria-label="Close"' -e 'label="User"' -e '>Menu<' -e '`Copy ${' -e 'demo video`' -e 'Loading...' -e '"Switch to light mode"' -e '"Light mode"' -e '"Visit GitHub profile"' -e '"Visit LinkedIn profile"' -e '"Send contact message"' --include='*.tsx' --exclude='*.test.tsx' frontend/src/components frontend/src/App.tsx`
  · Depends on: T-17
- [x] **T-18a** — Approved by Hernán 2026-12-06 ("sí, apruebo T-18a y DEBT-033, opción A"):
  navbar header row wraps at small widths so wider fonts never cause horizontal scroll (PR #15
  CI e2e, NFR-012, AC-004-11 (g), AC-004-23; validation cycle 3). In `Navbar.tsx` the header
  row gets `flex-wrap gap-x-3 gap-y-2 md:flex-nowrap` (both variants, home and minimal; tokens
  only); `md` and up stay one row. Durable guard in `hydration.spec.ts`: AC-004-11 (g) at
  360×640 on `/` and `/does-not-exist` with a wide fallback font injected
  (`Verdana, "DejaVu Sans"`), no horizontal scroll. Root cause (brand fonts never loaded) is
  DEBT-033 in `docs/roadmap.md`. Option A: AC-004-08 is verified in production after merge
  (the Vercel preview is behind Vercel Authentication) · Mutation: `flex-wrap` removed → the
  `/` wide-font case red · AC: AC-004-11 (g), AC-004-23 (NFR-012) · Files:
  `frontend/src/components/layout/Navbar.tsx`, `frontend/e2e/hydration.spec.ts`,
  `docs/roadmap.md`, `specs/004-routing-prerender/tasks.md` · Verify:
  `npm run build --prefix frontend && npm run e2e --prefix frontend -- e2e/hydration.spec.ts`
  · Depends on: T-18, T-21
- [x] **T-19** — O-3 light hovers (D-2 = A): in the light theme the hover text of
  `btn-secondary` (`index.css`: `html.theme-light .btn-secondary:hover` keeps `text-primary`),
  the contact chips (`ContactAlternatives.tsx`), the Copy email button (`CopyEmailControl.tsx`),
  the Download CV link (`DownloadCvLink.tsx`) and the skill chips (`AboutSkillsGrid.tsx`) stays
  `text-primary` (`[.theme-light_&]:hover:text-text-primary`); the border keeps
  `hover:border-accent-cyan`; transitions stay ≤ 200 ms; dark unchanged. If a hover class lives
  in a file not listed here, stop and ask · Mutation: one override removed → T-24 red (no
  component assertion for hover) · AC: AC-004-21 (prep) · Files:
  `frontend/src/styles/index.css`, `frontend/src/components/sections/ContactAlternatives.tsx`,
  `frontend/src/components/ui/CopyEmailControl.tsx`,
  `frontend/src/components/ui/DownloadCvLink.tsx`,
  `frontend/src/components/sections/AboutSkillsGrid.tsx` · Verify:
  `grep -n "html.theme-light .btn-secondary:hover" frontend/src/styles/index.css && [ "$(grep -l '\[.theme-light_&\]:hover:text-text-primary' frontend/src/components/sections/ContactAlternatives.tsx frontend/src/components/ui/CopyEmailControl.tsx frontend/src/components/ui/DownloadCvLink.tsx frontend/src/components/sections/AboutSkillsGrid.tsx | wc -l)" -eq 4 ]`
  · Depends on: T-18
- [x] **T-20** — O-6 test hygiene: `frontend/src/test/SwitchToSpanish.tsx` (one helper, JSDoc)
  used by `AboutSection`, `ContactAlternatives`, `ContactSection`, `HeroSection` and
  `DownloadCvLink` tests (their local copies removed); `README_TECH_STACK` entries in README
  order (C-02); AC-003-08 in `AboutSection.test.tsx` checks all 36 skill labels (C-03); the
  redundant `toHaveTextContent` in `ContactSection.test.tsx` removed (QS-03). Record the test
  count before and after in Evidence (after ≥ before) · Mutation: swap two `README_TECH_STACK`
  entries back → the order assertion red · AC: AC-004-26 · Files:
  `frontend/src/test/SwitchToSpanish.tsx`,
  `frontend/src/components/sections/AboutSection.test.tsx`,
  `frontend/src/components/sections/ContactAlternatives.test.tsx`,
  `frontend/src/components/sections/ContactSection.test.tsx`,
  `frontend/src/components/sections/HeroSection.test.tsx`,
  `frontend/src/components/ui/DownloadCvLink.test.tsx`, `frontend/src/data/skills.test.ts` ·
  Verify:
  `test -f frontend/src/test/SwitchToSpanish.tsx && [ -z "$(grep -rln 'function SwitchToSpanish' frontend/src --include='*.test.tsx')" ] && npm test --prefix frontend`
  · Depends on: T-19
- [x] **T-20a** — Approved by Hernán 2026-12-06 ("sí, adelante con las dos"): make AC-003-08
  scoped and fast (QS-01 / E-1, validation cycle 1). In `AboutSection.test.tsx` the 36 skill
  chips are collected in one walk over `#about` before and after the switch (one element per
  label, in `skills` order) instead of 72 whole-document `getByText` queries; the C-03 intent
  (every chip is the same node after the switch) is kept. No timeout change, no production
  code · Mutation: one `AboutSkillsGrid` chip keyed by language (remounts on switch) → AC-003-08
  red · AC: AC-003-08 · Files: `frontend/src/components/sections/AboutSection.test.tsx` ·
  Verify: `npm test --prefix frontend` 3 runs, AC-003-08 duration recorded · Depends on: T-20

## Phase 5 — e2e suite (Playwright + local axe)

- [x] **T-21** — Add dev dependencies pinned exactly (`npm install --save-dev --save-exact
  @playwright/test@1.65.1 axe-core@4.14.1 --prefix frontend`); one-time
  `cd frontend && npx playwright install chromium`; `playwright.config.ts` (plan §1.8);
  `tsconfig.e2e.json` + reference in `tsconfig.json`; ESLint block for `e2e/**` (test
  relaxations) and Playwright output in `ignores`; `.prettierignore` and `.gitignore`
  (`frontend/test-results/`, `frontend/playwright-report/`); `package.json` script `e2e`;
  `e2e/support/{consoleGuard,storage}.ts`; `e2e/hydration.spec.ts` AC-004-11 (a) … (g) at
  360×640 and 1280×720 for no stored value, `es`, `light` (module request held back for (b) and
  (c); "Loading..." sampled every 50 ms until 2 s after `load`; `MutationObserver` for (d)) ·
  Mutation: in `LanguageContext.tsx` call `updateLanguage("es")` without `startTransition` →
  (c) red; reverted · AC: AC-004-11 · Files: `frontend/package.json`,
  `frontend/package-lock.json`, `frontend/playwright.config.ts`, `frontend/tsconfig.json`,
  `frontend/tsconfig.e2e.json`, `frontend/eslint.config.js`, `frontend/.prettierignore`,
  `.gitignore`, `frontend/e2e/support/consoleGuard.ts`, `frontend/e2e/support/storage.ts`,
  `frontend/e2e/hydration.spec.ts` · Verify:
  `grep -nE '"@playwright/test": "1\.65\.1"|"axe-core": "4\.14\.1"' frontend/package.json && npm run build --prefix frontend && npm run e2e --prefix frontend -- e2e/hydration.spec.ts && git check-ignore -q frontend/test-results && git check-ignore -q frontend/playwright-report`
  and, after the commit, `git status --porcelain` prints nothing · Depends on: T-20
- [x] **T-22** — `e2e/support/axe.ts` (`injectAxe` via `addScriptTag({ path })` from
  `createRequire(import.meta.url).resolve("axe-core/axe.min.js")`; `scanSections`, baseline
  method) and `e2e/axe.spec.ts` AC-004-12: `/` and `/does-not-exist`, dark and light, 360×640 and
  1280×720 → 0 serious, 0 critical (no exclusions with D-3 = A) · Mutation: re-add the submit
  `aria-label` → red; reverted · AC: AC-004-12 · Files: `frontend/e2e/support/axe.ts`,
  `frontend/e2e/axe.spec.ts` · Verify:
  `npm run build --prefix frontend && npm run e2e --prefix frontend -- e2e/axe.spec.ts && ! grep -rnE "cdn|cdnjs|unpkg|jsdelivr" frontend/e2e`
  · Depends on: T-21
- [x] **T-23** — `e2e/notFound.spec.ts` AC-004-13 (status 404 on `/does-not-exist`, NF-01 EN
  title, NF-02 heading, NF-04 goes to `/`; `es` stored → NF-02 ES after hydration; no
  horizontal scroll at 360 px) and `e2e/firstPaint.spec.ts` AC-004-14 (module held back, `light`
  stored → `theme-light` present; with and without `reducedMotion: "reduce"` the `h1` computed
  opacity 1 and transform `none`) · Mutation: `h1` back to `motion.h1` → AC-004-14 red; reverted
  · AC: AC-004-13, AC-004-14 · Files: `frontend/e2e/notFound.spec.ts`,
  `frontend/e2e/firstPaint.spec.ts` · Verify:
  `npm run build --prefix frontend && npm run e2e --prefix frontend -- e2e/notFound.spec.ts e2e/firstPaint.spec.ts`
  · Depends on: T-22
- [x] **T-24** — `e2e/support/contrast.ts` and `e2e/contrast.spec.ts`: AC-004-31 (light: card
  accent buttons at rest ≥ 4.5:1 on their surface; color equals the `--text-primary` token; dark
  ratios equal the baseline values) and AC-004-21 (light hover of `btn-secondary`, contact
  chips, Copy email, Download CV, a skill chip ≥ 4.5:1 on `surface-base`, `surface-card`,
  `surface-muted` where they appear; dark unchanged; chip hover color final within 300 ms) ·
  Mutation: remove the T-13 override → AC-004-31 red; reverted · AC: AC-004-31, AC-004-21 ·
  Files: `frontend/e2e/support/contrast.ts`, `frontend/e2e/contrast.spec.ts` · Verify:
  `npm run build --prefix frontend && npm run e2e --prefix frontend -- e2e/contrast.spec.ts`
  · Depends on: T-23
- [x] **T-25** — `e2e/modals.spec.ts`: AC-004-18 (E: credentials and video dialogs opened from
  their card buttons by keyboard; focus inside, Tab cycle, Esc / close / backdrop / Tab-then-Esc
  return focus to the trigger. Video dialog per the narrowed AC (spec v0.3, F-T16-1): Tab
  enters the player and focus never leaves the dialog (`document.activeElement` is the iframe
  or inside the dialog after each press); Esc is pressed only with focus on a dialog element
  outside the player — on Close at open, and on Close after Tab cycles through the player and
  back (Shift+Tab from the iframe) — and must close and return focus to the trigger; no test
  presses Esc with focus inside the iframe) and AC-004-23 (E: ES, 360 px, credentials dialog has no horizontal
  overflow: `scrollWidth ≤ clientWidth` on the panel and rows) · Mutation: remove the focus trap
  → red; reverted · AC: AC-004-18, AC-004-23 · Files: `frontend/e2e/modals.spec.ts` · Verify:
  `npm run build --prefix frontend && npm run e2e --prefix frontend -- e2e/modals.spec.ts && npm run e2e --prefix frontend`
  · Depends on: T-24
- [x] **T-25a** — Approved by Hernán 2026-12-06 (option C, beyond the 3-cycle limit): skip the 6
  video-dialog Shift+Tab cases on CI only; root cause and lifting the exception go to spec 005
  (DEBT-034). PR #15 CI `e2e` (run 47689943362) failed persistently on "Tab into the player,
  Shift+Tab back to Close, {Esc | close button | backdrop} closes" (360×640 and 1280×720):
  "Shift+Tab from the player returns to Close … Received: inactive"; they pass locally on
  Windows. Each of the 6 cases calls `test.fixme(!!process.env.CI, "DEBT-034: …")`; every other
  case (credentials dialog, video Tab cycle, video Esc on open, AC-004-23) stays active on CI.
  No production code · AC: AC-004-18 (CI exception) · Files: `frontend/e2e/modals.spec.ts`,
  `docs/roadmap.md`, `specs/004-routing-prerender/tasks.md` · Verify:
  `npm run build --prefix frontend && CI= npm run e2e --prefix frontend -- e2e/modals.spec.ts`
  (22 passed) and `CI=1 npm run e2e --prefix frontend -- e2e/modals.spec.ts` (6 skipped, 16
  passed)
- [x] **T-26** — CI and commands: `.github/workflows/ci.yml` new job `e2e` (plan §1.8; not a
  required check); the AC-000-12 guard in the `api` job replaces
  `grep -q 'defined in spec 004 (Playwright)' AGENTS.md` with
  `grep -q 'npm run e2e --prefix frontend' AGENTS.md && grep -q 'check:prerender' AGENTS.md`;
  `AGENTS.md` "Project commands": row "e2e" = `npm run build --prefix frontend` then
  `npm run e2e --prefix frontend` (first time: `cd frontend && npx playwright install chromium`),
  new row "Content check" = `npm run check:prerender --prefix frontend` (after build) · AC:
  AC-004-25 · Files: `.github/workflows/ci.yml`, `AGENTS.md` · Verify:
  `grep -n "npm run e2e --prefix frontend" AGENTS.md && grep -n "check:prerender" AGENTS.md && ! grep -n "defined in spec 004" AGENTS.md .github/workflows/ci.yml && grep -nE "^  e2e:" .github/workflows/ci.yml && ! grep -q '†' AGENTS.md && grep -q 'format:check' AGENTS.md`
  (the last two are the rest of the AC-000-12 guard, run by hand)
  · Depends on: T-25

## Phase 6 — Measurements (M ACs)

- [x] **T-27** — After-measurements in `baseline.md` (new section "After (T-27)"): Lighthouse
  12.8.2 mobile, 5 runs, the `baseline.md` §1 command on build + preview; per run LCP, CLS, LCP
  element; median. Gate: median LCP ≤ 2500 ms, median CLS ≤ 0.1, LCP element the hero `h1` in
  5 / 5 — otherwise **stop and escalate** (OQ-004-06 (a)). Also: initial JS gzip from the
  no-`VITE_*` build (< 106.28 kB, three section chunks separate); informational: one stored-ES
  load CLS (performance trace). Row format: `| after run N | <LCP ms> | <CLS> | <LCP element> |` and
  `| **after median** | … |`. Preview stopped by PID · AC: AC-004-15, AC-004-16 (evidence) ·
  Files: `specs/004-routing-prerender/baseline.md` · Verify:
  `[ "$(grep -cE '^\| after run [1-5] \|' specs/004-routing-prerender/baseline.md)" -eq 5 ] && grep -nE '^\| \*\*after median\*\* \|' specs/004-routing-prerender/baseline.md`
  · Depends on: T-26
- [x] **T-28** — DEBT-010 (AC-004-17): fresh context, 1280×720, `reducedMotion: "reduce"`, load
  `/`, wait 2 s, scroll home → portfolio → about → contact waiting 2 s after each; count elements
  with a non-zero `translateY` per section in view / out of view; 3 runs (same numbers or a
  range), recorded in `baseline.md` section "AC-004-17". `docs/roadmap.md`: DEBT-010 rewritten
  (cause: `once: false` replay in `REPLAY_VIEWPORT`; method; numbers) and closed as by design
  (OQ-004-08 (a)); new **DEBT-030** "entries replay their opacity fade every time a section
  re-enters the viewport under reduced motion (NFR-004)" Open (OQ-004-18 (a), D-4) · AC:
  AC-004-17 · Files: `specs/004-routing-prerender/baseline.md`, `docs/roadmap.md` · Verify:
  `grep -n "AC-004-17" specs/004-routing-prerender/baseline.md && grep -nE "^\| DEBT-010 \|.*once: false.*Closed" docs/roadmap.md && grep -nE "^\| DEBT-030 \|.*reduced motion" docs/roadmap.md`
  · Depends on: T-27

## Phase 7 — Docs and harness

- [x] **T-29** [P] — `docs/glossary.md`: rows Route / route table (`AppRoute`, `ROUTES`,
  `frontend/src/data/routes.ts`), Pre-rendered HTML (forbidden: "SSR page", "static page"),
  Not-found page (`NotFoundPage`, `404.html`; forbidden: "404 page", "error page"), Content
  check (`check:prerender`) · AC: — (spec Docs list) · Files: `docs/glossary.md` · Verify:
  `[ "$(grep -cE '^\| (Route|Pre-rendered HTML|Not-found page|Content check) ' docs/glossary.md)" -eq 4 ]`
  · Depends on: —
- [x] **T-30** [P] — `docs/requirements/functional.md`: new **FR-023 — Not-found page** (an
  unknown path answers HTTP 404 with a bilingual, branded page and a link home; OQ-004-14 (a));
  `docs/ux/ui-brief.md`: screen **UI-09 Not-found page** row (Visitor; FR-023; Must) · AC: — ·
  Files: `docs/requirements/functional.md`, `docs/ux/ui-brief.md` · Verify:
  `grep -n "^## FR-023 — Not-found page" docs/requirements/functional.md && grep -nE "^\| UI-09 \|.*FR-023" docs/ux/ui-brief.md`
  · Depends on: —
- [x] **T-31** [P] — `docs/architecture/overview.md`: the pipeline (build steps, route table,
  server entry, hydration by `data-route`, preview 404 plugin) replaces "e2e … spec 004"; the
  testing strategy names `npm run e2e --prefix frontend` and `npm run check:prerender --prefix
  frontend` · AC: — · Files: `docs/architecture/overview.md` · Verify:
  `grep -n "npm run e2e --prefix frontend" docs/architecture/overview.md && grep -n "check:prerender" docs/architecture/overview.md && ! grep -n "spec 004, together with" docs/architecture/overview.md`
  · Depends on: —
- [x] **T-32** [P] — `.harness/agents/reviewer.md` (lines 39-41: axe is now
  `axe-core` from `node_modules` via `npm run e2e`; never a CDN) and
  `.harness/skills/testing-conventions/SKILL.md` line 12 (e2e lives in `frontend/e2e/`, run with
  `npm run e2e --prefix frontend`; rules for `*.spec.ts` in one line); then
  `node .harness/sync-claude-code.mjs` · AC: — · Files: `.harness/agents/reviewer.md`,
  `.harness/skills/testing-conventions/SKILL.md`, `.claude/agents/reviewer.md`,
  `.claude/skills/testing-conventions/SKILL.md` (and any other file the generator rewrites
  identically) · Verify:
  `node .harness/sync-claude-code.mjs && ! grep -n "until spec 004" .harness/agents/reviewer.md .claude/agents/reviewer.md && ! grep -n "defined in spec 004" .harness/skills/testing-conventions/SKILL.md .claude/skills/testing-conventions/SKILL.md && git diff --exit-code .claude`
  (after the commit) · Depends on: —
- [x] **T-33** — After validation APPROVED: `docs/roadmap.md` row 004 status; DEBT-028, DEBT-021
  closed with T-27 / T-24 evidence; DEBT-011, DEBT-015, DEBT-016, DEBT-023, DEBT-025, DEBT-026,
  DEBT-027 closed with their task evidence; `docs/traceability.md` FR-012 → AC-004-02, 04, 05,
  06, 08, 30 and tests; new FR-023 row → AC-004-07, AC-004-10, AC-004-13 · **Extension approved
  by Hernán 2026-12-06 ("sí, adelante")**, the validation items deferred to this task (QS-06):
  DEBT-009 updated with the 18 frontend dev advisories (QS-03); new DEBT-031 mobile LCP margin
  (E-5; Hernán 2026-12-05) and DEBT-032 `api/src/app.test.ts` `beforeAll` timeout (QS-04);
  `docs/architecture/overview.md` notes that the preview 404 needs `Accept: text/html` (QS-05);
  `plan.md` line 2 cites spec v0.3 and T-21 Verify uses one `git check-ignore -q` per path
  (C-03) · AC: — · Files: `docs/roadmap.md`, `docs/traceability.md`,
  `docs/architecture/overview.md`, `specs/004-routing-prerender/plan.md`,
  `specs/004-routing-prerender/tasks.md` · Verify:
  `grep -nE "^\| FR-012 \|.*AC-004-05" docs/traceability.md && grep -nE "^\| FR-023 \|.*AC-004-13" docs/traceability.md && grep -nE "^\| DEBT-028 \|.*Closed" docs/roadmap.md`
  · Depends on: validation APPROVED
- `MEMORY.md` ("Mobile LCP … until spec 004", "axe injection from a CDN is blocked … until
  spec 004") is updated by the coordinator at phase close, not by a task.
- AC-004-08 (Vercel preview, then production `curl`) is recorded in `validation.md` after
  Hernán pushes the branch (Constitution Title V (b)); not a task.
- AC-004-08: option A (Hernán 2026-12-06, T-18a): the Vercel preview is behind Vercel
  Authentication, so AC-004-08 is verified with `curl` on production after merge.

## AC coverage
| AC | Task(s) |
|---|---|
| AC-004-01 | T-06 |
| AC-004-02 | T-10 (build), T-12 (check) |
| AC-004-03 | T-09 |
| AC-004-04 | T-05 (component), T-12 (built HTML) |
| AC-004-05, AC-004-06 | T-12, T-12a (E2 Suspense markers) |
| AC-004-07 | T-07 |
| AC-004-08 | Validation (M, ASM-004-16) |
| AC-004-09 | T-01 |
| AC-004-10 | T-08 |
| AC-004-11 | T-21, T-18a ((g) wide font) |
| AC-004-12 | T-22 (after T-13, T-18) |
| AC-004-13 | T-11 (status), T-23 |
| AC-004-14 | T-23 |
| AC-004-15 | T-27 (M) |
| AC-004-16 | T-12 (check), T-27 (evidence) |
| AC-004-17 | T-28 (M) |
| AC-004-18 | T-16 (C), T-25 (E) |
| AC-004-19, AC-004-20 | T-14 |
| AC-004-21 | T-19 (change), T-24 (E) |
| AC-004-22 | Retired (O-4 dropped) |
| AC-004-23 | T-17 (C), T-25 (E), T-18a (navbar at 360 px) |
| AC-004-24 | T-15 (dictionary), T-18 (components + grep) |
| AC-004-25 | Every code task (five commands) + T-26 (CI) |
| AC-004-26 | T-20 |
| AC-004-27 | T-02 |
| AC-004-28 | T-01, T-02, T-03 |
| AC-004-29 | T-04 |
| AC-004-30 | T-03 (source), T-12 (built files) |
| AC-004-31 | T-13 (change), T-24 (E) |

## Evidence
(filled by the implementer, one line per task: `T-NN ✅ <hash> · <command> → <result>`)
- T-01 ✅ (this commit) · red first (safeStorage.test.ts: module missing; LanguageContext.test.tsx 2 failed: AC-004-09 stored-es server markup was ES, AC-004-28 getItem threw) → `npm test --prefix frontend -- src/utils/safeStorage.test.ts src/context/LanguageContext.test.tsx` → 11 passed; `grep startTransition` → lines 3, 39; no `window.localStorage` in LanguageContext.tsx · existing AC-000-05(e) tests unchanged (no `await act` needed) · mutations: storage read in the `useState` initializer → AC-004-09 stored-es red; `readStoredValue` rethrows → AC-004-28 (safeStorage + provider) red; both reverted by inverse edit · format:check, lint, typecheck, test (25 files, 324 passed), build green (initial JS 98.26 kB gzip)
- T-02 ✅ (this commit) · red first (useThemeMode.test.ts 4 failed: AC-004-27 server markup was light and setItem called on mount, AC-004-28 getItem threw, edited AC-000-05(f) class was set) → `npm test --prefix frontend -- src/hooks/useThemeMode.test.ts` → 7 passed; `grep -c AC-004-27` → 3; no `useState<ThemeMode>(() =>` · listed test edit AC-000-05(f) applied, toggle test unchanged · mutations: mount write of `"dark"` → 3 red (both AC-004-27, AC-000-05(f)); raw `window.localStorage.getItem` on mount → AC-004-28 red; both reverted by inverse edit · format:check, lint, typecheck, test (25 files, 327 passed), build green (initial JS 98.24 kB gzip)
- T-03 ✅ (this commit) · red first (themeBootScript.test.ts 5 failed: no inline first script, static `<title>` and meta description present) → `npm test --prefix frontend -- src/utils/themeBootScript.test.ts` → 5 passed; `grep portfolio-theme` → line 6; no `<title>` / `name="description"` in index.html · script placed literally first in `<head>` (before `<meta charset>`, still within the first 1024 bytes) · mutation: drop the `try` / `catch` → AC-004-28 throwing-getItem red (1 failed, 4 passed); reverted by inverse edit · format:check, lint, typecheck, test (26 files, 332 passed), build green (initial JS 98.24 kB gzip) · browser on build + preview (Chromium): 360 / 1280 × dark / light × EN / ES → `theme-light` on `<html>` at DOM interactive iff `light` stored, one `<title>` and one meta description (Helmet), no horizontal scroll, no `pageerror`; console errors Turnstile-only (R-10); toggle flips class and storage
- T-04 ✅ (this commit) · red first (Footer.test.tsx: `__BUILD_YEAR__` not defined; then with the define, 2 failed: server text was the faked later year, `onRecoverableError` called 2 times) → `npm test --prefix frontend -- src/components/layout/Footer.test.tsx` → 2 passed; `grep __BUILD_YEAR__` → vite.config.ts:16, vite-env.d.ts:4, Footer.tsx:14; no `useState<boolean>(() => window` in useMediaQuery.ts · fake timers fake `Date` only (`toFake: ["Date"]`) so React scheduling is untouched · mutation: `new Date().getFullYear()` back in render → 2 red (spy called 2 times; server text 2027); reverted by inverse edit · format:check, lint, typecheck, test (27 files, 334 passed), build green (initial JS 98.25 kB gzip) · no browser check: no visible effect (build year = current year; `useMediaQuery` only feeds `useHoverPreviewVideo`, whose effect sets the real value, I-06)
- T-05 ✅ (this commit) · red first (HeroSection.test.tsx AC-004-04: `HERO_NAME` undefined, 1 failed / 11 passed) → `npm test --prefix frontend -- src/components/sections/HeroSection.test.tsx` → 12 passed; `grep "export const HERO_NAME"` → HeroIntro.tsx:6; no `motion.h1` · the existing AC-002-03 helper now reads the name from `HERO_NAME` (one source, plan §1.7) · mutation: `motion.h1` with `fadeUpVariants` back → AC-004-04 red ("Expected the element not to have attribute: style"); reverted by inverse edit → 12 passed · format:check, lint, typecheck, test (27 files, 335 passed), build green · browser (Playwright MCP, build + preview :4175, stopped by PID): EN/ES × dark/light at 1280 and 360 px — `h1` text "Hernán David Cardona", no `style`, opacity 1, transform none, no horizontal scroll; role line still fading in (opacity 0.63 sampled); only console noise is Turnstile 110200 / 400
- T-06 ✅ (this commit) · red first (routes.test.ts: `./routes` did not resolve, no tests collected) → `npm test --prefix frontend -- src/data/routes.test.ts` → 3 passed; `grep -c "AC-004-01"` → 4 · mutation: `notFound` outputFile `"index.html"` (duplicate) → 2 red (exact table, uniqueness); reverted by inverse edit → 3 passed · format:check, lint, typecheck, test (28 files, 338 passed), build green · no browser check: data only, nothing imports it yet (no visible effect)
- T-07 ✅ (this commit) · red first (dictionaries.test.ts AC-004-07: `notFound` undefined, 2 failed / 19 passed) → `npm test --prefix frontend -- src/i18n/dictionaries.test.ts` → 21 passed; `grep -n "Página no encontrada"` → es.ts:80, 81; `grep -c "AC-004-07"` → 3 · mutation: ES `message` "no existe o ha movido." → AC-004-07 es red (1 failed / 20 passed); reverted by inverse edit → 21 passed · format:check, lint, typecheck, test (28 files, 340 passed), build green · no browser check: dictionary keys only, nothing renders them yet (no visible effect)
- T-08 ✅ (this commit) · red first (NotFoundPage.test.tsx: `./NotFoundPage` did not resolve, no tests collected) → `npm test --prefix frontend -- src/NotFoundPage.test.tsx` → 2 passed; `grep -n noindex` → NotFoundPage.tsx:9 (JSDoc), 22 (meta); `grep -n 'href="/"'` → Navbar.tsx:49 · test also asserts the Helmet `document.title` = NF-01 in EN then ES · NavbarControls menu-button classes moved to a module constant to stay ≤ 40 lines · mutation: NF-04 link `href="#home"` → AC-004-10 EN/ES red (1 failed / 1 passed); reverted by inverse edit → 2 passed · format:check, lint, typecheck, test (29 files, 342 passed), build green (initial JS 98.50 kB gzip) · NotFoundPage not reachable in the app until T-10 (main.tsx renders App only), so browser check (Playwright MCP, build + preview :4180, stopped by PID) covered the home navbar for regression: 360 px — brand is a `<button>`, Menu visible, opens `#mobile-menu` (aria-expanded true, 4 links), closes after navigating; 1280 px — Menu hidden, section links visible and scrolling; EN/ES labels switch, dark/light toggle works, no horizontal scroll; console errors Turnstile-only (R-10)
- T-09a ✅ (this commit) · red first: with `entry-server.test.tsx` (`@vitest-environment node`) present, setup.ts threw `ReferenceError: window is not defined` at line 24 before any test · guard applied to the matchMedia shim, the IntersectionObserver shim and `localStorage.clear()` only · `npm test --prefix frontend` → 31 files, 353 passed (the 29 existing jsdom files, 342 tests, unchanged; the 2 T-09 files load in node) · lint green, setup.ts Prettier-clean · no mutation: test infrastructure, no AC
- T-09 ✅ (this commit) · red first (prerenderTemplate.test.ts: `./prerenderTemplate` did not resolve; entry-server.test.tsx blocked by setup.ts → T-09a) → `npm test --prefix frontend -- src/entry-server.test.tsx src/utils/prerenderTemplate.test.ts` → 2 files, 11 passed (5 AC-004-03 + 6 injectRoute); `grep onAllReady` → entry-server.tsx:69; `@vitest-environment node` → test line 1; no `renderToString` · extra tests beyond the task: notFound head has one `<title>` + `noindex`; dollar-sign patterns in html not expanded; missing `</head>` throws · mutations (real config): `onError` no-op → in-boundary case red (1 failed / 4 passed); `renderToString` instead of the stream → 3 red incl. "no Loading..." (output had the `Loading...` fallback); both reverted by inverse edit (`cmp` identical) → 5 passed · R-P1 not hit (helmet-async and motion load in Vitest node env; real SSR bundle checked in T-10) · format:check, lint, typecheck, test (31 files, 353 passed), build green (initial JS 98.50 kB gzip) · no browser check: nothing imports entry-server yet (T-10)
- T-10 ✅ (this commit) · red first (build exit 0 but `grep -c 'data-route="home"' dist/index.html` → 0, no `dist/404.html`) → T-10 Verify chain → 1, 1, name found, no "Loading...", main.tsx:35 `hydrateRoot`, `dist-ssr` clean in git status · R-P1 hit: `node dist-ssr/prerender.js` failed "Named export 'Helmet' not found" (CJS) → `ssr.noExternal: ["react-helmet-async"]` in vite.config.ts (listed; `motion` needed nothing) · no top-level await in prerender.ts (SSR target es2020 rejects it); failure path = `process.exitCode = 1` + rethrow · main.tsx falls back to `createRoot` when `#root` is empty (`npm run dev` unchanged, plan §1.6) · mutations: route import `@/NotFoundPageX` in routeComponents.tsx → build exit 1 (tsc TS2307 naming the import); runtime `window.innerWidth` in NotFoundPage render → build exit 1 "Pre-render failed for route notFound: window is not defined"; both reverted by inverse edit (git status clean) · format:check, lint, typecheck, test (31 files, 353 passed), build green (initial JS 98.85 kB gzip) · curl preview :4181 `/` → `data-route="home"`, `<h1>Hernán David Cardona</h1>`, `#portfolio`/`#about`/`#contact` present, 0 "Loading...", Helmet `<title>`; `/404.html` 200, `data-route="notFound"`, h1 "Page not found", robots noindex, same hashed assets · browser (Playwright MCP, build + preview, stopped by PID): 360/1280 × EN/ES × dark/light → h1 present, ES applied after hydration, `theme-light` iff light, no horizontal scroll, "Loading..." never observed (MutationObserver), no pageerror / #418/#423/#425; console Turnstile-only (400 challenges.cloudflare.com, 110200); 404.html hydrates NotFoundPage
- T-11 ✅ (this commit) · red first (build + preview :4174 before the plugin: `/does-not-exist` with `Accept: text/html` → 200, SPA fallback) → T-11 Verify chain → exit 0 · curl on preview: `/` 200 (`data-route="home"`, name present), `/?lang=es` 200, `/does-not-exist` 404 `text/html; charset=utf-8` (`data-route="notFound"`, title "Page not found | Hernán David Cardona"), `/does-not-exist?x=1` 404, `/a/b/c` 404, HEAD 404, `/404.html` 200, `/index.html` 200, `/favicon.svg` 200, JS and CSS assets 200, `/../package.json` (`--path-as-is`) 404; without `Accept: text/html` the path falls through to Vite (200), as planned · `npm run dev` (:5199) unaffected: `/` 200, `/does-not-exist` 200 (dev index) · mutation: plugin removed from `plugins` → `/does-not-exist` 200; reverted by inverse edit → 404 · preview and dev stopped by PID · format:check, lint, typecheck, test (31 files, 353 passed), build green · no unit test: the task lists only `vite.config.ts` (status asserted in T-23)
- T-12 ✅ (this commit) · red first (prerenderContent.test.ts: `./prerenderContent` did not resolve, no tests collected) → `npm test --prefix frontend -- src/utils/prerenderContent.test.ts` → 8 passed (5 AC-004-06 + 3 AC-004-05 helpers); `npm run build --prefix frontend` green; `npm run check:prerender --prefix frontend` → 75 passed (AC-004-02 ×4, AC-004-04 ×3, AC-004-05 ×64 = home 61 + notFound 3, one line each grouped by route via the verbose reporter, AC-004-30 ×4, AC-004-16 ×4; initial JS 98 850 B gzip < 106 280); `grep -n "check:prerender" .github/workflows/ci.yml` → line 62 (step "Content check (NFR-005)" right after "Build", before the 3 frontend guards; CI YAML parsed by Prettier's YAML parser, diff +3 lines, 5 guards unchanged) · notes: extra pure helper `describeMissingText(routeId, missing)` (one-line report naming route and strings, AC-004-06); paths resolved from `fileURLToPath(import.meta.url)` because jsdom replaces the global `URL`; home `<title>` / description are compared with the AC-004-30 literals in the check (they live unexported in `App.tsx`, not in a dictionary; exporting them would touch a file outside T-12); 404 head from `enDictionary.notFound` · mutations: (1) "Slicing Edge E-commerce App" deleted from built `dist/index.html` → check red, 1 failed / 74 passed, "route \"home\" is missing \"Slicing Edge E-commerce App\" in #root"; (2) home `<title>` deleted from `dist/index.html` → AC-004-30 home red (1 failed / 74 passed); both restored from a scratch copy, then rebuilt → 75 passed; (3) `extractRootText` reading `documentElement.textContent` → 2 red (AC-004-06 title-only, AC-004-05 helper); reverted by inverse edit → 8 passed · format:check, lint, typecheck, test (32 files, 361 passed), build, check:prerender (75 passed) green · no browser check: build-time check and CI only (no visible effect)
- T-13 ✅ (this commit) · red first (ProjectFilterBar.test.tsx new `AC-004-31(prep)` block, one `it` per category: active chip has `[.theme-light_&]:text-text-primary` and `text-accent-cyan`, inactive chips do not → 5 failed / 12 passed) → class added to `ACCENT_BUTTON_CLASSES` and to a new `ACTIVE_LABEL_CLASS` on the active chip → T-13 Verify chain → 17 passed, grep count 2; built CSS has 1 rule `.theme-light .\[\.theme-light_\&\]\:text-text-primary` · mutation: override removed from `ACTIVE_LABEL_CLASS` → 5 failed / 12 passed; reverted by inverse edit → 17 passed · browser (Playwright MCP, build + preview :4173, stopped by PID): 360/1280 × EN/ES × dark/light, no horizontal scroll; light: card buttons (Watch Demo Video / Demo Credentials ×3; ES Ver video demo / Credenciales de prueba) color `rgb(16, 29, 48)`, 15.97:1 on the composited tint; active pill (All / Todos) `rgb(16, 29, 48)`, 14.15:1; border stays accent (`rgba(0, 148, 177, 0.4)` buttons, `rgb(0, 148, 177)` pill); dark: buttons and pill `rgb(16, 217, 229)` (accent, unchanged), 9.98:1 and 9.91:1 · note: KeyIcon / PlayIcon stroke `currentColor`, so in light the icons also turn `text-primary` (plan D-2 says the icon keeps the accent; changing that needs markup or files outside T-13 → reported, not changed) · console Turnstile-only (400 challenges.cloudflare.com, 110200); `<html lang>` stays `en` in ES (O-2, T-14) · format:check, lint, typecheck, test (32 files, 366 passed), build, check:prerender (75 passed) green
- T-13a ✅ (this commit) · red first (ProjectCard.test.tsx new `AC-004-31` block: credentials button EN on the Slicing Edge, watch-demo button ES on the Java desktop app; the svg parent was the button itself → 2 failed / 8 passed) → icon wrapped in `<span aria-hidden="true" className="inline-flex text-accent-cyan">` (`ACCENT_ICON_CLASSES`) → `npm test --prefix frontend -- src/components/ui/ProjectCard.test.tsx` → 10 passed · mutation: `text-accent-cyan` removed from `ACCENT_ICON_CLASSES` → 2 failed / 8 passed; reverted by inverse edit → 10 passed · browser (Playwright MCP, build + preview :4183, stopped by PID): light 1280 EN and 360 ES: labels (Watch Demo Video / Demo Credentials ×3; Ver video demo / Credenciales de prueba ×3) `rgb(16, 29, 48)`, 15.97:1 on the composited tint `rgb(242, 250, 251)`; icon stroke `rgb(0, 148, 177)` (accent, 3.37:1, decorative); dark 1280 and 360 ES: label and icon `rgb(16, 217, 229)`, 9.98:1 (unchanged); icon 16 px box, vertically centered in the button; no horizontal scroll · console Turnstile-only (400 challenges.cloudflare.com, 110200) · format:check, lint, typecheck, test (32 files, 374 passed), build, check:prerender (75 passed) green
- T-14 ✅ (this commit) · red first (6 failed: LanguageContext.test.tsx AC-004-19 ×2 (lang '' / 'en' instead of 'en' / 'es'), AboutSkillsGrid AC-004-20 (72 `img` roles), ProjectCard AC-004-20, HeroSection AC-004-20 GitHub + LinkedIn (alt not '')) → `npm test --prefix frontend -- src/context/LanguageContext.test.tsx src/components/sections/AboutSkillsGrid.test.tsx src/components/ui/ProjectCard.test.tsx src/components/sections/HeroSection.test.tsx` → 4 files, 36 passed; task greps OK (`documentElement.lang` line 46; no `` icon`} `` / `"GitHub icon"`) · listed test edit: AC-003-07 images queried by `img` selector inside each chip (count 72 kept) · mutations: one chip `alt` back to `` `${skill.label} icon` `` → AC-004-20 red (1 failed); lang effect line commented out → AC-004-19 red (2 failed); both reverted by inverse edit · format:check, lint, typecheck, test (32 files, 372 passed), build, check:prerender (75 passed) green; dist/index.html and 404.html keep `<html lang="en">`, pre-rendered hero and stack icons `alt=""` · browser (build + preview, 360/1280 × dark/light): EN→ES→EN sets lang en→es→en, stored ES → lang `es` after hydration, 0 pageerror (only console errors: Turnstile 400 from challenges.cloudflare.com, pre-existing), hero 4/4 and stack/skill 144/144 icons `alt=""`, no horizontal scroll; out of T-14 scope, still with `… icon` alts: ContactAlternatives (GitHub/LinkedIn) and ProjectLink (Código/Demo)
- T-14a ✅ (this commit) · red first (6 failed / 13: ContactAlternatives AC-004-20 GitHub + LinkedIn (no link named exactly the label: name included "… icon"), ProjectLink AC-004-20 link + placeholder × EN / ES (alt not '')) → `npm test --prefix frontend -- src/components/sections/ContactAlternatives.test.tsx src/components/ui/ProjectLink.test.tsx` → 2 files, 13 passed · `iconAlt` removed from `AlternativeContactLink` (no other users) · mutations: `ProjectLink` alt back to `` `${label} icon` `` → 4 failed; ContactAlternatives alt to `` `${link.label} icon` `` → 2 failed; both reverted by inverse edit → 13 passed · format:check, lint, typecheck, test (35 files, 398 passed), build, check:prerender (75 passed) green; `grep -c ' icon"' dist/index.html` → 0 · browser (Playwright MCP, build + preview :4191, stopped by PID): 360 / 1280 × EN / ES × dark / light — contact chips named exactly "GitHub" / "LinkedIn", Slicing Edge card links "Live Demo" / "Code" (ES "Demo" / "Código") via aria snapshot, 90 / 90 contact + card icons `alt=""`, no horizontal scroll; console Turnstile-only (400 challenges.cloudflare.com, 110200)
- T-15 ✅ (this commit) · red first (dictionaries.test.ts AC-004-24 en / es: `common` undefined, 2 failed / 21 passed) → `npm test --prefix frontend -- src/i18n/dictionaries.test.ts` → 23 passed; `grep -n "Cargando..."` → es.ts:6; `grep -n "Visitar perfil de LinkedIn"` → es.ts:29 · K-04 reuses `contactActions.emailCopied` (EN "Copied!", ES "¡Copiado!"; no `portfolio.copiedLabel`), pinned in the AC-004-24 test · new groups `common` (K-01, K-09) and `navbar` (K-06, K-07); K-02, K-03, K-05, K-08 join `portfolio`, K-10, K-11 join `hero` · mutation: ES K-07 `lightModeTitle` "Modo Claro" → AC-004-24 es red (1 failed / 22 passed); reverted by inverse edit → 23 passed · format:check, lint, typecheck, test (32 files, 376 passed), build green, check:prerender (75 passed) · no browser check: dictionary keys only, nothing renders them yet (no visible effect)
- T-16 ✅ (this commit) · red first (16 failed / 16: focus never entered the dialog; the focus-return cases carry a `not.toHaveFocus()` precondition so they cannot pass vacuously) → `npm test --prefix frontend -- src/components/ui/CredentialsModal.test.tsx src/components/ui/VideoModal.test.tsx` → 2 files, 16 passed; `grep -c AC-004-18` → 9 / 9 · hook detail: besides the Tab / Shift+Tab wrap, a `focusin` guard sends focus that lands outside the dialog back to its first focusable (needed because Tab leaves the cross-origin YouTube iframe without a keydown reaching the document); `CredentialsModal` folds the panel transition and radius into `PANEL_MORPH` to stay ≤ 40 lines · mutation: no focus return on unmount → 8 red (all 4 close paths × 2 modals); reverted by inverse edit → 16 passed · format:check, lint, typecheck, test (34 files, 392 passed), build green (initial JS 99.16 kB gzip), check:prerender 75 passed · browser (Playwright MCP, build + preview :4186, keyboard only, stopped by PID): 360 / 1280 × EN / ES × dark / light — credentials: Enter on the trigger → focus on Close, Tab cycles Copy rows → wraps, Shift+Tab wraps to Close, focus never outside, Tab then Esc closes and focus returns to the trigger (8 / 8); video: focus on Close, Tab enters the player and wraps back to Close after its controls, focus never outside, Esc from Close closes and returns focus (8 / 8), but Esc with focus inside the YouTube iframe is consumed by the cross-origin frame (finding F-T16-1, for T-25 / coordinator); no horizontal scroll; console Turnstile-only (R-10)
- T-17 ✅ (this commit) · red first (CredentialsModal.test.tsx 7 failed / 15: AC-004-23 EN / ES close + gutter + copy names (gutter "Pass", "Usua", "Cont"; copy name EN-only), ES "Usuario" / "Contraseña" in full, K-04 polite announcement × 2, K-05 on a rejected `writeText` × 2) → T-17 Verify chain → 15 passed, greps empty (VERIFY_OK); `grep -c AC-004-23` → 6 · `CredentialRow` now takes `dictionary` (no `copyKey` / `copiedKey` / `onCopy`) and copies via `useCopyToClipboard(value)`; status `<p aria-live="polite">` present from the first render: K-04 `contactActions.emailCopied` as `sr-only` (pattern of `CopyEmailControl`), K-05 visible; the no-unhandled-rejection part is asserted with a `process` `unhandledRejection` spy; modal `handleCopy` and `useState` removed · value box: `overflow-x-auto` → `break-all` + `min-w-0` + `select-all` (the `w-20` gutter left the passwords a horizontal scrollbar at 360 px, light-colored in the dark theme; now they wrap; `select-all` backs the K-05 "select the text" hint) · mutation: `label.slice(0, 4)` back → 3 failed / 12 passed; reverted by inverse edit → 15 passed · format:check, lint, typecheck, test (35 files, 405 passed), build, check:prerender (75 passed) green · browser (Playwright MCP, build + preview :4173, stopped by PID): 360 / 1280 × EN / ES × dark / light (8 / 8) — close "Close" / "Cerrar", gutter "User" / "Password" and "Usuario" / "Contraseña" in full (scrollWidth = clientWidth = 80), copy names "Copy User" / "Copiar Usuario" etc., copy writes `admin@demo.com` and announces "Copied!" / "¡Copiado!", a patched rejecting `writeText` shows "Couldn't copy. Select the text to copy it." / "No se pudo copiar. Selecciona el texto para copiarlo." in the live region, no value-box scroll, no dialog or page horizontal overflow; T-16 focus still works (focus inside on open, back on the trigger after Esc once the exit animation ends, sampled at 1 s); console Turnstile-only (R-10)
- T-18 ✅ (this commit) · red first (6 failed / 33: NavbarControls AC-004-24 es menu + es K-07 dark + es K-07 light (EN-only strings), VideoModal ES dialog name / close, HeroSection es K-10 / K-11, ContactSection submit had `aria-label` "Send contact message") → T-18 Verify chain → 4 files, 33 passed, grep empty (GREP_CLEAN) · `NavbarControls` K-06 / K-07 (`aria-label` + `title` by `themeMode`); `VideoModal` K-08 dialog name = iframe `title`, K-01 close; `App` fallback K-09 via `useLanguage` (App is inside `LanguageProvider` in `main.tsx` and `entry-server.tsx`); `HeroProfileLinks` K-10 / K-11, shared link props folded into `PROFILE_LINK_PROPS` to stay ≤ 40 lines; `ContactForm` submit `aria-label` removed; existing VideoModal AC-004-18 tests now render inside `LanguageProvider` · mutation: submit `aria-label="Send contact message"` back → 1 failed / 2 (ContactSection); reverted by inverse edit → passed · format:check, lint, typecheck, test (36 files, 415 passed), build, check:prerender (75 passed) green; `dist/index.html` stays EN (`lang="en"`, "Visit GitHub profile", "Switch to light mode" / title "Light mode", ">Menu<" each 1; "Send contact message" 0) · browser (Playwright MCP, build + preview :4173, stopped by PID): 360 / 1280 × EN / ES × dark / light (8 / 8) — menu toggle "Menu" / "Menú" at 360 px, theme toggle dark "Switch to light mode" (title "Light mode") / "Cambiar a modo claro" ("Modo claro"), light "Switch to dark mode" ("Dark mode") / "Cambiar a modo oscuro" ("Modo oscuro"), hero links "Visit GitHub profile" / "Visitar perfil de GitHub" and LinkedIn alike, submit no `aria-label`, named "Send Message" / "Enviar mensaje"; video dialog aria snapshot `dialog "Sushi Burrito Desktop app demo video"` + `button "Close"` (EN) and `dialog "Video demo de Sushi Burrito Desktop app"` + `button "Cerrar"` (ES), iframe title equal to the dialog name, 360 and 1280; no pageerror, 0 hydration messages; console Turnstile-only (400 challenges.cloudflare.com, 110200)
- T-18a ✅ (this commit) · red first: new `hydration.spec.ts` AC-004-11 (g) wide-font cases on the pre-fix build → `/` failed (scrollsSideways true), `/does-not-exist` passed (1 failed / 1 passed) · probe (build + preview :4173, scratchpad `scripts/t18a.cjs`, stopped by PID), scrollWidth at 360 before → after: `/` Segoe UI 16px 360 → 360, Verdana 16px 377 → 360, Segoe UI 18px root 380 → 360; `/404.html` 360 → 360 in all three (minimal variant had no overflow; it now wraps too, header 89 → 111 px); home header 117 → 111 px at 360 (brand on one line, controls on a second row); 768 and 1280 unchanged on both routes (one row, header 89 / 75 px home, 75 / 75 px not-found, scrollWidth = viewport) · `Navbar.tsx` row: `flex-wrap gap-x-3 gap-y-2 md:flex-nowrap` · mutation: `flex-wrap` removed, rebuilt → `/` wide-font case failed (1 failed / 1 passed); reverted by inverse edit → 2 passed · format:check, lint, typecheck, test (36 files, 416 passed), build, check:prerender (77 passed), full e2e 62 passed (4.3 m) green · browser (scratchpad `scripts/t18a-matrix.cjs`, Chromium): `/` and `/404.html` × 360 / 1280 × EN / ES × dark / light (16 / 16) scrollWidth = viewport, theme toggle inside the viewport, no pageerror · DEBT-033 added to `docs/roadmap.md` (Open) · AC-004-08: option A, verified in production after merge
- T-19 ✅ (this commit) · red first: T-19 Verify → exit 1; browser before the change (build + preview :4178) light hover 3.35:1 (hero Download CV and Contact `btn-secondary` on surface-base), 3.58:1 (contact Download CV, GitHub, LinkedIn, Copy email on surface-card), 3.14:1 (skill chip on surface-muted) → T-19 Verify → exit 0 · `html.theme-light .btn-secondary:hover` (`@apply text-text-primary`) in `index.css`; `[.theme-light_&]:hover:text-text-primary` on the skill chip, the Copy email button (`COPY_BUTTON_EXTRA_CLASSES`), the profile chips (`PROFILE_CHIP_CLASSES` in `ContactAlternatives.tsx`) and `DownloadCvLink` (appended to the caller's classes); `OUTLINED_CHIP_CLASSES` unchanged so no element carries the override twice · no unit test: the T-19 file list has no test file and the plan sets no component assertion for hover (T-24 e2e owns AC-004-21); red / green proven in the browser instead · mutation: skill-chip override removed → rebuilt, light hover color rgb(0,148,177) = 3.14:1 (red); reverted by inverse edit → rebuilt, rgb(16,29,48) · format:check, lint, typecheck, test (36 files, 415 passed), build, check:prerender (75 passed) green · browser after (Playwright MCP, build + preview :4178, stopped by PID): 360 / 1280 × EN / ES (8 / 8), hover read 300 ms after hover start — light 15.84:1 on surface-base (hero Download CV, Contact), 16.93:1 on surface-card (contact Download CV, GitHub, LinkedIn, Copy email), 14.85:1 on surface-muted (skill chip); hovered border rgb(0,148,177) (accent), `transition-duration` 0.2 s; dark unchanged before / after (11.46 / 10.79 / 10.05:1); no horizontal scroll; console Turnstile-only (400 challenges.cloudflare.com, 110200)
- T-20 ✅ (this commit) · test count before 36 files / 415 tests → after 36 files / 416 tests (+1: `AC-004-26` in `skills.test.ts`, which checks `README_TECH_STACK` line by line against a prose transcription of README lines 78–88, quoted in spec 003 §3; no order assertion existed before, set equality cannot see it) · T-20 Verify chain → `SwitchToSpanish.tsx` present, no `function SwitchToSpanish` in any `*.test.tsx`, suite green · `src/test/SwitchToSpanish.tsx` exports `SwitchToSpanish` + `SWITCH_TO_ES` (JSDoc); the 5 local copies and their `useLanguage` imports removed (QS-01) · line 78 → React, Next.js, TypeScript, …; line 80 → Node.js, NestJS, Fastify, Express, Socket.IO, Java, Spring Boot (C-02) · AC-003-08 captures all 36 label nodes before the switch and checks each is the same node after it (C-03) · `toHaveTextContent` gone from `ContactSection.test.tsx` (count 0, QS-03) · mutations: (1) line 78 back to TypeScript, React, Next.js → AC-004-26 red (1 failed / 11); (2) `AboutSkillsGrid` key `skill.id` only for `skills[0]`, other chips keyed by language (remount on switch) → AC-003-08 red (1 failed / 1; the old `skills[0]` check would stay green); both reverted by inverse edit (`cmp` identical to the pre-mutation copies) · no production file changed · format:check, lint, typecheck, test (36 files, 416 passed), build, check:prerender (75 passed) green · no browser check: tests only (no visible effect)
- T-20a ✅ (this commit) · `collectSkillChips(section)`: one `querySelectorAll("*")` walk of `#about`, element text matched against the 36 labels; asserts 36 skills, exactly 1 element per label before and after, and `toBe` identity per index (C-03 kept, stricter than before: a duplicate label would fail) · skill part of the test 2 ms (was ~60 ms + the 36 after-switch queries, isolated) · AC-003-08 "switching" duration: isolated 575–595 ms before → 620–646 ms after (unloaded, dominated by the pre-existing `getByRole` portrait query, 133–178 ms on first call); full suite before 2729 ms (1 run, HEAD cdad758) → after 1466 / 1838 / 1780 ms (3 runs, each 36 files / 416 passed, 40.02 s / 40.39 s / 38.07 s) · mutation: `AboutSkillsGrid` key `skill.id + language` for `react` only → AC-003-08 red (1 failed / 2, `toBe` Object.is on the chip span); reverted by inverse edit (`git status` shows only the test file) · no timeout change, no production file changed · format:check, lint, typecheck, test, build, check:prerender (75 passed) green · no browser check: tests only (no visible effect)
- T-12a ✅ (this commit) · new describe "AC-004-06 no unresolved Suspense boundary in the built HTML (E2)", one `it` per route; markers `<template id="B:`, `hidden id="S:`, `$RC(`, `enDictionary.common.loading` (no literal) · baseline `check:prerender` 77 passed (75 + 2 new) · mutation M1 `onAllReady` → `onShellReady` in `entry-server.tsx`, rebuild → 1 failed / 76 passed: `route "home" has unresolved Suspense markup: <template id="B:, hidden id="S:, $RC(, Loading...`; reverted by inverse edit (`git status` shows only the check file), rebuild → 77 passed · format:check, lint, typecheck, test (36 files, 416 passed), build, check:prerender (77 passed) green · no browser check: build check only (no visible effect)
- T-21 ✅ (this commit) · installed `@playwright/test` 1.65.1 and `axe-core` 4.14.1 (devDependencies, exact; lockfile adds only `@playwright/test`, `playwright`, `playwright-core` 1.65.1 and `axe-core` 4.14.1, no other change); Chromium headless shell 159.0.8154.6 (chromium-headless-shell v1255) in `%LOCALAPPDATA%\ms-playwright` (R-P7) · `e2e/hydration.spec.ts`: 2 viewports × 3 cases (none, `es`, `light`) = 6 tests, (a) … (g) each; entry module held to tag `h1` / `#portfolio`; the lazy `*Section-*.js` chunks are also held until 500 ms after the shell hydrates (first draft held only the entry module: the chunks loaded before the mount effect and the mutation stayed green 6 / 6, so the hold was widened to make R-8 deterministic); first-paint init script samples "Loading..." / "Cargando..." every 50 ms and a `MutationObserver` watches `theme-light` until 2 s after `load`; console guard allows only `https://challenges.cloudflare.com` sources and "110200" · `tsconfig.e2e.json` also includes `src/i18n/{en,es}.ts` and `src/types/i18n.ts` (with the `@/*` path), so the spec reads copy from the dictionaries; composite projects need imported files in `include` · red: mutation `updateLanguage("es")` without `startTransition` → rebuilt → 2 failed / 6 (both `es` cases, "(b)/(c) same nodes after hydration" 1 / 2: `#portfolio` replaced by a client render); reverted by inverse edit (`git status --porcelain frontend/src` empty) → rebuilt → 6 passed, 3 runs in a row (20.7 … 21.4 s) · T-21 Verify: grep 2 lines, build, `npm run e2e --prefix frontend -- e2e/hydration.spec.ts` 6 passed; the last step as written fails (`git check-ignore -q` takes one path; and `playwright-report/` does not exist locally): run per path → `.gitignore:4` / `:5` match both, and a created `frontend/playwright-report` is ignored · format:check, lint, typecheck (e2e project listed: `tsc -p tsconfig.e2e.json --listFilesOnly` shows the 4 e2e files), test (36 files, 416 passed; Vitest picks up no e2e file), build, check:prerender (75 passed) green · preview started and stopped by Playwright's `webServer`; no listener left on :4173 · no browser MCP check: config and tests only (no visible effect)
- T-22 ✅ (this commit) · red first: `npm run e2e --prefix frontend -- e2e/axe.spec.ts` with the spec written and `e2e/support/axe.ts` absent → "Cannot find module … e2e\support\axe", no tests run · `e2e/support/axe.ts`: `injectAxe` = `page.addScriptTag({ path })` with `createRequire(import.meta.url).resolve("axe-core/axe.min.js")` (local, no CDN); `runAxe` keeps serious / critical violations, one finding per rule + node; `scanPage` = baseline method (each section `scrollIntoView({ block: "start" })`, 2 s, `axe.run("#id")`, then `axe.run(document)`, merged by rule + node) · `e2e/axe.spec.ts`: 2 routes (`/` with `#home`, `#portfolio`, `#about`, `#contact`; `/does-not-exist` whole document only, no entry animation) × 360×640 / 1280×720 × dark / light × EN / ES = 16 tests; theme and language seeded in `localStorage`; waits for the hydrated `h1` and `<html lang>` = stored language, then 1.5 s; no exclusions (D-3 = A) · result: 16 / 16 → 0 serious, 0 critical in every combination (the 3 baseline findings are gone: T-13 contrast, T-18 submit label) · mutation: submit `aria-label="Send contact message"` back in `ContactForm.tsx` → rebuilt → home 8 failed / 8 (`label-content-name-mismatch`, EN and ES, both themes and viewports); reverted by inverse edit (`git status --porcelain` lists only the 2 new e2e files) → rebuilt → green · T-22 Verify: build, `e2e/axe.spec.ts` 16 passed (1.8 m), CDN grep on `frontend/e2e` empty · format:check, lint, typecheck, test (36 files, 416 passed), build, check:prerender (75 passed), full e2e 22 passed (6 hydration + 16 axe, 2.1 m) green · preview started and stopped by Playwright's `webServer`; no listener left on :4173 · no browser MCP check: tests only (no visible effect)
- T-23 ✅ (this commit) · red first by mutation (the behavior under test shipped in T-04 / T-10 / T-11, so the new specs are green on arrival; each was proven able to fail) · `e2e/notFound.spec.ts`: 360×640 and 1280×720 × 2 tests = 4: `/does-not-exist` → status 404, hydrated with `<html lang="en">`, `<title>` = NF-01 EN, `h1` = NF-02, `meta[name="robots"]` = `noindex`, no horizontal scroll, NF-04 link click → URL `/` with `#home` visible; `es` stored → 404, `<html lang="es">`, `h1` = NF-02 ES, NF-04 ES `href="/"`, no horizontal scroll (copy from the dictionaries) · `e2e/firstPaint.spec.ts`: 360×640 and 1280×720 × `reducedMotion` `no-preference` / `reduce` = 4: `light` stored, `**/assets/index-*.js` held (never continued; `waitUntil: "commit"` + parsed `#home h1`, since a held module delays DOMContentLoaded) → `<html>` has `theme-light`, `h1` has no React fiber key (React has not run), computed opacity `1` and transform `none` · mutation 1 (task): `HeroIntro.tsx` `h1` → `motion.h1 variants={fadeUpVariants}` → rebuilt → `firstPaint.spec.ts` 4 failed / 4 (opacity and transform differ); reverted by inverse edit · mutation 2 (plan §6): `notFoundPreviewPlugin()` removed from `vite.config.ts` plugins → `notFound.spec.ts` 4 failed / 4 ("Expected: 404, Received: 200"); reverted by inverse edit; `git status --porcelain` then lists only the 2 new e2e files · T-23 Verify: build, `e2e/notFound.spec.ts e2e/firstPaint.spec.ts` 8 passed (6.6 s) · format:check, lint, typecheck, test (36 files, 416 passed), build, check:prerender (75 passed), full e2e 30 passed (6 hydration + 16 axe + 4 first paint + 4 not-found, 2.2 m) green · preview started and stopped by Playwright's `webServer`; no listener left on :4170–4179 · no browser MCP check: tests only (no visible effect)
- T-24 ✅ (this commit) · red first by mutation (the overrides shipped in T-13 / T-19, so the new spec is green on arrival; each mutation proved it can fail) · `e2e/support/contrast.ts`: WCAG luminance / ratio, `measureLabel` reads the first non-empty text node of the control (the label, not the decorative accent icon wrapper of T-13a), its computed color and the background colors of every element under the label center (`elementsFromPoint`, so the sibling filter pill counts), composited bottom-up over white; fails if a background image is in that stack; `settleInView` scrolls to center and polls ancestor opacity = 1 (DEBT-010); token colors read from the page (`--text-primary`, `--accent-cyan`) · `e2e/contrast.spec.ts`: 360×640 and 1280×720 × {AC-004-31 rest, AC-004-21 hover} × {light, dark} = 8 tests, EN · AC-004-31 light (both viewports): active pill "All" `rgb(16, 29, 48)` on `rgb(218, 238, 247)` 14.15:1; Demo Credentials ×3 and Watch Demo Video ×1 on `rgb(242, 250, 251)` 15.97:1; dark keeps `--accent-cyan` (pill 9.91:1, card buttons 9.98:1) · AC-004-21 light hover: hero Download CV / Get in Touch (`btn-secondary`) and hero Copy email on surface-base 15.84:1; contact Copy email, Download CV, GitHub, LinkedIn on surface-card 16.93:1; skill chip on surface-muted 14.85:1; dark hover keeps `--accent-cyan` (11.46 / 10.79 / 10.05:1); every hover color equal at 300 ms and 600 ms after hover start (backgrounds match baseline.md §3 token table) · `npm run build --prefix frontend && npm run e2e --prefix frontend -- e2e/contrast.spec.ts` → 8 passed · mutations (each rebuilt; reverted by inverse edit, `git status` clean after each): active pill override removed from `ACTIVE_LABEL_CLASS` → AC-004-31 light 2 failed (received `rgb(0, 148, 177)`); T-13 override removed from `ACCENT_BUTTON_CLASSES` → AC-004-31 light 2 failed (Demo Credentials #0); skill chip `[.theme-light_&]:hover:text-text-primary` removed → AC-004-21 light 2 failed; skill chip `duration-200` → `duration-700` → AC-004-21 light + dark at 1280 2 failed ("final within 300 ms") · format:check, lint, typecheck, test (36 files, 416 passed), build, check:prerender (75 passed), full e2e 38 passed (30 + 8) green; Playwright stopped its preview (no listener on :4173)
- T-25 ✅ (this commit) · red first by mutation (focus trap, focus return and full labels shipped in T-16 / T-17, so the new spec is green on arrival; each mutation proved it can fail) · `e2e/modals.spec.ts`, 22 tests: AC-004-18 at 360×640 and 1280×720 (9 each) — credentials: opened by keyboard (focus + Enter on the card button) → focus on Close, Tab through every Copy button wraps to Close, Shift+Tab wraps to the last; Esc / close button / backdrop each close and return focus to the trigger, both at open and after Tab ×2 (focus asserted only after the dialog unmounts, i.e. after the exit animation); video: Tab cycle from Close enters the player (`document.activeElement` is the iframe) and comes back to Close with focus inside the dialog after every press; Esc on Close at open; Tab into the player then Shift+Tab back to Close, then Esc / close button / backdrop close and return focus; no test presses Esc inside the iframe (spec v0.3) · the YouTube embed (`https://www.youtube-nocookie.com/embed/**`) is answered by `page.route` with a local cross-origin stub (two buttons), so no network to YouTube · AC-004-23 at 360×640 (4): EN and ES K-01 close, K-03 copy names, full K-02 / password gutter labels ("Usuario", "Contraseña"), no element of the panel (div, span, code, p) with `scrollWidth > clientWidth`, no page horizontal scroll; ES copy with clipboard permissions → polite region "¡Copiado!" and the clipboard holds the first value; ES rejected `writeText` (init-script stub) → K-05 visible in the polite region, console guard empty (no unhandled rejection) · copy expected from the dictionaries · `npm run build --prefix frontend && npm run e2e --prefix frontend -- e2e/modals.spec.ts` → 22 passed · mutations (each rebuilt; reverted by inverse edit, `git status` clean after each): (1, task) focus trap removed (`keydown` Tab wrap and `focusin` guard listeners not added in `useModalBehavior`) → 4 failed (credentials Tab cycle and video focus-never-leaves, both viewports); (2) focus return on unmount removed → 14 failed (every close path, both dialogs, both viewports); (3) `label.slice(0, 4)` in the `CredentialRow` gutter → 2 failed (AC-004-23 EN and ES); (4) `break-all` removed from the value box → 2 failed (AC-004-23 overflow: `CODE` rows) · format:check, lint, typecheck, test (36 files, 416 passed), build, check:prerender (75 passed), full e2e 60 passed (38 + 22, 4.4 m) green; Playwright stopped its preview (no listener on :4173) · note: `AboutSection.test.tsx` AC-003-08 "switching EN to ES" timed out (5 s) in 3 full-suite runs under coverage while this session's e2e runs loaded the machine, passed alone and in the next full run (416 passed); no `src` file changed in this task
- T-25a ✅ (this commit) · test-only, no production code · `frontend/e2e/modals.spec.ts`: the 6 "Tab into the player, Shift+Tab back to Close, {Esc | close button | backdrop} closes" cases (360×640, 1280×720) start with `test.fixme(!!process.env.CI, "DEBT-034: …")`; no other case touched · `npm run build --prefix frontend && CI= npm run e2e --prefix frontend -- e2e/modals.spec.ts` → 22 passed (1.2 m) · `CI=1 npm run e2e --prefix frontend -- e2e/modals.spec.ts --reporter=list` → 6 skipped (exactly those 6, tests 7–9 and 16–18), 16 passed (the skip is its own mutation check: with CI unset all 22 run) · format:check, lint, typecheck green · `docs/roadmap.md` DEBT-034 Open (proposal: spec 005 finds the root cause and removes the `test.fixme`) · LF only
- T-26 ✅ (this commit) · `.github/workflows/ci.yml`: new job `e2e` (not a required check; branch protection untouched) — checkout, Node from `.nvmrc` with npm cache, `npm ci` (lockfile pins `@playwright/test` 1.65.1), `actions/cache@v6` on `~/.cache/ms-playwright` keyed `playwright-<os>-<hash of frontend/package-lock.json>`, `npx playwright install --with-deps chromium` on a miss / `npx playwright install-deps chromium` on a hit, `npm run build`, `npm run e2e`, upload `frontend/playwright-report/` only on `failure()`; AC-000-12 guard (`api` job) now greps `npm run e2e --prefix frontend` and `check:prerender` instead of `defined in spec 004 (Playwright)` · `AGENTS.md` "Project commands": new row "Content check", row "e2e" rewritten · T-26 Verify → exit 0; local simulation of every workflow guard against the new tree: AC-000-12, AC-000-02, AC-000-13, AC-000-03 all exit 0 · mutation: AGENTS.md without the e2e row → guard grep exit 1; without the Content check row → exit 1 (reverted: temp copies only) · YAML: `prettier --parser yaml --check` green; LF only · frontend: format:check, lint, typecheck, test (36 files, 416 passed), build, check:prerender (75 passed), full e2e 60 passed (4.5 m) green · api: format:check, lint, typecheck, test (4 files, 40 passed), build green · the CI job itself is proven on the PR (AC-004-25)
- T-27 ✅ (this commit) · measurement task, no code (M ACs, ASM-004-16) · `baseline.md` §7 "After (T-27)" · `npm run build --prefix frontend` + `npm run preview --prefix frontend -- --port 4173 --strictPort`, `lighthouse@12.8.2` via `npx -y`, Chrome 158 headless, mobile, the §1 command, 5 runs in a row, no other heavy job · LCP 2067 / 2045 / 2516 / 2488 / 2490 ms, CLS 0.000 ×5, LCP element `section#home > div.w-full > div > h1.font-display` 5 / 5 → **median LCP 2488 ms ≤ 2500, CLS 0.000 ≤ 0.1: AC-004-15 passes** (before: 7157 ms; bimodal ≈ 2.05 s / ≈ 2.50 s, 12 ms margin, run 3 alone above 2500) · medians FCP 1370, TBT 16, Speed Index 1459 ms, score 0.97 · stored-ES load CLS 0 (Playwright `layout-shift` observer, 412×823; information) · bundle with empty `VITE_*` into a scratch outDir: initial JS 99.20 kB gzip < 106.28 kB, `PortfolioSection` 9.88, `AboutSection` 1.62, `ContactSection` 2.09 kB separate lazy chunks → AC-004-16 passes · preview stopped by PID 28256 (wrapper 28800), port 4173 free · T-27 Verify → 5 rows + median row found
- T-28 ✅ (this commit) · measurement task, no code (M AC, ASM-004-16) · `baseline.md` §8 "AC-004-17" · `npm run build --prefix frontend` + `vite preview --port 4173 --strictPort`; scratchpad Node script with `@playwright/test` 1.65.1 from `frontend/node_modules`, Chromium 159 headless; fresh context per run, 1280×720, `reducedMotion: "reduce"` (matchMedia true); load `/`, wait 2 s; `scrollIntoView({ block: "start", behavior: "instant" })` home → portfolio → about → contact, 2 s after each; count descendants with computed `transform` `m42` ≠ 0 per section · 3 runs identical: end of path 0 in view (contact), 53 out of view (home 6, portfolio 5, about 42); each section in view at its own step: home 0, portfolio 1 (fourth card at 1128 px, below the fold, own `REPLAY_VIEWPORT`), about 0, contact 0; a confirmation run: 0 offset elements with non-zero opacity (all in the `hidden` state) → cause `once: false` replay confirmed (ASM-004-15) · `docs/roadmap.md`: DEBT-010 rewritten (cause, method, numbers) and Closed (spec 004, by design; OQ-004-08 (a)); new DEBT-030 Open (reduced-motion fade replay, OQ-004-18 (a), D-4) · preview stopped by PID 29224 and 24572 (confirmation run), port 4173 free · T-28 Verify → exit 0 (baseline line 179, roadmap lines 40 and 60) · no `frontend/` file changed (`git status` shows only the three docs files)
- T-29 ✅ (this commit) · docs task, no code (AC: —, spec Docs list) · `docs/glossary.md`: 4 rows appended to the table in its 5-column format — Route / route table (`AppRoute`, `AppRouteId`, `ROUTES` in `frontend/src/data/routes.ts`), Pre-rendered HTML (`dist/<outputFile>` by `frontend/src/prerender.ts`; forbidden "SSR page", "static page"), Not-found page (`NotFoundPage` in `frontend/src/NotFoundPage.tsx`, `404.html`; forbidden "404 page", "error page"), Content check (`check:prerender`, `frontend/vitest.prerender.config.ts`, CI step "Content check (NFR-005)"); definitions from spec §6, identifiers as fixed by plan §1.2 and checked in the tree; Route and Content check carry "—" as forbidden synonyms (spec §6 proposes none; not invented) · T-29 Verify → exit 0 (count 4) · LF only · no `frontend/` or `api/` file changed
- T-30 ✅ (this commit) · docs task, no code (AC: —, spec Docs list; OQ-004-14 (a)) · `docs/requirements/functional.md`: new `## FR-023 — Not-found page` in the file's 7-bullet EARS format (Actor(s) Visitor / crawler; Priority Must; unwanted-behavior requirement: unknown path → HTTP 404, pre-rendered branded page in EN/ES, link home, `noindex`; Related rules BR-001; acceptance summary traces AC-004-07, AC-004-10, AC-004-13; Origin spec 004 US-04, OQ-004-14 (a); Status Approved) · `docs/ux/ui-brief.md`: row `UI-09 | Not-found page (`404.html`) | Visitor | … | FR-023 | Must` after UI-08, EN copy quoted verbatim from NF-02 … NF-04 (spec §7) · traceability row left to T-33 · T-30 Verify → exit 0 (lines 218 and 31) · LF only · no `frontend/` or `api/` file changed
- T-31 ✅ (this commit) · docs task, no code (AC: —) · `docs/architecture/overview.md`: new section "Pre-render pipeline (ADR-0003 Option C, spec 004)" as built — build chain (the `build` script verbatim, 3 steps, `dist-ssr/` gitignored, `ssr.noExternal` `react-helmet-async`, shared `__BUILD_YEAR__`, 30 s per-route timeout, errors name the route), route table (`ROUTES` in `src/data/routes.ts`, `ROUTE_COMPONENTS` in `src/routeComponents.tsx`), server entry (`renderRoute` / `renderElementToHtml`, `renderToPipeableStream` piped in `onAllReady`, `onShellError` + `onError` reject), runner (`src/prerender.ts`, `injectRoute` in `src/utils/prerenderTemplate.ts`), hydration (`#root[data-route]`, `hydrateRoot` with `createRoot` fallback for the empty dev shell, mount-effect preferences via `safeStorage.ts`, `startTransition`, inline theme script), not-found page (Vercel default `404.html`, no `vercel.json`), preview-only `notFoundPreviewPlugin()` (`configurePreviewServer`); modules list gains the entries; deployment notes the pre-rendered files; testing strategy: the "e2e … spec 004, together with" bullet replaced by "Pre-rendered content check" (`npm run check:prerender --prefix frontend`, `vitest.prerender.config.ts`, AC-004-02/04/05/16/30) and "e2e" (`npm run e2e --prefix frontend`, Chromium, local `axe-core`, 6 specs, preview on 4173 by `playwright.config.ts`, `tsconfig.e2e.json`); CI bullet names the "Content check (NFR-005)" step and the non-required `e2e` job · every cited file checked to exist in the tree · NFR-002 baseline row untouched (CI guard pattern still matches) · T-31 Verify → exit 0 (lines 170, 107/147/159; no "spec 004, together with") · LF only · no `frontend/` or `api/` file changed
- T-32 ✅ (this commit) · harness task, no code (AC: —) · sources: `.harness/agents/reviewer.md` e2e focus — the "until spec 004 … manual a11y pass" bullet replaced by: run `npm run e2e --prefix frontend` after `npm run build --prefix frontend` (Playwright starts its own preview; 6 specs named), axe only from the pinned `axe-core` in `node_modules` (`frontend/e2e/support/axe.ts`), never a CDN; pre-rendered routes run `npm run check:prerender --prefix frontend` after the build plus `curl` · `.harness/skills/testing-conventions/SKILL.md` line 12: e2e lives in `frontend/e2e/`, `npm run e2e --prefix frontend` after `npm run build`, `*.spec.ts` only there, helpers in `e2e/support/`, AC ids in names (rule 1 "no `.spec.ts`" stays: it scopes `src/`) · `node .harness/sync-claude-code.mjs` rewrote only `.claude/agents/reviewer.md` and `.claude/skills/testing-conventions/SKILL.md` (same hunks as the sources; `git status` shows no other file) · T-32 Verify → exit 0 after the commit (no "until spec 004", no "defined in spec 004", `git diff --exit-code .claude` clean) · LF only · new lines ≤ 100 chars · no `frontend/` or `api/` file changed
- T-33 ✅ (this commit) · docs task, no code (AC: —) · file list extended first (task entry + Change log row, Hernán 2026-12-06 "sí, adelante"; addresses QS-06) · `docs/roadmap.md`: row 004 → "Validated (2026-12-06); Implemented after G-Merge" (specs 001 … 003 stayed "Planned" until their G-Merge commit set "Implemented (date)"); closed DEBT-011 (T-16 + T-25), DEBT-015 (T-15 + T-18), DEBT-016 (T-14), DEBT-021 (T-13 + T-24), DEBT-023 (T-14 + T-14a), DEBT-025 (T-17), DEBT-026 (T-17), DEBT-027 (T-19 + T-24), DEBT-028 (T-05 + T-27), each with commit hashes and measured values; DEBT-010 / DEBT-030 untouched (T-28), DEBT-029 stays Open; DEBT-009 extended with the 18 frontend dev advisories (QS-03: `npm audit --prefix frontend` → 1 low, 8 moderate, 6 high, 3 critical; the same 18 with `npm audit --package-lock-only` on `main`'s `package.json` / lockfile in a scratch dir; nine have a non-major fix); new DEBT-031 (mobile LCP margin 12 ms, E-5) and DEBT-032 (`api/src/app.test.ts` `beforeAll` timeout, QS-04) · `docs/traceability.md`: FR-012 row → AC-004-02, 04, 05, 06, 08, 30 with test files; new FR-023 row → AC-004-07, 10, 13 (+ 30, 08); a spec 004 paragraph maps the ADR-0003 ACs and NFR-001 … NFR-008 ACs to their tests and manual records · `docs/architecture/overview.md`: preview 404 needs `Accept: text/html`, `curl -i -H "Accept: text/html"` (QS-05) · `plan.md` line 2 cites spec v0.3 (amended 2026-12-05, F-T16-1) and T-21 Verify uses one `git check-ignore -q` per path (C-03) · T-33 Verify → exit 0 (traceability lines 19 and 30, roadmap line 58) · LF only · `MEMORY.md` not touched (coordinator) · no `frontend/` or `api/` file changed
- G-Merge 2026-12-06 (Hernán): PR #15 merged as `f28de9a`; final CI on `fb36a91` (run 47691803445): `frontend`, `api`, `e2e` (60 run, 6 skipped on CI per DEBT-034) and Vercel green → AC-004-25 CI part. Production verified by the coordinator 2026-12-06 after the Vercel deployment completed 19:35:50 UTC, on https://portfolio-hernan-cardona.vercel.app (option A): `/` → 200, `data-route="home"`, h1 "Hernán David Cardona", "My Portfolio", "About Me" and the project titles in the raw HTML, 0 "Loading...", one meta description, `<html lang="en">`, no `noindex`; `/does-not-exist` → 404 `text/html`, `data-route="notFound"`, h1 "Page not found", `noindex`; `/404.html` → 200 with the not-found page + `noindex`; `/favicon.svg` → 200; Playwright 1.65.1 Chromium at 360 / 1280: titles correct, no horizontal scroll, 0 pageerror on `/` and `/does-not-exist` → AC-004-08. API `/health` → 200; no `api/` change, no droplet deploy.

## Change log
| Date | Change | Approved by |
|---|---|---|
| 2026-12-05 | Initial task list T-01 … T-33 from the plan (awaiting G-Plan) | — |
| 2026-12-05 | G-Plan approved with every recommended option (D-1 A, D-2 A, D-3 A, D-4 DEBT-030, D-5 A, D-6 A); header and decisions updated; tasks unchanged | Hernán (G-Plan 2026-12-05) |
| 2026-12-05 | T-09a added: guard window-dependent shims in `frontend/src/test/setup.ts` (file outside the plan, found during T-09; Procedure 5) | Hernán (2026-12-05, "si") |
| 2026-12-05 | T-13a added: keep the card button icons accent-colored in the light theme per D-2 A (T-13 follow-up; `ProjectCardActions.tsx`, `ProjectCard.test.tsx`; Procedure 5) | Hernán (2026-12-05, "A, adelante") |
| 2026-12-05 | T-14a added: decorative alt on ContactAlternatives and ProjectLink icons (T-14 follow-up, DEBT-023; `ContactAlternatives.tsx`, `ContactAlternatives.test.tsx`, `ProjectLink.tsx`, new `ProjectLink.test.tsx`; Procedure 5) | Hernán (2026-12-05, "sobre 14a adelante, si") |
| 2026-12-05 | Spec v0.3 (F-T16-1, T-16): AC-004-18 narrowed for the video dialog (Esc required only with focus outside the cross-origin YouTube player; keys inside it are not observable); T-25 description updated so the video e2e follows the narrowed AC; verify command unchanged | Hernán (2026-12-05, "A, adelante") |
| 2026-12-06 | T-20a added: make AC-003-08 scoped and fast (QS-01 / E-1, validation cycle 1; `AboutSection.test.tsx` only; Procedure 5) | Hernán (2026-12-06, "sí, adelante con las dos") |
| 2026-12-06 | T-12a added: content check fails on unresolved Suspense boundaries (QS-02, spec E2, validation cycle 1; `prerenderOutput.check.ts` only; Procedure 5) | Hernán (2026-12-06, "sí, adelante con las dos") |
| 2026-12-06 | T-33 extended with the validation items deferred to it (QS-03, QS-04, QS-05, E-5, C-03; QS-06): DEBT-009 update, DEBT-031, DEBT-032, the preview `Accept: text/html` note; files added: `docs/architecture/overview.md`, `specs/004-routing-prerender/plan.md`, `specs/004-routing-prerender/tasks.md` (T-21 Verify split into two `git check-ignore -q` calls); Procedure 5 | Hernán (2026-12-06, "sí, adelante") |
| 2026-12-06 | T-18a added: navbar header row wraps on small screens (PR #15 CI e2e, NFR-012, AC-004-11 (g), AC-004-23, validation cycle 3; `Navbar.tsx`, `hydration.spec.ts`; DEBT-033 in `docs/roadmap.md`; AC-004-08 verified in production after merge, option A; Procedure 5) | Hernán (2026-12-06, "sí, apruebo T-18a y DEBT-033, opción A") |
| 2026-12-06 | T-25a added: skip the 6 video-dialog Shift+Tab e2e cases on CI only (PR #15 CI `e2e` run 47689943362, beyond the 3-cycle limit, option C; `modals.spec.ts`; DEBT-034 in `docs/roadmap.md`; spec 005 finds the root cause and lifts the exception; Procedure 5) | Hernán (2026-12-06, option C) |
