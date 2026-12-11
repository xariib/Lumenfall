# Wisp light choices and Rift matchup colors

The player supplied a Stoneheart Golem screenshot and requested a colored icon and only the light name in Wisp Upgrades. The Rift should identify which light deals stronger or weaker damage against the current enemy, using the same colors.

## Baseline and acceptance

This feature starts at `f207234d` on `feature/wisp-light-display-001` in `C:/lf-light-display`. Android 0.2.231 renders a native option such as “◆ Amber · orange · 4,000 K”. Android paints the glyph white in the supplied screenshot. The Rift renders weakness and resistance as one plain text node. The [original combat design](RIFT_ENEMY_LIGHT_TYPES_001.md) assigns 1.4× to weakness, 0.8× to resistance and 1× to neutral lights from Rift 11. The baseline passed 7,702 light/combat assertions on Node 24.22.3 and 828 mobile checks across 12 profiles in Chrome 158.0.8127.36.

Use the two existing choices in a native radio group so both icons can be colored inside the WebView. Keep touch and keyboard selection, active-preset persistence, failed-save rollback, unlock rules and enemy ability timers. Check the colors and multipliers for regular and boss enemies and the layout on narrow screens. Run the gameplay acceptance on the existing private ChatGPT Site. Use the existing Android workflow for signed update acceptance and the [official feed](OFFICIAL_IN_GAME_FEED_001.md) for publication.

The open Swift Recovery PR also edits `index.html` in its Forge code. The Tree study and Google Play PRs share project status only with this work. This owner is working in an isolated checkout. No gameplay or save migration is needed.

## Candidate verification

`index.html` now renders each Wisp's two light names with the original shapes and a shared four-color palette. The Rift labels use the same palette and the multipliers used in combat. Returning to an early Rift also clears the attack button's matchup description.

On Node 24.22.3, `tests/behavioral/rift-enemy-light-types.cjs` passed 7,702 assertions. The updated browser checks in `tests/behavioral/rift-enemy-light-types-ui.cjs` run inside the mobile contribution suite. Chrome 158.0.8127.36 passed all 874 checks across 12 profiles, including labeled touch selection, arrow keys, focus after redraw, reload, rejected changes, each light color and both enemy relations. The new suite failed on the released HTML at the missing Rift 11 damage factors.

The production offline replay (`node tests/behavioral/offline-catchup.cjs --generate-swift-golden`) reproduced all four released eight-hour endpoints, including exact saved-state hashes and 378, 657, 616 and 626 kills. Only the source binding in `tests/behavioral/offline-swift-current-golden.json` changed. The candidate HTML SHA-256 is `0cdee6851601f8507c2fe90202bb1d3b671222778398a7cafccc3cef85c9d295`.

The [private gameplay Site](https://lumenfall-gameplay-test.xarib.chatgpt.site/light-colors/) has deployed the candidate. Next verify the hosted interactions and signed delivery on the integrated version.
