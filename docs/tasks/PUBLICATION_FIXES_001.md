# Publication fixes after the 0.2.239 review

The player requested all [publication review](PUBLICATION_REVIEW_20261213.md) issues, [critical first](../qa/publication-review-20261213/recheck/README.md), starting with save loss. Stress test each fix before the next one. This chat owns the sequence on `fix/publication-readiness-239` in C:/lf-ready from bcc00f3968a895ffdc133da71e644c154becd032. PRs #63, #92 and #95 have separate distribution, analysis and Forge changes. Preserve existing saves, the release feed, pricing, purchased benefits, intentional manual Farm and WebView 60 support.

First reproduce the read failure on two healthy slots and an older recovery. Require clean retry, fail closed on uncertain reads, no overwrite or startup rewards and unchanged legitimate recovery, restore and reset. Then address leaderboard, distribution, Farm, pacing, onboarding, combat feedback, UI and art in tested increments. Record limits on competitive verification and human playtesting. Delivery requires integrated checks and [verified signed update](OFFICIAL_IN_GAME_FEED_001.md).

## Save read protection

On baseline the new regression reproduced level 20 replacing 21. Startup now retries each failed read once. If a necessary key still cannot be read, it stops before the daily grant, game loop or writes. Retry reloads without changing either slot. Only confirmed missing keys count as an empty install. No migration. Source validation, 209 read cases, 72 startup assertions, exploit and economy suites with negative controls and Comet migrations passed. Added the regression to pre-merge validation.

[Private Sites evidence](../qa/publication-fixes-001/save.json) covers six setups including repeated failure through the autosave period, unchanged bytes, [Retry](../qa/publication-fixes-001/blocked.png), recovery-only, older recovery, marker error and new player. Saved HTML 15c99aec, Site source 7e65b95b. Next address leaderboard registration and removal.
