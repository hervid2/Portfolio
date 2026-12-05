# Spec 004 — Routing and static pre-rendering
Status: Draft · Version: 0.1 · Branch: feat/004-routing-prerender · FR: FR-012 ·
BR: BR-001, BR-002, BR-006 · NFR: NFR-001, NFR-002, NFR-003, NFR-004, NFR-005, NFR-006,
NFR-007, NFR-008, NFR-012 · ADR: ADR-0003 (Option C) · Backlog: PO-2 · Screens: UI-01 … UI-04,
UI-07, UI-08, new not-found page · Depends on: 000

## 1. Objective
Crawlers, AI tools and link unfurlers that fetch the portfolio today get `<div id="root"></div>`
and no text (production `/`, 792 bytes, measured 2026-12-05), so the work a recruiter should find
is invisible to them (FR-012, PO-2). On mobile, recruiters also wait for the whole client bundle
before the hero name appears: median LCP 6.8 s against the 2.5 s budget (NFR-001, DEBT-028).
This spec builds the custom Vite SSG pipeline chosen in ADR-0003 (Option C): a typed route
table, one pre-rendered HTML file per route with its content, hydration on the client, a real
404 for unknown paths, a CI check that the content is in the built HTML, and a Playwright + axe
e2e suite with `axe-core` served locally. It also pays the debts that depend on pre-rendering
(DEBT-028, DEBT-010 wording) and, if Hernán accepts them at G-Spec, a set of optional a11y,
i18n and test-hygiene debts (§2, groups O-1 … O-6).

## 2. Scope
The scope is split into **Core** user stories (US-01 … US-07), which deliver PO-2 and DEBT-028
and must ship together, and **Optional** groups (O-1 … O-6), which Hernán keeps or drops one
by one at G-Spec (OQ-004-09). Each optional group has its own ACs (§10); a dropped group's AC
ids are retired, not reused (ASM-004-12), and its debts stay Open in `docs/roadmap.md`.

**Includes — Core**
- **US-01 Typed route table (ADR-0003):** one typed list of the public routes in
  `frontend/src/` (the plan names the file and type, e.g. `AppRoute`). In this spec it holds two
  entries: the home page `/` and the not-found page (ASM-004-02). Spec 006 adds case-study
  routes (`/case-studies/<slug>`, UI-05) as new entries, with no change to the pipeline.
