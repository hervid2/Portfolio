# MEMORY — Hernán David Cardona Portfolio  (≤ 50 lines · updated: 2026-12-06, spec 004 closed)

## Current status
- **Stage:** G6 · Spec 004 **Implemented** (G-Merge 2026-12-06, PR #15 `f28de9a`, prod verified:
  `/` pre-rendered 200, `/does-not-exist` 404 + noindex). Spec 003 2026-12-05 (PR #13).
- Next: spec 005 link-preview SEO via `/feature`. It MUST diagnose DEBT-034 and lift the CI skip
  of the 6 video-dialog Shift+Tab e2e cases (Hernán 2026-12-06). Candidates: DEBT-031 LCP margin
  (12 ms), DEBT-033 brand fonts never loaded; also C-05 (head copy to data), FR-023 priority (C-04).
- Spec 004 retro H-1 … H-8 PROPOSED, pending approval. Owner follow-ups OF-2 … OF-4 open.
- **main is protected** since 2026-11-26: required checks `frontend`, `api`; PR required (0
  reviews); no force push or deletion; `enforce_admins: false` (owner choice). `e2e` not required.

## Recent decisions (permanent ones go to ADR or Constitution)
- ADR-0003: custom Vite SSG (Option C) shipped in spec 004; React 18 / Vite 5 stay (DEBT-007).
- ADR-0004: native SVG architecture maps for all 4 projects (PO-12, new scope).
- Mail: Resend primary; nodemailer must become a runtime fallback (spec 009, DEBT-020).
- OQ-005 (2026-11-29): contact messages kept 90 days, then auto-deleted; no IP/UA (spec 009).
- CV: Drive `/view` links by language (BR-005). Email: copy button, no mailto.
- Positioning (spec 003): "Full Stack", "Girón, Colombia (UTC-5)", "the US, Canada and LATAM";
  skills grid = the 36 README tech-stack badges (BR-006).
- Pre-rendered HTML is EN only (ASM-010). Coverage is reported, not gated (ASM-011).
- Out of scope: oakfern dashboard (OQ-003), custom domain (OQ-004). Tooling pinned (DEBT-009).

## Learnings and known pitfalls
- Type check: `npm run typecheck --prefix frontend|api`. Root `npx tsc` fails (no root TS).
- Linux CI catches font / layout and focus issues that Windows misses (T-18a, T-25a): get a
  Linux e2e run (pushed branch, `gh pr checks --watch`) before declaring validation done.
- Vercel previews are behind Vercel Authentication: plan M ACs on production after merge.
- Parallel agents in one checkout break `node_modules` and skew timings: one writer at a time;
  no suite runs while another agent measures. Validators write `scratchpad/validation-<focus>.md`
  early; e2e owns build/preview, then quality-security mutations. Kill preview/dev by PID.
- Never amend; edit docs with plain string replace (no `$` through JS `String.replace`).
- Worktree isolation is unreliable (`c:` vs `C:` redirect); `.claude/worktrees/` is gitignored.
- The API does NOT auto-deploy: droplet `/var/www/portfolio-api` → git pull, `npm ci`, prisma
  generate, build, `pm2 restart portfolio-api`. Vercel auto-deploys the frontend.
- Push from the main checkout only, after `gh auth status`; `gh pr create` blocked → Hernán.
- Playwright MCP may CONNECT_TIMEOUT: fall back to a script on `frontend/node_modules/playwright`.
- e2e after `npm run build`; local `axe-core`. Mutations: inverse edit. Mobile LCP: medians.
- Prod: web `portfolio-hernan-cardona.vercel.app`; API `api-portfolio.hernan-cardona.com` → :4000.

## Retrospectives (full text in specs/NNN-*/validation.md)
- 001: APPLIED 2026-11-27. Still deferred: react/no-multi-comp.
- 002: cycles 1/3. APPLIED H-1…H-7 (baselines before G-Plan, preview not dev, mutation, …).
- 003: cycles 1/3. APPLIED H-1…H-8 2026-12-05 (mutation revert, local axe, validate order, …).
- 004: cycles 3/3 + T-25a beyond the limit (Hernán). PROPOSED H-1…H-8 (Linux e2e before
  APPROVED, no amend, plain replace, preview reachability at G-Plan, partial results, MCP
  fallback, quiet machine for measurements, thin-margin / font risks at G-Plan).

## Active blockers and open questions
- None blocking. Pending: approval of spec 004 retro H-1 … H-8; FR-023 priority Must (C-04).
