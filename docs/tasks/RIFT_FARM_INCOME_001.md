# Rift farming income below a boss wall

On the saved four-Wisp party that stalled at Rift 310, **Rift 174 was the best Lumen farm**. It earned 7.75 billion Lumen and 126.86 million Shards per minute with Auto-Tap and no manual input. That was **2.50× the Lumen and 3.90× the Shards** of Rift 295, the best farm within fifteen Rifts of the wall. Rift 168 led for Shards. Rifts 292 and 293 tied for Motes in the one-hour trials.

The player's question was whether going back to a one-shot Rift earns more than farming one to fifteen levels below a slower boss wall. The answer depends on what delivers the one-shot and which currency the player wants. An ordinary unbuffed Guardian tap could kill a full-health enemy at 136. That Rift earned 25% less Lumen and 67% more Shards than Rift 295. Stone's single ability hit could kill through 179. Farming there beat 295 for both currencies. The player's old farming spot, 176, still earned 98% of the best observed Lumen rate and 96% of the best Shard rate.

## What earned the most

Each row covers one simulated hour on [Android 0.2.218 release code](https://github.com/xariib/Lumenfall/releases/tag/android-1000218). Earnings are gross and include kill payments, Luminous bonuses and Gale's cast income. Kills per minute include passive damage, Auto-Tap and Wisp abilities.

| Rift | Reason to compare | Kills/min | Lumen/min, billions | Shards/min, millions | Motes/hour |
| ---: | --- | ---: | ---: | ---: | ---: |
| 136 | Deepest ordinary unbuffed Guardian one-tap | 252.28 | 2.321 | 54.44 | 5,400 |
| 167 | Deepest Rift at the unbuffed passive Farm cap | 165.45 | 7.347 | 125.97 | 6,600 |
| 168 | Highest Shards/min | 163.22 | 7.520 | 128.01 | 6,600 |
| 174 | Highest Lumen/min | 134.77 | 7.747 | 126.86 | 6,840 |
| 176 | Farm selected in the player's saved game | 122.48 | 7.580 | 122.67 | 6,960 |
| 179 | Deepest full-health kill from one Stone ability | 105.27 | 7.277 | 115.74 | 6,960 |
| 292 | Joint highest Motes/hour | 2.97 | 3.237 | 34.10 | 9,776 |
| 293 | Joint highest Motes/hour | 2.88 | 3.200 | 33.65 | 9,776 |

### Every farm within fifteen Rifts of the wall

Farm can repeat cleared non-boss Rifts. Rift 300 is a boss, leaving fourteen selectable depths in this window. [Rift navigation](RIFT_NAVIGATION_001.md)

| Rift | Below wall | Kills/min | Lumen/min, billions | Shards/min, millions | Motes/hour |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 295 | 15 | 2.70 | 3.100 | 32.53 | 9,120 |
| 296 | 14 | 2.62 | 3.055 | 32.02 | 8,930 |
| 297 | 13 | 2.53 | 3.008 | 31.49 | 8,740 |
| 298 | 12 | 2.45 | 2.959 | 30.94 | 8,448 |
| 299 | 11 | 2.37 | 2.907 | 30.38 | 8,064 |
| 301 | 9 | 2.23 | 2.837 | 29.57 | 7,760 |
| 302 | 8 | 2.15 | 2.778 | 28.94 | 7,566 |
| 303 | 7 | 2.08 | 2.738 | 28.49 | 7,178 |
| 304 | 6 | 2.03 | 2.718 | 28.23 | 7,056 |
| 305 | 5 | 1.97 | 2.673 | 27.75 | 8,036 |
| 306 | 4 | 1.90 | 2.627 | 27.25 | 7,840 |
| 307 | 3 | 1.83 | 2.578 | 26.73 | 7,448 |
| 308 | 2 | 1.78 | 2.550 | 26.41 | 7,326 |
| 309 | 1 | 1.72 | 2.497 | 25.86 | 7,128 |

### Actively tapping

A separate ten-minute replay added three evenly spaced manual taps per second on top of Auto-Tap and Wisp abilities. Rift 174 then earned **9.28 billion Lumen and 151.44 million Shards per minute**. Rift 295 still led the near-wall group with **3.79 billion and 39.05 million**. The literal one-tap Rift 136 earned **3.50 billion and 80.27 million**. This replay covers the fourteen near-wall Rifts and seven comparison depths.

## Applying this to a different save

For ordinary kill income, multiply the reward per kill by kills per minute. Equivalently, if the higher Rift pays 15% more per kill, it can take up to 15% longer per kill to break even. Use the actual gap between the two farming Rifts. The reward curve changes slope with depth.

| Ten-Rift move within the same depth band | Extra Lumen per ordinary kill | Extra Shards per ordinary kill |
| --- | ---: | ---: |
| Rifts 250–375 | 18.4% | 15.0% |
| Rifts 1,000–1,000,000,000 | 3.2% | 2.6% |

Across fifteen actual Rifts in those same bands the increases are 28.8% and 23.3% near Rift 300, or 4.8% and 4.0% above Rift 1,000. These percentages apply to ordinary kills at fixed upgrades.

Around Rift 300, moving ten Rifts deeper and going from 1.0 to 1.1 seconds per kill improves both ordinary incomes. Going from 1.0 to 1.3 seconds reduces both. In Farm, passive Wisp damage is capped at two full enemy health bars per second. Auto-Tap, casts and applicable overkill can add more kills. Once passive damage reaches its cap, going shallower gives it no additional kill speed. To compare total income with a different formation, use equal timed periods, the same tapping pace and paused purchase queues. [Farm pacing](PROGRESSION_PACING_001.md) · [Damage and reward update](GAME_DAMAGE_SCHEMA_001.md)

Motes use a different clock. Only the first eligible Luminous kill after the shared 60-second cooldown pays. Its payout grows with depth and purchased bonuses. Farm 292 and 293 each produced 9,776 Motes in the tested hour, ahead of the much faster Rift 174 at 6,840. A different Luminous phase or test duration can shift close Mote rankings. [Mote payment code](../../index.html#L4548-L4567)

## Method and verification

The [historical save](../../tests/behavioral/fixtures/team-progression-user-save.json) was farming 176 with a Push record of 280 on 16 November 2026. Its party was Ember 290, Gale 179, Tide 214 and Stone 245. The release loaded the save at its recorded time and applied the normal damage migration with reached-Rift protection. With spend queues paused and research in progress removed from the test copy, the party cleared 280 and reached 310 in the first 30 simulated minutes. It made zero kills for the next 30 minutes at 310. The game's boss assessment also classified 310 as a wall.

For every Farm trial, the [comparison script](../qa/rift-farm-income-001/compare.cjs) restored the same state at the wall and used the game's Farm selection and elapsed-time functions. Each test began with a full-health enemy, the same charges, support timers, Auto-Tap phase and Mote cooldown. The one-hour sweep covers all 279 selectable Rifts below 310. Wallet gains matched the combat summaries. The offline replays cover all fourteen near-wall Rifts, the one-shot benchmarks, the original Farm and the currency leaders. This save earns 100% offline income.

Run from the repository root with Node 24.22.3.

```sh
node docs/qa/rift-farm-income-001/compare.cjs index.html
node docs/qa/rift-farm-income-001/compare.cjs index.html --manual 136 167 168 174 176 179 292
node tests/behavioral/whole-game-damage-schema.cjs index.html
node scripts/codex/check_context.cjs --task docs/tasks/RIFT_FARM_INCOME_001.md
```

The [private gameplay Site](https://lumenfall-gameplay-test.xarib.chatgpt.site/damage-schema/) reported successful deployment of version 15, source `81d3b11805fd1cd36c694bc2be326f6123a30a10`. Replaying the deployed package's `dist/damage-schema/index.html` produced the same hourly rows and manual-tap results as the release. All 24 inspected farming, reward and combat functions matched. The fresh browser visit reached the Site sign-in screen. The rates above come from production-engine simulations. The current phone save and its exact optimum are unknown.

This analysis started from main `40138ae7`, on branch `analysis/rift-farm-income-001` in `C:/lf-rift-farm-income`. Its three files are this task, its numerical reproducer and [project status](../PROJECT_STATE.md). At baseline, four PRs (#63, #92, #95 and #103) edited the introduction of project status. This task placed its status entry below their common edit. The hourly rows hash to `76b8f504dc6fbe9025fa1b193108f7564b26c7f91c802810ee6169519f25693e` with SHA-256 over `JSON.stringify(report.rows)`.

## Integration

The [Workshop update](https://github.com/xariib/Lumenfall/pull/103) landed during the study. Integration commit [39040370](https://github.com/xariib/Lumenfall/commit/39040370b5a6fe67e8b39c080d946ab9c1df40f0) combines its main revision `33cfe159` with analysis checkpoint `ee236199`. On that combined tree, the saved-fight regression passed and all 21 manual-tap comparisons matched the release and Site package. A separate check compared the 22 table rows and ratios with the output and recalculated the ten- and fifteen-Rift thresholds from the production reward functions. The three-file change was self-reviewed.

The comparison is complete. All 279 one-hour live trials and the 23 offline checks produced identical reports on the released game, the Site package and the integrated game. The task context and diff checks passed. A future estimate for this player's present-day party would use an updated save and the same comparison.
