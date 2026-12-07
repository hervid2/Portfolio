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

## Probe local runs (T-02)
Probe: `frontend/e2e/debt034.probe.spec.ts` (temporary, deleted in T-04). One test per viewport
(360×640, 1280×720) and variant; each runs 4 iterations in fresh contexts and ends with the
deliberate failure `DEBT-034 probe summary {json}` (plan D-2). Per iteration it logs, with epoch
ms, a capture-phase `focusin` / `focusout` / `keydown` (with `shiftKey`, `activeElement`,
`readyState`) and window `focus` / `blur` log in the page **and** in the stub frame (init script
in every document), and samples page `activeElement` / `document.hasFocus()` and frame
`activeElement` / `hasFocus()` / `readyState` at 0, 100, 500 and 2000 ms after Shift+Tab.
"Pass" = Close is the page's `activeElement` in at least one sample.

Variants: V-1 as today; V-2 frame `load` + Close focused before Tab, then focus on the stub's
"Play" before Shift+Tab (H-a); V-3 `chromium.launch({ channel: "chromium" })` (full Chromium,
new headless; H-b); V-4 React-free `setContent` page, Close + cross-origin iframe, same stub
route, no focus trap (H-c); V-5 `bringToFront()` + click on the dialog title, Close refocused,
then the keys (H-d).

Environments (2026-12-06, quiet machine, one run at a time; the probe logic is that of this
commit, the only later edit shortens the asserted value of the final deliberate failure so the
JSON prints once):

| Env | Command | OS / browser | Result |
|---|---|---|---|
| Windows | `npm run build --prefix frontend && npm run e2e --prefix frontend -- e2e/debt034.probe.spec.ts` | win32, headless shell 159.0.8154.6 (V-3: Chromium 159.0.8154.6) | 10 probe tests, **40/40 iterations pass** |
| Docker headless | `docker run --rm --ipc=host -v <repo>:/src:ro -v <out>:/out mcr.microsoft.com/playwright:v1.65.1-noble bash docker-probe.sh` (copies `frontend/` without `node_modules` / `dist` to `/work`, `npm ci`, `npm run build`, `npx playwright test e2e/debt034.probe.spec.ts`) | Ubuntu 24.04.5, Node v26.13.1 (image default; CI uses 22.23.5), Playwright 1.65.1 from the lock, Chromium 159.0.8154.6 | **40/40 pass** |
| Docker headed | same, with `xvfb-run -a npx playwright test … --headed` | same, `headless: false` | **40/40 pass** |

The T-02 Verify on the committed file (Windows) exits 0; because `grep -q` stops reading at the
first summary it captured only 360×640 V-1 … V-3 (12/12 pass, same sequence). The CI run of the
probe (after push point P-1) is in § Linux runs.

Per variant, both viewports together (8 iterations each; ranges in ms; "frame load before Tab" =
page `keydown Tab` − frame `load`, negative = Tab came first):

| Env | Variant | Pass | Enter→Tab | Tab→Shift+Tab | Frame load before Tab | "Play" focused in frame after Tab |
|---|---|---|---|---|---|---|
| Windows | V-1 | 8/8 | 106–663 | 38–125 | −471…571 | 7/8 |
| Windows | V-2 | 8/8 | 125–191 | 44–75 | 66–91 | 8/8 |
| Windows | V-3 | 8/8 | 118–454 | 35–296 | 29–124 | 8/8 |
| Windows | V-4 | 8/8 | 37–138 | 13–25 | 11–69 | 8/8 |
| Windows | V-5 | 8/8 | 724–1111 | 19–68 | 649–1049 | 8/8 |
| Docker headless | V-1 | 8/8 | 75–332 | 22–46 | 21–93 | 8/8 |
| Docker headless | V-2 | 8/8 | 87–171 | 33–71 | 45–93 | 8/8 |
| Docker headless | V-3 | 8/8 | 87–159 | 25–93 | 32–65 | 8/8 |
| Docker headless | V-4 | 8/8 | 43–95 | 10–31 | 13–54 | 8/8 |
| Docker headless | V-5 | 8/8 | 683–1115 | 16–27 | 594–1023 | 8/8 |
| Docker headed | V-1 | 8/8 | 108–546 | 24–123 | 58–357 | 8/8 |
| Docker headed | V-2 | 8/8 | 124–282 | 45–198 | 65–168 | 8/8 |
| Docker headed | V-3 | 8/8 | 125–330 | 28–67 | 53–110 | 8/8 |
| Docker headed | V-4 | 8/8 | 40–356 | 12–74 | 8–152 | 8/8 |
| Docker headed | V-5 | 8/8 | 645–853 | 18–38 | 587–784 | 8/8 |

