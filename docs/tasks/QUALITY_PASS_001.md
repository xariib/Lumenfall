# QUALITY_PASS_001

Published and verified · 1 January 2027 · one owner with seven requested specialist roles.

Coordinate the full journey from first Rift through purchases, evolution, squad choices, goals, Deeds, Workshop, Ascension and repeated or extended returns. Improve observed gaps in guidance, cohesion, illustrations, motion, audio, mobile access and technical quality. Preserve offline parity, deterministic rewards, purchases, saves, signing and existing Site audience. No tracking, absence penalties or speculative rebalance.

Baseline main 21b7529de30f73222ee2b20b2aed1ca7c37915ba, [0.2.268](RIFT_REVIEW_001.md), HTML a692436462d6a9ff259dbfc3ace3b26c241301959c7c4aad5a64b66296742f86. Branch feature/quality-pass-001. Existing untracked .codex-attachments untouched. Open Swift Recovery, Tree measurement and Play candidate work separate.

Acceptance requires disposable before/after [Sites](GAMEPLAY_TEST_SITES_001.md) journeys, 320/390/430 layouts, large text, focus, reduced motion, low detail, battery and sound modes, regression and specialist review, integrated gates and [signed feed verification](OFFICIAL_IN_GAME_FEED_001.md) including both saves and paid progress. Record automated results separately from human motivation, physical phone, TalkBack and exact WebView 60. Next establish baseline and prioritize evidence.

## Specialist review and fixes

Three parallel Codex agents covered journey/accessibility, gameplay/return and art/motion/audio, followed by technical QA and specialist review. Main and the custom audience Site v66 at 4ffef9e matched after CRLF normalization. #95 also edits index.html for Swift Recovery, #63 touches workflow files for Play, #92 concerns Tree measurements. Kept all three separate. Node 24.24.0 baseline passed source, 15 Rift checks, startup, 209 save boots, rollback and updater checks.

The replay guide skipped the first Adventure and first star. Squad B could discard focus. The compass labelled journey rewards as a boss. Base totals missed equipment sets and burst advice favoured raw hits (Stone 80 over Ember 105). Low detail still spawned projectiles and motion preferences muted warnings. The welcome receipt lost combat totals when return windows merged, hid Lab spending and did not distinguish capped time. Existing daily focus, weekly stages, rotating encounters, Wisp dialogue and saved stars already offer distinct activities. Retained their schedules and rewards. No balance, data migration, price or tracking changes.

Changed index.html, local ImageGen dawn banner and Sound harp phrase under branding, the Adventure and [art guides](../project/ART_DIRECTION.md), status, behavioral tests and pre-merge suite. The 1h art and sound threshold is a presentation choice. One original musical cue avoids adding a repeating track over the regional mix. Combat lines and advice work without audio. Corrected the black fallback silhouette, removed solo swap instructions after seeing a clipped Start button, distinguished Form 2 from awakening, and added a spend-only receipt after specialist review.

## Disposable playtests

HTML e5ecc4a6901490ea7b1ef7091b9c294259d7d5cedc27c166a2ff4e66e0f2033e. Chrome for Testing 159.0.8154.112 with the private Sites static source, disposable local profiles. [Before battle](../qa/quality-pass-001/battles-before.json) and [after](../qa/quality-pass-001/battles-after.json) cover first boss, manual evolution and eight-Wisp comparison. [Before journey](../qa/quality-pass-001/returns-before.json) and [after](../qa/quality-pass-001/returns-after.json) cover navigation, guide, two-minute and 24-hour returns at 320, 390 and 430. Early driver attempts raced Skip or let unload overwrite fixture clocks. Waiting for launch and seeding both slots at document start resolved this.

The [guide](../qa/quality-pass-001/after320guide.png) explains the first purchase with Sparks, [opening](../qa/quality-pass-001/release-320-warning.png) recommends Ember, and [return](../qa/quality-pass-001/after320return86400.png) separates 24h away from 12h combat. The [comparison](../qa/quality-pass-001/release-390-comparison.png) shows +33 base cast damage. The [first evolution](../qa/quality-pass-001/release-320-evolution.png) spends 3 Sparks. No human participants. Motivation, physical phone, direct TalkBack, exact WebView 60 and measured device energy remain unverified.

The independent one-second oracle on the final HTML reproduced all four eight-hour full state hashes and 378, 657, 616 and 626 kills with zero Ascensions. Only the golden source binding changed. The 53 receipt checks, 73 startup checks, 18 Rift checks and squad comparison cases passed. PR validation next.

