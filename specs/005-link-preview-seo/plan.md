# Plan — Spec 005
Spec: `specs/005-link-preview-seo/spec.md` v1.0 (Approved, G-Spec 2026-12-06, Hernán) ·
Planned: 2026-12-06 · Status: Approved (G-Plan 2026-12-06, Hernán: D-1 … D-6 all (a)) · Branch: `feat/005-link-preview-seo` at
`682238c` · Clarifications: `clarifications.md` (CL-01 … CL-19 resolved in v0.4)

Code read for this plan (read-only, at `682238c`): `frontend/{index.html,package.json,
vite.config.ts,vitest.prerender.config.ts,tsconfig.json,tsconfig.e2e.json,tsconfig.node.json,
playwright.config.ts}`, `src/{App,NotFoundPage,entry-server,prerender}.tsx|ts`,
`src/data/{routes,routes.test,projects.test}.ts`, `src/utils/{prerenderTemplate,
prerenderOutput.check}.ts`, `src/i18n/{en,es,dictionaries}.ts`, `src/types/i18n.ts`,
`src/context/LanguageContext.tsx`, `src/components/sections/HeroIntro.tsx`,
`src/components/layout/{NavbarControls,LanguageButton}.tsx`, `src/hooks/useModalBehavior.ts`,
`src/components/ui/VideoModal.tsx`, `src/styles/index.css`, `e2e/{modals,hydration,notFound}
.spec.ts`, `.github/workflows/ci.yml`, `tailwind.config.ts`.

## 0. Baselines and checks (sdd-plan step 4; measured 2026-12-06 on `682238c`)
Quiet machine: no other agent, build or suite running during the measurements (MEMORY).

| # | What the spec judges | Method | Today | Verdict |
|---|---|---|---|---|
| B-1 | Head of `dist/index.html` (AC-005-02, AC-005-09) | `npm run build --prefix frontend`, parse `dist/index.html` up to `</head>` | 66 693 B file, head 872 B. Tags: `meta charset`, `meta viewport`, favicon link, stylesheet link, `<title data-rh>` "Hernán David Cardona \| Full-stack Developer", one `meta name="description"` ("…modern web solutions."). No `og:*`, `twitter:*`, canonical | Fails AC-005-02 by design (the feature) |
| B-2 | Head of `dist/404.html` (AC-005-04) | same | 2 552 B, head 890 B: charset, viewport, favicon, stylesheet, title NF-01, description NF-03, `robots noindex` | Already meets AC-005-04 |
| B-3 | Initial JS (AC-005-16, NFR-002) | gzip of the module script referenced by `dist/index.html` (`index-BsVdwKFz.js`) | 99 215 B vs budget 106 280 B (6.6 % headroom); `check:prerender` 77 / 77 | Pass |
| B-4 | Mobile LCP (AC-005-15, NFR-001) | spec 004 `baseline.md` §1 command: build + `npm run preview -- --port 4173 --strictPort`, `npx -y lighthouse@12.8.2 … --form-factor=mobile --only-categories=performance --chrome-flags="--headless=new"`, 5 runs in a row, Chrome 158 | Runs 2015 / 3118 / 2044 / 2116 / 2374 ms; **median 2116 ms**; CLS 0.000 × 5; LCP element `h1.font-display` 5 / 5. Preview stopped by PID after the runs | Pass, 15 % headroom today; spec 004 measured 2488 ms (0.5 %); runs are noisy (one 3118 ms outlier). Flagged risk R-3 / **DEBT-031** |
| B-5 | Fonts actually loaded (retro H-8, DEBT-033) | Playwright 1.65.1 Chromium 159.0.8154.6, 360×640, `/` on preview, CDP `CSS.getPlatformFontsForNode` | `document.fonts` empty (no web font); `h1` CSS `Poppins, system-ui, sans-serif` renders **Segoe UI** (bold) on Windows; body Segoe UI Semibold; `scrollWidth` 360 | No brand font loaded (DEBT-033, out of scope). The 360 px wide-font guard already exists (AC-004-11 (g)); this spec adds no layout |
| B-6 | Public validator today (AC-005-08) | opengraph.xyz in Playwright Chromium (no login): `https://www.opengraph.xyz/url/https%3A%2F%2Fportfolio-hernan-cardona.vercel.app%2F` | Reports: og:title missing (falls back to `<title>`), og:image missing, twitter:image missing, twitter:card missing, og:site_name missing; og:description present (88 chars — it reads the meta description), title 43 chars | Fails by design. Plain `curl` gets a Vercel bot checkpoint (429); a real browser works |
| B-7 | Production reachability (M ACs) | `curl -s -o /dev/null -w "%{http_code}"` | `https://portfolio-hernan-cardona.vercel.app/` 200; `/robots.txt`, `/sitemap.xml` 404 (not-found page). Vercel previews are behind Vercel Authentication (MEMORY) | AC-005-08 and AC-005-14 run on production after merge (spec §2 last G-Merge item). LinkedIn Post Inspector needs Hernán's session |
| B-8 | DEBT-034 evidence available | `gh api repos/hervid2/Portfolio/actions/runs/47689943362/artifacts` | `playwright-report` artifacts of runs 47689943362 (14.9 MB) and 47687006116 (7.9 MB), not expired (until 2027-03-06), with `trace: retain-on-failure` traces of the failing cases. Failure text: "Shift+Tab from the player returns to Close · expect(locator).toBeFocused() failed · Received: inactive" (360×640 close button; 1280×720 Esc and close button in the first run) | Usable without any push (T-01) |
| B-9 | Linux reproduction locally (ASM-005-11) | `docker manifest inspect mcr.microsoft.com/playwright:v1.65.1-noble`; `docker info` | Image tag exists; Docker 29.7.2 CLI installed, but the Docker Desktop engine is **not running** | Local Linux needs Hernán to start Docker Desktop (D-1) |

