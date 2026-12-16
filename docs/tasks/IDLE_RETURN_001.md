# IDLE_RETURN_001 — daily play and return visits

## Correction after 0.2.242

On 16 December the user clarified that no text should appear under Empower and requested removal of the Daily Light Puzzle. This supersedes items 3 and 4 below. Keep the existing price, total passive damage, upgrade details, global rank and automatic quest payouts. No replacement activity requested.

Implemented from bd3d62ab on feature/idle-return-cleanup in C:/lf-return. PRs #63, #92 and #95 remain separate. The 632-check baseline passed. Removed the preview, puzzle, login reminder and score handling from index.html and removed the puzzle selector from branding/art/gallery.css. Moved the purchase projection into the Forge test harness for the existing damage comparison. Replaced board tests with 0.2.242 save regression coverage. Added mobile checks for the Wisp and Deeds layouts. On HTML 87d2a4cb, Node 24.24.0 passed 356 audit assertions, 461 balance checks, 520 purchase checks, their defect controls, leaderboard consent and all nine quest types. The four independent eight-hour offline endpoints matched. Only the source digest changed in the reference. The phone suite passed 1,273 checks and detected the focus defect control. [Local results](../qa/idle-return-001/cleanup/checks.json)

The [private gameplay test](https://lumenfall-gameplay-test.xarib.chatgpt.site/idle-return/?v=87d2a4cb) passed at 320, 390 and 430 CSS pixels. Site commit 6505aa11 uses the game checkout’s LF endings for this preview after an initial CSS mismatch. Both game scripts and 24 requested assets matched at each size. The roster ended at the controls before and after purchase. Daily Quests directly followed the folded board with simulated rank 327. A 0.2.242 fixture lost only its obsolete puzzle scores on migration. Automatic rewards of 33 and 10 Comets persisted after reload. [Gameplay results](../qa/idle-return-001/cleanup/gameplay.json) · [Wisps](../qa/idle-return-001/cleanup/wisps-390.png) · [Deeds](../qa/idle-return-001/cleanup/deeds-390.png) · [Narrow Wisps](../qa/idle-return-001/cleanup/wisps-320.png) · [Narrow Deeds](../qa/idle-return-001/cleanup/deeds-320.png)

[PR #116](https://github.com/xariib/Lumenfall/pull/116) merged as [c909166f](https://github.com/xariib/Lumenfall/commit/c909166f39576ab1419781e4bd7026c263c87741) with the exact tree of 621a2207. All nine applicable PR workflows passed. The [Linux Wisp check](https://github.com/xariib/Lumenfall/actions/runs/49845966611) needed a retry after a Browser.getVersion timeout at zero assertions. Its local replay passed 61 checks with both negative controls. Repeated the audit, consent, action and four offline endpoint tests on main with matching results. Self-review and automated checks only.

All nine main workflows passed including the 11 [pre-merge jobs](https://github.com/xariib/Lumenfall/actions/runs/49848980539). The [Lab](https://github.com/xariib/Lumenfall/actions/runs/49849011098) and [Wisp](https://github.com/xariib/Lumenfall/actions/runs/49849056821) jobs passed on unchanged retries after Browser.getVersion timed out before the first assertion. Lab speed controls also passed 1,182 local assertions on c909166f.

Release pending on delivery/idle-return-cleanup. Check [Android build 243](https://github.com/xariib/Lumenfall/actions/runs/49851574073), the upgrade from 0.2.242 and the anonymous feed before closing.

## Original 0.2.242 delivery

This chat owns the four screenshot requests from 16 December 2026 on feature/idle-return-001 in C:/lf-return, from main 2a91e161 (Android 0.2.241). PRs #63, #92 and #95 cover Play, a progression study and Swift Recovery. Keep their changes separate.

1. Show the player's rank on the folded Leaderboard in Deeds. Preserve consent, offline use and removal.
2. Automatically pay completed Daily Quests, including idle progress, exactly once. Preserve uncompleted progress, rewards, login streaks, Deeds and recoverable saves.
3. Remove the Tap text below Empower. Keep prices and useful party DPS information.
4. Give returning players an active objective. The older save in the screenshot shows 26m 57s tracked active play and at least 9d 7h 34m of save age. Lifetime play and retention cannot be inferred. Preserve time accounting, idle income, automation and balance.

The original [Android 0.2.242](https://github.com/xariib/Lumenfall/releases/tag/android-1000242) shipped on 16 December 2026. [Release verification](../qa/idle-return-001/delivery.json) · [Release procedure](OFFICIAL_IN_GAME_FEED_001.md)

## Initial checks and design

Node 24.24.0 on baseline 83021a7e passed source guards, leaderboard and the 318-check audit with controls. The candidate pays within the existing progress transaction and uses the existing daily receipts, including before rollover. Only joined profiles request the global place. Party DPS remains below Empower. Three optional 3×3 boards in Deeds use the four existing light symbols. The day's fewest moves survive reload in optional dailyStats fields. No additional currency, streak requirement, combat or timer change. This design is an implementation choice for the open-ended return goal. Actual player engagement remains unmeasured.

Initial HTML e7db7fc5 passed source guards, the 632-check audit, consent and SQLite tests, 1,225 mobile assertions with the expected focus-control failure, accessibility and day rollover. All four 8-hour independent endpoints from offline-catchup.cjs --generate-swift-golden matched main, including full-state hashes. The historical pre-migration generate-offline-swift-golden.cjs expects retired auto-Ascension and fails. The browser retry test originally assumed no quest income while away. It now checks exact earned receipts alongside the original login check.

## PR and hosted gameplay

[PR #115](https://github.com/xariib/Lumenfall/pull/115) first exposed the archived campaign's direct claimQuest dependency and an assertion helper without deepEqual. Retained the existing callable quest function as the guarded single-goal operation and restored the campaign sources unchanged. The live game has no Claim control for quests. The current and older browser styles both passed retry across midnight with precisely 25 extra Comets (10 + 15). The separate Lab job hit its Chrome startup deadline before any assertions. No timeout or gate changes. GitHub's push banner also reported repository-wide dependency alerts, outside this task.

Revised game HTML 7c5666d5 passed source guards, leaderboard tests, [632 audit checks and negative controls](../qa/idle-return-001/audit.json), the full-day paired campaign (84,600 offline seconds, 41 purchase receipts), the four complete independent offline windows, and [1,225 phone assertions](../qa/idle-return-001/mobile.json). Changes cover index.html, the accessibility, audit, leaderboard consent, offline UI, stationary purchase and quest UI tests and the independent source digest. No native, API or workflow changes.

[Private Sites test](https://lumenfall-gameplay-test.xarib.chatgpt.site/idle-return/) at Site commit 82700674 passed at 320, 390 and 430 CSS pixels. Both game scripts matched production. Sites injected a separate script. In a disposable save two returning quests paid 33 Comets, the final Empower paid another 10, and all three receipts and best scores survived reload. Intercepted test-server responses showed [global rank 327](../qa/idle-return-001/deeds-390.png) while folded. No live leaderboard writes. [Puzzle](../qa/idle-return-001/puzzle-390.png) · [Solved](../qa/idle-return-001/solved-320.png) · [Empower](../qa/idle-return-001/wisps-390.png) · [Results](../qa/idle-return-001/gameplay.json)

## Artwork correction

The 82cd6e54 check reproduced a missing image on loadout-memory-mobile. The background URL resolved relative to gallery.css and repeated branding/art twice. Moved the reference into branding/art/gallery.css beside the Collection rule. The same loadout test went from two HTTP 404 responses at check 546 to all 1,075 checks passing. On HTML ff6cc279 the hosted phone test matched every requested game asset to the checkout, including the puzzle illustration. Source, ranking, 632 audit checks, the 1,225 phone assertions, all four independent offline endpoints and [nine goals through gameplay actions](../qa/idle-return-001/actions.json) passed. One manual attack paid 38 Comets for three simultaneous goals in both slots. The 7c5666d5 HTML also passed all 496 stationary purchase checks, three negative controls and the Node 8.3.0 V8 6.0 offline probe.

## Integrated checks

PR #115 merged on 16 December as [a294d179](https://github.com/xariib/Lumenfall/commit/a294d1799801ddb8cb960442b6e73aef09d2014b) with the exact tree of bbd47d95. All nine applicable PR workflows passed. Two historical Prism workflows skipped by design. One Chrome process timed out at Browser.getVersion before checking Wisp rarity. The same 3,277 checks passed locally and [the failed job passed on an unchanged retry](https://github.com/xariib/Lumenfall/actions/runs/49831192101). The final V8 6.0 probe recorded 378 kills in 245 batches. Self-review and automated checks only.

Rechecked source, consent, scoring, all 632 audit assertions, controls and nine live or offline goals on main. They matched the recorded outcomes. The hosted response included a platform script. The game's two scripts, the rest of the original document and 25 requested assets matched at each width. The same private preview path now serves the correction.

All nine workflows dispatched at a294d179 passed, including all 11 [pre-merge jobs](https://github.com/xariib/Lumenfall/actions/runs/49835536332). The [Wisp scrolling workflow](https://github.com/xariib/Lumenfall/actions/runs/49835606851) passed on attempt two after a Browser.getVersion deadline before the first assertion. Local setup on main passed all 61 checks and both negative controls. Gates and timeouts remained intact.

## Android delivery

On [attempt one](https://github.com/xariib/Lumenfall/actions/runs/49838188294/attempts/1) the five-Wisp migration passed after a cold restart, including both save slots. During the subsequent enemy portrait check, the instrumented x86_64 WebView 91.0.4472.114 exited with SIGSEGV in Trichrome. The [0.2.226 check](WORKSHOP_CATEGORY_ART_001.md) recorded a similar failure at the same stage. The cause remains unconfirmed. No publication on attempt one.

[Attempt two](https://github.com/xariib/Lumenfall/actions/runs/49838188294/attempts/2) passed the upgrade check with both saves. The Rift 61, 117 and 128 matchups fit and all 24 ring sectors were visible for each. The separate updater test received HTTP 403 while fetching the previous release. The runner had zero anonymous GitHub API calls remaining. Retried from the unchanged commit without modifying any check.

[Attempt three](https://github.com/xariib/Lumenfall/actions/runs/49838188294/attempts/3) passed all checks and published 0.2.242 (1000242) from a294d179. The in-game installer, normal launch on a retail Android image and all three enemy portraits passed. The upgrade from 0.2.241 retained the Android UID, https://localhost origin, paid research and Ember rarity in both save slots. Anonymous downloads of all 10 release files matched the release digests. The 6,322,110-byte APK and eight accompanying build records matched signed artifact 17022345248 byte for byte. Package com.lumenfall.app and the signing certificate match 0.2.241. verify_apk_assets.cjs matched all 44 files, including the hosted game HTML hash. verify_upgrade_receipt.cjs passed on the public APK.

Private Sites covered gameplay with a simulated rank. Android release tests used emulator images. No physical phone, TalkBack or live player retention study was involved. Self-review covered the final diff and delivery records. The mobile dependency audit reported one moderate advisory for indirect semver and no high or critical findings. Track dependency maintenance separately. No new project rule or pending delivery step.
