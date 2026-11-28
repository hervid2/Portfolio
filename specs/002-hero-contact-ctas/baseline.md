# Baseline — Spec 002 (before any code change)
> Task T-01 · AC-002-15 (LCP part), AC-002-16 (bundle part) · Plan §1.7 · D-3 = A
> (G-Plan 2026-11-28)

Measured 2026-11-28 on branch `feat/002-hero-contact-ctas` at `daadccf` (spec and plan commits
only; no frontend code changed since `main`).

## Environment
- Windows 11, Node 22.17.0, installed Chrome 158 (driven by Lighthouse).
- Lighthouse `12.8.2` via `npx -y` (one-off download, D-3 = A), simulated throttling, mobile form
  factor (Lighthouse defaults: Moto G Power emulation, slow 4G, 4x CPU slowdown).
- Server: `npm run build --prefix frontend` then `npm run preview --prefix frontend` on
  `http://localhost:4173` (production build, Vite 5.4.21).

## Lighthouse mobile (NFR-001)
Command, run 3 times in a row against the same preview server:

```bash
npx -y lighthouse@12.8.2 http://localhost:4173 --form-factor=mobile \
  --only-categories=performance --output=json --quiet
```

| Run | LCP element | LCP (ms) | CLS | FCP (ms) | TBT (ms) | Perf score | Observed LCP (ms) |
|---|---|---|---|---|---|---|---|
| run 1 | `section#home h1.font-display` ("Hernán David Cardona") | 1944 | 0.000 | 1589 | 37 | 99 | 269 |
| run 2 | `section#home h1.font-display` ("Hernán David Cardona") | 6778 | 0.000 | 1649 | 224 | 72 | 1412 |
| run 3 | `section#home h1.font-display` ("Hernán David Cardona") | 6962 | 0.000 | 1630 | 215 | 72 | 1523 |

**Median (before):** LCP element = the hero `h1` (all 3 runs) · **LCP 6778 ms** · **CLS 0.000**.

"Observed LCP" is Lighthouse's unthrottled trace value (`metrics.observedLargestContentfulPaint`);
the LCP column is the simulated (throttled) value that NFR-001 uses.

### Observations (facts, then a hypothesis)
- The runs are bimodal: one run at about 1.9 s, two at about 6.8–7.0 s. The LCP element is the
  same `h1` in every run, and the LCP breakdown is all "Render Delay" (TTFB about 465 ms, no
  resource load: the element is text).
- In the slow runs the *observed* LCP is also late (about 1.4–1.5 s against 0.27 s), so the
  simulation is scaling a real delay, not inventing one. FCP is stable (about 1.6 s simulated).
- Supplementary runs (not canonical, same server, same command plus
  `--chrome-flags="--headless=new"`): LCP 7122 / 1913 / 6866 ms, CLS 0.000, same `h1`. So 4 of
  6 runs land in the slow mode.
- Hypothesis (not verified in T-01): the `h1` starts at `opacity: 0` and fades in with `motion`;
  when the first visible frame lands after the main bundle's long tasks (about 3.6–3.9 s in the
  simulated trace), the LCP paint moves with it.
- **The baseline already misses NFR-001** (median LCP 6778 ms > 2500 ms) with CLS well inside
  0.1. The LCP element is the `h1`, which the T-13 contingency (role, stack line or statement)
  does not cover. Escalated to the coordinator in the T-01 handoff.

## Bundle (NFR-002)
Method of `docs/architecture/overview.md` "Bundle baseline": gzip sizes printed by `vite build`
for the JS and CSS that `dist/index.html` references; lazy section chunks excluded; built from a
clean export of `HEAD` (`git archive`, no `.env`), as in CI.

| Measured on | Commit | Initial JS (gzip) | Initial CSS (gzip) | Notes |
|---|---|---|---|---|
| spec 002 before | daadccf | 96.80 kB | 4.28 kB | `index-*.js` 296.35 kB raw; `index-*.css` 18.88 kB raw |

- `dist/index.html` references only `/assets/index-*.js`, `/assets/index-*.css` and the external
  Turnstile script (not part of the bundle). No `modulepreload` links.
- Lazy chunks (excluded): `PortfolioSection` 9.43 kB, `ContactSection` 2.10 kB, `AboutSection`
  1.20 kB gzip.
- The build in the working checkout (with its local `.env`) gives the same initial JS / CSS
  (96.80 kB / 4.28 kB); only `ContactSection` differs (2.15 kB).
- AC-002-16 budget: < 106.28 kB initial JS gzip (spec 000 baseline 96.62 kB + 10 %). Headroom
  before spec 002: 9.48 kB.