### 0.1 Platform facts (Art. 14; checked 2026-12-06)
- **WhatsApp** (Meta, "Link previews",
  <https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/>):
  "This image should be under 600KB in size." "Image should be 300px or more in width with 4:1
  width/height or less aspect ratio." "The `<head>` … must appear within the first 300KB of the
  HTML." Community reports (Wikimedia Phabricator T282065, Wix and Shopify support threads) say
  images over ~300 KB get no preview. **Decision:** keep the spec's ≤ 300 KB cap (stricter than
  the official 600 KB, matches field reports). Our head ends at byte ~900, far inside 300 KB.
- **LinkedIn** (Help, "Make your website shareable on LinkedIn",
  <https://www.linkedin.com/help/linkedin/answer/a521928>): required tags `og:title`,
  `og:image`, `og:description`, `og:url`; "Max file size: 5 MB"; "Minimum image dimensions: 1200
  (w) x 627 (h) pixels"; "Recommended ratio: 1.91:1". 1200×630 satisfies it.
- **X** (Cards markup, <https://developer.x.com/en/docs/x-for-websites/cards/overview/markup>,
  and Getting started, <https://developer.x.com/en/docs/x-for-websites/cards/guides/getting-started>):
  a direct fetch returns HTTP 402 to automated clients, so the text was read from search-index
  excerpts of those two pages: the markup reference has an "OpenGraph fallback" column
  (`twitter:title` → `og:title`, `twitter:description` → `og:description`, `twitter:image` →
  `og:image`); `twitter:card` accepts `summary_large_image`; images "must be less than 5MB",
  JPG, PNG, WEBP and GIF supported, SVG not. **ASM-005-14 confirmed with this caveat:** emit only
  `twitter:card`; X is not an AC-005-08 validator (its public Card Validator no longer shows
  previews). Residual risk R-5.
- **Public no-login validator (OQ-005-10 (a)):** **opengraph.xyz**
  (`https://www.opengraph.xyz/url/<encoded URL>`), checked working in a real browser without
  login on 2026-12-06 (B-6). It needs a real browser (Hernán's, or an agent with Playwright); a
  bare `curl` gets a Vercel bot checkpoint. Fallback if it is down: Surmado Open Graph Checker
  (<https://www.surmado.com/tools/open-graph-checker>, states no signup), checked at use time.

## 1. Technical approach (and discarded alternatives)

### 1.1 Head metadata model (US-01, US-04, CL-10)
- **`frontend/src/data/linkPreview.ts` (new, pure, no component imports):** `SITE_ORIGIN =
  "https://portfolio-hernan-cardona.vercel.app"` (ASM-005-02), `OG_IMAGE_PATH = "/og-image.png"`
  (or `.jpg`, CL-06), `OG_IMAGE_WIDTH = 1200`, `OG_IMAGE_HEIGHT = 630`, `OG_IMAGE_ALT` (H-03,
  EN constant, ASM-005-16), `OG_IMAGE_MARKET_LINE = "Remote · US, Canada and LATAM · UTC-5"` (the
  fourth H-04 line, EN, D-3), `OG_LOCALE = "en_US"`, `OG_TYPE = "website"`, `TWITTER_CARD =
  "summary_large_image"`, and `toAbsoluteUrl(path)`.
- **`frontend/src/data/routes.ts`:** `AppRoute` becomes a discriminated union on `path`:
  `ShareableRoute` (`path: string`, `preview: { imagePath: string; imageAlt: string }`) and
  `UnlistedRoute` (`path: null`, no `preview`). `home` → `preview: { imagePath: OG_IMAGE_PATH,
  imageAlt: OG_IMAGE_ALT }`. A helper `isShareableRoute(route)` narrows. Spec 006 adds entries.
- **Dictionaries:** `AppDictionary.head: Record<AppRouteId, { title: string; description: string
  }>` in `types/i18n.ts`; `en.ts` / `es.ts` fill `head.home` (H-01, H-02 EN / ES) and
  `head.notFound` (NF-01 title moved from `notFound.title`; description = the NF-03 text, shared
  through a local constant with `notFound.message`, D-4). NFR-006 parity is enforced by the type.
- **`tsconfig.e2e.json`:** `types/i18n.ts` now imports the `AppRouteId` type from
  `@/data/routes`; a composite project must list every file it compiles (TS6307), so
  `src/data/routes.ts` and `src/data/linkPreview.ts` are added to its `include`. This is why
  `linkPreview.ts` must not import any component.
- *Discarded:* title / description in the route table (`{ en; es }` fields): CL-10 put them in
  the dictionaries, next to the existing not-found copy. *Discarded:* `HERO_NAME` moved into
  `data/`: a second move for no gain; `RouteHead` imports it from `HeroIntro.tsx` (CL-09 (a)).

### 1.2 Head rendering (US-02)
- **`frontend/src/components/layout/RouteHead.tsx` (new):** `RouteHead({ routeId })` reads
  `dictionary.head[routeId]` (active language) for `<title>` and `<meta name="description">`;
  for a shareable route it also renders, with EN values from `enDictionary.head[routeId]`
  (ASM-005-01): `<link rel="canonical" href>`, `<meta property>` for `og:title`,
  `og:description`, `og:url`, `og:type`, `og:site_name` (`HERO_NAME`), `og:locale`, `og:image`,
  `og:image:alt`, `og:image:width`, `og:image:height`, and `<meta name="twitter:card">`
  (CL-12). For `notFound` it renders `<meta name="robots" content="noindex">` and no preview
  tag. URLs come from `SITE_ORIGIN` + `route.path`, never from `window.location` (CL-17).
- **`App.tsx`:** its `<Helmet>` block and `META_DESCRIPTION` literal are replaced by
  `<RouteHead routeId="home" />` (C-05, AC-005-06). **`NotFoundPage.tsx`:** its `<Helmet>` block
  is replaced by `<RouteHead routeId="notFound" />`.
- **`entry-server.tsx` `readHead`:** returns `helmet.title + helmet.meta + helmet.link` (the
  canonical; §8.2). Helmet keeps `data-rh="true"` on every tag, so the client takes them over at
  hydration without duplicates (checked by AC-005-05).
- *Discarded:* writing the tags in `prerenderTemplate.ts` directly (string injection): the
  client would not own them, so the language switch of the title (OQ-005-02 (b)) would need a
  second mechanism.

### 1.3 Content check (US-05)
`prerenderOutput.check.ts`: `EXPECTED_HEAD` reads `enDictionary.head` (no literals, C-05,
AC-005-06); new describes for AC-005-02 (counts, attributes, values), AC-005-04 (no
`meta[property^="og:"]`, `meta[name^="og:"]`, `meta[name^="twitter:"]`, `link[rel="canonical"]`
in `404.html`), AC-005-09 (one charset, one viewport, the favicon link in both files) and
AC-005-03 (image file: signature, 1200×630, ≤ 300 KB). The AC-004-30 home literals are removed
(superseded, CL-15); its one-of-each and `noindex` checks stay. **`src/utils/imageHeader.ts`
(new):** `readImageHeader(bytes)` → `{ format: "png" | "jpeg"; width; height }` from the PNG IHDR
chunk or the JPEG SOFn marker; hand-written, no dependency (ASM-005-06).

### 1.4 Open Graph image (US-03, OQ-005-01 (b))
- **`frontend/src/og/ogImageTemplate.ts` (new, pure):** `buildOgImageHtml({ lines, colors,
  fontFamily })` returns a self-contained HTML document 1200×630: background `surface-base`,
  accent bar / name highlight in `accent-cyan`, text `text-primary` / `text-secondary`; all text
  inside a box at ≥ 60 px from every edge and within y 15 … 615 (the central 1200×600 band,
  CL-08). `readThemeColors(css)` parses the `:root` block of `src/styles/index.css` (`--name: R G
  B;` → `rgb(R G B)`), so no color value is written in the template (CL-18). `OG_IMAGE_LINES` =
  `[HERO_NAME, enDictionary.hero.role, enDictionary.hero.stack, OG_IMAGE_MARKET_LINE]` (CL-11).
  `OG_IMAGE_FONT = "Segoe UI"` and `OG_RENDER_ENV` (OS, Chromium version, font) are constants
  in this file (CL-07 (a), D-6; B-5 shows the site renders Segoe UI on the Windows render
  machine).
- **`frontend/src/og/renderOgImage.og.ts` (new):** run by `npm run og:image --prefix frontend`
  (`vitest run --config vitest.og.config.ts`, node environment, mirrors `vitest.links.config.ts`):
  reads `index.css`, builds the HTML, launches Chromium through `@playwright/test`
  (`chromium.launch()`), `setContent`, screenshots 1200×630 to `frontend/public/og-image.png`;
  if the PNG is > 300 KB it writes `og-image.jpg` (quality fixed at 85; the constant then points
  to `.jpg`, CL-06). It also writes the three approval renders (1200×630, 600×315, 2:1 crop
  1200×600 centred) to `frontend/test-results/og-approval/` (ignored: `.gitignore:4`), and
  asserts the font actually used is `OG_IMAGE_FONT` (CDP `CSS.getPlatformFontsForNode`). It is a
  manual script, not part of `npm test`, like `check:cv-links`.
- The committed image is regenerated only by re-running the script on a machine matching
  `OG_RENDER_ENV`; Hernán approves the three renders (M, ASM-005-08) before the commit that adds
  the image.
- *Discarded:* SVG rendered by a library (resvg, sharp, satori): new dependency (Art. 10;
  OQ-005-01 (d) rejected). *Discarded:* a Playwright `*.spec.ts` for rendering: it would run in
  the e2e suite on every CI run.

### 1.5 e2e (AC-005-05, CL-13, CL-17)
`frontend/e2e/linkPreview.spec.ts` (new), on build + preview (Playwright `webServer`):
(a) `/` fresh context, no stored language: after hydration exactly one of each AC-005-02 tag in
`document.head`, values equal to the pre-rendered EN ones, title / description H-01 / H-02 EN;
(b) stored ES: title / description ES, `og:*`, `twitter:card`, canonical unchanged; (c) EN →
switch to ES with the language button → title / description ES, still one of each; (d) `GET`
of the `og:image` path on the preview origin → 200, `content-type` `image/png` (or `image/jpeg`);
(e) `/?utm_source=test#portfolio` → `og:url` and canonical still `SITE_ORIGIN + "/"`.

### 1.6 DEBT-034 diagnosis and fix (O-B; US-06, US-07)
Order: evidence that needs no push first, then Linux runs. Hypotheses H-a … H-d (spec §8.3 F-8).
1. **Existing traces (T-01, no push):** download the `playwright-report` artifacts of runs
   47689943362 and 47687006116 (`gh run download <id> -n playwright-report -D <scratchpad>`),
   open the traces of the failing cases (`npx playwright show-trace` or unzip `trace.zip` and
   read the action log, console, network and DOM snapshots): was the stub document loaded when
   Tab was pressed (H-a)? where was focus after Shift+Tab — body, the iframe, another element
   (H-c / H-d)? did the keydown reach the page? Record in `debt-034.md`.
2. **Probe (T-02):** a temporary `frontend/e2e/debt034.probe.spec.ts` that, for the same dialog
   at 360×640 and 1280×720, logs per variant: the frame's load state and URL, the focused element
   inside the frame (`frame.evaluate(() => document.activeElement?.textContent)`),
   `document.hasFocus()`, a `focusin` / `focusout` / `keydown` (with `shiftKey`) log installed
   on the page before Tab, and `document.activeElement` at 0, 100, 500, 2000 ms after Shift+Tab.
   Variants: V-1 as today; V-2 wait for the frame's `load` and for focus on the stub's first
   button before Shift+Tab (H-a); V-3 `browserType.launch({ channel: "chromium" })` (full
   Chromium, new headless) instead of the default headless shell (H-b); V-4 a React-free static
   page with the same Close button + cross-origin iframe structure via `page.setContent` and the
   same stub route (H-c: if V-4 fails too, the product code is not the cause); V-5
   `page.bringToFront()` and a click on the dialog body before the keys (H-d). The probe ends
   with a deliberate failing assertion whose message is the JSON summary, so the `github`
   reporter prints it and the job uploads the report with traces (`ci.yml` uploads only on
   failure; D-2). It never touches `modals.spec.ts`.
3. **Linux runs — push point P-1:** the coordinator pushes the branch from the main checkout
   (after `gh auth status`); Hernán opens a **draft PR** `feat/005-link-preview-seo` → `main`
   (CL-01 (a)). CI then runs on every push. If D-1 = (a), the same probe also runs locally in
   `mcr.microsoft.com/playwright:v1.65.1-noble` (repo mounted read-only into a copy; `npm ci`;
   `npm run build`; `npx playwright test e2e/debt034.probe.spec.ts`), and headed with
   `xvfb-run` for the A7 evidence (CL-03).
4. **Root cause (T-03):** `debt-034.md` records environment, commands, run ids, the mechanism,
   which hypothesis held, why Windows passes, classification product / test.
5. **Fix (T-04):** product → `useModalBehavior.ts` / `VideoModal.tsx` with a red-first test on
   Linux and a Linux mutation run; test → `modals.spec.ts` (helpers or waits) keeping every
   assertion (AC-005-13). Remove the 6 `test.fixme` and the probe file. Each push of a fix
   attempt verified on Linux = one cycle (max 3, then the O-B stall rule, spec §2).
6. **Acceptance (T-05):** 3 consecutive green full `e2e` runs on the final four files
   (re-runs via `gh run rerun <id>` count; cancelled runs do not; any failure resets),
   AC-005-11 grep, AC-005-13 Linux evidence; run ids in `debt-034.md` and `validation.md`.

### 1.7 Docs (spec §2 Cross-cutting)
Glossary terms (*Head metadata*, *Open Graph image*, *Shareable route*; ASM-005-15); FR-020
priority Should + status; brief PO-10 → Should; `docs/ux/ui-brief.md` §8 OG image line → done
(D-5); `docs/architecture/overview.md` pre-render section: head metadata and the OG image
script (D-5); roadmap (row 005, DEBT-034, DEBT-031 / DEBT-033 proposals, future ideas
`robots.txt` / `sitemap.xml` / JSON-LD); traceability rows (AC-005-18).

## 2. Files to create / modify
Every file any task may touch. Anything else → stop and ask Hernán (coordinator Procedure 5).

| Path | Action | Reason |
|---|---|---|
| `frontend/src/data/linkPreview.ts` | create | Origin, image constants, H-03, market line (§1.1) |
| `frontend/src/data/linkPreview.test.ts` | create | AC-005-01, AC-005-07 (H-03 / constants, lengths) |
| `frontend/src/data/routes.ts` | modify | Discriminated union, `preview` on `home`, `isShareableRoute` |
| `frontend/src/data/routes.test.ts` | modify | AC-005-01 (unit + `@ts-expect-error` fixture) |
| `frontend/src/types/i18n.ts` | modify | `head: Record<AppRouteId, …>`; `notFound.title` removed (D-4) |
| `frontend/src/i18n/en.ts` | modify | `head.home` H-01 / H-02 EN, `head.notFound` |
| `frontend/src/i18n/es.ts` | modify | `head.home` H-01 / H-02 ES, `head.notFound` |
| `frontend/src/i18n/headCopy.test.ts` | create | AC-005-01 (every route id, both languages), AC-005-07 (BR-006, lengths) |
| `frontend/tsconfig.e2e.json` | modify | Add `src/data/routes.ts`, `src/data/linkPreview.ts` (TS6307, §1.1) |
| `frontend/src/components/layout/RouteHead.tsx` | create | Head tags per route (§1.2) |
| `frontend/src/components/layout/RouteHead.test.tsx` | create | AC-005-02 / AC-005-04 / AC-005-05 (language) at component level |
| `frontend/src/App.tsx` | modify | `<RouteHead routeId="home" />`; literals removed (AC-005-06) |
| `frontend/src/NotFoundPage.tsx` | modify | `<RouteHead routeId="notFound" />` |
| `frontend/src/NotFoundPage.test.tsx` | modify | `notFound.title` → `head.notFound.title` (D-4) |
| `frontend/src/entry-server.tsx` | modify | `readHead` adds `helmet.link` |
| `frontend/src/entry-server.test.tsx` | modify | AC-005-02 / AC-005-04 on `renderRoute` head output |
| `frontend/src/utils/prerenderOutput.check.ts` | modify | AC-005-02, 03, 04, 06, 09; AC-004-30 literals superseded |
| `frontend/src/utils/imageHeader.ts` | create | PNG / JPEG signature and dimensions (AC-005-03) |
| `frontend/src/utils/imageHeader.test.ts` | create | Unit tests of the parser |
| `frontend/src/og/ogImageTemplate.ts` | create | Template, colors from CSS variables, font, lines (§1.4) |
| `frontend/src/og/ogImageTemplate.test.ts` | create | AC-005-07 (H-04 constants), CL-08 safe area, CL-18 no color literal |
| `frontend/src/og/renderOgImage.og.ts` | create | Render script (manual) |
| `frontend/vitest.og.config.ts` | create | Config for `*.og.ts` (node environment) |
| `frontend/tsconfig.node.json` | modify | Add `vitest.og.config.ts` to `include` |
| `frontend/package.json` | modify | Script `"og:image": "vitest run --config vitest.og.config.ts"` (no dependency change) |
| `frontend/public/og-image.png` (or `.jpg`) | create | The Open Graph image (US-03) |
| `frontend/e2e/linkPreview.spec.ts` | create | AC-005-05 (§1.5) |
| `frontend/e2e/notFound.spec.ts` | modify | `notFound.title` → `head.notFound.title` (D-4) |
| `frontend/e2e/debt034.probe.spec.ts` | create, then delete | Temporary probe (T-02 → removed in T-04) |
| `frontend/e2e/modals.spec.ts` | modify | Remove the 6 `test.fixme`; test fix if test defect |
| `frontend/e2e/support/*.ts` (existing helpers) | modify if needed | Only if the root cause is in a shared helper (T-04) |
| `frontend/src/hooks/useModalBehavior.ts` (+ `.test.ts`) | modify if product defect | T-04 |
| `frontend/src/components/ui/VideoModal.tsx` (+ `.test.tsx`) | modify if product defect | T-04 |
| `specs/005-link-preview-seo/debt-034.md` | create | Root-cause record (AC-005-10, OQ-005-11 (a)) |
| `specs/005-link-preview-seo/plan.md`, `tasks.md` | create / update | This plan; task evidence |
| `specs/005-link-preview-seo/validation.md` | create (validation phase) | Evidence, links `debt-034.md` |
| `docs/glossary.md` | modify | 3 terms (ASM-005-15) |
| `docs/requirements/functional.md` | modify | FR-020 priority Should |
| `docs/discovery/brief.md` | modify | PO-10 moved to Should |
| `docs/ux/ui-brief.md` | modify | §8 OG image line (D-5) |
| `docs/architecture/overview.md` | modify | Head metadata + OG script note (D-5) |
| `docs/roadmap.md` | modify | Row 005, DEBT-034 / 031 / 033, future ideas |
| `docs/traceability.md` | modify | AC-005-18 rows |

Not touched: `.github/workflows/ci.yml` (CL-01 (a)), `frontend/playwright.config.ts` (stays
`retries: 0`), `frontend/index.html`, `frontend/src/prerender.ts`,
`frontend/src/utils/prerenderTemplate.ts`, any `api/` file, `.gitignore` (the approval renders go
to `frontend/test-results/og-approval/`, already ignored: `git check-ignore -v` → `.gitignore:4`,
checked 2026-12-06).

## 3. Data changes and migrations (with rollback strategy)
No database or `api/` change. Front-end data only: `AppRoute` union, `AppDictionary.head`,
`linkPreview.ts`. Rollback: revert the task commits; the image is a static file.

## 4. Contracts (API, events, interfaces)
```ts
// data/routes.ts
export type AppRouteId = "home" | "notFound";
interface RouteBase { id: AppRouteId; outputFile: string }
export interface ShareableRoute extends RouteBase {
  path: string; preview: { imagePath: string; imageAlt: string };
}
export interface UnlistedRoute extends RouteBase { path: null }
export type AppRoute = ShareableRoute | UnlistedRoute;
export function isShareableRoute(route: AppRoute): route is ShareableRoute;
// types/i18n.ts
head: Record<AppRouteId, { title: string; description: string }>;
// components/layout/RouteHead.tsx
export function RouteHead(props: { routeId: AppRouteId }): JSX.Element;
// utils/imageHeader.ts
export function readImageHeader(bytes: Uint8Array):
  { format: "png" | "jpeg"; width: number; height: number } | null;
```
Head output contract: see spec AC-005-02 / AC-005-04 (attributes per CL-12).

## 5. UI components
`RouteHead` (head only, no visible UI). No visual change on any screen; UI browser checks
(EN / ES, dark / light, 360 / 1280) only confirm nothing visible changed (AC-005-17).

## 6. Testing strategy (unit, integration, e2e) mapped to each AC
| AC | Test | Type | Task |
|---|---|---|---|
| AC-005-01 | `routes.test.ts` (shareable ⇒ preview; `@ts-expect-error` fixture without `preview`), `headCopy.test.ts` (every `AppRouteId` in `head` EN / ES) | U + typecheck | T-06, T-07 |
| AC-005-02 | `entry-server.test.tsx` (head output of `renderRoute("home")`), `RouteHead.test.tsx`, `prerenderOutput.check.ts` | U + B | T-08, T-09 |
| AC-005-03 | `prerenderOutput.check.ts` + `imageHeader.test.ts` | B + U | T-09, T-11 |
| AC-005-04 | `entry-server.test.tsx` (`notFound`), `prerenderOutput.check.ts` | U + B | T-08, T-09 |
| AC-005-05 | `e2e/linkPreview.spec.ts` (a) … (e) | E | T-12 |
| AC-005-06 | `prerenderOutput.check.ts` imports `enDictionary.head`; `headCopy.test.ts` asserts `App.tsx` source has no `<title>` / description literal (`readFileSync` + regex) | U + B | T-08, T-09 |
| AC-005-07 | `headCopy.test.ts` (titles, lengths, no "Full-stack"), `linkPreview.test.ts` (H-03), `ogImageTemplate.test.ts` (H-04 constants, template has no "Full-stack") | U | T-07, T-10 |
| AC-005-08 | Production: opengraph.xyz (agent, browser) + LinkedIn Post Inspector (Hernán), after re-scrape | M | T-17 |
| AC-005-09 | `prerenderOutput.check.ts` | B | T-09 |
| AC-005-10 | `debt-034.md` | M | T-01, T-03 |
| AC-005-11 | `grep -rnE "\.(fixme|skip)\(|process\.env\.CI" frontend/e2e` empty; `retries: 0` literal | B | T-04 |
| AC-005-12 | CI `e2e` on the draft PR × 3 consecutive | E (Linux CI) | T-05 |
| AC-005-13 | The 6 cases unchanged in assertions; Linux red-first + mutation (product) or headed / trace evidence (test) | E + M | T-04, T-05 |
| AC-005-14 | Production manual pass, Windows, real YouTube | M | T-17 |
| AC-005-15 | 5 Lighthouse runs, §0 B-4 method; A/B rule if > 2500 ms | M | T-14 |
| AC-005-16 | Existing AC-004-16 checks in `check:prerender` | B | every task (T-09 re-asserts) |
| AC-005-17 | Full e2e suite | E | T-12, T-16 |
| AC-005-18 | `grep` checks over the docs | B | T-13, T-15 |
| AC-005-19 | Five commands per task + final CI | B | every task, T-16 |

Mutation spot-checks (revert by the inverse edit, `testing-conventions` rule 11): remove
`helmet.link` from `readHead` → AC-005-02 canonical red; `property` → `name` on `og:title` →
AC-005-02 attribute red; add an `og:title` to `notFound` → AC-005-04 red; set `og:url` from
`window.location.href` → AC-005-05 (e) red; change `head.home.title` to "Full-stack" → AC-005-07
red; make `preview` optional in `ShareableRoute` → the `@ts-expect-error` fixture fails
`typecheck`; write `#000` in the template → CL-18 test red.

## 7. New dependencies (justification per Art. 10)
None, runtime or dev (ASM-005-06). The render script uses `@playwright/test` 1.65.1 (already a
dev dependency, `chromium` export) and Vitest 3 (already present). Image header parsing is
hand-written. Checked: no `npm install` in any task; `git diff main -- frontend/package-lock.json`
must stay empty (T-16).

## 8. Risks and mitigations
| ID | Risk | Mitigation |
|---|---|---|
| R-1 | DEBT-034 not solved in 3 cycles | Spec §2 O-B stall rule: O-A merges alone only with Hernán's G-Merge approval; `test.fixme` and DEBT-034 stay |
| R-2 | The probe makes `e2e` red on the draft PR (D-2) | `e2e` is not a required check; the probe is removed in T-04; runs counted only on final code |
| R-3 | **Thin / noisy LCP margin (DEBT-031):** today median 2116 ms (15 % headroom) but one run 3118 ms; spec 004 median 2488 ms (0.5 %) | Measure on a quiet machine; AC-005-15 A/B rule (CL-05 (a)); the change adds only head bytes, no render-blocking resource |
| R-4 | **Fonts (DEBT-033):** the OG image font depends on the render machine | Named font `Segoe UI`, `OG_RENDER_ENV` recorded, script asserts the platform font; re-render only on a matching machine (D-6) |
| R-5 | X docs not fetchable by agents (HTTP 402) | Facts from search-index excerpts (§0.1); X not an AC-005-08 validator; only `twitter:card` emitted |
| R-6 | WhatsApp field limit (≈ 300 KB) vs official 600 KB | Cap ≤ 300 KB; JPEG fallback |
| R-7 | Composite tsconfig error TS6307 after the `AppRouteId` import | Add both data files to `tsconfig.e2e.json` (T-07); `linkPreview.ts` imports no component |
| R-8 | Helmet duplicates tags after hydration or on language switch | AC-005-05 (a) … (c) count every tag |
| R-9 | `cancel-in-progress` cancels a run when pushing again | Cancelled runs do not count; wait for a run to finish before the next push or rerun |
| R-10 | Docker Desktop not running (B-9) | D-1; CI-only path still covers AC-005-10 / 12; A7 headed evidence then uses V-3 / trace probes |
| R-11 | Unfurler caches (ASM-005-12); opengraph.xyz blocks `curl` | Re-scrape before recording; use a real browser |
| R-12 | Old traces insufficient | T-02 probe with explicit logging |
| R-13 | A Linux re-render of the image differs | Only the committed PNG ships; re-render rule in `OG_RENDER_ENV` |

## 9. New or affected ADRs
None new. ADR-0003 (pre-render) is used as designed: head tags flow through Helmet into the
pre-rendered head; `readHead` gains `helmet.link`. No architecture decision changes.

## 10. Decisions for G-Plan (Hernán)
| ID | Decision | Options | Recommended |
|---|---|---|---|
| D-1 | Local Linux reproduction (B-9) — **Resolved 2026-12-06, Hernán: (a)**; Docker Desktop already running, applies from T-02 | (a) Hernán starts Docker Desktop when T-02 starts; agents run the probe in `mcr.microsoft.com/playwright:v1.65.1-noble`, headed via `xvfb-run` for A7 evidence; (b) CI only | (a) |
| D-2 | Probe on CI — **Resolved 2026-12-06, Hernán: (a)** | (a) the temporary probe fails on purpose to print its JSON and upload traces (e2e red during diagnosis); (b) a passing probe that only logs (no trace artifact) | (a) |
| D-3 | **Resolved 2026-12-06, Hernán: (a).** H-04 fourth line "Remote · US, Canada and LATAM · UTC-5" as an EN constant in `data/linkPreview.ts`, under the ASM-005-16 rationale (image is EN only, ASM-005-04) | (a) accept; (b) put it in the dictionaries with an unused ES value | (a) |
| D-4 | **Resolved 2026-12-06, Hernán: (a).** Move `notFound.title` into `head.notFound.title` (no copy change; updates `NotFoundPage.test.tsx`, `e2e/notFound.spec.ts`) | (a) move (one source); (b) keep both keys with the same text | (a) |
| D-5 | **Resolved 2026-12-06, Hernán: (a).** Also update `docs/ux/ui-brief.md` §8 and `docs/architecture/overview.md` | (a) yes; (b) no | (a) |
| D-6 | **Resolved 2026-12-06, Hernán: (a).** Render font `Segoe UI` on Windows (B-5: what the site shows on the render machine) | (a) yes; (b) another named system font | (a) |

## 11. Change log
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-06 | Initial plan from spec v1.0: baselines B-1 … B-9, platform facts, approach, files, tests, risks, decisions D-1 … D-6 | — |
| 1.0 | 2026-12-06 | G-Plan approved ("apruebo todo"): D-1 … D-6 resolved on the recommended option (a); Docker Desktop running, so D-1 (a) applies from T-02. Status → Approved | Hernán (G-Plan 2026-12-06) |
