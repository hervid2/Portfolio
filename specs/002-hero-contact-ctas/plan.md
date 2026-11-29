# Plan — Spec 002
Spec: `specs/002-hero-contact-ctas/spec.md` v1.0 (Approved, G-Spec 2026-11-28) ·
Planned: 2026-11-28 · Status: Approved (G-Plan 2026-11-28, Hernán; D-1 … D-4 as recommended) ·
Spec now v1.1 (AC-002-10 amended by T-00)

Checked on 2026-11-28 (Art. 14):
- `npm view @playwright/mcp@0.0.86 dependencies` → `playwright` and `playwright-core`
  `1.66.0-alpha-2026-11-18`. WebKit must come from that exact version (ASM-002-15).
- `npm view lighthouse@12.8.2 engines.node license time` → `>=18.16`, Apache-2.0, published
  2025-08-28. Every 13.x release needs Node `>=22.19`; this machine runs 22.17, and upgrading Node
  is an owner stop (constitution Title VI).
- `npm view @testing-library/user-event` → latest 14.6.13 (2026-11-18, 10 days old), MIT, 440 kB
  unpacked, peer `@testing-library/dom >=7.21.4`. Only relevant if D-1 option B is picked (§7).

Code read for this plan: `components/sections/{HeroSection,HeroIntro,HeroActions,HeroProfileLinks,
ContactSection,ContactAlternatives}.tsx`, `components/ui/{CredentialRow,CredentialsModal}.tsx`,
`context/LanguageContext.tsx`, `hooks/useLanguage.ts`, `i18n/{en,es,dictionaries.test}.ts`,
`types/{i18n,project}.ts`, `utils/motionPresets.ts`, `styles/index.css`, `tailwind.config.ts`,
`test/setup.ts`, `vitest.config.ts`, `tsconfig{,.node}.json`, `eslint.config.js`, `package.json`,
`.github/workflows/ci.yml`, `.harness/mcp.md`, `.harness/sync-claude-code.mjs`,
`docs/architecture/overview.md`, and the `testing-conventions` and `i18n-dictionaries` skills.

## 1. Technical approach (and discarded alternatives)

### 1.1 Data: `frontend/src/data/contact.ts` (new)
- `export const PUBLIC_EMAIL = "hdcardonab@gmail.com";` (glossary "Public email").
- `export const cvUrl: Record<Language, string>`: the BR-005 URLs. `Record<Language, string>` has
  the same keys as a `{ en; es }` field and follows the data rule of constitution Title III.
- `export const CV_FILE_NAME: Record<Language, string>`: `Hernan_Cardona_CV_EN_ATS.pdf` /
  `Hernan_Cardona_CV_ES_ATS.pdf` (BR-005). Only the link checker uses it, for the title test in
  spec §8.2.
- *Discarded:* adding these to `projects.ts` (they are not project content); env vars (they are
  public content, not configuration, NFR-009).

### 1.2 Dictionary keys
- `hero.role` and `hero.statement` get new values (K-01, K-03). New `hero.stack` (K-02, same
  value in EN and ES). `hero.ctaPrimary` and `hero.ctaSecondary` stay unchanged (K-04, K-11).
- New group `contactActions` (the hero and the contact section share it, spec §6):
  `downloadCv` (K-05), `downloadCvAccessibleName` (K-06), `copyEmail` (K-07),
  `emailCopied` (K-08), `emailCopiedAnnouncement` (K-09), `copyEmailError` (K-10).
- *Discarded:* duplicating these keys under `hero` and `contact` (two copies of the same copy
  that can drift).

### 1.3 Copy behavior: `hooks/useCopyToClipboard.ts` (new)
- `useCopyToClipboard(text: string): { copyStatus: CopyStatus; copyText: () => Promise<void> }`,
  with `type CopyStatus = "idle" | "copied" | "error"`.
- `copyText`:
  - is `try { await navigator.clipboard.writeText(text); … } catch { … }`;
  - `writeText` is the first awaited expression (spec §8.1, Safari user activation);
  - the `try` covers E1's synchronous `TypeError` and E2's rejection (CL-09).
- On success: `copied`, and the 2000 ms timer is reset (`COPY_CONFIRMATION_MS = 2000`, ASM-002-03).
  On error: `error`, and any pending timer is cleared. K-10 stays until the next call (ASM-002-05).
- The timer id is kept in a `useRef`; a `useEffect` cleanup clears it on unmount (A6; AC-002-10
  checks `vi.getTimerCount()`).
- `navigator` is read only inside `copyText`, never at render (AC-002-13, ADR-0003 render-safety).
- *Discarded:* reusing `CredentialsModal.handleCopy` (no error handling, D-4 / DEBT-026); a
  `document.execCommand` fallback (ASM-002-06); a toast library (new dependency).
