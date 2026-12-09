# Architecture — Hernán David Cardona Portfolio

## System context (actors and external systems)
- **Actors:** Visitor (recruiter, hiring manager); crawlers, AI tools and link unfurlers; Owner (operates the system through git and the database).
- **External systems:**
  - Vercel: hosting and CDN for the frontend.
  - API host (`api-portfolio.hernan-cardona.com`).
  - MySQL.
  - Cloudflare Turnstile (CAPTCHA).
  - Resend / SMTP (email).
  - Google Drive (CVs).
  - YouTube (demo videos).
  - GitHub (repos, GitHub Pages diagrams).
  - The 4 live demos.

## Containers (frontend, backend, database, external services)
```mermaid
flowchart LR
  Visitor -->|HTTPS| Vercel[Vercel CDN<br/>frontend: React SPA<br/>pre-rendered per ADR-0003]
  Vercel -->|POST /api/contact| API[Contact API<br/>Express + Zod + Helmet]
  API --> DB[(MySQL<br/>contact_messages)]
  API --> Turnstile[Cloudflare Turnstile]
  API --> Mail[Resend / SMTP]
  Vercel -.links.-> Drive[Google Drive CVs]
  Vercel -.embeds.-> YouTube
  Vercel -.links.-> Demos[4 live demos + repos]
```

## Modules and responsibilities
- **`frontend/src/`**
  - `components/layout` (Navbar, Footer)
  - `components/sections` (Hero, Portfolio, About, Contact)
  - `components/ui` (cards, modals, filter, icons)
  - `context` (language)
  - `hooks`
  - `data` (typed static content: the only content source; `routes.ts` is the route table)
  - `i18n` (EN/ES dictionaries)
  - `services/api` (contact client)
  - `utils` (motion presets, icons, safe storage, pre-render helpers)
  - Entries: `main.tsx` (client), `entry-server.tsx` + `prerender.ts` (build-time pre-render),
    `routeComponents.tsx` (route id → page), `App.tsx` (home), `NotFoundPage.tsx` (404)
- **`api/src/`** — layered, following SOLID:
  - `domain/interfaces` (CaptchaVerifier, ContactRepository, MailService)
  - `application/use-cases` (SubmitContactMessageUseCase)
  - `infrastructure` (Prisma/in-memory repositories, Turnstile/Noop CAPTCHA, Resend/Nodemailer/Noop mail)
  - `interfaces/http` (routes, controllers, middlewares, validators)
  - `config/env.ts` (fail-fast env validation)

## Pre-render pipeline (ADR-0003 Option C, spec 004)
Vite's documented SSG pattern with React 18 and Vite 5; no router and no new runtime
dependency. Every route is pre-rendered to static HTML at build time, in EN (ASM-010).

**Build chain.** `npm run build --prefix frontend` runs:
```sh
tsc -b && vite build && vite build --ssr src/prerender.ts --outDir dist-ssr && node dist-ssr/prerender.js
```
1. `vite build`: the client bundle into `frontend/dist/`; `dist/index.html` is the template.
2. `vite build --ssr src/prerender.ts`: the runner and the server entry bundled for Node into
   `frontend/dist-ssr/` (gitignored). Same mode and `.env` resolution, so the same `VITE_*`
   values; `react-helmet-async` is bundled (`ssr.noExternal`), and both builds share
   `__BUILD_YEAR__` (Vite `define`).
3. `node dist-ssr/prerender.js`: renders each route and writes `dist/index.html`,
   `dist/404.html` and, since spec 006, `dist/case-studies/<slug>/index.html`. Any render
   error, or a route taking over 30 s, rejects with
   `Pre-render failed for route <id>: …`, so the build exits non-zero. Silent on success.

The script name stays `build`, so the Vercel build command is unchanged.

**Route table.** `frontend/src/data/routes.ts` exports `ROUTES` (`AppRoute`: `id`, `path`,
`outputFile`): `home` → `/` → `index.html`, `notFound` → `null` (any path not in the table) →
`404.html`. Since spec 005 `AppRoute` is a union on `path`: a `ShareableRoute` (`path` set) also
carries `preview` (Open Graph image path and alt text); an `UnlistedRoute` (`path: null`) has no
preview; `isShareableRoute` narrows. The id → component map is `ROUTE_COMPONENTS` in
`frontend/src/routeComponents.tsx` (`home: App`, `notFound: NotFoundPage`, and one
`CaseStudyPage` wrapper per case study), kept apart so the content check can import the table
without React. Spec 006 added `caseStudyFlyworkflow` → `/case-studies/flyworkflow` and
`caseStudySlicingEdge` → `/case-studies/slicing-edge`, each with the nested `outputFile`
`case-studies/<slug>/index.html` (no `vercel.json` and no `cleanUrls`: Vercel serves an
extensionless path from `<path>/index.html`); `CASE_STUDY_ROUTE_IDS` maps slug → route id. A
new route is one entry in each file, plus, for a route whose primary text is not home's, a
branch in the content check (`getPrimaryText` in `frontend/src/utils/prerenderContent.ts`
lists every EN string of a case study for its routes).

