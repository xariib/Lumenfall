# Automatic Wisp damage light

The player requested “Damage light should automatically be switched to the one that the enemy is weak against. Make it more visible which light is choosen.”

This feature owner starts from main 244ab253, Android 0.2.244, on feature/auto-wisp-light-001 in C:/lf-auto-wisp-light. Open PRs #118 and #95 also edit index.html in separate Tree and Forge sections. #92 and #63 share project status only. The baseline passes 7,702 light checks on Node 24.24.0. No baseline light failures observed.

## Acceptance

Use each Wisp's [two available lights](RIFT_ENEMY_LIGHT_TYPES_001.md) automatically from Rift 11, including bosses, live play, offline progression, forecasts and retries. Prefer the weakness, otherwise neutral, with the saved choice as a tiebreaker. Retain per-formation manual control and old choices. Make the active light clear in [Upgrades](WISP_LIGHT_DISPLAY_001.md) and on the [Rift](RIFT_PARTY_LIGHT_001.md). Preserve tap neutrality, multipliers, timers, charge, legacy saves and keyboard access. Test a real enemy change, manual override and reset, reload, failed save, phone layouts and independent offline replay. Run gameplay on the existing private Site, then integrate and verify the [signed in-game update](OFFICIAL_IN_GAME_FEED_001.md).

Complete in Android 0.2.247. See [release verification](../qa/auto-wisp-light-001/delivery.json).

## Candidate

In index.html automatic selection is derived per target. The optional manual map inside each saved light preset stores only explicit locks. The two radios select a fixed light and Auto-match enemy restores automatic play. The chosen light and matchup appear in the Upgrades legend, with the selected radio outlined in its light color. Rift cards use higher contrast and include the name when the viewport is at least 690 CSS pixels high.

Updated the light, party, role, formation, Support, Forge and progression fixtures in tests/behavioral. Node 24.24.0 passed 11,415 combat checks, including all 23 species, target forecasts, a real Rift 13 to 14 switch in both timelines, manual choices, failed writes and reloads. The level-two Tide test cleared Rift 14 on Auto and stalled on manual Frost. At Rift 2,500 the same one-hour budget reached 2,500 with the manual control, 2,510 with manual Pearl and 2,524 on Auto. The old manual pulse fixture needed its Push roster to match the party. All 130 Forge effect checks and 2,530 V8 6.0 checks on Node 8.3.0 then passed. Chrome 157.0.8103.78 passed 1,423 mobile checks across 12 profiles, up from 1,306 at baseline. The independent one-second offline replay regenerated offline-swift-current-golden.json with 378, 657, 616 and 626 kills. Candidate HTML SHA-256 is 0a9b8e1e9d0636603f4377379206da48ae7eb3f978551f018e7fcc478109f897.

## Touch correction and gameplay

The first Sites preview exposed a lost tap during active play. Settling live time before the change handler could restore the previous radio value. Refresh now preserves in-progress input when the effective light is unchanged. The regression runs the live clock during touch and seeds the current quest day so that a daily reward dialog cannot intercept input.

[PR #119](https://github.com/xariib/Lumenfall/pull/119) includes the correction. HTML dd2b4c9a39889f5d29fb26c0fa298ebc6c3440f90d21972dfdb8318bb758206a passed all 11,415 combat and 1,425 mobile assertions. Replaying all four independent windows reproduced the candidate state hashes. The [private Site](https://lumenfall-gameplay-test.xarib.chatgpt.site/auto-light/) deployed at Site commit 50cdd643. Gameplay ran on its exact packaged files in the portable Sites preview with isolated saves. At 320, 390 and 430 pixels, Tide switched from Pearl to Frost and back across Rift 14, 13 and 14. Manual Frost at 0.8× and restored automatic Pearl at 1.4× both persisted after reload. [Gameplay results](../qa/auto-wisp-light-001/gameplay.json) · [Upgrades](../qa/auto-wisp-light-001/upgrades-320.png) · [Rift](../qa/auto-wisp-light-001/rift-390.png)

## Combined with the Tree release

Main advanced to 0ba535f1 (PR #118, Android 0.2.245). The only conflict was the offline source hash. The full independent one-second replay on the combined HTML 6149d8465c1dbf71251acaf3ab8263af58743fe984e9f75888740e039685cd18 reproduced all four candidate endpoints. All 11,415 light checks, 1,425 mobile assertions and 101 Workshop history checks passed. The linked gameplay record and screenshots now cover the new combined package at Site commit f737b91f, including the Tree artwork. Live input, overrides and both reloads passed at all three widths.

The earlier d904dea3 PR run saw two Chrome startup deadlines and a Lab touch timeout. The Lab and purchase reruns passed on unchanged code. Locally the same game passed 7,080 Lab, 520 purchase and 89 phone-menu checks. The combined PR will run its own validation. No gates changed.

## Integration

[PR #119](https://github.com/xariib/Lumenfall/pull/119) merged as [849af78d](https://github.com/xariib/Lumenfall/commit/849af78d9108e159acdc3bdea10707b2a180bb96). Its Git tree 80d822ba matches the tested merge with the Tree delivery documentation. All nine applicable workflows passed at e1a07960. The [first run](https://github.com/xariib/Lumenfall/actions/runs/49960283396/attempts/1) timed out in Browser.getVersion before running any rarity assertion. The dedicated workflow, local 3,277 checks and [unchanged retry](https://github.com/xariib/Lumenfall/actions/runs/49960283396/attempts/2) passed. Two historical Prism workflows skipped by design.

On integrated main, source validation, context checks, 11,415 light checks, 1,425 browser checks and 2,530 V8 6.0 checks passed. The gameplay replay of the exact Sites package reproduced the saved JSON byte for byte. Self-review covered the full change and the combined source. There was no independent reviewer. No new project rule.

## Signed update

All nine workflows dispatched at 849af78d passed. The [first integrated run](https://github.com/xariib/Lumenfall/actions/runs/49963114766/attempts/1) timed out in Browser.getVersion before checking formation collapse. All 517 assertions passed locally and [all eleven jobs passed after the failed-job retry](https://github.com/xariib/Lumenfall/actions/runs/49963114766/attempts/2). No test or timeout changed for the retry.

The [signed build](https://github.com/xariib/Lumenfall/actions/runs/49963143875) passed upgrade, startup and installer acceptance. The [official feed](https://github.com/xariib/Lumenfall/actions/runs/49965587274) published [0.2.247](https://github.com/xariib/Lumenfall/releases/tag/android-1000247) after those checks. All ten anonymous downloads matched their release digests. The 6,410,278-byte APK matched signed artifact 17075169769 byte for byte. All 48 packaged files matched, including the HTML from Sites. The package and signing certificate are unchanged. The in-game update from 0.2.245 retained both save slots, paid research, rarity, origin and Android UID.

Gameplay used the Sites package. Technical Android acceptance used the existing workflow's emulator images. No physical phone or TalkBack session was used. The Android dependency audit still lists one moderate semver advisory with no high or critical findings. Track that separately. No remaining feature delivery steps.
