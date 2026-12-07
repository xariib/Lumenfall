# GAME_STARTUP_001 — faster Rift startup

Owner is the feature chat. Released in Android 0.2.209. Physical-phone timing
acceptance remains open.

The user reported that loading feels slow and cited Wyrdholt as a near-instant
comparison. The goal is to reduce the time from opening Lumenfall to a usable
Rift or its return recap.

Baseline is main `f33a8b8c` and Android 0.2.207. Worktree is
`C:/lf-startup-speed`, branch `perf/game-startup-001`. GitHub reported only
open PR #63, the separate Google Play candidate. No overlapping startup PR was
found. [Earlier startup requirements](MOBILE_FEEDBACK_001.md) and [offline
transaction requirements](OFFLINE_CATCHUP_001.md) inform this work.

Baseline source gates a returning player on a repeated 3,250 ms intro plus a
430 ms exit when its three-hour cooldown expires. Offline simulation runs in
parallel. The existing intro on eligible returns now runs only while the
save is being settled and closes immediately when it finishes. Returning saves
render once when ready, including initially hidden launches and recovery.
First-launch branding, reduced motion, focus, cooldown and Skip are preserved.
The offline pump schedules its next timer before spending the current batch's
CPU budget, so the browser's timer granularity overlaps simulation work. The
game still yields between batches and clears the pending timer on settlement
or cancellation. Retain the loading cover, offline chronology, reward and daily
recaps, interruption handling, recovery, both save slots and Android identity.

Acceptance includes fresh onboarding, returning saves with and without offline
work, immediate reveal when ordinary catch-up settles, delayed catch-up and
failure/retry, and interrupted launches. Compare baseline and candidate browser
launch timing. Run affected pre-merge gates and signed Android launch checks
before completion. Physical timing requires a phone.

Baseline passed 35 startup-order checks and 30 mobile profiles on Node 24.19.0
and Chrome 158.0.8127.36. Candidate startup-order checks passed, including
queueing before each simulation slice and clearing the timer on commit, failure
or cancellation. The new regression rejects the baseline. The first candidate
passed 42 mobile profiles, the native recap fixture, production updater and
formation-collapse browser tests. The optional historical Formation Best Now
driver expects a control absent from both the baseline and the candidate.
The offline UI gate initially rejected the stale golden source hash. The
existing independent replay matched all four released eight-hour endpoints
exactly, so the golden source hash advances with the product bytes.
[Replay evidence](../qa/game-startup-001/offline-replay.json)

## Timing and regression evidence

The median from five paired local navigations on Chrome 158.0.8127.36 was
measured to the second animation frame after the loading cover was removed.
The benchmark used a 390 × 844 viewport, cold resource cache, normal motion,
an early-game save, and a four-hour-old intro timestamp where indicated.

| Launch | Android 0.2.207 source | Candidate |
|---|---:|---:|
| Recent save, intro eligible | 4.06 s | 0.37 s |
| One minute of catch-up, intro eligible | 4.14 s | 0.38 s |
| Eight hours of catch-up, intro eligible | 4.46 s | 3.14 s |
| One minute of catch-up, intro on cooldown | 0.42 s | 0.36 s |
| First launch, intro plays | 4.08 s | 4.08 s |

[Paired browser measurements](../qa/game-startup-001/browser-timing.json)

The candidate passed 67 startup-order checks, 42 mobile profiles, the native
recap fixture with its negative control, and both eight-hour browser return
scenarios including the legacy DOM profile. The Wisp scroll replay and its
original causal controls passed on the candidate. A superseded Wisp CI run
timed out before testing the page. The Comet browser lane passed all 12
profiles, then the warning-reversion control failed to find its original
source anchor after the startup error branch moved. The updated anchor still
reverts the same warning behavior and retains the original assertion.

[PR #88](https://github.com/xariib/Lumenfall/pull/88) passed all eight PR
workflows at `0c66ecd7`. The updated Comet warning control failed on the
intended protected-warning assertion in its reverted build, and the original
primary and recovery saves were preserved. Integrated commit `b14e4552`
has the exact tree that passed the PR workflows.
[PR validation receipt](../qa/game-startup-001/pr-validation.json)

All nine workflow-dispatch runs passed on the integrated commit. The
[integrated regression suite](https://github.com/xariib/Lumenfall/actions/runs/47879530449)
includes the startup and isolated offline checks. [Exact-commit results](../qa/game-startup-001/integrated-validation.json)

The [signed Android release workflow](https://github.com/xariib/Lumenfall/actions/runs/47882727993)
passed on `b14e4552` and published [Android 0.2.209](https://github.com/xariib/Lumenfall/releases/tag/android-1000209).
The Android emulator verified the in-app upgrade from 0.2.207, both save
slots, paid progression, the native offline recap and normal retail launch.
The APK identity, signature, all 33 bundled game assets, and anonymous
versioned and latest downloads matched. The public latest release page
resolved to 0.2.209. The local anonymous REST request hit GitHub's rate limit,
so the REST feed was confirmed through authenticated GitHub CLI access.
[Android delivery evidence](../qa/game-startup-001/android-public.json)

The timings are from Chromium. Physical-phone timing, exact WebView 60 and
TalkBack acceptance remain open. Next action is to time a recent return and
an overnight return on the user's phone when device access is available.