- **US-02 SSG build:** `npm run build --prefix frontend` produces, besides the client bundle,
  one HTML file per route in `frontend/dist/` (home → `index.html`; not-found → `404.html`),
  rendered at build time with `react-dom/server` from a Vite SSR build (`vite build --ssr`). No
  new runtime dependency (ADR-0003; ASM-004-03). The home HTML contains every section (hero,
  portfolio, about, contact), including the sections that are lazy chunks today (§6 "Primary
  text").
- **US-03 Hydration:** the client hydrates the pre-rendered markup (`hydrateRoot`) instead of
  rendering into an empty root. The first client render matches the server HTML (EN, default
  theme), then the stored language (BR-001) and theme (BR-002) are applied after mount
  (ASM-010, ASM-004-11). No hydration mismatch warning or error in the console. Browser-only
  APIs (`window`, `document`, `localStorage`, `matchMedia`, `navigator`, Turnstile) are never
  touched during the server render.
- **US-04 Unknown paths and Vercel:** an unknown path returns the pre-rendered not-found page
  with HTTP status 404 (OQ-004-01 (a), recommended); no catch-all rewrite to `index.html`
  (which would answer 200 with the home page, a "soft 404"). Copy in §7 (OQ-004-02). Any
  Vercel behavior lives in the repository (e.g. `frontend/vercel.json`, only if the plan needs
  it); the Vercel project settings are not touched (Constitution Title VI (1), ASM-004-04).
- **US-05 CI content check (NFR-005):** a script run after `npm run build` in CI's `frontend`
  job reads each route's HTML in `dist/` and fails the job when any primary text string of that
  route (§6) is missing. The expected strings come from the same typed data and EN dictionary
  the site renders (no second hand-copied list).
- **US-06 e2e suite with local axe (NFR-003, NFR-007; spec 003 E-2, H-4):** a Playwright test
  suite in `frontend/` that runs against `npm run build` + `npm run preview`, with `axe-core`
  as a pinned dev dependency injected from `node_modules` — never from a CDN. It checks each
  route in both themes at 360 px and 1280 px (0 serious / critical violations), hydration
  without console errors, the stored-ES and stored-light first loads, and the 404 page. Where it
  runs in CI: OQ-004-07. AGENTS.md "e2e" row gets the real command.
- **US-07 First paint and motion debts:**
  - **DEBT-028 (NFR-001):** the hero `h1` is visible in the pre-rendered HTML (no
    `opacity: 0` entry; OQ-004-05 (a), recommended: the `h1` has no entry animation, the other
    hero lines keep theirs). Mobile LCP is judged against NFR-001 again (median of 5 Lighthouse
    runs ≤ 2500 ms, CLS ≤ 0.1; OQ-004-06), not as "no regression".
  - **Theme on first paint:** a visitor with a stored light theme does not see a dark flash
    before hydration (OQ-004-04 (a), recommended: a small inline script in `index.html` that
    applies `theme-light` before the first paint).
  - **DEBT-010 rewording:** the roadmap entry is rewritten with the real cause (the
    `once: false` replay in `REPLAY_VIEWPORT` resets sections that leave the viewport) and a
    deterministic measuring method (§10, AC-004-17); its status after rewording: OQ-004-08.

**Includes — Optional (each one kept or dropped at G-Spec, OQ-004-09)**
- **O-1 Modal focus (DEBT-011; NFR-003 "modals trap focus, close with Esc, return focus"):**
  `CredentialsModal` (UI-07) and `VideoModal` (UI-08) move focus into the dialog on open, trap
  Tab / Shift+Tab inside it, and return focus to the trigger on close (Esc, close button or
  backdrop), also after Tab then Esc. The shared modal shell (DEBT-014) is not extracted here;
  the plan may share one focus hook between both modals.
- **O-2 Screen-reader output (DEBT-016, DEBT-023):** `document.documentElement.lang` follows the
  active language (WCAG 3.1.1); the pre-rendered HTML keeps `lang="en"` (ASM-010). Stack and
  skill chip icons become decorative (`alt=""`), so a chip is read once ("Next.js", not
  "Next.js icon Next.js").
- **O-3 Light-theme contrast (DEBT-021, DEBT-027, spec 003 E-3):** the accent card buttons at
  rest, and the hover state of `btn-secondary`, the contact chips, the Copy email button, the
  Download CV link and the skill chips, reach ≥ 4.5:1 in the light theme on every surface they
  sit on (`surface-base`, `surface-card`, `surface-muted`), using existing tokens only (e.g.
  `accent-cyan-strong`) — no new palette (Constitution Title III). The chip hover color settles
  within its 200 ms transition (E-3). Dark theme unchanged.
- **O-4 Icon style (DEBT-029, spec 003 QS-04):** JavaScript, Spring Boot and MySQL get
  monochrome Simple Icons glyphs (light and dark files, the spec 001 convention ASM-001-16),
  Spring Data JPA gets the Hibernate glyph, and the icon test asserts the absence of active SVG
  content (`<script>`, `on*=` attributes, `href` to external URLs).
- **O-5 Hardcoded strings to dictionaries (DEBT-025, DEBT-026, DEBT-015 and the new findings of
  §6 I-10 … I-13; Constitution Title III):** the credentials dialog's "Close", "User" and
  "Copy {label}"; a failed copy in the credentials dialog shows bilingual feedback instead of an
  unhandled rejection (DEBT-026, reusing `useCopyToClipboard` from spec 002); and, if OQ-004-10
  keeps them, the mobile "Menu" label (DEBT-015), the theme toggle `aria-label`, the video
  dialog's "Close" and accessible name, and the "Loading..." Suspense fallback. Copy in §7.
- **O-6 Test hygiene (spec 003 C-02, C-03, QS-01, QS-03):** `README_TECH_STACK` lines 78 and 80
  in README order (C-02); AC-003-08 checks all 36 skill labels unchanged, not only `skills[0]`
  (C-03); one shared `SwitchToSpanish` test helper in `frontend/src/test/` instead of 5 copies
  (QS-01); the redundant `toHaveTextContent` in `ContactSection.test.tsx` removed (QS-03).
  Tests only; no product behavior changes.

**Docs (plan tasks, not edited during Specify):**
- `docs/roadmap.md`: row 004 status; DEBT-028 closed with evidence; DEBT-010 reworded
  (US-07); each kept optional debt closed with its evidence; new debts for findings that stay
  out of scope (I-10 … I-13 if OQ-004-10 drops them).
- `docs/traceability.md`: FR-012 row → AC-004-01 … AC-004-08 and their tests.
- `docs/architecture/overview.md`: the pipeline (build steps, route table, hydration) replaces
  "e2e … spec 004"; the testing strategy names the e2e command.
- `docs/glossary.md`: new terms Route / route table, Pre-rendered HTML, Not-found page, Content
  check (§6, "Proposed glossary terms").
- `AGENTS.md`: the "e2e" row of "Project commands" gets the real command; the CI guard
  AC-000-12 that greps `defined in spec 004 (Playwright)` is updated in the same task (§8.2).
- `MEMORY.md`: "Mobile LCP … no-regression until spec 004" and "axe injection from a CDN is
  blocked … until spec 004" replaced by the outcome.

**Does not include**
- Pre-rendering ES routes (`/es/...`) and `hreflang`: future idea (roadmap; ASM-010). The
  pre-rendered HTML is EN only.
- Per-route `<title>`, meta description, Open Graph and Twitter tags, OG image: spec 005
  (FR-020). The home `<title>` and meta description keep today's text ("Full-stack"), as spec
  003 ASM-003-04 recorded. Only the not-found page gets its own `<title>` (§7), because without
  it the 404 HTML would carry the home title.
- Case-study pages and their routes (FR-013, UI-05): spec 006.
- A client-side router library or client-side navigation between routes: with one content
  route there is nothing to navigate to; the not-found page links home with a normal link
  (ASM-004-02). The navbar keeps scrolling to section ids on the home page.
- Upgrading React, Vite or Node (DEBT-007, DEBT-022): not needed by ADR-0003 Option C.
- Changes to the Vercel project settings or DNS (Hernán's; Constitution Title VI (1)).
- WebKit, Firefox and real Safari e2e runs: Chromium only (ASM-004-07).
- The contact API (`api/`): unchanged; no droplet deploy (ASM-004-08).
- DEBT-012 (raw "Failed to fetch" on the contact form), DEBT-014 (shared `ModalShell`), DEBT-017
  (Turnstile widget language), DEBT-024 (navbar brand wraps at 360 px): not in this spec unless
  Hernán adds them at G-Spec.
- Any copy change to the hero, portfolio, about or contact sections; BR-006 positioning is not
  touched (ASM-004-09).

## 3. Actors and permissions
| Actor | Role in this spec | Permissions |
|---|---|---|
| Crawler / AI tool / link unfurler | Fetches a route's HTML without running JavaScript and reads its primary text (FR-012) | Public, read-only |
| Recruiter / hiring manager (visitor) | Loads the home page (mobile and desktop); may have a stored ES language or light theme; may follow a broken link to an unknown path | Public, read-only |
| Keyboard and screen-reader visitor | Uses the dialogs and reads the page with assistive tech (O-1, O-2) | Public, read-only |
| Hernán (owner) | Answers OQ-004-01 … OQ-004-11; approves the EN / ES copy of §7 at G-Spec; pushes the branch and verifies the Vercel preview (Constitution Title V (b)) | Full |
| CI (GitHub Actions) | Runs the content check (and the e2e suite, per OQ-004-07) on every PR | Read-only token (spec 000) |

No new roles or API permissions (`docs/requirements/roles-permissions.md` unchanged).

## 4. Flows
### 4.1 Main flow
**A. Build (CI and Vercel)**
1. `npm run build --prefix frontend` type-checks, builds the client bundle, builds the server
   entry (`vite build --ssr`) and runs the pre-render step.
2. The pre-render step reads the route table and, for each route, renders the route's React
   tree to HTML (EN, default dark theme), waiting for every lazy section so that the whole home
   page is in the markup (§8.3 R-1).
3. It writes the markup into the built `index.html` template (inside `#root`, keeping the
   hashed asset tags) as `dist/index.html` for `/` and `dist/404.html` for the not-found page,
   with the not-found `<title>` of §7.
4. In CI, the content check (US-05) then reads each file and asserts the route's primary text
   (§6). A missing string fails the `frontend` job.

**B. Crawler fetches `/`**
1. Vercel serves `dist/index.html` (HTTP 200).
2. The HTML contains the hero name, role, stack and statement, the section titles, every
   project's title and EN description, the About bio and skills, and the Contact title and
   subtitle (§6), with `<html lang="en">`.

**C. Visitor loads `/`**
1. The browser paints the pre-rendered markup as soon as HTML and CSS arrive; the hero `h1` is
   visible on that first paint (US-07, OQ-004-05).
2. If the stored theme is light, the inline head script has already set `theme-light` on
   `<html>`, so the first paint is light (OQ-004-04).
3. The client bundle loads and hydrates the markup without mismatch; the entry animations of
   the other elements run as today.
4. After hydration, a stored ES preference switches the UI to ES without a reload (BR-001,
   ASM-010; visible EN → ES swap, OQ-004-03). With O-2, `<html lang>` becomes `es`.

**D. Visitor or crawler requests an unknown path (e.g. `/does-not-exist`)**
1. Vercel answers HTTP 404 with `dist/404.html` (OQ-004-01 (a)).
2. The page shows the not-found heading, a sentence and a "Back to home" link to `/` (§7), in
   EN on first paint and in the stored language after hydration.

### 4.2 Alternative flows
- **A1. JavaScript disabled or failing:** the home page shows all its text (static, the hero
  `h1` visible; other elements may stay at their hidden entry state, ASM-004-13). Interactive
  parts (language and theme toggles, filter, copy, dialogs, contact form) do not work. The
  not-found page is fully readable.
- **A2. Language switch after hydration (BR-001):** unchanged behavior; no reload.
- **A3. Theme switch after hydration (BR-002):** unchanged behavior.
- **A4. Reduced motion (NFR-004):** the `h1` has no entry; other entries behave as today under
  `MotionConfig reducedMotion="user"`. DEBT-010 is measured with the deterministic method of
  AC-004-17.
- **A5. Narrow viewport (360 px):** the pre-rendered page and the not-found page have no
  horizontal scroll.
- **A6. Deep link to `/index.html`:** served as today (200, same page).

### 4.3 Error flows
- **E1. A component touches a browser API during the server render:** the pre-render step
  throws and `npm run build` exits non-zero; CI and Vercel fail the build instead of shipping an
  empty or broken page (AC-004-03).
- **E2. A lazy section is not resolved when the HTML is written** (it would emit the Suspense
  fallback "Loading..." instead of the section): the content check fails (AC-004-06).
- **E3. A route's primary text changes** (dictionary or data edit): the content check derives
  the strings from the same sources, so it keeps passing for intended edits and fails only when
  text is missing from the HTML.
- **E4. Hydration mismatch** (server and first client render differ, e.g. a component reads
  `localStorage` in its initial state): React logs a warning or error; the e2e suite fails on
  any console error other than the known Turnstile 110200 on localhost (AC-004-11).
- **E5. Vercel preview differs from `vite preview`** (e.g. unknown paths not answered with 404):
  caught by the Vercel preview check before G-Merge (AC-004-08, Constitution Title V (b)).
- **E6. Loading / empty states:** N/A — content is static and bundled; the contact form's own
  states are unchanged.

## 5. Applicable business rules
- **BR-001 — Initial language and persistence.** First visit: EN; a stored preference wins.
  Exception already in the rule: the pre-rendered HTML is EN (ASM-010) and the client applies
  the stored preference after hydration. Example: stored `es` → first paint EN, ES after
  hydration, no reload; no stored value → EN, no swap.
- **BR-002 — Theme persistence.** The stored theme wins. With OQ-004-04 (a), it is applied
  before the first paint. Example: stored `light` → first paint light, no dark flash; no stored
  value → dark.
- **BR-006 — Source of truth for positioning.** This spec changes no positioning copy (role,
  stack, location, market, project kind). The pre-rendered HTML shows the same text the client
  renders today, so what crawlers read matches the profile README to the same degree the site
  does (spec 003, README commit `20ff39c`). The not-found copy carries no positioning facts.

## 6. Data
**Affected entities:** none persisted. New typed static structure: the route table.

**Route table (proposal; the plan fixes names and fields)**
| Route id | Path | Output file | Component | `<title>` | Primary text (content check) |
|---|---|---|---|---|---|
| `home` | `/` | `dist/index.html` | the current `App` page | unchanged (spec 005) | see "Primary text — home" |
| `notFound` | (any unknown path) | `dist/404.html` | new not-found page | NF-01 (§7) | NF-02, NF-03, NF-04 (EN) |

Validation: ids and paths unique; every path starts with `/`; output files unique (unit test,
AC-004-01).

**Primary text — home (NFR-005 "100 % of the route's primary text"; EN only, ASM-010)**
- Hero: "Hernán David Cardona" (the `h1`), `hero.role`, `hero.stack`, `hero.statement`.
- Section titles: `portfolio.title`, `about.title`, `about.skillsTitle`, `contact.title`.
- Portfolio: `portfolio.subtitle`; for each entry of `projects`, its `title` and
  `description.en`.
- About: `about.bioParagraphOne`, `about.bioParagraphTwo`, `about.bioParagraphThree`; every
  `Skill.label` (36).
- Contact: `contact.subtitle`.
- Comparison rule: the HTML text is compared after decoding HTML entities and collapsing
  whitespace, so "’", "&" and line wrapping do not cause false failures (§8.3 R-4).
- Not primary text (not checked): button labels, filter labels, form labels and placeholders,
  dialog contents (closed dialogs are not rendered, ASM-004-06), footer.

**Dictionary changes** (`frontend/src/types/i18n.ts`, `i18n/en.ts`, `i18n/es.ts`; parity by
`AppDictionary` and `dictionaries.test.ts`, NFR-006):
- Core: a `notFound` group with NF-01 … NF-04 (§7). The plan confirms key names.
- O-5 (if kept): keys for K-01 … K-09 of §7.

**Current-state inventory (file:line on `27dfc51`)**
| # | File:line | Item | Today | Change | Reason |
|---|---|---|---|---|---|
| I-01 | `frontend/index.html:15` | root element | `<div id="root"></div>` (empty in the served HTML) | Filled by the pre-render step per route | FR-012, US-02 |
| I-02 | `frontend/src/main.tsx:8` | client entry | `ReactDOM.createRoot(...).render(...)` | `hydrateRoot` on pre-rendered markup (plan decides the entry split) | US-03 |
| I-03 | `frontend/src/App.tsx:9-20, 46-54` | lazy sections | `PortfolioSection`, `AboutSection`, `ContactSection` are `lazy()` inside one `Suspense` with fallback "Loading..." | The server render waits for them (§8.3 R-1); the client keeps them as lazy chunks (NFR-002) | US-02, E2 |
| I-04 | `frontend/src/context/LanguageContext.tsx:20-28` | initial language | `useState` initializer reads `window.localStorage` | First render EN on server and client; stored value applied after mount | US-03, BR-001, ASM-010 |
| I-05 | `frontend/src/hooks/useThemeMode.ts:11-19` | initial theme | `useState` initializer reads `window.localStorage` | First render matches the server; the stored value is applied without a mismatch (the inline script owns the first paint, OQ-004-04) | US-03, US-07, BR-002 |
| I-06 | `frontend/src/hooks/useMediaQuery.ts:14` | initial match | `useState` initializer calls `window.matchMedia` | Server-safe initial value, real value after mount | US-03, E1 |
| I-07 | `frontend/src/components/sections/HeroIntro.tsx:19-24` | hero `h1` | `motion.h1` with `fadeUpVariants` (starts `opacity: 0`, `y: 24`) | Visible on first paint (OQ-004-05) | DEBT-028, NFR-001 |
| I-08 | `frontend/package.json` `build` | build script | `tsc -b && vite build` | Adds the SSR build and the pre-render step (same command name, so the Vercel build command is unchanged, ASM-004-04) | US-02 |
| I-09 | `.github/workflows/ci.yml` (`frontend` job) | CI | No content check, no e2e | Content check after Build (US-05); e2e per OQ-004-07 | US-05, US-06 |
| I-10 | `frontend/src/components/layout/NavbarControls.tsx:39` | mobile menu label | "Menu" hardcoded (DEBT-015) | O-5 / OQ-004-10: K-06 | Title III |
| I-11 | `frontend/src/components/layout/NavbarControls.tsx:54` | theme toggle `aria-label` | "Switch to light mode" / "Switch to dark mode" hardcoded EN (**new finding**, not in the roadmap) | O-5 / OQ-004-10: K-07; it also depends on the theme, so it must not cause a hydration mismatch (US-03) | Title III, US-03 |
| I-12 | `frontend/src/components/ui/VideoModal.tsx:58, 128` | close label, dialog name | `aria-label="Close"`, `` `${projectTitle} demo video` `` hardcoded EN (**new finding**) | O-5 / OQ-004-10: K-01, K-08 | Title III |
| I-13 | `frontend/src/App.tsx:45` | Suspense fallback | "Loading..." hardcoded EN (**new finding**) | O-5 / OQ-004-10: K-09 | Title III |
| I-14 | `frontend/src/components/ui/CredentialsModal.tsx:66, 110, 169` | close label, "User" label, copy | `aria-label="Close"`, `label="User"`, `await navigator.clipboard.writeText` with no error handling | O-5: K-01, K-02, K-04; failure feedback K-05 | DEBT-025, DEBT-026 |
| I-15 | `frontend/src/components/ui/CredentialRow.tsx:80, 86` | gutter label, copy `aria-label` | `label.slice(0, 4)` (ES today: "USER", "CONT"); `` `Copy ${label}` `` | O-5: K-03; gutter per OQ-004-11 | DEBT-025 |

**Proposed glossary terms** (added to `docs/glossary.md` by a plan task):
- *Route* (`AppRoute`, proposal) — one public URL path of the site with its page component,
  output file and primary text; the *route table* is the typed list of all routes.
- *Pre-rendered HTML* — the HTML file written at build time for one route, containing the
  route's primary text before any JavaScript runs (FR-012).
- *Not-found page* — the page served with HTTP 404 for any path not in the route table.
- *Content check* — the CI script that asserts each route's primary text is in its pre-rendered
  HTML (NFR-005).

**Migrations:** N/A — no database or API change.

## 7. Interface
**Screens:** UI-01 … UI-04 (home; look unchanged), the new not-found page, and — only with
O-1 / O-5 — UI-07 (credentials dialog) and UI-08 (video dialog). Tokens and semantic classes
only; both themes; mobile-first; no new palette.

**Home (UI-01 … UI-04):** visually identical to today after hydration, except the hero `h1`,
which no longer fades and rises in (OQ-004-05 (a)); the role, stack line, statement, CTAs and
links keep their entry. Before hydration, elements other than the `h1` may be at their hidden
entry state (ASM-004-13).

**Not-found page (new; copy proposed, OQ-004-02):** one centered column inside the page
background, at the same width rules as the hero: heading NF-02 (`h1`, `section-title` style),
sentence NF-03 (`text-secondary`), and link NF-04 to `/` styled as `btn-primary`. No navbar
section links (they scroll to home-page section ids that do not exist on this page) — the plan
may reuse the navbar brand, language and theme controls and the footer if they work without
those links (ASM-004-14). No entry animation. No horizontal scroll at 360 px.

| Key | EN | ES |
|---|---|---|
| NF-01 `<title>` | Page not found \| Hernán David Cardona | Página no encontrada \| Hernán David Cardona |
| NF-02 heading | Page not found | Página no encontrada |
| NF-03 sentence | The page you’re looking for doesn’t exist or has moved. | La página que buscas no existe o cambió de dirección. |
| NF-04 link | Back to home | Volver al inicio |

(`\|` is a literal "|" escaped for the table. The pre-rendered `<title>` is the EN NF-01; after
hydration the client sets the ES one when ES is active.)

**Optional copy (O-5; only the rows OQ-004-10 keeps)**
| Key | Where | EN | ES | Today |
|---|---|---|---|---|
| K-01 | Dialog close button `aria-label` (credentials and video) | Close | Cerrar | "Close" (EN only) |
| K-02 | Credentials row label, user | User | Usuario | "User" (EN only) |
| K-03 | Credentials row copy button `aria-label` | Copy {label} | Copiar {label} | `Copy ${label}` (EN only) |
| K-04 | Credentials row copied state (announced) | Copied! | ¡Copiado! | icon only (reuses `contactActions.emailCopied` if the plan finds it fits) |
| K-05 | Credentials copy failure (inline, polite live region) | Couldn't copy. Select the text to copy it. | No se pudo copiar. Selecciona el texto para copiarlo. | none (unhandled rejection) |
| K-06 | Mobile menu toggle (DEBT-015) | Menu | Menú | "Menu" (EN only) |
| K-07 | Theme toggle `aria-label` | Switch to light mode · Switch to dark mode | Cambiar a modo claro · Cambiar a modo oscuro | EN only |
| K-08 | Video dialog accessible name | {projectTitle} demo video | Video demo de {projectTitle} | EN only |
| K-09 | Suspense fallback | Loading... | Cargando... | "Loading..." (EN only) |

**States:** loading / empty: N/A (static). Error: only K-05 (O-5). Success: K-04 (O-5).

**Colors (O-3):** tokens only. Today, light theme: accent card buttons 3.38:1 (DEBT-021);
hover of `btn-secondary`, contact chips, Copy email, Download CV 3.35:1 on `surface-base` and
3.58:1 on `surface-card` (DEBT-027); skill chip hover 3.14:1 on `surface-muted` (spec 003).
Target ≥ 4.5:1 for each, measured in the browser (AC-004-21). Dark theme unchanged.

## 8. Integrations and contracts
### 8.1 External systems
- **Vercel (hosting):** serves `dist/` as static files. Production baseline (2026-12-05,
  `curl`): `/` → 200, 792 bytes, empty `#root`; `/does-not-exist` and
  `/case-studies/flyworkflow` → 404, 79 bytes (Vercel's default not-found body); no
  `vercel.json` in the repository. With OQ-004-01 (a) Vercel is expected to serve
  `dist/404.html` for unmatched paths with status 404 (ASM-004-04, verified on the preview,
  AC-004-08).
- **Cloudflare Turnstile:** loaded by the script tag in `index.html`; rendered only on the
  client (`useTurnstileWidget`), never during the server render. The known localhost error
  110200 stays allow-listed in the e2e console check.
- **Google Drive, YouTube, demo URLs:** unchanged; no new external URL in this spec (O-4 icons
  are local files). If O-4 is kept, glyphs come from Simple Icons (CC0-1.0) as files, no npm
  dependency, version pinned in the plan.
- **npm registry (dev only):** the e2e runner and `axe-core`, versions checked with `npm view`
  and justified in the plan (Art. 10, Art. 14). `axe-core` is loaded into the page from
  `node_modules`, never from a CDN (spec 003 H-4; MEMORY "axe injection from a CDN is blocked").

### 8.2 Internal contracts
- **Route table:** a typed, exported constant consumed by the pre-render step, the client entry
  and the content check (one source; no duplicated path lists).
- **Server entry:** a module the pre-render step imports to render a route to an HTML string;
  it must not import browser-only modules at top level.
- **`npm run build --prefix frontend`:** keeps its name (Vercel's build command,
  ASM-004-04) and must still pass in CI with no `.env` (`VITE_*` empty), as today.
- **`npm run preview --prefix frontend`:** serves the pre-rendered files. Vite's preview falls
  back to `index.html` for unknown paths, so the e2e 404 check needs the plan to address it
  (§8.3 R-5).
- **CI guards:** AC-000-12 greps `AGENTS.md` for `defined in spec 004 (Playwright)`; changing
  the AGENTS.md e2e row and that guard happens in one task. The NFR-002 baseline guard
  (AC-000-13) is untouched.
- **New npm scripts (names proposed; the plan fixes them):** `test:e2e` (Playwright) and
  `check:prerender` (content check). The AGENTS.md command table lists them.

### 8.3 Risks and technical notes for the plan (facts found while specifying)
- **R-1 Lazy sections in the server render:** React 18 `renderToString` does not wait for
  `lazy()` inside `Suspense`; it emits the fallback ("Loading..."). The plan must either wait
  for all content (e.g. `renderToPipeableStream` with `onAllReady`) or resolve the lazy
  modules before rendering, and keep them as lazy chunks on the client (NFR-002).
- **R-2 Hydration and stored preferences:** `LanguageContext`, `useThemeMode` and
  `useMediaQuery` read browser APIs in their `useState` initializers (I-04 … I-06); on the
  server they would throw, and on the client a stored ES / light value would make the first
  render differ from the server HTML.
- **R-3 Motion and SSR:** `motion` elements with `initial="hidden"` render inline
  `opacity: 0` / `transform` in the server HTML (ADR-0003 risk). The text is in the HTML
  (FR-012 holds) but invisible until hydration, except the `h1` (US-07).
- **R-4 Text comparison:** dictionary strings contain typographic apostrophes and may contain
  "&"; React escapes them in HTML. The content check decodes entities before comparing.
- **R-5 `vite preview` and 404:** `vite preview` answers unknown paths with `index.html` and
  status 200, unlike Vercel. The e2e suite must not mistake that for the production behavior
  (e.g. request `/404.html` directly, or configure preview); the real 404 status is checked on
  the Vercel preview (AC-004-08).
- **R-6 Inline theme script:** no Content-Security-Policy header is set today, so an inline
  script runs; if spec 005 or later adds a CSP, the script needs a hash.
- **R-7 Measurements:** mobile LCP is bimodal (spec 002 baseline); the plan records a baseline
  with the AC-004-15 method before G-Plan (planner rule) and uses medians.

## 9. Applicable non-functional requirements
| NFR | How it applies here | Verified by |
|---|---|---|
| NFR-001 | Judged again (DEBT-028): median of 5 Lighthouse 12.8.2 mobile runs on build + preview, LCP ≤ 2500 ms and CLS ≤ 0.1 (OQ-004-06) | AC-004-15 |
| NFR-002 | No new runtime dependency; lazy sections stay lazy chunks on the client; initial JS gzip < 106.28 kB (spec 000 baseline 96.62 kB + 10 %) | AC-004-16 |
| NFR-003 | axe 0 serious / critical on each route, both themes, 360 and 1280 px (Core); modal focus (O-1); `lang` sync and decorative icons (O-2); light-theme contrast (O-3) | AC-004-12, AC-004-18 … AC-004-21 |
| NFR-004 | The `h1` loses its entry animation (less motion); other entries unchanged under reduced motion; DEBT-010 measured deterministically | AC-004-14, AC-004-17 |
| NFR-005 | 100 % of each route's primary text (§6) in the served HTML; checked in CI and with `curl` on the Vercel preview and production | AC-004-05, AC-004-06, AC-004-08 |
| NFR-006 | New keys (not-found; O-5) in EN and ES; parity by `AppDictionary` | `npm run typecheck`, AC-004-07, AC-004-24 |
| NFR-007 | Every AC has ≥ 1 automated test or, for measurements and the Vercel preview, recorded evidence in `validation.md`; the e2e suite replaces the manual browser passes of specs 001 … 003 | §10, AC-004-25 |
| NFR-008 | JSDoc, ≤ 100 chars/line, ≤ 40 lines/function also in the build and check scripts | ESLint + review (AC-004-25) |
| NFR-012 | Chromium at 360 px and 1280 px (ASM-004-07) | AC-004-11 … AC-004-14 |

## 10. Acceptance criteria
Verification types: **U** unit (Vitest), **C** component (Testing Library), **B** build or CI
script, **E** e2e (Playwright + local `axe-core`, on `npm run build` + `npm run preview`, never
`dev`), **M** recorded evidence in `validation.md`. "Built site" means the output of
`npm run build --prefix frontend`. Measurements follow the deterministic rule (fresh browser
context, fixed viewport, fixed scroll path and waits) or are recorded as a range over ≥ 3 runs.

### Core
**US-01 Route table**
- **AC-004-01** (U) — Given the route table, when it is read, then it has exactly the entries
  `home` (path `/`, output `index.html`) and `notFound` (output `404.html`), and ids, paths and
  output files are unique.

**US-02 SSG build**
- **AC-004-02** (B) — Given a clean checkout with no `.env`, when
  `npm run build --prefix frontend` runs, then it exits 0 and `dist/index.html` and
  `dist/404.html` exist, each with a non-empty `#root` and the hashed client asset tags.
- **AC-004-03** (U or B) — Given a component that reads `window` during render (a test fixture,
  not product code), when the pre-render step renders it, then the step fails with a non-zero
  exit and an error that names the route (E1).
- **AC-004-04** (B) — Given the built `dist/index.html`, when it is read without running
  JavaScript, then the hero `h1` text "Hernán David Cardona" is present in an `h1` whose inline
  style has no `opacity: 0` (or no inline opacity at all), and `<html lang="en">` is set.

**US-05 Content check (NFR-005)**
- **AC-004-05** (B) — Given the built site, when the content check runs, then for `home` every
  string of §6 "Primary text — home" (from the EN dictionary, `projects` and `skills`) is found
  in `dist/index.html` after entity decoding and whitespace collapsing, and for `notFound`
  NF-02 … NF-04 (EN) are found in `dist/404.html`; the check exits 0 and prints the count of
  strings checked per route.
- **AC-004-06** (U) — Given the content-check logic and a fixture HTML that lacks one primary
  string (for example the HTML a `renderToString` with the "Loading..." fallback would give),
  when it runs, then it reports that string and the route and returns failure (E2); and given a
  fixture with "’" written as an entity, it passes (R-4).
- **AC-004-07** (U) — Given the EN and ES dictionaries, when the `notFound` group is read, then
  its strings equal NF-01 … NF-04 of §7 exactly in each language.
- **AC-004-08** (M) — Given the branch deployed to a Vercel preview (pushed by Hernán), when
  `curl` fetches `/`, `/does-not-exist` and `/404.html`, then `/` is 200 and contains the home
  primary text (spot-check: the `h1`, one project title, `contact.title`), and
  `/does-not-exist` is **404** with NF-02 in the body; after merge, the same `curl` on
  production is recorded (FR-012 acceptance summary).

**US-03 Hydration and US-04 not-found page**
- **AC-004-09** (C) — Given `LanguageProvider` with `es` stored, when it renders for the first
  time, then the first render is EN, and after mount the dictionary is ES with no reload; given
  nothing stored, it stays EN (BR-001, ASM-010).
- **AC-004-10** (C) — Given the not-found page rendered in EN and then switched to ES, when it is
  queried, then the `h1` is NF-02, the sentence NF-03 and the link NF-04, with `href="/"`, in the
  active language.
- **AC-004-11** (E) — Given the built site at 360×640 and 1280×720, when `/` loads with no stored
  preference, with `portfolio-language=es` stored, and with `portfolio-theme=light` stored, then:
  no console error or hydration warning appears except the known Turnstile 110200; with `es`
  stored the hero role equals `hero.role` ES after hydration; the language toggle and the theme
  toggle still work after hydration; and there is no horizontal scroll.
- **AC-004-12** (E) — Given the built site, when axe (`axe-core` loaded from `node_modules`) runs
  on `/` and on the not-found page in the dark and light themes at 360×640 and 1280×720, then it
  reports 0 serious and 0 critical violations; and given the e2e sources, a search for
  `cdn|cdnjs|unpkg|jsdelivr` near the axe injection finds none (spec 003 H-4).
- **AC-004-13** (E) — Given the built site, when the not-found page is loaded (per §8.3 R-5),
  then its `<title>` is NF-01 EN, its heading NF-02, and activating NF-04 goes to `/`; with
  `es` stored, the heading becomes NF-02 ES after hydration.

**US-07 First paint, LCP and DEBT-010**
- **AC-004-14** (E) — Given the built site with a stored light theme, when `/` is loaded and
  the `<html>` classes are read before the client module runs (e.g. with the module bundle
  request held back), then `<html>` already has `theme-light`; and with emulated
  `prefers-reduced-motion: reduce`, the hero `h1` has computed opacity 1 and no transform at
  first paint (OQ-004-04, OQ-004-05).
- **AC-004-15** (M) — Given the built site served by `npm run preview` on the local machine, when
  Lighthouse 12.8.2 runs 5 times in a row in mobile mode (the spec 002 baseline command), then
  the median LCP is ≤ 2500 ms, the median CLS ≤ 0.1 and the LCP element is recorded, with the
  before baseline (plan) and each run in `validation.md` (NFR-001, DEBT-028; OQ-004-06).
- **AC-004-16** (B) — Given the built site, when the initial JS (gzip) is measured with the
  `docs/architecture/overview.md` method, then it is < 106.28 kB and the three section chunks
  are still separate lazy chunks (NFR-002).
- **AC-004-17** (M) — Given the built site in a fresh browser context at 1280×720 with emulated
  reduced motion, when the fixed path runs (load `/`, wait 2 s; scroll each section into view in
  the order home → portfolio → about → contact, waiting 2 s after each), then the number of
  elements left at a non-zero `translateY` is recorded per section in view and out of view, 3
  runs give the same numbers (or a range is recorded), and DEBT-010 in `docs/roadmap.md` is
  rewritten with this method, these numbers and the `once: false` cause (status per
  OQ-004-08).

### Optional (each group kept or dropped at G-Spec, OQ-004-09)
**O-1 Modal focus (DEBT-011)**
- **AC-004-18** (C + E) — Given `CredentialsModal` or `VideoModal` opened from its card button,
  when it opens, then focus is inside the dialog; Tab and Shift+Tab cycle only through the
  dialog's focusable elements; and on Esc, the close button or a backdrop click (also after
  pressing Tab first) the dialog closes and focus returns to the trigger.

**O-2 Screen-reader output (DEBT-016, DEBT-023)**
- **AC-004-19** (C) — Given the app rendered, when the language changes to ES and back, then
  `document.documentElement.lang` is `es` and then `en`; the pre-rendered HTML keeps
  `lang="en"` (AC-004-04).
- **AC-004-20** (C) — Given the skills grid and a project card stack, when their images are
  queried, then every chip icon has `alt=""` and each chip's accessible text is its label once.

**O-3 Light-theme contrast (DEBT-021, DEBT-027, E-3)**
- **AC-004-21** (E) — Given the built site in the light theme, when the computed colors are read
  for the accent card buttons at rest and for the hover state of `btn-secondary`, the contact
  chips, Copy email, Download CV and a skill chip, on each surface they appear on, then every
  contrast ratio is ≥ 4.5:1; the dark theme ratios are unchanged; and the chip hover color
  reaches its final value within 300 ms of hover start (E-3).

**O-4 Icon style (DEBT-029, QS-04)**
- **AC-004-22** (U) — Given `skills` and the tech icon map, when the JavaScript, Spring Boot,
  MySQL and Spring Data JPA icons are read, then each points to a monochrome light file and a
  `-dark` file (light `<svg>` without `fill`, dark with `fill="white"`, no hex color), Spring
  Data JPA uses the Hibernate glyph, and no icon file contains `<script`, an `on*=` attribute
  or an external `href`.

**O-5 Hardcoded strings (DEBT-025, DEBT-026, OQ-004-10)**
- **AC-004-23** (C) — Given the credentials dialog in EN and then ES, when it is queried, then the
  close button's name is K-01, the user row label is K-02, each copy button's name is K-03 in the
  active language; and when `navigator.clipboard.writeText` rejects, then K-05 is shown in a
  polite live region and no unhandled rejection occurs (DEBT-026).
- **AC-004-24** (U + C) — Given the dictionaries, when K-01 … K-09 (the rows OQ-004-10 keeps) are
  read, then each equals §7 in EN and ES; and given the navbar, the video dialog and the
  Suspense fallback rendered in ES, then they show the ES strings; and a search of
  `frontend/src/components` finds none of the replaced English literals.

**O-6 Test hygiene (C-02, C-03, QS-01, QS-03)**
- **AC-004-26** (U) — Given the test sources, when they are read, then `README_TECH_STACK`
  lines 78 and 80 are in README order; AC-003-08 checks all 36 labels; one `SwitchToSpanish`
  helper exists in `frontend/src/test/` and no test file defines its own; the redundant
  `toHaveTextContent` in `ContactSection.test.tsx` is gone; and the suite passes with the same
  number of tests or more.

### Cross-cutting
- **AC-004-25** (regression) — Given every code task, when `format:check`, `lint`, `typecheck`,
  `test` and `build` run with `--prefix frontend`, then all pass; the existing unit and
  component tests pass (only tests a kept optional group changes on purpose are edited); and
  CI's `frontend` job (with the content check) and, per OQ-004-07, the e2e job are green on the
  PR.

**Requirement → AC map**
| Requirement / decision | ACs |
|---|---|
| FR-012 / NFR-005 pre-rendered content | AC-004-02, AC-004-04, AC-004-05, AC-004-06, AC-004-08 |
| ADR-0003 route table, SSG, hydration | AC-004-01, AC-004-02, AC-004-03, AC-004-09, AC-004-11 |
| Unknown paths (OQ-004-01, OQ-004-02) | AC-004-07, AC-004-08, AC-004-10, AC-004-13 |
| BR-001 / ASM-010 language after hydration | AC-004-09, AC-004-11, AC-004-13 |
| BR-002 theme on first paint (OQ-004-04) | AC-004-11, AC-004-14 |
| NFR-001 / DEBT-028 | AC-004-04, AC-004-14, AC-004-15 |
| NFR-002 | AC-004-16 |
| NFR-003 axe (spec 003 E-2, H-4) | AC-004-12 |
| DEBT-010 rewording | AC-004-17 |
| O-1 … O-6 | AC-004-18 … AC-004-24, AC-004-26 |
| NFR-007, NFR-008 | AC-004-25 |

## 11. Assumptions and open questions
| ID | Type | Statement | Owner | Status |
|---|---|---|---|---|
| ASM-004-01 | ASM | Pre-rendered HTML is EN only; the client applies the stored ES preference after hydration (ASM-010, BR-001 exception) | human | Confirmed (Hernán, ASM-010, 2026-11-26) |
| ASM-004-02 | ASM | This spec has two routes: `/` and the not-found page. No router library and no client-side navigation between routes; spec 006 adds case-study routes to the table | agent | Proposed |
| ASM-004-03 | ASM | No new runtime dependency (ADR-0003 Option C). New dev dependencies only for the e2e suite (a Playwright test runner and `axe-core`), justified in the plan with `npm view` versions | agent | Proposed |
| ASM-004-04 | ASM | The Vercel project keeps its settings (root `frontend`, output `dist`, build `npm run build`); the build script name is unchanged, and Vercel serves `dist/404.html` with status 404 for unmatched paths without a rewrite. Any repository-level Vercel config (`frontend/vercel.json`) appears only if the plan needs it, and Hernán reviews it at G-Plan | agent | Proposed (verified on the preview, AC-004-08) |
| ASM-004-05 | ASM | Production baseline, 2026-12-05 (`curl`): `/` 200 with an empty `#root` (792 bytes); unknown paths 404 with Vercel's default body (79 bytes) | agent | Measured |
| ASM-004-06 | ASM | Closed dialogs, the Turnstile widget, hover preview clips and the contact form's runtime states are client-only and not part of the primary text | agent | Proposed |
| ASM-004-07 | ASM | e2e runs in Chromium only, at 360×640 and 1280×720 (NFR-012 partially); WebKit, Firefox and real Safari are out of scope | agent | Proposed |
| ASM-004-08 | ASM | No `api/` change, so no droplet deploy; Vercel auto-deploys the frontend | agent | Proposed |
| ASM-004-09 | ASM | No positioning copy changes; the not-found copy carries no BR-006 facts | agent | Proposed |
| ASM-004-10 | ASM | The home `<title>` and meta description stay as today until spec 005 (spec 003 ASM-003-04) | agent | Proposed |
| ASM-004-11 | ASM | The first client render uses EN and the default theme state to match the server HTML; stored values are applied after mount. The visible EN → ES swap for stored-ES visitors is accepted unless OQ-004-03 says otherwise | agent | Proposed |
| ASM-004-12 | ASM | AC ids of an optional group dropped at G-Spec are retired (marked "Dropped at G-Spec"), not renumbered, so later references stay stable | agent | Proposed |
| ASM-004-13 | ASM | Before hydration (or without JavaScript) elements other than the hero `h1` may sit at their hidden entry state; their text is still in the HTML, which is what FR-012 requires | agent | Proposed |
| ASM-004-14 | ASM | The not-found page has no navbar section links; reusing the navbar brand, language and theme controls and the footer is a plan choice | agent | Proposed |
| ASM-004-15 | ASM | The DEBT-010 cause is the `once: false` replay (spec 003 validation E-1): sections out of view reset to `hidden`; with a section in view, its elements finish their entry | agent | Proposed (AC-004-17 measures it) |
| OQ-004-01 | OQ | Unknown paths: (a) pre-rendered not-found page with HTTP 404, no catch-all rewrite; (b) rewrite every path to `index.html` (200, "soft 404" that search engines penalize); (c) keep Vercel's default 404 body (EN only, unbranded) | Hernán | Open — **recommended (a)**: correct status for crawlers, bilingual, branded |
| OQ-004-02 | OQ | Not-found copy NF-01 … NF-04 (§7) and layout (no navbar section links): approve as proposed or edit | Hernán | Open — **recommended: approve as proposed** |
| OQ-004-03 | OQ | Stored-ES visitors see EN until hydration, then ES (seconds on mobile): (a) accept (ASM-010); (b) hide the content until hydration for stored-ES visitors (an inline script), which costs them LCP; (c) pre-render ES routes (`/es/...`, a roadmap future idea) | Hernán | Open — **recommended (a)**; (c) stays a future idea |
| OQ-004-04 | OQ | Stored-light visitors would see a dark first paint until hydration: (a) a small inline script in `index.html` sets `theme-light` before the first paint; (b) accept the flash | Hernán | Open — **recommended (a)**: a few lines, no dependency, no flash (R-6) |
| OQ-004-05 | OQ | Hero `h1` entry (DEBT-028): (a) no entry animation on the `h1`, the other hero lines keep theirs; (b) a transform-only rise at full opacity; (c) the whole hero static on first load | Hernán | Open — **recommended (a)**: Chromium does not count a transparent element as painted; (b) still moves the LCP element; (c) removes more motion than needed |
| OQ-004-06 | OQ | NFR-001 method: Lighthouse 12.8.2 mobile, (a) 5 runs, median, local build + preview, pass = median LCP ≤ 2500 ms and CLS ≤ 0.1; Vercel preview runs recorded as information; (b) 3 runs as spec 002. If the median still fails after the change, the implementer escalates (no silent "no-regression" fallback) | Hernán | Open — **recommended (a)**: the runs are bimodal, 5 gives a steadier median |
| OQ-004-07 | OQ | Where the e2e suite runs: (a) a new CI job `e2e` (Chromium, Playwright browsers cached) on every PR, not a required check at first (Hernán can make it required in the branch protection later); (b) inside the required `frontend` job; (c) locally only, results in `validation.md` | Hernán | Open — **recommended (a)**: automated on every PR without blocking merges on a new, possibly flaky job |
| OQ-004-08 | OQ | DEBT-010 after rewording: (a) close it as by-design (replay), with the AC-004-17 numbers as evidence; (b) keep it open; (c) also change the entries to `once: true` under reduced motion | Hernán | Open — **recommended (a)**: content in view is complete; out-of-view sections are not seen |
| OQ-004-09 | OQ | Optional groups to keep: O-1 modal focus, O-2 screen-reader output, O-3 light contrast, O-4 icon style, O-5 hardcoded strings, O-6 test hygiene | Hernán | Open — **recommended: keep O-1, O-2, O-3, O-5, O-6; drop O-4** (O-1 … O-3 and O-5 close NFR-003 / Title III gaps that the new axe suite and Title III make visible; O-6 is cheap; O-4 is cosmetic asset work that can wait for a UI polish spec) |
| OQ-004-10 | OQ | (Only if O-5 is kept) also move the newly found hardcoded strings I-10 … I-13 (mobile "Menu" DEBT-015, theme toggle `aria-label`, video dialog "Close" and name, "Loading..." fallback) to the dictionaries? Otherwise they are logged as a new debt | Hernán | Open — **recommended: yes**, same pattern and files as O-5; DEBT-012 and DEBT-017 stay out |
| OQ-004-11 | OQ | (Only if O-5 is kept) the credentials row gutter shows `label.slice(0, 4)`, so ES "Usuario" would read "USUA" (today "USER", and "Contraseña" reads "CONT"): (a) keep the 4-character gutter; (b) show the full label with a wider gutter, checked at 360 px without overflow | Hernán | Open — **recommended (b)**: readable in both languages; (a) as fallback if 360 px overflows |

## 12. Change log
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-05 | Initial draft (Status: Draft) from roadmap row 004, FR-012, NFR-001 / NFR-003 / NFR-005, BR-001 / BR-002 / BR-006, ADR-0003 (Option C), the Technical debt table (DEBT-010, DEBT-011, DEBT-015, DEBT-016, DEBT-021, DEBT-023, DEBT-025 … DEBT-029), spec 003 validation deferred items (C-02, C-03, QS-01, QS-03, QS-04, E-2, E-3), the frontend code on `27dfc51` and a production `curl` baseline. Core US-01 … US-07, Optional O-1 … O-6; inventory I-01 … I-15 (new findings I-11 … I-13); risks R-1 … R-7; OQ-004-01 … OQ-004-11 open | — |