- The credentials dialog is **not** migrated to the hook here (out of scope, DEBT-026).

### 1.4 UI components (new, `components/ui/`)
- **`CopyEmailControl.tsx`**: one component used in the hero and in the contact card.
  - It shows the address (K-12) as plain selectable text, then a `<button type="button">` with
    the copy icon and the label: K-07, or K-08 while `copied`.
  - Below them is one `role="status"` element (`aria-live="polite"`), rendered empty from the
    first render (CL-11). On success it holds K-09 in a `sr-only` span; on error it holds K-10
    as visible `text-sm text-text-secondary` text (CL-03).
  - **Stable footprint (CL-12):**
    - the button has a min-width from the Tailwind scale that fits the longest label of K-07 /
      K-08 in both languages, plus the icon ("Copiar correo"), chosen by the implementer and
      measured at T-05;
    - the status element reserves two lines (`min-h-10`), so K-10 appearing or the label changing
      never resizes the hero and the `layout` wrapper does not re-center.
  - Icon: the copy glyph shapes from `CredentialRow` (the `rect` + `path`), in `currentColor`,
    `aria-hidden="true"`. There is no green check mark: the success state is the label change
    (CL-03). The SVG is inlined in the component; `CredentialRow` is not touched.
  - *Note (validation C-06, 2026-11-28):* `select-all` on the email text is accepted. One tap or
    click selects the whole address, which helps the manual-copy fallback that K-10 asks for
    (spec A7 only forbids `user-select: none`; this is CSS, not programmatic selection). The
    trade-off is that partial selection is no longer possible.
  - Props: `className?: string` (the hero centers the row, the contact card left-aligns it).
  - It reads its strings from `useLanguage()` and `PUBLIC_EMAIL` from `data/contact.ts`.
- **`DownloadCvLink.tsx`**: a `motion.a` with:
  - `href={cvUrl[language]}`, `target="_blank"`, `rel="noopener noreferrer"`;
  - `aria-label` K-06 and visible text K-05;
  - `whileHover` with `HOVER_LIFT_Y_SMALL` / `HOVER_SPRING`, as the sibling links.

  Prop `className: string`: the hero passes `btn-secondary` plus responsive padding, the contact
  card passes the outlined chip classes. No icon asset is added.
- *Discarded:* separate hero and contact versions (duplicated behavior); `window.open` from a
  button (pop-up rules, E5; loses the native link semantics).

### 1.5 Hero (UI-01) and the fold rule at 360 px
**Measured on 2026-11-28 (planner, Playwright MCP on `npm run dev`, dark theme, 360×640).**
- **Method:** the v1.0 copy (K-01 … K-03, three CTAs, an email row) was injected into the live
  DOM. No file was changed and the server was stopped afterwards. The navbar ends at 117 px
  (DEBT-024).

| Layout variant (below `md`) | Lang | View my work | Download CV | Get in Touch | Email row | Fold OK? |
|---|---|---|---|---|---|---|
| As today: statement `mt-7 text-xl`, CTA row `mt-10 gap-4`, buttons `px-6` | EN | 573–622 (row 1, alone) | 638–687 (row 2) | 638–687 (row 2) | 711–749 | **No** |
| As today | ES | 573–622 (row 1, alone) | 638–687 (row 2) | 638–687 (row 2) | 711–749 | **No** |
| **Chosen:** statement `mt-5 text-lg`, CTA row `mt-8 gap-3`, buttons `px-4` | EN | 529–578 (row 1) | 529–578 (row 1) | 590–639 (row 2) | 663–701 | **Yes** |
| **Chosen** | ES | 529–578 (row 1) | 529–578 (row 1) | 590–639 (row 2) | 663–701 | **Yes** |
| Fallback: statement `mt-4 text-base`, CTA row `mt-6 gap-3`, stack `mt-2` | EN / ES | 505–554 | 505–554 | 566–615 | 639–677 | Yes |

- No horizontal scroll in any variant (`scrollWidth` 345 ≤ 360).
- At 1280×720 the chosen variant (ES) puts the CTA row at 443–492 and the email row at 516–554,
  both inside the viewport. This was measured with `px-4` applied at all widths, so the real
  `md:px-6` row is a little wider but no taller.
