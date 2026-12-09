# MEMORY — Hernán David Cardona Portfolio  (≤ 50 lines · updated: 2026-12-08, DEBT-035 closed)

## Current status
- **Stage:** G6 · Spec 006 **Implemented** (PR #19 `51f5309`, close-out PR #20; prod curl OK).
- **Next:** spec 007 architecture maps. DEBT-035 closed (PR #21 `c1b2898`, Vitest worker cap).
- Spec 006: dated exception to Constitution I.1 (Slicing Edge chatbot down) until 2027-01-20,
  tracked as OF-5 / AC-006-19. Card credentials are the source of truth, not project READMEs.
- Open: DEBT-036 … DEBT-045 (041 skip link, 042 Turnstile, 043 preview guards, 044 new-tab cue,
  045 e2e modals flake, by 2027-01-20). OF-2…5.
- **main is protected**: required checks `frontend`, `api`; PR required (0 reviews); no force
  push or deletion; `enforce_admins: false`. `e2e` not required. CI runs only on PRs / main.

## Recent decisions (permanent ones go to ADR or Constitution)
- ADR-0003: custom Vite SSG (Option C) shipped in spec 004; React 18 / Vite 5 stay (DEBT-007).
- ADR-0004: native SVG architecture maps for all 4 projects (PO-12, new scope).
- Mail: Resend primary; nodemailer must become a runtime fallback (spec 009, DEBT-020).
- OQ-005 (2026-11-29): contact messages kept 90 days, then auto-deleted; no IP/UA (spec 009).
- CV: Drive `/view` links by language (BR-005). Email: copy button, no mailto.
- Positioning (spec 003): "Full Stack", "Girón, Colombia (UTC-5)", "the US, Canada and LATAM";
  skills grid = the 36 README tech-stack badges (BR-006). OG image approved 2026-12-07.
- Pre-rendered HTML is EN only (ASM-010). Coverage is reported, not gated (ASM-011).
- Out of scope: oakfern dashboard (OQ-003), custom domain (OQ-004). Tooling pinned (DEBT-009).

## Learnings and known pitfalls
- Type check: `npm run typecheck --prefix frontend|api`. Root `npx tsc` fails (no root TS).
- Linux CI catches font / layout / focus issues Windows misses: Linux e2e before APPROVED.
  Early CI needs a (draft) PR; check `isDraft` after a PR opens (Hernán's may not be a draft).
- CI logs: `gh api --allow-escape-sequences .../actions/jobs/<id>/logs`, then strip ANSI.
  `gh run download -n` gets only the latest attempt: fetch older attempts by artifact id.
- Approval / M artifacts go outside `test-results/` (Playwright wipes it); hash them in docs.
- Vercel previews are behind Vercel Authentication: plan M ACs on production after merge.
- Parallel agents in one checkout break `node_modules` and skew timings: one writer at a time;
  validators write `scratchpad/validation-<focus>.md` early; e2e owns build/preview first.
- Never amend; docs via plain string replace (no `$` in JS `String.replace`); worktrees unreliable.
- API does NOT auto-deploy: droplet `/var/www/portfolio-api` → pull, `npm ci`, prisma generate,
  build, `pm2 restart portfolio-api`. Push from main checkout after `gh auth status`.
- Playwright MCP may CONNECT_TIMEOUT: fall back to a script on `frontend/node_modules/playwright`.
- e2e after `npm run build`; local `axe-core`. Preview 404 needs `Accept: text/html` (DEBT-038).
- Vitest `maxWorkers` capped at 4 (DEBT-035): `npm test` already has `--coverage`; do not add it.
- Prod: web `portfolio-hernan-cardona.vercel.app`; API `api-portfolio.hernan-cardona.com` → :4000.

## Retrospectives (full text in specs/NNN-*/validation.md)
- 001–004: APPLIED (001 defers react/no-multi-comp; 004 cycles 3/3 + T-25a: Linux e2e, no amend).
- 005: cycles 1/3 (impl) + 1/3 (validation). APPLIED H-1…H-9 2026-12-07 (Verify dry-run,
  durable approval artifacts, isDraft check, implementation-time mutation of guards, …).
- 006: cycles 1/3 (validation); 2 impl blockers (T-06a, T-06b). APPLIED H-1…H-6 2026-12-09 (plan-time
  dictionary-rule grep, AC amendments in lettered tasks, sequential QS dynamic, M evidence, …).

## Active blockers and open questions
- None blocking.
