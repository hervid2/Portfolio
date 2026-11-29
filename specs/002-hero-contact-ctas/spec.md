# Spec 002 — Hero and contact CTAs
Status: Implemented (G-Merge 2026-11-29, PR #10, 3f01bc8) · Version: 1.3 ·
Branch: feat/002-hero-contact-ctas ·
FR: FR-010, FR-011, FR-017 · BR: BR-001, BR-005, BR-006 · NFR: NFR-001, NFR-002, NFR-003,
NFR-004, NFR-006, NFR-007, NFR-008, NFR-009, NFR-011, NFR-012, NFR-013 · Backlog: PO-1, PO-7 ·
Screens: UI-01, UI-04 · Depends on: 000

## 1. Objective
A recruiter spends one to three minutes on the site and needs three things: who Hernán is, his
CV and a way to write to him. Today the hero says "for the web and desktop" (it contradicts the
GitHub profile README, BR-006), the CV cannot be reached from the site, and the only contact
channel is the form. This spec rewrites the hero headline from the profile README (FR-017) and
adds, in the hero and in the contact section, a "Download CV" link that opens the CV of the
active language (FR-010, BR-005) and the public email as text with a copy button and no `mailto`
(FR-011). It delivers the brief KPI "a recruiter reaches the CV in ≤ 1 click from the hero",
including on a 360×640 phone, where "Download CV" is visible without scrolling (CL-01).

## 2. Scope
**Includes**
- **Hero headline (PO-7, FR-017):** new role line, a new stack line and a shorter new statement
  (product type), EN/ES, taken from the profile README (§7, K-01 … K-03). No "desktop" /
  "escritorio". The statement may use a smaller size below `md` (tokens only, CL-01).
- **Hero CTAs (PO-1):** three CTAs in this order: "View my work" (kept) · "Download CV" (new) ·
  "Get in Touch" (kept, OQ-002-02 answered 2026-11-28), then the public email as text with a
  "Copy email" button (new). The 360 px layout rule is in §7.
- **Contact section (PO-1, FR-010, FR-011):** the "Other ways to connect" card gains the same
  "Download CV" link and the same email-with-copy control, next to the GitHub and LinkedIn links
  (OQ-002-04).
- **Data:** the public email (`PUBLIC_EMAIL`) and the CV URL per language (`cvUrl`, a
  `{ en; es }` value) as typed content under `frontend/src/data/` (BR-005 table values).
- **Copy behavior:** success confirmation, screen-reader announcement, and a bilingual error
  message when the clipboard is unavailable (§4.3).
- **CV link check (NFR-013, brief R4; OQ-002-05 (b), OQ-002-09 (a)):** a manual check per
  release plus a scheduled GitHub Actions workflow (weekly cron and `workflow_dispatch`) that
  reads the two CV URLs from the data file and fails when either breaks (§8.2). Only the CV URLs;
  live demo, repo and diagram URLs stay a manual per-release check.
- **Docs (plan tasks, not edited during Specify):**
  - `docs/discovery/brief.md`: ASM-009 → Confirmed (Hernán, 2026-11-28) with the evidence of
    §8.2.
  - `docs/roadmap.md`: DEBT-026 (credentials-dialog copy has no error handling, D-4) and
    DEBT-027 (light-theme hover contrast of `btn-secondary` and the contact chips, D-7), both
    targeted at spec 004.
  - `docs/requirements/non-functional.md` NFR-013 "Verification method": automated weekly check
    for the CV URLs (spec 002); manual per release for live demo, repo and diagram URLs.
  - `docs/traceability.md` rows for FR-010, FR-011, FR-017 at G-Merge.

**Does not include**
- About and Contact copy for location, market and the "Full-Stack" spelling: spec 003 (FR-018).
  See §8.3 D-1.
- `<title>`, meta description and Open Graph tags (`App.tsx`): spec 005 (FR-020, OQ-002-06).
  See §8.3 D-2.
- Pre-rendering the hero into the static HTML: spec 004 (FR-012). This spec only keeps the hero
  render-safe for it (§8.1).
- The hero profile links (GitHub, LinkedIn) and their English `aria-label` / `alt` strings:
  unchanged.
- The contact form, the API (`api/`) and Turnstile: unchanged. No API deploy is needed.
- The copy buttons in the credentials dialog (`CredentialsModal`, `CredentialRow`): unchanged
  (DEBT-025, DEBT-026).
- The light-theme hover contrast of `btn-secondary` and the contact chips: DEBT-027, spec 004
  (OQ-002-08).
- A forced download of the PDF instead of the Drive preview (ASM-009 confirmed, OQ-002-03).
- Hosting the CV PDFs in this repository or on Vercel.
- Analytics on CV opens or email copies (brief §3, "Won't").
- e2e automation (Playwright test suite) and the full axe run: spec 004. Browser checks here are
  manual (ASM-002-07).
- Testing on real iOS / macOS Safari (ASM-002-11).

## 3. Actors and permissions
| Actor | Role in this spec | Permissions |
|---|---|---|
| Recruiter / hiring manager (visitor) | Reads the hero, opens the CV, copies the email | Read-only, public site |
| Hernán (owner) | Approved the headline copy (K-03, G-Spec 2026-11-28); approved the WebKit download (2026-11-28); keeps the Drive files public; re-enables the scheduled workflow if GitHub disables it | Full |
| Google Drive (external) | Hosts the two CV PDFs behind public `/view` links | N/A |
| GitHub Actions (scheduled job) | Runs the CV link check weekly and on demand | Read-only HTTP requests to the two CV URLs; no secrets |

No new roles or API permissions (`docs/requirements/roles-permissions.md` unchanged).

## 4. Flows
### 4.1 Main flow
**A. Visitor reads the hero and opens the CV (FR-017, FR-010)**
1. The visitor lands on `/` (section `home`). The hero shows, top to bottom: the name (h1,
   unchanged), the role line (K-01), the stack line (K-02), the statement (K-03), the CTA group
   ("View my work" K-04, "Download CV" K-05, "Get in Touch" K-11) and the email row (email text
   K-12 + "Copy email" button K-07), then the existing profile links.
2. The visitor activates "Download CV".
3. The system opens `cvUrl[language]` (BR-005) in a new tab with
   `rel="noopener noreferrer"`. The site tab stays where it was.
4. Google Drive shows the PDF preview; the download button is Drive's (ASM-009, confirmed).

**B. Visitor copies the email (FR-011)**
1. The visitor activates "Copy email" (click, or Enter / Space with keyboard focus).
2. The system writes `PUBLIC_EMAIL` to the clipboard; `writeText` is the first awaited call in
   the handler (§8.1).
3. The button label changes to "Copied!" (K-08) and the control's status region announces K-09.
4. After 2000 ms the label returns to "Copy email" (K-07) (ASM-002-03).

**C. Contact section**
1. The visitor scrolls (or uses the navbar or hero "Get in Touch") to section `contact`.
2. The "Other ways to connect" card shows the "Download CV" link (K-05), the email row (K-12 +
   K-07) and the existing GitHub and LinkedIn links.
3. Activating them behaves as in A.2–A.4 and B.1–B.4.

**D. Scheduled CV link check (NFR-013)**
1. Weekly (cron) or on demand (`workflow_dispatch`), the workflow reads the two CV URLs from the
   data file in `frontend/src/data/` (no second copy of the URLs).
2. For each URL it applies the §8.2 pass condition.
3. Both pass → the run is green. Either fails → the run fails and GitHub's failure notification
   reaches Hernán, who checks the Drive file (brief R4).

### 4.2 Alternative flows
- **A2. Language switch while on the page (BR-005 edge case, BR-001):** the visitor switches
  EN ↔ ES; the role line, statement, button labels and the CV `href` change without a reload.
  The stack line and the email do not change (proper names and a literal address).
- **A3. Stored ES preference on first load (BR-001):** the hero renders in ES and the CV link
  points to the ES file from the first render.
- **A4. Copy again during the confirmation window:** the clipboard is written again and the
  2000 ms window restarts from the last activation (ASM-002-03).
- **A5. Copy in the hero, then look at the contact section:** each control has its own state;
  the contact control still reads "Copy email" (ASM-002-04).
- **A6. A control unmounts during the confirmation window** (e.g. in a test or a future route
  change): its pending timer is cleared and no state update runs after unmount.
- **A7. Visitor selects the email text by hand:** the address is plain, selectable text (no
  `user-select: none`), so manual copy always works.
- **A8. Reduced motion (NFR-004):** the confirmation is a text change, not an animation; it works
  the same with `prefers-reduced-motion: reduce`.
- **D2. Scheduled workflow disabled by GitHub** after 60 days without repository activity
  (public repo rule): runs stop silently. Hernán re-enables it from the Actions tab; the
  validation records that this rule exists (ASM-002-12).

### 4.3 Error flows
- **E1. Clipboard API unavailable** (`navigator.clipboard` undefined, e.g. an insecure context or
  an old embedded browser): reading `.writeText` throws synchronously. The handler wraps the
  whole call in `try { await navigator.clipboard.writeText(...) } catch { … }`, so the control
  shows the bilingual error K-10 in its status region; the email stays visible and selectable
  (FR-011 "if the clipboard is unavailable"). No uncaught error or unhandled rejection.
- **E2. Clipboard write rejected** (`writeText` rejects, e.g. permission denied, the document
  lost focus, or Safari's user-activation rule): same as E1, through the same `try / catch`.
- **E3. Error message lifetime:** K-10 stays visible until the next activation of that control,
  which retries the copy (ASM-002-05).
- **E4. CV file unreachable** (Drive file deleted, moved, replaced or made private): the site
  cannot detect it at click time; the visitor sees Drive's page in the new tab. Mitigation: the
  scheduled and per-release link checks (§8.2) and Hernán's ownership of the Drive files.
- **E5. Pop-up / new-tab blocked:** the CV is a plain `<a target="_blank">` activated by the user,
  which browsers do not block; no script opens windows.
- **D-E1. Link-check false alarm:** Google may answer GitHub-hosted runners (datacenter IPs) with
  an anti-bot page or `429`, failing the run while the files are fine. Hernán re-runs it with
  `workflow_dispatch` and checks the URLs by hand before acting (ASM-002-13).

## 5. Applicable business rules
- **BR-005 — CV by language.** EN → `https://drive.google.com/file/d/1GWU6MBvnigqTEpdCfcVcLMPqUa60Cf-7/view`
  (`Hernan_Cardona_CV_EN_ATS.pdf`); ES → `https://drive.google.com/file/d/1SnzOeIDChiTw8Oiac2KDDpGBrh5jGRun/view`
  (`Hernan_Cardona_CV_ES_ATS.pdf`). Examples: active EN → EN URL · active ES → ES URL · switch
  EN → ES while on the page → the link updates without reload. Evidence in §8.2.
- **BR-006 — Source of truth for positioning.** The role, stack line and statement come from the
  profile README `hervid2/hervid2` (fetched 2026-11-28 with `gh api repos/hervid2/hervid2/readme`;
  last profile commit `20ff39c`, 2026-11-20):
  - role + stack, README line 5: "Full Stack Developer · TypeScript · React/Next.js ·
    Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS";
  - K-03 (product type and way of working; Hernán's own direction, option B, G-Spec
    2026-11-28), traced to the README:
    - "Custom web apps, end to end" / "a la medida": README "About" ("I build web applications
      end to end") and the "Client work" section (software built for and used by a real
      client); this is the FR-017 "type of products built";
    - "I think like the client": the "Client work" section (the restaurant's POS, in daily use);
    - "decide like an engineer": README line 21 ("I need to understand, explain and defend every
      line of code that reaches `main`");
    - "add AI where it pays off" / "sumo IA": README line 21 (AI-assisted tools in the daily
      workflow), line 27 (AI feature: shopping assistant with server-side tool calling) and
      line 96 ("LLM tool calling");
    - the concrete products (POS, e-commerce, multi-tenant platform) are shown by the project
      cards, not repeated in the hero;
  - public email, README badges: `hdcardonab@gmail.com`.
  The README is EN only, so the ES copy is Hernán's approved translation (G-Spec 2026-11-28). Example: hero says "for the web and desktop" →
  violation (FR-017 forbids "desktop").
- **BR-001 — Initial language and persistence.** Decides which CV the first render links to
  (§4.2 A3).
- **Owner decision 2026-11-26 (FR-011, brief §9):** copy button only, no `mailto` link anywhere
  in the hero or contact section.

## 6. Data
**Affected entities:** none persisted. New typed static content in `frontend/src/data/`
(the plan picks the file name and shape; glossary identifiers apply):

| Identifier | Type | Value | Validation |
|---|---|---|---|
| `PUBLIC_EMAIL` | `string` constant | `"hdcardonab@gmail.com"` | Equals the address on the profile README (BR-006); unit test (AC-002-12) |
| `cvUrl` | `{ en: string; es: string }` (bilingual field, constitution Title III) | BR-005 table | Each value equals the BR-005 URL exactly, `https://drive.google.com/file/d/<id>/view`; unit test (AC-002-04); the link-check workflow reads these values (§8.2) |

The expected Drive file name per language (`Hernan_Cardona_CV_EN_ATS.pdf`,
`Hernan_Cardona_CV_ES_ATS.pdf`, BR-005) is needed by the §8.2 title check; the plan decides
whether it lives next to `cvUrl` or in the checker.

**Dictionary changes** (`frontend/src/types/i18n.ts`, `i18n/en.ts`, `i18n/es.ts`; parity enforced
by `AppDictionary` and `dictionaries.test.ts`, NFR-006):
- `hero.role` and `hero.statement`: new values (K-01, K-03).
- `hero.stack`: new key (K-02), same value in EN and ES.
- `hero.ctaSecondary` ("Get in Touch" / "Contáctame"): kept unchanged (K-11).
- New keys for K-05 … K-10 (labels, accessible name, confirmation, announcement, error). The plan
  names them and decides whether they live under `hero`, `contact` or a shared group, since the
  hero and the contact section use the same strings.

**Migrations:** N/A — no database or API change.
**Sensitivity:** the email is public by the owner's decision and already on the profile README
(brief §6); it is not a secret (NFR-009 does not apply). The CV URLs are public links. The
workflow needs no secret.

## 7. Interface
**Screens:** UI-01 (Home — Hero), UI-04 (Home — Contact). Visual language unchanged: tokens only,
`btn-primary` / `btn-secondary` semantic classes, shared motion presets
(`utils/motionPresets.ts`), both themes.

**UI-01 layout (mobile-first)**
- Name (h1): unchanged.
- Role line (K-01): same style as today (`font-display`, `accent-cyan`).
- Stack line (K-02): new line under the role, smaller and `text-secondary`; wraps at 360 px
  without horizontal scroll.
- Statement (K-03): replaces today's statement; `text-secondary`; may use a smaller type size
  below `md` than today's `text-xl` (Tailwind scale only), and keeps `text-xl` from `md` up.
- CTA group, order fixed: "View my work" (`btn-primary`, scrolls to `portfolio`, unchanged) →
  "Download CV" (`btn-secondary` look, an `<a>`, not a `<button>`) → "Get in Touch"
  (`btn-secondary`, scrolls to `contact`, unchanged).
  - **Below `sm` (e.g. 360 px), testable rule:** "View my work" and "Download CV" share the first
    row; "Get in Touch" wraps to the second row, centered. In EN and ES, at 360×640 the
    "Download CV" bounding box lies fully inside the viewport on first load, with no scroll
    (AC-002-15). "Get in Touch" and the email row may sit below the fold at 360×640
    (ASM-002-10). If the two first-row buttons do not fit side by side at 360 px, the plan may
    reduce button padding or text size below `sm` (tokens and the Tailwind scale only) or use a
    two-column grid with "Get in Touch" spanning the second row.
  - **From `sm` up:** the three CTAs sit on one row where they fit, wrapping in the same order.
  - At 1280×720 the CTA group and the email row are inside the viewport.
- Email row: the address (K-12) as plain text, then the "Copy email" button with a copy icon
  (the SVG shapes of the `CredentialRow` glyph, in `currentColor`; not its `text-green-400`).
  The button uses `btn-secondary` or the outlined chip classes. Its footprint stays stable: a
  min-width that fits the longest label of K-07 / K-08 in both languages, and K-10 rendered in
  reserved space or below the row, so a copy does not move the CTAs or re-center the hero
  (CL-12).
- Profile links: unchanged.
- Keyboard order: View my work → Download CV → Get in Touch → Copy email → GitHub → LinkedIn.
  Visible focus on every control.

**UI-04 layout**
- "Other ways to connect" card (`ContactAlternatives`): adds the "Download CV" link and the email
  row in the same card as GitHub and LinkedIn, styled like the existing outlined link chips. The
  plan decides the exact order; the email row must not overflow the card at 360 px.

**Colors (token pairs only, constitution Title III; CL-03)**
- K-10 error text: `text-text-secondary` (7.6:1 light / 10.6:1 dark), no red, no default
  Tailwind palette colors.
- Success: the label change itself; the icon is `currentColor`.
- No new error or success token. The pre-existing light-theme hover failure of `btn-secondary`
  and the chips (`accent-cyan` on `surface-base`, 3.35:1) is DEBT-027, not fixed here.

**States of the copy control** — one `role="status"` element per control, present (empty) from
the first render, holds the announcement; K-10 is visible text inside that same element; K-09
may be visually hidden (CL-11).
| State | Visible label | Status region | Duration |
|---|---|---|---|
| Idle | K-07 "Copy email" | empty | — |
| Success | K-08 "Copied!" | K-09 (may be visually hidden) | 2000 ms, then Idle |
| Error | K-07 | K-10, visible | until the next activation |
Loading / empty states: N/A — the email and URLs are static.

**Key copy** (all approved 2026-11-28; K-03 approved at G-Spec, OQ-002-10 option B)
| Key | EN | ES | Source |
|---|---|---|---|
| K-01 role | Full Stack Developer | Desarrollador Full Stack | README line 5 (EN). Approved 2026-11-28 |
| K-02 stack | TypeScript · React/Next.js · Node.js/NestJS · PostgreSQL · Java/Spring Boot · AWS | (same as EN) | README line 5; FR-017 list. Approved 2026-11-28 |
| K-03 statement | Custom web apps, end to end: I think like the client, decide like an engineer and add AI where it pays off. (107 chars) | Aplicaciones web a la medida, de punta a punta: pienso como el cliente, decido como ingeniero y sumo IA. (104 chars) | README "About", "Client work", lines 21, 27, 96 (§5). Approved at G-Spec 2026-11-28 (OQ-002-10, option B) |
| K-04 view work | View My Work | Ver mi trabajo | Unchanged |
| K-05 CV label | Download CV | Descargar CV | FR-010; OQ-002-03 |
| K-06 CV accessible name | Download CV (PDF, opens in a new tab) | Descargar CV (PDF, se abre en una pestaña nueva) | Starts with the visible label (WCAG 2.5.3) |
| K-07 copy label | Copy email | Copiar correo | FR-011 |
| K-08 copied | Copied! | ¡Copiado! | FR-011 "Copied" |
| K-09 announcement | Email copied to the clipboard | Correo copiado al portapapeles | NFR-003 |
| K-10 copy error | Couldn't copy. Select the email to copy it. | No se pudo copiar. Selecciona el correo para copiarlo. | FR-011 fallback |
| K-11 get in touch | Get in Touch | Contáctame | Unchanged (`hero.ctaSecondary`); kept by OQ-002-02 |
| K-12 email | hdcardonab@gmail.com | hdcardonab@gmail.com | `PUBLIC_EMAIL` (data, not a dictionary string) |

## 8. Integrations and contracts
### 8.1 External systems and browser APIs
- **Google Drive (read-only, by link):** two public `/view` URLs (BR-005). No API, no key.
- **Clipboard API:** `navigator.clipboard.writeText(PUBLIC_EMAIL)`, called only inside the
  activation handler, never during render. Rules:
  - `writeText` is the **first awaited call** in the handler (nothing awaited before it), so
    Safari treats it as part of the user activation (CL-10).
  - The whole call is inside one `try / catch` (covers E1's synchronous throw and E2's rejection,
    CL-09).
  - No `document.execCommand` fallback (deprecated); the fallback is the selectable text
    (FR-011, ASM-002-06).
  - Touching `navigator` only on activation keeps the hero renderable without `window` /
    `navigator` for the spec 004 pre-rendering pipeline (ADR-0003).
- **GitHub Actions (scheduled workflow):** weekly cron plus `workflow_dispatch`; read-only
  `GITHUB_TOKEN` permissions; no secrets; HTTP only to the two CV URLs. GitHub disables
  scheduled workflows in a public repo after 60 days without repository activity.
- **No new runtime dependency** is expected (no clipboard or toast library). The checker uses
  Node 22's built-in `fetch`; any tool beyond that needs a justification in the plan (Art. 10).

### 8.2 CV link-check contract (NFR-013; OQ-002-05 (b), OQ-002-09 (a))
**Pass condition**, per URL (CL-06): following redirects, the final response is `200`, **and**
the final URL is still `https://drive.google.com/file/d/<id>/view`, **and** the HTML `<title>`
contains the expected file name (`Hernan_Cardona_CV_EN_ATS.pdf` / `Hernan_Cardona_CV_ES_ATS.pdf`).
This catches deletion (`404`), loss of public access (whatever Drive answers), EN/ES swapped in
the data, and a different file under the same id.

**Where it runs**
- **Scheduled:** the GitHub Actions workflow of flow D. It reads the URLs from the data file in
  `frontend/src/data/` (no second copy); the plan picks the file and the reading method.
- **Manual per release:** the same checker run locally (or `curl -sL` plus the title check),
  recorded in `validation.md`.
- **Out of the workflow:** live demo, repo and diagram URLs stay a manual per-release check (the
  spec 001 demo audit), recorded in NFR-013 by a plan task.

**Evidence already gathered (2026-11-28)**
- Planner: `curl -sL -o /dev/null -w "%{http_code} %{url_effective}"` → `200` on both `/view`
  URLs, no redirect.
- Reviewer (clarifications): the `/view` page titles are `Hernan_Cardona_CV_EN_ATS.pdf - Google
  Drive` and `Hernan_Cardona_CV_ES_ATS.pdf - Google Drive`; a non-existent id returns `404`.
- Coordinator: both files download as valid PDFs through
  `https://drive.google.com/uc?export=download&id=<id>` (HTTP `200`, body starts with `%PDF-`;
  36,886 bytes EN, 39,977 bytes ES), so the `/view` links point to the real CV files and a
  download is available from the preview (ASM-009 confirmed).
- Hernán: opened both PDFs and confirmed the content language matches the link: the EN file is
  in English and the ES file is in Spanish (2026-11-28).

### 8.3 Recorded discrepancies (do not resolve by guessing)
- **D-1 (BR-006, out of scope):** `contact.title` and `about.bioParagraphThree` say
  "U.S. & Canada" / "Estados Unidos y Canadá"; the profile README says "US, Canada, LATAM". Also
  `about.bioParagraphOne` ("Full-Stack Developer" / "desarrollador Full-Stack") and
  `contact.title` ("Full-Stack") differ from the README's "Full Stack" now used in the hero
  (CL-15). Spec 003 (FR-018) normalizes both. This spec does not change them.
- **D-2 (out of scope):** `App.tsx` `<title>` says "Full-stack Developer" and the meta
  description says "modern web solutions". Fixed in spec 005 (FR-020; OQ-002-06, 2026-11-28).
- **D-3 (resolved):** ASM-009 was "Pending" in `docs/discovery/brief.md` while `MEMORY.md` listed
  it as decided. Hernán confirmed it on 2026-11-28 (OQ-002-03); the brief update is a plan task.
- **D-4 (out of scope):** `CredentialsModal.handleCopy` awaits `navigator.clipboard.writeText`
  with no error handling (unhandled rejection, no feedback). Logged as DEBT-026 by a plan task
  (OQ-002-07), fixed with DEBT-025.
- **D-5 (no longer applies to K-03):** the approved brief (§9) lists "SaaS" among the product
  types; the profile README never says "SaaS". Since v1.0, K-03 names no product kinds at all
  ("custom web apps"; the cards show the products), so there is no conflict in the hero. The
  brief text is left as historical discovery input; nothing on the site may say "SaaS" unless
  the README does (BR-006).
- **D-6:** FR-017 has priority **Should**; the roadmap row for 002 is **Must** (driven by FR-010
  and FR-011). No action.
- **D-7 (out of scope):** `btn-secondary` and the contact chips hover to `accent-cyan`, 3.35:1 on
  `surface-base` in the light theme (below AA). Logged as DEBT-027 by a plan task (OQ-002-08),
  fixed in spec 004.
- **D-8 (known limitation, CL-14):** `<html lang>` stays `en` after switching to ES (DEBT-016),
  so screen readers read K-06, K-09 and K-10 (ES) with English pronunciation. Fixed in the spec
  004 a11y pass.
- **D-9 (unverified, CL-16):** iOS Safari data detectors may turn the plain-text email into a
  tappable link. Optional owner check (AC-002-17 note); if it happens and Hernán minds, a
  `format-detection` meta belongs to spec 005.
- **D-10 (NFR-001 not met, out of scope):** the T-01 baseline (`baseline.md`, commit `60b36f4`)
  already fails NFR-001 on mobile: median LCP 6778 ms (runs 1944 / 6778 / 6962 ms), CLS 0.000.
  The LCP element is the hero h1 in every run, and the time is all render delay: the h1 fades in
  from `opacity: 0` after the CSR bundle's long tasks. Spec 002 does not fix it; it is judged by
  no regression (AC-002-15). Logged as DEBT-028 (plan task T-14) and fixed in spec 004
  (pre-rendered h1 without the `opacity: 0` entry, measured against NFR-001). Hernán, option A,
  2026-11-28.

## 9. Applicable non-functional requirements
| NFR | How it applies here | Verified by |
|---|---|---|
| NFR-001 | **Not met before or after 002** (T-01 baseline: median mobile LCP 6778 ms, LCP element = hero h1, render delay of its `opacity: 0` fade-in after the CSR bundle; D-10, DEBT-028, fix in spec 004). Spec 002 is judged by **no regression** against that baseline (AC-002-15): median LCP ≤ 7456 ms, CLS ≤ 0.1, LCP element recorded. If the criterion fails and the after LCP element is a delayed stagger child (role, stack line, statement), the plan removes that element's entrance delay (T-13, CL-02) | AC-002-15 |
| NFR-002 | No new runtime dependency; initial JS gzip grows < 10 % vs the spec 000 baseline | AC-002-16 |
| NFR-003 | Keyboard reachable controls, visible focus, accessible names (K-06), status region (K-09, K-10), AA contrast in both themes; axe attempted on hero and contact | Component tests + AC-002-15 |
| NFR-004 | The confirmation is a text change; no new non-essential animation beyond the shared presets | AC-002-15 |
| NFR-006 | New keys exist in EN and ES; parity by `AppDictionary` and `dictionaries.test.ts` | `npm run typecheck`, AC-002-01, AC-002-16 |
| NFR-007 | Lint, type check, tests and build green on every PR in CI; every AC has ≥ 1 automated test. **One-off recorded-verification exception (approved by Hernán at G-Spec, 2026-11-28):** AC-002-15 and AC-002-17 (browser checks; the e2e suite is spec 004) and the recorded run part of AC-002-14b | CI, AC-002-16 |
| NFR-008 | JSDoc, ≤ 100 chars/line, ≤ 40 lines/function | ESLint + review (AC-002-16) |
| NFR-009 | The email is public by owner decision (not a secret); the workflow uses no secret | Review |
| NFR-011 | The CV link uses `target="_blank"` with `rel="noopener noreferrer"` | AC-002-05 |
| NFR-012 | Chromium at 360 px and 1280 px (AC-002-15); Playwright WebKit as a Safari approximation, download approved 2026-11-28 (AC-002-17); Firefox, Edge and real Safari not run in 002 (ASM-002-11) | AC-002-15, AC-002-17 |
| NFR-013 | CV URLs: weekly automated check plus manual per release (§8.2). Live demo, repo and diagram URLs: manual per release | AC-002-14a, AC-002-14b |

## 10. Acceptance criteria
Verification types: **U** unit (Vitest), **C** component (Testing Library), **T** type check,
**M** manual evidence recorded in `validation.md` (Playwright MCP, `curl` or a workflow run; e2e
is spec 004). Each AC names its verification. Component tests assert presence, text and DOM order
(`compareDocumentPosition`), not `toBeVisible()`: in jsdom the hero lines start at `opacity: 0`
and the `IntersectionObserver` stub never fires (CL-07). Visual visibility is AC-002-15.

**FR-017 — hero headline**
- **AC-002-01** (U) — Given the EN and ES dictionaries, when `hero.role`, `hero.stack` and
  `hero.statement` are read, then they equal K-01, K-02 and K-03 exactly in each language.
- **AC-002-02** (U) — Given every string under `hero` in both dictionaries, when each is
  lowercased, then none contains "desktop" or "escritorio".
- **AC-002-03** (C) — Given the hero rendered in EN, when the visitor switches to ES, then the
  h1 "Hernán David Cardona", the role, the stack line and the statement are in the document in
  that DOM order, with the ES copy, and the component stayed mounted (no reload).

**FR-010 — Download CV**
- **AC-002-04** (U) — Given the CV data, when `cvUrl.en` and `cvUrl.es` are read, then they equal
  the BR-005 EN and ES URLs exactly.
- **AC-002-05** (C) — Given the hero rendered in EN, when the "Download CV" link is queried by its
  accessible name K-06 (EN), then it is an `<a>` inside section `home`, rendered on the first
  render with no prior interaction, with `href` = `cvUrl.en`, `target="_blank"` and a `rel`
  containing `noopener` and `noreferrer`.
- **AC-002-06** (C) — Given the hero rendered in EN, when the language switches to ES, then the
  same link has `href` = `cvUrl.es`, visible label K-05 (ES) and accessible name K-06 (ES); and
  given a stored ES preference before the first render, then the first render already links to
  `cvUrl.es` (BR-001).
- **AC-002-07** (C) — Given the hero rendered in EN and then in ES, when its CTA controls are
  listed in DOM order, then they are exactly "View my work" (K-04), "Download CV" (K-05) and
  "Get in Touch" (K-11), in that order and in the active language; activating "View my work"
  scrolls to `portfolio` and "Get in Touch" scrolls to `contact` (`scrollIntoView` called on that
  section, as today).
- **AC-002-08** (C) — Given the contact section rendered in EN and then in ES, when the "Download
  CV" link is queried, then it meets AC-002-05 and AC-002-06 with section `contact` in place of
  `home`.

**FR-011 — copy public email**
- **AC-002-09** (C) — Given the hero and the contact section rendered, when their content is
  read, then each shows `PUBLIC_EMAIL` as text, each has a button named K-07 and an empty
  `role="status"` element before any activation, and no element in either section has an `href`
  starting with `mailto:`.
- **AC-002-10** (C) — Given a working clipboard (mocked `navigator.clipboard.writeText`), when the
  hero "Copy email" control, a native `<button type="button">`, is activated by click (Enter /
  Space activation of the native button is verified in the browser by AC-002-15 in Chromium and
  AC-002-17 in WebKit; plan D-1 = A), then
  `writeText` is called with `PUBLIC_EMAIL` once per activation, the button shows K-08, and its
  status region contains K-09; after 2000 ms (fake timers) the button shows K-07 again; a second
  activation inside the window restarts the 2000 ms; after unmounting inside the window,
  `vi.getTimerCount()` is 0 and no state update runs; and the contact section's control still
  shows K-07 (independent state).
- **AC-002-11** (C) — Given `navigator.clipboard` is undefined, and separately given `writeText`
  rejects, when "Copy email" is activated, then K-10 is shown inside the control's status region,
  the test run reports no uncaught error or unhandled rejection (Vitest default), the email text
  is still rendered, and the next activation retries the write; and in ES the labels and
  messages are K-07 … K-10 (ES).
- **AC-002-12** (U) — Given the data, when `PUBLIC_EMAIL` is read, then it equals
  `"hdcardonab@gmail.com"`, the address on the profile README (BR-006).

**Cross-cutting**
- **AC-002-13** (C) — Given the hero rendered in a test environment where `navigator.clipboard`
  is undefined, when it renders, then it renders without error (the clipboard is touched only on
  activation; render-safe for spec 004).
- **AC-002-14a** (U) — Given the CV link checker, when it reads the data file, then it extracts
  exactly `cvUrl.en` and `cvUrl.es`; and when its pass function gets a fake response, then it
  passes only for final status `200` on `https://drive.google.com/file/d/<id>/view` with a
  `<title>` containing the expected file name, and fails for a `404`, a final URL on another host
  (e.g. a sign-in page), a `429` / anti-bot page, or the other language's file name.
- **AC-002-14b** (M) — Given the validation phase, when the checker runs locally against the live
  URLs, then both pass and the output and date are recorded in `validation.md`; the workflow file
  declares a weekly `schedule` and `workflow_dispatch`, read-only permissions and no secrets; and
  the first green `workflow_dispatch` run after merge is recorded as a G-Merge follow-up
  (ASM-002-14), together with a note on the 60-day auto-disable and possible anti-bot false
  alarms.
- **AC-002-15** (M) — Given the built site (`npm run preview --prefix frontend`) in Chromium, when
  the hero and the contact section are checked in EN and ES, dark and light themes, at 360×640 and
  1280×720, then:
  - **fold:** at 360×640, on first load with no scroll, the "Download CV" bounding box lies fully
    inside the viewport in EN and ES, and "View my work" and "Download CV" share the first CTA row
    with "Get in Touch" on the next row (§7); at 1280×720 the CTA group and the email row are
    inside the viewport; the measured boxes are recorded;
  - no horizontal scroll; the CTA group and email row wrap cleanly; a copy does not move the CTAs
    or re-center the hero (CL-12);
  - Tab order matches §7, with visible focus;
  - Enter / Space on "Copy email" copies the address, read back with
    `navigator.clipboard.readText()` if permitted, or by pasting into the contact form's message
    field without submitting;
  - "Download CV" opens the language's Drive file in a new tab;
  - measured contrast ratios for rest, hover and focus of the new controls in both themes are
    recorded (rest and focus pass AA; the known hover failure is DEBT-027);
  - with emulated `prefers-reduced-motion: reduce` the confirmation still appears;
  - axe is attempted on the hero and contact (0 serious / critical); if it is blocked, a manual
    a11y pass and the reason are recorded, as in spec 001;
  - **LCP no-regression** (spec v1.2; replaces "LCP ≤ 2.5 s"): run the T-01 command
    (`npx -y lighthouse@12.8.2 http://localhost:4173 --form-factor=mobile
    --only-categories=performance --output=json --quiet`) 3 times against
    `npm run preview --prefix frontend` on the same machine. It passes if the median simulated
    LCP is ≤ 7456 ms (the T-01 before-median of 6778 ms + 10 %), CLS is ≤ 0.1 in every run, and
    each run's LCP element is recorded. If the median exceeds 7456 ms, one more set of 3 runs is
    allowed, and the median of all 6 decides.
    - Tolerance: the T-01 slow-mode runs (canonical 6778 / 6962 ms, supplementary 6866 /
      7122 ms) spread 344 ms, about 5 % of 6778 ms; +10 % is about twice that spread.
    - The 6-run rule exists because the runs are bimodal (about 1.9 s or about 6.8–7.0 s), so 3
      runs can land on either side by chance.
    - NFR-001 (LCP ≤ 2.5 s) is not met before or after 002 (D-10, DEBT-028).
  Screenshots or snapshots are recorded in `validation.md`.
- **AC-002-16** (regression) — Given every code task, when `format:check`, `lint`, `typecheck`,
  `test` and `build` run with `--prefix frontend`, then all pass, the initial JS gzip grows < 10 %
  vs the spec 000 baseline, and CI's `frontend` job is green on the PR.
- **AC-002-17** (M; WebKit download approved by Hernán on 2026-11-28, installed by a plan task
  with the pinned Playwright version, ASM-002-15) — Given the built site in Playwright WebKit
  on Windows (an approximation of Safari, not
  real Safari), when the hero and the contact section are checked in EN and ES at 360×640 and
  1280×720, then the layout has no horizontal scroll, the 360×640 fold rule of AC-002-15 holds,
  and "Copy email" shows K-08 on success (or K-10 if WebKit denies the clipboard, which still
  passes if no error escapes). Results are recorded in `validation.md`, labelled "WebKit
  approximation". Real Safari stays untested (ASM-002-11). Optional, owner: a one-time check on a real iPhone or a
  free cloud device (e.g. BrowserStack) of the layout and of D-9 (email auto-linking).

## 11. Assumptions and open questions
OQ-002-01 … OQ-002-09 were answered by Hernán on 2026-11-28 ("all recommended, with nuances");
CL-02 … CL-16 were applied with the reviewer's recommended option. At G-Spec (2026-11-28)
Hernán closed OQ-002-10 (K-03, option B) and approved the one-off NFR-007 exception (§9). No
open question remains.

| ID | Type | Statement | Owner | Status |
|---|---|---|---|---|
| ASM-002-01 | ASM | The name stays as the h1; the role, stack and statement are separate lines under it (one `h1` per page) | agent | Proposed |
| ASM-002-02 | ASM | The stack line is one dictionary string, identical in EN and ES (technology names are proper names) | agent | Proposed |
| ASM-002-03 | ASM | The success confirmation lasts 2000 ms (inside the UI brief's 1.5–2 s, same as the credentials dialog); a new activation restarts it | agent | Proposed |
| ASM-002-04 | ASM | The hero and contact copy controls keep independent state; no global "copied" state or context | agent | Proposed |
| ASM-002-05 | ASM | The error message K-10 stays until the next activation, which retries; it does not auto-hide | agent | Proposed |
| ASM-002-06 | ASM | No programmatic text selection and no `document.execCommand("copy")` fallback on error; the visible, selectable address plus K-10 is the fallback FR-011 asks for | agent | Proposed |
| ASM-002-07 | ASM | Browser checks are manual with Playwright MCP, recorded in `validation.md`; the e2e suite and the full axe run stay in spec 004 (as ASM-001-10) | agent | Proposed |
| ASM-002-08 | ASM | Informational since v0.2: a Drive file that loses public access may redirect to a Google sign-in page; the §8.2 URL and title checks catch it whatever Drive answers (CL-06) | agent | Superseded by §8.2 |
| ASM-002-09 | ASM | Publishing the email as plain text adds no meaningful scraping risk: it is already public on the profile README and GitHub | agent | Proposed |
| ASM-002-10 | ASM | With three CTAs, only "Download CV" (and "View my work" on the same row) must be above the fold at 360×640; "Get in Touch" (row 2) and the email row may need a scroll on that size. Hernán's fold requirement names only "Download CV" | agent | Proposed |
| ASM-002-11 | ASM | Real iOS / macOS Safari is untested in 002: Hernán has no Apple device. WebKit on Windows (AC-002-17) is an approximation only. A free cloud device check (e.g. BrowserStack) is optional and the owner's choice | human | Confirmed (Hernán, 2026-11-28) |
| ASM-002-12 | ASM | GitHub disables scheduled workflows in a public repo after 60 days without repository activity; Hernán re-enables the CV check from the Actions tab if that happens. No keep-alive commit job is added | agent | Proposed |
| ASM-002-13 | ASM | A failed scheduled run can be a false alarm (anti-bot page or `429` for GitHub-hosted runners); the response is a `workflow_dispatch` re-run plus a manual check before touching the Drive files | agent | Proposed |
| ASM-002-14 | ASM | `workflow_dispatch` and `schedule` only run from the default branch, so the workflow's first live run happens after merge; before merge the evidence is the local checker run and AC-002-14a. The post-merge run is recorded as a G-Merge follow-up | agent | Proposed |
| ASM-002-15 | ASM | The Playwright WebKit browser is installed by a plan task, never ad hoc, with the revision that matches the Playwright version actually used to drive it (Playwright MCP is pinned to `@playwright/mcp@0.0.86`; spec 004 brings Playwright e2e). The plan names the exact command and version | human | Confirmed (Hernán approved the WebKit download, 2026-11-28) |
| OQ-002-01 | OQ | Approve the copy K-01 … K-10 and shorten K-03 so "Download CV" stays above the fold on a phone (CL-01)? | Hernán | Closed 2026-11-28: option (a). K-01 and K-02 approved as proposed; K-03 shortened to ~90–110 chars, README-faithful, smaller statement size allowed below `md`; fold check added to AC-002-15; new K-03 needs sign-off at G-Spec (OQ-002-10) |
| OQ-002-02 | OQ | Remove the "Get in Touch" hero button? | Hernán | Closed 2026-11-28: **no, keep it**. The hero has three CTAs (View my work, Download CV, Get in Touch); AC-002-07 rewritten; the 360 px layout rule is in §7 and the fold check holds with three CTAs (ASM-002-10) |
| OQ-002-03 | OQ | Confirm ASM-009 (Drive `/view` preview) and the label "Download CV"? | Hernán | Closed 2026-11-28: yes to both; ASM-009 Confirmed (brief update is a plan task); evidence in §8.2 |
| OQ-002-04 | OQ | Where does the email row sit in the contact section? | Hernán | Closed 2026-11-28: inside the "Other ways to connect" card |
| OQ-002-05 | OQ | How are the CV links checked (NFR-013)? | Hernán | Closed 2026-11-28: (b) manual check per release plus a weekly GitHub Actions workflow with `workflow_dispatch`, reading the URLs from the data file; 60-day auto-disable and anti-bot false alarms noted (ASM-002-12, ASM-002-13) |
| OQ-002-06 | OQ | Align the `<title>` here or in spec 005? | Hernán | Closed 2026-11-28: spec 005 |
| OQ-002-07 | OQ | Log D-4 as debt? | Hernán | Closed 2026-11-28: yes, DEBT-026 (plan task) |
| OQ-002-08 | OQ | Light-theme hover AA failure of `btn-secondary` and the chips: fix in 002 or log as debt? | Hernán | Closed 2026-11-28: (a) log as DEBT-027 (plan task), fix in spec 004 |
| OQ-002-09 | OQ | Which URLs does the scheduled workflow check? | Hernán | Closed 2026-11-28: (a) only the CV URLs; live demo, repo and diagram URLs stay manual per release, recorded in NFR-013 (plan task) |
| OQ-002-10 | OQ | Sign off the shortened K-03 (v0.2 draft: "I build web applications end to end: POS, e-commerce and multi-tenant platforms, shipped with tests and CI/CD.")? | Hernán | Closed 2026-11-28 (G-Spec): option B, Hernán's own direction: EN "Custom web apps, end to end: I think like the client, decide like an engineer and add AI where it pays off." (107 chars) · ES "Aplicaciones web a la medida, de punta a punta: pienso como el cliente, decido como ingeniero y sumo IA." (104 chars). Traced to README "Client work" and lines 21, 27, 96 (§5) |
| OQ-002-11 | OQ | Approve the one-off NFR-007 recorded-verification exception for AC-002-14b (recorded part), AC-002-15 and AC-002-17 (CL-04)? | Hernán | Closed 2026-11-28 (G-Spec): approved; no NFR-007 amendment |

## 12. Change log
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-11-28 | Initial draft from the roadmap row, FR-010/011/017, BR-005/006, the UI brief, the discovery brief, the current hero and contact code, and the profile README (fetched 2026-11-28, commit `20ff39c`) | — |
| 0.2 | 2026-11-28 | Applied Hernán's answers to OQ-002-01 … OQ-002-09 and CL-01 … CL-16. K-03 shortened (EN 110 / ES 109 chars, sign-off pending as OQ-002-10); hero keeps "Get in Touch" (three CTAs, 360 px row rule, fold check); ASM-009 confirmed with download evidence; CV link check = weekly workflow plus manual per release, CV URLs only, with title check; DEBT-026 / DEBT-027 and doc updates listed as plan tasks; LCP measured not assumed; token-only colors; single status region; stable copy footprint; `writeText` first awaited call in one `try / catch`; NFR-007 one-off exception for AC-002-15, AC-002-17 and the AC-002-14b record; new AC-002-14a/14b and WebKit AC-002-17; ASM-002-10 … 15 added; D-7 … D-9 recorded. Same day: Hernán confirmed both PDFs are in the right language (§8.2) and approved the WebKit download, so AC-002-17 is no longer conditional (ASM-002-15: install by a plan task with the pinned Playwright version) | Answers: Hernán 2026-11-28 · G-Spec pending |
| 1.0 | 2026-11-28 | Approved at G-Spec with changes: K-03 replaced by Hernán's option B (EN 107 / ES 104 chars; client work and AI, README "Client work" and lines 21, 27, 96); the product-kind wording is dropped from the hero; §5 BR-006 trace and D-5 updated; OQ-002-10 closed; OQ-002-11 records the approved one-off NFR-007 exception (AC-002-14b recorded part, AC-002-15, AC-002-17). Status → Approved | Hernán (G-Spec 2026-11-28) |
| 1.1 | 2026-11-28 | G-Plan approved (D-1 … D-4 as recommended). AC-002-10 amended per D-1 = A (T-00): the component test checks a native `<button type="button">` activated by click; Enter / Space activation is verified in the browser passes AC-002-15 (Chromium) and AC-002-17 (WebKit). No new dependency. Status → Planned | Hernán (G-Plan 2026-11-28) |
| 1.2 | 2026-11-28 | T-01 found the before baseline already fails NFR-001 (median mobile LCP 6778 ms, LCP element = hero h1). Hernán, option A: AC-002-15 judges LCP as no regression (median of 3 Lighthouse 12.8.2 mobile runs ≤ 7456 ms = before-median + 10 %, justified by the 344 ms slow-mode spread; one extra set of 3 allowed, 6-run median decides; CLS ≤ 0.1; LCP element recorded). §9 NFR-001 row and new §8.3 D-10; NFR-001 tracked as DEBT-028 for spec 004 | Hernán (2026-11-28) |
| 1.3 | 2026-11-29 | Status → Implemented. Validation cycle 1 APPROVED (3 focuses, 1 of 3 cycles). G-Merge approved by Hernán; PR #10 merged 2026-11-29T04:40:29Z as `3f01bc8` (head `26eef3d`; CI `frontend` + `api` green, Vercel preview green). Production (Vercel, `3f01bc8`, 2026-11-29T04:40:51Z): site 200; bundle `index-ChLx_GZk.js` carries K-03 EN/ES, the EN CV file id and the public email; "for the web and desktop" gone. First `cv-link-check.yml` `workflow_dispatch` run on `3f01bc8` green (EN and ES PASS, run 46225856773) → AC-002-14b complete (ASM-002-14). No `api/` change, no droplet deploy | Hernán (G-Merge) |
