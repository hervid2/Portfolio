# Spec 006 — Case studies: FlyWorkFlow and Slicing Edge
Status: Draft · Version: 0.3 · Branch: feat/006-case-studies · FR: FR-013 · BR: BR-006, BR-007,
BR-008 · NFR: NFR-001, NFR-002, NFR-003, NFR-004, NFR-005, NFR-006, NFR-007, NFR-008, NFR-011,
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
  text is the one Hernán approves in `specs/006-case-studies/content-draft.md` (§6, OQ-006-01).
- **US-02 Case study page (UI-05):** a page per case study at `/case-studies/<slug>`: header (project
  title, one-line summary, project links), the five sections in FR-013 order, and a way back to
  the projects section of home. Navbar, footer, language and theme behave as on home.
- **US-03 Card action:** the FlyWorkFlow and Slicing Edge cards get a "Read case study" action that
  navigates to the page; the other two cards (Sushi Burrito Desktop app, Sushi Burrito Web App)
  do not show it.
- **US-04 Pre-render and head:** both routes are entries of `ROUTES` (`data/routes.ts`), written to
  `dist/case-studies/<slug>/index.html` (exact file name in the plan) with their full primary text
  in the served HTML (NFR-005) and their own title, meta description, canonical, Open Graph and
  Twitter tags, with the general Open Graph image (spec 005, ASM-005-04).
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
3. The visitor activates it (click, Enter or Space).
4. The browser loads `/case-studies/flyworkflow` (a full page load of the pre-rendered file; no
   client router is added, ASM-006-02).
5. The page renders in the visitor's stored language and theme (BR-001, BR-002), scrolled to top,
   with the heading focused order starting at the skip link / navbar as on home.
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
- **A4 Navbar links on the page:** the section links (Home, Projects, About, Contact) go to
  `/#<section>` on home, not to an anchor of the case study page (§8.3 F-2).
- **A5 Project links on the page:** Live demo and Code open in a new tab with
  `rel="noopener noreferrer"` (NFR-011); the demo credentials and video modals are **not** on this
  page (OQ-006-05).
