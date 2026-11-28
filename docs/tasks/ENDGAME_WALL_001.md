# Endgame wall simulation

The player asked when a fresh account finishes every upgrade and reaches a
Rift it can never clear, and how much game time that takes. This analysis
uses the Android 0.2.186 game on main `c82cd161`. The isolated worktree is
`C:/lf-endgame-wall` on `analysis/endgame-wall-001`. PR #63 concerns a
separate distribution channel.

Use the production combat and purchase functions to measure an earned
fresh-account milestone, test the last designed upgrade gates, and time a
clearly specified late-game scenario. Check finite catalogue limits and
numerical limits separately. A farm or time budget alone cannot establish
an impossible Rift. Record the starting accounts, policy and limitations.
The current task is analysis of the released game.

Prior measurements cover [Workshop completion](WORKSHOP_MASTERY_SIMULATION_001.md),
[Mastery and boss pacing](PROGRESSION_BALANCE_001.md) and
[late Mastery requirements](FORGE_PROGRESS_AND_ANDROID_BACK_001.md).

## What the game can finish

The game has 24 Forge tracks, 24 Lab tracks, 19 purchasable Ascension Tree
tracks and three Astral upgrades. Each of the eight Wisps can reach Empower
level 10,000, Mythic rarity, ability level 20 and its Ultimate. Mastery is
the remaining purchase. Beyond rank 2,000 another rank opens every 20 record
Rifts and adds 10% to that Wisp's own power. In the ordinary late exponential
band, comparable enemy HP grows by about 8.46% over 20 Rifts. Milestone bosses
have their own HP multiplier. Spending, regeneration and Ascension resets
still affect when a player clears a particular boss. A separate combat run
from Rift 50,180 earned the Sigils and a 4,578-Prism manual Ascension payout,
then paid 449 Prisms and 1,959,547,893 Sigils for Ember rank 2,001.
[Earned purchase and power comparison](../qa/endgame-wall-001/earned-rank.json)

| Starting account | Simulated time | Result |
| --- | --- | --- |
| Fresh save, continuous boss-focused play | 24 hours | Reached Rift 140, made 12 manual Ascensions and maxed Swift Recovery. [Day 1](../qa/endgame-wall-001/fresh-day-1.json) |
| Established Rift 10,001 farm, Ember Mastery 388 and Wisp Ascendancy 176 | 1,020 days, about 2.79 years | Finished the full Forge on day 1 and the full Lab on day 1,020. This forecast samples real combat income, budgets 12 productive farming hours per day and pays for 8× boosts when affordable. [Shared-wallet forecast](../qa/endgame-wall-001/workshop-forecast.json) |
| All Labs at zero, Rift 5,020 and 100 Ascensions granted, with full funding | 1,125 days at 8× or 8,993 days at 1× | Completed all 24 Labs using the production queue. The boosted run spent 331,073,325 Motes. [Lab schedules](../qa/endgame-wall-001/lab-schedules.json) |

Even with the best duration discounts applied to each rank and five slots
working at 8× from the beginning, the total Lab work takes at least 807.48
days, rounded to two decimals. Slot unlocks, shared funding and occupied
slots affect actual schedules. [Per-track work and caps](../qa/endgame-wall-001/catalog.json)

## A boss that stops a developed party

Both combat experiments grant every finite upgrade listed above. Ember,
Void, Gale, Thorn and Titan stay active and use automatic combat. Each
starts with a 4,578-Prism reserve and earns all its Sigils in the run.
The simulation samples the current Rift every 30 seconds, waits a full hour
without an advance and then buys ten Ember Mastery ranks on that same save.
Times below are measured from the start of each push. The zero-Mastery
account retains a granted Rift 5,020 record for the capped Forge.

| Starting Rift | Mastery on all eight | Boss reached by | Sustained damage as a share of regeneration | Clear after purchase | Rift one hour after purchase |
| ---: | ---: | --- | ---: | --- | ---: |
| 1 | 0 | Rift 4,210 by 3 h 13 min | 95.0% | Within 6 min | 4,270 |
| 50,180 | 2,000 | Rift 51,130 by 2 h 52 min | 97.4% | Within 5 min 30 s | 51,199 |

The combat estimator classified the frozen builds as uncertain. Both spent
the full observation hour on the same boss and both subsequently cleared it.
The experiment measures a stall for that formation and purchase policy.
[Bosses, exact purchases and timing](../qa/endgame-wall-001/bosses.json)

## The numeric ceiling

A boundary save bought Mastery rank **450,359,962,736,540** for all eight
Wisps through the normal purchase action and retained every purchase on
reload. That rank requires Rift **9,007,199,254,740,980**. The next quote
requires Rift 9,007,199,254,741,000 and fails the game's safe-integer check.
The Rift counter itself stops at **9,007,199,254,740,992** (2⁵³). The game
awarded a defeat on that Rift and spawned the same Rift again. Production
simulation defeat settlement on the maxed save and manual taps on a separate
one-HP enemy fixture agreed. [Boundary results](../qa/endgame-wall-001/numeric-limits.json)

This is an implementation ceiling. Its reachability and elapsed time from
a fresh account are unverified. All eight Wisps together would require
3,602,879,701,892,320 individual Mastery purchases. At an assumed rate of
one purchase per second in total, the purchase actions alone would span
about 114 million years. Combat, currency and rebuild time are outside that
illustration.

## Verification

The public 0.2.186 APK and the tested file have identical game HTML, SHA-256
`1be798f5d590b1f89954adbd674c1a3029bd5d98e300f76bca90c697a6c1cd2d`.
[APK comparison](../qa/endgame-wall-001/release-source.json)

Node 24.22.3 ran the [fresh campaign](../../scripts/qa/forge-rift-300-campaign.cjs)
and [endgame scenarios](../../scripts/qa/workshop-mastery-simulation.cjs).
The campaign uses the current recruitment-filled formation on builds that
have retired the Field Best Now action. Its historical policy still selects
that action on builds that provide it. The fresh account taps once per second
until Auto-Tap unlocks, buys at ten-second Push and sixty-second Farm visits,
and uses earned upgrades, manual Ascensions and study boosts.

The production-calibrated Mastery/Wisp boundary check passed 2,668 assertions
with the CI option `--focus-f`. The Lab slot check passed 55 and the finite
Forge check passed 385. An initial invocation without `--focus-f` selected
historical balance expectations. A one-hour Android 0.2.153 campaign retained
the original action history and balances. The archived Mastery replay also
matched on that release. The task context check passed.

The following commands reproduce the core measurements from the repository
root. The other Workshop scenarios used here are `catalog`, `mastery`,
`funded-lab` and `mid-depth`.

```powershell
node scripts/qa/forge-rift-300-campaign.cjs index.html 720 fresh-30d.json boss
node scripts/qa/workshop-mastery-simulation.cjs wall bosses.json
node scripts/qa/workshop-mastery-simulation.cjs numeric-limits numeric-limits.json
```

Status is in progress. The fresh 30-day run, final evidence check and GitHub
integration remain.