The passing sequence, found in 119/120 iterations (all but the late-frame one below; page and
frame logs merged): page `keydown Tab` on Close → page `focusout` Close, page `window blur` →
frame `window focus`, frame `focusin` "Play" → frame `keydown Shift`, frame `keydown Tab
shift=true` on "Play" → frame `focusout` "Play", frame `window blur` → page `window focus`, page
`focusin` Close. The Shift+Tab keydown is delivered to the frame (not the page), and the
browser moves focus from the frame's first control back to Close; the dialog's `keydown` wrap
never sees it.

One Windows V-1 iteration (360×640, #1) hit the race seen on CI: Tab at +161 ms after Enter,
the stub document started loading only 458 ms **after** Tab (frame "not attached" at the 0 ms
sample). Tab still made the page lose focus to the iframe; Shift+Tab (125 ms later) never
reached the frame (no frame `keydown`), and the page got `window focus` + `focusin` Close: it
passed. So "frame not committed at Tab" alone does not fail on Windows; on CI 4/6 failing traces
had that state and did fail.

Local reading (input for T-03, not the root cause):
- **The CI failure did not reproduce locally** (0/120 iterations failed), not even headless in
  the Linux image with the same browser build. Locally the stub had loaded before Tab in 119/120
  iterations; on CI the keys came 22–40 ms after the stub response. The race window was almost
  never reached here, so local passes neither confirm nor refute H-a. The CI run of the probe
  (P-1) is needed.
- **H-a:** still supported by the CI traces; V-2 (explicit waits) passes everywhere locally, as
  expected, but with V-1 also passing this does not discriminate yet.
- **H-b:** weakened further: headless shell, full Chromium (V-3) and headed (xvfb) behave the
  same on Linux; Shift+Tab is delivered to the out-of-process frame and focus leaves it.
- **H-c:** weakened further: the React-free page (V-4, no focus trap, no animation) shows the
  same focus sequence as the app, with even shorter key gaps (Enter→Tab 37–356 ms).
- **H-d:** weakened: `document.hasFocus()` of the page is `true` once focus is back on Close
  in every sample, and V-5 behaves like V-1. Not excluded for the CI runner, where window focus
  could differ.
- Windows passes locally because the stub has loaded before Tab in 39/40 iterations (Enter→Tab
  ≥ 106 ms in the app variants, the CI traces had 30–60 ms); the one late-frame iteration also
  passed (above).
  Why CI behaves differently in the same state is the open question for T-03.

## Linux runs
| Where | Run / command | Commit | Probe result |
|---|---|---|---|
| CI, draft PR #17, job `e2e` | run 47718391544 (`gh run view 47718391544 --log-failed`; traces: `gh run download 47718391544 -n playwright-report`) | `3b75af3` (merge commit `c79eaeb`) | 72 tests: 56 passed, 10 failed (the probe, on purpose), 6 skipped (the CI `test.fixme`). Probe iterations: **38/40 pass, 2 fail (both V-1)** |
| Local Docker headless | `docker run --rm --ipc=host -v <repo>:/src:ro -v <out>:/out mcr.microsoft.com/playwright:v1.65.1-noble bash docker-probe.sh` (§ Probe local runs) | probe of `3b75af3` | 40/40 pass |
| Local Docker headed | same with `xvfb-run -a … --headed` | same | 40/40 pass |

CI run 47718391544, per variant and viewport (4 iterations each; ms):

| Variant | 360×640 | 1280×720 | Enter→Tab | Tab→Shift+Tab | Frame `load` before Tab |
|---|---|---|---|---|---|
| V-1 as today | 3/4 (#2 failed) | 3/4 (#1 failed) | 37–69 | 8–29 | −14…24 |
| V-2 waits (frame load, Close, stub "Play") | 4/4 | 4/4 | 50–79 | 17–34 | 7–41 |
| V-3 full Chromium | 4/4 | 4/4 | 65–84 | 16–40 | 6–41 |
| V-4 React-free page | 4/4 | 4/4 | 23–38 | 5–15 | 3–15 |
| V-5 bringToFront + click | 4/4 | 4/4 | 597–1103 | 9–13 | 551–1069 |

The two failing iterations (page and frame logs merged; times relative to the page's
`keydown Tab`):

| Event | 360×640 V-1 #2 | 1280×720 V-1 #1 |
|---|---|---|
| frame `init loading` (stub document created, not parsed) | −13 | −15 |
| page `keydown Tab` on Close → page `focusout` Close, `window blur` | 0 | 0 |
| frame `window focus` (no `focusin`: no control exists yet) | 0 | 0 |
| frame `DOMContentLoaded` / `load` | +11 | +14 |
| frame `keydown Shift`, `keydown Tab shift=true` with `active=BODY` | +16 | +22 |
| frame `focusin` "Settings" (the stub's **last** button) | +16 | +23 |
| page samples at 0 / 100 / 500 / 2000 ms | `IFRAME`, frame `BUTTON"Settings"` | same |
| page `keydown` for Shift+Tab | none | none |

The trace screencast of 1280×720 V-1 #1 shows the focus ring on "Settings" after Shift+Tab, as in
the spec 004 traces (§ Evidence). In all 38 passing iterations the frame had fired `load` 3–1069 ms
**before** Tab, Tab produced frame `focusin` "Play", and Shift+Tab from "Play" left the frame and
gave page `focusin` Close (§ Probe local runs, same sequence).

## Root cause
**Mechanism.** When Tab moves focus into the player iframe while the frame's document exists but
is still being parsed (after the stub navigation committed, before `DOMContentLoaded`), Chromium
focuses the frame's document itself: the frame gets `window focus` but no control gets focus,
because the stub's buttons are not in the DOM yet, and the frame's `activeElement` stays `BODY`.
The next Shift+Tab is delivered to the frame (it is the focused frame), not to the page. With no
focused element in the frame, backward sequential navigation starts from the end of the frame's
document and lands on its **last** focusable element ("Settings"), so focus never leaves the
frame and Close is never focused. When the document has loaded before Tab, Tab focuses the
frame's **first** control ("Play"), and Shift+Tab from the first control leaves the frame to the
previous element of the page, Close.

**Which hypothesis held.** H-a (test timing). The test presses Tab right after
`toBeVisible()` of the dialog, without waiting for the embedded document, and on the CI runner
that moment falls inside the stub's ~10–15 ms parse window in about 1 of 4 iterations (V-1 2/8 on
run 47718391544; 2/6 and 4/6 cases on run 47689943362; 0/6 on run 47687006116). The spec 004
failing traces fit the same mechanism: in 2/6 the stub had committed just before Tab and focus
ended on "Settings"; in the other 4/6 Shift+Tab came before the stub was in any snapshot, the
same "frame focused before its controls exist" state (the ring was not visible in those
screencasts, so for them the end state is inferred, not observed).
- **H-b rejected:** full Chromium (V-3) passes 8/8 on CI. Headless shell, full Chromium and
  headed (xvfb) all deliver Shift+Tab to the out-of-process frame and leave it when a control
  holds focus.
- **H-c rejected:** in the failing iterations the page received no `keydown` for Shift+Tab, so
  the dialog's `keydown` wrap and `focusin` redirect never ran; focus moved inside the
  cross-origin stub, which the product cannot script. Focus stayed inside the dialog (the iframe
  is in it). The React-free page (V-4) passes 8/8 on CI; its frame happened to load 3–15 ms
  before Tab, so it never hit the window, which supports timing rather than React as the
  variable.
- **H-d rejected:** V-5 (`bringToFront` + click) passes 8/8; in the failures the page lost focus
  to the frame normally (`window blur` / frame `window focus`), so window focus was not missing.

**Why Windows passes.** Locally Enter→Tab is ≥ 106 ms in the app variants (CI: 37–69 ms in V-1),
so the stub had loaded before Tab in 119/120 local iterations. In the one local iteration where
it had not, the stub document did not exist yet at Tab (it was created 458 ms later), so the
iframe still held its initial empty document; Shift+Tab never reached a stub document and focus
returned to Close. The failing state needs the narrow "document created, not parsed" window,
which the faster CI runner hits and the local machines practically never do. It is a property of
the test's timing, not of Linux.

**Product impact.** A keyboard user cannot press Tab within ~10 ms of the dialog opening, and with
the real YouTube player the outcome of tabbing in before the player has loaded is the same
browser behavior on every OS: focus stays inside the dialog (in the player), and the next
Shift+Tab moves within the player. Nothing in `useModalBehavior.ts` / `VideoModal.tsx` takes part
in the failing sequence. The behavior AC-004-18 describes (Tab into a loaded player, Shift+Tab
back to Close) is what the 38 passing CI iterations, V-2 8/8 on CI and the headed Linux runs
(40/40) show.

Classification: test

## Fix (T-04)
Test fix (A7), cycle 1/3. `frontend/e2e/modals.spec.ts`:
- New helper `waitForPlayerReady(dialog, closeButton)`: waits for Close to hold focus, then for
  the stub's first control ("Play") to be attached inside the player frame
  (`dialog.locator("iframe").contentFrame()`), i.e. the embedded document has been parsed. The
  6 "Tab into the player, Shift+Tab back to Close, {Esc | close button | backdrop} closes" cases
  call it before Tab. This is the V-2 precondition (8/8 on CI run 47718391544).
- New assertion after Tab: "Play" (the player's first control) is focused. It states the
  precondition the root cause depends on.
- Every existing assertion is kept: Tab from Close enters the player (`IFRAME` is the page's
  active element), Shift+Tab focuses Close (`toBeFocused`), the close method removes the dialog
  and returns focus to the trigger.
- The 6 `test.fixme(!!process.env.CI, …)` are removed; `frontend/e2e/debt034.probe.spec.ts` is
  deleted. `playwright.config.ts` (`retries: 0`), `useModalBehavior.ts`, `VideoModal.tsx` and
  `e2e/support/*` are unchanged.

Local evidence (Windows, 2026-12-06): AC-005-11 grep prints nothing; `CI= npm run e2e --prefix
frontend -- e2e/modals.spec.ts` → 22 passed and `CI=1 …` → 22 passed (the 6 cases run, none
skipped); full `npm run e2e --prefix frontend` → 62 passed. Mutation: one
`test.fixme(!!process.env.CI, "mutation")` re-added → the AC-005-11 grep printed
`frontend/e2e/modals.spec.ts:259`; reverted by the inverse edit → grep empty. Linux acceptance
(3 consecutive green CI `e2e` runs, AC-005-12) and the Linux evidence (AC-005-13) are T-05,
after push point P-2.

## Acceptance runs
CI run 47720460390 on `e77028a` (PR #17, draft): three consecutive attempts of the same commit,
the final `modals.spec.ts`, `playwright.config.ts`, `useModalBehavior.ts` and `VideoModal.tsx`.
Each `e2e` job log (`gh api --allow-escape-sequences
repos/hervid2/Portfolio/actions/jobs/<job id>/logs`, ANSI stripped) has "Running 62 tests using
1 worker" and "62 passed", and no failed, skipped or flaky line; `frontend` and `api` passed in
every attempt. e2e job ids: 146306689145, 146308297115, 146309995684.

- Run 47720460390 attempt 1 on e77028a: e2e success, 0 failed, 0 skipped
- Run 47720460390 attempt 2 on e77028a: e2e success, 0 failed, 0 skipped
- Run 47720460390 attempt 3 on e77028a: e2e success, 0 failed, 0 skipped

## Linux evidence
AC-005-13, test-defect branch (A7; CL-03): the product behavior on Linux is shown correct with
real key events, and the test change is justified by the documented mechanism (§ Root cause).
- **Headed Linux, original keyboard path:** probe V-1 (the original case's steps, no added
  waits) passed 8/8 headed (`xvfb-run -a … --headed`) in `mcr.microsoft.com/playwright:v1.65.1-noble`,
  and all 40/40 probe iterations passed headed (§ Probe local runs). Real `keyboard.press` events:
  frame `focusin` "Play" after Tab, then page `focusin` Close after Shift+Tab.
- **CI, CDP-level key events with logging:** run 47718391544 (§ Linux runs): 38/40 iterations
  show focus back on Close after Shift+Tab; the 2 failures are the documented load race, and
  V-2 (the T-04 precondition) passed 8/8.
- **CI, the 6 fixed cases:** they ran and passed in all three acceptance attempts above (62
  passed, 0 skipped).

## Status
Resolved 2026-12-07: root cause found (test timing, § Root cause), fixed in T-04 (`e77028a`), CI
exception lifted, accepted by 3 green Linux CI runs. The roadmap row (DEBT-034 → Closed) is
updated in T-15.
