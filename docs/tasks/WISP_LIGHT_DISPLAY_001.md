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

## Sites and compatibility

[PR #110](https://github.com/xariib/Lumenfall/pull/110) carries the implementation at `d12f2007`. The [private gameplay Site](https://lumenfall-gameplay-test.xarib.chatgpt.site/light-colors/) served the reviewed HTML in version `appgver_7dad02e5ed608191adf350261d1d89ff`. On 390 × 844 and 320 × 616 screens, Stoneheart Golem offered an orange diamond for Amber and a white circle for Pearl. Tapping Pearl selected it and a reload restored the choice. Against the Rift 14 Umbral Leech, level-2 Tide went from 1.5 DPS on resisted Frost to 2.6 DPS on effective Pearl. The Rift 20 boss showed effective Frost and resisted Amber. Both readouts fit above the portrait. [Hosted measurements](../qa/wisp-light-display-001/sites.json) · [Stoneheart choices](../qa/wisp-light-display-001/stone.png) · [Rift readout](../qa/wisp-light-display-001/rift.png)

The original Chromium 60 and 91 desktop engines kept the readout above the portrait on short screens. Across 24 combinations of engine, screen height, enemy and boss form, the smallest initial clearance inside the ring was 3.06 CSS pixels. [First and settled frames](../qa/wisp-light-display-001/compat.json)

## Integration

All eight PR workflows passed. In the first Linux run, four browser jobs timed out while requesting the Chrome version, before reaching their first game assertion. The scroll reflow controls, permanent progression, stationary purchases and Lab speed checks passed locally and in the GitHub retries. [PR validation](https://github.com/xariib/Lumenfall/actions/runs/48849040071)

PR #110 merged at [`fbd595da`](https://github.com/xariib/Lumenfall/commit/fbd595da3b5aaae667198b69b08602ff74c7ffbe), with a tree identical to the validated PR. The nine integrated workflows and [signed Android build](https://github.com/xariib/Lumenfall/actions/runs/48852710031) ran on that commit. Hosted gameplay used isolated browser saves.

The [signed candidate](https://github.com/xariib/Lumenfall/actions/runs/48852710031/artifacts/16559981616) is Android 0.2.233 (1000233), SHA-256 `e455c436c2a9d9b4648e31fadf06fc37c37a8debff9ee47f6fc910e5d0bb201a`. Retail-image startup passed, the installed update from 0.2.231 passed and both save slots survived the migration check. All 44 packaged game files matched the integrated source, including the HTML played on Sites. The installed Rift 61, 117 and 128 matchups fit above their portraits. The integrated Linux checks retried after Chrome timed out creating its first target or reporting its version.

## Delivered

All nine integrated workflows passed. The [publication workflow](https://github.com/xariib/Lumenfall/actions/runs/48856842668) promoted the verified APK. [Android 0.2.233](https://github.com/xariib/Lumenfall/releases/tag/android-1000233) is live in Settings → App updates. Anonymous downloads from the latest and versioned links returned the same APK and checksum. All ten release assets verified, including the established package and signing identity. [Public feed and release checks](../qa/wisp-light-display-001/delivery.json)

The feature is complete. Verification used owner self-review, private Sites gameplay, desktop compatibility runs and automated Android release images.
