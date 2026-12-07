# GAME_STARTUP_001 — faster Rift startup

Owner is the feature chat. Status is in progress.

The user reported that loading feels slow and cited Wyrdholt as a near-instant
comparison. The goal is to reduce real time from opening Lumenfall to a usable
Rift or its return recap, with no artificial waiting on returning saves.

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
First-launch branding, reduced motion, focus, cooldown and Skip are preserved. Keep the
initial loading cover, transactional offline chronology, reward/daily recaps,
interruption handling, recovery, both save slots and Android identity intact.

Acceptance includes fresh onboarding, returning saves with and without offline
work, immediate reveal when ordinary catch-up settles, delayed catch-up and
failure/retry, and interrupted launches. Compare baseline and candidate browser
launch timing. Run affected pre-merge gates and signed Android launch checks
before completion. Physical timing requires a phone.

Baseline passed 35 startup-order checks and 30 mobile profiles on Node 24.19.0
and Chrome 158.0.8127.36. The initial candidate passed 42 mobile profiles,
the native recap fixture and the production updater browser test. The final
candidate includes a guard to keep an initially hidden launch covered until
it can render. Next action is to verify the final candidate and run PR CI.
