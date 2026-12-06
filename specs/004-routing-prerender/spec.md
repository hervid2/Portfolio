# Spec 004 — Routing and static pre-rendering
Status: Implemented (G-Merge 2026-12-06, PR #15, f28de9a) · Version: 0.3 ·
Branch: feat/004-routing-prerender · FR: FR-012,
FR-023 (new, plan docs task) · BR: BR-001, BR-002, BR-006 · NFR: NFR-001, NFR-002, NFR-003,
NFR-004, NFR-005, NFR-006, NFR-007, NFR-008, NFR-012 · ADR: ADR-0003 (Option C) · Backlog: PO-2 ·
Screens: UI-01 … UI-04, UI-07, UI-08, UI-09 (not-found page, new) · Depends on: 000

## 1. Objective
Crawlers, AI tools and link unfurlers that fetch the portfolio today get `<div id="root"></div>`
and no text (production `/`, 792 bytes, measured 2026-12-05), so the work a recruiter should find
is invisible to them (FR-012, PO-2). On mobile, recruiters also wait for the whole client bundle
before the hero name appears: median LCP 6.8 s against the 2.5 s budget (NFR-001, DEBT-028).
This spec builds the custom Vite SSG pipeline chosen in ADR-0003 (Option C): a typed route
table, one pre-rendered HTML file per route with its content, hydration on the client, a
not-found page served with HTTP 404 for unknown paths (FR-023), a CI content check, and a
Playwright + axe e2e suite with `axe-core` served locally. It also pays the debts that depend on
pre-rendering (DEBT-028, DEBT-021 at rest, DEBT-010 wording) and the optional a11y, i18n and
test-hygiene groups Hernán kept on 2026-12-05 (O-1, O-2, O-3, O-5, O-6; O-4 dropped).

## 2. Scope
The scope is split into **Core** user stories (US-01 … US-07), which deliver PO-2 and DEBT-028
and must ship together, and **Optional** groups. Hernán decided the optional groups on
2026-12-05 (OQ-004-09): **kept** O-1, O-2, O-3, O-5, O-6; **dropped** O-4. The dropped group's
AC id (AC-004-22) is retired, not reused (ASM-004-12), and its debt (DEBT-029) stays Open in
`docs/roadmap.md`.

**Includes — Core**
- **US-01 Typed route table (ADR-0003):** one typed list of the public routes in
  `frontend/src/` (the plan names the file and type, e.g. `AppRoute`). In this spec it holds two
  entries: the home page `/` and the not-found page (ASM-004-02). Spec 006 adds case-study
  routes (`/case-studies/<slug>`, UI-05) as new entries, with no change to the pipeline.
- **US-02 SSG build:** `npm run build --prefix frontend` produces, besides the client bundle,
  one pre-rendered HTML file per route in `frontend/dist/` (home → `index.html`; not-found page →
  `404.html`), rendered at build time with `react-dom/server` from a Vite SSR build
  (`vite build --ssr`). No new runtime dependency (ADR-0003; ASM-004-03). The home HTML contains
  every section (hero, portfolio, about, contact), including the sections that are lazy chunks
  today (§6 "Primary text"). The client build and the SSR build run in the same
  `npm run build` with the same mode and environment (ASM-004-17).
- **US-03 Hydration:** the client hydrates the pre-rendered markup (`hydrateRoot`) instead of
  rendering into an empty root. The first client render matches the server HTML (EN, dark theme,
  build year in the footer), then the stored language (BR-001) and theme (BR-002) and the
  current year are applied after mount (ASM-010, ASM-004-11). Requirements:
  - **No hydration error:** no `pageerror` and no console error (other than the known
    Turnstile 110200 on localhost); in production builds React reports a mismatch as minified
    errors #418, #423 or #425, which the e2e suite catches (AC-004-11).
  - **Pre-rendered markup is kept (R-8):** applying the stored language after mount must not
    make React discard the pre-rendered sections. The update runs inside `startTransition`, or
    after the lazy section chunks have loaded (the plan picks one); the "Loading..." fallback
    is never visible and the pre-rendered `h1` and `#portfolio` nodes are the same DOM nodes
    after hydration (AC-004-11).
  - **Theme hook on mount (BR-002):** the first render of the theme hook is `dark`; after mount
    its state takes the stored value. Nothing writes the theme to `localStorage` or removes
    `theme-light` from `<html>` except an explicit toggle by the visitor (AC-004-27).
  - **Storage failures:** every read or write of `localStorage` (inline head script, language
    context, theme hook) is wrapped in `try/catch`; on failure the site falls back to EN / dark
    with no error (BR-001, BR-002; AC-004-28).
  - **Footer year:** the server and the first client render show the build year; after mount
    the footer shows the current year if it differs, with no hydration mismatch (OQ-004-13 (b);
    AC-004-29).
  - **Browser APIs on the server:** a reference to `window`, `document` or `localStorage`
    during the server render fails the build (E1). `navigator`, `matchMedia` and Turnstile are
    kept inside effects or event handlers (Node 22 defines a global `navigator`, so this is
    covered by review, not by a throw).
- **US-04 Unknown paths and Vercel (FR-023):** an unknown path returns the pre-rendered
  not-found page with HTTP status 404 (OQ-004-01 (a)); no catch-all rewrite to `index.html`
  (which would answer 200 with the home page, a "soft 404"). The not-found HTML carries
  `<meta name="robots" content="noindex">`, because Vercel also serves `/404.html` itself with
  200 (OQ-004-15 (a)). Copy in §7 (OQ-004-02). Any Vercel behavior lives in the repository
  (e.g. `frontend/vercel.json`, only if the plan needs it); the Vercel project settings are not
  touched (Constitution Title VI (1), ASM-004-04). For local parity, `npm run preview` serves
  `dist/404.html` with status 404 for unmatched HTML requests through a preview-only
  middleware in `vite.config.ts` (`configurePreviewServer`, no dependency; §8.3 R-5).
- **US-05 Content check (NFR-005):** a check run after `npm run build` in CI's `frontend` job
  reads each route's pre-rendered HTML in `dist/` and fails the job when any primary text string
  of that route (§6) is missing. The expected strings come from the same typed data and EN
  dictionary the site renders (no second hand-copied list). It matches against the text nodes
  inside `#root` only (attributes and `<head>` excluded), after entity decoding and whitespace
  collapsing. It runs as a Vitest suite with its own config (as `check:cv-links` does with
  `vitest.links.config.ts`), so TypeScript, the `@/` alias and the reporter work with no new
  dependency and no `console` call. Script name: `check:prerender`.
- **US-06 e2e suite with local axe (NFR-003, NFR-007; spec 003 E-2, H-4):** a Playwright test
  suite in `frontend/` that runs against `npm run build` + `npm run preview`, with `axe-core`
  as a pinned dev dependency injected from `node_modules` — never from a CDN. It checks each
  route in both themes at 360 px and 1280 px (0 serious / critical violations), hydration
  without errors, the stored-ES and stored-light first loads, and the not-found page. Script
  name: `e2e` (`npm run e2e --prefix frontend`; `test:e2e` already means an API diagnostic in
  `api/`). It runs in a new, non-required CI job `e2e` on every PR, Chromium only, with the
  Playwright browsers cached (OQ-004-07 (a), OQ-004-19 (b)); Playwright output
  (`test-results/`, `playwright-report/`) is gitignored. AGENTS.md "e2e" row gets the real
  command.
  - **DEBT-021 at rest (moved to Core, OQ-004-16 (a)):** the accent card buttons reach
    ≥ 4.5:1 at rest in the light theme on every surface they sit on, using existing tokens only
    (e.g. `accent-cyan-strong`); dark theme unchanged (AC-004-31). Without it, AC-004-12 cannot
    pass in the light theme.
  - **axe baseline before G-Plan:** the planner records an axe baseline of `/` (both themes,
    360 px and 1280 px) from a scratch install outside the repository (no repo dependency, no
    CDN). Any serious or critical finding other than DEBT-021 is listed in the plan and, at
    G-Plan, either fixed in Core or excluded by rule id and node with a new debt.
- **US-07 First paint and motion debts:**
  - **DEBT-028 (NFR-001):** the hero `h1` is visible in the pre-rendered HTML: no entry
    animation on the `h1`, the other hero lines keep theirs (OQ-004-05 (a)). Conditional rule
    (OQ-004-17 (a)): if the pre-G-Plan measurement at 412 px shows that a fading hero text line
    (role, stack or statement) has a larger text box than the `h1`, all four hero text lines
    become static and only the CTAs and profile links keep their entry. Mobile LCP is judged
    against NFR-001 again (OQ-004-06 (a)): Lighthouse 12.8.2 mobile, 5 runs, median, local
    build + preview, LCP ≤ 2500 ms and CLS ≤ 0.1, and the LCP element is the hero `h1` in every
    run. If it fails after the change, the implementer escalates (no "no-regression" fallback).
  - **Theme on first paint (OQ-004-04 (a)):** a small inline script in `index.html` applies
    `theme-light` before the first paint for a visitor with a stored light theme, so there is
    no dark flash; storage access in `try/catch` (US-03).
  - **DEBT-010 closed as by design (OQ-004-08 (a)):** the roadmap entry is rewritten with the
    real cause (the `once: false` replay in `REPLAY_VIEWPORT` resets sections that leave the
    viewport), the deterministic method and the numbers of AC-004-17, and closed. A new debt is
    logged (OQ-004-18 (a)): "entries replay their opacity fade every time a section re-enters the
    viewport under reduced motion (NFR-004)"; not fixed here.
- **Head tags (OQ-004-12 (a)):** one source for the home `<title>` and meta description, in
  code (the Helmet values in `App.tsx`, meta description "…focused on modern web solutions.");
  the static `<title>` and meta description are removed from `index.html`; the pre-render step
  writes each route's Helmet head output into its file. Each pre-rendered file has exactly one
  `<title>` and one meta description, and after hydration there is still one of each
  (AC-004-30, AC-004-11). Spec 005 then only changes data.

**Includes — Optional (kept by Hernán, 2026-12-05)**
- **O-1 Modal focus (DEBT-011; NFR-003 "modals trap focus, close with Esc, return focus"):**
  `CredentialsModal` (UI-07) and `VideoModal` (UI-08) move focus into the dialog on open, trap
  Tab / Shift+Tab inside it, and return focus to the trigger on close (Esc, close button or
  backdrop), also after Tab then Esc. In `VideoModal`, Esc closes the dialog when focus is
  outside the embedded YouTube player; keys pressed inside the cross-origin player are not
  observable by the page (F-T16-1, A9). The shared modal shell (DEBT-014) is not extracted here;
  the plan may share one focus hook between both modals.
- **O-2 Screen-reader output (DEBT-016, DEBT-023):** `document.documentElement.lang` follows the
  active language (WCAG 3.1.1); the pre-rendered HTML keeps `lang="en"` (ASM-010). Stack and
  skill chip icons, and the GitHub and LinkedIn icons in the hero profile links, become
  decorative (`alt=""`), so each is read once ("Next.js", not "Next.js icon Next.js").
- **O-3 Light-theme hover contrast (DEBT-027, spec 003 E-3):** the hover state of
  `btn-secondary`, the contact chips, the Copy email button, the Download CV link and the skill
  chips reach ≥ 4.5:1 in the light theme on every surface they sit on (`surface-base`,
  `surface-card`, `surface-muted`), using existing tokens only — no new palette (Constitution
  Title III). The chip hover color settles within its 200 ms transition (E-3). Dark theme
  unchanged. (The DEBT-021 rest-state fix moved to Core US-06.)
- **O-4 Icon style (DEBT-029, spec 003 QS-04):** **Dropped at G-Spec (Hernán, 2026-12-05).**
  DEBT-029 stays Open; AC-004-22 is retired.
- **O-5 Hardcoded strings to dictionaries (DEBT-025, DEBT-026, DEBT-015 and the findings
  I-10 … I-13, I-17 … I-19; Constitution Title III; OQ-004-10 widened):** the credentials
  dialog's "Close", "User" and "Copy {label}"; a failed copy in the credentials dialog shows
  bilingual feedback instead of an unhandled rejection (DEBT-026, reusing `useCopyToClipboard`
  from spec 002); the credentials row gutter shows the full label with a wider gutter, without
  overflow at 360 px (OQ-004-11 (b)); the mobile "Menu" label (DEBT-015); the theme toggle
  `aria-label` and `title`; the video dialog's "Close" and accessible name; the "Loading..."
  Suspense fallback; the hero profile links' `aria-label`s; and the contact form submit button
  drops its `aria-label="Send contact message"`, so its accessible name is its visible,
  translated label (WCAG 2.5.3 Label in Name). Copy in §7. DEBT-012 and DEBT-017 stay out.
- **O-6 Test hygiene (spec 003 C-02, C-03, QS-01, QS-03):** `README_TECH_STACK` lines 78 and 80
  in README order (C-02); AC-003-08 checks all 36 skill labels unchanged, not only `skills[0]`
  (C-03); one shared `SwitchToSpanish` test helper in `frontend/src/test/` instead of 5 copies
  (QS-01); the redundant `toHaveTextContent` in `ContactSection.test.tsx` removed (QS-03).
  Tests only; no product behavior changes.

**Docs (plan tasks, not edited during Specify):**
- `docs/roadmap.md`: row 004 status; DEBT-028 and DEBT-021 closed with evidence; DEBT-010
  reworded and closed as by design (US-07); each kept optional debt (DEBT-011, DEBT-015,
  DEBT-016, DEBT-023, DEBT-025, DEBT-026, DEBT-027) closed with its evidence; new debts: the
  reduced-motion fade replay (OQ-004-18) and any axe finding excluded at G-Plan (US-06).
- `docs/requirements/functional.md`: new **FR-023 "Not-found page"** — an unknown path answers
  HTTP 404 with a bilingual, branded page and a link home (OQ-004-14 (a)).
- `docs/ux/ui-brief.md`: new screen **UI-09 Not-found page** (§7).
- `docs/traceability.md`: FR-012 row → AC-004-02, 04, 05, 06, 08, 30 and their tests; new
  FR-023 row → AC-004-07, AC-004-10, AC-004-13.
- `docs/architecture/overview.md`: the pipeline (build steps, route table, hydration) replaces
  "e2e … spec 004"; the testing strategy names the e2e command.
- `docs/glossary.md`: new terms Route / route table, Pre-rendered HTML, Not-found page, Content
  check, with forbidden synonyms (§6 "Proposed glossary terms"; plan task, precedent spec 002
  T-15).
- `AGENTS.md`: the "e2e" row of "Project commands" gets the real command and the
  `check:prerender` row is added; the CI guard AC-000-12 that greps
  `defined in spec 004 (Playwright)` lives in the **`api`** job of `.github/workflows/ci.yml`
  ("Guard: harness docs") and is updated in the same task (§8.2).
- `.harness/agents/reviewer.md:39-41` ("until spec 004 adds `axe-core`…") and
  `.harness/skills/testing-conventions/SKILL.md:12` ("e2e … defined in spec 004"): updated, then
  the `.claude/` adapters regenerated with `node .harness/sync-claude-code.mjs`.
- `.gitignore`: Playwright output (`test-results/`, `playwright-report/`), so the `frontend`
  job's DEBT-005 clean-tree guard stays green.
- `MEMORY.md`: "Mobile LCP … no-regression until spec 004" and "axe injection from a CDN is
  blocked … until spec 004" replaced by the outcome.

**Does not include**
- Pre-rendering ES routes (`/es/...`) and `hreflang`: future idea (roadmap; ASM-010). The
  pre-rendered HTML is EN only.
- New per-route meta content: Open Graph and Twitter tags, OG image, new title or description
  text: spec 005 (FR-020). This spec only builds the head mechanism (one title and one
  description per file) and sets the not-found `<title>` (NF-01) and `noindex`; the home title
  keeps today's text ("Full-stack"), as spec 003 ASM-003-04 recorded.
- Case-study pages and their routes (FR-013, UI-05): spec 006.
- A client-side router library or client-side navigation between routes: with one content
  route there is nothing to navigate to; the not-found page links home with a normal link
  (ASM-004-02). The navbar keeps scrolling to section ids on the home page.
- Upgrading React, Vite or Node (DEBT-007, DEBT-022): not needed by ADR-0003 Option C.
- Changes to the Vercel project settings or DNS (Hernán's; Constitution Title VI (1)).
- WebKit, Firefox and real Safari e2e runs: Chromium only (ASM-004-07, OQ-004-19 (b)).
- The contact API (`api/`): unchanged; no droplet deploy (ASM-004-08).
- O-4 icon style (DEBT-029), DEBT-012 (raw "Failed to fetch" on the contact form), DEBT-014
  (shared `ModalShell`), DEBT-017 (Turnstile widget language), DEBT-024 (navbar brand wraps at
  360 px).
- Fixing the reduced-motion fade replay (new debt, OQ-004-18).
- Any copy change to the hero, portfolio, about or contact sections; BR-006 positioning is not
  touched (ASM-004-09).

## 3. Actors and permissions
| Actor | Role in this spec | Permissions |
|---|---|---|
| Crawler / AI tool / link unfurler | Fetches a route's pre-rendered HTML without running JavaScript and reads its primary text (FR-012) | Public, read-only |
| Recruiter / hiring manager (visitor) | Loads the home page (mobile and desktop); may have a stored ES language or light theme; may follow a broken link to an unknown path | Public, read-only |
| Keyboard and screen-reader visitor | Uses the dialogs and reads the page with assistive tech (O-1, O-2, O-5) | Public, read-only |
| Hernán (owner) | Answered OQ-004-01 … OQ-004-19 (2026-12-05); approves the EN / ES copy of §7 at G-Spec; pushes the branch and verifies the Vercel preview (Constitution Title V (b)) | Full |
| CI (GitHub Actions) | Runs the content check in the `frontend` job and the e2e suite in the non-required `e2e` job on every PR | Read-only token (spec 000) |

No new roles or API permissions (`docs/requirements/roles-permissions.md` unchanged).

## 4. Flows
### 4.1 Main flow
**A. Build (CI and Vercel)**
1. `npm run build --prefix frontend` type-checks, builds the client bundle, builds the server
   entry (`vite build --ssr`, same mode and environment) and runs the pre-render step.
2. The pre-render step reads the route table and, for each route, renders the route's React
   tree to HTML (EN, dark theme, build year), waiting for every lazy section so that the whole
   home page is in the markup (§8.3 R-1).
3. It writes the markup into the built `index.html` template (inside `#root`, keeping the
   hashed asset tags) together with the route's head output (one `<title>`, one meta
   description; for the not-found page also `noindex`), as `dist/index.html` for `/` and
   `dist/404.html` for the not-found page.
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
   `<html>`, so the first paint is light (OQ-004-04); hydration keeps it (US-03).
3. The client bundle loads and hydrates the markup without mismatch; the entry animations of
   the other elements run as today.
4. After hydration, a stored ES preference switches the UI to ES without a reload and without
   dropping the pre-rendered sections (BR-001, ASM-010, R-8; visible EN → ES swap accepted,
   OQ-004-03 (a)). With O-2, `<html lang>` becomes `es`.

**D. Visitor or crawler requests an unknown path (e.g. `/does-not-exist`)**
1. Vercel answers HTTP 404 with `dist/404.html` (OQ-004-01 (a)); `npm run preview` does the
   same through the preview middleware (US-04).
2. The not-found page shows the heading, a sentence and a "Back to home" link to `/` (§7), in
   EN on first paint and in the stored language after hydration.

### 4.2 Alternative flows
- **A1. JavaScript disabled or failing:** the home page shows all its text (static, the hero
  `h1` visible; other elements may stay at their hidden entry state, ASM-004-13). Interactive
  parts (language and theme toggles, filter, copy, dialogs, contact form) do not work. The
  not-found page is fully readable.
- **A2. Language switch after hydration (BR-001):** unchanged behavior; no reload.
- **A3. Theme switch after hydration (BR-002):** unchanged behavior; the toggle is the only
  writer of the stored theme.
- **A4. Reduced motion (NFR-004):** the `h1` has no entry; other entries behave as today under
  `MotionConfig reducedMotion="user"`. DEBT-010 is measured with the deterministic method of
  AC-004-17.
- **A5. Narrow viewport (360 px):** the home page and the not-found page have no horizontal
  scroll.
- **A6. Deep link to `/index.html`:** served as today (200, same page).
- **A7. `/404.html` requested directly:** Vercel serves the file with 200; it carries
  `noindex`, so search engines do not index it (OQ-004-15 (a)).
- **A8. Storage blocked:** reading `localStorage` throws; the site renders EN / dark with no
  error and the toggles still work for the session (US-03).
- **A9. Focus inside the video player (O-1, F-T16-1):** Tab from the `VideoModal` close button
  moves focus into the cross-origin YouTube iframe. While focus is inside it, key presses go to
  the player (which keeps its own keyboard controls) and the page receives no `keydown`, so Esc
  does not close the dialog there. Focus never leaves the dialog: Tab past the player's last
  control, or Shift+Tab, returns focus to a dialog element, where Esc closes the dialog and
  focus returns to the trigger. Making the iframe non-focusable was rejected: keyboard users
  would lose the player controls (Hernán, 2026-12-05).

### 4.3 Error flows
- **E1. A component references `window`, `document` or `localStorage` during the server
  render:** the pre-render step throws and `npm run build` exits non-zero with an error that
  names the route; CI and Vercel fail the build instead of shipping an empty or broken page
  (AC-004-03). `navigator`, `matchMedia` and Turnstile do not throw under Node 22 and are kept
  inside effects or handlers (review).
- **E2. A lazy section is not resolved when the HTML is written** (it would emit the Suspense
  fallback "Loading..." instead of the section): the content check fails (AC-004-06).
- **E3. A route's primary text changes** (dictionary or data edit): the content check derives
  the strings from the same sources, so it keeps passing for intended edits and fails only when
  text is missing from the HTML.
- **E4. Hydration mismatch** (server and first client render differ, e.g. a component reads
  `localStorage` or the current date in its first render): React production reports minified
  error #418, #423 or #425 and client-renders; the e2e suite fails on any `pageerror` and any
  console error other than the known Turnstile 110200 on localhost, and asserts node identity
  (AC-004-11).
- **E5. Vercel preview differs from `vite preview`** (e.g. unknown paths not answered with 404,
  or different `VITE_*` values breaking hydration): caught by the Vercel preview check before
  G-Merge (AC-004-08, Constitution Title V (b)).
- **E6. Loading / empty states:** N/A — content is static and bundled; the contact form's own
  states are unchanged.

## 5. Applicable business rules
- **BR-001 — Initial language and persistence.** First visit: EN; a stored preference wins.
  Exception already in the rule: the pre-rendered HTML is EN (ASM-010) and the client applies
  the stored preference after hydration. Example: stored `es` → first paint EN, ES after
  hydration, no reload, no "Loading..." flash; no stored value or unreadable storage → EN, no
  swap.
- **BR-002 — Theme persistence.** The stored theme wins and is applied before the first paint
  (OQ-004-04 (a)); hydration never overwrites it. Example: stored `light` → first paint light,
  no dark flash, `localStorage` still `"light"` after load; no stored value or unreadable
  storage → dark.
- **BR-006 — Source of truth for positioning.** This spec changes no positioning copy (role,
  stack, location, market, project kind). The pre-rendered HTML shows the same text the client
  renders today, so what crawlers read matches the profile README to the same degree the site
  does (spec 003, README commit `20ff39c`). The not-found copy carries no positioning facts.

## 6. Data
**Affected entities:** none persisted. New typed static structure: the route table.

**Route table (proposal; the plan fixes names and fields)**
| Route id | Path | Output file | Component | Head | Primary text (content check) |
|---|---|---|---|---|---|
| `home` | `/` | `dist/index.html` | the current `App` page | today's `<title>` and the `App.tsx` meta description, one of each (OQ-004-12) | see "Primary text — home" |
| `notFound` | (any unknown path) | `dist/404.html` | new not-found page | NF-01 EN `<title>`, one meta description, `noindex` | NF-02, NF-03, NF-04 (EN) |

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
- Comparison rule: only the text nodes inside `#root` are searched (attributes and `<head>`
  excluded, so the `<title>` or an `alt` cannot satisfy a string), after decoding HTML entities
  and collapsing whitespace, so "’", "&" and line wrapping do not cause false failures (§8.3
  R-4).
- Not primary text (not checked): button labels, filter labels, form labels and placeholders,
  dialog contents (closed dialogs are not rendered, ASM-004-06), footer.

**Dictionary changes** (`frontend/src/types/i18n.ts`, `i18n/en.ts`, `i18n/es.ts`; parity by
`AppDictionary` and `dictionaries.test.ts`, NFR-006):
- Core: a `notFound` group with NF-01 … NF-04 (§7). The plan confirms key names.
- O-5: keys for K-01 … K-11 of §7.

**Current-state inventory (file:line on `514e30d`; `27dfc51` → `514e30d` changed docs only)**
| # | File:line | Item | Today | Change | Reason |
|---|---|---|---|---|---|
| I-01 | `frontend/index.html:15` | root element | `<div id="root"></div>` (empty in the served HTML) | Filled by the pre-render step per route | FR-012, US-02 |
| I-02 | `frontend/src/main.tsx:8` | client entry | `ReactDOM.createRoot(...).render(...)` | `hydrateRoot` on pre-rendered markup (plan decides the entry split) | US-03 |
| I-03 | `frontend/src/App.tsx:8-20, 43-51` | lazy sections | `PortfolioSection`, `AboutSection`, `ContactSection` are `lazy()` inside one `Suspense` with fallback "Loading..." | The server render waits for them (§8.3 R-1); the client keeps them as lazy chunks (NFR-002); the stored language is applied without discarding them (R-8) | US-02, US-03, E2 |
| I-04 | `frontend/src/context/LanguageContext.tsx:20-28` | initial language | `useState` initializer reads `window.localStorage` | First render EN on server and client; stored value applied after mount inside `startTransition` or after the chunks load; storage in `try/catch` | US-03, BR-001, ASM-010 |
| I-05 | `frontend/src/hooks/useThemeMode.ts:11-19` | initial theme | `useState` initializer reads `window.localStorage` | First render `dark`; after mount the state takes the stored value; storage in `try/catch` | US-03, US-07, BR-002 |
| I-06 | `frontend/src/hooks/useMediaQuery.ts:14` | initial match | `useState` initializer calls `window.matchMedia` | Server-safe `false` start, real value after mount (only consumer `useHoverPreviewVideo`; no visible effect) | US-03, E1 |
| I-07 | `frontend/src/components/sections/HeroIntro.tsx:19-24` | hero `h1` | `motion.h1` with `fadeUpVariants` (starts `opacity: 0`, `y: 24`) | Visible on first paint (OQ-004-05 (a); OQ-004-17 (a) if measured) | DEBT-028, NFR-001 |
| I-08 | `frontend/package.json` `build` | build script | `tsc -b && vite build` | Adds the SSR build and the pre-render step (same command name, so the Vercel build command is unchanged, ASM-004-04) | US-02 |
| I-09 | `.github/workflows/ci.yml` (`frontend` and `api` jobs) | CI | No content check, no e2e; AC-000-12 guard in the `api` job | Content check after Build in `frontend` (US-05); new non-required `e2e` job; AC-000-12 guard updated in the `api` job | US-05, US-06 |
| I-10 | `frontend/src/components/layout/NavbarControls.tsx:39` | mobile menu label | "Menu" hardcoded (DEBT-015) | O-5: K-06 | Title III |
| I-11 | `frontend/src/components/layout/NavbarControls.tsx:54` | theme toggle `aria-label` | "Switch to light mode" / "Switch to dark mode" hardcoded EN | O-5: K-07; it depends on the theme, so it must not cause a hydration mismatch (US-03) | Title III, US-03 |
| I-12 | `frontend/src/components/ui/VideoModal.tsx:58, 128` | close label, dialog name | `aria-label="Close"`, `` `${projectTitle} demo video` `` hardcoded EN | O-5: K-01, K-08 | Title III |
| I-13 | `frontend/src/App.tsx:45` | Suspense fallback | "Loading..." hardcoded EN | O-5: K-09 | Title III |
| I-14 | `frontend/src/components/ui/CredentialsModal.tsx:66, 110, 169` | close label, "User" label, copy | `aria-label="Close"`, `label="User"`, `await navigator.clipboard.writeText` with no error handling | O-5: K-01, K-02, K-04; failure feedback K-05 | DEBT-025, DEBT-026 |
| I-15 | `frontend/src/components/ui/CredentialRow.tsx:80, 86` | gutter label, copy `aria-label` | `label.slice(0, 4)` (ES today: "USER", "CONT"); `` `Copy ${label}` `` | O-5: K-03; full label, wider gutter, no overflow at 360 px (OQ-004-11 (b)) | DEBT-025 |
| I-16 | `frontend/src/components/layout/Footer.tsx:14` | footer year | `new Date().getFullYear()` at render (on both routes) | Build year on server and first client render, current year after mount (OQ-004-13 (b)) | US-03, E4 |
| I-17 | `frontend/src/components/layout/NavbarControls.tsx:55` | theme toggle `title` | "Light mode" / "Dark mode" hardcoded EN, theme-dependent | O-5: K-07 | Title III, US-03 |
| I-18 | `frontend/src/components/sections/HeroProfileLinks.tsx:32, 38, 48, 53` | profile links | `aria-label` "Visit GitHub profile" / "Visit LinkedIn profile"; `alt` "GitHub icon" / "LinkedIn icon" | O-5: K-10, K-11; icons `alt=""` (O-2) | Title III, DEBT-023 rule |
| I-19 | `frontend/src/components/sections/ContactForm.tsx:56` | submit button name | `aria-label="Send contact message"` overrides the visible, translated label | O-5: `aria-label` removed; name = visible dictionary label | WCAG 2.5.3, Title III |
| I-20 | `frontend/index.html:6-9, 12`; `frontend/src/App.tsx:22-24, 34-37` | home title and description | Two meta descriptions ("…scalable and elegant…" static, "…modern…" via Helmet) and two title sources | One source in code (`App.tsx`); static tags removed from `index.html`; one of each per file (OQ-004-12 (a)) | US-02, AC-004-30 |
| I-21 | `frontend/src/hooks/useThemeMode.ts:35-46` | theme effect | Runs on mount with the state: removes `theme-light` and writes `"dark"` when the state is dark | Only an explicit toggle writes storage or changes the class after the first paint (US-03) | BR-002, AC-004-27 |
| I-22 | `frontend/src/components/layout/Navbar.tsx:48-55` | navbar brand | `button` calling `scrollToSection("home")` | If the navbar is reused on the not-found page, the brand there is a normal link to `/` (ASM-004-14) | FR-023 |

**Proposed glossary terms** (added to `docs/glossary.md` by a plan task; identifiers fixed by the
plan):
- *Route* (`AppRoute`, proposal) — one public URL path of the site with its page component,
  output file and primary text; the *route table* is the typed list of all routes.
- *Pre-rendered HTML* — the HTML file written at build time for one route, containing the
  route's primary text before any JavaScript runs (FR-012). Forbidden synonyms: "SSR page",
  "static page".
- *Not-found page* — the page served with HTTP 404 for any path not in the route table
  (FR-023, UI-09); its file is `404.html`. Forbidden synonyms: "404 page", "error page".
- *Content check* — the CI check that asserts each route's primary text is in its pre-rendered
  HTML (NFR-005).

**Migrations:** N/A — no database or API change.

## 7. Interface
**Screens:** UI-01 … UI-04 (home; look unchanged), UI-09 (not-found page, new), UI-07
(credentials dialog; O-1, O-5) and UI-08 (video dialog; O-1, O-5). Tokens and semantic classes
only; both themes; mobile-first; no new palette.

**Home (UI-01 … UI-04):** visually identical to today after hydration, except the hero `h1`,
which no longer fades and rises in (OQ-004-05 (a)); the role, stack line, statement, CTAs and
links keep their entry — unless the pre-G-Plan measurement triggers OQ-004-17 (a), in which case
all four hero text lines are static and only the CTAs and links keep their entry. Before
hydration, elements other than the static hero text may be at their hidden entry state
(ASM-004-13).

**Not-found page (UI-09; copy approved 2026-12-05, OQ-004-02):** one centered column inside the
page background, at the same width rules as the hero: heading NF-02 (`h1`, `section-title`
style), sentence NF-03 (`text-secondary`), and link NF-04 to `/` styled as `btn-primary`. No
navbar section links (they scroll to home-page section ids that do not exist on this page) — the
plan may reuse the navbar brand (as a link to `/`), language and theme controls and the footer
(ASM-004-14). No entry animation. No horizontal scroll at 360 px. Head: NF-01 `<title>`,
`<meta name="robots" content="noindex">`.

| Key | EN | ES |
|---|---|---|
| NF-01 `<title>` | Page not found \| Hernán David Cardona | Página no encontrada \| Hernán David Cardona |
| NF-02 heading | Page not found | Página no encontrada |
| NF-03 sentence | The page you’re looking for doesn’t exist or has moved. | La página que buscas no existe o se ha movido. |
| NF-04 link | Back to home | Volver al inicio |

(`\|` is a literal "|" escaped for the table. The pre-rendered `<title>` is the EN NF-01; after
hydration the client sets the ES one when ES is active.)

**Optional copy (O-5; all rows kept, OQ-004-10 widened)**
| Key | Where | EN | ES | Today |
|---|---|---|---|---|
| K-01 | Dialog close button `aria-label` (credentials and video) | Close | Cerrar | "Close" (EN only) |
| K-02 | Credentials row label, user | User | Usuario | "User" (EN only) |
| K-03 | Credentials row copy button `aria-label` | Copy {label} | Copiar {label} | `Copy ${label}` (EN only) |
| K-04 | Credentials row copied state (announced) | Copied! | ¡Copiado! | icon only (reuses `contactActions.emailCopied` if the plan finds it fits) |
| K-05 | Credentials copy failure (inline, polite live region) | Couldn't copy. Select the text to copy it. | No se pudo copiar. Selecciona el texto para copiarlo. | none (unhandled rejection) |
| K-06 | Mobile menu toggle (DEBT-015) | Menu | Menú | "Menu" (EN only) |
| K-07 | Theme toggle `aria-label` · `title` | Switch to light mode · Switch to dark mode; title Light mode · Dark mode | Cambiar a modo claro · Cambiar a modo oscuro; title Modo claro · Modo oscuro | EN only |
| K-08 | Video dialog accessible name | {projectTitle} demo video | Video demo de {projectTitle} | EN only |
| K-09 | Suspense fallback | Loading... | Cargando... | "Loading..." (EN only) |
| K-10 | GitHub profile link `aria-label` | Visit GitHub profile | Visitar perfil de GitHub | EN only |
| K-11 | LinkedIn profile link `aria-label` | Visit LinkedIn profile | Visitar perfil de LinkedIn | EN only |

The contact form submit button gets no new key: its `aria-label` is removed so its name is the
existing, translated visible label.

**States:** loading / empty: N/A (static). Error: only K-05 (O-5). Success: K-04 (O-5).

**Colors:** tokens only. Today, light theme: accent card buttons at rest 3.38:1 (DEBT-021, Core
US-06, AC-004-31); hover of `btn-secondary`, contact chips, Copy email, Download CV 3.35:1 on
`surface-base` and 3.58:1 on `surface-card` (DEBT-027, O-3); skill chip hover 3.14:1 on
`surface-muted` (spec 003, O-3). Target ≥ 4.5:1 for each, measured in the browser (AC-004-21,
AC-004-31). Dark theme unchanged.

## 8. Integrations and contracts
### 8.1 External systems
- **Vercel (hosting):** serves `dist/` as static files. Production baseline (2026-12-05,
  `curl`): `/` → 200, 792 bytes, empty `#root`; `/does-not-exist`, `/case-studies/flyworkflow`
  and `/404.html` → 404, 79 bytes (Vercel's default not-found body); no `vercel.json` in the
  repository. With OQ-004-01 (a) Vercel is expected to serve `dist/404.html` for unmatched paths
  with status 404, and `/404.html` itself with 200 (hence `noindex`) (ASM-004-04, verified on
  the preview, AC-004-08).
- **Cloudflare Turnstile:** loaded by the script tag in `index.html`; rendered only on the
  client (`useTurnstileWidget`), never during the server render. The known localhost error
  110200 stays allow-listed in the e2e console check.
- **Google Drive, YouTube, demo URLs:** unchanged; no new external URL in this spec.
- **npm registry (dev only):** the Playwright test runner and `axe-core`, versions checked with
  `npm view` and justified in the plan (Art. 10, Art. 14). `axe-core` is loaded into the page
  from `node_modules`, never from a CDN (spec 003 H-4; MEMORY "axe injection from a CDN is
  blocked").

### 8.2 Internal contracts
- **Route table:** a typed, exported constant consumed by the pre-render step, the client entry
  and the content check (one source; no duplicated path lists).
- **Server entry:** a module the pre-render step imports to render a route to an HTML string
  and its head output; it must not import browser-only modules at top level.
- **`npm run build --prefix frontend`:** keeps its name (Vercel's build command,
  ASM-004-04), runs the client and SSR builds with the same mode and environment
  (ASM-004-17), and must still pass in CI with no `.env` (`VITE_*` empty), as today.
- **`npm run preview --prefix frontend`:** serves the pre-rendered files; a preview-only
  middleware (`configurePreviewServer` in `vite.config.ts`) answers unmatched HTML requests with
  `dist/404.html` and status 404 (§8.3 R-5).
- **CI guards:** AC-000-12 greps `AGENTS.md` for `defined in spec 004 (Playwright)` in the
  **`api`** job ("Guard: harness docs"); the AGENTS.md e2e row and that guard change in one
  task. The NFR-002 baseline guard (AC-000-13) is untouched. The `frontend` job's DEBT-005
  clean-tree guard stays green because Playwright output is gitignored.
- **New npm scripts:** `e2e` (Playwright; `npm run e2e --prefix frontend`) and
  `check:prerender` (content check, Vitest with its own config). The AGENTS.md command table
  lists them.
- **New CI job:** `e2e` (Chromium, Playwright browsers cached), on every PR, not a required
  check; Hernán may make it required in the branch protection later.

### 8.3 Risks and technical notes for the plan (facts found while specifying)
- **R-1 Lazy sections in the server render:** React 18 `renderToString` does not wait for
  `lazy()` inside `Suspense`; it emits the fallback ("Loading..."). The plan must either wait
  for all content (e.g. `renderToPipeableStream` with `onAllReady`) or resolve the lazy
  modules before rendering, and keep them as lazy chunks on the client (NFR-002).
- **R-2 Hydration and stored preferences:** `LanguageContext`, `useThemeMode` and
  `useMediaQuery` read browser APIs in their `useState` initializers (I-04 … I-06); on the
  server they would throw, and on the client a stored ES / light value would make the first
  render differ from the server HTML. The theme effect (I-21) would also clobber the stored
  theme on mount.
- **R-3 Motion and SSR:** `motion` elements with `initial="hidden"` render inline
  `opacity: 0` / `transform` in the server HTML (ADR-0003 risk). The text is in the HTML
  (FR-012 holds) but invisible until hydration, except the static hero text (US-07). No hero
  ancestor of the `h1` sets `opacity: 0` (`createStaggerContainer` has an empty `hidden`
  variant).
- **R-4 Text comparison:** dictionary strings contain typographic apostrophes and may contain
  "&"; React escapes them in HTML. The content check decodes entities before comparing.
- **R-5 `vite preview` and 404:** Vite 5.4.21 preview with the default `appType: "spa"` rewrites
  any unmatched HTML request to `/index.html` (200); `appType: "mpa"` gives an empty 404, not
  `404.html`. The plan adds the preview-only middleware (US-04) so AC-004-13 asserts status 404
  locally; fallback if it proves impractical: request `/404.html` directly and check the 404
  status only on the Vercel preview (AC-004-08).
- **R-6 Inline theme script:** no Content-Security-Policy header is set today, so an inline
  script runs; if spec 005 or later adds a CSP, the script needs a hash.
- **R-7 Measurements:** mobile LCP is bimodal (spec 002 baseline); the plan records a baseline
  with the AC-004-15 method before G-Plan (planner rule) and uses medians.
- **R-8 Dehydrated Suspense boundary and the stored language:** on first load the root hydrates
  before the lazy section chunks arrive, so their boundary stays dehydrated. A default-priority
  update (the stored ES applied in a `useEffect`) that reaches it makes React 18 switch the
  boundary to client rendering: the pre-rendered sections are dropped, "Loading..." shows
  until the chunks load, and React reports a recoverable error. Fix: apply the stored language
  inside `startTransition`, or after the chunks have loaded (US-03, AC-004-11).
- **R-9 Pre-G-Plan baselines (planner):** (1) Lighthouse baseline with the AC-004-15 method;
  (2) axe baseline of `/`, both themes, 360 px and 1280 px, from a scratch install outside the
  repository (US-06); (3) the text boxes of the four hero text lines at 412 px, to decide
  whether OQ-004-17 (a) applies (US-07).
- **R-10 Environment parity:** `ContactSection.tsx:22, 51` and `useContactForm.ts:63` read
  `import.meta.env.VITE_TURNSTILE_SITE_KEY` at render and it changes the markup; CI builds with
  no `VITE_*`, Vercel with values. Both builds run in one `npm run build` with the same mode
  (ASM-004-17), and AC-004-08 loads the Vercel preview with a browser to catch a mismatch that
  only appears there.
- **R-11 Cross-origin iframe and keyboard events (F-T16-1):** a focused cross-origin iframe
  (the YouTube embed in `VideoModal`) receives key presses itself; the parent document gets no
  `keydown`, so a document-level Esc handler cannot fire while focus is inside it. The page
  cannot observe or intercept those keys (browser same-origin policy). Accepted as a browser
  limitation (Hernán, 2026-12-05, option A): AC-004-18 requires Esc only when focus is on a
  dialog element outside the player; the focus trap still keeps focus inside the dialog
  (`focusin` guard, T-16).

## 9. Applicable non-functional requirements
| NFR | How it applies here | Verified by |
|---|---|---|
| NFR-001 | Judged again (DEBT-028): median of 5 Lighthouse 12.8.2 mobile runs on build + preview, LCP ≤ 2500 ms and CLS ≤ 0.1, LCP element the hero `h1` (OQ-004-06 (a)) | AC-004-15 |
| NFR-002 | No new runtime dependency; lazy sections stay lazy chunks on the client; initial JS gzip < 106.28 kB (spec 000 baseline 96.62 kB + 10 %) | AC-004-16 |
| NFR-003 | axe 0 serious / critical on each route, both themes, 360 and 1280 px, with DEBT-021 at rest fixed (Core); modal focus (O-1); `lang` sync and decorative icons (O-2); light-theme hover contrast (O-3); Label in Name (O-5) | AC-004-12, AC-004-31, AC-004-18 … AC-004-21, AC-004-24 |
| NFR-004 | The `h1` (or all hero text lines, OQ-004-17) loses its entry animation (less motion); other entries unchanged under reduced motion; DEBT-010 measured deterministically and closed; the reduced-motion fade replay logged as a new debt | AC-004-14, AC-004-17 |
| NFR-005 | 100 % of each route's primary text (§6) in the served HTML; checked in CI and with `curl` on the Vercel preview and production | AC-004-05, AC-004-06, AC-004-08 |
| NFR-006 | New keys (not-found; O-5) in EN and ES; parity by `AppDictionary` | `npm run typecheck`, AC-004-07, AC-004-24 |
| NFR-007 | Every AC has ≥ 1 automated test, except the M ACs (AC-004-08, AC-004-15, AC-004-17), which are recorded evidence in `validation.md` under the accepted exception ASM-004-16; the e2e suite replaces the manual browser passes of specs 001 … 003 | §10, AC-004-25 |
| NFR-008 | JSDoc, ≤ 100 chars/line, ≤ 40 lines/function also in the build and check scripts | ESLint + review (AC-004-25) |
| NFR-012 | Chromium at 360 px and 1280 px (ASM-004-07, OQ-004-19 (b)) | AC-004-11 … AC-004-14 |

## 10. Acceptance criteria
Verification types: **U** unit (Vitest), **C** component (Testing Library), **B** build or CI
script, **E** e2e (Playwright + local `axe-core`, on `npm run build` + `npm run preview`, never
`dev`), **M** recorded evidence in `validation.md` (ASM-004-16). "Built site" means the output of
`npm run build --prefix frontend`. Measurements follow the deterministic rule (fresh browser
context, fixed viewport, fixed scroll path and waits) or are recorded as a range over ≥ 3 runs.
"Module request held back" means the e2e test intercepts the client module request and
releases it only after its first assertions.

### Core
**US-01 Route table**
- **AC-004-01** (U) — Given the route table, when it is read, then it has exactly the entries
  `home` (path `/`, output `index.html`) and `notFound` (output `404.html`), and ids, paths and
  output files are unique.

**US-02 SSG build and head tags**
- **AC-004-02** (B) — Given a clean checkout with no `.env`, when
  `npm run build --prefix frontend` runs, then it exits 0 and `dist/index.html` and
  `dist/404.html` exist, each with a non-empty `#root` and the hashed client asset tags.
- **AC-004-03** (U, Node environment, or B) — Given a component that references `window` during
  render (a test fixture, not product code), when the pre-render step renders it in a Node
  environment (`@vitest-environment node` or a build-script test, not jsdom), then the step
  fails with a non-zero exit (or a rejected promise) and an error that names the route (E1).
- **AC-004-04** (B) — Given the built `dist/index.html`, when it is read without running
  JavaScript, then the hero `h1` text "Hernán David Cardona" is present in an `h1` that has no
  inline transform, neither the `h1` nor any of its ancestors has an inline `opacity: 0`, and
  `<html lang="en">` is set. If OQ-004-17 (a) applies, the same holds for the role, stack and
  statement lines.
- **AC-004-30** (B) — Given the built site, when each pre-rendered file is read, then it has
  exactly one `<title>` and exactly one `<meta name="description">`: `dist/index.html` has the
  title "Hernán David Cardona | Full-stack Developer" and the `App.tsx` description;
  `dist/404.html` has the NF-01 EN title and `<meta name="robots" content="noindex">`, and
  `dist/index.html` has no `noindex`; and the source `frontend/index.html` has no static
  `<title>` or meta description (OQ-004-12 (a), OQ-004-15 (a)).

**US-05 Content check (NFR-005)**
- **AC-004-05** (B) — Given the built site, when `npm run check:prerender --prefix frontend`
  runs, then for `home` every string of §6 "Primary text — home" (from the EN dictionary,
  `projects` and `skills`) is found in the text nodes of `#root` in `dist/index.html` after
  entity decoding and whitespace collapsing, and for `notFound` NF-02 … NF-04 (EN) are found in
  the text nodes of `#root` in `dist/404.html`; the check exits 0 and its reporter shows one
  passing assertion per string, grouped by route.
- **AC-004-06** (U) — Given the content-check logic, when it runs on a fixture HTML that lacks
  one primary string (for example the HTML a `renderToString` with the "Loading..." fallback
  would give), then it reports that string and the route and returns failure (E2); given a
  fixture where the string appears only in `<title>` or an `alt` attribute, it fails; and given
  a fixture with "’" written as an entity, it passes (R-4).
- **AC-004-07** (U) — Given the EN and ES dictionaries, when the `notFound` group is read, then
  its strings equal NF-01 … NF-04 of §7 exactly in each language (FR-023).
- **AC-004-08** (M) — Given the branch deployed to a Vercel preview (pushed by Hernán), when
  `curl` fetches `/`, `/does-not-exist` and `/404.html`, then `/` is 200 and contains the home
  primary text (spot-check: the `h1`, one project title, `contact.title`); `/does-not-exist` is
  **404** with NF-02 in the body; `/404.html` is 200 with NF-02 and the `noindex` tag; and a
  Playwright (or Playwright MCP) load of the preview `/` shows no `pageerror` and no console
  error other than known Turnstile ones (R-10). After merge, the same `curl` on production is
  recorded (FR-012 acceptance summary).

**US-03 Hydration and US-04 not-found page**
- **AC-004-09** (C) — Given `LanguageProvider` with `es` stored, when it is rendered with
  `react-dom/server` to a string, then the markup is EN; and when `hydrateRoot` hydrates that
  markup in jsdom, then after effects the dictionary is ES with no reload and the
  `onRecoverableError` spy is not called; given nothing stored, it stays EN (BR-001, ASM-010).
- **AC-004-27** (C) — Given the theme hook with `light` stored, when it is server-rendered to a
  string and then hydrated in jsdom, then the server markup is the dark state; after mount
  `themeMode` is `light`, `localStorage` still holds `"light"`, and a `MutationObserver` on
  `<html>` (with `theme-light` set beforehand, as the inline script does) records no removal of
  `theme-light`; and only a toggle call writes `localStorage` (BR-002, I-21).
- **AC-004-28** (U + C) — Given a `localStorage` stub whose `getItem` and `setItem` throw, when
  the inline head script runs, the `LanguageProvider` renders and the theme hook mounts, then no
  error is thrown or logged, the language is EN, the theme is dark, and the language and theme
  toggles still change the UI for the session.
- **AC-004-29** (C) — Given the footer server-rendered with a faked system year equal to the
  build year and then hydrated with the system year faked one year later, when effects have
  run, then the server markup shows the build year, the hydrated footer shows the later year,
  and the `onRecoverableError` spy is not called (OQ-004-13 (b)).
- **AC-004-10** (C) — Given the not-found page rendered in EN and then switched to ES, when it is
  queried, then the `h1` is NF-02, the sentence NF-03 and the link NF-04, with `href="/"`, in the
  active language (FR-023).
- **AC-004-11** (E) — Given the built site at 360×640 and 1280×720, when `/` loads with no stored
  preference, with `portfolio-language=es` stored, and with `portfolio-theme=light` stored,
  then:
  - (a) no `pageerror` and no console error occur (this includes minified React errors #418,
    #423 and #425) except the known Turnstile 110200;
  - (b) with the module request held back, the pre-rendered `h1` and `#portfolio` nodes are
    tagged (a JS property); after release and hydration the same tagged nodes are in the DOM;
  - (c) with `es` stored: the hero role equals `hero.role` ES after hydration, the text
    "Loading..." is never visible (sampled from first paint until 2 s after load), and node
    identity (b) holds (R-8);
  - (d) with `light` stored: `<html>` keeps `theme-light` from first paint until 2 s after load
    (`MutationObserver`), `localStorage` still holds `"light"`, and the theme toggle shows its
    light-state label;
  - (e) the language toggle and the theme toggle still work after hydration;
  - (f) after hydration there is exactly one `<title>` and one meta description in the head;
  - (g) there is no horizontal scroll.
- **AC-004-12** (E) — Given the built site, when axe (`axe-core` loaded from `node_modules`) runs
  on `/` and on the not-found page in the dark and light themes at 360×640 and 1280×720, then it
  reports 0 serious and 0 critical violations, except findings excluded by rule id and node at
  G-Plan with a debt (US-06); and given the e2e sources, a search for
  `cdn|cdnjs|unpkg|jsdelivr` near the axe injection finds none (spec 003 H-4).
- **AC-004-13** (E) — Given the built site served by `npm run preview` with the preview
  middleware, when `/does-not-exist` is loaded, then the response status is 404 and the
  not-found page is shown: its `<title>` is NF-01 EN, its heading NF-02, and activating NF-04
  goes to `/`; with `es` stored, the heading becomes NF-02 ES after hydration; there is no
  horizontal scroll at 360 px (FR-023). (Fallback per R-5: `/404.html` directly, status checked
  only in AC-004-08.)
- **AC-004-31** (E) — Given the built site in the light theme, when the computed colors of the
  accent card buttons at rest are read on each surface they appear on, then every contrast
  ratio is ≥ 4.5:1, the colors come from existing tokens, and the dark theme ratios are
  unchanged (DEBT-021, OQ-004-16 (a)).

**US-07 First paint, LCP and DEBT-010**
- **AC-004-14** (E) — Given the built site with a stored light theme and the module request held
  back, when `/` is loaded, then `<html>` already has `theme-light`; and with and without
  emulated `prefers-reduced-motion: reduce`, the hero `h1` (and, if OQ-004-17 (a) applies, the
  role, stack and statement) has computed opacity 1 and no transform at first paint
  (OQ-004-04, OQ-004-05).
- **AC-004-15** (M) — Given the built site served by `npm run preview` on the local machine, when
  Lighthouse 12.8.2 runs 5 times in a row in mobile mode (the spec 002 baseline command), then
  the median LCP is ≤ 2500 ms, the median CLS is ≤ 0.1, and the LCP element is the hero `h1` in
  every run; each run and the before baseline (plan) are recorded in `validation.md`. If any
  condition fails, the implementer escalates (NFR-001, DEBT-028; OQ-004-06 (a)). Recorded as
  information, not gates: Vercel preview runs, and the CLS of one stored-ES load (performance
  trace).
- **AC-004-16** (B) — Given the built site, when the initial JS (gzip) is measured with the
  `docs/architecture/overview.md` method, then it is < 106.28 kB and the three section chunks
  are still separate lazy chunks (NFR-002).
- **AC-004-17** (M) — Given the built site in a fresh browser context at 1280×720 with emulated
  reduced motion, when the fixed path runs (load `/`, wait 2 s; scroll each section into view in
  the order home → portfolio → about → contact, waiting 2 s after each), then the number of
  elements left at a non-zero `translateY` is recorded per section in view and out of view, 3
  runs give the same numbers (or a range is recorded), DEBT-010 in `docs/roadmap.md` is
  rewritten with this method, these numbers and the `once: false` cause and closed as by design
  (OQ-004-08 (a)), and a new debt for the reduced-motion fade replay is logged (OQ-004-18 (a)).

### Optional (kept at G-Spec, 2026-12-05)
**O-1 Modal focus (DEBT-011)**
- **AC-004-18** (C + E) — Given `CredentialsModal` or `VideoModal` opened from its card button,
  when it opens, then focus is inside the dialog; Tab and Shift+Tab cycle only through the
  dialog's focusable elements (in `VideoModal`, the embedded player is part of the cycle and
  focus never leaves the dialog); and on Esc, the close button or a backdrop click (also after
  pressing Tab first) the dialog closes and focus returns to the trigger. For `VideoModal`, Esc
  must close the dialog when focus is on any dialog element outside the embedded player,
  including after Tab cycles through the player and back; keys pressed while focus is inside
  the cross-origin YouTube player are not observable by the page, so Esc there is not required
  to close the dialog (the player keeps its own keyboard controls; A9, R-11, F-T16-1).

**O-2 Screen-reader output (DEBT-016, DEBT-023)**
- **AC-004-19** (C) — Given the app rendered, when the language changes to ES and back, then
  `document.documentElement.lang` is `es` and then `en`; the pre-rendered HTML keeps
  `lang="en"` (AC-004-04).
- **AC-004-20** (C) — Given the skills grid, a project card stack and the hero profile links,
  when their images are queried, then every chip icon and the GitHub and LinkedIn icons have
  `alt=""`, and each chip's accessible text is its label once.

**O-3 Light-theme hover contrast (DEBT-027, E-3)**
- **AC-004-21** (E) — Given the built site in the light theme, when the computed colors are read
  for the hover state of `btn-secondary`, the contact chips, Copy email, Download CV and a skill
  chip, on each surface they appear on, then every contrast ratio is ≥ 4.5:1; the dark theme
  ratios are unchanged; and the chip hover color reaches its final value within 300 ms of hover
  start (E-3).

**O-4 Icon style (DEBT-029, QS-04)**
- **AC-004-22** — Retired: O-4 dropped at G-Spec (Hernán, 2026-12-05). Not reused.

**O-5 Hardcoded strings (DEBT-025, DEBT-026, DEBT-015, OQ-004-10, OQ-004-11)**
- **AC-004-23** (C + E) — Given the credentials dialog in EN and then ES, when it is queried,
  then the close button's name is K-01, the user row label is K-02 and each copy button's name
  is K-03 in the active language; the row gutter shows the full label ("Usuario",
  "Contraseña" in ES); when `navigator.clipboard.writeText` rejects, K-05 is shown in a polite
  live region and no unhandled rejection occurs (DEBT-026); and (E) at 360 px in ES the dialog
  has no horizontal overflow (OQ-004-11 (b)).
- **AC-004-24** (U + C) — Given the dictionaries, when K-01 … K-11 are read, then each equals §7
  in EN and ES; given the navbar (K-06, K-07 `aria-label` and `title` in both theme states), the
  video dialog (K-01, K-08), the Suspense fallback (K-09) and the hero profile links (K-10,
  K-11) rendered in ES, then they show the ES strings; the contact form submit button has no
  `aria-label` and its accessible name equals its visible label in EN and ES (WCAG 2.5.3); and a
  search of `frontend/src/components/**/*.tsx` and `frontend/src/App.tsx` (test files
  excluded) finds none of these patterns: `aria-label="Close"`, `label="User"`, `>Menu<`,
  `` `Copy ${ ``, `` demo video` ``, `Loading...`, `"Switch to light mode"`, `"Light mode"`,
  `"Visit GitHub profile"`, `"Visit LinkedIn profile"`, `"Send contact message"`.

**O-6 Test hygiene (C-02, C-03, QS-01, QS-03)**
- **AC-004-26** (U) — Given the test sources, when they are read, then `README_TECH_STACK`
  lines 78 and 80 are in README order; AC-003-08 checks all 36 labels; one `SwitchToSpanish`
  helper exists in `frontend/src/test/` and no test file defines its own; the redundant
  `toHaveTextContent` in `ContactSection.test.tsx` is gone; and the suite passes with the same
  number of tests or more.

### Cross-cutting
- **AC-004-25** (regression) — Given every code task, when `format:check`, `lint`, `typecheck`,
  `test` and `build` run with `--prefix frontend`, then all pass; the existing unit and
  component tests pass, and tests are edited only where the plan lists them (Core or a kept
  group), each with its reason; CI's `frontend` job (with the content check) is green on the
  PR, and the non-required `e2e` job is green on the PR.

**AC summary:** 30 active ACs — Core 22 (AC-004-01 … AC-004-17, AC-004-27 … AC-004-31),
Optional 7 (AC-004-18 … AC-004-21, AC-004-23, AC-004-24, AC-004-26; O-1 1, O-2 2, O-3 1, O-5 2,
O-6 1), cross-cutting 1 (AC-004-25). Retired: AC-004-22 (O-4). Next free id: AC-004-32.

**Requirement → AC map**
| Requirement / decision | ACs |
|---|---|
| FR-012 / NFR-005 pre-rendered content | AC-004-02, AC-004-04, AC-004-05, AC-004-06, AC-004-08, AC-004-30 |
| ADR-0003 route table, SSG, hydration | AC-004-01, AC-004-02, AC-004-03, AC-004-09, AC-004-11, AC-004-27, AC-004-29 |
| FR-023 not-found page (OQ-004-01, 02, 14, 15) | AC-004-07, AC-004-08, AC-004-10, AC-004-13, AC-004-30 |
| BR-001 / ASM-010 language after hydration (OQ-004-03, R-8) | AC-004-09, AC-004-11, AC-004-13, AC-004-28 |
| BR-002 theme on first paint and on mount (OQ-004-04) | AC-004-11, AC-004-14, AC-004-27, AC-004-28 |
| Head tags (OQ-004-12) | AC-004-11, AC-004-30 |
| Footer year (OQ-004-13) | AC-004-29 |
| NFR-001 / DEBT-028 (OQ-004-05, 06, 17) | AC-004-04, AC-004-14, AC-004-15 |
| NFR-002 | AC-004-16 |
| NFR-003 axe and DEBT-021 at rest (spec 003 E-2, H-4; OQ-004-16) | AC-004-12, AC-004-31 |
| DEBT-010 closure and reduced-motion replay debt (OQ-004-08, 18) | AC-004-17 |
| O-1, O-2, O-3, O-5, O-6 | AC-004-18 … AC-004-21, AC-004-23, AC-004-24, AC-004-26 |
| NFR-007, NFR-008 | AC-004-25 |

## 11. Assumptions and open questions
| ID | Type | Statement | Owner | Status |
|---|---|---|---|---|
| ASM-004-01 | ASM | Pre-rendered HTML is EN only; the client applies the stored ES preference after hydration (ASM-010, BR-001 exception) | human | Confirmed (Hernán, ASM-010, 2026-11-26) |
| ASM-004-02 | ASM | This spec has two routes: `/` and the not-found page. No router library and no client-side navigation between routes; spec 006 adds case-study routes to the table | agent | Proposed |
| ASM-004-03 | ASM | No new runtime dependency (ADR-0003 Option C). New dev dependencies only for the e2e suite (a Playwright test runner and `axe-core`), justified in the plan with `npm view` versions | agent | Proposed |
| ASM-004-04 | ASM | The Vercel project keeps its settings (root `frontend`, output `dist`, build `npm run build`); the build script name is unchanged, and Vercel serves `dist/404.html` with status 404 for unmatched paths without a rewrite. Any repository-level Vercel config (`frontend/vercel.json`) appears only if the plan needs it, and Hernán reviews it at G-Plan | agent | Proposed (verified on the preview, AC-004-08) |
| ASM-004-05 | ASM | Production baseline, 2026-12-05 (`curl`): `/` 200 with an empty `#root` (792 bytes); unknown paths and `/404.html` 404 with Vercel's default body (79 bytes) | agent | Measured (confirmed by the reviewer, 2026-12-05) |
| ASM-004-06 | ASM | Closed dialogs, the Turnstile widget, hover preview clips and the contact form's runtime states are client-only and not part of the primary text | agent | Proposed |
| ASM-004-07 | ASM | e2e runs in Chromium only, at 360×640 and 1280×720 (NFR-012 partially); WebKit, Firefox and real Safari are out of scope | human | Confirmed (Hernán, OQ-004-19 (b), 2026-12-05) |
| ASM-004-08 | ASM | No `api/` change, so no droplet deploy; Vercel auto-deploys the frontend | agent | Proposed |
| ASM-004-09 | ASM | No positioning copy changes; the not-found copy carries no BR-006 facts | agent | Proposed |
| ASM-004-10 | ASM | The home `<title>` text and the `App.tsx` meta description text stay as today until spec 005 (spec 003 ASM-003-04); only the duplicate static tags in `index.html` are removed (OQ-004-12 (a)) | human | Confirmed (Hernán, OQ-004-12 (a), 2026-12-05) |
| ASM-004-11 | ASM | The first client render uses EN, the dark theme state and the build year to match the server HTML; stored values and the current year are applied after mount. The visible EN → ES swap for stored-ES visitors is accepted, on condition that it does not drop the pre-rendered sections (R-8) | human | Confirmed (Hernán, OQ-004-03 (a), 2026-12-05) |
| ASM-004-12 | ASM | AC ids of an optional group dropped at G-Spec are retired (marked "Retired"), not renumbered, so later references stay stable | agent | Applied (AC-004-22 retired, 2026-12-05) |
| ASM-004-13 | ASM | Before hydration (or without JavaScript) elements other than the static hero text may sit at their hidden entry state; their text is still in the HTML, which is what FR-012 requires | agent | Proposed |
| ASM-004-14 | ASM | The not-found page has no navbar section links; reusing the navbar language and theme controls and the footer is a plan choice; if the navbar brand is reused there, it is a normal link to `/` instead of the scroll button | agent | Proposed |
| ASM-004-15 | ASM | The DEBT-010 cause is the `once: false` replay (spec 003 validation E-1): sections out of view reset to `hidden`; with a section in view, its elements finish their entry | agent | Proposed (AC-004-17 measures it) |
| ASM-004-16 | ASM | M ACs (AC-004-08 Vercel preview, AC-004-15 Lighthouse, AC-004-17 scroll measurement) are an accepted exception to Constitution Title II / NFR-007 ("every AC has ≥ 1 automated test"): an external deploy and timing measurements cannot be CI-gated here; their evidence is recorded in `validation.md` | human | Accepted 2026-12-05 (Hernán, G-Spec) |
| ASM-004-17 | ASM | The client build and the SSR build run in one `npm run build` with the same mode and environment variables, so `VITE_*` values are identical in the server HTML and the client bundle (R-10) | agent | Proposed |
| OQ-004-01 | OQ | Unknown paths: (a) pre-rendered not-found page with HTTP 404, no catch-all rewrite; (b) rewrite to `index.html`; (c) Vercel's default 404 body | Hernán | Resolved 2026-12-05, Hernán: (a) |
| OQ-004-02 | OQ | Not-found copy NF-01 … NF-04 and layout | Hernán | Resolved 2026-12-05, Hernán: approved with NF-03 ES "La página que buscas no existe o se ha movido." |
| OQ-004-03 | OQ | Stored-ES visitors see EN until hydration: (a) accept; (b) hide content until hydration; (c) pre-render ES routes | Hernán | Resolved 2026-12-05, Hernán: (a), conditioned on R-8 (stored language applied in `startTransition` or after the chunks load; AC-004-11 (b), (c)) |
| OQ-004-04 | OQ | Stored-light first paint: (a) inline head script; (b) accept the flash | Hernán | Resolved 2026-12-05, Hernán: (a), plus the hook does not overwrite the stored theme on mount (AC-004-27) and storage access in `try/catch` (AC-004-28) |
| OQ-004-05 | OQ | Hero `h1` entry: (a) no entry on the `h1`; (b) transform-only rise; (c) whole hero static | Hernán | Resolved 2026-12-05, Hernán: (a), subject to OQ-004-17 |
| OQ-004-06 | OQ | NFR-001 method: (a) 5 runs, median, local build + preview; (b) 3 runs | Hernán | Resolved 2026-12-05, Hernán: (a), LCP ≤ 2500 ms, CLS ≤ 0.1 and LCP element the hero `h1`; on fail the implementer escalates |
| OQ-004-07 | OQ | Where e2e runs: (a) new non-required CI job; (b) inside `frontend`; (c) locally only | Hernán | Resolved 2026-12-05, Hernán: (a) `e2e` job, Chromium; Playwright output gitignored |
| OQ-004-08 | OQ | DEBT-010 after rewording: (a) close as by design; (b) keep open; (c) `once: true` under reduced motion | Hernán | Resolved 2026-12-05, Hernán: (a), with the AC-004-17 numbers |
| OQ-004-09 | OQ | Optional groups to keep | Hernán | Resolved 2026-12-05, Hernán: keep O-1, O-2, O-3, O-5, O-6; drop O-4 (AC-004-22 retired) |
| OQ-004-10 | OQ | Move I-10 … I-13 to the dictionaries too? | Hernán | Resolved 2026-12-05, Hernán: yes, widened per CL-08 (I-17 … I-19: toggle `title`, profile links, submit button Label in Name); DEBT-012 and DEBT-017 stay out |
| OQ-004-11 | OQ | Credentials gutter: (a) 4 characters; (b) full label, wider gutter | Hernán | Resolved 2026-12-05, Hernán: (b), checked at 360 px (AC-004-23) |
| OQ-004-12 | OQ | Home meta description and title sources: (a) one source in code (`App.tsx`), static tags removed, one of each per file; (b) `index.html` text; (c) leave both | Hernán | Resolved 2026-12-05, Hernán: (a) (AC-004-30, AC-004-11 (f)) |
| OQ-004-13 | OQ | Footer year: (a) build year only; (b) build year, then current year after mount; (c) remove | Hernán | Resolved 2026-12-05, Hernán: (b) (AC-004-29) |
| OQ-004-14 | OQ | Not-found page requirement and screen id: (a) new FR-023 and UI-09; (b) fold into FR-012 | Hernán | Resolved 2026-12-05, Hernán: (a), as plan docs tasks |
| OQ-004-15 | OQ | `noindex` on the not-found HTML: (a) yes; (b) no | Hernán | Resolved 2026-12-05, Hernán: (a) (AC-004-08, AC-004-30) |
| OQ-004-16 | OQ | Core axe vs DEBT-021: (a) DEBT-021 rest fix to Core + axe baseline before G-Plan; (b) O-3 mandatory; (c) exclude `color-contrast` | Hernán | Resolved 2026-12-05, Hernán: (a) (US-06, AC-004-31, R-9) |
| OQ-004-17 | OQ | If a fading hero line is larger than the `h1` at 412 px: (a) all four hero text lines static; (b) accept the risk | Hernán | Resolved 2026-12-05, Hernán: (a), only if the pre-G-Plan measurement shows it (R-9) |
| OQ-004-18 | OQ | Reduced-motion fade replay when DEBT-010 closes: (a) new debt; (b) fix here; (c) nothing | Hernán | Resolved 2026-12-05, Hernán: (a), not fixed here |
| OQ-004-19 | OQ | Non-blocking WebKit smoke: (a) yes; (b) Chromium only | Hernán | Resolved 2026-12-05, Hernán: (b) for now |

## 12. Change log
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-05 | Initial draft (Status: Draft) from roadmap row 004, FR-012, NFR-001 / NFR-003 / NFR-005, BR-001 / BR-002 / BR-006, ADR-0003 (Option C), the Technical debt table (DEBT-010, DEBT-011, DEBT-015, DEBT-016, DEBT-021, DEBT-023, DEBT-025 … DEBT-029), spec 003 validation deferred items (C-02, C-03, QS-01, QS-03, QS-04, E-2, E-3), the frontend code on `27dfc51` and a production `curl` baseline. Core US-01 … US-07, Optional O-1 … O-6; inventory I-01 … I-15 (new findings I-11 … I-13); risks R-1 … R-7; OQ-004-01 … OQ-004-11 open | — |
| 0.2 | 2026-12-05 | Clarifications CL-01 … CL-28 applied and OQ-004-01 … OQ-004-19 resolved (Hernán: every recommended option). Optional O-4 dropped (AC-004-22 retired); O-1, O-2, O-3, O-5, O-6 kept; O-5 widened (K-07 `title`, K-10, K-11, submit Label in Name); OQ-004-11 (b). Core: DEBT-021 rest fix and axe baseline (US-06); R-8 hydration rule, theme hook on mount, storage `try/catch`, footer year (US-03); preview 404 middleware and `noindex` (US-04); head tags single source (OQ-004-12); content check on `#root` text nodes as a Vitest suite (US-05); script `e2e` and non-required `e2e` job (US-06); LCP element must be the `h1`, OQ-004-17 rule, DEBT-010 closed by design plus a new reduced-motion debt (US-07). New ACs AC-004-27 … AC-004-31; AC-004-03, 04, 05, 06, 08, 09, 11, 12, 13, 14, 15, 17, 20, 21, 23, 24, 25 tightened. Inventory I-16 … I-22; I-03 lines fixed; risks R-8 … R-10; ASM-004-16, ASM-004-17; FR-023 / UI-09 planned; terminology "not-found page"; docs list widened (FR-023, UI brief, reviewer.md, testing-conventions SKILL, `.gitignore`, `api`-job guard). Status: Ready for G-Spec | — (pending G-Spec) |
| 0.2 | 2026-12-05 | Approved at G-Spec ("sí, adelante"): §7 copy NF-01 … NF-04 and K-01 … K-11 signed off as written; ASM-004-16 accepted. Status → Approved | Hernán (G-Spec 2026-12-05) |
| 0.3 | 2026-12-05 | Spec-Anchored amendment from finding F-T16-1 (T-16, commit 6e35eec): with focus inside the cross-origin YouTube iframe the page gets no `keydown`, so Esc cannot close `VideoModal` there. Option A: accepted as a browser limitation. AC-004-18 narrowed for `VideoModal` (Esc required when focus is on a dialog element outside the embedded player, including after Tab cycling back; keys inside the player are not observable); O-1 scope note, alternative flow A9 and risk R-11 added. Making the iframe non-focusable rejected (keyboard users would lose the player controls). `CredentialsModal` unchanged | Hernán (2026-12-05, "A, adelante") |
| 0.3 | 2026-12-06 | Status → Implemented. Validation APPROVED after 3 of 3 correction cycles (cycle 1 QS-01 → T-20a, QS-02 → T-12a; cycle 2 re-verified; cycle 3 on PR #15 CI: T-18a navbar wrap, DEBT-033). T-25a (6 video-dialog Shift+Tab e2e cases skipped on CI only, DEBT-034) decided by Hernán beyond the 3-cycle limit; spec 005 finds the root cause and lifts the skip. G-Merge approved by Hernán; PR #15 merged as `f28de9a` (final CI on `fb36a91`, run 47691803445: `frontend`, `api`, `e2e` 60 run / 6 skipped on CI, Vercel SUCCESS). AC-004-08 verified in production 2026-12-06 (option A: the preview is behind Vercel Authentication): `/` 200 with the pre-rendered home, `/does-not-exist` 404 with the not-found page and `noindex`, browser at 360 / 1280 with 0 `pageerror`. No `api/` change, no droplet deploy | Hernán (G-Merge) |
