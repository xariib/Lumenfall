# REASON_TO_RETURN_001 · 0.2.266

User requested all eight improvements, passing checks, main integration and official signed feed delivery for phone testing. One feature owner extends [PR 132](https://github.com/xariib/Lumenfall/pull/132) from 82ff62c, main 7d448c8, live .265. Other open PRs 95 (Swift Recovery), 92 and 63 are unrelated. Cleanup baseline passed 21 remote checks, two conditional skips, local copy review and Living Kingdoms tests.

Acceptance covers distinct daily types, personal focus, seven-day guaranteed rewards, Wisp reactions, offline return, exact goals, menu cleanup and battle advice. Preserve saved quests, manual claims, progress, settings and deterministic combat. Test with private Sites staging, run pre-merge and integrated workflows, verify signed upgrade and feed. Physical phone test by user after release.

## Candidate

Game SHA-256 940824e418f21c3d559814135959948ad556bdf7ef622238929c3d5e7fa81e7e. Includes the [copy cleanup](COPY_REVIEW_001.md). Added distinct quest draws, focused actions, the Star journal, existing login schedule preview, chosen Wisp reactions, progress toward recruitment and Abyss milestones, contextual warnings and defeat advice. Corrected the live timeline for four-phase fights. See [mechanics](../project/ADVENTURES.md). Changes in index.html, tests/behavioral/reason-to-return.cjs, Swift checksum, pre-merge validation and docs.

One saved star for the first manual quest claim on each local day, including eligible claims on upgrade day. Players light stars manually. Seven light a cosmetic constellation. Eight designs rotate. Missed days retain stars. Save data is optional and bounded, with a last-earned day and an explicit display choice. Existing login currency awards, original quests, UTC Adventure resets, combat math, settings and manual claims remain intact.

Local Node 24 checks passed including 2,196 deterministic daily sets, rollback, backup, reload, Ascension and clock changes. Existing Adventures, World Boss, updater, startup (72 checks, 209 save boots), source and full-game audit (427 checks) passed. Offline Swift oracle regenerated with identical numeric results. Reviewed combined changes. [Touch evidence](../qa/reason-to-return-001/touch.json) covers 135 successful touches and 56 layout samples at 320, 390 and 430 pixels, including earning and lighting the seventh star, wearing the chart, a campaign win, decisions, return and interrupt drill. Tests used local staging from the private Sites checkout with disposable saves. No physical phone acceptance yet. Next validate the PR and integrated main before signing.

[Private gameplay test v62](https://lumenfall-gameplay-test.xarib.chatgpt.site/adventures/?v=d10895e6) deployed from d10895e6530569955aadafaa8a588cd1a0270ad4. The committed Adventures HTML matches the Android source byte for byte.

## Quest acceptance correction

[First validation](https://github.com/xariib/Lumenfall/actions/runs/52408677995) on 6f9bfc9 rejected the new star receipt in an otherwise identical full save. Updated tests/behavioral/ui-attention-quest.cjs to require exactly one earned, unlit and unequipped star with the local claim date after each of three claims. All previous wallet, slot, scroll and focus checks remain. Native touch also exposed a resize race on the old 82ff62c baseline and the new game. An earlier fixed wait could expire before the menu restored the previous scroll position, placing another control under the tap. Await the actual panel animation and assert that the center of the button is exposed before sending input. Edge passed 1,417 checks over 12 profiles. Both negative controls still fail on their intended assertions. No product source change.

## Signed release on 29 December 2026

[PR 132](https://github.com/xariib/Lumenfall/pull/132) at 4baeff52a1c186d343f426676acd233ba1a72182 passed 21 applicable checks with two conditional Prism skips. The first run on this head failed a reduced-motion keyboard Ascension assertion. That scenario passed on the same game in the prior revision and locally, then passed remotely in the unchanged failed-job rerun. No Ascension changes. Integrated as 6eb36e1ce2cd84137417d39bc770d1a6122e64d1 with an identical tree. Restored sparse reference files from Git to recheck context. Local source, behavioral suites, startup and all nine integrated workflows passed.

[Build 266](https://github.com/xariib/Lumenfall/actions/runs/52415777906) passed Android signing, identity, migration, retail launch and update acceptance and published [0.2.266](https://github.com/xariib/Lumenfall/releases/tag/android-1000266). Independently downloaded the live APK through the production endpoint. Matched game SHA, package, signing certificate record, version, APK digest, 76 assets and commit. Verified unchanged UID and two saved slots for the automated 0.2.265 → 0.2.266 upgrade. See [delivery receipts](../qa/reason-to-return-001/delivery.json).

Delivery complete. Physical phone acceptance remains open. On device, check Settings → App updates → Check for updates, claim a daily quest in Deeds, light its star in Star journal, check Daily focus after returning and try the healing drill with the preferred text size.
