# Publication fixes after the 0.2.239 review

The player requested all [publication review](PUBLICATION_REVIEW_20261213.md) issues, [critical first](../qa/publication-review-20261213/recheck/README.md), starting with save loss. Stress test each fix before the next one. This chat owns the sequence on `fix/publication-readiness-239` in C:/lf-ready from bcc00f3968a895ffdc133da71e644c154becd032. PRs #63, #92 and #95 have separate distribution, analysis and Forge changes. Preserve existing saves, the release feed, pricing, purchased benefits, intentional manual Farm and WebView 60 support.

First reproduce the read failure on two healthy slots and an older recovery. Require clean retry, fail closed on uncertain reads, no overwrite or startup rewards and unchanged legitimate recovery, restore and reset. Then address leaderboard, distribution, Farm, pacing, onboarding, combat feedback, UI and art in tested increments. Record limits on competitive verification and human playtesting. Delivery requires integrated checks and [verified signed update](OFFICIAL_IN_GAME_FEED_001.md).

## Save read protection

On baseline the new regression reproduced level 20 replacing 21. Startup now retries each failed read once. If a necessary key still cannot be read, it stops before the daily grant, game loop or writes. Retry reloads without changing either slot. Only confirmed missing keys count as an empty install. No migration. Source validation, 209 read cases, 72 startup assertions, exploit and economy suites with negative controls and Comet migrations passed. Added the regression to pre-merge validation.

[Private Sites evidence](../qa/publication-fixes-001/save.json) covers six setups including repeated failure through the autosave period, unchanged bytes, [Retry](../qa/publication-fixes-001/blocked.png), recovery-only, older recovery, marker error and new player. Saved HTML 15c99aec, Site source 7e65b95b. Next address leaderboard registration and removal.

## Leaderboard

Joining is explicit. Legacy identities remain available for removal and stay paused until the player chooses. Pending deletion is durable before requests, refuses uploads, retries on reconnect or boot and treats the service's exact absent-player response as successful removal. Reset describes local scope. Scores are labelled unverified, with no competitive rewards. The Settings disclosure explains profile sharing, backup and removal. This is not server-side certification of progress or Play Console submission.

The existing leaderboard suite now runs consent tests against both Android and Site origins. Its SQLite, client and consent cases passed. [Four browser scenarios](../qa/publication-fixes-001/board.json) on the candidate used intercepted traffic only. No live leaderboard records changed.

## Separate Play candidate

Ported the API 36 unsigned candidate and artifact inspection from #63 at a50cc488, keeping historical receipts distinct from current acceptance. Kept the existing direct-update channel and added the current native Back handler without the installer. Both Play and production APK tooling suites passed, including package, signing configuration, permissions, compiled installer and tampered-asset controls. The Play workflow uses a validation-only version, not an upload. No Play submission, account changes or new signing identity.

## Farm intent

Farm now identifies Auto and Stay. A second press opens an explicit choice, preserving intent through cancellation, Back and reload. Selecting a depth deliberately pins it. The state-transition and negative tests passed. The full Rift screen test passed 787 checks. [Browser test](../qa/publication-fixes-001/farm.json) repeated switches on three viewports including a short landscape screen. Suppressed overlapping notifications while choosing.

## Short returns

Repeated short returns to the same blocked encounter now carry the offline retreat delay. A new enemy clears it. The combat clock and reward interval stay unchanged. Caught a normalization dependency on live Tree state and replaced it with a fixed validation limit. 535 checks plus negative controls passed, including repeated cold starts from 5 to 300 seconds, malformed counters and retry after a failed primary write. All [eight schedules](../qa/publication-fixes-001/windows.json) now yield 42 kills and 379.3 Lumen. Full offline suite running. The unsigned candidate workflow for 34719a62 passed in run 49176314525.
