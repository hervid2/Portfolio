# Spec 004 — Baselines before G-Plan
Measured: 2026-12-05 · Commit: `e29e312` (spec approved; no source change since `27dfc51`) ·
Machine: Hernán's Windows 11 laptop · Node 22.17.0 · Measured by: planner (spec R-9, `sdd-plan`
step 4, OQ-004-06, OQ-004-16, OQ-004-17)

## 1. Method and versions
- **Site under test:** `npm run build --prefix frontend` (Vite 5.4.21, local `frontend/.env`
  present) then `npm run preview --prefix frontend -- --port 4173 --strictPort`. Never `npm run dev`.
  The preview process was stopped by PID (26892) after the measurements.
- **Lighthouse:** `lighthouse@12.8.2` via `npx -y`, Chrome 158 (headless), 5 runs in a row:
  `npx -y lighthouse@12.8.2 http://localhost:4173 --form-factor=mobile
  --only-categories=performance --output=json --output-path=runN.json --quiet
  --chrome-flags="--headless=new"` (the spec 002 T-01 command plus an explicit output path and
  headless flag). Default simulated throttling (Moto G Power, 412×823).
- **axe:** `axe-core@4.14.1` installed in a scratch folder outside the repository
  (`%TEMP%/claude/.../scratchpad/axe`, `npm install axe-core@4.14.1`); no repository dependency,
  no CDN. Injected with Playwright MCP `browser_run_code_unsafe` →
  `page.addScriptTag({ path: <scratch>/node_modules/axe-core/axe.min.js })` (Chromium,
  `@playwright/mcp@0.0.86`). For each combination: fresh `localStorage` with
  `portfolio-theme` and `portfolio-language` set, reload, wait 1.5 s, then for each section
  `#home → #portfolio → #about → #contact`: `scrollIntoView({ block: "start" })`, wait 2 s,
  `axe.run("#<id>")`; finally one `axe.run(document)` (navbar, footer, landmarks). Violations are
  merged by rule and node. Section-scoped runs are needed because sections outside the viewport
  reset to their hidden entry state (`once: false`, DEBT-010), which axe reports as "incomplete".
