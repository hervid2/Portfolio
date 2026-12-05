# MEMORY — Hernán David Cardona Portfolio  (≤ 50 lines · updated: 2026-12-05, spec 003 harness applied)

## Current status
- **Stage:** G6 · Spec 003 **Implemented** (G-Merge 2026-12-05, PR #13 `25b6536`, prod verified).
  Spec 002 Implemented 2026-11-29 (PR #10); spec 001 2026-11-27 (PR #8).
- Next: spec 004 routing and pre-rendering (ADR-0003) via `/feature`, with DEBT-010 (reword:
  path-dependent count, `once: false` replay), DEBT-021, DEBT-023 … DEBT-029 and the spec 003
  deferred suggestions (C-02, C-03, QS-01, QS-03, QS-04, E-2 axe, E-3).
- Spec 003 retro H-1 … H-8 APPLIED 2026-12-05 (approved). Owner follow-ups OF-2 … OF-4 open.
- **main is protected** since 2026-11-26: required checks `frontend`, `api`; PR required (0
  reviews); no force push or deletion; `enforce_admins: false` (owner choice).

## Recent decisions (permanent ones go to ADR or Constitution)
- ADR-0003: custom Vite SSG (Option C); React 18 and Vite 5 stay; upgrade optional (DEBT-007).
- ADR-0004: native SVG architecture maps for all 4 projects (PO-12, new scope).
- Mail: Resend primary; nodemailer must become a runtime fallback (spec 009, DEBT-020).
- OQ-005 (2026-11-29): contact messages kept 90 days, then auto-deleted; no IP/UA (spec 009).
- CV: Drive `/view` links by language (BR-005). Email: copy button, no mailto.
- Positioning (spec 003): "Full Stack", "Girón, Colombia (UTC-5)", "the US, Canada and LATAM";
  skills grid = the 36 README tech-stack badges, hero stack first (BR-006).
- Mobile LCP fails NFR-001 before any change: LCP judged as no-regression until spec 004 (DEBT-028).
- Pre-rendered HTML is EN only (ASM-010). Coverage is reported, not gated (ASM-011).
- Out of scope: oakfern dashboard (OQ-003), custom domain (OQ-004). Tooling pinned (DEBT-009).

## Learnings and known pitfalls
- Type check: `npm run typecheck --prefix frontend|api`. Root `npx tsc` fails (no root TS).
- Parallel agents in one checkout break `node_modules`. Commit-producing agents run one at a
  time; validators write `scratchpad/validation-<focus>.md`; e2e owns build/preview, then
  quality-security mutations; one consolidates. Kill preview/dev by PID.
- Worktree isolation is unreliable (`c:` vs `C:` redirect); `.claude/worktrees/` is gitignored.
- The API does NOT auto-deploy: droplet `/var/www/portfolio-api` → git pull, `npm ci`, prisma
  generate, build, `pm2 restart portfolio-api`. Vercel auto-deploys the frontend.
- Push from the main checkout path only (classifier blocks worktree pushes); `gh` auth can
  expire between sessions (401): run `gh auth status` first. `gh pr create` blocked → Hernán opens PRs.
- New MCP servers load only at session start. WebKit fallback: pinned `playwright@1.66.0-alpha-2026-11-18`.
- axe injection from a CDN is blocked in agent sessions: manual a11y pass until spec 004.
- Revert mutations by inverse edit (never `git checkout` on a dirty file). Counts under replaying
  animations depend on the scroll path: fix the path or record a range.
- Browser evidence uses `npm run build` + `preview`. Lighthouse 12.8.2 via npx; mobile LCP is
  bimodal: use medians. Coverage from Git Bash `/c/...` lists files twice.
- Prod: web `portfolio-hernan-cardona.vercel.app`; API `api-portfolio.hernan-cardona.com` → :4000.

## Retrospectives (full text in specs/NNN-*/validation.md)
- 001: APPLIED 2026-11-27. Still deferred: react/no-multi-comp.
- 002: cycles 1/3. APPLIED H-1…H-7 (baselines before G-Plan, preview not dev, mutation, …).
- 003: cycles 1/3; T-10/T-11 post-validation. APPLIED H-1…H-8 2026-12-05 (mutation revert,
  deterministic measurement, local axe, worktrees ignored/not relied on, `gh auth`, validate order).

## Active blockers and open questions
- None.
