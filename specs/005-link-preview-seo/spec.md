# Spec 005 — Link-preview SEO
Status: Implemented (G-Merge 2026-12-07, PR #17, 2406222) · Version: 1.0 · Branch: feat/005-link-preview-seo · FR: FR-020 · BR: BR-006 ·
NFR: NFR-001, NFR-002, NFR-003, NFR-005, NFR-006, NFR-007, NFR-008 · ADR: ADR-0003 (Option C) ·
Backlog: PO-10 · Debt: DEBT-034 (mandatory), C-05 (in); DEBT-031, DEBT-033 (out, OQ-005-06 (a)) ·
Screens: UI-01 (head only), UI-08 (e2e; product code only if DEBT-034 is a product defect, A6),
UI-09 (head only) · Depends on: 004 (Implemented
2026-12-06)

## 1. Objective
When a recruiter or a contact shares `https://portfolio-hernan-cardona.vercel.app/` on LinkedIn,
Slack, WhatsApp or X, the unfurled card today has no image and a generic description, because the
pre-rendered HTML has only a `<title>` and one meta description, and no Open Graph or Twitter
tags (production `curl`, 2026-12-06, §8.3 F-1). This spec gives every public route its own meta
description, Open Graph and Twitter tags and a 1200×630 Open Graph image, so a shared link shows
who Hernán is and what he does before anyone clicks (FR-020, PO-10).

It also closes DEBT-034, by Hernán's decision (2026-12-06): find the root cause of the 6
video-dialog "Shift+Tab back to Close" e2e cases that fail only on the Linux CI runner, and remove
their CI-only `test.fixme`, so the Shift+Tab-out-of-the-player path of AC-004-18 is covered on CI
again.

## 2. Scope
The scope has two **mandatory** objectives (O-A link preview, O-B DEBT-034). Of the candidate
groups, Hernán kept C-05 and dropped C-1 (DEBT-033) and C-2 (DEBT-031) on 2026-12-06
(OQ-005-06 (a)); their AC ids (AC-005-20, AC-005-21) are retired, not reused (ASM-005-13, same
rule as ASM-004-12).

**O-B stall rule (CL-02 (a), Hernán 2026-12-06):** if DEBT-034 is not solved within the 3-cycle
limit (E5), O-A may merge alone, only with Hernán's explicit approval at G-Merge; the 6 cases then
keep their CI-only `test.fixme`, and DEBT-034 stays Open in `docs/roadmap.md` with the findings of
`debt-034.md`. A *cycle* is one fix attempt verified on Linux, not each diagnostic CI run.

**G-Merge and production (CL-13):** the last G-Merge item is "AC-005-08 and AC-005-14 verified in
production". The spec is Implemented only after that item has evidence. A failure found there is
fixed forward in a new `fix/005-…` PR, with Hernán's approval.

**Includes — O-A Link preview (FR-020, PO-10)**
- **US-01 Head metadata per route:** every route has head metadata: a title and a meta
  description in a dictionary record keyed by `AppRouteId`, in EN and ES (NFR-006); and, for a
  *shareable route* (a route of `ROUTES` with `path !== null`; CL-10), the image and image alt
  in the route table, which feed the Open Graph and Twitter tags and the canonical link of §6. The
  route table is a discriminated union, so a shareable entry without image and alt, or a route id
  without a dictionary entry, is a type error; spec 006 adds case-study routes by adding data
  only. The not-found page (`path: null`) keeps only its title, description and `noindex`, with no
  link-preview tags (OQ-005-04 (a)).
- **US-02 Tags in the pre-rendered HTML:** `npm run build --prefix frontend` writes these tags
  into each pre-rendered file (`dist/index.html`, `dist/404.html`) through the existing Helmet
  head output (ADR-0003); unfurlers do not run JavaScript, so the pre-rendered head is what they
  read (ASM-005-03). Exactly one of each tag per file, and still exactly one after hydration.
- **US-03 Open Graph image:** one image, 1200×630 px, PNG or JPEG (ASM-005-05), served from the
  site's own origin under `frontend/public/` and referenced with an absolute URL on the canonical
  origin (ASM-005-02). Source (OQ-005-01 (b)): an HTML/SVG template kept in the repo, rendered
  once to PNG with the existing Playwright (no new dependency); the PNG is committed and Hernán
  approves it visually. Style: dark background with cyan accents (`docs/ux/ui-brief.md` §8), with
  Hernán's name, role, stack and market line (H-04), no photo; alt text H-03 (OQ-005-08). Rules:
  - **Font (CL-07 (a), Hernán 2026-12-06):** one system font named explicitly in the template
    (not `system-ui`), the family the site shows today on the render machine; the template or its
    render script records the OS, the Chromium version and the font used, so a re-render is
    reproducible. No font files are added (DEBT-033 stays out).
  - **Safe area (CL-08):** all text at least 60 px from every edge and inside the central
    1200×600 band (X crops `summary_large_image` to 2:1).
  - **Approval (CL-08):** Hernán approves three renders recorded in `validation.md`: 1200×630,
    600×315 (thumbnail size) and the 2:1 crop (M evidence, ASM-005-08).
  - **Colors (CL-18):** taken from the dark-theme CSS variables of `frontend/src/styles/index.css`
    (read or imported by the render script); no new color value or hex (AGENTS.md Forbidden).
  - **Copy source (CL-11):** the render script reads H-04 from the same data constants as the
    head (no text literals in the template).
  - **Format and size (CL-06):** PNG first; if the PNG exceeds 300 KB, JPEG (quality fixed in the
    plan) (ASM-005-05).
- **US-04 Head copy in data (C-05, kept, OQ-005-06 (a)):** the home title and meta description
  move out of `App.tsx` literals into the dictionaries, and the content check
  (`frontend/src/utils/prerenderOutput.check.ts`) reads its expected values from that same source
  instead of duplicating them (spec 004 validation C-05). The home title and meta description
  live in `frontend/src/i18n/{en,es}.ts` (OQ-005-02 (b)): the pre-rendered head uses EN, and after
  hydration the tab title and meta description follow the active language; the `og:*` and
  `twitter:*` values stay EN. Copy text: §7 H-01, H-02 (OQ-005-08). AC-004-30's home copy values
  ("Full-stack Developer", "…modern web solutions.") are superseded by AC-005-02 (H-01, H-02); its
  one-of-each and `noindex` parts stay (CL-15, Spec-Anchored).
- **US-05 Content check extended:** the content check (`npm run check:prerender`, CI job
  `frontend`) asserts the tags, their values and the image file (§10 AC-005-02 … AC-005-04).

**Includes — O-B DEBT-034 root cause (mandatory, Hernán 2026-12-06)**
- **US-06 Root cause documented:** reproduce the failure on Linux (CI on the draft PR of this
  branch, or a local Linux container, ASM-005-11), establish the mechanism with evidence, explain why Windows
  passes, and classify it as a product defect (the dialog's focus behavior on Linux browsers) or
  a test defect (stub, timing or tooling). Hypotheses to test are in §8.3 F-8; none is assumed.
- **US-07 CI exception lifted:** remove the `test.fixme(!!process.env.CI, …)` from the 6 cases in
  `frontend/e2e/modals.spec.ts` ("Tab into the player, Shift+Tab back to Close, {Esc | close
  button | backdrop} closes" at 360×640 and 1280×720), fix the product or the test according to
  the root cause without weakening what the cases assert, and show them passing on the Linux CI
  `e2e` job in 3 consecutive runs, with no retries and no other skip (OQ-005-07 (a)). If the
  cause is a Playwright or Chromium limitation, the test is fixed, with evidence that the real
  behavior on Linux is correct (AC-005-13). Close DEBT-034 in `docs/roadmap.md`.
  - **CI trigger (CL-01 (a), Hernán 2026-12-06):** `ci.yml` runs only on `pull_request` into
    `main` and `push` to `main`, so the coordinator pushes the branch (main checkout) and Hernán
    opens a **draft PR** to `main` right after the first diagnostic push. No `ci.yml` change.
  - **What counts as 3 consecutive runs:** full `e2e` job runs that are green (0 failed, 0
    skipped) on a commit whose `frontend/e2e/modals.spec.ts`, `frontend/playwright.config.ts`,
    `frontend/src/hooks/useModalBehavior.ts` and `frontend/src/components/ui/VideoModal.tsx` are
    the final versions. Re-runs (`gh run rerun`) of the same commit count; a cancelled run does
    not count; any failure resets the count to 0.

**Includes — Cross-cutting**
- No regression of NFR-001 (mobile LCP, thin margin, DEBT-031), NFR-002 (initial JS budget),
  NFR-003 (axe) and the spec 004 suites; all gates green locally and on CI.
- Docs: `docs/roadmap.md` (row 005; DEBT-034 closed; DEBT-031 / DEBT-033 stay Open with the
  proposal "a later dedicated spec"; future ideas `robots.txt`, `sitemap.xml` and JSON-LD,
  OQ-005-05 (a)), `docs/traceability.md` (rows of AC-005-18), `docs/requirements/functional.md`
  FR-020 (priority Could → Should, OQ-005-09 (a)), `docs/discovery/brief.md` PO-10 moved from
  Could to Should too (docs only; CL-19 (4)), and the glossary terms of §6, added by a plan task
  (as in spec 004; ASM-005-15).

**Candidate groups (decided by Hernán 2026-12-06, OQ-005-06 (a))**
- **C-1 DEBT-033 Brand fonts — OUT (later dedicated spec):** self-host Poppins / Inter (named in `tailwind.config.ts`, never
  loaded) with `font-display` and a preload, so typography is the same on every OS. Touches every
  screen's typography and the LCP element (the hero `h1` uses `font-display`), adds font assets
  and maybe a dependency (Art. 10).
- **C-2 DEBT-031 LCP margin — OUT (later dedicated spec):** widen the 12 ms mobile LCP margin (median 2488 ms vs 2500 ms,
  bimodal runs). Strongly coupled with C-1: loading a web font for the `h1` can move LCP either
  way. This spec only requires no LCP regression (median ≤ 2500 ms, AC-005-15).
- **C-05 Head copy to data — IN:** US-04; small and inside the files this spec already touches.

**Does not include**
- ES pre-rendered routes, `/es/...` paths and `hreflang` (ASM-010; roadmap future idea).
- A custom domain; `vercel.app` stays canonical (OQ-004, "not now").
- Case-study routes and their per-route images (spec 006 adds data to the route table).
- `robots.txt`, `sitemap.xml` and JSON-LD structured data: deferred (OQ-005-05 (a)), recorded
  as roadmap future ideas, candidates for spec 006 when case-study routes exist. Today both files
  answer 404 with the not-found page (§8.3 F-3).
- `twitter:site` and `twitter:creator`: Hernán has no X account (OQ-005-03 (a)); not emitted.
- DEBT-033 (brand fonts) and DEBT-031 (LCP margin): a later dedicated spec (OQ-005-06 (a)).
- Analytics, share buttons, or any visible UI change on the page itself (the head and the image
  are the deliverables of O-A).
- Vercel project settings or DNS (Hernán only).
- Any `api/` change (ASM-005-07).

## 3. Actors and permissions
| Actor | Role in this spec | Permissions |
|---|---|---|
| Link unfurler (LinkedIn, Slack, WhatsApp, X, Facebook, messaging apps) | Fetches a shared URL without running JavaScript, reads the head tags and fetches `og:image` to build the preview card (FR-020) | Public, read-only |
| Crawler / AI tool | Reads the title and meta description of the pre-rendered HTML (FR-012 context) | Public, read-only |
| Recruiter / hiring manager (visitor) | Sees the preview card where the link is shared; in the browser, sees the tab title (EN before hydration, then the active language, OQ-005-02 (b)) | Public, read-only |
| Keyboard visitor | Uses the video dialog (UI-08); DEBT-034 protects the Shift+Tab path out of the player | Public, read-only |
| Hernán (owner) | Answered OQ-005-01 … OQ-005-11 (2026-12-06); approved the copy of §7; approves the three Open Graph image renders (US-03); authorized an early push of this branch for the Linux CI diagnosis (OQ-005-07 (a)), run by the coordinator from the main checkout, never by a subagent, and opens the draft PR to `main` (CL-01 (a)); runs the logged-in validators after merge (AC-005-08) | Full |
| CI (GitHub Actions) | Runs the content check in `frontend` and the e2e suite in the non-required `e2e` job (Linux, Chromium) on the draft PR and on `main` | Read-only token (spec 000) |

No new roles or API permissions (`docs/requirements/roles-permissions.md` unchanged).

## 4. Flows
### 4.1 Main flow
1. A developer runs `npm run build --prefix frontend` (locally, on CI or on Vercel).
2. The pre-render step renders each route of the route table; each route's head metadata goes
   through Helmet into the head output, and the step writes it before `</head>` of the route's
   file (`frontend/src/prerender.ts`, `frontend/src/utils/prerenderTemplate.ts`).
3. The Open Graph image is copied from `frontend/public/` to `dist/` by Vite unchanged.
4. The content check asserts the tags, values and image (AC-005-02 … AC-005-04); CI fails if any
   is missing, duplicated or wrong.
5. Vercel deploys `dist/`. Someone shares `https://portfolio-hernan-cardona.vercel.app/`.
6. The unfurler fetches `/`, gets the pre-rendered `index.html` (200), reads `og:title`,
   `og:description`, `og:url`, `og:image` and `twitter:card`, fetches the absolute `og:image`
   URL (200, `image/png` or `image/jpeg`) and shows a card with image, title and description.
7. A visitor who opens the link sees the same page as today; after hydration the head still has
   exactly one of each tag.

### 4.2 Alternative flows
- **A1 Stored ES language or a language switch:** the pre-rendered head is EN (ASM-010). After
  hydration the tab title and meta description follow the active language from the dictionaries,
  also when the visitor switches language (OQ-005-02 (b)); the Open Graph, Twitter and canonical
  tags stay EN and unchanged (unfurlers never see the ES state).
- **A2 Shared URL with a query or hash** (`/?utm_source=…`, `/#portfolio`): Vercel serves the
  same `index.html`; `og:url` stays the canonical `https://portfolio-hernan-cardona.vercel.app/`
  without query or hash.
- **A3 Unknown path shared** (`/does-not-exist`): Vercel serves `404.html` with HTTP 404 and
  `noindex` (spec 004). Its head has only title, description and `noindex`, no link-preview tags
  and no canonical link (OQ-005-04 (a)); unfurlers show a plain link at most.
- **A4 Unfurler cache:** a platform that cached the old preview (no image) keeps it until it
  re-scrapes; Hernán forces a re-scrape in the platform's inspector after merge (ASM-005-12).
- **A5 Vercel preview deployment:** the head points `og:url` and `og:image` to the production
  origin (ASM-005-02); previews are behind Vercel Authentication anyway (MEMORY), so the
  validator check is done on production after merge (AC-005-08).
- **A6 DEBT-034, product defect found:** the dialog's focus behavior is fixed in product code
  (`useModalBehavior` or `VideoModal`), with a test that fails before the fix (red first) and a
  mutation check, both run on Linux (CI or the container); the 6 cases keep their assertions.
- **A7 DEBT-034, test defect found:** the test (stub, waits or helpers) is fixed so that it
  observes the same user-visible behavior; the change is justified by the documented mechanism,
  and the product behavior on Linux is shown correct by evidence (AC-005-13).

### 4.3 Error flows
- **E1 Missing metadata:** a route in the route table without its head metadata → the type check
  (`npm run typecheck --prefix frontend`) fails.
- **E2 Missing or wrong image:** the referenced image is absent from `dist/`, has other
  dimensions or another format → the content check fails, naming the file.
- **E3 Duplicate or missing tag:** a pre-rendered file has 0 or more than 1 of a required tag →
  the content check fails, naming the route and the tag.
- **E4 Relative or wrong-origin URL:** `og:url` or `og:image` is not an absolute `https` URL on
  the canonical origin → the content check fails.
- **E5 DEBT-034 not solved within the 3-cycle limit** (a cycle = one fix attempt verified on
  Linux, not each diagnostic CI run): the implementer stops and escalates to Hernán (GENESIS
  supreme law 8); the `test.fixme` is not removed by weakening the assertion, adding retries or
  skipping by another mechanism (OQ-005-07 (a)). The O-B stall rule of §2 applies (CL-02 (a)).

## 5. Applicable business rules
- **BR-006 (positioning):** the title, description, image text and image alt state only facts
  that match the GitHub profile README (`hervid2/hervid2`, checked 2026-12-06): role "Full Stack
  Developer"; stack "TypeScript · React/Next.js · Node.js/NestJS · PostgreSQL · Java/Spring Boot ·
  AWS"; "Girón, Santander, Colombia · Remote (US, Canada, LATAM) · UTC-5". Example of a violation
  found: the current home title says "Full-stack Developer" while the README and the hero
  (`hero.role`) say "Full Stack Developer" (§8.3 F-2; ASM-004-10 froze the title until this spec).
- **BR-001 (language):** pre-rendered HTML is EN (ASM-010). Any ES head copy applies only after
  hydration (OQ-005-02).
- **BR-007 (third-party data):** the OG image and the head copy name no client person; the
  testimonial (spec 008) is not used here.

## 6. Data
**Affected entities:** the route table (`AppRoute` in `frontend/src/data/routes.ts`, a
discriminated union on shareable vs not) and the dictionaries (`frontend/src/i18n/{en,es}.ts`,
typed by `AppDictionary`): a record keyed by `AppRouteId` with the title and description in EN
and ES (OQ-005-02 (b), CL-10). *Shareable route* = a route with `path !== null`. The plan fixes
names and files.

**New data per route (head metadata), proposal; the plan fixes names:**
| Field | Tag(s) it feeds | Required for | Validation |
|---|---|---|---|
| title (dictionary, keyed by `AppRouteId`) | `<title>` (active language after hydration), `og:title` (EN) | every route | Non-empty; BR-006; ≤ 60 chars (`string.length` on NFC text) |
| description (dictionary, keyed by `AppRouteId`) | `<meta name="description">` (active language after hydration), `og:description` (EN) | every route | Non-empty; BR-006; ≤ 160 chars (`string.length` on NFC text) |
| path | `og:url` and `<link rel="canonical">` (absolute, canonical origin + path) | shareable routes | Matches the route's `path`; no query or hash |
| image (route table) | `og:image`, `og:image:width`, `og:image:height` | shareable routes | Absolute `https` URL on the canonical origin; file exists; 1200×630; PNG or JPEG; ≤ 300 KB |
| image alt (route table → EN constant in `frontend/src/data/`, ASM-005-16) | `og:image:alt` (EN) | shareable routes | Non-empty; BR-006; ≤ 160 chars |
| robots | `<meta name="robots">` | not-found page (`noindex`, existing) | Exactly `noindex` on `404.html`, absent on `index.html` |

**Attributes (CL-12):** `og:*` tags are `<meta property="og:…">` (Facebook ignores `name`);
`twitter:card` is `<meta name="twitter:card">`; the canonical is `<link rel="canonical">`.

**Fixed values (OQ-005-03 (a), OQ-005-05 (a), 2026-12-06):** `twitter:card` =
`summary_large_image`; `og:type` = `website`; `og:site_name` = H-05 (`HERO_NAME`); `og:locale` =
`en_US`; `og:image:width` = `1200`; `og:image:height` = `630`. No `twitter:site`,
`twitter:creator` or other `twitter:*` tags: X reads title, description and image from `og:*`
(ASM-005-14).

**Canonical origin (ASM-005-02):** `https://portfolio-hernan-cardona.vercel.app` (OQ-004,
MEMORY), one constant in code, not an environment variable.

**Assets:** one new file under `frontend/public/` (name and folder fixed by the plan, e.g.
`frontend/public/og-image.png`). No migrations. No `api/` data.

**Proposed glossary terms** (added to `docs/glossary.md` by a plan task, as in spec 004;
identifiers fixed by the plan; ASM-005-15):
- *Shareable route* — a route of the route table with `path !== null`; it gets the link-preview
  tags and the canonical link (the not-found page is not shareable).
- *Head metadata* — the per-route title, meta description and link-preview tags written into
  the route's pre-rendered HTML head.
- *Open Graph image* — the 1200×630 image a link unfurler shows in the preview card of a shared
  route (`og:image`).

## 7. Interface
No visible change to any screen of the page (UI-01 … UI-09). The deliverables are the head tags
and the Open Graph image as rendered by unfurlers.

**Preview card (rendered by each platform, not by the site):** image (US-03) + title + description
+ domain. Both themes: N/A — the card is drawn by the platform; the image has one fixed design
(ui-brief §8: dark/cyan; no theme variant, OQ-005-01). Mobile: the same card in the platforms'
mobile apps; checked in AC-005-08.

**Key copy (approved by Hernán 2026-12-06, OQ-005-08; checked against the README for BR-006 by
the coordinator).** Limits: title ≤ 60 chars, description and alt ≤ 160 chars. "EE. UU." is
used in the ES description to stay within 160 chars (the site elsewhere says "Estados Unidos").

| Key | Use | EN | ES |
|---|---|---|---|
| H-01 | Home `<title>` (and `og:title`, EN) | "Hernán David Cardona \| Full Stack Developer" (43 chars; replaces "… \| Full-stack Developer", §5) | "Hernán David Cardona \| Desarrollador Full Stack" (47 chars; after hydration) |
| H-02 | Home meta description (and `og:description`, EN) | "Full Stack Developer building web apps end to end, with client work in production. Open to remote roles in the US, Canada and LATAM. Girón, Colombia (UTC-5)." (157 chars) | "Desarrollador Full Stack: apps web de punta a punta, con cliente en producción. Roles remotos en EE. UU., Canadá y LATAM. Girón, Colombia (UTC-5)." (146 chars; after hydration) |
| H-03 | Open Graph image alt (`og:image:alt`); EN constant in `frontend/src/data/` (CL-09 (a), ASM-005-16) | "Hernán David Cardona, Full Stack Developer. TypeScript · React/Next.js · Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS. Remote: US, Canada and LATAM." (156 chars; the image text) | N/A — tag is EN only (ASM-005-01) |
| H-04 | Text drawn inside the Open Graph image, four lines, no photo | "Hernán David Cardona" / "Full Stack Developer" / "TypeScript · React/Next.js · Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS" / "Remote · US, Canada and LATAM · UTC-5" | N/A — one EN image (ASM-005-04) |
| H-05 | `og:site_name`; reuses `HERO_NAME` (`HeroIntro.tsx`, CL-09 (a)) | "Hernán David Cardona" | N/A — tag is EN only (ASM-005-01) |
| NF-01, NF-03 | Not-found title and description (existing, spec 004) | unchanged | unchanged |

**States:** N/A — static tags and a static image; no loading, empty or error state is visible to
the visitor.

## 8. Integrations and contracts
### 8.1 External systems
- **Link unfurlers** read the Open Graph protocol (`og:*` properties) and the X card markup
  (`twitter:*`); only `twitter:card` is emitted, and X falls back to `og:*` for title,
  description and image (ASM-005-14, confirmed in the plan against the platforms' current docs,
  Art. 14). Platform caches apply (ASM-005-12).
- **Validators** (AC-005-08, OQ-005-10 (a)): LinkedIn Post Inspector, run by Hernán with his own
  session, plus one public validator that needs no login, named in the plan. X's public Card
  Validator no longer shows previews, so X is not a validator here (ASM-005-14).
- **GitHub Actions `e2e` job** (Linux, `ubuntu-latest`, Playwright 1.65.1 Chromium): the
  environment where DEBT-034 reproduces. `ci.yml` triggers only on `pull_request` into `main`
  and `push` to `main`, with `cancel-in-progress`. Hernán authorized an early push of this branch
  (OQ-005-07 (a)); the coordinator pushes from the main checkout, never a subagent, and Hernán
  opens a draft PR to `main` after the first push (CL-01 (a)); run counting per US-07.

### 8.2 Internal contracts
- **Route table → pre-render:** `ROUTES` stays the single list of routes (ADR-0003); image and
  alt are part of each shareable entry; title and description are keyed by `AppRouteId` in the
  dictionaries (CL-10).
- **Helmet head output:** `readHead` in `frontend/src/entry-server.tsx` returns only
  `helmet.title` + `helmet.meta` today (§8.3 F-4). The `<link rel="canonical">` is kept
  (OQ-005-05 (a)), so `helmet.link` must be added to the head output and to the content check.
- **Content check:** `prerenderOutput.check.ts` `EXPECTED_HEAD` reads the same source as the
  components (US-04).

### 8.3 Facts found while specifying (for the plan)
- **F-1 Production head today** (`curl https://portfolio-hernan-cardona.vercel.app/`,
  2026-12-06): `<meta charset>`, `<meta name="viewport">`, the favicon and stylesheet links,
  `<title data-rh="true">Hernán David Cardona | Full-stack Developer</title>` and one
  `<meta data-rh="true" name="description" …>`. No `og:*`, no `twitter:*`, no canonical link.
- **F-2 Title drift (BR-006):** "Full-stack" in the title vs "Full Stack Developer" in the README
  heading, the README banner alt and `enDictionary.hero.role`.
- **F-3 robots.txt / sitemap.xml:** both return 404 with the not-found page in production
  (2026-12-06). Crawlers treat a 404 `robots.txt` as "allow all".
- **F-4 Head pipeline:** `entry-server.tsx` `readHead` = `helmet.title.toString() +
  helmet.meta.toString()`; `injectRoute` inserts it before `</head>`. `App.tsx` sets title and
  description literals (`META_DESCRIPTION`); `NotFoundPage.tsx` sets title, description and
  `robots noindex` from `dictionary.notFound`. `prerenderOutput.check.ts` duplicates the home
  literals in `HOME_TITLE` / `HOME_DESCRIPTION` (C-05).
- **F-5 Existing images:** `frontend/public/assets/images/` has `profile/profile-photo.webp` and
  four project screenshots (three `.webp`, one `.png`). WebP is not accepted as `og:image` by
  every unfurler (ASM-005-05), so none can be used as-is. The README banner
  (`hervid2/hervid2/banner.jpg`) is 1584×396 (4:1), not 1.91:1; reusing it needs a crop or a
  re-layout.
- **F-6 Tooling already present:** `@playwright/test` 1.65.1 (dev) can render an HTML/SVG
  template to a 1200×630 PNG with no new dependency (one option of OQ-005-01). Docker 29.7.2 is
  installed on the development machine (a local Linux reproduction of DEBT-034 is possible, e.g.
  with the Playwright Linux image of the same version; plan checks the image tag).
- **F-7 Fonts:** `tailwind.config.ts` names Poppins (`font-display`) and Inter (`font-body`);
  no `@font-face` or font link exists (DEBT-033), so `Poppins, system-ui` renders Segoe UI on
  Windows and DejaVu Sans on Linux. The image therefore uses an explicitly named system font
  (US-03, CL-07 (a)).
- **F-8 DEBT-034 facts and hypotheses (none assumed):**
  - Facts: the dialog's focusable order is Close, then the player `iframe`
    (`useModalBehavior` `FOCUSABLE_SELECTOR` includes `iframe`). The test stubs
    `https://www.youtube-nocookie.com/embed/**` with a cross-origin page holding two buttons
    (`PLAYER_STUB_HTML`). It presses Tab from Close, checks `document.activeElement` is the
    `IFRAME`, presses Shift+Tab and expects Close focused (`toBeFocused`, auto-retry). On CI run
    47689943362 it failed with "Received: inactive" (2 failed, then 4 on rerun); it passes on
    Windows locally and in the manual pass with real YouTube. Playwright `retries: 0`,
    `workers: 1`. The iframe has `autoplay=1`.
  - H-a (test timing): the iframe element can be the page's `activeElement` before the stub
    document has loaded or before focus reaches a control inside it, so Shift+Tab is handled in a
    different state on a slower runner.
  - H-b (tooling): keyboard input routed to an out-of-process cross-origin frame in headless
    Chromium on Linux behaves differently (e.g. the Shift modifier, or focus traversal out of the
    frame), so the page never receives focus back.
  - H-c (product): something in the dialog (the `focusin` redirect, the `keydown` wrap, the
    open animation, autoplay) moves focus away on Linux; a real keyboard user on Linux would see
    it too.
  - H-d (environment): page or window focus state of the headless browser on the runner
    (font metrics differ too, DEBT-033) changes the result.
- **F-9 NFR-001 margin:** median 2488 ms (12 ms margin), runs bimodal (≈ 2.05 s / ≈ 2.50 s),
  method in `specs/004-routing-prerender/baseline.md` §7. Extra `<meta>` tags add bytes to the
  HTML but no render-blocking resource; the image is not fetched by the page.

## 9. Applicable non-functional requirements
| NFR | How it applies here |
|---|---|
| NFR-001 | No regression: median mobile LCP ≤ 2500 ms, CLS ≤ 0.1, LCP element the hero `h1`, with the spec 004 §7 method and the A/B decision rule of AC-005-15; widening the 12 ms margin is DEBT-031, out of scope, flagged at G-Plan as the thin-margin risk (retro H-8) |
| NFR-002 | Head copy in data must not push the initial JS over the 106 280 B gzip budget (AC-005-16) |
| NFR-003 | axe stays at 0 serious / critical on `/` and the not-found page; the video dialog keyboard path is covered on CI again (O-B) |
| NFR-005 | Pre-rendered head and primary text checked by the content check (extended, US-05) |
| NFR-006 | Any ES head copy has identical keys in EN and ES, enforced by types |
| NFR-007 | Every AC has ≥ 1 test, except the M ACs (ASM-005-08); CI `frontend`, `api` green and `e2e` green with 0 skipped cases from DEBT-034 |
| NFR-008 | Strict TS, JSDoc, ≤ 100 chars per line, ≤ 40 lines per function |

## 10. Acceptance criteria
Verification types: **U** unit (Vitest), **C** component (Testing Library), **B** build or CI
script (content check after `npm run build`), **E** e2e (Playwright on `npm run build` +
`npm run preview`, never `dev`), **M** recorded evidence in `validation.md` (ASM-005-08). "Built
site" = output of `npm run build --prefix frontend`. Measurements follow the deterministic rule
(fresh browser context, fixed viewport, fixed path and waits) or a range over ≥ 3 runs.

### O-A Link preview
- **AC-005-01** (U + typecheck) — Given the route table and the dictionaries, when they are read
  by a unit test, then every route id has a title and description in EN and ES, and every
  shareable route (`path !== null`) has image and image alt; and when `npm run typecheck --prefix
  frontend` compiles a `.test.ts` fixture, then a shareable entry without image or alt is a type
  error caught by `// @ts-expect-error` (precedent: `src/data/projects.test.ts`).
- **AC-005-02** (B) — Given the built site, when `dist/index.html` is read, then it has exactly
  one `<title>`, one `<meta name="description">`, one `<link rel="canonical">`, one
  `<meta name="twitter:card">` and one `<meta property=…>` each of `og:title`, `og:description`, `og:url`, `og:type`, `og:site_name`, `og:locale`, `og:image`,
  `og:image:alt`, `og:image:width` and `og:image:height`, with the EN values
  approved in §7 (H-01 … H-03, H-05); `og:url` and the canonical `href` are
  `https://portfolio-hernan-cardona.vercel.app/`; `og:image` is an absolute
  `https://portfolio-hernan-cardona.vercel.app/…` URL; `og:type` is `website`, `og:locale` is
  `en_US`, `og:image:width` is `1200`, `og:image:height` is `630`, `twitter:card` is
  `summary_large_image`; there is no `twitter:site`, no `twitter:creator` and no `noindex`. These
  values supersede AC-004-30's home title and description (CL-15).
- **AC-005-03** (B) — Given the built site, when the file that `og:image` points to is read from
  `dist/`, then it exists, it is PNG or JPEG by its file signature, its dimensions are exactly
  1200×630 px (read from the file header by hand-written code, no new dependency) and its size
  is ≤ 300 KB (ASM-005-05).
- **AC-005-04** (B) — Given the built site, when `dist/404.html` is read, then it has exactly one
  `<title>` (NF-01 EN), one meta description (NF-03 EN) and `<meta name="robots"
  content="noindex">`, and it matches none of `meta[property^="og:"]`, `meta[name^="og:"]`,
  `meta[name^="twitter:"]` and `link[rel="canonical"]` (OQ-005-04 (a), CL-12).
- **AC-005-05** (E) — Given `/` opened in a fresh context with no stored language and with stored
  ES, when the page has hydrated (and again after the visitor switches language), then
  `document.head` has exactly one of each tag of AC-005-02, the `og:*`, `twitter:*` and canonical
  values equal the pre-rendered EN ones, and the `<title>` and meta description are the H-01 /
  H-02 copy of the active language (OQ-005-02 (b)); the path of `og:image`, fetched from the
  preview origin, answers 200 with `image/png` (or `image/jpeg`) (CL-13); and with
  `/?utm_source=test#portfolio` opened, `og:url` and the canonical `href` still equal
  `https://portfolio-hernan-cardona.vercel.app/` (A2, CL-17).
- **AC-005-06** (U) — Given the source, when the home head copy is looked up, then `App.tsx` has
  no title or description literal, and the content check's expected values are imported from the
  same dictionary entry the component uses (C-05, kept, OQ-005-06 (a)).
- **AC-005-07** (U) — Given the head copy and the image constants, when they are compared with
  BR-006, then: the EN title contains `enDictionary.hero.role` ("Full Stack Developer") and the
  ES title contains `esDictionary.hero.role` ("Desarrollador Full Stack"); H-03 contains the role
  and the README stack string verbatim (U+00B7 middle dots); the H-04 constants the render script
  reads are role = `hero.role`, stack = the README stack string, market = "US, Canada and LATAM"
  (CL-11); no copy, template included, contains "Full-stack"; and every route's title is ≤ 60 and
  description ≤ 160 in EN and ES, and H-03 ≤ 160, counted as `string.length` on NFC text
  (CL-16).
- **AC-005-08** (M) — Given production after merge (`https://portfolio-hernan-cardona.vercel.app/`)
  and the validators of OQ-005-10 (a), when the home URL is inspected after a re-scrape in each
  inspector (ASM-005-12), then each validator shows the approved image, title and description,
  with no missing-tag warning for the FR-020 tags; screenshots or result text are recorded in
  `validation.md`. Last G-Merge item (§2).
- **AC-005-09** (B) — Given the built site, when `dist/index.html` and `dist/404.html` are read,
  then each has exactly one `<meta charset>`, one `<meta name="viewport">` and the existing
  favicon link, i.e. the new tags did not duplicate or drop the static head (regression of
  AC-004-30).

### O-B DEBT-034
- **AC-005-10** (M) — Given the failing case reproduced on Linux (a CI run on this branch or a
  local Linux container with the CI Playwright and Chromium versions), when the diagnosis ends,
  then `specs/005-link-preview-seo/debt-034.md`, linked from `validation.md` (OQ-005-11 (a)),
  records the root cause: reproduction command and
  environment, the mechanism with evidence (trace, logs or a minimal probe), which hypothesis of
  §8.3 F-8 held (or a new one), why Windows passes, and the classification product or test.
- **AC-005-11** (B) — Given the e2e folder, when
  `grep -rnE "\.(fixme|skip)\(|process\.env\.CI" frontend/e2e` runs, then it prints nothing
  (on `94bee32` it matches only `modals.spec.ts:236-237`), and `frontend/playwright.config.ts`
  has the literal `retries: 0` with no `process.env.CI` on that line (CL-04).
- **AC-005-12** (E, Linux CI) — Given the branch pushed by the coordinator and Hernán's draft PR
  to `main` (CL-01 (a)), when the CI `e2e` job runs, then the 6 cases "AC-004-18 Tab into the player, Shift+Tab back to Close, {Esc | close
  button | backdrop} closes" at 360×640 and 1280×720 run and pass, the job reports 0 skipped
  tests over the whole job, Playwright `retries` is 0, and this holds in 3 consecutive runs as
  defined in US-07 (final code of the four files; re-runs of one commit count; cancelled runs do
  not; any failure resets the count), each run id recorded in `validation.md`.
- **AC-005-13** (E + M) — Given the fix, when the 6 cases are read and run, then each still
  asserts that Tab from Close enters the player, that Shift+Tab from the player puts focus on
  Close, and that the close method returns focus to the trigger; if the root cause is a product
  defect, a test that fails on the pre-fix code is shown red first **on Linux** and a mutation
  (revert of the fix) turns it red again **on Linux** (CI run id or container command recorded);
  if it is a test defect, `validation.md` records Linux evidence that the product is correct:
  the **original** case (pre-change test code) passes in **headed** Chromium on Linux (e.g.
  `xvfb-run` in the Playwright 1.65.1 Linux image), or a trace / CDP probe with real key events
  shows focus returning to Close (CL-03).
- **AC-005-14** (M, Windows, real YouTube) — Given production after merge, when Hernán (or the
  agent he authorizes) opens a video dialog with the real YouTube player by keyboard at 360 and
  1280 px on Windows, then Tab enters the player, Shift+Tab returns to Close and Esc closes the
  dialog with focus on the trigger (manual regression pass, as in spec 004; not Linux evidence).
  Last G-Merge item (§2).

### Cross-cutting
- **AC-005-15** (M) — Given the built site on `npm run preview`, when Lighthouse 12.8.2 mobile
  runs 5 times with the spec 004 §7 method on a quiet machine, then the median LCP is ≤ 2500 ms,
  median CLS ≤ 0.1 and the LCP element is the hero `h1` in 5 / 5. **Decision rule (CL-05 (a),
  Hernán 2026-12-06):** if the median exceeds 2500 ms, 5 runs of `main` and 5 of the branch are
  measured in the same session on a quiet machine (A/B, same method); if `main` also fails, both
  numbers go to Hernán (not approved alone); if only the branch fails, it is a regression and is
  fixed. The margin itself is DEBT-031 (out of scope), flagged at G-Plan.
- **AC-005-16** (B) — Given the built site, when the content check runs, then the initial JS
  stays within the NFR-002 budget (106 280 B gzip) and the lazy section chunks stay out of the
  initial load (AC-004-16 regression).
- **AC-005-17** (E) — Given the built site, when the existing axe, hydration, not-found,
  contrast, first-paint and modals suites run, then all pass with 0 serious or critical axe
  violations.
- **AC-005-18** (B) — Given the branch before G-Merge, when `docs/roadmap.md`,
  `docs/traceability.md` and `docs/requirements/functional.md` are read, then DEBT-034 is Closed
  with the root cause and commit, DEBT-031 / DEBT-033 stay Open pointing to a later dedicated
  spec, `robots.txt` / `sitemap.xml` / JSON-LD are listed as future ideas, FR-020 shows priority
  Should (OQ-005-09 (a)) and `docs/discovery/brief.md` lists PO-10 under Should; and in
  `docs/traceability.md` the FR-020 row maps to AC-005-01 … AC-005-09, the NFR-003 row adds
  AC-005-10 … AC-005-14 (next to AC-004-18) and AC-005-17, the NFR-001 row adds AC-005-15, the
  NFR-002 row adds AC-005-16, and the FR-012 row notes that AC-004-30's home copy is superseded by
  AC-005-02 (CL-14, CL-15).
- **AC-005-19** (B) — Given each task's commit, when `npm run format:check`, `lint`, `typecheck`,
  `test`, `build` and `check:prerender` run with `--prefix frontend`, then all pass, and the
  final CI run on the PR has `frontend`, `api` and `e2e` green.

### Candidate (decided 2026-12-06, OQ-005-06 (a))
- **AC-005-20** — Retired (C-1 DEBT-033 out of scope; later dedicated spec; ASM-005-13).
- **AC-005-21** — Retired (C-2 DEBT-031 out of scope; later dedicated spec; ASM-005-13).

## 11. Assumptions and open questions
| ID | Type | Statement | Owner | Status |
|---|---|---|---|---|
| ASM-005-01 | ASM | Pre-rendered HTML is EN only (ASM-010); link-preview tags are EN; `og:locale` is `en_US` (OQ-005-05 (a)) | human | Confirmed (ASM-010, 2026-11-26) |
| ASM-005-02 | ASM | The canonical origin is `https://portfolio-hernan-cardona.vercel.app` (OQ-004 "not now"); `og:url` and `og:image` use it as a code constant on every build, including Vercel previews; a shared preview link shows the production card | agent | Confirmed (Hernán, 2026-12-06, clarify) |
| ASM-005-03 | ASM | The design does not rely on JavaScript for previews: unfurlers read the pre-rendered head only | agent | Confirmed (Hernán, 2026-12-06, clarify) |
| ASM-005-04 | ASM | One Open Graph image for every shareable route in this spec (only `/` today), EN text only; spec 006 may add per-case-study images through the route table | agent | Confirmed (Hernán, 2026-12-06, clarify) |
| ASM-005-05 | ASM | The image is PNG first, JPEG (quality fixed in the plan) if the PNG exceeds the cap; not WebP; 1200×630; ≤ 300 KB (WhatsApp drops larger previews; the plan confirms against current platform docs, Art. 14) (CL-06) | agent | Confirmed (Hernán, 2026-12-06, clarify), amended |
| ASM-005-06 | ASM | No new dependency, runtime or dev: `react-helmet-async`, the ADR-0003 pipeline and the existing Playwright stay; the PNG / JPEG signature and dimension check (AC-005-03) is hand-written (CL-19 (1)) | agent | Confirmed (Hernán, 2026-12-06, clarify), amended |
| ASM-005-07 | ASM | No `api/` change, so no droplet deploy and no droplet item at G-Merge; Vercel auto-deploys the frontend | agent | Confirmed (Hernán, 2026-12-06, clarify) |
| ASM-005-08 | ASM | M ACs (AC-005-08, 10, 13 part, 14, 15) are an accepted exception to "every AC has ≥ 1 automated test", as ASM-004-16: production validators, timing and a diagnosis cannot be CI-gated; evidence goes in `validation.md` | human | Confirmed (Hernán, Round 2 (a), 2026-12-06) |
| ASM-005-09 | ASM | Vercel settings unchanged; no `vercel.json` needed (static file in `public/`, copied to `dist/` by Vite; existing 404 handling; verified: no `vercel.json` in the repo) | agent | Confirmed (Hernán, 2026-12-06, clarify) |
| ASM-005-10 | ASM | e2e stays Chromium only at 360×640 and 1280×720 (ASM-004-07) | human | Confirmed (OQ-004-19 (b)) |
| ASM-005-11 | ASM | DEBT-034 diagnosis runs on Linux: pushed-branch CI runs (early push authorized; the coordinator pushes from the main checkout, never a subagent) or a local Docker container with the same Playwright version (Docker 29.7.2 present, §8.3 F-6); the plan picks and records the environment | human | Confirmed (Hernán, OQ-005-07 (a), 2026-12-06) |
| ASM-005-12 | ASM | Platforms cache previews; AC-005-08 includes a re-scrape in each inspector before the result is recorded | agent | Confirmed (Hernán, 2026-12-06, clarify) |
| ASM-005-13 | ASM | AC ids of a candidate group dropped at G-Spec are marked "Retired", not renumbered (as ASM-004-12) | agent | Applied (AC-005-20, AC-005-21 retired, 2026-12-06) |
| ASM-005-14 | ASM | With only `twitter:card` emitted, X builds the large-image card from `og:title`, `og:description` and `og:image`; the plan confirms this against X's current card docs (Art. 14) and adds `twitter:*` equivalents only if the docs require them. X's public Card Validator no longer shows previews, so this is confirmed from the docs (optionally a real post), and AC-005-08 does not need X | agent | Confirmed (Hernán, 2026-12-06, clarify) |
| ASM-005-15 | ASM | The glossary terms of §6 are added to `docs/glossary.md` by a plan task (a file outside the spec needs approval), as in spec 004 | human | Confirmed (Hernán via coordinator, 2026-12-06) |
| ASM-005-16 | ASM | H-03 (`og:image:alt`) is an EN-only constant in `frontend/src/data/`, an exception to Constitution Title II ("every user-visible string is a `{ en; es }` pair or comes from a typed dictionary"), justified by ASM-010: link-preview tags are EN only and no page text shows it. H-05 reuses `HERO_NAME` (a proper name, no translation) | human | Confirmed (Hernán, CL-09 (a), 2026-12-06) |
| OQ-005-01 | OQ | Open Graph image: (a) Hernán supplies a finished 1200×630 PNG/JPEG; (b) an HTML/SVG template in the repo rendered once to PNG with the existing Playwright (no new dependency), committed, Hernán approves the result; (c) crop / re-layout of the README banner (1584×396); (d) generated at build time per route (needs a new dependency, e.g. an SVG-to-PNG library) | Hernán | Resolved 2026-12-06, Hernán: (b); style dark background with cyan, name, role and stack; PNG committed, approved visually by Hernán |
| OQ-005-02 | OQ | Head copy language: (a) EN only, static (ASM-010); (b) EN in the pre-rendered head, and the tab title + meta description switch to ES after hydration from the dictionary (as the not-found page already does); `og:*` / `twitter:*` stay EN in both | Hernán | Resolved 2026-12-06, Hernán: (b); title and meta description in `i18n/{en,es}.ts` |
| OQ-005-03 | OQ | `twitter:card`: (a) `summary_large_image`; (b) `summary`. And whether `twitter:site` / `twitter:creator` are set (no X handle is known; recommended: omitted) | Hernán | Resolved 2026-12-06, Hernán: (a) `summary_large_image`; no X account, so no `twitter:site` / `twitter:creator` |
| OQ-005-04 | OQ | Not-found page head: (a) title + description + `noindex` only, no link-preview tags; (b) the same Open Graph image and tags as home with its own title | Hernán | Resolved 2026-12-06, Hernán: (a) |
| OQ-005-05 | OQ | Extra tags beyond FR-020: (a) FR-020 set + `og:type`, `og:site_name`, `og:locale`, `og:image:alt`, `og:image:width` / `height` and `<link rel="canonical">` (needs `helmet.link` in the head output); (b) (a) + `robots.txt` and `sitemap.xml`; (c) (b) + JSON-LD `Person`; (d) the FR-020 set only | Hernán | Resolved 2026-12-06, Hernán: (a); `robots.txt`, `sitemap.xml`, JSON-LD deferred as roadmap future ideas (spec 006 candidates) |
| OQ-005-06 | OQ | Candidate scope: (a) C-05 in, DEBT-033 + DEBT-031 out to a dedicated later spec (fonts touch every screen and the LCP element; AC-005-15 still guards LCP); (b) C-05 + DEBT-033 + DEBT-031 in; (c) none of the three | Hernán | Resolved 2026-12-06, Hernán: (a); AC-005-20, AC-005-21 retired; LCP no-regression only (AC-005-15) |
| OQ-005-07 | OQ | DEBT-034 acceptance: number of consecutive green Linux CI runs (recommended 3); approval to push this branch early for diagnostic CI runs; what happens if the cause is a Playwright / Chromium limitation outside the product (recommended: fix or work around in the test with documented evidence that the product is correct, AC-005-13; never retries or another skip) | Hernán | Resolved 2026-12-06, Hernán: (a); 3 consecutive green runs, no retries, no other skip; early push authorized (coordinator, main checkout); local Docker reproduction allowed |
| OQ-005-08 | OQ | Copy text H-01 … H-04 (EN, and ES for H-01 / H-02 if OQ-005-02 (b)), including fixing "Full-stack" → "Full Stack" (BR-006, §8.3 F-2) and length limits (agent proposal for Round 2: title ≤ 60 chars, description ≤ 160 chars) | Hernán | Resolved 2026-12-06, Hernán: H-01 (a), H-02 (b) impact, H-03 = image text, H-04 (b) four lines without photo, H-05 "Hernán David Cardona"; text in §7 |
| OQ-005-09 | OQ | FR-020 priority: `functional.md` says Could (brief PO-10: Could), the roadmap says Should. Align FR-020 to Should? | Hernán | Resolved 2026-12-06, Hernán: (a) Should; a plan task updates `functional.md` (and the brief PO-10 if needed) |
| OQ-005-10 | OQ | Validators for AC-005-08: LinkedIn Post Inspector (main recruiter channel, needs Hernán's login) plus one public, no-login validator named in the plan; X and Facebook optional | Hernán | Resolved 2026-12-06, Hernán: (a) LinkedIn Post Inspector (Hernán's session) + one public no-login validator named in the plan |
| OQ-005-11 | OQ | Where the DEBT-034 root-cause record lives: a section of `validation.md` or a separate `specs/005-link-preview-seo/debt-034.md` (recommended: a separate file referenced from `validation.md`) | Hernán | Resolved 2026-12-06, Hernán: (a) `specs/005-link-preview-seo/debt-034.md`, linked from `validation.md` |

## 12. Change log
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-06 | Initial draft (Status: Draft) from roadmap row 005, FR-020, PO-10, BR-006, ADR-0003, spec 004 (spec, plan, validation C-05), DEBT-031 / DEBT-033 / DEBT-034 and the production head (`curl`, 2026-12-06). Mandatory DEBT-034 objective per Hernán (2026-12-06). OQ-005-01 … OQ-005-11 open for Round 1 / Round 2 | — |
| 0.2 | 2026-12-06 | Round 1 answers applied: OQ-005-01 … OQ-005-07 resolved (Hernán, every recommended option). Open Graph image from a repo template rendered once with Playwright; head title / description follow the active language after hydration; `summary_large_image`, no `twitter:site` / `twitter:creator`; 404 without preview tags; extra `og:*` tags and canonical link; `robots.txt` / `sitemap.xml` / JSON-LD deferred; C-05 in, DEBT-033 / DEBT-031 out (AC-005-20, AC-005-21 retired); DEBT-034 accepted after 3 consecutive green Linux CI runs, early push authorized. New ASM-005-14, ASM-005-15; glossary terms moved to a plan task. OQ-005-08 … OQ-005-11 and ASM-005-08 open for Round 2 | — |
| 0.3 | 2026-12-06 | Round 2 answers applied (Hernán, every recommended option; copy checked against the README for BR-006 by the coordinator): OQ-005-08 copy H-01 … H-05 fixed in §7; OQ-005-09 FR-020 → Should (plan task); OQ-005-10 LinkedIn Post Inspector + one public no-login validator; OQ-005-11 root cause in `debt-034.md`; ASM-005-08 Confirmed. No OQ open; ready for /sdd-clarify | — |
| 0.4 | 2026-12-06 | Clarifications CL-01 … CL-19 applied (reviewer's 15 edits; Round 3, Hernán, every recommended option): CI runs via the coordinator's push + Hernán's draft PR, run-count rule (CL-01); O-B stall rule and cycle definition (CL-02, CL-19); Linux red-first / mutation / headed evidence, AC-005-14 labelled Windows (CL-03); repo-wide skip grep, literal `retries: 0` (CL-04); LCP A/B decision rule, DEBT-031 flagged for G-Plan (CL-05); image ≤ 300 KB PNG then JPEG (CL-06); named system font, safe area, three approval renders, token colors, copy from data (CL-07, CL-08, CL-11, CL-18); H-05 = `HERO_NAME`, H-03 EN constant + ASM-005-16 (CL-09); shareable route = `path !== null`, dictionary record by `AppRouteId`, AC-005-01 U + typecheck (CL-10); BR-006 and length guards (CL-11, CL-16); `property` / `name` attributes (CL-12); `og:image` served on preview, utm / hash case, G-Merge production item and fix-forward (CL-13, CL-17); traceability rows and AC-004-30 supersession (CL-14, CL-15); brief PO-10 → Should, ASM-005-06 no new dependency, header UI-08 (CL-19). ASM-005-02 … 07, 09, 12, 14 Confirmed (05, 06 amended); new ASM-005-16. No OQ open | — |
| 1.0 | 2026-12-06 | Approved at G-Spec ("si, apruebo todo"): spec v0.4 content, §7 copy H-01 … H-05, ASM-005-16 and every Confirmed ASM signed off as written. Status → Approved | Hernán (G-Spec 2026-12-06) |
| 1.0 | 2026-12-07 | Status → Implemented. Validation APPROVED in cycle 1 of 3 (T-16a: QS-01, QS-03, QS-04; QS-02 deferred as DEBT-036); DEBT-034 closed (T-04, 1 of 3). G-Merge approved by Hernán; PR #17 merged as `24062223` (final CI run 47749342740: `frontend`, `api`, `e2e` 67 passed, 0 skipped). T-17 production checks: AC-005-08 (curl, `/og-image.png` 200 `image/png` 40460 B, opengraph.xyz 11 passed / 2 warnings, LinkedIn Post Inspector after a fresh scrape) and AC-005-14 (owner decision (b): the e2e reviewer's real-YouTube pass 6 / 6 plus Hernán's Enter open / close check, deviating from the wording "Hernán's manual pass"). No `api/` change, no droplet deploy | Hernán (G-Merge 2026-12-07; AC-005-14 option (b)) |
