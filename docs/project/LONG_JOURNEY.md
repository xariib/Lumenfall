# Progression over repeated visits

[Quality pass 002](../tasks/QUALITY_PASS_002.md) · [Measured results](../qa/quality-pass-002/economy.json) · [Node test](../../tests/behavioral/long-journey.cjs)

Run `node tests/behavioral/long-journey.cjs` from the checkout with Node 24. It uses disposable states and the game’s production functions in the Forge harness. Use `--verify` to compare with the saved measurements or `--write` to refresh them. The three experiments below use independent saves. They measure specific choices and limits. Human motivation, phone performance and an uninterrupted journey from a fresh install to every cap remain unmeasured.

## What helps when Push stalls?

Starting with one level of Ember, a 24-hour absence earned 12 hours of combat, 446 kills, 4,032 Lumen, 621.6 Shards and 26 Motes. Farm held Rift 9 with Push saved at 10. Spending affordable single levels on Ember until level 32, switching to Push and waiting 120 live seconds cleared Rift 21. Manual Ascension paid the nine Prisms shown in the preview.

A separate controlled wall at Rift 490 used a mature record, Stone level 1,000 alone in the party, capped Forge and resource Labs at 100. Raising Wisp damage, critical chance and critical damage Labs from zero to 100 moved the assessment from a wall to sustained damage. Over 120 seconds this changed zero kills into four, reaching Rift 494. Live and offline results matched. The test grants completed Labs to isolate their effects.

## Which choices shorten the next evolution?

Each final form costs 59 Sparks across four purchases. All eight cost 472. These scenarios start with eight recruited Wisps at level two, no forms or gear, and a record of 100. They measure the cost after recruitment. A week starts on Monday UTC. The test takes the default squad, uses each ready cast in roster order every half second, buys forms one Wisp at a time and claims eligible goal rewards. It uses actual combat, saved rewards and purchases. The calendar advances between visits without generating unrelated Rift income.

| Visits and actions | First final form, day | All eight, day | Visits to finish |
|---|---:|---:|---:|
| Daily Boss only | 20 | 158 | 158 |
| Daily Boss and crew, Mondays and Thursdays | 22 | 165 | 48 |
| Daily Boss and crew every day | 7 | 48 | 48 |
| Add World Boss and one Weekly stage in two later visits each day | 6 | 39 | 117 |
| Same three visits, with days 15–104 away | 6 | 129 | 117 |

The largest improvement came from sending Ember to Ancient Sanctuary, collecting six Sparks after at least 24 hours and manually claiming the daily goal alongside the boss victory. A completed expedition waits for collection. The 90-day break preserved its original payout and the two final forms already bought. No automatic repeat trips were assumed. The World Boss survived all 39 attempts but the squad reached the daily 250-point threshold each time. The model omits group rewards, optional weekly Star Eater claims, other campaigns and additional stages. One repeated settlement and a reload check guard against duplicate payment and lost forms.

## How long can the Forge last?

The [Forge calibration](../tasks/FORGE_YEARS_001.md) starts with record 10,000, Farm 1,001, Ember, Gale and Thorn at 10,000, Echo 6 and legacy economy levels 250. Wisp Ascension and both resource Labs start at 500. For each block, the model scales one production minute of offline Lumen and Shard income to 24 productive hours. It then buys affordable Max plans in rotating order at current prices. The next sample includes those purchases.

| Visit schedule | Capped paths at day 14 | Day 365 | Day 730 | Day 1,095 | Estimated day of last cap |
|---|---:|---:|---:|---:|---:|
| Twice a week | 20 | 21 | 21 | 21 | 5,149 |
| Once daily | 21 | 21 | 22 | 22 | 1,472 |
| Every eight hours | 21 | 22 | 23 | 24 | 736 |
| Every eight hours with the 90-day break | 21 | 21 | 23 | 24 | 826 |

With sustained income, most short paths finish early. The last three account for most of the time to finish. All 24 finish within the two-to-three-year target under the mature, fully productive assumptions. The calendar credits up to 12 combat hours per gap and buys after each full 24 hours credited. Two equally spaced visits already cover all 24 hours. Crew activity does not change Forge income in this model.

These are sensitivity estimates. A single minute can overrepresent individual kill rewards. The projection holds Farm depth and Labs fixed and excludes research costs, active combat outside visits, further recruitment, Ascensions and changes in strategy. Lower visit frequencies show the cost of the existing combat cap. They cannot establish calendar completion dates for actual players. No changes to prices, caps or earned rewards follow from this sample.
