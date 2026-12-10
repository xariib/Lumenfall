# Android update check after loading

The user asked for the latest update and for the game to look for updates after the loading screen, with a popup only when an update exists. Android 0.2.216 is the latest public release. The unpublished main build includes the revised Wisp damage and Rift progression. [Android release](https://github.com/xariib/Lumenfall/releases/tag/android-1000216) · [Project status](../PROJECT_STATE.md)

Baseline `da23da67` on `main`. Worktree `C:/lf-update-after-loading`, branch `fix/update-after-loading-001`. PR #63 is the separate Google Play variant, #92 is Ascension Tree analysis, and #95 is Swift Recovery pacing. The current [mandatory updater](MANDATORY_UPDATE_001.md) starts before the game loads and checks again on visibility changes. Baseline controller, three Chromium profiles and 67 startup checks passed on Node 24.22.3.

Run one silent automatic check per cold launch after the loading cover and any intro finish, including startup save catch-up. Show the mandatory update popup only for a confirmed newer release, including a known newer release retained while offline. No background-to-foreground rechecks. Preserve the manual Settings action, installer approval, verified downloads, retry, save-before-install and browser play. No save migration. Interpret the request to skip checking when current as skipping further automatic checks after the initial availability check.

## Verification and delivery

`index.html` starts the updater at first-run intro dismissal or successful saved-game return completion. A busy check stays out of the popup. A confirmed result that arrives while hidden or during another load waits until the game is visible again. Settings can still request a fresh check. Because the save is already loaded, every installation attempt flushes and saves it first. `README.md` documents the revised flow. The native acceptance script now checks loading completion before the popup.

Node 24.22.3 passed the updater controller, 71 startup checks and source/context validation. Chromium passed three phone profiles, including 320 px at 200% text. Tests cover a held network request, first-run intro skip, saved launch, a current release, return without polling, manual discovery, modal focus with a previously inert dialog, download progress, cancellation and retry. The original release APK download matched SHA-256 `8923c0ddd341fe7bacdc8cb1f2d16da9aa26085648b4a0b1e79ba8cd86544430`.

The legacy fixed-date updater replay fails its phase-two kill expectation on untouched `da23da67` (320 versus the official oracle's 839). A paired run on that fixed clock produced identical complete baseline and candidate state across four eight-hour windows. The separate integrated offline UI gates exercise the accepted oracle. Its outcomes and state hashes remain intact and its source binding follows this change.

Next run PR and exact-integration checks. Use private Sites for gameplay acceptance and skip the Android emulator. The existing Android build workflow requires two emulator checks before returning a signed candidate. Production Android publication requires the exact signed APK's [green Play Protect result](PLAY_PROTECT_NEXT_UPDATE_001.md).
