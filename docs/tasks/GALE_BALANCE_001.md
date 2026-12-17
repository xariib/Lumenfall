# Gale Shard income

**Complete in [Android 0.2.249](https://github.com/xariib/Lumenfall/releases/tag/android-1000249).** Open Wisps → Gale → Upgrades to compare the next Empower with the next Upgrade Shards rank. Each row previews one purchase from the current state.

## Implementation

The user approved Shard Harvest and the Upgrade Shards change below, including visible next-level gains. Implement active-only kill Shards, current and next Empower and Module effects and real cast payouts. Preserve prices, damage, existing paid bonuses, caps, saves, automation, offline parity and all other rewards. Check single and grouped kills, purchase boundaries, mobile layout, maximum levels, reload, private Sites gameplay, integration and [official release](OFFICIAL_IN_GAME_FEED_001.md).

Baseline main fde537d4, Android 0.2.247. Same owner and isolated checkout, now on feature/gale-shard-harvest-001. PR #95 edits Swift charge elsewhere in index.html. PRs #63 and #92 cover Play packaging and Tree measurements.

The candidate applies Harvest once in shardRewardFor after encounter modifiers, preserving fractional credits before offline scaling. The legacy damage settlement uses its original rules. Levels and paid Modules remain the only inputs, with no new save fields. The Upgrades table previews each purchase separately using the same cast calculation as combat. [Preview](../qa/gale-balance-001/upgrades-390.png) · [Module](../qa/gale-balance-001/module-320.png)

The [owner-private Site](https://lumenfall-gameplay-test.xarib.chatgpt.site/shard-harvest/) deployed source 0b863f3d. [Gameplay](../qa/gale-balance-001/gameplay.json) on the exact packaged files in Sites portable preview confirmed purchases and reload at 320, 390 and 430 pixels with isolated saves. No Android emulator was used for gameplay. At level 10 with Stone, 4% and 85 became 4.33% and 94 after Empower, then 4.83% and 99 after Upgrade Shards.

Baseline and candidate passed source validation. The Forge suite grew from 9,667 to 9,736 assertions. A new ordered-wallet check resolves the observed subtraction error on fractional Spillway payments and separately checks the recap. Node 24.24.0 and Chrome 157 passed 1,461 mobile assertions including the final level, capped ranks and both previews. Node 8.3.0 passed 2,530 V8 6.0 checks. The old optional verify-deeds-offline helper mismatched the unmodified baseline and candidate at the same first window. The production offline-catchup.cjs --generate-swift-golden replay reproduced all four independent eight-hour states. Only the source binding changed. HTML SHA-256 is 6e8e1c20c0eb2281379863a6e0bab7c03cf3a46cb7a9186ee8942dadc9ce97f6.

## Integration

[PR #120](https://github.com/xariib/Lumenfall/pull/120) merged at [fdf0f042](https://github.com/xariib/Lumenfall/commit/fdf0f0428b6665c57217dd463b2b8b9197db8568). The tested branch b0ed36a0 and integrated revision have identical Git tree 0d8a29e0. All nine applicable PR workflows passed. The [Linux scroll job](https://github.com/xariib/Lumenfall/actions/runs/50075487535/attempts/1) timed out in Browser.getVersion at zero assertions. The Windows job passed, the local replay passed 61 checks and rejected both mutations, and [the Linux retry](https://github.com/xariib/Lumenfall/actions/runs/50075487535/attempts/2) passed without changes. Two historical Prism workflows skipped by design. Self-review and automated checks found no remaining issues. No human review is claimed.

On integrated main, validation repeated 9,736 Forge assertions with 26 negative controls, 1,461 mobile assertions, 2,530 V8 6.0 checks, source and context checks. [Income measurements](../qa/gale-balance-001/income.json) compare the actual wallets against the projection for all 37 scenarios both live and offline. Kill counts and casts matched, and the maximum relative difference in Shard income was below 3 × 10⁻¹⁶. A separate queued charge purchase needed 4.1 normal kill payouts. With Gale 10 and rank 1 it triggered at kill four, both live and offline. Four seconds of batched farming and sixteen quarter-second steps yielded the same purchase count, final charge and wallet within 10⁻¹⁰.

## Signed update

All nine [integrated workflows](../qa/gale-balance-001/delivery.json) passed on fdf0f042, including all 11 jobs in [pre-merge validation](https://github.com/xariib/Lumenfall/actions/runs/50078297569). The [signed build](https://github.com/xariib/Lumenfall/actions/runs/50078287690) passed installation, upgrade and retail startup checks. The [official feed](https://github.com/xariib/Lumenfall/actions/runs/50080918851) published version 0.2.249. All ten anonymous downloads matched their digests. The 6,411,340-byte APK matched signed artifact 17129176564 byte for byte. All 48 game files matched the repository, including the HTML from Sites. The signer and package stayed unchanged.

Automated technical acceptance on Android images confirmed the in-game update from 0.2.247 retained the UID, both save slots, paid research and rarity. Gameplay used Sites. No physical phone or TalkBack session was used. The existing moderate mobile dependency advisory remains separate. No open delivery steps or new project rules.

## Original proposal

While Gale is active, give the party extra Shards based on each enemy’s Shard reward. Keep Piercing Volley and all current prices and damage. In a party matching the four visible Wisp cards, the first Upgrade Shards rank would recover its Shard cost in **9.72 hours** on Rift 88. On 0.2.247 the same purchase takes **393.53 hours** there.

The player wants Gale to be worth upgrading for Shard production. The screenshot shows Common Gale 10 (130 passive DPS, next Empower 7.89M Lumen), Rare Ember 115, Tide 105 and Stone 109, with 1.20B Shards. The balance alone cannot establish earnings. The actual Rift, save, studies and Module ranks are unknown.

## What the upgrades would buy

Use a bonus of `24 × level / (level + 50) + 0.5 × Module rank` percent. Each Empower increases the bonus, with smaller gains at high levels. The level component gives 4% at 10, 8% at 25, 12% at 50 and 16% at 100. Each of the 20 permanent Upgrade Shards ranks adds half a percentage point alongside its existing +5% of base ability Shards. Even at level 10,000 and rank 20, the bonus stays below 34%. A benched or unpowered Gale contributes zero.

Apply the share once to the team's actual kill Shards, including existing kill modifiers. Preserve fractions on small payouts, and apply the offline rate once. Exclude ability rewards, conversions, refunds and the bonus itself. Keep Quarry, Conduction, Ultimate, Overflow and Dual Channel on their existing cast paths. Show both effects in Upgrades, for example “85 Shards per cast · +4% Shards from kills” and preview the next purchase.

[Current resource power](../../index.html#L7933) rises with level. [Piercing Volley](../../index.html#L8294) limits its base reward at the current Rift before cast bonuses. At Rift 19, both levels 10 and 50 paid 12 per cast in this test. At Rifts 45, 65, 88 and 111, level 10 paid 85 each time while [normal kill rewards](../../index.html#L8512) climbed from 110 to 24,748. Doubling the cast payout would preserve both problems.

## Ten-minute comparisons

These are gross Shards per minute, rounded to the nearest whole Shard. The [comparison script](../qa/gale-balance-001/compare.cjs) runs current combat with fixed upgrades. It adds the proposed share to measured kill income afterward. Each level has its own measured kill rate. The cost column sums Empower quotes from level 10, with the modeled 1.5% discount.

| Rift 88, no Module | Lumen spent | Current | Proposed | New bonus per minute |
|---|---:|---:|---:|---:|
| Gale benched | 0 | 312,484 | 312,484 | 0 |
| Level 10 | 0 | 316,623 | 329,254 | 12,631 |
| Level 11 | 7.89M | 316,713 | 330,379 | 13,666 |
| Level 25 | 319.09M | 321,482 | 347,007 | 25,525 |
| Level 50 | 2.00B | 333,330 | 372,633 | 39,302 |

At level 10 on Rift 88, 67.2 kills per minute at 4,699 Shards each provided 315,772.8 Shards. Ten casts added 850, or 0.27% of the total. Gale also helped secure kills. The benched row measures an empty slot, without a substitute Wisp.

The first Module costs 944,473 Shards and 9,444,732 Lumen before discounts. Its extra four Shards per cast currently earn 40 per minute. Doubling both cast payouts would earn 80 extra per minute and repay the Shards in 196.77 hours. The proposed rank adds another 0.5% of kill income, bringing the gain to 1,618.864 per minute and total income to 330,873. Payback covers only the Shards at a steady live rate. It varies with the farm, from 33.74 hours at Rift 65 to 5.88 hours at 111 in this example.

| Other checks | Current per minute | Proposed per minute |
|---|---:|---:|
| Rift 19, level 10, rank 0 | 2,320 | 2,408 |
| Rift 19, level 50, rank 0 | 2,320 | 2,584 |
| Rift 176, level 179, rank 20 | 136,203,289 | 174,429,368 |
| Rift 310, same developed party, no kills | 3,438,700 | 3,438,700 |

The early example uses synthetic inputs with Auto-Tap, Shard Attunement 15, Stone's Quarry Bond, base charge and no manual input. It matches the four rounded DPS values and Empower prices on an Amber enemy. The developed example uses the [historical save](../../tests/behavioral/fixtures/team-progression-user-save.json) from the [Farm study](RIFT_FARM_INCOME_001.md). Spending and active studies were paused. No other Wisp generated Shards in these runs.

## When the fifth slot matters

A 28.76% bonus at level 179 and rank 20 offsets about 22% fewer kill Shards before counting casts. To test whether the bonus could outweigh a damage dealer, a separate hypothetical roster kept Ember, Tide, Stone and Aurora active, then alternated Gale and Void. The historical party supplied the base. Aurora and Void matched Gale's level, Epic rarity, Module rank and initial charge. This holds development equal, even though their prices and unlocks differ. All three are in the collection in both cases.

| Rift | Gale kills/min | Void kills/min | Gale today, Shards/min | Gale proposed, Shards/min | Void, Shards/min |
|---|---:|---:|---:|---:|---:|
| 136 | 257.1 | 275.3 | 69.34M | 88.00M | 69.49M |
| 176 | 159.2 | 168.9 | 198.38M | 254.19M | 205.88M |
| 265 | 8.7 | 11.6 | 81.84M | 104.22M | 103.74M |

The projected Gale party earns 23.5% more Shards than Void's at 176. At 265 the gap is only 0.47%, too small to call a reliable win over ten minutes. Gale could become essential in fast farms. Before shipping, test more formations and longer runs at equal spending, purchase timing, fractional rewards, formation changes and offline catch-up.

## Scope and evidence

This chat owns the balance study. Baseline is main `f3f60001`, Android 0.2.247, on branch `analysis/gale-balance-001` in `C:/lf-gale-balance-001`. The [damage design](../project/DAMAGE_SCHEMA.md) assigns Gale a farming role. The changes are this task, its comparison script and a [project status](../PROJECT_STATE.md) entry next to the Farm study, separate from the introduction touched by PRs #63, #92 and #95. Gameplay, saves and builds are unchanged.

Reproduce the original proposal with Node 24.24.0 from the repository root at fde537d4, before Harvest was added.

```sh
node docs/qa/gale-balance-001/compare.cjs index.html
node scripts/codex/check_context.cjs --task docs/tasks/GALE_BALANCE_001.md
```

The study integrated by fast-forward at [10dbb97d](https://github.com/xariib/Lumenfall/commit/10dbb97ddc4c486762354c1a401c7e58db28db24). On that integrated version, all 37 live simulations and their offline counterparts passed, including wallet reconciliation, equal kill counts and income scaled by the offline rate. Context checks passed for 29 entrypoints and 173 links. The three-file diff passed whitespace checks and self-review. The proposal is an arithmetic projection. The follow-up implementation and release are recorded above.