**Case study routes (spec 006).** `frontend/src/CaseStudyPage.tsx` renders `RouteHead`, the
minimal navbar, the footer and, inside a `Suspense` boundary, `CaseStudyContent` loaded with
`lazy()`. Why: the text of both records lives in its own chunk, so it never rides in the initial
JS of `/` (AC-006-12, budget in Checks); an import guard lets only `CaseStudyContent.tsx`,
`prerenderContent.ts` and test / check files import `@/data/caseStudies`. The server waits in
`onAllReady`, so the pre-rendered HTML carries the full EN text and never the fallback; on the
client the boundary stays dehydrated until the chunk arrives. The page has no entry animation,
so the text is readable with JavaScript off (spec 006 CL-21).

**Server entry.** `frontend/src/entry-server.tsx`:
- `renderRoute(routeId)` wraps the page in `HelmetProvider` (with a context) and
  `LanguageProvider`, and returns `{ html, head }` (`head` = Helmet title + meta + link; the
  link output carries the canonical, spec 005).
- `renderElementToHtml(element, routeId)` uses `renderToPipeableStream` and pipes into a
  collecting `Writable` only in `onAllReady`, so the three `lazy()` sections are in the
  markup, never the Suspense fallback. Both `onShellError` and `onError` reject: an error
  inside a Suspense boundary never reaches `onShellError`.

**Runner.** `frontend/src/prerender.ts` reads `dist/index.html` once, renders every `ROUTES`
entry and writes `dist/<outputFile>`, first creating its parent folder with
`mkdir(dirname(target), { recursive: true })`, so nested files such as
`case-studies/<slug>/index.html` do not fail with ENOENT (spec 006 CL-19). `injectRoute`
(`frontend/src/utils/prerenderTemplate.ts`, pure) replaces `<div id="root"></div>` with
`<div id="root" data-route="<id>">…</div>` and inserts the head before `</head>`; it throws
if either marker is missing (template drift).

**Hydration.** `frontend/src/main.tsx` picks the page from `#root[data-route]` (unknown or
missing → `home`), not from the URL, so `/index.html`, trailing slashes and `/404.html` hydrate
the component that was rendered into that file. It calls `hydrateRoot` when `#root` has
children and falls back to `createRoot` when it is empty (`npm run dev` serves the unrendered
shell). The first client render matches the server: language EN, theme dark, media queries
false, footer year = build year; stored preferences are applied in mount effects
(`frontend/src/utils/safeStorage.ts`, storage access in `try/catch`), the language switch inside
`startTransition` so the dehydrated Suspense boundary hydrates instead of client-rendering. An
inline script in `frontend/index.html` adds `theme-light` before first paint. The hero `h1` has
no motion, so the server HTML carries no `opacity: 0` on it.

**Head metadata (spec 005, FR-020).** `App.tsx` and `NotFoundPage.tsx` render
`<RouteHead routeId>` (`frontend/src/components/layout/RouteHead.tsx`) instead of their own
`<Helmet>` block. It writes `<title>` and the meta description from `AppDictionary.head` in the
active language (EN in the pre-rendered HTML; the client switches them with the language). For
a shareable route it also writes, always in EN and with absolute URLs built from `SITE_ORIGIN`
(`frontend/src/data/linkPreview.ts`), never from `window.location`: `<link rel="canonical">`
(emitted through `helmet.link`), the `og:*` tags (`property`) and `twitter:card` (`name`). The
not-found route gets `robots noindex` and no preview tag. Helmet marks every tag `data-rh`, so
the client takes them over at hydration without duplicates. The content check and
`frontend/e2e/linkPreview.spec.ts` verify the tags.

