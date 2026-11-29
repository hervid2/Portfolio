# MEMORY — Hernán David Cardona Portfolio  (≤ 50 lines · updated: 2026-11-29, OQ-005 resolved)

## Current status
- **Stage:** G6 · Spec 002 **Implemented** (G-Merge 2026-11-29, PR #10 `3f01bc8`, prod verified;
  first `cv-link-check` run 46225856773 green). Spec 001 Implemented 2026-11-27 (PR #8).
- Next: spec 003 About and Skills alignment (PO-8, FR-018) via `/feature`. It must also fix
  "U.S. & Canada" → US, Canada and LATAM and the "Full-Stack" spelling (spec 002 D-1, CL-15).
- Spec 002 retrospective H-1…H-7 APPLIED 2026-11-29 (`9f6bc05`, approved; adapters regenerated).
- Debts for spec 004: DEBT-021…028 (a11y, navbar 360 px, copy errors, light hover AA, LCP).
  Owner follow-ups OF-2…OF-4 open in `docs/roadmap.md`.
- **main is protected** since 2026-11-26: required checks `frontend`, `api`; PR required (0
  reviews); no force push or deletion; `enforce_admins: false` (owner choice).

## Recent decisions (permanent ones go to ADR or Constitution)
- ADR-0003: custom Vite SSG (Option C); React 18 and Vite 5 stay; upgrade optional (DEBT-007).
- ADR-0004: native SVG architecture maps for all 4 projects (PO-12, new scope).
- Mail: Resend primary; nodemailer must become a runtime fallback (spec 009, DEBT-020).
- OQ-005 (2026-11-29): contact messages kept 90 days, then auto-deleted; no IP/UA (spec 009).
- CV: Drive `/view` links by language (BR-005, ASM-009 confirmed). Email: copy button, no mailto.
- Mobile LCP fails NFR-001 before any change (h1 fade-in after CSR bundle): specs judge LCP as
  no-regression vs baseline until spec 004 fixes it (DEBT-028).
- Pre-rendered HTML is EN only (ASM-010). Coverage is reported, not gated (ASM-011).
- Out of scope: the oakfern dashboard (OQ-003) and the custom domain for now (OQ-004).
- Tooling pinned below latest majors for Node 22.17 / Vite 5 (DEBT-009). e2e deferred to 004.

## Learnings and known pitfalls
- Type check: `npm run typecheck --prefix frontend|api`. Root `npx tsc` fails (no root TS).
- Parallel agents in one checkout break `node_modules` (servers lock `esbuild.exe`). Run
  commit-producing agents sequentially; parallel validators write `scratchpad/validation-<focus>.md`
  and one reviewer consolidates. Kill preview/dev by PID (npm wrapper kill leaves node+esbuild).
- The API does NOT auto-deploy: droplet `/var/www/portfolio-api` → git pull, `npm ci`, prisma
  generate, build, `pm2 restart portfolio-api`. Vercel auto-deploys the frontend.
- git push works since 2026-11-28 (`gh auth setup-git`). `gh pr create` is blocked by the
  auto-mode classifier → Hernán opens PRs (draft until G-Merge). `gh workflow run` works.
- New MCP servers in `.mcp.json` load only at session start (`/mcp` does not add them). WebKit
  fallback: pinned `npx -y playwright@1.66.0-alpha-2026-11-18` (WebKit rev 2395 installed).
- Coverage from Git Bash with `/c/...` cwd lists files twice; run it from PowerShell or `frontend/`.
- Browser evidence for ACs uses `npm run build` + `preview`, not `dev`. Lighthouse 12.8.2 via npx
  (13.x needs Node ≥ 22.19); mobile LCP runs are bimodal (~1.9 s / ~6.8 s): use medians.
- `npm audit fix` takes the newest in-range version: check publish date and provenance.
- LinkedIn cannot be read automatically: Hernán pastes posts if they are needed.
- Prod: web `portfolio-hernan-cardona.vercel.app`; API `api-portfolio.hernan-cardona.com` → :4000.

## Retrospectives (full text in specs/NNN-*/validation.md)
- 001: APPLIED 2026-11-27. Still deferred: react/no-multi-comp.
- 002: cycles 1/3; mutation found real gaps. APPLIED H-1…H-7: baselines before G-Plan, satisfiable
  verify steps, preview not dev, MCP fresh session, Git Bash coverage, mutation, parallel validate.

## Active blockers and open questions
- None.
