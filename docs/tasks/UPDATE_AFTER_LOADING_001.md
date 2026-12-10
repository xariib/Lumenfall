# Android update check after loading

The user asked for the latest update and for the game to look for updates after the loading screen, with a popup only when an update exists. Android 0.2.216 is the latest public release. The unpublished main build includes the revised Wisp damage and Rift progression. [Android release](https://github.com/xariib/Lumenfall/releases/tag/android-1000216) · [Project status](../PROJECT_STATE.md)

Baseline `da23da67` on `main`. Worktree `C:/lf-update-after-loading`, branch `fix/update-after-loading-001`. PR #63 is the separate Google Play variant, #92 is Ascension Tree analysis, and #95 is Swift Recovery pacing. The current [mandatory updater](MANDATORY_UPDATE_001.md) starts before the game loads and checks again on visibility changes. Baseline controller, three Chromium profiles and 67 startup checks passed on Node 24.22.3.

Run one silent automatic check per cold launch after the loading cover and any intro finish, including startup save catch-up. Show the mandatory update popup only for a confirmed newer release, including a known newer release retained while offline. No background-to-foreground rechecks. Preserve the manual Settings action, installer approval, verified downloads, retry, save-before-install and browser play. No save migration. Interpret the request to skip checking when current as skipping further automatic checks after the initial availability check.

## Verification and delivery

`index.html` starts the updater at first-run intro dismissal or successful saved-game return completion. A busy check stays out of the popup. A confirmed result that arrives while hidden or during another load waits until the game is visible again. Settings can still request a fresh check. Because the save is already loaded, every installation attempt flushes and saves it first. `README.md` documents the revised flow. The native acceptance script now checks loading completion before the popup.

Node 24.22.3 passed the updater controller, 71 startup checks and source/context validation. Chromium passed three phone profiles, including 320 px at 200% text. Tests cover a held network request, first-run intro skip, saved launch, a current release, return without polling, manual discovery, modal focus with a previously inert dialog, download progress, cancellation and retry. The original release APK download matched SHA-256 `8923c0ddd341fe7bacdc8cb1f2d16da9aa26085648b4a0b1e79ba8cd86544430`.

The legacy fixed-date updater replay fails its phase-two kill expectation on untouched `da23da67` (320 versus the official oracle's 839). A paired run on that fixed clock produced identical complete baseline and candidate state across four eight-hour windows. The separate integrated offline UI gates exercise the accepted oracle. Its outcomes and state hashes remain intact and its source binding follows this change.

## Candidate checkpoint

[PR #100](https://github.com/xariib/Lumenfall/pull/100) passed all eight applicable workflows at `60eb21844701c346a84dc5fde504841362b293ea` and merged into `main` at `bc9eda50ae40947b07fd7a361fa81676bb3561ca`. The merge tree matches the tested PR tree. The product SHA-256 is `329e9704ca91360050d22c872ad3c1b0689d04847bd2c7bcabd46150a14fca0c`. Self-review covered the full diff and the existing late-cancel defect control still fails at its intended assertion. [Pre-merge checks](https://github.com/xariib/Lumenfall/actions/runs/48511756983) · [Chromium profiles](../qa/update-after-loading-001/browser.json)

The exact-source `offline-catchup-ui` scenario passed on Chrome 158.0.8127.36. Its accepted four windows awarded 378, 839, 800 and 800 kills, with zero new Ascensions, and retained matching save slots after completion and interruption recovery. The offline engine probe matched the first window across 245 batches. Node 24.22.3 was used locally.

The [owner-private Sites candidate](https://lumenfall-gameplay-test.xarib.chatgpt.site/update-after-loading/) is Site commit `ed980b8e2710437ff79acfe520a01031b4b38244`, deployment `appgdep_6b1a6c6f72208191adaaeed0d59f0b35`. An authenticated fetch matched the packaged game exactly after accounting for a platform-injected script. The three updater browser profiles passed again on the served HTML with a native test double. [Hosted browser receipt](../qa/update-after-loading-001/sites-browser.json)

Controller, startup, source and context checks passed again on integrated `main`. All nine exact-commit workflows are dispatched. Next verify their conclusions. The Android emulator was skipped. The existing Android build workflow requires two emulator checks before returning a signed candidate. Android 0.2.216 remains public. Production Android publication requires the exact signed APK's [green Play Protect result](PLAY_PROTECT_NEXT_UPDATE_001.md). [Integrated pre-merge suite](https://github.com/xariib/Lumenfall/actions/runs/48513992242)
