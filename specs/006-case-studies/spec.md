# Spec 006 — Case studies: FlyWorkFlow and Slicing Edge
Status: Implemented (G-Merge 2026-12-08, PR #19, 51f5309) · Version: 1.1 · Branch: feat/006-case-studies · FR: FR-013, FR-019 · BR: BR-006,
BR-007 · NFR: NFR-001, NFR-002, NFR-003, NFR-004, NFR-005, NFR-006, NFR-007, NFR-008, NFR-011,
NFR-012, NFR-013 · ADR: ADR-0003 (Option C) · Backlog: PO-3 · Screens: UI-02 (card action), UI-05
(new) · Depends on: 004 (Implemented 2026-12-06), 005 (Implemented 2026-12-07)

## 1. Objective
A hiring manager who looks at the FlyWorkFlow or Slicing Edge card today sees a stack list, a
demo and a repo link, but not *how* Hernán thinks: why he chose an architecture, what went wrong
and how he fixed it. This spec publishes one case study page per project, with its own URL,
structured as Problem → Role → Decisions and why → Mistakes and how they were solved → Result, in
EN and ES, pre-rendered and linked from its card, so a recruiter can judge judgment, not just
stack (FR-013, PO-3).

## 2. Scope
Decisions taken by Hernán before specifying (2026-12-07, coordinator's recommended options):
content is drafted from each project repo (README, `docs/`, roadmap, changelog; ASM-007) and
Hernán reviews it; routes `/case-studies/flyworkflow` and `/case-studies/slicing-edge`, pre-rendered
in EN only (ASM-010); `robots.txt`, `sitemap.xml` and JSON-LD stay out (a later spec); each page
has its own head title, description and canonical (spec 005 pipeline) and reuses the general Open
Graph image.

**Includes**
- **US-01 Case study content:** one `CaseStudy` record per project in `frontend/src/data/`, with
  the five sections of FR-013 as `{ en; es }` fields, and the source URLs it was drafted from. The
  text is the one Hernán approved in `specs/006-case-studies/content-draft.md` (§1–§3, v0.4;
  OQ-006-01, CL-13).
- **US-02 Case study page (UI-05):** a page per case study at `/case-studies/<slug>`: header (project
  title, one-line summary, project links), the five sections in FR-013 order, and a way back to
  the projects section of home. The navbar is the existing minimal variant, as on the 404 page
  (CL-06); footer, language and theme behave as on home.
- **US-03 Card action:** the FlyWorkFlow and Slicing Edge cards get a "Read case study" action that
  navigates to the page; the other two cards (Sushi Burrito Desktop app, Sushi Burrito Web App)
  do not show it.
- **US-04 Pre-render and head:** both routes are entries of `ROUTES` (`data/routes.ts`), written to
  `dist/case-studies/<slug>/index.html` (`outputFile` `case-studies/<slug>/index.html`, CL-18:
  Vercel serves the extensionless URL from it with no Vercel config change) with their full
  primary text in the served HTML (NFR-005) and their own title, meta description, canonical,
  Open Graph and Twitter tags, with the general Open Graph image (spec 005, ASM-005-04).
- **US-05 Content traceability:** each page lists its sources (repo links), so every claim can be
  checked against the project's own docs (ui-brief principle 1, "Evidence over claims").

**Does not include**
- `robots.txt`, `sitemap.xml`, JSON-LD (roadmap "Future ideas"; a later spec).
- Pre-rendered ES routes (`/es/...`) and `hreflang` (ASM-010).
- Per-case-study Open Graph images (ASM-006-05).
- The interactive architecture maps (spec 007, ADR-0004). A case study may *link* to the existing
  public Archify page of FlyWorkFlow (OQ-006-04 (a)), not embed it.
- Case studies for the two Sushi Burrito projects.
- Any change to the project repos themselves: they are read, never written.
- Changes to `api/` (no droplet deploy at G-Merge, ASM-006-07).
- Fixing card facts that drift from the project READMEs (§8.3 F-3; reported, not fixed here).

## 3. Actors and permissions
| Actor | Can | Cannot |
|---|---|---|
| Visitor (hiring manager, recruiter) | Open a case study from its card or by URL; switch language and theme; follow project and source links; go back to the projects | Edit anything |
| Link unfurler / search crawler | Read the pre-rendered EN HTML and head | Run JavaScript (ASM-005-03) |
| Owner (Hernán) | Approves the content draft (OQ-006-01) and the copy of §7 | — |

No authentication; all content is public (domain model §Data classification).

## 4. Flows
### 4.1 Main flow
1. The visitor is on home, in the projects section (UI-02).
2. The FlyWorkFlow card shows "Read case study" (ES: "Leer caso de estudio").
3. The visitor activates it (click or Enter; it is a plain link, so Space scrolls, CL-16).
4. The browser loads `/case-studies/flyworkflow` (a full page load of the pre-rendered file; no
   client router is added, ASM-006-02).
5. The page renders in the visitor's stored language and theme (BR-001, BR-002) and loads at the
   top; the Tab order starts at the navbar (no skip link exists on the site; DEBT-041, CL-05).
6. The visitor reads Problem → Role → Decisions and why → Mistakes and how they were solved →
   Result.
7. The visitor activates "Back to projects" and lands on home at the projects section
   (`/#portfolio`, the `id` of `PortfolioSection`).

### 4.2 Alternative flows
- **A1 Direct URL or shared link:** the visitor opens `/case-studies/slicing-edge` from a link; the
  page is served pre-rendered (EN) and hydrates; with a stored ES preference it switches to ES
  after hydration, as home does (ASM-010).
- **A2 Language switch on the page:** every visible string of the page, including the five
  sections, switches between EN and ES without a reload.
- **A3 Theme switch on the page:** dark and light both meet contrast (NFR-003).
- **A4 Navbar on the page:** the navbar is the existing minimal variant (`Navbar
  variant="minimal"`, as on the 404 page): brand link to `/`, language and theme controls, no
  section links. The way back to the projects is CS-08 "Back to projects" (`/#portfolio`)
  (§8.3 F-2, CL-06).
- **A5 Project links on the page:** Live demo and Code open in a new tab with
  `rel="noopener noreferrer"` (NFR-011); the demo credentials and video modals are **not** on this
  page (OQ-006-05).
- **A6 URL variants:** `/case-studies/flyworkflow/` and `/case-studies/flyworkflow/index.html`
  show the same page (200); `/case-studies`, `/case-studies/` (no index page) and
  `/case-studies/FlyWorkFlow` (paths are case-sensitive) are not found (404). This holds because
  the output file is `case-studies/<slug>/index.html` and there is no `vercel.json` (no
  `cleanUrls`); every in-page `href` is absolute, so the trailing-slash variant resolves links the
  same way (AC-006-20 on the preview, AC-006-18 on Vercel; CL-18).
- **A7 Reduced motion:** the case study page has no entry animations at all (CL-21), so there is
  nothing to reduce; `prefers-reduced-motion: reduce` is still checked as a regression guard
  (AC-006-13, NFR-004).

### 4.3 Error flows
- **E1 Unknown slug:** `/case-studies/unknown` is not in `ROUTES`, so the host serves `404.html`
  (spec 004, UI-09) with status 404 on Vercel. The local preview has the DEBT-038 caveat.
- **E2 JavaScript disabled or failed:** the full EN text is readable from the pre-rendered HTML
  (visible, not hidden by an `opacity: 0` entry style, because the page has no entry animations,
  CL-21); links still work (they are plain anchors).
- **E3 External project link down:** out of the page's control; covered by NFR-013 checks on demo
  and repo URLs (no new check in this spec, OQ-006-06).

## 5. Applicable business rules
- **BR-006 (positioning source of truth):** every role, stack and project-kind claim in a case
  study matches the GitHub profile README and the project's README. Example: both projects are
  `personal` (FR-016), so the copy never calls them client work.
- **Scoped exception to spec 003 AC-003-03 (Hernán, 2026-12-07, T-06a; recorded in v1.1):**
  the "Full Stack" spelling rule (FR-018, spec 002 CL-15) governs the role title, as the GitHub
  profile README writes it (BR-006). The case study head descriptions H-CS-03
  (`head.caseStudyFlyworkflow.description`) and H-CS-04 (`head.caseStudySlicingEdge.description`)
  mirror the approved summaries, which use "full stack" in lowercase as a descriptive phrase
  (CL-26), so `frontend/src/i18n/dictionaries.test.ts` AC-003-03 exempts exactly these two keys.
  Every other dictionary string still follows AC-003-03 as written; spec 003 carries a dated
  amendment note.
- **BR-007 (third-party data):** the case studies name no real third party. Both projects use
  fictional data ("Every company, person and incident in the data is fictional", FlyWorkFlow
  README; "Not affiliated with any real brand", Slicing Edge README); the fictional company
  names of the demo seed are not needed and are left out.
- **FR-019 (verified demo credentials) and the domain invariant:** the page publishes no demo
  credentials (they stay on the card, A5; CL-15).
- **BR-001 / BR-002:** language and theme persistence apply on the new page.
- **ASM-007:** content is drafted from repo sources only; LinkedIn is not read. Anything a source
  does not say (e.g. *why* a choice was made, when the repo does not record it) becomes an OQ for
  Hernán, never an invented reason.
- **Time-boxed exception to Constitution Title I.1 (Hernán, 2026-12-07, CL-09 (b)):**
  Title I.1 says nothing on the site may show a broken demo or link. The Slicing Edge case study
  may present the AI shopping assistant (Problem, Decision 3, Result) while the assistant does not
  answer on the live demo, **until 2027-01-20**. Hernán fixes the assistant in that project's own
  repo; this repo changes nothing there. On or after 2027-01-20, either the assistant is verified
  answering on the live demo, or the case study copy stops presenting it as working, through a
  spec amendment (AC-006-19). Not a G-Merge blocker. `docs/constitution.md` is not edited; the
  exception lives in this spec only (R-1, OQ-006-12).

## 6. Data
**Entity `CaseStudy`** (already in `docs/domain/model.md`, marked "new"):
| Field | Type | Rule |
|---|---|---|
| `slug` | `"flyworkflow" \| "slicing-edge"` | Unique, URL-safe; equals the path segment |
| `projectId` | string | An existing `Project.id` (`flyworkflow-incidents`, `the-slicing-edge`) |
| `title` | `{ en: string; es: string }` | Page H1 |
| `summary` | `{ en: string; es: string }` | One sentence under the H1; also the meta description (OQ-006-03); ≤ 160 characters (NFC) in each language (CL-02) |
| `problem` | `{ en: string[]; es: string[] }` | One string per paragraph, ≥ 1 |
| `role` | `{ en: string[]; es: string[] }` | One string per paragraph, ≥ 1 |
| `decisions` | `{ title: { en: string; es: string }; body: { en: string[]; es: string[] } }[]` | 3–5 items |
| `mistakes` | same shape as `decisions` | 2–4 items |
| `result` | `{ en: string[]; es: string[] }` | One string per paragraph, ≥ 1 |
| `sources` | `{ label: { en: string; es: string }; url: string }[]` | Public repo / doc URLs only |

- **Representation (CL-14 (a)):** plain text only. A paragraph break is a new array item; the
  backticks of the content draft are dropped, so identifiers such as `main` or `httpOnly` render
  as plain words; no Markdown, no HTML, no `dangerouslySetInnerHTML`.

- **Modified:** `Project` gains an optional `caseStudySlug` (already described in the domain
  model, line "`caseStudySlug`, if set, references an existing CaseStudy"); the card shows the
  action only when it is set.
- **Modified:** `AppRouteId` gains `caseStudyFlyworkflow` / `caseStudySlicingEdge` (names fixed in
  the plan), and `ROUTES` gains two shareable entries.
- **Validations (types + tests):** both languages present for every field (NFR-006); every
  `caseStudySlug` resolves to a case study and vice versa; every `sources[].url` is `https://`.
- **Migrations:** N/A — static data in git, no database.
- **Content draft:** `specs/006-case-studies/content-draft.md` (v0.4) holds the approved text, with
  the source of each claim. It is the input of US-01; Hernán approved EN and ES (OQ-006-01,
  OQ-006-02, 2026-12-07), including the clarification fixes (CL-12, CL-13). Later copy changes go
  through a spec change (Art. 9).
- **Doc drift (CL-15):** `docs/domain/model.md` still describes `CaseStudy` with
  `sources: string[]`, nested `sections` and no `summary`. AC-006-15 brings it to the shape above;
  the glossary gains the new terms (case study link, `Project.caseStudySlug`, case study source)
  and the new route ids in "Route / route table". Both are plan tasks.

## 7. Interface
**UI-05 Case study page** (new), mobile-first, tokens only (`ui-tokens-motion` skill):
- Shared layout: the minimal Navbar variant (`variant="minimal"`, as `NotFoundPage`; CL-06) and
  the Footer as on home; no skip link (none exists on the site; DEBT-041, CL-05); one `<main>`
  with one `<h1>`.
- Header: H1 (`title`), summary paragraph, project kind label (existing `ProjectKindLabel`),
  stack chips (existing `ProjectStackList`), Live demo and Code links (existing `ProjectLink`).
- Body: five `<section>`s, each with an `<h2>` in FR-013 order; decisions and mistakes are `<ol>`
  lists whose items have an `<h3>` title (CL-17). Readable line length (max width set in the plan
  with existing tokens).
- End of the page (CL-15): an `<h2>` "Sources" (CS-07) with the sources list, after the five
  section headings (CL-17), then "Back to projects" (CS-08, `href="/#portfolio"`).
- Motion: no entry animations on this page (CL-21); the text is visible at first paint and in the
  pre-rendered HTML. Hover and focus transitions of reused components stay as they are.
- Code-splitting (CL-07, NFR-002): the page component and both case study records are a lazy
  chunk that `dist/index.html` does not reference, so home's initial JS does not grow by the
  content (≈ 7.8 kB gzip measured on the draft, more than the 6.43 kB headroom). The plan decides
  how a lazy route component hydrates without a mismatch (for example, the chunk is loaded before
  `hydrateRoot`).
- Dev server (CL-20 (a)): `npm run dev` serves the shell with no `data-route`, so
  `/case-studies/*` shows home in dev, as the 404 page does today. The page is checked in the
  built preview only; no dev-only route detection is added.
- States: the page is static, so there is no loading, empty or error state of its own; E1 is the
  existing 404 page.

**Key copy** (dictionary keys named in the plan; wording approved with OQ-006-03; head titles
and separator updated by CL-03, approved by Hernán 2026-12-07):
| Id | EN | ES |
|---|---|---|
| CS-01 | Read case study | Leer caso de estudio |
| CS-02 | Problem | Problema |
| CS-03 | My role | Mi rol |
| CS-04 | Decisions and why | Decisiones y por qué |
| CS-05 | Mistakes and how I solved them | Errores y cómo los resolví |
| CS-06 | Result | Resultado |
| CS-07 | Sources | Fuentes |
| CS-08 | Back to projects | Volver a proyectos |
| CS-09 | Case study | Caso de estudio |
| CS-10 | Visually hidden suffix of CS-01: ", <Project.title>" | ", <Project.title>" |
| H-CS-01 | Head title: "FlyWorkFlow case study \| Hernán David Cardona" (45) | "Caso de estudio de FlyWorkFlow \| Hernán David Cardona" (53) |
| H-CS-02 | Head title: "Slicing Edge case study \| Hernán David Cardona" (46) | "Caso de estudio de Slicing Edge \| Hernán David Cardona" (54) |
| H-CS-03 | Head description, FlyWorkFlow: the EN `summary` (142) | the ES `summary` (153) |
| H-CS-04 | Head description, Slicing Edge: the EN `summary` (143) | the ES `summary` (155) |

Character counts are NFC; titles ≤ 60 and descriptions ≤ 160 in both languages
(`headCopy.test.ts`). The separator is " | ", as H-01 and NF-01 (CL-03). Only the pre-rendered
head and the link-preview tags (Open Graph, Twitter) are EN-only (ASM-010, ASM-006-03); after
hydration `RouteHead` sets `<title>` and the meta description from the active dictionary, so the
ES values above appear for an ES visitor.

Card link name (CL-04 (a), WCAG 2.4.4 and 2.5.3): the visible text is CS-01; a visually hidden
suffix (CS-10) adds `Project.title`, so the accessible name is, for example, "Read case study,
FlyWorkFlow Incident Management" / "Leer caso de estudio, FlyWorkFlow Incident Management". No
`aria-label`: the accessible name starts with the visible label (2.5.3 Label in Name), uses an
existing data field, and switches language with the dictionary.

## 8. Integrations and contracts
### 8.1 External systems
- GitHub repos `hervid2/flyworkflowapp` and `hervid2/Slicing-edge-e-commerce`: read once, while
  drafting; linked from the page. No runtime call.
- FlyWorkFlow public Archify page (`https://hervid2.github.io/flyworkflowapp/architecture/flyworkflow.html`):
  linked from the FlyWorkFlow case study as a source (OQ-006-04 (a)).

### 8.2 Internal contracts
- ADR-0003 pipeline: `ROUTES` → `entry-server.tsx` → `prerender.ts`; `routeComponents.tsx` maps the
  new ids to the page component. The `data/routes.ts` comment says "the pipeline does not change";
  that does not hold in full (CL-19), and two minimal changes are in scope:
  - `prerender.ts` writes with `writeFile` and no `mkdir`; it creates the parent folder first
    (`mkdir(dirname(path), { recursive: true })`), so `outputFile` can be
    `case-studies/<slug>/index.html` (CL-18). Asset URLs are absolute (`/assets/…`), so a nested
    folder resolves them correctly.
  - The content check's primary-text source (`getPrimaryText`, `utils/prerenderContent.ts`)
    returns home text for every id but `notFound`; it gains a case-study branch.
  - The plan lists both files.
- `RouteHead` (spec 005) builds canonical, Open Graph and Twitter tags from the route entry and
  the head dictionary record keyed by `AppRouteId`.
- Content check (`npm run check:prerender`) asserts the primary text of each new route.

### 8.3 Facts found while specifying (for the plan)
- **F-1** No client router exists; `main.tsx` picks the component from `#root[data-route]`. A card
  action is a plain `<a href>`, so navigation is a full page load (ASM-006-02).
- **F-2** The home navbar section links are `<button>`s that call `scrollIntoView`
  (`NavbarSectionLinks`), and the 404 page uses `Navbar variant="minimal"` with no section links.
  The case study pages reuse the minimal variant (A4, CL-06 (a)); `Navbar` does not change.
- **F-3** Card vs README credentials: the FlyWorkFlow card's demo credentials
  (`camila.rojas@flyworkflow.io`, …) differ from the accounts in the FlyWorkFlow README
  (`isabela.nieto@constructoradelvalle.com`, `diego.salazar@…`). The portfolio card is the source
  of truth: its accounts were tested in spec 001 (demo audit, domain model OQ-001-06); the
  project README lags. No action in this repo (OQ-006-07 resolved).
- **F-4** Source gaps: the FlyWorkFlow roadmap records decisions and mistakes in depth; the Slicing
  Edge docs (README, `docs/engineering/ROADMAP.md`, `CHANGELOG.md`) record *what* changed but
  rarely *why* (e.g. the switch from Cloudinary to local file storage). Those gaps are OQ-006-02.
- **F-5** The Slicing Edge README links its API docs as `https://<railway-api-url>/docs`, a
  placeholder; the page links only the live demo and the repo.
- **F-6** NFR-002 asks for case studies to be code-split, and it is a requirement here, not a plan
  choice (CL-07): `routeComponents.tsx` is imported by `main.tsx`, so a static import would put
  the page and both records into the entry chunk (≈ 7.8 kB gzip against 6.43 kB headroom:
  99.85 kB in spec 005 vs the 106.28 kB budget of `prerenderOutput.check.ts`). The page and its
  data are a lazy chunk not referenced by `dist/index.html` (§7, AC-006-12); the plan measures
  the initial JS of `/` (must not grow > 10 % vs the 000 baseline).
- **F-7** No `vercel.json` exists (Vercel defaults: no `cleanUrls`, no `trailingSlash`). The
  output shape `case-studies/<slug>/index.html` makes the extensionless URL work without one;
  adding `vercel.json` would be a deployment-config change for Hernán and is not needed (CL-18).

## 9. Applicable non-functional requirements
| NFR | How it applies |
|---|---|
| NFR-001 | Home LCP must not regress (no new code on the home critical path beyond the card link) |
| NFR-002 | Case study page and data are a lazy chunk; home's initial JS does not grow > 10 % (F-6, CL-07) |
| NFR-003 | 0 serious / critical axe violations on both new routes, both themes, EN and ES; heading order |
| NFR-004 | No entry animations on the new page; reduced motion checked as a regression guard (CL-21) |
| NFR-005 | 100 % of each case study's primary EN text in the served HTML |
| NFR-006 | EN / ES parity enforced by types for the new data and dictionary keys |
| NFR-007 / 008 | Quality gates and code rules |
| NFR-011 | External links `rel="noopener noreferrer"`, `target="_blank"` |
| NFR-012 | 360–1920 px, no horizontal overflow at 360 px |
| NFR-013 | Source and project links return 2xx / 3xx on the PR preview and at release (manual checks AC-006-18, AC-006-14; OQ-006-06) |

## 10. Acceptance criteria
Test kinds: U = unit / component, B = build-output check, E = e2e (Playwright, Chromium,
360×640 and 1280×720, ASM-004-07), M = manual.

- **AC-006-01** (U + typecheck) — Given the case study data, when it is type-checked and tested,
  then each of the two records has every field of §6 in EN and ES, non-empty (every paragraph
  array has ≥ 1 non-empty string), 3–5 decisions and 2–4 mistakes, a `summary` of ≤ 160
  characters (NFC) in each language (CL-02), and only `https://` source URLs.
- **AC-006-02** (U) — Given the project data, when the FlyWorkFlow and Slicing Edge projects are
  read, then each has a `caseStudySlug` that resolves to a case study whose `projectId` is that
  project; the other projects have none.
- **AC-006-03** (U) — Given a card with a `caseStudySlug`, when it renders in EN, then it shows a
  link with visible text "Read case study", `href` `/case-studies/<slug>`, no `aria-label`, and an
  accessible name that starts with "Read case study" and contains that card's `Project.title`
  (CL-04); in ES the visible text is "Leer caso de estudio" and the accessible name starts with it;
  a card without a slug shows no such link.
- **AC-006-04** (E) — Given home at 360 and 1280 px, when the visitor activates "Read case study"
  on the FlyWorkFlow card (by click, and by keyboard focus plus Enter; CL-16), then the browser is
  on `/case-studies/flyworkflow` and the H1 is the FlyWorkFlow case study title; the same for
  Slicing Edge.
- **AC-006-05** (U) — Given a case study page, when it renders, then it has one `<h1>`; the first
  five `<h2>` are, in order, Problem, My role, Decisions and why, Mistakes and how I solved them,
  Result (ES: Problema, Mi rol, Decisiones y por qué, Errores y cómo los resolví, Resultado),
  followed by the `<h2>` Sources (ES: Fuentes) and its list (CL-17); decisions and mistakes are
  `<ol>` items, each with an `<h3>` title; then the "Back to projects" link with
  `href="/#portfolio"`.
- **AC-006-06** (B) — Given the built site, when each case study's output file is read, then it
  contains the full EN text of every section of that case study (NFR-005), `<html lang="en">`,
  `data-route` with the route id, and exactly one canonical, `og:url` equal to
  `https://portfolio-hernan-cardona.vercel.app/case-studies/<slug>`, its own EN `<title>` (H-CS-01
  / H-CS-02) and meta description (H-CS-03 / H-CS-04), `og:image` equal to the general image of
  spec 005, and no `opacity:0` inline style on the case study content (CL-21).
- **AC-006-07** (E) — Given a case study opened by URL with stored language ES, when it hydrates,
  then the visible text (H1, section headings, section bodies, CS-07, CS-08) and `document.title`
  (H-CS-01 / H-CS-02 ES) are ES; switching to EN changes them without a reload; no hydration
  error is logged.
- **AC-006-08** (E) — Given each case study route in EN and ES, dark and light themes, at 360 and
  1280 px, when axe runs after hydration, then there are 0 serious or critical violations and no
  horizontal overflow at 360 px; the case study routes are added to the 360 px wide-font overflow
  check (`hydration.spec.ts`, spec 004 T-18a); and home at 360 px in ES, with the new card action,
  has no horizontal overflow (CL-22).
- **AC-006-09** (E) — Given a case study page after hydration, when "Back to projects" is
  activated, then `location.pathname` is `/`, `location.hash` is `#portfolio` and the top of the
  projects section is within the viewport once home has hydrated; when the navbar brand link is
  activated, then `location.pathname` is `/` (CL-06, CL-23).
- **AC-006-10** (U) — Given a case study page, when its external links (Live demo, Code, Sources)
  are read, then each has `target="_blank"` and `rel="noopener noreferrer"`, and the page shows no
  demo credentials.
- **AC-006-11** (E) — Given the built preview, when `/case-studies/unknown` is requested with
  `Accept: text/html`, then the not-found page is served (DEBT-038 caveat).
- **AC-006-12** (B) — Given the built site, when the content check runs, then the case study page
  component and its records are in a chunk that `dist/index.html` does not reference (like
  `LAZY_SECTIONS`; CL-07), the initial JS of `/` (gzip) has not grown more than 10 % versus the
  spec 000 baseline (NFR-002), and the number is recorded against the spec 005 value.
- **AC-006-13** (E) — Given `prefers-reduced-motion: reduce`, when a case study page is scrolled
  top to bottom, then no element is left with a non-zero `translateY` or `opacity: 0` once in view
  (NFR-004, DEBT-010 method). The page has no entry animations (CL-21); this AC is a regression
  guard.
- **AC-006-14** (M) — Given production after merge, when both case study URLs are opened and
  `curl`ed, then each answers 200 with its own title and canonical, `/case-studies/unknown`
  answers 404, and each source / project link answers 2xx or 3xx.
- **AC-006-15** (B) — Given the branch before G-Merge, when `docs/traceability.md`,
  `docs/roadmap.md` (006 → Implemented), `docs/domain/model.md`, `docs/glossary.md`,
  `docs/ux/ui-brief.md` and `MEMORY.md` are read, then they reflect this spec: the domain model's
  `CaseStudy` has the §6 shape (flat fields, `summary`, `{ title; body }` items, `{ label; url }`
  sources) and is no longer "new"; the glossary has the case study link, `Project.caseStudySlug`,
  case study source (`CaseStudy.sources`) and the new route ids in "Route / route table"; no doc
  uses a forbidden synonym of "Case study" (CL-15).
- **AC-006-16** (B) — Given each task's commit, when `npm run format:check`, `lint`, `typecheck`,
  `test` and `build` run with `--prefix frontend`, then all pass.
- **AC-006-17** (M) — Given the content draft v0.4, when Hernán reviews it, then he approves the
  EN text, then the ES text (both given 2026-12-07, including the CL-12 fixes; the dated approval
  is copied into `tasks.md`); and, at the data task, a one-time comparison shows the data records
  equal the approved draft (source tags and backticks stripped, CL-14), with its output recorded
  as evidence in `tasks.md` (CL-13 (b); no permanent test parses the draft).
- **AC-006-18** (M) — Given the PR's Vercel preview (behind Vercel Authentication, so Hernán opens
  it signed in, or shares the evidence), when both case study routes and their `/` and
  `/index.html` variants are requested, then each answers 200 with its own title and canonical;
  `/case-studies/unknown` answers 404 with no `Accept` header; and every new source and project
  link answers 2xx or 3xx. Before G-Merge (Constitution Title V (b), (c); CL-08). AC-006-14 stays
  as the post-merge production check.
- **AC-006-19** (M, follow-up, not a G-Merge item) — Given the Title I.1 exception of §5, when
  2027-01-20 arrives, then either the Slicing Edge AI assistant is verified answering on its live
  demo (a dated note in `MEMORY.md`), or the Slicing Edge case study copy is changed by a spec
  amendment so it no longer presents the assistant as working (CL-09 (b), R-1).
- **AC-006-20** (E) — Given the built preview, when `/case-studies/flyworkflow/` and
  `/case-studies/flyworkflow/index.html` are opened, then each shows the FlyWorkFlow case study
  (same H1); when `/case-studies`, `/case-studies/` and `/case-studies/FlyWorkFlow` are requested
  with `Accept: text/html` (DEBT-038), then each serves the not-found page (CL-18).

## 11. Assumptions and open questions
| ID | Type | Statement | Owner | Status |
|---|---|---|---|---|
| ASM-006-01 | ASM | Content is drafted from the repos' README, `docs/`, roadmap and changelog, plus Hernán's interview answers and his CV (dates); LinkedIn is not read (ASM-007) | human | Confirmed (Hernán, 2026-12-07) |
| ASM-006-02 | ASM | No client router is added: the card action is an `<a href>` and the page is a separate pre-rendered entry (full page load); no new dependency | agent | Confirmed (Hernán, 2026-12-07, CL-24) |
| ASM-006-03 | ASM | Pre-rendered HTML and link-preview tags (Open Graph, Twitter) are EN only; after hydration the visible text, `<title>` and meta description follow the stored language (ES values in §7; ASM-010, CL-03) | human | Confirmed (Hernán, 2026-12-07) |
| ASM-006-04 | ASM | Routes are `/case-studies/flyworkflow` and `/case-studies/slicing-edge` (ui-brief UI-05) | human | Confirmed (Hernán, 2026-12-07) |
| ASM-006-05 | ASM | Both pages reuse the general Open Graph image of spec 005 (ASM-005-04 allows per-route images later) | human | Confirmed (Hernán, 2026-12-07) |
| ASM-006-06 | ASM | `robots.txt`, `sitemap.xml` and JSON-LD are out of scope (later spec) | human | Confirmed (Hernán, 2026-12-07) |
| ASM-006-07 | ASM | No `api/` change, so no droplet deploy at G-Merge; Vercel auto-deploys the frontend | agent | Confirmed (Hernán, 2026-12-07, CL-24) |
| ASM-006-08 | ASM | e2e stays Chromium only at 360×640 and 1280×720 (ASM-004-07) | human | Confirmed (OQ-004-19 (b)) |
| ASM-006-09 | ASM | M ACs (AC-006-14, AC-006-17, AC-006-18, AC-006-19) and the B AC AC-006-15 (checked by the T-11 / T-13 Verify greps, no committed test; v1.1, validation C-04) are an accepted exception to "every AC has ≥ 1 automated test", as ASM-005-08 | agent | Confirmed (Hernán, 2026-12-07, CL-24; AC-006-18 and AC-006-19 added by CL-08 and CL-09 with his answers) |
| ASM-006-10 | ASM | The page reuses existing UI components (`ProjectKindLabel`, `ProjectStackList`, `ProjectLink`, `Navbar variant="minimal"`, `Footer`); no entry animations (CL-21); no new palette or token | agent | Confirmed (Hernán, 2026-12-07, CL-24) |
| OQ-006-01 | OQ | Content approval: does Hernán approve the EN draft in `content-draft.md` as written, with changes, or does he rewrite parts? ES is translated only after the EN text is approved (avoids translating twice) | Hernán | Resolved 2026-12-07, Hernán: EN draft approved; gaps filled from his answers (v0.2 draft); ES after the remaining OQs close |
| OQ-006-02 | OQ | Source gaps (F-4), the `[GAP]` markers of `content-draft.md` | Hernán | Resolved 2026-12-07, Hernán: FlyWorkFlow began as a technical test, rebuilt as a personal project; Lambda and Groq on an AI assistant's suggestion (Groq: free tier, easy API); solo work, dates from his CV (FlyWorkFlow 06–10/2026, Slicing Edge 02–06/2026); monorepo because it is a personal project with no real users; images moved to Railway for budget (already paying for it); Stripe is test mode; no extra mistake for Slicing Edge (item dropped). Follow-ups OQ-006-09 … OQ-006-12 |
| OQ-006-03 | OQ | Copy CS-01 … CS-09, H-CS-01, H-CS-02 and the meta descriptions (from `summary`, ≤ 160 chars): approve as in §7? | Hernán | Resolved 2026-12-07, Hernán: §7 copy approved as written ("apruebo todo") |
| OQ-006-04 | OQ | Link the existing public Archify architecture page of FlyWorkFlow from its case study (a) yes, as a source / "Architecture" link until spec 007 ships the native map; (b) no, wait for spec 007 | Hernán | Resolved 2026-12-07, Hernán: (a) |
| OQ-006-05 | OQ | Demo credentials and demo video on the case study page: (a) not shown, the page links back to the card; (b) reuse the modals | Hernán | Resolved 2026-12-07, Hernán: (a), text only |
| OQ-006-06 | OQ | Link liveness for the new source URLs: (a) manual check at release (AC-006-14); (b) add them to an automated check. Recommended: (a) | Hernán | Resolved 2026-12-07, Hernán: (a) manual check at release |
| OQ-006-07 | OQ | F-3: the FlyWorkFlow card's demo accounts differ from the FlyWorkFlow README | Hernán | Resolved 2026-12-07, Hernán: the portfolio card is the source of truth (tested in spec 001); no action here |
| OQ-006-08 | OQ | Screenshots in the case study: (a) none, text only in this spec; (b) one or two images per page | Hernán | Resolved 2026-12-07, Hernán: (a), text only |
| OQ-006-09 | OQ | FlyWorkFlow decision 1 wording: (a) keep "I took Lambda on the suggestion of the AI assistant I worked with" (honest, matches "AI-assisted development" on the CV); (b) drop the origin clause and keep only what Lambda changed in the design (sourced). Recommended: (b) — the value for a reader is how the platform shaped the design, which the roadmap documents | Hernán | Resolved 2026-12-07, Hernán: (b) tell how Lambda changed the design; origin clause dropped |
| OQ-006-10 | OQ | Slicing Edge decision 2: is the reason "the redirect back from Stripe can be lost or faked, so the signed webhook is the payment's source of truth"? (a) yes; (b) other reason; (c) drop the "why" and keep the decision as a fact | Hernán | Resolved 2026-12-07, Hernán: (b) the goal was to simulate a Stripe transaction as realistically as possible |
| OQ-006-11 | OQ | Slicing Edge decision 5: do the images survive a Railway redeploy (a mounted volume), or are they re-seeded? The case study must not present as a decision something that loses data on redeploy; (a) a volume is mounted; (b) not, then the sentence states the trade-off honestly | Hernán | Resolved 2026-12-07, Hernán: (a) a volume is mounted; images survive redeploys |
| OQ-006-12 | OQ | The Slicing Edge AI assistant does not answer on the live demo today (Hernán, 2026-12-07; his own debt, fixed in that project's repo). The case study presents it as a highlight: (a) publish as is; (b) fix the assistant in its repo before 006 reaches production (G-Merge item); (c) add a visible note. Recommended: (b) — a recruiter who tries the highlight and gets no answer reads it as broken | Hernán | Resolved 2026-12-07, Hernán: (a) publish as is; he fixes the assistant in its own repo, outside this spec. Reworked by CL-09 (Hernán, 2026-12-07): an OQ answer cannot override Constitution Title I.1, so it is recorded as a dated, time-boxed exception until 2027-01-20 (§5), with follow-up AC-006-19 (risk R-1 below) |

**Risks**
- **R-1** The Slicing Edge AI assistant does not answer on its live demo (Hernán, 2026-12-07). The
  case study presents it as a highlight under a time-boxed exception to Constitution Title I.1,
  valid until 2027-01-20 (§5, CL-09 (b)); Hernán fixes it in that project's repo on his own. Not a
  G-Merge item. On or after 2027-01-20, AC-006-19: the assistant is verified answering, or the
  copy is changed by a spec amendment. Until then a recruiter who tries the assistant may read
  the page as unreliable.

## 12. Change log
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-07 | Initial draft (Status: Draft) from roadmap row 006, FR-013, PO-3, ui-brief UI-05, domain model `CaseStudy`, specs 004 / 005, and the two project repos (README, `docs/roadmap.md`, `docs/engineering/ROADMAP.md`, `CHANGELOG.md`, read 2026-12-07). Scope options pre-approved by Hernán (2026-12-07) | — |
| 1.0 | 2026-12-07 | Approved at G-Spec ("sí, apruebo todo con las recomendadas"): v0.4 content, copy ids CS-10, H-CS-03, H-CS-04 as written; owner follow-up OF-5 added to `docs/roadmap.md` for the 2027-01-20 exception. Status → Approved | Hernán (G-Spec) |
| 1.1 | 2026-12-07 | T-02a: US spelling in FlyWorkFlow mistake 3 ("colour" → "color", "coloured" → "colored") in `content-draft.md` (now v0.5) and `data/caseStudies.ts` (Art. 9 copy change; validation C-02) | Hernán (2026-12-07, "sí, cámbialo a color") |
| 1.1 | 2026-12-09 | Status → Implemented. Validation APPROVED in cycle 1 of 3; G-Merge approved by Hernán; PR #19 merged as `51f5309`; T-16 production check passed (AC-006-14); V-01 resolved by Hernán's decision (a) | Hernán (G-Merge) |
| 1.1 | 2026-12-08 | Validation cycle 1 doc fixes (T-14d): §5 records the scoped exception to spec 003 AC-003-03 for H-CS-03 / H-CS-04 (T-06a, CL-26; C-01); ASM-006-09 lists AC-006-15 as an accepted exception (C-04); T-02a change recorded above (C-02). Status stays Planned until G-Merge | Hernán (2026-12-08, validation cycle 1, "sí, apruebo todo con las recomendadas") |
| 0.4 | 2026-12-07 | Clarifications CL-01 … CL-27 applied with Hernán's answers ("recomendadas", plus CL-09 (b) and CL-10 (b)): time-boxed Title I.1 exception for the Slicing Edge assistant until 2027-01-20 (§5, R-1, OQ-006-12, AC-006-19); ES head titles and " \| " separator, CS-10 and H-CS-03/04 (§7); card link name without `aria-label`; minimal navbar, no skip link (DEBT-041), no entry animations; plain-text data shape (§6); lazy chunk required (F-6, AC-006-12); `outputFile` `case-studies/<slug>/index.html`, prerender `mkdir` and content-check branch (§8.2, F-7); new AC-006-18 (Vercel preview), AC-006-19, AC-006-20; AC-006-01, 03, 04, 05, 06, 07, 08, 09, 13, 15, 17 refined; FR-019 replaces BR-008; ASM-006-02, 07, 09, 10 confirmed. Content draft v0.4 (CL-01, 02, 10, 11, 12, 25, 26); DEBT-041, DEBT-042 in `docs/roadmap.md` | Hernán (answers) |
| 0.3 | 2026-12-07 | Content draft ES translation (§3) approved by Hernán ("la traducción al español está bien, apruebo"); AC-006-17 owner approvals EN + ES both given | Hernán |
| 0.3 | 2026-12-07 | Round 2 answers applied: OQ-006-03, 06, 09, 10, 11, 12 resolved; content draft v0.3 (EN final, ES translation added for review); risk R-1 recorded. No open OQ | Hernán (answers) |
| 0.2 | 2026-12-07 | Round 1 answers applied: OQ-006-01, 02, 04, 05, 07, 08 resolved; F-3 resolved (card is the source of truth); content draft v0.2 (gaps filled from Hernán's answers and CV dates); new OQ-006-09 … OQ-006-12 | Hernán (answers) |
