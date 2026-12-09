# Traceability matrix

> Updated at every G-Merge. FR-001 … FR-009 are implemented but have no automated tests yet
> (DEBT-001); spec 000 adds the first ones.

| FR | BR | Spec | AC | Test(s) | Status |
|---|---|---|---|---|---|
| FR-001 | — | (existing) | — | — | ⚠️ Implemented, untested |
| FR-002 | BR-001 | (existing) / 000 | AC-000-05(a), AC-000-05(e) | `frontend/src/i18n/dictionaries.test.ts`, `frontend/src/context/LanguageContext.test.tsx` | 🧪 Tested (spec 000) |
| FR-003 | BR-002 | (existing) / 000 | AC-000-05(f) | `frontend/src/hooks/useThemeMode.test.ts` | 🧪 Tested (spec 000) |
| FR-004 | — | (existing) | — | — | ⚠️ Implemented, untested |
| FR-005 | — | (existing) | — | — | ⚠️ Implemented, untested |
| FR-006 | — | (existing) | — | — | ⚠️ Implemented, untested |
| FR-007 | BR-001 | (existing) | — | — | ⚠️ Implemented, untested |
| FR-008 | BR-003, BR-004 | (existing) / 000 | AC-000-06(a), AC-000-06(b) | `api/src/interfaces/http/validators/contactSchema.test.ts`, `api/src/application/use-cases/SubmitContactMessageUseCase.test.ts`; `api/src/scripts/*` (manual) | 🧪 BR-003 tested (spec 000); BR-004 manual |
| FR-009 | BR-006 | (existing) / 003 | AC-003-04, AC-003-07 | `frontend/src/data/skills.test.ts` (AC-003-04, incl. the T-10 `<svg>` tag guard), `frontend/src/components/sections/AboutSkillsGrid.test.tsx` (AC-003-07, incl. the T-10 DOM counts: 36 chips, 72 images) | 🧪 Tested (spec 003); confirmed at G-Merge 2026-12-05 (PR #13, `25b6536`) |
| FR-010 | BR-005 | 002 | AC-002-04 … AC-002-08, AC-002-14a, AC-002-14b | `frontend/src/data/contact.test.ts` (AC-002-04), `frontend/src/components/ui/DownloadCvLink.test.tsx` (AC-002-05, AC-002-06), `frontend/src/components/sections/HeroSection.test.tsx` (AC-002-05, AC-002-07), `frontend/src/components/sections/ContactAlternatives.test.tsx` (AC-002-08), `frontend/src/utils/cvLinkCheck.test.ts` (AC-002-14a); AC-002-14b manual: live run of `frontend/src/utils/cvLinkCheck.live.ts` (`npm run check:cv-links --prefix frontend`) and `.github/workflows/cv-link-check.yml`, recorded in `specs/002-hero-contact-ctas/validation.md` | 🧪 Tested (spec 002); confirmed at G-Merge 2026-11-29 (PR #10, `3f01bc8`) |
| FR-011 | — | 002 | AC-002-09 … AC-002-13 | `frontend/src/components/ui/CopyEmailControl.test.tsx` (AC-002-09 … AC-002-11), `frontend/src/hooks/useCopyToClipboard.test.ts` (AC-002-10, AC-002-11), `frontend/src/components/sections/HeroSection.test.tsx` (AC-002-09, AC-002-10, AC-002-13), `frontend/src/components/sections/ContactAlternatives.test.tsx` (AC-002-09, AC-002-10), `frontend/src/data/contact.test.ts` (AC-002-12) | 🧪 Tested (spec 002); confirmed at G-Merge 2026-11-29 (PR #10, `3f01bc8`) |
| FR-012 | — | 004 | AC-004-02, AC-004-04, AC-004-05, AC-004-06, AC-004-08, AC-004-30 | `frontend/src/utils/prerenderTemplate.test.ts` (AC-004-02), `frontend/src/components/sections/HeroSection.test.tsx` (AC-004-04), `frontend/src/utils/prerenderContent.test.ts` (AC-004-05, AC-004-06), `frontend/src/utils/themeBootScript.test.ts` (AC-004-30), `frontend/src/utils/prerenderOutput.check.ts` (built HTML: `npm run check:prerender --prefix frontend` after the build and CI step "Content check (NFR-005)"; AC-004-02, AC-004-04, AC-004-05, AC-004-06, AC-004-30); AC-004-08 manual: Vercel preview and production `curl`, recorded in `specs/004-routing-prerender/validation.md` (ASM-004-16; verified in production 2026-12-06, option A: the preview is behind Vercel Authentication) | 🧪 Tested (spec 004); AC-004-08 recorded in `validation.md`; confirmed at G-Merge 2026-12-06 (PR #15, `f28de9a`). Spec 005: AC-004-30 home copy superseded by AC-005-02 (the home title / description now come from `enDictionary.head.home`; AC-004-30 keeps its one-of-each and `noindex` checks, CL-15) |
| FR-013 | BR-006 | 006 | AC-006-01 … AC-006-20 | `frontend/src/data/caseStudies.test.ts` + `npm run typecheck` (AC-006-01), `frontend/src/data/projects.test.ts` (AC-006-02), `frontend/src/components/ui/CaseStudyLink.test.tsx`, `frontend/src/components/ui/ProjectCard.test.tsx`, `frontend/src/data/routes.test.ts`, `frontend/src/i18n/caseStudyCopy.test.ts` (AC-006-03), `frontend/src/components/sections/CaseStudyContent.test.tsx` (AC-006-05, AC-006-10), `frontend/src/CaseStudyPage.test.tsx` (AC-006-05, AC-006-07), `frontend/src/i18n/headCopy.test.ts`, `frontend/src/entry-server.test.tsx`, `frontend/src/utils/prerenderContent.test.ts` (AC-006-06), `frontend/src/utils/prerenderOutput.check.ts` (built HTML: `npm run check:prerender --prefix frontend`; AC-006-06, AC-006-12), `frontend/e2e/caseStudies.spec.ts` (AC-006-04, AC-006-08 home ES 360, AC-006-09, AC-006-11, AC-006-12, AC-006-20), `frontend/e2e/caseStudyHydration.spec.ts` (AC-006-07, AC-006-13), `frontend/e2e/axe.spec.ts` and `frontend/e2e/hydration.spec.ts` (AC-006-08); AC-006-16: the five `--prefix frontend` commands on every code task and CI (P-1: PR #19, run 48200103853; P-2: run 48205215174); AC-006-15 (B): `specs/006-case-studies/tasks.md` T-11 / T-13 Verify; manual: AC-006-17 (approvals in `tasks.md`), AC-006-18 (Vercel preview, before G-Merge), AC-006-14 (production after merge), AC-006-19 (follow-up by 2027-01-20, OF-5) | 🧪 Tested (spec 006); AC-006-14, AC-006-18 pending (manual); AC-006-19 follow-up |
| FR-014 | BR-006 | 001 | AC-001-01 … AC-001-05 | `frontend/src/data/projects.test.ts`, `frontend/src/utils/techIcons.test.ts` | 🧪 Tested (spec 001) |
| FR-015 | — | 001 | AC-001-06, AC-001-07 | `frontend/src/data/projects.test.ts`, `frontend/src/components/ui/ProjectCard.test.tsx` | 🧪 Tested (spec 001) |
| FR-016 | BR-006 | 001 | AC-001-08 … AC-001-12, AC-001-20 | `frontend/src/data/projects.test.ts` + `npm run typecheck` (AC-001-08), `frontend/src/components/ui/ProjectKindLabel.test.tsx`, `frontend/src/components/ui/ProjectCard.test.tsx`, `frontend/src/components/sections/PortfolioSection.test.tsx`, `frontend/src/components/ui/ProjectFilterBar.test.tsx`, `frontend/src/hooks/useProjectFilter.test.ts`; AC-001-12 recorded browser check in `specs/001-project-cards-accuracy/validation.md` (P-02); AC-001-20 browser part: T-11a frame trace | 🧪 Tested (spec 001); AC-001-12 recorded in `validation.md` |
| FR-017 | BR-006 | 002 | AC-002-01 … AC-002-03 | `frontend/src/i18n/dictionaries.test.ts` (AC-002-01, AC-002-02), `frontend/src/components/sections/HeroSection.test.tsx` (AC-002-03) | 🧪 Tested (spec 002); confirmed at G-Merge 2026-11-29 (PR #10, `3f01bc8`) |
| FR-018 | BR-006, BR-001 | 003 | AC-003-01 … AC-003-11 | `frontend/src/i18n/dictionaries.test.ts` (AC-003-01 … AC-003-03; AC-003-03 "Full Stack" check scoped to exempt the spec 006 head descriptions H-CS-03 / H-CS-04, amendment 2026-12-08, spec 006 T-06a / §5), `frontend/src/data/skills.test.ts` (AC-003-04 … AC-003-06), `frontend/src/components/sections/AboutSkillsGrid.test.tsx` (AC-003-07), `frontend/src/components/sections/AboutSection.test.tsx` (AC-003-08), `frontend/src/components/sections/ContactSection.test.tsx` (AC-003-09); AC-003-10 manual: browser pass recorded in `specs/003-about-skills-alignment/validation.md` (NFR-007 one-off exception, OQ-003-08); AC-003-11: the five `--prefix frontend` commands on every code task and CI's `frontend` job | 🧪 Tested (spec 003); AC-003-10 recorded in `validation.md`; confirmed at G-Merge 2026-12-05 (PR #13, `25b6536`) |
| FR-019 | — | 001 | AC-001-13 … AC-001-19 | `frontend/src/data/projects.test.ts` (AC-001-13 … AC-001-16, reads the audit summary), `frontend/src/components/ui/ColdStartNotice.test.tsx`, `frontend/src/components/ui/ProjectCard.test.tsx` (AC-001-17); manual: `docs/discovery/demo-audit.md` (T-12 … T-18, incl. the Slicing Edge re-audit T-14a / T-14b) for AC-001-13 (D), AC-001-15 (D), AC-001-18, AC-001-19, and the ASM-008 row in `docs/discovery/brief.md` (AC-001-15 D) | 🧪 Tested (spec 001); audit recorded, document checks passed in `validation.md`. Spec 006: AC-006-10 checks that the case study pages show no demo credentials (`CaseStudyContent.test.tsx`; the card stays their source, FR-013 row) |
| FR-020 | BR-006 | 005 | AC-005-01 … AC-005-09 | `frontend/src/data/routes.test.ts` + `npm run typecheck` (AC-005-01), `frontend/src/i18n/headCopy.test.ts` (AC-005-01, AC-005-07), `frontend/src/components/layout/RouteHead.test.tsx` (AC-005-02, AC-005-04, AC-005-05), `frontend/src/entry-server.test.tsx` (AC-005-02, AC-005-04), `frontend/src/utils/imageHeader.test.ts` (AC-005-03), `frontend/src/data/linkPreview.test.ts` and `frontend/src/og/ogImageTemplate.test.ts` (AC-005-07), `frontend/src/utils/prerenderOutput.check.ts` (built HTML: `npm run check:prerender --prefix frontend`; AC-005-02, AC-005-03, AC-005-04, AC-005-06, AC-005-09), `frontend/e2e/linkPreview.spec.ts` (AC-005-05, `npm run e2e --prefix frontend`); AC-005-08 manual: opengraph.xyz and LinkedIn Post Inspector on production after merge (T-17, `specs/005-link-preview-seo/validation.md`) | 🧪 Tested (spec 005); AC-005-08 verified in production 2026-12-07 (opengraph.xyz, LinkedIn Post Inspector; T-17); confirmed at G-Merge 2026-12-07 (PR #17, `2406222`) |
| FR-021 | BR-007 | 008 | — | — | Planned |
| FR-022 | — | 007 | — | — | Planned |
| FR-023 | BR-001 | 004 | AC-004-07, AC-004-10, AC-004-13 | `frontend/src/i18n/dictionaries.test.ts` (AC-004-07), `frontend/src/NotFoundPage.test.tsx` (AC-004-10), `frontend/e2e/notFound.spec.ts` (AC-004-13, `npm run e2e --prefix frontend`); also AC-004-30 (`noindex` only in `404.html`, `prerenderOutput.check.ts`) and AC-004-08 (production 404, manual) | 🧪 Tested (spec 004); AC-004-08 verified in production 2026-12-06; confirmed at G-Merge 2026-12-06 (PR #15, `f28de9a`) |

Spec 001 regression ACs, shared by FR-014, FR-015, FR-016 and FR-019: AC-001-21 (the five
`--prefix frontend` commands on every code task, plus CI's `frontend` job: green on PR #8, run
46102964883)
and AC-001-22 (DEBT-013: `frontend/src/components/sections/PortfolioGrid.test.tsx`, T-11
`forwardRef` and T-11a positioned grid with its browser frame trace). Spec 001 rows written at
T-19 (2026-11-27); confirmed at G-Merge 2026-11-27 (P-03; PR #8 merged as `da9dece`).

Spec 002 cross-cutting ACs, shared by FR-010, FR-011 and FR-017: AC-002-15 (Chromium browser
pass at 360×640 and 1280×720, EN/ES, dark/light: fold, Tab order, Enter / Space copy, contrast,
reduced motion, axe, LCP no-regression against `specs/002-hero-contact-ctas/baseline.md`) and
AC-002-17 (Playwright WebKit approximation), both manual and recorded in
`specs/002-hero-contact-ctas/validation.md` (NFR-007 one-off exception, approved at G-Spec
2026-11-28); AC-002-16 (the five `--prefix frontend` commands on every code task, the initial JS
gzip budget and CI's `frontend` job: green on PR #10, head `26eef3d`); AC-002-14b completed by the
first post-merge `cv-link-check.yml` run (46225856773). Spec 002 rows written at T-16
(2026-11-28); confirmed at G-Merge 2026-11-29 (PR #10 merged as `3f01bc8`).

Spec 004 ACs outside the FR rows (written at T-33, 2026-12-06; confirmed at G-Merge). Test files are
under `frontend/`:
- ADR-0003 route table, SSG and hydration: AC-004-01 (`src/data/routes.test.ts`), AC-004-03
  (`src/entry-server.test.tsx`), AC-004-09 and AC-004-28 (FR-002 / BR-001, FR-003 / BR-002:
  `src/context/LanguageContext.test.tsx`, `src/hooks/useThemeMode.test.ts`,
  `src/utils/safeStorage.test.ts`, `src/utils/themeBootScript.test.ts`), AC-004-11
  (`e2e/hydration.spec.ts`), AC-004-27 (`src/hooks/useThemeMode.test.ts`), AC-004-29
  (`src/components/layout/Footer.test.tsx`).
- NFR-001: AC-004-04 (FR-012 row), AC-004-14 (`e2e/firstPaint.spec.ts`), AC-004-15 manual (5
  Lighthouse runs, median LCP 2488 ms, `specs/004-routing-prerender/baseline.md` §7; thin margin
  DEBT-031); AC-005-15 manual (spec 005 no-regression re-measurement: 5 Lighthouse 12.8.2 mobile
  runs, median LCP 2056 ms, CLS 0.000, LCP element the `h1` 5 / 5,
  `specs/005-link-preview-seo/tasks.md` T-14). Spec 006 record (no AC): median LCP 1726 ms over 5
  runs, CLS 0 (`specs/006-case-studies/tasks.md` T-12).
- NFR-002: AC-004-16 (`src/utils/prerenderOutput.check.ts`: initial JS gzip < 106.28 kB, lazy chunks
  separate); AC-005-16 (same check, with the spec 005 head copy in the bundle); AC-006-12 (same
  check plus the lazy `CaseStudyContent` chunk, absent from `dist/index.html`; initial JS 100 766 B
  gzip, +0.92 % vs spec 005, headroom 5.19 %, spec 006 T-12).
- NFR-003: AC-004-12 (`e2e/axe.spec.ts`, local `axe-core`), AC-004-31 (`e2e/contrast.spec.ts`,
  `src/components/ui/ProjectCard.test.tsx`, `src/components/ui/ProjectFilterBar.test.tsx`),
  AC-004-18 (`src/components/ui/CredentialsModal.test.tsx`, `src/components/ui/VideoModal.test.tsx`,
  `e2e/modals.spec.ts`), with spec 005's DEBT-034 ACs next to it: AC-005-10 manual (root cause in
  `specs/005-link-preview-seo/debt-034.md`), AC-005-11 (no `fixme` / `skip` / `process.env.CI`
  grep match in `e2e/`, `retries: 0`), AC-005-12 (Linux CI `e2e` job, the 6 video-dialog
  Shift+Tab cases of `e2e/modals.spec.ts` run and pass, 0 skipped: run 47720460390 ×3),
  AC-005-13 (`e2e/modals.spec.ts` assertions kept, Linux evidence in `debt-034.md`), AC-005-14
  manual (real YouTube keyboard pass, Windows: accepted 2026-12-07 by Hernán's decision (b),
  recorded in `specs/005-link-preview-seo/validation.md`, T-17); AC-005-17 (the axe,
  hydration, not-found, contrast, first-paint and modals e2e suites pass, 0 serious / critical
  axe violations), AC-004-19 (`src/context/LanguageContext.test.tsx`), AC-004-20
  (`src/components/sections/AboutSkillsGrid.test.tsx`,
  `src/components/sections/ContactAlternatives.test.tsx`,
  `src/components/sections/HeroSection.test.tsx`, `src/components/ui/ProjectCard.test.tsx`,
  `src/components/ui/ProjectLink.test.tsx`), AC-004-21 (`e2e/contrast.spec.ts`), AC-004-24
  (`src/components/layout/NavbarControls.test.tsx`,
  `src/components/sections/ContactSection.test.tsx`, `HeroSection.test.tsx`, `VideoModal.test.tsx`,
  `src/i18n/dictionaries.test.ts`); AC-006-08 (`e2e/axe.spec.ts` on both case study routes, 0
  serious / critical; `e2e/hydration.spec.ts` wide-font check; FR-013 row).
- NFR-004: AC-004-14 (above), AC-004-17 manual (reduced-motion measurement, `baseline.md` §8;
  DEBT-010 closed by design, DEBT-030 open); AC-006-13 (`e2e/caseStudyHydration.spec.ts`,
  reduced-motion regression guard on both case studies).
- NFR-005: AC-004-05, AC-004-06, AC-004-08 (FR-012 row); AC-006-06 (FR-013 row: full EN text of
  each case study in its built HTML).
- NFR-006: `npm run typecheck`, AC-004-07 (FR-023 row), AC-004-23
  (`src/components/ui/CredentialsModal.test.tsx`, `e2e/modals.spec.ts`), AC-004-24 (above).
- NFR-007, NFR-008: AC-004-25 (the five `--prefix frontend` commands on every code task, plus CI's
  `frontend` job with the content check and the non-required `e2e` job; CI part green on PR #15,
  run 47691803445, with 6 video-dialog cases skipped on CI per DEBT-034),
  AC-004-26 (`src/data/skills.test.ts`, O-6 test hygiene). AC-004-22 is retired (O-4 dropped).
  Spec 006: AC-006-16 (FR-013 row).
- NFR-011: AC-006-10 (`src/components/sections/CaseStudyContent.test.tsx`: every case study
  external link has `target="_blank"` and `rel="noopener noreferrer"`).
- NFR-012: AC-006-08 (no horizontal overflow at 360 px on both case study routes and on home in
  ES with the card link: `e2e/axe.spec.ts`, `e2e/hydration.spec.ts`, `e2e/caseStudies.spec.ts`).
- NFR-013: AC-006-18 manual (Vercel preview, before G-Merge) and AC-006-14 manual (production
  after merge): case study, source and project links answer 2xx / 3xx (OQ-006-06 (a)).
