# DEBT-034 — Video dialog Shift+Tab on Linux CI: diagnosis log
Spec: `specs/005-link-preview-seo/spec.md` (O-B, US-06, US-07, §8.3 F-8) · Plan: `plan.md` §1.6 ·
Tasks: T-01 (existing traces), T-02 (probe), T-03 (root cause), T-04 (fix), T-05 (acceptance).

## Environment
Read from the job logs and the `playwright-report` artifacts of the two CI runs (T-01, 2026-12-06).

| Item | Value | Source |
|---|---|---|
| Runner image | `ubuntu-26.04`, version 20261129.15.1 (`runs-on: ubuntu-latest`) | job log "Set up job" |
| Node | v22.23.5 (`.nvmrc` = `22`) | job log "Set up Node" |
| Playwright | 1.65.1 | trace `context-options.playwrightVersion` |
| Browser | Chrome Headless Shell 159.0.8154.6 (playwright chromium-headless-shell v1255; the default `chromium` project runs the headless shell). Chrome for Testing 159.0.8154.6 is installed too | job log "Install Chromium and system deps (cache miss)", trace user agent `Chrome/159.0.8154.6` |
| Config | `workers: 1`, `retries: 0`, `trace: retain-on-failure`, project `Desktop Chrome` with the per-describe viewport | `frontend/playwright.config.ts` |

Artifacts read (downloaded to the session scratchpad, not to the repo):

