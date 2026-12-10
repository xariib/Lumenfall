# Lumenfall damage schema

**Balance design, 9 December 2026.** A first-time player opens with Guardian Tap and Ember. Stone becomes the first durable source of boss damage. Gale and Thorn make farming productive, Void adds burst, and Aurora gives the team a second Support. A developed Titan wins the individual damage comparison. The encounter and the other four slots determine whether that team can push farther.

## What each Wisp contributes

These are proposed personal **passive DPS** values at the same level, Rarity, Mastery and permanent upgrades. Stone is 100 **at each level**. Ember's own DPS increases throughout the game as its share declines. The Rift and Wisp Ascendancy columns give base recruitment gates. Tide also needs 25 kills and Stone needs 100. Invitations can lower the Rift requirement.

| Wisp | Rift / Ascendancy | Lv. 65 | Lv. 100 | Lv. 1,000 | Lv. 10,000 | Reason to field it |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Ember | 1 / 0 | 65 | 59 | 21 | 4.2 | Starts the run. With Stone it reduces boss regeneration, with Void it boosts Wisp damage, and with Tide it strengthens taps. |
| Tide | 5 / 0 | 73 | 73 | 73 | 73 | First Support. Blessing increases the team's passive damage and Guardian Tap during its active window. |
| Stone | 10 / 1 | 100 | 100 | 100 | 100 | First heavy hitter. Bulwark Slam deals 4× Power before upgrades. Stone and Titan together grant 35% more passive and ability damage against bosses. |
| Gale | 15 / 17 | 82 | 82 | 82 | 82 | Deals damage and earns Shards per cast. Pair with Stone for more Shards or with Thorn for stronger regular-Rift damage. |
| Thorn | 35 / 23 | 82 | 82 | 82 | 82 | Deals damage and earns Lumen per cast. Pair with Aurora for more Lumen or with Gale to clear regular enemies. |
| Void | 55 / 29 | 105 | 105 | 105 | 105 | Burst specialist and closest challenger to Titan. A 5× Nova rewards charge investment and the Fractured Core matchup. |
| Aurora | 75 / 34 | 82 | 82 | 82 | 82 | Second Support. Her buff can overlap Tide's. Together they increase Lumen, Shards and Motes by 25% where the Bond applies. |
| Titan | 100 / 47 | 114 | 114 | 114 | 114 | Strongest individual at matched development and charge. Its 4.7× Slam translates to 535.8 hit units against Void's 525 when Stone has 100 Power. |

These indices compare **individuals**, so they do not have to sum to 100. Team share uses the five Wisps actually fielded. In the modeled Lv. 10,000 boss party of Ember, Stone, Titan, Void and Thorn, Ember supplies **1.04%** and Titan **28.19%** of personal passive-plus-cast damage. Ember also enables Starcaller's +18% Wisp damage and Vanguard's 20% reduction in boss regeneration. A new Lv. 1 Stone can still trail an established Ember.

## What one Empower buys

Use one level curve from Lv. 1 to 10,000. In relative units, Stone's base is `L × (L + 99) / 199`, so Stone has 100 at Lv. 100. Multiply by the role weight from the table divided by 100. Ember's continuous weight is `0.80 × (200 / (L + 199))^0.75` as a fraction of Stone. There is no level-70 switch in the model. The fractions, per-Wisp growth and ordering were checked at every purchasable level.

| Empower | Ember on integrated main | Ember in design | Other seven on integrated main | Other seven in design |
| --- | ---: | ---: | ---: | ---: |
| 69 → 70 | +25.00% | +1.77% | +25.00% | +2.05% |
| 70 → 71 | +25.00% | +1.75% | +25.00% | +2.03% |
| 95 → 96 | +2.72% | +1.32% | +4.00% | +1.57% |
| 300 → 301 | +0.67% | +0.43% | +0.87% | +0.58% |

On the screenshot's **2.58M** starting value, a +1.32% Empower displays about **2.61M**. That is a same-starting-DPS illustration. The two screenshots alone cannot identify every active modifier. The [full comparison](../qa/game-damage-schema-001/comparison.md) gives every level from 65 to 80 for all eight Wisps before the original smoothing, on Android 0.2.216, on integrated main, and in the proposed relative scale.

## What players can afford

Access to a powerful recruit should feel earned. Repeating its unlock premium on every future Empower keeps a developed late recruit behind lower-cost Wisps for much of the game. With one quintillion Lumen per already-recruited Wisp and no discounts, current prices buy Stone Lv. 274 and Titan Lv. 86. Titan has only **1.0% of Stone's passive DPS** at those levels. Comparing two level-100 cards hides that gap.

The proposed price curve keeps recruitment and the original Empower quotes through Lv. 25. Ember, Tide and Stone keep their full current Empower prices. For the other five, subsequent quotes start from what that Wisp cost at 25, grow more slowly, and eventually settle at a modest premium over Stone. Use 1.25× for Gale and Thorn, 1.5× for Void and Aurora, and 2× for Titan. Rarity, Modules and Ultimates retain their own progression gates.

For a quote from current level `L > 25`, let `S(L)` be Stone's quote and `W(25)` be that Wisp's quote at 25, both under the same Tree discounts. Round the larger of `W(25) × (S(L) / S(25))^0.2` and `premium × S(L)` once. The introductory price rises as the relative premium falls. The budget examples use undiscounted production quotes and independently fund each recruit.

| Equal budget per Wisp | Current Stone / Titan levels | Proposed Stone / Titan levels | Proposed Titan passive DPS relative to Stone |
| --- | ---: | ---: | ---: |
| 1 quadrillion Lumen | 217 / 30 | 217 / 32 | 7.0% |
| 1 quintillion Lumen | 274 / 86 | 274 / 261 | 104.8% |
| 1 septillion Lumen | 387 / 200 | 387 / 381 | 110.8% |