**Open Graph image.** `frontend/public/og-image.png` (1200×630, served at `/og-image.png`) is
committed, not built. `npm run og:image --prefix frontend` (a manual script, like
`check:cv-links`; not part of `npm test` or the build) runs `frontend/src/og/renderOgImage.og.ts`
through `vitest.og.config.ts`: it builds the HTML of `frontend/src/og/ogImageTemplate.ts` with
the theme colors read from `src/styles/index.css`, screenshots it with Playwright's Chromium into
that file and writes three approval renders to `frontend/test-results/og-approval/`. Re-render
only on a machine matching `OG_RENDER_ENV`; Hernán approves the renders before the image is
committed.

**Not-found page.** `frontend/src/NotFoundPage.tsx` (FR-023, UI-09): `RouteHead` title,
description and `robots noindex`, the minimal navbar, a link home, the footer. Vercel serves
`dist/404.html` with status 404 for unmatched paths by default (no `vercel.json`).

**Preview parity.** `notFoundPreviewPlugin()` in `frontend/vite.config.ts` registers only a
`configurePreviewServer` middleware: an HTML `GET` / `HEAD` for a path other than `/` with no
file in `dist/` (nor `<path>/index.html`) gets status 404 and `dist/404.html`, as on Vercel,
instead of Vite's SPA fallback. Existing files fall through (200). Since spec 006 it also
rewrites an extensionless page request to `<path>/index.html` when that file exists (the query
is kept), as Vercel serves it, and it matches `dist/` paths with exact case, as Vercel and Linux
CI do, even on Windows or macOS: `/case-studies/FlyWorkFlow` is a 404. `npm run dev` is
unaffected.
The middleware answers 404 only when the request's `Accept` header includes `text/html`, as
browsers send it; a plain `curl` gets the SPA shell with 200 (Vercel answers 404 either way), so
check the preview with `curl -i -H "Accept: text/html" http://localhost:4173/does-not-exist`.

**Checks.** The content check (`npm run check:prerender --prefix frontend`, NFR-005) and the
e2e job verify the built output; see Testing strategy.

## Data, security, deployment, observability
- **Data:** content is static and compiled (see `docs/domain/model.md`). Only contact messages are persisted.
- **Security:** Helmet, a CORS allow-list, a rate limit (BR-004), Zod validation, Turnstile verified on the server, secrets in env vars only.
- **Deployment:**
  - Frontend: Vercel Git integration, root `frontend`, output `dist` (pre-rendered
    `index.html` and `404.html`; see Pre-render pipeline).
  - API: deployed separately on its own domain (host details: owner).
  - API proxy (BUG-api-trust-proxy): nginx on the same host proxies to `localhost:4000` and
    must set `proxy_set_header X-Forwarded-For $remote_addr;` and
    `proxy_set_header X-Real-IP $remote_addr;`. The app sets `trust proxy` to `loopback`, so
    `request.ip` (rate limit, Turnstile `remoteip`) is the visitor. Any change to the proxy
    topology (a CDN, a remote proxy, another hop) requires revisiting `trust proxy`.
    - **Ordering rule:** the nginx `proxy_set_header X-Forwarded-For $remote_addr;` change must
      be live before this code deploys. With the default nginx config, a client-sent
      `X-Forwarded-For` is forwarded and trusted, so clients can rotate spoofed values and
      bypass the contact rate limit.
    - **Verify:** `sudo nginx -T | grep proxy_set_header` shows both headers set to
      `$remote_addr`; six `curl -H 'X-Forwarded-For: 1.2.3.4'` POSTs to `/api/contact`, each
      with a different spoofed value, must still end in `429`.
- **Observability:** None beyond host logs (debt DEBT-003).

## Testing strategy
Set up in spec 000. Conventions (test names with AC ids, fakes, jsdom shims): the
`testing-conventions` skill (`.harness/skills/testing-conventions/`).
- **Frontend unit / component** — Vitest 3 + Testing Library in jsdom
  (`frontend/vitest.config.ts`, which extends the Vite config; setup in `frontend/src/test/`).
  Tests sit next to the code as `*.test.ts(x)`: dictionary parity, project filter, card identity,
  filter bar, language context, theme mode.
- **API unit** — Vitest 3 in Node (`api/vitest.config.ts`): the contact schema at the BR-003
  boundaries, the submit use case with fakes, and the env config. HTTP-level and middleware tests
  are deferred (ASM-000-04). The tsx scripts (`test:e2e`, `test:persistence`, `test:smtp`) stay
  as manual diagnostics.
- **Coverage** — v8, text table plus `coverage/lcov.info` in each package; reported, not gated
  (ASM-011).
