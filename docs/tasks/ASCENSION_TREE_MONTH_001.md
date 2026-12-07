# Can a fresh player finish the Ascension Tree in 30 days?

The highest result in three fresh-save campaigns was **134 of 678 ranks**, with **4 of 19 upgrades maxed**. All three used the game code in signed Android candidate 0.2.213, including repeat Ascensions.

| Play over 30 days | Highest Rift reached | Record / repeat Ascensions | Prisms earned | Prisms spent | Ranks bought | Upgrades maxed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Three 2-minute visits daily](../qa/ascension-tree-month-001/light.json), up to one rewarded reset per day | 180 | 11 / 11 | 111 | 108 | 37 | 0 |
| [Six 10-minute visits daily](../qa/ascension-tree-month-001/active.json), take each positive reward when available | 120 | 30 / 1,408 | 1,589 | 1,570 | 134 | 4 |
| [Same six visits, protect the previous record payout](../qa/ascension-tree-month-001/prism.json), first reset after day one | 70 | 1 / 1,212 | 1,240 | 1,231 | 122 | 3 |

The frequent-reset save finished Echoing Rest, Unbroken Rhythm, Wall Wisdom and Early Invitations. It earned 169 Prisms on new records, 1,408 from repeats and 12 from weekly login rewards. It reached Swift Ascension rank 16 of 500 and ended with 19 Prisms. The 1-Prism preview at the end of each run was excluded from income until claimed.

The full Tree costs **at least 200,177 Prisms** when both Swift Charter discounts are bought before Swift rank 21. Swift Ascension alone costs 186,825 Prisms, or 93.3% of the total. Full completion in a month would require roughly 6,673 Prisms per day. The best observed save averaged 53. Its 134 early ranks account for 19.8% of the ranks and 0.78% of the minimum total cost.

## How the runs worked

Each campaign began at Rift 1 with base Ember, no Prism balance and no Tree ranks. The clock advanced through 720 hours using the live combat engine and the normal offline-return handler. Light play included 3 hours online and 717 offline. The other campaigns included 30 hours online and 690 offline. Every absence was under the 12-hour combat cap. The player claimed available daily rewards, tapped ten times at the start of each visit and made purchase and reset decisions once per active minute. Every reset was manual. Depth, resources and kills came through gameplay.

All earned Prisms were available for the Tree. The first two policies bought the cheapest affordable rank. The third preferred available Swift Charter, early Swift Ascension and Frontier Record ranks and held off on higher clears offering a smaller payout than its previous record. All three used earned Lumen and Shards on Wisps, Forge and eligible Lab projects. They selected up to five recruited Wisps by power and returned to Push during visits. The purchase policy and exact daily results are reproducible. Different builds, longer sessions, a developed save or a different reset schedule can produce different results. These runs measure the stated schedules and do not establish a global fastest completion time.

## Reproduction and verification

Run the following from the repository root with Node.js. The last argument defaults to 30 days.

```powershell
node scripts/qa/ascension-tree-month.cjs light light.json
node scripts/qa/ascension-tree-month.cjs active active.json
node scripts/qa/ascension-tree-month.cjs prism prism.json
```

[Simulation code](../../scripts/qa/ascension-tree-month.cjs) was run on Node 24.22.3 against main commit `4584896a172a1f5b52f24b0c0149975d8b847483`, game SHA-256 `efb761932b2ad05c892398362886b18ff85d90e39c4c8eb30f1249b91299ef18`. All 90 simulated daily balances reconciled with independently checked Ascension and login income. All 19 track costs and caps matched the [seven completed purchase ledgers](../qa/ascension-tree-rank-pacing-001/full-tree-simulation.json). Every campaign verified actual wallet debits, rank increments, Ascension counts and exact elapsed time. The task context and script syntax checks passed. Self-review and automated simulation only.

The requested measurement is complete. Results, code and checkpoint are on the analysis branch. Main integration of these analysis files is deferred while candidate 0.2.213 awaits its exact-commit phone scan and promotion. The product and the player's saves were untouched.
