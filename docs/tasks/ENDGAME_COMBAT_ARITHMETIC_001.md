# Endgame combat arithmetic

The player asked to fix bugs found by the [endgame simulation](ENDGAME_WALL_001.md).
On Android 0.2.186, the final purchased Mastery rank could crash ordinary
combat and the highest consecutive Rift could pay out repeatedly in Push.
The owner is the endgame simulation chat. Baseline main is `f5e06172`
and the isolated branch is `fix/endgame-combat-arithmetic-001`. PR #63
covers a separate distribution change.

## Acceptance

Replay the final purchases, manual and automatic damage, the last two
full-health encounters, Farm, Ascension and save recovery. The final clear
must settle once per run, survive reload and allow continued play. Preserve
the existing balances, eligibility gates, exact wallets, chronology and
the [approved progression requirements](../qa/endless-progression-001/REQUIREMENTS.md).
Exercise both ordinary and extreme combat. Verify the integrated change
with the required CI and signed Android upgrade.

## Checkpoint

On Node 24.22.3, `node scripts/qa/workshop-mastery-simulation.cjs numeric-limits`
reproduced the released RangeError and repeated Rift 9,007,199,254,740,992
in manual, automatic and full-health fights. The
[released replay](../qa/endgame-wall-001/numeric-limits.json) records the
pre-fix end state.

The game now combines extremely different combat magnitudes without
allocating a decimal string across the intervening exponents. Comparable
values still use the original arithmetic, including close subtraction.
Payments and credits keep their exact arithmetic. Both victory paths now
record the last clear and switch to the existing Farm mode. A per-run
marker prevents Push from reopening that encounter. Ascension receives the
last clear, and older unmarked saves can still attempt it.

The [fixed replay](../qa/endgame-combat-arithmetic-001/numeric-limits.json)
finished full one-second live and offline windows. Each produced two Push
and four Farm defeats. A manual hit and its purchased Spillway cleared
the final two full-health enemies. Both save slots retained the final clear,
the wallets and all eight Mastery purchases. The original release replay
still produces the archived results.

Local checks passed on Node 24.22.3, including 419 arithmetic checks,
36,502 multiplication checks, 632,726 economy checks, 2,668 progression
boundaries, the near-frontier Push stress test, and all 53 opening-tap
checks and controls. A Chromium touch replay at 390 px verified the
final hit, completed Push control, guidance and manual Ascension.
The same [0.2.186 save](../qa/endgame-combat-arithmetic-001/previous-release-save.json)
was loaded through each slot in the fixed game. Both retained the paid
upgrades and completed the final encounters. Ten-second live and offline
replays each produced 68 defeats. The original earned Mastery purchase,
both boss clears, and the fresh 24-hour campaign matched 0.2.186.

[PR #78](https://github.com/xariib/Lumenfall/pull/78) is in validation.
The first Forge and Tree runs found test harnesses that still referenced
the old damage expressions or lacked the shared cleared-Rift helper.
The isolated Prism probes now load the production helper. The Cadence,
Support and displayed-Rift controls still introduce and detect the same
gameplay errors. The Forge calibration passed 3,424 checks and ten negative
controls. Prism validation passed 341,654 assertions. The
[V8 6.0 replay](../qa/endgame-combat-arithmetic-001/legacy-engine.json)
cleared the last Rift on both clocks and by manual tap.

The source-binding check identified the released HTML hash in the offline
reference. Running `node scripts/qa/verify-deeds-offline.cjs --write`
advanced the fixed engine in 115,200 independent one-second calls. All
four eight-hour reward totals and full saved-state hashes matched the
released reference. Only the [source binding](../../tests/behavioral/offline-swift-current-golden.json)
changed. Signed Android acceptance is pending.