- **CI** — `.github/workflows/ci.yml`, jobs `frontend` and `api` on pull requests and pushes to
  `main`: `npm ci`, `format:check`, `lint`, `typecheck`, `test` (coverage uploaded as
  `coverage-frontend` / `coverage-api`), `build`, the `frontend` step "Content check (NFR-005)"
  (`npm run check:prerender`), then guards (DEBT-005, `no-console` disables,
  this bundle baseline, harness docs, Prettier parity). Both jobs are required
  status checks on `main` (branch protection, AC-000-11, since 2026-11-26). A third job, `e2e`
  (spec 004, not required), runs `npm ci`, installs Chromium (browsers cached), `npm run build`
  and `npm run e2e`, and uploads `playwright-report/` on failure.
- **Live CV link check** (spec 002, NFR-013) — outside `npm test`, because it needs the network.
  The pure logic `frontend/src/utils/cvLinkCheck.ts` is unit-tested with a fake fetch
  (`cvLinkCheck.test.ts`, in the normal suite). The live runner `cvLinkCheck.live.ts` runs only
  with `frontend/vitest.links.config.ts` (Node environment, `include: src/**/*.live.ts`, no
  coverage) through `npm run check:cv-links --prefix frontend`. The workflow
  `.github/workflows/cv-link-check.yml` runs it weekly (Mondays 13:00 UTC) and on
  `workflow_dispatch`; it is not a required check. It is also run by hand before each release.
- **Pre-rendered content check** (spec 004, NFR-005) — `npm run check:prerender --prefix
  frontend`, after `npm run build`. The pure helpers `frontend/src/utils/prerenderContent.ts`
  (`extractRootText`, `getPrimaryText`, `findMissingText`) are unit-tested in the normal suite.
  `frontend/src/utils/prerenderOutput.check.ts` runs only with
  `frontend/vitest.prerender.config.ts` (jsdom, `include: src/**/*.check.ts`, no coverage) and
  reads `dist/`: one test per primary string per route (AC-004-05), plus the build output
  (AC-004-02), the hero `h1` with no inline transform or `opacity: 0` (AC-004-04), one title and
  description per file and `noindex` only in `404.html` (AC-004-30), and the initial JS budget
  with the lazy chunks kept out of `index.html` (AC-004-16).
- **e2e** (spec 004, NFR-003, NFR-007) — Playwright (`@playwright/test`, Chromium only, one
  worker, no retries) with `axe-core` injected from `node_modules`, never a CDN. Run
  `npm run build --prefix frontend`, then `npm run e2e --prefix frontend`;
  `frontend/playwright.config.ts` starts and stops `vite preview` on port 4173 itself. Specs in
  `frontend/e2e/` (`hydration`, `axe`, `notFound`, `firstPaint`, `contrast`, `modals`), helpers
  in `frontend/e2e/support/`; viewports 360×640 and 1280×720. Type-checked through
  `frontend/tsconfig.e2e.json`.

### Bundle baseline (NFR-002)
"Initial JS / CSS" = the gzip sizes, as printed by `vite build`, of the JS chunks and the CSS file
that `dist/index.html` references (module script + `modulepreload` links). Lazy section chunks
are excluded. Measured from a clean checkout with no `.env`, as in CI.

| Measured on | Commit | Initial JS (gzip) | Initial CSS (gzip) | Notes |
|---|---|---|---|---|
| main before spec 000 | ed051a4 | 96.46 kB | 4.24 kB | reference only |
| spec 000 baseline | 5cb5e13 | 96.62 kB | 4.24 kB | NFR-002 baseline (CI build, no VITE_* values) |
| spec 006 | 9551885 | 100.77 kB | 4.68 kB | vs spec 005 99.85 kB; headroom 5.19 % (local build) |

## Decisions (ADR index)
| ADR | Title | Status |
|---|---|---|
| [ADR-0001](../adr/0001-react-vite-spa-on-vercel.md) | React + Vite + Tailwind SPA on Vercel | Accepted (retroactive) |
| [ADR-0002](../adr/0002-layered-express-contact-api.md) | Layered Express contact API with Prisma + MySQL | Accepted (retroactive) |
| [ADR-0003](../adr/0003-routing-and-prerendering.md) | Routing and pre-rendering | Accepted — Option C (custom Vite SSG) |
| [ADR-0004](../adr/0004-architecture-maps.md) | Interactive architecture maps | Accepted — Option A (native component) |
