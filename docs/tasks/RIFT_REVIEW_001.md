# RIFT_REVIEW_001

One owner. User request on 29 December 2026 is to audit bugs, duplicates, UI and gameplay exploits, reproduce and fix them, verify stability, then implement the selected player appeal improvements together, retest and publish a signed in-game update. Baseline main f1abc81, live 0.2.266. Isolated feature/rift-review-001 in Lumenfall-rift-review. Concurrent Android Back work touches navigation, startup and release files in the original checkout. Recheck main before integration. PRs 63, 92, 95 concern separate work.

Preserve earned progress, existing saves, costs, manual claims, accessibility, device compatibility and online/offline parity. Check intro focus, actions, repeat rewards and saved state, phone layout and controls. Use the private gameplay Site with test saves. Add focused regression cases, run relevant suites, review changes and follow the [signed release procedure](OFFICIAL_IN_GAME_FEED_001.md) including integrated CI and update verification. Physical device observations remain separate.

In progress. Next run baseline checks and reproduce findings before product edits.

## Reproduction and fixes

Node 24.24.0, Edge 159.0.4402.78, private Sites source and disposable local phone previews. Source validation and 14 baseline suites passed including 427 audit and 106 exploit checks. No duplicate static IDs or duplicate rendered startup IDs. Quest refresh is retired. The baseline hid the focused intro Skip button on all three widths. Moving the attribute alone still failed by keyboard and timeout. Explicitly releasing focus before closing fixed touch with reduced motion, Enter and timeout at 320, 390 and 430.

The production harness initially passed 2 of 13 new checks. A delayed frame recorded a passive kill at 12s instead of 1.25s and skipped Squad B damage. Saved training, drill and kingdom squads disappeared. The outer atlas advised both 15s and its real four phases. Repeated settlement of the same attempt from the harness could credit friendship and links again, including a mastery prize. No duplicate claim observed from ordinary taps. Fixed the boundary, persistence and UI defects and rejected duplicate team members and repeated settlements. A failed save can retry. No change to rates, prices, caps or earned rewards. index.html and tests/behavioral/rift-review.cjs now pass all 13, with existing suites, Awakening and copy checks passing. Added coverage to pre-merge validation. PR 133 is in progress separately.

Next improve the battle layout, accessible first encounter guidance and squad feedback together. Check the combined version against latest main and run release gates.