- **Hero text boxes:** same Playwright session, viewport 412×823 (the Lighthouse mobile
  viewport), `scrollTo(0, 0)`, reload, wait 2.5 s; for each of the four hero text lines: the
  element box and the summed client rects of its text nodes clipped to the viewport (what
  Chrome's LCP uses for a text element).
- **Bundle:** the `docs/architecture/overview.md` method, built with `VITE_API_BASE_URL=` and
  `VITE_TURNSTILE_SITE_KEY=` (empty, as in CI) into a scratch `outDir`, so `frontend/dist` and the
  repository stayed untouched.

## 2. Lighthouse mobile (AC-004-15 method)
| Run | LCP (ms) | CLS | FCP (ms) | TBT (ms) | Speed Index (ms) | Score | LCP element | LCP render delay (ms) |
|---|---|---|---|---|---|---|---|---|
| run 1 | 7135 | 0.000 | 1680 | 165 | 2324 | 0.73 | `section#home > div.w-full > div > h1.font-display` | 6665 |
| run 2 | 7158 | 0.000 | 1609 | 175 | 2129 | 0.73 | same `h1` | 6701 |
| run 3 | 7186 | 0.000 | 1653 | 305 | 2178 | 0.69 | same `h1` | 6726 |
| run 4 | 7157 | 0.000 | 1624 | 207 | 1945 | 0.72 | same `h1` | 6699 |
| run 5 | 7105 | 0.000 | 1617 | 175 | 2126 | 0.73 | same `h1` | 6646 |
| **median** | **7157** | **0.000** | 1624 | 175 | 2129 | 0.73 | hero `h1` in 5 / 5 | 6699 |

- Verdict: **fails NFR-001** (7157 > 2500 ms), as known (DEBT-028, spec 002 baseline 6778 ms).
  CLS passes. The runs are not bimodal today (range 7105 … 7186 ms).
- Cause, read from the LCP phases: TTFB ≈ 460 ms, no resource load, **render delay ≈ 6.7 s**:
  the `h1` is painted only after the whole client bundle runs and its `opacity: 0 → 1` entry
  ends. FCP is 1.6 s. The plan's fix (pre-rendered `h1` with no entry) removes exactly this phase.
- No OQ is raised: OQ-004-06 (a) already makes NFR-001 the gate after the change, with
  escalation on failure.

## 3. axe (`/`, AC-004-12 scope)
8 combinations: theme {dark, light} × language {EN, ES} × viewport {360×640, 1280×720}.

| Rule | Impact | Node (selector) | Combinations | Detail | Covered by |
|---|---|---|---|---|---|
| `label-content-name-mismatch` | serious | `button[type="submit"]` (contact form) | 8 / 8 | `aria-label="Send contact message"` does not contain the visible label | O-5 / I-19 (kept) |
| `color-contrast` | serious | `article:nth-child(1…3) … .border-accent-cyan\/40.bg-accent-cyan\/5` (accent card buttons "Demo Credentials" / "Watch demo") | light: 4 / 4 (1 node at 360 px, 3 at 1280 px: only the cards in view are scanned) | 3.37:1, `#0094b1` on `#f2fafb`, 12 px bold | DEBT-021 (Core, AC-004-31) |
| `color-contrast` | serious | `button[aria-pressed="true"] > span.relative` (project filter, active pill "All") | light: 4 / 4 | **2.99:1**, `#0094b1` on `#daeef7` (`text-accent-cyan` on `bg-accent-cyan/10`), 12 px semibold | **New finding — not in any debt** (plan D-3) |

- **Counts by impact (distinct rule + node families):** critical 0 · serious 3 (1 rule in all 8
  combinations; 2 `color-contrast` families in the 4 light combinations) · moderate 0 · minor 0.
- Dark theme: no `color-contrast` violation. ES and EN give the same findings.
- "Incomplete" `color-contrast` nodes: 0 … 1 per section (text over images or gradients); not
  violations.
- Hover states are not scanned by axe; DEBT-027 (hover 3.35:1 on `surface-base`, 3.58:1 on
  `surface-card`) and the skill chip hover (3.14:1 on `surface-muted`) stay as measured in spec 003.
- The not-found page does not exist yet: no baseline (N/A).
- Console during the runs: only Cloudflare Turnstile on localhost — `[WARNING] Error: 110200`
  **and** `[ERROR] Failed to load resource: 400` from `https://challenges.cloudflare.com/...`,
  repeated every ~10 s (the local build has `VITE_TURNSTILE_SITE_KEY`). The e2e console check
  must allow-list both by origin (plan R-P4). In CI (no `VITE_*`) the widget is not rendered.

### Token contrast table (light theme, computed from `index.css` values)
Used to decide how DEBT-021, the new filter finding and O-3 can reach 4.5:1 with existing
tokens. Backgrounds: `#f2fafb` = `accent-cyan/5` on `surface-card`; `#daeef7` = `accent-cyan/10`
on `surface-base`; `#ffffff` = `surface-card`; `#f2f8ff` = `surface-base`; `#e7f1ff` =
`surface-muted`.

| Text token (light value) | on `#f2fafb` | on `#daeef7` | on `#ffffff` | on `#f2f8ff` | on `#e7f1ff` |
|---|---|---|---|---|---|
| `accent-cyan` `#0094b1` | 3.38 | 2.99 | 3.58 | 3.35 | 3.14 |
| `accent-cyan-strong` `#008099` | **4.36** | **3.86** | 4.62 | **4.32** | **4.05** |
| `text-secondary` `#3a4c68` | 8.22 | 7.27 | 8.70 | 8.14 | 7.63 |
| `text-primary` `#101d30` | 16.00 | 14.15 | 16.93 | 15.84 | 14.85 |

Finding: `accent-cyan-strong`, the token the spec gives as an example, reaches 4.5:1 only on a
plain `surface-card` (4.62). On the tinted button backgrounds, on `surface-base` and on
`surface-muted` it stays below 4.5:1. Its light value cannot be darkened either: it is the
`btn-primary` hover background behind black text (`#000` on `#008099` ≈ 4.6:1; on a value dark
enough for 4.5:1 text, e.g. `#00788f`, black text drops to 4.08:1). Decision for G-Plan: plan D-2.

## 4. Hero text lines at 412×823 (OQ-004-17)
`scrollY = 0`, all lines at opacity 1 after their entry.

| Line | Font | Box EN (w×h) | Box area EN | Text area EN | Box area ES | Text area ES |
|---|---|---|---|---|---|---|
| `h1` "Hernán David Cardona" | 48 / 48 px | 358 × 96 | 34 360 | **30 263** | 34 360 | **30 263** |
| role (`hero.role`) | 36 / 40 px | 358 × 40 | 14 317 | 15 971 | 28 634 (2 lines) | 18 104 |
| stack (`hero.stack`) | 14 / 20 px | 358 × 40 | 14 313 | 9 274 | 14 313 | 9 274 |
| statement (`hero.statement`) | 18 / 28 px | 358 × 84 | 30 070 | 19 516 | 30 070 | 19 898 |

**Verdict: OQ-004-17 (a) does not apply.** No fading hero line has a larger text box than the
`h1`, in EN (what Lighthouse loads) or in ES: the largest other line is the statement, with 64 %
of the `h1` text area (box area 88 %). Only the `h1` loses its entry animation (OQ-004-05 (a));
role, stack and statement keep theirs. Residual risk: a future copy change that lengthens the
statement past ~4 lines at 412 px could make it the LCP element; AC-004-15 checks the LCP
element in every run.

## 5. Bundle (NFR-002, AC-004-16 method)
| Item | gzip | Note |
|---|---|---|
| Initial JS (`index-*.js`) | **98.22 kB** | budget < 106.28 kB → headroom 8.06 kB |
| Initial CSS (`index-*.css`) | 4.46 kB | |
| Lazy `PortfolioSection` | 9.43 kB | separate chunk |
| Lazy `AboutSection` | 1.61 kB | separate chunk |
| Lazy `ContactSection` | 2.09 kB (2.13 kB with `.env`) | separate chunk |
| `dist/index.html` | 0.79 kB (0.47 kB gzip) | empty `#root` |

The local build with `.env` gives the same initial JS (98.22 kB); only the contact chunk differs.

## 6. Production (from the spec, ASM-004-05)
`/` 200, 792 bytes, empty `#root`; unknown paths and `/404.html` 404 with Vercel's 79-byte body
(2026-12-05). Not re-measured.

## 7. After (T-27)
Measured: 2026-12-05 · Commit: `ed966b5` (T-01 … T-26 done) · Same machine, Node 22.17.0, no
other heavy job running · Measured by: implementer (AC-004-15, AC-004-16; OQ-004-06 (a)).

### Lighthouse mobile (AC-004-15)
Method exactly as §1: `npm run build --prefix frontend` (local `frontend/.env` present), then
`npm run preview --prefix frontend -- --port 4173 --strictPort`; `lighthouse@12.8.2` via `npx -y`,
Chrome 158 headless, the §1 command, 5 runs in a row. The preview was stopped by PID (28256,
`cmd` wrapper 28800) after the measurements; port 4173 free afterwards.

| Run | LCP (ms) | CLS | LCP element |
|---|---|---|---|
| after run 1 | 2067 | 0.000 | `section#home > div.w-full > div > h1.font-display` |
| after run 2 | 2045 | 0.000 | same `h1` |
| after run 3 | 2516 | 0.000 | same `h1` |
| after run 4 | 2488 | 0.000 | same `h1` |
| after run 5 | 2490 | 0.000 | same `h1` |
| **after median** | **2488** | **0.000** | hero `h1` in 5 / 5 |

Other metrics per run (FCP / TBT / Speed Index ms, score; LCP render delay ms): run 1 1392 / 40 /
1685, 0.99; 1596 · run 2 1370 / 14 / 1538, 0.99; 1585 · run 3 1409 / 16 / 1459, 0.97; 2058 ·
run 4 1363 / 16 / 1417, 0.97; 2031 · run 5 1365 / 19 / 1443, 0.97; 2033. Medians: FCP 1370,
TBT 16, Speed Index 1459, score 0.97. TTFB ≈ 460 ms in every run; no resource load phase.

- Verdict: **passes NFR-001** (OQ-004-06 (a)): median LCP 2488 ≤ 2500 ms, median CLS 0.000 ≤ 0.1,
  LCP element the hero `h1` in 5 / 5.
- Margin is thin (12 ms) and the runs are bimodal again: two at ≈ 2.05 s (render delay ≈ 1.59 s)
  and three at ≈ 2.50 s (render delay ≈ 2.03 s); run 3 alone is above 2500 ms. The gate is the
  median (MEMORY: mobile LCP is bimodal, use medians).
- Before → after (medians): LCP 7157 → 2488 ms (−65 %), render delay 6699 → 2031 ms, FCP 1624 →
  1370 ms, TBT 175 → 16 ms, Speed Index 2129 → 1459 ms, score 0.73 → 0.97, CLS 0.000 → 0.000.

### Stored-ES load CLS (information, not a gate)
Playwright MCP (Chromium), viewport 412×823, preview build: `localStorage` cleared and
`portfolio-language=es` set, a `layout-shift` `PerformanceObserver` (buffered) added as an init
script, reload, wait 4 s. Result: CLS **0** (no layout-shift entry); `<html lang="es">`, hero role
"Desarrollador Full Stack". No CPU / network throttling.

### Bundle (AC-004-16)
The §5 / `docs/architecture/overview.md` method: `VITE_API_BASE_URL=` and
`VITE_TURNSTILE_SITE_KEY=` (empty, as in CI), `npx vite build` into a scratch `outDir`.

| Item | gzip | Before (§5) | Note |
|---|---|---|---|
| Initial JS (`index-*.js`) | **99.20 kB** | 98.22 kB | budget < 106.28 kB → headroom 7.08 kB |
| Initial CSS (`index-*.css`) | 4.50 kB | 4.46 kB | |
| Lazy `PortfolioSection` | 9.88 kB | 9.43 kB | separate chunk |
| Lazy `AboutSection` | 1.62 kB | 1.61 kB | separate chunk |
| Lazy `ContactSection` | 2.09 kB | 2.09 kB | separate chunk (2.14 kB with `.env`) |
| `index.html` (client build) | 0.46 kB | 0.47 kB | filled by the SSR step of `npm run build` |

- Verdict: **passes NFR-002**: 99.20 < 106.28 kB and the three section chunks are separate lazy
  chunks. The local build with `.env` gives the same initial JS (99.20 kB).

## 8. AC-004-17 — reduced-motion offsets (DEBT-010, T-28)
Measured: 2026-12-05 · Commit: `0cd413e` (T-01 … T-27 done) · Same machine, Node 22.17.0 ·
Measured by: implementer (AC-004-17; OQ-004-08 (a), OQ-004-18 (a)).

### Method (the fixed path)
- **Site under test:** `npm run build --prefix frontend`, then `npx vite preview --port 4173
  --strictPort` from `frontend/` (same as `npm run preview`). Stopped by PID (29224) afterwards;
  port 4173 free. A fourth confirmation run (same path, preview PID 24572, stopped by PID) also
  checked opacity.
- **Browser:** a Node script in the session scratchpad (outside the repository) that loads
  `@playwright/test` 1.65.1 from `frontend/node_modules`; Chromium 159.0.8154.6 headless. Each run
  is a fresh context: viewport 1280×720, `reducedMotion: "reduce"` (checked in the page:
  `matchMedia("(prefers-reduced-motion: reduce)").matches === true`).
- **Path:** load `/`, wait 2 s; then for `#home → #portfolio → #about → #contact`:
  `scrollIntoView({ block: "start", behavior: "instant" })`, wait 2 s. Counts are taken after the
  load wait and after each step.
- **Count:** per section, every descendant whose computed `transform` is not `none` and whose
  matrix `m42` (translateY) is non-zero. "In view" means the section box intersects the viewport.
- 3 runs in a row, one browser, a new context per run.

### Result (identical in runs 1, 2 and 3)
Offset elements per section (`*` = section in view at that step):

| Step | `#home` | `#portfolio` | `#about` | `#contact` | Total |
|---|---|---|---|---|---|
| load + 2 s | 0* | 5 | 42 | 6 | 53 |
| home | 0* | 5* | 42 | 6 | 53 |
| portfolio | 6 | 1* | 42 | 6 | 55 |
| about | 6 | 5 | 0* | 6 | 17 |
| contact (end of path) | 6 | 5 | 42 | 0* | 53 |

- **In view at the end of the path:** 0 (`#contact`). **Out of view:** 53 (home 6, portfolio 5,
  about 42, contact 0). Every offset element also has `opacity: 0` at every step (0 offset elements
  with non-zero opacity, confirmation run): it is in the `hidden` entry state, not stuck
  mid-animation.
- **The two non-zero in-view cells are below the reveal threshold, not stuck:**
  - Step "home": only 72 px of `#portfolio` (1974 px tall) peek in, under the 15 % `amount` of
    `REPLAY_VIEWPORT`, so its header and four cards (`matrix(0.96, 0, 0, 0.96, 0, 24)`) wait.
  - Step "portfolio": the one offset element is the fourth project card (top at 1128 px, below
    the 720 px fold); each card has its own `REPLAY_VIEWPORT`, so it enters when scrolled to.
- **Cause:** `REPLAY_VIEWPORT = { once: false, amount: 0.15 }` (`motionPresets.ts`): a section that
  leaves the viewport resets to `hidden` (`opacity: 0`, `translateY(24px)`, cards also
  `scale(0.96)`) and plays its entry again when it comes back. The elements do finish their
  entry; the counts are those of sections (or cards) out of view. Earlier counts (32, 34, 18, 54)
  depended on the scroll path; with this fixed path the numbers are stable.
- **Verdict:** DEBT-010 closed as by design (OQ-004-08 (a)). The replayed opacity fade under
  reduced motion is logged as DEBT-030 (OQ-004-18 (a), D-4), not fixed in spec 004.
