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

The first Forge and Tree runs on [PR #78](https://github.com/xariib/Lumenfall/pull/78)
found test harnesses that still referenced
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
changed.

## Measured time after the last purchase

On a funded save at Rift **9,007,199,254,740,980**, the party paid for all
eight final Mastery ranks through the normal purchase action. Every Wisp
then held rank 450,359,962,736,540. All 24 Forge, 24 Lab, 19 Tree and three
Astral tracks were at their caps. Ember, Void, Gale, Thorn and Titan were
active and the first boss was at full health.

The timer started after the eighth purchase. At zero milliseconds the party
was still on that boss. By the first simulated millisecond it had cleared
all 13 consecutive Rifts, including **9,007,199,254,740,992**, and entered
Farm. Live and offline runs agreed on Node 24 and V8 6.0. The
[timing record](../qa/endgame-combat-arithmetic-001/after-upgrade-timing.json)
includes the same [starting save](../qa/endgame-combat-arithmetic-001/final-purchase-save.json)
for both clocks. Loading it in the Forge harness and calling
`q.advance(0.001, {kind, clockStartMs: CLOCK})` reproduces the 13 defeats.

The same five-Wisp party made 421 defeats within its first minute. The
484,302-byte save recovered from either slot with every currency intact.
After the last Push win, a separate run benched Gale and Thorn using the
formation controls. Ember, Void and Titan made 241,920 Farm defeats in
12 hours. Live and offline wallet hashes matched in both experiments.
[Farm and save checks](../qa/endgame-combat-arithmetic-001/post-clear-farm.json)

Longer five-Wisp samples reached one simulated hour on both clocks before
the tests were stopped. The different-sized Lumen and Shard rewards produced
wallets of about 237,000 digits each. The full 12-hour five-Wisp total
remains unmeasured.

With a fresh account, the boss-focused policy reached Rift 140 after one
day and Rift 210 after 30 days, with 17 Ascensions and 176,369 defeats at
day 30. The two campaigns, the earned Mastery purchase and the developed
boss replays matched every stored gameplay field from 0.2.186. Time to earn
every upgrade from a fresh save remains unmeasured. All eight Wisps require
3,602,879,701,892,320 individual Mastery purchases. At an assumed rate of
one purchase per second, those actions alone would take about 114 million years.
[Campaign comparisons](../qa/endgame-combat-arithmetic-001/campaign-replays.json)

## Delivery

PR #78 merged at `2eb868d7`. All eight PR workflows and all nine validation
workflows on that exact commit passed. The full behavioral suite passed its
188 main scenarios and isolated offline catch-up. The 72-check wide-engine
suite also passed locally on the integrated commit.
[CI jobs and attempts](../qa/endgame-combat-arithmetic-001/integrated-validation.json)

[Android 0.2.187](https://github.com/xariib/Lumenfall/releases/tag/android-1000187)
shipped from the tested merge. The Android 12 emulator upgraded version
code 158 to 1000187 and retained the app identity, both save slots and
paid research. The in-app updater installation and retail launch passed.
The native test used WebView 91. The V8 6.0 checks above cover the older
JavaScript engine. Physical-phone and exact WebView 60 device acceptance
remain unverified. [Signed build](https://github.com/xariib/Lumenfall/actions/runs/46203346638)

Both public download links served the same signed APK. All eleven game
assets matched the integrated source and public manifest. Running the
published APK's game HTML from the funded save again cleared all 13 Rifts
in the first millisecond on both clocks and retained the clear on reload.
[Public APK, signing and replay verification](../qa/endgame-combat-arithmetic-001/android-public.json)
