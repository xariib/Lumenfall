# RIFT_REVIEW_001

One owner. User request on 29 December 2026 is to audit bugs, duplicates, UI and gameplay exploits, reproduce and fix them, verify stability, then implement the selected player appeal improvements together, retest and publish a signed in-game update. Baseline main f1abc81, live 0.2.266. Isolated feature/rift-review-001 in Lumenfall-rift-review. Concurrent Android Back work touches navigation, startup and release files in the original checkout. Recheck main before integration. PRs 63, 92, 95 concern separate work.

Preserve earned progress, existing saves, costs, manual claims, accessibility, device compatibility and online/offline parity. Check intro focus, actions, repeat rewards and saved state, phone layout and controls. Use the private gameplay Site with test saves. Add focused regression cases, run relevant suites, review changes and follow the [signed release procedure](OFFICIAL_IN_GAME_FEED_001.md) including integrated CI and update verification. Physical device observations remain separate.

In progress. Next run baseline checks and reproduce findings before product edits.

## Reproduction and fixes

Node 24.24.0, Edge 159.0.4402.78, private Sites source and disposable local phone previews. Source validation and 14 baseline suites passed including 427 audit and 106 exploit checks. No duplicate static IDs or duplicate rendered startup IDs. Quest refresh is retired. The baseline hid the focused intro Skip button on all three widths. Moving the attribute alone still failed by keyboard and timeout. Explicitly releasing focus before closing fixed touch with reduced motion, Enter and timeout at 320, 390 and 430.

The production harness initially passed 2 of 13 new checks. A delayed frame recorded a passive kill at 12s instead of 1.25s and skipped Squad B damage. Saved training, drill and kingdom squads disappeared. The outer atlas advised both 15s and its real four phases. Repeated settlement of the same attempt from the harness could credit friendship and links again, including a mastery prize. No duplicate claim observed from ordinary taps. Fixed the boundary, persistence and UI defects and rejected duplicate team members and repeated settlements. A failed save can retry. No change to rates, prices, caps or earned rewards. index.html and tests/behavioral/rift-review.cjs now pass all 13, with existing suites, Awakening and copy checks passing. Added coverage to pre-merge validation. PR 133 is in progress separately.

Next improve the battle layout, accessible first encounter guidance and squad feedback together. Check the combined version against latest main and run release gates.

## Combined improvement pass

Added an illustrated Daily Boss introduction when no higher priority action is ready, a manual shortcut from a first victory to evolution, roster-aware squad advice and timed link prompts during quiet windows. Compact layouts put cast controls together above the battle log. The first compact implementation visually clipped labels. Switched to explicit accessible names and descriptions and verified the accessibility tree. Pausing hides the link prompt. A newly ready quest can replace the introductory card.

The older generate-offline-swift-golden.cjs still assumes pre-migration saves and automatic Ascensions. Use offline-catchup.cjs --generate-swift-golden and compare every phase and full-state hash with the released reference. Verified the first combined build (08629a34) on local Sites staging in Edge at three phone sizes. All 15 focused checks and 42 earlier mobile feedback profiles passed. GitHub lists 160 dependency alerts on five archived handoff or recovery lockfiles, none on a live manifest. Preserved historical materials. No network probing. Documentation covers the [new player experience](../project/ADVENTURES.md). Next check the final guards, integrate after the concurrent Back work, verify the integrated version and publish.

Release branch HTML db339b64f6. Regenerated the reference in tests/behavioral/offline-swift-current-golden.json. All four canonical endpoints and totals matched, with 378, 657, 616 and 626 kills and zero Ascensions. Only the source binding changed. The 15 focused checks passed again. Next run the PR gates.

## Combined verification with Android Back

Merged main 41e1221 (PR 133) into [PR 134](https://github.com/xariib/Lumenfall/pull/134). The HTML merged cleanly and matches the jointly tested game byte for byte. The only conflict was the offline reference source digest. Regenerated the independent eight-hour windows and compared them against both branches. All four phase objects are identical. Only the binding changed to a692436462d6a9ff259dbfc3ace3b26c241301959c7c4aad5a64b66296742f86.

[Private Sites preview](https://lumenfall-gameplay-test.xarib.chatgpt.site/adventures/?v=4ffef9ef) deployed as v66, source 4ffef9efe7f16ab20535b5787418a83c09105cde. [Phone checks](../qa/rift-review-001/touch.json) on local Sites staging passed all 165 actions across 71 layouts at 320, 390 and 430 pixels, including reduced motion. Tested a new save through a Daily Boss victory with Ember and one manual evolution, link timing, kingdom and drill squads, a seventh star and a 24-hour return. No hidden focus, duplicate startup IDs, reported overflow or browser errors in those cases. See [first encounter](../qa/rift-review-001/320-new.png), [cast timing](../qa/rift-review-001/320-link.png) and [victory](../qa/rift-review-001/390-first-win.png). The packaged web offline UI scenario also passed on the feature branch.

Next verify the updated PR, serialize publication with the earlier Android change, run exact integrated checks and verify the signed update.
