# GAME_STARTUP_001 — faster Rift startup

Owner is the feature chat. Status is in progress.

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
driver cannot find its retired action on either the baseline or the candidate.
The offline UI gate initially rejected the stale golden source hash. The
existing independent replay matched all four released eight-hour endpoints
exactly, so the golden source hash advances with the product bytes.
[Replay evidence](../qa/game-startup-001/offline-replay.json)

[PR #88](https://github.com/xariib/Lumenfall/pull/88) is open. Next action is
to finish PR validation, integrate, and run signed Android acceptance.
