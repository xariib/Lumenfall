# IDLE_RETURN_001 — daily play and return visits

This chat owns the four screenshot requests from 16 December 2026 on feature/idle-return-001 in C:/lf-return, from main 2a91e161 (Android 0.2.241). PRs #63, #92 and #95 cover Play, a progression study and Swift Recovery. Keep their changes separate.

1. Show the player's rank on the folded Leaderboard in Deeds. Preserve consent, offline use and removal.
2. Automatically pay completed Daily Quests, including idle progress, exactly once. Preserve uncompleted progress, rewards, login streaks, Deeds and recoverable saves.
3. Remove the Tap text below Empower. Keep prices and useful party DPS information.
4. Give returning players an active objective. The older save in the screenshot shows 26m 57s tracked active play and at least 9d 7h 34m of save age. Lifetime play and retention cannot be inferred. Preserve time accounting, idle income, automation and balance.

In progress. Next check baseline, implement and test the requested flows, then verify private Sites, integration, gates and [signed distribution](OFFICIAL_IN_GAME_FEED_001.md).

## Initial checks and design

Node 24.24.0 on baseline 83021a7e passed source guards, leaderboard and the 318-check audit with controls. The candidate pays within the existing progress transaction and uses the existing daily receipts, including before rollover. Only joined profiles request the global place. Party DPS remains below Empower. Three optional 3×3 boards in Deeds use the four existing light symbols. The day's fewest moves survive reload in optional dailyStats fields. No additional currency, streak requirement, combat or timer change. This design is an implementation choice for the open-ended return goal. Actual player engagement remains unmeasured.

Initial HTML e7db7fc5 passed source guards, the 632-check audit, consent and SQLite tests, 1,225 mobile assertions with the expected focus-control failure, accessibility and day rollover. All four 8-hour independent endpoints from offline-catchup.cjs --generate-swift-golden matched main, including full-state hashes. The historical pre-migration generate-offline-swift-golden.cjs expects retired auto-Ascension and fails. The current browser retry test assumed no quest income while away. Validate exact earned receipts in addition to the original login check. Next run both browser variants, private hosted gameplay and PR validation.