| Run | Attempt | Artifact id | Size | Commit tested (PR #15 merge commit) | e2e result |
|---|---|---|---|---|---|
| 47687006116 | 1 | 16004025922 | 19.4 MB | `71238a1` = merge of `6d17bb9` | 60 tests: 55 passed, 5 failed (all 360 px horizontal overflow, fixed later by T-18a); **the 6 Shift+Tab cases passed** |
| 47689943362 | 1 | 16004646512 | 7.9 MB | `5a1bcf8` = merge of `8d5c51d` | 62 tests: 60 passed, 2 failed (both Shift+Tab cases) |
| 47689943362 | 2 (rerun) | 16005515753 | 14.9 MB | `5a1bcf8` (same) | 62 tests: 58 passed, 4 failed (all Shift+Tab cases) |

Correction to plan §0 B-8: the 7.9 MB artifact is attempt 1 of run 47689943362, not run
47687006116. `gh run download 47689943362 -n playwright-report` returns only the latest attempt,
so attempt 1 was fetched by artifact id (`gh api repos/hervid2/Portfolio/actions/artifacts/16004646512/zip`).
Run 47687006116 has no failing Shift+Tab case, so it holds no trace for them; its value is that
the 6 cases **passed on the Linux runner** there.

Between `6d17bb9` (6/6 passed) and `8d5c51d` (2/6, then 4/6 failed) the only frontend changes are
`Navbar.tsx` (navbar row wraps on small screens, T-18a) and `e2e/hydration.spec.ts`. No change to
`useModalBehavior.ts`, `VideoModal.tsx`, `modals.spec.ts` or `playwright.config.ts`.

## Evidence from existing traces
Method: the report JSON embedded in each `index.html` gives every test's outcome and duration;
each failing case's `trace.zip` was unzipped and its `1-trace.trace` action log, frame snapshots
and screencast frames read. Times are milliseconds from the start of the test's context.

Outcome of the 6 cases per run (P = passed, F = failed; duration of the test):

| Case | 47687006116 | 47689943362 #1 | 47689943362 #2 |
|---|---|---|---|
| 360×640 Esc | P 2226 | P 2294 | P 2043 |
| 360×640 close button | P 3119 | P 3189 | **F** 6364 |
| 360×640 backdrop | P 2280 | **F** 6597 | P 2206 |
| 1280×720 Esc | P 2287 | **F** 6712 | **F** 6361 |
| 1280×720 close button | P 2771 | P 3056 | **F** 6537 |
| 1280×720 backdrop | P 2365 | P 2402 | **F** 6503 |

Passing runs take 2.0–3.2 s; failing runs end at the 5 s `toBeFocused` timeout. On the same
commit the set of failing cases changes between attempts: the failure is intermittent, not
deterministic per case or viewport.

Per failing case (all 6 traces have the same action sequence: `goto` → hydration wait → trigger
focus → Enter → stub `fulfill` → dialog `toBeVisible` → Tab → `focusIsInPlayer` → Shift+Tab →
`toBeFocused` on Close):

| Trace (run / attempt) | Case | Enter | Stub fulfilled | Tab | Shift+Tab | Stub document in a snapshot at Tab? | Focus after Shift+Tab (screencast) |
|---|---|---|---|---|---|---|---|
| 47689943362 #1 | 360 backdrop | 1270 | 1287 | 1320 | 1348 | yes, first at 1334 (after Tab) | stub's **last** button "Settings" focused; Close not focused |
| 47689943362 #1 | 1280 Esc | 1441 | 1460 | 1499 | 1513 | no (first frame snapshot at 6524, after the failure) | no stub button and not Close |
| 47689943362 #2 | 360 close button | 1144 | 1154 | 1176 | 1192 | yes, first at 1191 (after Tab) | stub's **last** button "Settings" focused; Close not focused |
| 47689943362 #2 | 1280 Esc | 1168 | 1186 | 1212 | 1222 | no (first at 6230) | no stub button and not Close |
| 47689943362 #2 | 1280 close button | 1313 | 1328 | 1355 | 1367 | no (first at 6378) | no stub button and not Close |
| 47689943362 #2 | 1280 backdrop | 1289 | 1304 | 1328 | 1341 | no (first at 6351) | no stub button and not Close |

Facts from the traces:
- **Timing.** Tab is pressed 30–60 ms after Enter and 22–40 ms after the stub response is
  fulfilled; Shift+Tab follows Tab by 10–28 ms. The test never waits for Close to be focused,
  for the open animation (content fade has a 150 ms delay, `VideoModal.tsx` `CONTENT_FADE`) or
  for the frame to load before the keys. The screencast at Shift+Tab shows the backdrop still
  fading in and the panel not yet painted.
- **Was the stub loaded at Tab?** In 4 of 6 traces Playwright had no snapshot of the player
  frame until after the failure, so the frame document had not committed when Tab and Shift+Tab
  were sent. In 2 of 6 the stub document was committed only after Tab (first frame snapshot
  between Tab and Shift+Tab).
- **Where was focus after Shift+Tab?** The page's `activeElement` was the `IFRAME` after Tab in
  every trace (`focusIsInPlayer` returned `true`). After Shift+Tab, Close was never focused
  (14 polls of "inactive" over 5 s). In the 2 traces where the stub had loaded, the screencast
  shows the focus ring on the stub's **last** button ("Settings") from the first painted frame
  of the panel to the end: Shift+Tab was handled inside the frame as a reverse traversal from
  the frame document (no control focused in it yet), not as "previous of the first control",
  so focus did not leave the frame. In the other 4, no stub button shows focus and Close is not
  focused.
- **Did the keydown reach the page?** Not observable in the traces: the snapshots record no
  focus state and the page has no keyboard log. In the 2 "Settings" traces the Shift+Tab
  keydown evidently reached the stub frame (focus moved inside it), so the Shift modifier was
  delivered to the out-of-process frame. The T-02 probe adds the page `keydown` / `focusin` /
  `focusout` log.
- Console: no console entries in the failing traces.

## Hypotheses
Status after T-01 (existing traces only; T-02 / T-03 decide).

- **H-a (test timing) — supported.** The keys are sent 22–40 ms after the stub response, while
  the frame document is not committed (4/6) or committed but has no focused control (2/6). In
  the 2/6 with the stub loaded, Shift+Tab moved focus to the stub's last control, the behavior
  of a reverse traversal that starts at the frame document. The failure is intermittent on one
  commit (2/6, then 4/6) and absent on the previous commit (6/6 passed, run 47687006116) with no
  dialog code change between them: consistent with a race between key delivery and frame load.
  Evidence: traces of runs 47689943362 #1 and #2 (table above); outcomes of run 47687006116.
  Still open: why Windows passes (the probe logs the frame state at Tab on both OSs), and what
  state the 4/6 "not committed" frames were in.
- **H-b (tooling: headless Chromium on Linux and the cross-origin frame) — weakened, open.**
  Key input with Shift did reach the out-of-process frame (2/6 "Settings" traces), and the same
  keyboard path passed 6/6 on the same runner image and browser build in run 47687006116. Not
  excluded: the headless shell may traverse focus out of a frame differently from full
  Chromium. V-3 (`channel: "chromium"`) tests it.
- **H-c (product: focus redirect, keydown wrap, open animation, autoplay) — weakened, open.**
  No change to `useModalBehavior.ts` / `VideoModal.tsx` between the passing and failing commits;
  focus stayed inside the dialog (iframe or stub control), and the `focusin` redirect would send
  focus to Close, which is what the test expects, not away from it. Not excluded: the keys land
  during the open animation (panel not painted yet), which a real user cannot reach. V-4
  (React-free page, same structure and stub) tests it.
- **H-d (environment: page / window focus of the headless browser) — open.** No evidence either
  way in the traces: the page had focus enough for Tab to move focus into the frame in every
  case. V-5 (`bringToFront` + click on the dialog body before the keys) tests it.

## Root cause
pending T-03