- **Rule for T-08:**
  - Use the chosen variant, with each class reverting at `md`: statement
    `mt-5 text-lg md:mt-7 md:text-xl`; CTA group `mt-8 gap-3 md:mt-10 md:gap-4`; each CTA adds
    `px-4 md:px-6` on top of `btn-primary` / `btn-secondary`.
  - **Why not edit `.btn-*`:** the semantic classes are also used by the contact form's submit
    button. The responsive padding goes on the hero CTAs only.
  - If the real-component measurement at T-08 fails the fold (fonts, motion), switch to the
    fallback row. It is pre-approved here, so no new approval is needed.
  - "Get in Touch" sits on row 2 at 360 px (ASM-002-10). From `sm` up the three CTAs share one
    row where they fit.
- Stack line: `mt-3 text-sm text-text-secondary`, a plain paragraph. The ` · ` separators are
  part of the string (ASM-002-02).
- Order of the stagger children: h1 → role → stack → statement → CTA group → email row →
  profile links. `HeroSection` adds the email row as
  `<motion.div variants={fadeUpVariants}><CopyEmailControl … /></motion.div>`.
- *Discarded:*
  - moving the CTAs above the role line (breaks the brief's hero order);
  - hiding the stack line below `sm` (FR-017 requires the stack);
  - shrinking the h1 (it is the identity anchor, and its size has nothing to do with the fold
    problem).

### 1.6 Contact (UI-04)
- `ContactAlternatives` card, top to bottom:
  - a chips row with "Download CV" (first, the recruiter's priority), then GitHub and LinkedIn;
  - the `CopyEmailControl`, left-aligned, inside the same card (OQ-002-04).
- The chip classes stay as they are. Their light-theme hover stays below AA; that is DEBT-027
  (D-7).
- *Discarded:* a second card (spreads the contact options apart).

### 1.7 LCP (NFR-001, CL-02)
- Before (T-01) and after (T-09): Lighthouse mobile on `npm run preview --prefix frontend`, same
  machine, 3 runs each, median reported, run with `npx -y lighthouse@12.8.2` (D-3). Record the
  LCP element, LCP time and CLS.
- **Criterion (spec v1.2, Hernán option A, 2026-11-28):** the before baseline already fails
  NFR-001 (median 6778 ms, LCP element = hero h1, `baseline.md`), so 002 is judged by **no
  regression**:
  - after-median simulated LCP ≤ **7456 ms** (6778 ms + 10 %);
  - CLS ≤ 0.1 in every run;
  - each run's LCP element recorded;
  - if the median is above 7456 ms, one more set of 3 runs, and the 6-run median decides.

  The tolerance and the 6-run rule are justified in spec AC-002-15: a 344 ms slow-mode spread,
  and runs that fall in two modes. NFR-001 itself is DEBT-028 (spec 004).
- **Pre-approved contingency (T-13, conditional, D-4):** triggered only if the no-regression
  criterion fails **and** the after LCP element is a delayed stagger child (role, stack line or
  statement).
  - That element gets the h1 treatment: it moves out of the stagger delay and keeps
    `fadeUpVariants`, with `transition={{ delay: 0 }}` on that element only. Then re-measure
    with the same criterion.
  - If the criterion fails with the h1 as the LCP element, T-13 does not apply (the h1 has no
    stagger delay; its fade-in is DEBT-028): stop and escalate.
  - If the criterion passes, T-13 is skipped and the reason is recorded.

### 1.8 CV link check (NFR-013; spec §8.2, flow D)
- **`utils/cvLinkCheck.ts`** (new, pure and typed):
  - `evaluateCvLinkResponse(response: CvLinkResponse, expected: { id: string; fileName: string })
    → CvLinkResult`, where `CvLinkResponse` is `{ status; finalUrl; html }`. It passes only when:
    - status is `200`;
    - `finalUrl` equals `https://drive.google.com/file/d/<id>/view`, ignoring a query string;
    - the `<title>` contains `fileName`.
  - `checkCvLinks(fetchPage: FetchPage): Promise<CvLinkResult[]>` iterates `["en", "es"]` and
    reads `cvUrl` and `CV_FILE_NAME` by importing `data/contact.ts`. That import is how it "reads
    the URLs from the data file", with no second copy (CL-05). It extracts the id from the URL.
  - *Note (validation C-10, 2026-11-28):* the implementation returns `Promise<CvLinkReport[]>`.
    `CvLinkReport extends CvLinkResult` and adds `language` and `url`, so it is still assignable
    to `CvLinkResult[]`; the live runner needs those fields for its per-language output.
  - The default `fetchPage` uses Node 22's global `fetch` (`redirect: "follow"`) and returns
    `response.status`, `response.url` and `await response.text()`.
- **`utils/cvLinkCheck.test.ts`** (unit, AC-002-14a): uses a fake `fetchPage`, with no network.
- **Live runner** `utils/cvLinkCheck.live.ts`:
  - It is a Vitest file (`describe` / `it`) that calls `checkCvLinks()` with the real fetch, logs
    one line per language through `expect` messages, and fails if any result fails.
  - The `.live.ts` suffix keeps it out of the normal suite, which only picks up `*.test.*`.
  - It runs with **`frontend/vitest.links.config.ts`** (new): `mergeConfig(viteConfig, …)` for
    the `@/` alias, `environment: "node"`, no `setupFiles`, `include: ["src/**/*.live.ts"]`, no
    coverage.
  - Script: `"check:cv-links": "vitest run --config vitest.links.config.ts"`.
- `frontend/vitest.config.ts` coverage `exclude` gains `"src/**/*.live.ts"`, so the runner does
  not show as uncovered. `tsconfig.node.json` `include` gains `vitest.links.config.ts`, so the
  config is type-checked like `vitest.config.ts`.
- **Workflow `.github/workflows/cv-link-check.yml`** (new):
  - Triggers: `schedule: cron "0 13 * * 1"` (Mondays 08:00 UTC-5) and `workflow_dispatch`.
  - `permissions: contents: read`, with no secrets and no `env`.
  - One job `cv-links` on `ubuntu-latest`: `actions/checkout@v7`, `actions/setup-node@v7` with
    `node-version-file: .nvmrc` and the npm cache, `npm ci`, `npm run check:cv-links`
    (`working-directory: frontend`). These are the same action versions as `ci.yml`.
  - A header comment notes the 60-day auto-disable (ASM-002-12) and the false-alarm procedure
    (ASM-002-13).
  - It is **not** a required check (it does not run on PRs).
- *Discarded:*
  - `tsx` or `vite-node` to run a TS script: a new dependency, or a transitive binary that can
    vanish.
  - Node 22.17 `--experimental-strip-types`: it needs `.ts` extensions in imports, which
    `allowImportingTsExtensions: false` forbids, and it does not resolve the `@/` alias.
  - A `.mjs` script that regex-parses `contact.ts`: TS importing `.mjs` needs declaration files,
    and the regex can drift.
  - A PR-time check: option (c), declined.
  - A retry loop: kept out for simplicity; false alarms follow ASM-002-13.

### 1.9 WebKit pass (AC-002-17, ASM-002-15; D-2)
- **Install (T-12):** `npx -y playwright@1.66.0-alpha-2026-11-18 install webkit`. This is the
  exact `playwright-core` version that `@playwright/mcp@0.0.86` depends on, so the browser
  revision matches.
  - It downloads into the Playwright browser cache (`%LOCALAPPDATA%\ms-playwright`). It is not a
    project dependency, and nothing is added to `package.json`.
  - Verify: `ls "$LOCALAPPDATA/ms-playwright" | grep -i webkit`.
- **Drive WebKit from the agent:** add a second approved MCP server `playwright-webkit` to
  `.harness/mcp.md`, using the same pinned package with
  `args: ["-y", "@playwright/mcp@0.0.86", "--browser", "webkit", "--isolated"]`. Then regenerate
  `.mcp.json` with `node .harness/sync-claude-code.mjs`. A new MCP server entry needs Hernán's
  approval (`.harness/mcp.md` rules), so this is D-2. MCP servers load at session start, so the
  WebKit validation runs in a fresh session.
- Spec 004 will bring a Playwright test dependency. Its version must then match, or the WebKit
  install is redone with it (R-7).

### 1.10 Keyboard activation in component tests (AC-002-10; D-1)
The project has no `@testing-library/user-event`, and the `testing-conventions` skill (rule 3)
says to use `fireEvent`. In jsdom, `fireEvent.keyDown(button, { key: "Enter" })` does **not**
trigger a click, so a `fireEvent` test cannot prove Enter / Space activation. There are two
options (D-1):
- **A (recommended, no dependency):**
  - The component test asserts the control is a native `<button type="button">`, whose Enter and
    Space activation the browser provides, and activates it with `fireEvent.click`.
  - The real Enter / Space activation is proven in the browser by AC-002-15 (Chromium) and
    AC-002-17 (WebKit), which already list it.
  - This needs a one-line spec amendment to AC-002-10 (v1.1, Art. 13), approved with G-Plan.
- **B:** add `@testing-library/user-event` `14.6.10` (exact, published 2026-11-12, ≥ 2 weeks old;
  14.6.11 … 14.6.13 are newer than two weeks) as a devDependency. Also update the
  `testing-conventions` skill rule 3 and regenerate `.claude/skills/`. Art. 10 table in §7.

### 1.11 Docs
These are plan tasks; nothing was edited during Specify.
- `docs/discovery/brief.md`: the ASM-009 row → Confirmed (Hernán 2026-11-28, spec 002 §8.2
  evidence).
- `docs/roadmap.md`: DEBT-026 (D-4) and DEBT-027 (D-7), both targeted at spec 004.
- `docs/requirements/non-functional.md` NFR-013 "Verification method": "CV URLs: weekly
  scheduled check + `workflow_dispatch` (`cv-link-check.yml`, spec 002) and manual per release;
  live demo, repo and diagram URLs: manual per release (demo audit)".
- `docs/glossary.md`: a new row "CV link check" (`checkCvLinks`, `cv-link-check.yml`): the
  scheduled and manual check of the two CV URLs under spec §8.2.
- `docs/architecture/overview.md` "Testing strategy": the live link check (config, script,
  workflow).
- `AGENTS.md` "Project commands": a row `npm run check:cv-links --prefix frontend` (network;
  manual per release).
- `docs/traceability.md`: rows FR-010, FR-011, FR-017 (last task).
- The spec 004 hand-off is recorded in DEBT-026 / DEBT-027 and needs no other file.

## 2. Files to create / modify
| Path | Action | Reason | Task |
|---|---|---|---|
| `specs/002-hero-contact-ctas/baseline.md` | create | LCP / bundle baseline before the change (§1.7) | T-01 |
| `frontend/src/data/contact.ts` | create | `PUBLIC_EMAIL`, `cvUrl`, `CV_FILE_NAME` (§1.1) | T-02 |
| `frontend/src/data/contact.test.ts` | create | AC-002-04, AC-002-12 | T-02 |
| `frontend/src/types/i18n.ts` | modify | `hero.stack`, `contactActions` group (§1.2) | T-03 |
| `frontend/src/i18n/en.ts` | modify | K-01 … K-10 EN | T-03 |
| `frontend/src/i18n/es.ts` | modify | K-01 … K-10 ES | T-03 |
| `frontend/src/i18n/dictionaries.test.ts` | modify | AC-002-01, AC-002-02 | T-03 |
| `frontend/src/hooks/useCopyToClipboard.ts` | create | Copy state machine (§1.3) | T-04 |
| `frontend/src/hooks/useCopyToClipboard.test.ts` | create | AC-002-10 / -11 (timer, unmount, E1, E2) | T-04 |
| `frontend/src/components/ui/CopyEmailControl.tsx` | create | §1.4 | T-05 |
| `frontend/src/components/ui/CopyEmailControl.test.tsx` | create | AC-002-09 … -11 (control level, EN/ES) | T-05 |
| `frontend/src/components/ui/DownloadCvLink.tsx` | create | §1.4 | T-06 |
| `frontend/src/components/ui/DownloadCvLink.test.tsx` | create | AC-002-05 / -06 (link level) | T-06 |
| `frontend/src/components/sections/HeroIntro.tsx` | modify | Stack line, statement classes (§1.5) | T-07 (T-13 if triggered) |
| `frontend/src/components/sections/HeroSection.test.tsx` | create, then extend | AC-002-03, -05, -06, -07, -09, -10, -13 | T-07, T-08 |
| `frontend/src/components/sections/HeroActions.tsx` | modify | Three CTAs, responsive padding and gap (§1.5) | T-08 |
| `frontend/src/components/sections/HeroSection.tsx` | modify | Email row child (§1.5) | T-08 |
| `frontend/src/components/sections/ContactAlternatives.tsx` | modify | CV chip + email control (§1.6) | T-09 |
| `frontend/src/components/sections/ContactAlternatives.test.tsx` | create | AC-002-08, -09, independence part of -10 | T-09 |
| `frontend/src/utils/cvLinkCheck.ts` | create | §1.8 | T-10 |
| `frontend/src/utils/cvLinkCheck.test.ts` | create | AC-002-14a | T-10 |
| `frontend/src/utils/cvLinkCheck.live.ts` | create | Live runner (§1.8) | T-11 |
| `frontend/vitest.links.config.ts` | create | Live runner config | T-11 |
| `frontend/vitest.config.ts` | modify | Coverage excludes `*.live.ts` | T-11 |
| `frontend/tsconfig.node.json` | modify | Type-check the new config | T-11 |
| `frontend/package.json` | modify | `check:cv-links` script (and, only if D-1 = B, the devDependency in T-04) | T-11 (T-04) |
| `frontend/package-lock.json` | modify | Only if D-1 = B | T-04 |
| `.github/workflows/cv-link-check.yml` | create | Weekly + dispatch CV check | T-11 |
| `.harness/mcp.md` | modify | `playwright-webkit` server (D-2) | T-12 |
| `.mcp.json` | regenerate | From `.harness/mcp.md` | T-12 |
| `.harness/skills/testing-conventions/SKILL.md`, `.claude/skills/testing-conventions/SKILL.md` | modify / regenerate | Only if D-1 = B | T-04b |
| `specs/002-hero-contact-ctas/spec.md` | modify | Only if D-1 = A: AC-002-10 wording, v1.1 | T-00 |
| `docs/discovery/brief.md` | modify | ASM-009 Confirmed | T-14 |
| `docs/roadmap.md` | modify | DEBT-026, DEBT-027 | T-14 |
| `docs/requirements/non-functional.md` | modify | NFR-013 verification method | T-14 |
| `docs/glossary.md` | modify | "CV link check" row | T-15 |
| `docs/architecture/overview.md` | modify | Testing strategy: live link check | T-15 |
| `AGENTS.md` | modify | `check:cv-links` command row | T-15 |
| `docs/traceability.md` | modify | FR-010, FR-011, FR-017 rows | T-16 |

Files **not** touched: `CredentialsModal.tsx`, `CredentialRow.tsx`, `ContactSection.tsx`,
`HeroProfileLinks.tsx`, `App.tsx`, `styles/index.css`, `tailwind.config.ts`, `index.html`,
`.github/workflows/ci.yml`, everything under `api/`. Any other file needs Hernán's approval first
(coordinator Procedure 5).

## 3. Data changes and migrations (with rollback strategy)
N/A for the database. Static content only (`data/contact.ts`, dictionaries). Rollback = revert the
task commits; nothing is persisted, and the API and Vercel settings are unchanged.

## 4. Contracts (API, events, interfaces)
- No HTTP API change.
- TypeScript contracts:
  - `useCopyToClipboard(text)` → `{ copyStatus: "idle" | "copied" | "error"; copyText(): Promise<void> }`;
  - `CopyEmailControl({ className? })`;
  - `DownloadCvLink({ className })`;
  - `evaluateCvLinkResponse(response, expected)` and `checkCvLinks(fetchPage?)` (§1.8);
  - `AppDictionary.hero.stack` and `AppDictionary.contactActions` (§1.2).
- Link-check contract: spec §8.2 (status 200 + final URL + `<title>` file name).
- Workflow contract: `schedule` + `workflow_dispatch`, `permissions: contents: read`, no secrets.

## 5. UI components
| Component | New / changed | Where | Notes |
|---|---|---|---|
| `CopyEmailControl` | new | hero, contact card | Status region present from the first render; stable footprint; token colors only |
| `DownloadCvLink` | new | hero, contact card | Native `<a>`, new tab, K-06 accessible name |
| `HeroIntro` | changed | hero | Role (K-01), stack (K-02), statement (K-03) with smaller size below `md` |
| `HeroActions` | changed | hero | View my work → Download CV → Get in Touch; `px-4 md:px-6`, `gap-3 md:gap-4`, `mt-8 md:mt-10` |
| `HeroSection` | changed | hero | Adds the email row as a stagger child |
| `ContactAlternatives` | changed | contact | Chips: Download CV, GitHub, LinkedIn; then the email control |

Every class comes from the Tailwind scale or the project tokens. No new color, palette, asset or
`@apply` class.

## 6. Testing strategy mapped to each AC
Types: U unit, C component (Testing Library + real `LanguageProvider`; `fireEvent`), M manual
recorded in `validation.md`. Test names start with the AC id (`testing-conventions` rule 5).
Expected copy comes from the dictionaries and `data/contact.ts`, never hardcoded. Presence is
asserted with `toBeInTheDocument` + DOM order (`compareDocumentPosition`), not `toBeVisible`
(CL-07).

| AC | Test(s) | Task |
|---|---|---|
| AC-002-01 | `i18n/dictionaries.test.ts`: `hero.role` / `stack` / `statement` equal K-01 … K-03 (the expected strings are constants in the test file, cross-checked with spec §7 by the reviewer) | T-03 |
| AC-002-02 | `i18n/dictionaries.test.ts`: no `hero.*` leaf contains "desktop" / "escritorio" (lowercased) | T-03 |
| AC-002-03 | `sections/HeroSection.test.tsx`: h1 → role → stack → statement in DOM order, EN then ES after `setLanguage`, same node instance (no remount) | T-07 |
| AC-002-04 | `data/contact.test.ts`: `cvUrl` equals the BR-005 URLs | T-02 |
| AC-002-05 | `ui/DownloadCvLink.test.tsx` (href, target, rel, K-06) + `HeroSection.test.tsx` (inside `#home`, first render) | T-06, T-08 |
| AC-002-06 | `DownloadCvLink.test.tsx`: language switch updates href / label / name; stored `"es"` in `localStorage` before render → ES URL on the first render | T-06 |
| AC-002-07 | `HeroSection.test.tsx`: CTA list in order K-04, K-05, K-11 in EN and ES; "View my work" / "Get in Touch" call `scrollIntoView` on `#portfolio` / `#contact` (spy on `Element.prototype.scrollIntoView`; jsdom does not implement it) | T-08 |
| AC-002-08 | `sections/ContactAlternatives.test.tsx`: the AC-002-05 / -06 assertions inside the card. The test renders `ContactAlternatives`, the card that `ContactSection` renders, because `ContactSection` pulls in Turnstile and the form hook (R-6) | T-09 |
| AC-002-09 | `CopyEmailControl.test.tsx` (text, K-07, empty `status` before activation); `HeroSection.test.tsx` and `ContactAlternatives.test.tsx` (no `a[href^="mailto:"]`); plus `grep -rn "mailto:" frontend/src` empty | T-05, T-08, T-09 |
| AC-002-10 | `useCopyToClipboard.test.ts` (fake timers: 2000 ms, restart, `vi.getTimerCount()` 0 after unmount); `CopyEmailControl.test.tsx` (`writeText` called with `PUBLIC_EMAIL` once per activation, K-08, K-09 in the status region; native `<button type="button">` activated by click, D-1 = A; Enter / Space in AC-002-15 / -17); `ContactAlternatives.test.tsx` renders the hero and the card together and checks the card still shows K-07 after a hero copy | T-04, T-05, T-09 |
| AC-002-11 | `useCopyToClipboard.test.ts` + `CopyEmailControl.test.tsx`: `navigator.clipboard` undefined (`vi.stubGlobal` / `Object.defineProperty`) and `writeText` rejecting → K-10 in the status region, email still rendered, retry calls `writeText` again; ES strings | T-04, T-05 |
| AC-002-12 | `data/contact.test.ts`: `PUBLIC_EMAIL === "hdcardonab@gmail.com"` | T-02 |
| AC-002-13 | `HeroSection.test.tsx`: renders with `navigator.clipboard` undefined, no throw | T-08 |
| AC-002-14a | `utils/cvLinkCheck.test.ts`: fake `fetchPage` called with exactly `cvUrl.en` and `cvUrl.es`; pass case; fails on 404, other host, 429 / anti-bot HTML, the other language's file name | T-10 |
| AC-002-14b | M: `npm run check:cv-links --prefix frontend` locally, output and date recorded; grep checks on the workflow file; post-merge `workflow_dispatch` run is a G-Merge follow-up | T-11, validation |
| AC-002-15 | M: Playwright MCP (Chromium) on `vite preview`: fold boxes, 1280×720, scroll width, Tab order, Enter / Space copy and read-back, CV new tab, contrast, reduced motion, axe attempt, Lighthouse (T-01 vs after) | validation (inputs from T-01, T-08, T-09) |
| AC-002-16 | The five `--prefix frontend` commands on every code task; gzip initial JS vs the spec 000 baseline (96.62 kB, `overview.md`) → < 106.28 kB; CI `frontend` green on the PR | every code task, validation |
| AC-002-17 | M: `playwright-webkit` MCP (fresh session) on `vite preview`: 360×640 and 1280×720, EN/ES, fold, scroll, copy flow; labelled "WebKit approximation" | T-12, validation |

NFR-007 one-off recorded-verification exception (approved at G-Spec): AC-002-14b (recorded part),
AC-002-15, AC-002-17.

## 7. New dependencies (justification per Art. 10)
**Default (D-1 = A): none.** No runtime or dev dependency is added.

These tools are downloaded, not added as dependencies. Each needs Hernán's go-ahead at G-Plan:
| Tool | Purpose | Alternatives (incl. "don't add it") | License | Maintenance | Size / footprint |
|---|---|---|---|---|---|
| Playwright WebKit browser (via `npx -y playwright@1.66.0-alpha-2026-11-18 install webkit`) | AC-002-17 Safari approximation (approved by Hernán 2026-11-28) | Real Safari (no Apple device); cloud devices (owner's option); don't run (approved to run) | Apache-2.0 (Playwright); WebKit LGPL/BSD | Microsoft, pinned to the MCP's Playwright | Browser cache only (~ 100 MB), outside the repo |
| `lighthouse@12.8.2` via `npx -y` (one-off, T-01 and validation) | NFR-001 LCP / CLS before and after (CL-02) | Lighthouse 13.x (needs Node ≥ 22.19, an owner stop); PerformanceObserver in Playwright MCP with CDP throttling (approximation, not the NFR-001 method); don't measure (NFR-001 unverified) | Apache-2.0 | Google; 12.8.2 published 2025-08-28 | npx cache only; uses installed Chrome |

**Only if D-1 = B:**
| Package | Purpose | Alternatives | License | Maintenance | Size |
|---|---|---|---|---|---|
| `@testing-library/user-event` `14.6.10` (exact, devDependency) | Real Enter / Space activation in component tests (AC-002-10 as worded today) | D-1 A: native `<button>` + browser checks (recommended); `fireEvent.keyDown` (does not activate in jsdom) | MIT | Testing Library org, weekly releases; 14.6.10 published 2026-11-12 | ~440 kB unpacked, dev only, no runtime cost |

## 8. Risks and mitigations
| ID | Risk | Mitigation |
|---|---|---|
| R-1 | The fold was measured by DOM injection; the real component (web fonts, motion transforms) may differ by a few px | T-08 re-measures with the real component at 360×640 EN/ES; pre-approved fallback row (§1.5) has ~25 px more margin |
| R-2 | Google answers GitHub runners with an anti-bot page or 429 → weekly false alarms | ASM-002-13: re-run with dispatch, check by hand; AC-002-14a proves the checker tells a 429 from a real break |
| R-3 | GitHub disables the scheduled workflow after 60 days without repository activity | ASM-002-12; documented in the workflow header and the validation |
| R-4 | Drive's HTML for a Node `fetch` (no browser UA) may differ from the browser page (title missing) | T-11 runs the live check locally before commit; if the title is absent for Node, stop and escalate (do not loosen §8.2 silently) |
| R-5 | Lighthouse variance between runs (T-01: bimodal, about 1.9 s or about 6.8–7.0 s) | 3 runs each, median, same machine, same build mode; +10 % tolerance; one extra set of 3 allowed (6-run median) |
| R-6 | `ContactSection` cannot be rendered in jsdom without Turnstile and the form hook | AC-002-08 is tested on `ContactAlternatives`; the full section is covered by the browser check AC-002-15 |
| R-7 | The WebKit build must match the Playwright that drives it; spec 004 brings its own Playwright | Install from the MCP's exact version (§1.9); spec 004 re-installs browsers for its pinned version |
| R-8 | Parallel agents in one checkout break `node_modules` (MEMORY) | [P] is logical only; implementer runs tasks one at a time |
| R-9 | The hero `layout` wrapper re-centers on label changes (CL-12) | Fixed min-width and reserved status space (§1.4); AC-002-15 checks |
| R-10 | DEBT-024 (117 px navbar at 360 px) eats fold space | Measured with it included; fixing it is out of scope |
| R-11 | A future edit lengthens K-03 and breaks the fold silently | AC-002-01 pins the exact copy; any copy change needs a spec change and a re-measure |

## 9. New or affected ADRs
None. Pre-rendering (ADR-0003) is respected by keeping `navigator` out of render (§1.3). No new
architecture decision: the scheduled link check is a CI job, not an architectural component.

## 10. Decisions for Hernán at G-Plan
All four approved by Hernán at G-Plan on 2026-11-28 with the recommended option: **D-1 = A**,
**D-2 = A**, **D-3 = A**, **D-4 = pre-approved**. T-04b is dropped; T-00 applies D-1.
| ID | Decision | Options | Recommended |
|---|---|---|---|
| D-1 | How to prove Enter / Space in component tests (AC-002-10) | A: native `<button>` assertion + browser checks AC-002-15 / -17; AC-002-10 reworded (spec v1.1). B: add `@testing-library/user-event@14.6.10` (dev) and update the testing skill | **A**: no dependency; browsers guarantee keyboard activation of a native button, and two browser passes already check it |
| D-2 | How the agent drives WebKit | A: add a `playwright-webkit` MCP server (same pinned package, `--browser webkit --isolated`) to `.harness/mcp.md`, regenerate `.mcp.json`. B: Hernán runs `npx -y playwright@1.66.0-alpha-2026-11-18 open --browser webkit …` by hand while the reviewer records | **A**: repeatable, recorded by the agent; same approved package, one config entry |
| D-3 | LCP measurement tool | A: `npx -y lighthouse@12.8.2` (the NFR-001 method; 13.x needs Node ≥ 22.19). B: PerformanceObserver via Playwright MCP with CDP throttling (approximation) | **A** |
| D-4 | Pre-approve the conditional tasks: T-13 (LCP contingency on `HeroIntro.tsx`) and the §1.5 fallback row | Pre-approve / decide when triggered | **Pre-approve**: both touch only files already in the plan |