- **A6 Trailing slash / `index.html`:** `/case-studies/flyworkflow/` and
  `/case-studies/flyworkflow/index.html` show the same page (behavior of the static host; the plan
  confirms Vercel's handling, read-only).
- **A7 Reduced motion:** entries do not animate under `prefers-reduced-motion: reduce` (NFR-004).

### 4.3 Error flows
- **E1 Unknown slug:** `/case-studies/unknown` is not in `ROUTES`, so the host serves `404.html`
  (spec 004, UI-09) with status 404 on Vercel. The local preview has the DEBT-038 caveat.
- **E2 JavaScript disabled or failed:** the full EN text is readable from the pre-rendered HTML;
  links still work (they are plain anchors).
- **E3 External project link down:** out of the page's control; covered by NFR-013 checks on demo
  and repo URLs (no new check in this spec, OQ-006-06).

## 5. Applicable business rules
- **BR-006 (positioning source of truth):** every role, stack and project-kind claim in a case
  study matches the GitHub profile README and the project's README. Example: both projects are
  `personal` (FR-016), so the copy never calls them client work.
- **BR-007 (third-party data):** the case studies name no real third party. Both projects use
  fictional data ("Every company, person and incident in the data is fictional", FlyWorkFlow
  README; "Not affiliated with any real brand", Slicing Edge README); the fictional company
  names of the demo seed are not needed and are left out.
- **BR-008 (demo audit):** the page publishes no demo credentials (they stay on the card, A5).
- **BR-001 / BR-002:** language and theme persistence apply on the new page.
- **ASM-007:** content is drafted from repo sources only; LinkedIn is not read. Anything a source
  does not say (e.g. *why* a choice was made, when the repo does not record it) becomes an OQ for
  Hernán, never an invented reason.

## 6. Data
**Entity `CaseStudy`** (already in `docs/domain/model.md`, marked "new"):
| Field | Type | Rule |
|---|---|---|
| `slug` | `"flyworkflow" \| "slicing-edge"` | Unique, URL-safe; equals the path segment |
| `projectId` | string | An existing `Project.id` (`flyworkflow-incidents`, `the-slicing-edge`) |
| `title` | `{ en; es }` | Page H1 |
| `summary` | `{ en; es }` | One sentence under the H1; also the meta description base (OQ-006-03) |
| `problem` | `{ en; es }` | One or more paragraphs |
| `role` | `{ en; es }` | One or more paragraphs |
| `decisions` | `{ title; body }[]`, each `{ en; es }` | 3–5 items |
| `mistakes` | `{ title; body }[]`, each `{ en; es }` | 2–4 items |
| `result` | `{ en; es }` | One or more paragraphs |
| `sources` | `{ label: { en; es }; url }[]` | Public repo / doc URLs only |

- **Modified:** `Project` gains an optional `caseStudySlug` (already described in the domain
  model, line "`caseStudySlug`, if set, references an existing CaseStudy"); the card shows the
  action only when it is set.
- **Modified:** `AppRouteId` gains `caseStudyFlyworkflow` / `caseStudySlicingEdge` (names fixed in
  the plan), and `ROUTES` gains two shareable entries.
- **Validations (types + tests):** both languages present for every field (NFR-006); every
  `caseStudySlug` resolves to a case study and vice versa; every `sources[].url` is `https://`.
- **Migrations:** N/A — static data in git, no database.
- **Content draft:** `specs/006-case-studies/content-draft.md` holds the proposed text, with the
  source of each claim. It is the input of US-01 and needs Hernán's approval (OQ-006-01, OQ-006-02).

## 7. Interface
**UI-05 Case study page** (new), mobile-first, tokens only (`ui-tokens-motion` skill):
- Shared layout: Navbar and Footer as on home; skip link; one `<main>` with one `<h1>`.
- Header: H1 (`title`), summary paragraph, project kind label (existing `ProjectKindLabel`),
  stack chips (existing `ProjectStackList`), Live demo and Code links (existing `ProjectLink`).
- Body: five `<section>`s, each with an `<h2>` in FR-013 order; decisions and mistakes as `<h3>`
  items. Readable line length (max width set in the plan with existing tokens).
- Footer of the article: "Sources" list and "Back to projects".
- States: the page is static, so there is no loading, empty or error state of its own; E1 is the
  existing 404 page.

**Key copy** (dictionary keys named in the plan; final wording approved with OQ-006-03):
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
| H-CS-01 | Head title: "FlyWorkFlow case study — Hernán David Cardona" | — (EN only, ASM-010) |
| H-CS-02 | Head title: "Slicing Edge case study — Hernán David Cardona" | — (EN only, ASM-010) |

The aria-label of CS-01 names the project ("Read the FlyWorkFlow case study" / "Leer el caso de
estudio de FlyWorkFlow"), because two cards show the same visible text (WCAG 2.4.4).

## 8. Integrations and contracts
### 8.1 External systems
- GitHub repos `hervid2/flyworkflowapp` and `hervid2/Slicing-edge-e-commerce`: read once, while
  drafting; linked from the page. No runtime call.
- FlyWorkFlow public Archify page (`https://hervid2.github.io/flyworkflowapp/architecture/flyworkflow.html`):
  linked from the FlyWorkFlow case study as a source (OQ-006-04 (a)).

### 8.2 Internal contracts
- ADR-0003 pipeline: `ROUTES` → `entry-server.tsx` → `prerender.ts`; `routeComponents.tsx` maps the
  new ids to the page component. "Spec 006 adds entries here; the pipeline does not change"
  (`data/routes.ts` comment). The plan confirms whether `outputFile` may contain a folder.
- `RouteHead` (spec 005) builds canonical, Open Graph and Twitter tags from the route entry and
  the head dictionary record keyed by `AppRouteId`.
- Content check (`npm run check:prerender`) asserts the primary text of each new route.

### 8.3 Facts found while specifying (for the plan)
- **F-1** No client router exists; `main.tsx` picks the component from `#root[data-route]`. A card
  action is a plain `<a href>`, so navigation is a full page load (ASM-006-02).
- **F-2** The navbar links are in-page anchors on home; on a case study page they must point to
  `/#<section>` (A4). The plan checks `Navbar` / `NavbarControls` and the 404 page, which has the
  same need.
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
- **F-6** NFR-002 asks for case studies to be code-split. Each case study is its own pre-rendered
  entry; the plan decides whether the page component is a separate chunk and measures the
  initial JS of `/` (must not grow > 10 % vs the 000 baseline).

## 9. Applicable non-functional requirements
| NFR | How it applies |
|---|---|
| NFR-001 | Home LCP must not regress (no new code on the home critical path beyond the card link) |
| NFR-002 | Case study code does not inflate home's initial JS (F-6) |
| NFR-003 | 0 serious / critical axe violations on both new routes, both themes; heading order |
| NFR-004 | Reduced motion respected on the new page |
| NFR-005 | 100 % of each case study's primary EN text in the served HTML |
| NFR-006 | EN / ES parity enforced by types for the new data and dictionary keys |
| NFR-007 / 008 | Quality gates and code rules |
| NFR-011 | External links `rel="noopener noreferrer"`, `target="_blank"` |
| NFR-012 | 360–1920 px, no horizontal overflow at 360 px |
| NFR-013 | Source and project links return 2xx / 3xx at release (manual check, OQ-006-06) |

## 10. Acceptance criteria
Test kinds: U = unit / component, B = build-output check, E = e2e (Playwright, Chromium,
360×640 and 1280×720, ASM-004-07), M = manual.

- **AC-006-01** (U + typecheck) — Given the case study data, when it is type-checked and tested,
  then each of the two records has every field of §6 in EN and ES, non-empty, 3–5 decisions and
  2–4 mistakes, and only `https://` source URLs.
- **AC-006-02** (U) — Given the project data, when the FlyWorkFlow and Slicing Edge projects are
  read, then each has a `caseStudySlug` that resolves to a case study whose `projectId` is that
  project; the other projects have none.
- **AC-006-03** (U) — Given a card with a `caseStudySlug`, when it renders in EN, then it shows a
  link with visible text "Read case study", `href` `/case-studies/<slug>` and an accessible name
  that includes the project title; in ES the text is "Leer caso de estudio"; a card without a slug
  shows no such link.
- **AC-006-04** (E) — Given home at 360 and 1280 px, when the visitor activates "Read case study"
  on the FlyWorkFlow card (by click and by keyboard), then the browser is on
  `/case-studies/flyworkflow` and the H1 is the FlyWorkFlow case study title; the same for Slicing
  Edge.
- **AC-006-05** (U) — Given a case study page, when it renders, then it has one `<h1>`, then five
  `<h2>` in the order Problem, My role, Decisions and why, Mistakes and how I solved them, Result
  (ES: Problema, Mi rol, Decisiones y por qué, Errores y cómo los resolví, Resultado), then the
  Sources list and the "Back to projects" link to the projects section of home.
- **AC-006-06** (B) — Given the built site, when each case study's output file is read, then it
  contains the full EN text of every section of that case study (NFR-005), `<html lang="en">`,
  `data-route` with the route id, and exactly one canonical, `og:url` equal to
  `https://portfolio-hernan-cardona.vercel.app/case-studies/<slug>`, its own `<title>` (H-CS-01 /
  H-CS-02) and meta description, and `og:image` equal to the general image of spec 005.
- **AC-006-07** (E) — Given a case study opened by URL with stored language ES, when it hydrates,
  then the visible text (H1, section headings, section bodies, CS-07, CS-08) is ES; switching to EN
  changes it without a reload; no hydration error is logged.
- **AC-006-08** (E) — Given each case study route in dark and light themes at 360 and 1280 px,
  when axe runs after hydration, then there are 0 serious or critical violations and no
  horizontal overflow at 360 px.
- **AC-006-09** (E) — Given a case study page, when the navbar section links and "Back to
  projects" are activated, then each lands on home at the matching section (`/#<section>`).
- **AC-006-10** (U) — Given a case study page, when its external links (Live demo, Code, Sources)
  are read, then each has `target="_blank"` and `rel="noopener noreferrer"`, and the page shows no
  demo credentials.
- **AC-006-11** (E) — Given the built preview, when `/case-studies/unknown` is requested with
  `Accept: text/html`, then the not-found page is served (DEBT-038 caveat).
- **AC-006-12** (B) — Given the built site, when the content check runs, then the initial JS of
  `/` (gzip) has not grown more than 10 % versus the spec 000 baseline (NFR-002), and the number
  is recorded against the spec 005 value.
- **AC-006-13** (E) — Given `prefers-reduced-motion: reduce`, when a case study page is scrolled
  top to bottom, then no element is left with a non-zero `translateY` or `opacity: 0` once in view
  (NFR-004, DEBT-010 method).
- **AC-006-14** (M) — Given production after merge, when both case study URLs are opened and
  `curl`ed, then each answers 200 with its own title and canonical, `/case-studies/unknown`
  answers 404, and each source / project link answers 2xx or 3xx.
- **AC-006-15** (B) — Given the branch before G-Merge, when `docs/traceability.md`,
  `docs/roadmap.md` (006 → Implemented), `docs/domain/model.md` (CaseStudy no longer "new"),
  `docs/ux/ui-brief.md` and `MEMORY.md` are read, then they reflect this spec.
- **AC-006-16** (B) — Given each task's commit, when `npm run format:check`, `lint`, `typecheck`,
  `test` and `build` run with `--prefix frontend`, then all pass.
- **AC-006-17** (M) — Given the content draft, when Hernán reviews it, then he approves the EN
  text, then the ES text, and the approval is dated in `tasks.md`; the data records equal the
  approved draft (U check: a test or script compares them, mechanism in the plan).

## 11. Assumptions and open questions
| ID | Type | Statement | Owner | Status |
|---|---|---|---|---|
| ASM-006-01 | ASM | Content is drafted from the repos' README, `docs/`, roadmap and changelog, plus Hernán's interview answers and his CV (dates); LinkedIn is not read (ASM-007) | human | Confirmed (Hernán, 2026-12-07) |
| ASM-006-02 | ASM | No client router is added: the card action is an `<a href>` and the page is a separate pre-rendered entry (full page load); no new dependency | agent | Proposed |
| ASM-006-03 | ASM | Pre-rendered HTML and head tags are EN only; ES appears after hydration from the stored preference (ASM-010) | human | Confirmed (Hernán, 2026-12-07) |
| ASM-006-04 | ASM | Routes are `/case-studies/flyworkflow` and `/case-studies/slicing-edge` (ui-brief UI-05) | human | Confirmed (Hernán, 2026-12-07) |
| ASM-006-05 | ASM | Both pages reuse the general Open Graph image of spec 005 (ASM-005-04 allows per-route images later) | human | Confirmed (Hernán, 2026-12-07) |
| ASM-006-06 | ASM | `robots.txt`, `sitemap.xml` and JSON-LD are out of scope (later spec) | human | Confirmed (Hernán, 2026-12-07) |
| ASM-006-07 | ASM | No `api/` change, so no droplet deploy at G-Merge; Vercel auto-deploys the frontend | agent | Proposed |
| ASM-006-08 | ASM | e2e stays Chromium only at 360×640 and 1280×720 (ASM-004-07) | human | Confirmed (OQ-004-19 (b)) |
| ASM-006-09 | ASM | M ACs (AC-006-14, AC-006-17) are an accepted exception to "every AC has ≥ 1 automated test", as ASM-005-08 | agent | Proposed |
| ASM-006-10 | ASM | The page reuses existing UI components (`ProjectKindLabel`, `ProjectStackList`, `ProjectLink`) and motion presets; no new palette or token | agent | Proposed |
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
| OQ-006-12 | OQ | The Slicing Edge AI assistant does not answer on the live demo today (Hernán, 2026-12-07; his own debt, fixed in that project's repo). The case study presents it as a highlight: (a) publish as is; (b) fix the assistant in its repo before 006 reaches production (G-Merge item); (c) add a visible note. Recommended: (b) — a recruiter who tries the highlight and gets no answer reads it as broken | Hernán | Resolved 2026-12-07, Hernán: (a) publish as is; he fixes the assistant in its own repo, outside this spec (risk R-1 below) |

**Risks**
- **R-1** The Slicing Edge AI assistant does not answer on its live demo (Hernán, 2026-12-07). The
  case study presents it as a highlight; Hernán fixes it in that project's repo on his own
  (OQ-006-12 (a)). Not a G-Merge item.

## 12. Change log
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-07 | Initial draft (Status: Draft) from roadmap row 006, FR-013, PO-3, ui-brief UI-05, domain model `CaseStudy`, specs 004 / 005, and the two project repos (README, `docs/roadmap.md`, `docs/engineering/ROADMAP.md`, `CHANGELOG.md`, read 2026-12-07). Scope options pre-approved by Hernán (2026-12-07) | — |
| 0.3 | 2026-12-07 | Content draft ES translation (§3) approved by Hernán ("la traducción al español está bien, apruebo"); AC-006-17 owner approvals EN + ES both given | Hernán |
| 0.3 | 2026-12-07 | Round 2 answers applied: OQ-006-03, 06, 09, 10, 11, 12 resolved; content draft v0.3 (EN final, ES translation added for review); risk R-1 recorded. No open OQ | Hernán (answers) |
| 0.2 | 2026-12-07 | Round 1 answers applied: OQ-006-01, 02, 04, 05, 07, 08 resolved; F-3 resolved (card is the source of truth); content draft v0.2 (gaps filled from Hernán's answers and CV dates); new OQ-006-09 … OQ-006-12 | Hernán (answers) |