This makes a freshly unlocked Titan an investment. By the middle example it has overtaken Stone under the same spending budget. In a separate 1-billion-Lumen example, current Ember reaches 139% of Stone's passive damage. The model puts Ember at 81%, even with Ember's 30-level lead. Actual parties share a wallet and can concentrate upgrades on a favorite.

## How a formation wins a fight

| Situation | What matters | Concrete balance reference |
| --- | --- | --- |
| Opening | Guardian Tap adds 2% of general party passive power to an opening bonus. The bonus is 20 at level 1 and 10 at level 14. It falls continuously with the highest owned Wisp level, including the bench. Early Ember supplies the first idle damage. | A fresh 69-HP enemy takes four unupgraded taps. Taps stay useful while Wisps take over sustained damage as the team grows. |
| Regular Push | Sum the active Wisps' passive DPS and their actual hits at their charge cadence. Apply applicable Bonds and Support, then add Guardian damage. | Gale and Thorn grant +20% passive and ability damage on regular enemies. Tap Conduit makes first-slot order meaningful. |
| Regrowth boss | Compare team DPS against healing equal to 0.9% of max HP per second before reductions. | Ember with Stone lowers healing by 20%. At a wall that can be worth more than replacing Ember with a higher-DPS Wisp. |
| Fractured Core boss | Base ability hits gain 75%. Regeneration starts at 0.5% of max HP per second. | Void and Titan gain from faster casts. An equal-charge Titan still hits harder. Stone with Titan activates the boss-damage Bond. |
| Guardian's Mark boss | Taps deal 3× damage before specialist Forge bonuses. Regeneration starts at 0.6% of max HP per second. | Tide, Aurora and Kindling can move the clear time even when their own cast damage is low. Count manual taps only in active-play comparisons. |
| Farm | Measure spendable Lumen, Shards and eligible Motes per hour, including ability rewards, kill rewards and duration spent at that Rift. | Gale and Thorn retain separate resource-power curves. Tide and Aurora enable their reward Bond. The existing passive Farm limit is two enemy HP bars per second. |
| Long progression | Rarity, Mastery and shared Workshop investments multiply Power. Paid Mastery gives 10% per rank. Damaging Modules, Ultimates and charge alter cast damage or cadence according to their role. | A Mastery purchase and an ordinary Empower have different effects. Stronger purchased upgrades remain visible. Ascension restarts run levels, while earned permanent development and recruitment access shape the next run. |

For team-share comparisons, count each Wisp's own passive and cast damage before shared buffs. Credit Support and Bonds once when computing the team total. Measure the actual value of a roster swap by rerunning the encounter with the replacement, including any lost Bond, changed charge order, tap boost or prevented healing. Currency belongs in the Farm comparison.

Across all **35** five-Wisp rosters containing Titan, five first-slot choices and four encounter types, the proposed Titan supplied **23.65–32.73%** of direct Wisp damage at the specified capped-Forge build. This covers 700 cases at one investment profile. In a separate ability-focused model with Titan first alongside Ember, Tide, Gale and Aurora, Titan dealt 55.06% of the Wisps’ personal damage. That full formation produced **2.12×** solo Titan’s sustained damage against the same Fractured Core boss. Players can deliberately build around one attacker and still need the team. In the existing ten-minute Rift 50,150 test, solo Titan stalled and the same Titan with Stone, Void, Tide and Aurora reached 50,154 in live and offline play. [Formation measurements](../qa/game-damage-schema-001/comparison.md#five-wisp-personal-damage) · [Combat evidence](../tasks/WISP_TITAN_ROLE_001.md)

## Calibrating enemies and existing saves

The proposed points specify growth and roles. Changing the damage formula in isolation would break the campaign. For example, scaling it so that a new Ember still deals 1 base DPS makes a Common Lv. 100 Stone deal about **249** unbuffed DPS. Current main gives it **444,990**. Matching current Stone at 100 instead would make a fresh Ember hit for roughly **1,789** DPS. A single display multiplier cannot preserve both endpoints.

Calibrate enemy HP against a reference party a player can fund at each checkpoint. For an ordinary enemy with reference damage rate `D` and intended fight duration `T`, the starting HP estimate is `D × T`. For a boss regenerating a fraction `r` of max HP per second, use `D × T / (1 + r × T)`. Run the actual combat scheduler afterward because discrete casts, taps and healing change close outcomes.

Use the four-tap opening, the first team at Rift 10, the first rewarded Ascension at clear 15, and recruitment through Titan at Rift 100 / Ascendancy 47 as early checks. At the existing milestone fixtures, one hour of Farm should still stall, while the longer eight-hour Rift 1,500 and four-hour Rift 2,500 investments should still clear. Recheck the mixed-team versus solo wall at Rift 50,150. Compare Farm currency per hour as well as kills, especially once later Wisps can afford more levels. Initial HP targets and the subsequent income curve need a funded-campaign replay before a game update. [Opening measurements](../tasks/TAP_EARLY_BALANCE_001.md) · [Milestone replays](../tasks/WISP_EMBER_ROLE_001.md)

For an eventual save migration, retain purchased ranks, wallets, unlocks and records. Settle elapsed combat under the version that earned it, preserve the current enemy's remaining HP fraction when its maximum changes, and use revised quotes for future purchases. Verify reload, live/offline agreement, discounted prices and existing player saves against the same progression checkpoints. The model and comparison are delivered as design documentation. Enemy HP, reward pacing and save migration have yet to be calibrated in a playable candidate.
