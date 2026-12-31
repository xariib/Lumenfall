# QUALITY_PASS_001

Open · 1 January 2027 · one owner with seven requested specialist roles.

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

Next complete the oracle comparison, PR and integrated checks, then verify the signed update.

The independent one-second oracle on the final HTML reproduced all four eight-hour full state hashes and 378, 657, 616 and 626 kills with zero Ascensions. Only the golden source binding changed. The 53 receipt checks, 73 startup checks, 18 Rift checks and squad comparison cases passed. PR validation next.

## Validation and release dependency repair

[PR 135](https://github.com/xariib/Lumenfall/pull/135) first head 4f8014c. [Private Site v67](https://lumenfall-gameplay-test.xarib.chatgpt.site/adventures/?v=7aa99473) deployed from 7aa99473f3b273b6c39eb4a98691e8f7b4dfbd6e. Audience custom, policy revision 1 unchanged. The source previews use disposable storage. No user save accessed. Final game passed the 427-check audit with negative controls and 129 receipt layout checks including 200% text, plus Adventure, rollback, startup and WebView compatibility simulations.

The pre-existing mobile build lock failed both [production security](https://github.com/xariib/Lumenfall/actions/runs/53055496021/job/164287740431) and [Play candidate](https://github.com/xariib/Lumenfall/actions/runs/53055496068/job/164287739868) audits. npm 12.2.3 reproduced five findings including high severity tar. Updated build-only tar 8.2.3 and rimraf glob 15.0.20 overrides and lock in mobile, added lock checks in tests/tooling/apk-security.cjs. Clean install of 143 packages, Capacitor 6.2.2, glob/rimraf/tar smoke tests, security tests and both lock and installed audits passed with zero findings. Historical lockfiles unchanged. No gate changed. Next check refreshed PR and exact integration.
