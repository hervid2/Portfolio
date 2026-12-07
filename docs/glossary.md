# Glossary (ubiquitous language)

| Business term | Code identifier | Definition | Forbidden synonyms | Source |
|---|---|---|---|---|
| Project | `Project` (`frontend/src/types/project.ts`) | A piece of software shown as a card in the Portfolio section | Work, item, app (in code) | Existing code |
| Project kind | `ProjectKind` = `"client" \| "personal"` | Whether a project was built for and is used by a real client (`client`), or is a deployed project with no client and fictional data (`personal`) | Type, origin | Brief §5, PO-6 |
| Category | `Project.category` | Filterable product category of a project (e.g. "Web SPA", "E-commerce") | Tag, type | Existing code |
| Stack | `Project.stack` | Ordered list of technologies shown on a card | Tags, techs | Existing code |
| Live demo | `Project.liveDemoUrl` | Public URL of the running project | Preview, deploy | Existing code |
| Demo credential | `DemoCredential` | A public demo account (role, username, password) with fictional data, published on purpose | Login, user | Existing code |
| Cold-start notice | `Project.coldStartNotice` (optional `boolean`, absent = `false`; rendered by `ColdStartNotice`) | A bilingual note on a card warning that the demo's first load may be slow; `true` only for the project ids in the demo audit's `coldStartProjectIds` (a measured first load > 10 s). The 2026-11-27 audit measured none, so no card sets it today | Warning, banner, delay flag | Spec 001 (plan §1.1), FR-019 |
| Demo audit | `docs/discovery/demo-audit.md` | Dated record (`auditDate`) of checking every live demo, code link, demo video and demo credential, plus first-load latency, under BR-008. Its machine-readable summary (`verifiedUsernames`, `ownerExceptionUsernames`, `coldStartProjectIds`) is the gate for publishing credentials and cold-start notices, and unit tests compare `projects.ts` with it. A credential is published only if `verified`, or listed as an owner exception. First run closed 2026-11-27 (spec 001): 7 credentials verified, 1 owner exception (FlyWorkFlow Super Admin, owner-verified), no cold-start notice | Demo test, QA report | Spec 001, FR-019 |
| Demo video | `Project.demoVideoId` | YouTube video id per language | Trailer | Existing code |
| Preview clip | `Project.previewVideoUrl` | Muted looping clip played on card hover | GIF | Existing code |
| Case study | `CaseStudy` | Long-form narrative of a project: Problem → Role → Decisions (and why) → Mistakes and fixes → Result | Article, post, blog | PO-3 |
| Architecture map | `ArchitectureMap` | Interactive diagram of a project's components, connections and guided views, shown in a modal | Diagram (in code), chart | PO-12 |
| Map node | `ArchitectureNode` | One component of an architecture map (e.g. "API on AWS Lambda") | Box, block | PO-12 |
| Map edge | `ArchitectureEdge` | A directed connection between two map nodes | Link, arrow | PO-12 |
| Map view | `ArchitectureView` | A named guided focus over a subset of nodes (e.g. "A request") | Tour, step | FlyWorkFlow Archify JSON |
| Testimonial | `Testimonial` | A short authorized quote from a client with name and role | Review, recommendation (in code) | PO-11 |
| CV | `cvUrl` | The curriculum vitae PDF in the active language, hosted on Google Drive | Resume (in code, use `cv`) | PO-1 |
| CV link check | `checkCvLinks` (`frontend/src/utils/cvLinkCheck.ts`); workflow `.github/workflows/cv-link-check.yml` | The scheduled (weekly) and manual check of the two CV URLs (EN, ES) under spec 002 §8.2: each must return 200 on the Drive `/view` page of the expected file id, with the expected file name in its `<title>`. Run with `npm run check:cv-links --prefix frontend`; it needs the network and is not part of `npm test` | CV ping, link test | Spec 002, NFR-013 |
| Public email | `PUBLIC_EMAIL` | The contact email shown with a copy button | Mail | PO-1 |
| Skill | `Skill` (`frontend/src/types/skill.ts`) | A technology shown in the About → Skills grid | Tech, tool | Existing code |
| Language | `Language` = `"en" \| "es"` | UI language; persisted preference | Locale (in code), lang | Existing code |
| Dictionary | `AppDictionary` (`frontend/src/types/i18n.ts`) | Typed set of UI strings per language | Translations, messages | Existing code |
| Theme mode | `ThemeMode` = `"dark" \| "light"` (`frontend/src/types/theme.ts`; state in `frontend/src/hooks/useThemeMode.ts`) | Visual theme; persisted preference | Color scheme | Existing code |
| Contact message | `ContactMessage` (Prisma) | A message submitted through the contact form | Lead, inquiry | Existing code |
| Section | DOM id `home` · `portfolio` · `about` · `contact` | A top-level part of the home page | Page (for these) | Existing code |
| CAPTCHA verifier | `CaptchaVerifier` (`api/src/domain/interfaces/CaptchaVerifier.ts`) | Port that checks a Turnstile token server-side; `NoopCaptchaVerifier` accepts every token when CAPTCHA is disabled | Bot check, recaptcha | Existing code; injected into the use case by spec 000 (CL-01) |
| Submission command | `SubmitContactMessageCommand` (`api/src/types/contact.ts`) | Input of `SubmitContactMessageUseCase.execute`: the parsed contact fields plus `captchaToken` and the optional `remoteIp` | Request, payload (in the use case) | Spec 000 (C-08) |
| Submission outcome | `SubmitContactMessageResult` = `{ status: "accepted" }` \| `{ status: "captcha-rejected" }` | Typed result of `SubmitContactMessageUseCase`; the controller maps `captcha-rejected` to `400 {"message":"Captcha validation failed"}` | Error code, response (in the use case) | Spec 000 plan |
| API logger | `logger` (`api/src/infrastructure/logging/logger.ts`) | The only place the API writes to the console (`info`, `warn`, `error`) | Console (in app code), log helper | Spec 000 (CL-03) |
| Required check | CI job ids `frontend` · `api` | A GitHub Actions job whose name is a required status check on `main` | Pipeline, build (for these) | Spec 000 (CL-08, CL-18) |
| Route / route table | `AppRoute` · `AppRouteId` = `"home" \| "notFound"` · `ROUTES` (`frontend/src/data/routes.ts`) | One public URL path of the site with its page component, output file and primary text; the *route table* (`ROUTES`) is the typed list of all routes | — | Spec 004 §6, plan §1.2 |
| Pre-rendered HTML | `dist/<outputFile>` (written by `frontend/src/prerender.ts`) | The HTML file written at build time for one route, containing the route's primary text before any JavaScript runs | SSR page, static page | Spec 004 §6, FR-012 |
| Not-found page | `NotFoundPage` (`frontend/src/NotFoundPage.tsx`); file `404.html` | The bilingual, branded page served with HTTP 404 for any path not in the route table, with a link home | 404 page, error page | Spec 004 §6, FR-023, UI-09 |
| Content check | `check:prerender` (`frontend/vitest.prerender.config.ts`); CI step "Content check (NFR-005)" in job `frontend` | The check, run after the build, that asserts each route's primary text is in its pre-rendered HTML. Run with `npm run check:prerender --prefix frontend` | — | Spec 004 §6, NFR-005 |
| Shareable route | `ShareableRoute` (`path !== null`; narrowed by `isShareableRoute`, `frontend/src/data/routes.ts`) | A route of the route table with a URL path; it gets the link-preview tags and the canonical link. The not-found page (`UnlistedRoute`, `path: null`) is not shareable | — | Spec 005 §6, plan §1.1 |
| Head metadata | `RouteHead` (`frontend/src/components/layout/RouteHead.tsx`); copy in `AppDictionary.head` | The per-route title, meta description and link-preview tags written into the route's pre-rendered HTML head. Title and description follow the active language after hydration; the preview tags and the canonical link stay EN | — | Spec 005 §6, plan §1.2 |
| Open Graph image | `OG_IMAGE_PATH` (`frontend/src/data/linkPreview.ts`; file `frontend/public/og-image.png`); tag `og:image` | The 1200×630 image a link unfurler shows in the preview card of a shared route, rendered by `npm run og:image --prefix frontend` | — | Spec 005 §6, plan §1.4 |

> One concept = one name across the whole system (documents, code, database, UI).