## Validation and release dependency repair

[PR 135](https://github.com/xariib/Lumenfall/pull/135) first head 4f8014c. [Private Site v67](https://lumenfall-gameplay-test.xarib.chatgpt.site/adventures/?v=7aa99473) deployed from 7aa99473f3b273b6c39eb4a98691e8f7b4dfbd6e. Audience custom, policy revision 1 unchanged. The source previews use disposable storage. No user save accessed. Final game passed the 427-check audit with negative controls and 129 receipt layout checks including 200% text, plus Adventure, rollback, startup and WebView compatibility simulations.

The pre-existing mobile build lock failed both [production security](https://github.com/xariib/Lumenfall/actions/runs/53055496021/job/164287740431) and [Play candidate](https://github.com/xariib/Lumenfall/actions/runs/53055496068/job/164287739868) audits. npm 12.2.3 reproduced five findings including high severity tar. Updated build-only tar 8.2.3 and rimraf glob 15.0.20 overrides and lock in mobile, added lock checks in tests/tooling/apk-security.cjs. Clean install of 143 packages, Capacitor 6.2.2, glob/rimraf/tar smoke tests, security tests and both lock and installed audits passed with zero findings. Historical lockfiles unchanged. No gate changed. Next check refreshed PR and exact integration.

## Integrated acceptance

Reviewed changes with specialist agents, then self-reviewed the full diff. PR head b50d621050afb94488d61f001615077a029a40f7 passed 21 jobs, with two conditional Prism checks skipped. [Merge a35fe10](https://github.com/xariib/Lumenfall/commit/a35fe1051f05b703db4e2cde1a8600fac3be724d) has the identical tree. All nine dispatched validation workflows succeeded, including [11 pre-merge jobs](https://github.com/xariib/Lumenfall/actions/runs/53057741283). The release gate passed. Switching branches hid indexed files in the sparse checkout. Restored linked files from Git unchanged and repeated the context check successfully.

The local merge passed source validation, APK security, 10 native recap fixture checks with a negative control, Adventure suites, purchase rollback, offline and startup tests, [427 audit checks](../qa/quality-pass-001/audit.json), 42 mobile feedback profiles, [129 layout checks](../qa/quality-pass-001/receipt-layout.json) and all three squad replays. The Site matched all 78 game files after text line ending normalization. [Purchase and late game](../qa/quality-pass-001/purchase.json) covers a fresh 11-Lumen Empower, then a restored Rift 121 save with a quest claim held across a 21-Prism Ascension.

In the silent [390 px recording](../qa/quality-pass-001/phase.mp4), Video Understanding showed Hold Ember at 1 s, Cast Ember at 4 s, the 118 hit and Cast Stone at 5 s. [Five short performance samples](../qa/quality-pass-001/perf.json) used software rendering. Normal and restored median frame intervals were 67 and 83 ms. Saver, Low and still each measured 17 ms and no stage animations or shots. Post-collection JS heap ranged from 3.6 to 4.2 MB. These measurements do not establish device frame rate, sustained memory use or battery life.

## Signed delivery

[Android run 53059072627](https://github.com/xariib/Lumenfall/actions/runs/53059072627) passed the technical upgrade and publication checks. [Android 0.2.269](https://github.com/xariib/Lumenfall/releases/tag/android-1000269) is available through Settings → App updates → Check for updates. [Delivery receipts](../qa/quality-pass-001/delivery.json) cover the integrated workflows, Site, APK and both save slots. The Android 12 automation verified the legacy upgrade and the official updater including cancellation, permission refusal, restart, altered downloads and installation. The public 0.2.268 → 0.2.269 upgrade retained UID 10145, origin, both saves, paid research 4 and Ember rarity 5 in each slot.

Downloaded the stable latest release anonymously. Android build tools 35.0.0 verified com.lumenfall.app, code 1000269, version 0.2.269 and the established signer A91CBF3427D2CEB1CDBE07E5225F17D471B1829E52F7AB66497E754975AD3E21. The 16,479,447-byte APK matched SHA-256 e36c848346a3d270cc8bfc65b75b4e30f7126b23f3e47e596bacf5612bcc8abc. The packaged HTML and every local asset matched the validated game. Release audit reported zero findings.

No outstanding publication gate. Next evidence to collect on a physical phone with TalkBack and separately WebView 60 is the first choice, the opening countdown and the 24-hour return. Ask participants to name their next action, their longer goal and why they would return. Record voluntary repeat play separately from automated completion. No new project rule or chat archival.
