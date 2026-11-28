# Ascension Tree rank pacing

The player found Veteran Recruits and Roster Recall especially valuable and
cheap. They asked for more ranks with smaller gains on other low-cap upgrades.
Their examples were a timer moving from 5 to 4 instead of 5 to 3, and a bonus
moving from 10% to 12% instead of 10% to 15%.

Baseline is main `13558740467b0692e8a56066c2626bb31ad93828`, Android 0.2.159.
This chat owns the change on `feature/ascension-tree-rank-pacing-001`.
The older [Tree design](../qa/tree-expansion-001/DESIGN.md) supplies the effects
and prices. PR #46 (repeat Auto-Ascension pacing) is closed and unmerged.
The open Google Play PR has a separate distribution scope.

## Candidate and acceptance

- Veteran Recruits costs 20, 55, 130, 300, and 650 Prisms. Roster Recall costs
  60, 185, 550, and 1,600. Recruitment effects and unlocks retain their existing
  contracts, including the five-member Formation limit.
- Split ranks in Lumen Inheritance, Charge Memory, Patient Growth, Wall Wisdom,
  and Recruitment Reserve into two purchases. Reach the same final bonus and
  pay the same total for each original pair. Use smaller steps where every
  purchase can produce a distinct effect. Binary and whole-unit rewards retain
  their mechanics. Echo and Bonds keep their refund-backed price contracts.
- Keep earned effects on existing saves, including carry, exact Empower
  rounding, charge replay and offline retreat. Check genuine purchases, exact
  debits, insufficient Prisms, old saves, persisted new purchases and the UI.
- Verify the relevant CI and Android acceptance before recording delivery.

| Track | Old → new ranks | New gain per rank |
| --- | ---: | --- |
| Lumen Inheritance | 5 → 10 | Carry 2.5% Lumen, limited to 25,000 per rank |
| Charge Memory | 5 → 10 | Retain 10% charge |
| Patient Growth | 5 → 10 | Reduce Empower price growth by 0.5 percentage points |
| Wall Wisdom | 4 → 8 | Reduce offline boss grace by 30 seconds |
| Recruitment Reserve | 5 → 10 | Reserve 10% of the next recruit’s Lumen price |

Split ranks are stored in the existing node value in half-unit increments.
One old whole unit displays as two ranks and has the original effect. Loading
an old save is idempotent and keeps the wallet intact. Primary, recovery
and backup saves in this build preserve half units. Older builds interpret the
node value as a whole unit and can discard a new half unit if they rewrite it.

Production changes are in [index.html](../../index.html). The existing Tree
core, economy, offline, mobile and legacy-engine suites cover the new prices,
effects and save endpoints. Baseline Node 24.22.1 core and economy passed 5,755
and 14,074 checks on `13558740`. Candidate source SHA-256
`dace738a5bb7f58ceacae74d5bf63b50da959758f842418b33db88c96928938d` passed source
validation, 7,337 core checks, 14,146 economy checks, 200 credit-ledger checks
and 3,392 checks on actual Node 8.3/V8 6.0. The candidate passed 1,185 offline
checks and 24,380 mobile checks at twelve browser profiles. The exact-main
mobile baseline passed 24,248 checks. The regular and reduced-motion Tree
purchase scenarios also passed with browser motion explicitly set via CDP.

Replayed four eight-hour windows through 115,200 one-second advances. All
four gameplay state hashes, kill counts, Ascension counts and Prism totals
equal the baseline in the [offline reference](../../tests/behavioral/offline-swift-current-golden.json).
Only the source binding changed. The old generator's inline reward expectations
predate the current reference, so the observed phases were compared directly
against the frozen main reference before changing its source hash.

[PR #72](https://github.com/xariib/Lumenfall/pull/72) contains the candidate.
The [signed Android candidate build](https://github.com/xariib/Lumenfall/actions/runs/45154272218)
passed with matching product source, version 0.2.161, established package and
signing identity, both saves and paid Study progress retained, in-app updater
and retail launch. Candidate acceptance used emulator Android 12 and WebView 91.
[Tree CI](https://github.com/xariib/Lumenfall/actions/runs/45154824052) passed.
[Pre-merge](https://github.com/xariib/Lumenfall/actions/runs/45154823859) passed
isolated offline catch-up and found a stale mutation anchor in both existing
recruitment-refund runners. Updating the anchor preserves the intended defect.
Both local browser controls caught it at `legacy raw count visible`.
All 17 development defect controls and 31 normal recruitment/refund browser
groups passed. The independent exact Prism funding oracle passed as well.

After [menu PR #71](https://github.com/xariib/Lumenfall/pull/71) landed on main
at `365bb808`, the branch merged that baseline. The only conflict was the
offline reference's source hash. Combined source `84100670` matched the
rehearsal byte for byte, passed Tree core, economy, exact credit, Node 8.3 and
source validation, and reproduced all four offline reference states exactly.

On PR head `1ce90dcd`, the [Tree workflow](https://github.com/xariib/Lumenfall/actions/runs/45162893587)
and seven other applicable PR jobs/workflows passed, including isolated offline
catch-up. The [long pre-merge job](https://github.com/xariib/Lumenfall/actions/runs/45162893347/job/137652708519)
passed the refund-control stage and continued. The exact combined source passed
the twelve-profile mobile check (24,380 assertions) and offline Tree suite
(1,185 assertions).

Android release acceptance is blocked by the menu baseline. The
[baseline release](https://github.com/xariib/Lumenfall/actions/runs/45162719090)
failed twice at installed Wisps scroll restoration. The
[combined candidate](https://github.com/xariib/Lumenfall/actions/runs/45165047079)
reproduced that failure. Its saved scroll offset was 1,167 when the returning
screen's maximum became 1,182. The menu owner is tracing this independently
on `fix/menu-cleanup-native-scroll`. The last published release remains
Android 0.2.159. The Tree PR and owner chat remain open.

Next: after the menu fix lands, recheck source overlap and replay bindings,
verify exact PR and integrated CI, and complete the signed Android release.
Physical-phone and exact WebView60 remain open.

## Full Tree and Ascension count follow-up

The player asked for smaller ranks on the full Tree and a simulation of the
number of Ascensions needed to max it. For whole-unit or switch-like effects,
they chose “Give each intermediate rank a smaller related benefit”.

Apply the rank split to all nineteen purchasable tracks, retaining each old
paid effect. An unpaired rank supplies the extra whole-unit Veteran Recruits,
Roster Recall, Familiar Paths, Early Invitations, Bench Mentorship, and Steady
Instruction benefit during odd-numbered Ascensions or their runs. Previously
earned recruitment entitlements persist. Frontier Record adds its unpaired
Prism on every second 25-Rift milestone, and Ascension Dust rounds down to
whole Motes once per payout. Lasting Blessings and Unbroken Rhythm carry half
the remaining duration or timer progress at the intermediate rank. Swift
Charter gives half its future discount at the first rank. Echoing Rest, Cheaper
Recruitment and Swift Ascension use 2.5, 1.5 and 2 percentage points per rank.
Legacy overcap receipts and retired tracks retain their original paid terms.

The [simulation](../../scripts/qa/ascension-tree-completion.cjs) and its
[per-track receipts](../qa/ascension-tree-rank-pacing-001/full-tree-simulation.json)
start at zero
Prisms and Tree ranks, uses the production manual Ascension and purchase
handlers, prioritizes Swift Charter, Frontier Record, and Swift Ascension, and
spends every Prism in the Tree. Preset clear milestones start at Rift 15. The
model measures Prism progression once a player clears each selected Rift. It
does not model combat success, elapsed time, or competing Prism purchases.

| Rift increase per Ascension | Ascensions to max | Final clear |
| ---: | ---: | ---: |
| 1 | 947 | 961 |
| 5 | 563 | 2,825 |
| 10 | 433 | 4,335 |
| 25 | 320 | 7,990 |
| 50 | 254 | 12,665 |

Each route spent 200,177 Prisms on 678 purchases, including 186,825 Prisms on
500 Swift Ascension ranks. At +10 Rifts per Ascension,
buying restart upgrades before later Swift ranks took 466 Ascensions. Seeding
20 completed Prism Clarity levels took 255 Ascensions with Swift first.
The five-track candidate took 450 Ascensions on the matching +10 Rift route.

Full-Tree source `0d4f9e667bffdfb53d50ad1713a43a66ff44e852790d9d88d3f0b8c41152a0df`
passed 10,485 Tree core checks, 15,664 economy checks, 4,674 Prism state checks,
1,305 offline Tree checks, 622 Echo refund checks, 25,004 focused mobile
checks, 6,228 collection-price checks with four causal controls, 31 browser
recruitment/refund groups, and 4,947 checks in the Node 8.3 Tree suite. The
Node 8.3 Prism replay passed 1,664 cases after adding intermediate Swift ranks.
All four independent offline replay states matched main and the previous
candidate. The source binding alone changed.

The first [focused workflow](https://github.com/xariib/Lumenfall/actions/runs/45175280950)
found an older browser assertion that expected the raw Swift level in the
Ascend explanation. The test now checks the displayed rank and verifies the
new half-rank payouts against an independent integer oracle. The standalone
endless-progression core test's Gale research-boundary assertion reproduced
on the previous candidate and the full Tree source. The corrected Prism
browser contract passed 5,935 checks in a local diagnostic with a longer
Windows browser deadline. The repository CI deadline is unchanged.

The native menu-scroll fix landed on main at `6ce6b26c` and is included in the
updated PR. The combined source `c2461d0892c6ce09cf996c8e26647fd6d74f2742aa354178a963cba683630315`
passed source validation, reproduced all four offline endpoint hashes, and
produced identical results for all seven simulation scenarios. The exact
[Tree CI](https://github.com/xariib/Lumenfall/actions/runs/45177810077) passed.
The [broader CI](https://github.com/xariib/Lumenfall/actions/runs/45177810179)
passed isolated offline catch-up and is retrying its Lab modal-focus failure.
All 17 refund defect controls passed locally on the exact source.

The [signed combined candidate](https://github.com/xariib/Lumenfall/actions/runs/45177871242)
failed the installed Wisps scroll-restoration check after returning from the
menu. It observed scroll position 1,167 against a bottom of 1,182. The
[menu main release](https://github.com/xariib/Lumenfall/actions/runs/45177175541)
is also retrying its installed menu checks. Keep PR #72 open for integrated
CI and Android acceptance. Next: verify the exact source with the remaining
menu fix or a successful reproduced Android retest, then finish delivery.

## Resumed against Android 0.2.179

The current public game includes the Wisps menu fix and later Wisp ability and
game-quality updates. Merging main `437f17fb` brought those changes into PR #72.
The game source merged cleanly. The only conflict was the source binding for
the offline replay. All four eight-hour endpoint states and canonical hashes
matched the public game in the [paired replay](../qa/ascension-tree-rank-pacing-001/replay-0.2.179.json).
The seven full-Tree simulations reproduced every recorded purchase and payout
on source `1be798f5d590`. Local Tree economy passed 15,664 checks and Prism
state passed 4,674 checks with Node 24.22.3. Next steps are PR validation,
exact integration checks, signed Android upgrade and public delivery.

Main advanced to `4396ed35` during validation when the separate packaging
cleanup merged. The Tree suite and isolated offline catch-up passed on both
the PR and preliminary integration. The new main changes packaging and release
checks. Its gameplay HTML is identical to 0.2.179. The combined release must
pass the current nine workflows and Android upgrade, updater and launch checks.

The preliminary [Shared UI run](https://github.com/xariib/Lumenfall/actions/runs/46174735982)
and the earlier [full regression](https://github.com/xariib/Lumenfall/actions/runs/45177810179)
identified test controls that depended on exact assignment syntax. The Prism
rounding controls now inject their original floor/ceil shortcuts at the entry
to each rounding function. The Mastery loss control clears ownership at the
Ascension mutation entry. On the combined game, the standalone Prism suite
passed 341,654 assertions and all seven controls, and all 21 endless controls
detected their intended faults. The preliminary [signed upgrade](https://github.com/xariib/Lumenfall/actions/runs/46174746187)
passed. Separately, a synthetic 0.2.179 save with genuine purchases in every
track preserved all 28 paid units, 99,213 Prisms, the payout preview and every
Wisp price when loaded from either save slot. The next Roster Recall purchase
survived restart in both cases.

The [exact-commit regression](https://github.com/xariib/Lumenfall/actions/runs/46176249366)
caught an obsolete Wisp Mastery test expectation at the first Swift gate. The
game requires 20 displayed Swift ranks there, equivalent to the same 10 paid
units in a pre-update save. The boundary test now seeds half-units, checks one
displayed rank below each gate, and verifies the 420- and 500-rank late gates.
Its 2,668 assertions passed across all eight Wisps. The candidate's twelve
mobile Tree profiles also passed 25,004 assertions locally on a clean retry.

The [full regression](https://github.com/xariib/Lumenfall/actions/runs/46178348602)
then exposed an invalid synthetic save in the upgrade-state browser suite.
Its capped Tree fixture assigned display caps directly to paid ownership,
which correctly triggered the existing Cheaper Recruitment refund guard.
The browser suite and Workshop forecast now seed capped Tree ownership in
saved units. The focused Workshop catalogue and Mastery forecasts passed.
Release remains pending full validation of these test and forecast changes.

## Delivered on 28 November 2026

[PR #72](https://github.com/xariib/Lumenfall/pull/72) merged as `631347c2`.
[Android 0.2.186](https://github.com/xariib/Lumenfall/releases/tag/android-1000186)
ships all nineteen split-rank tracks. Both save paths preserved the paid units,
wallet, Wisp prices and Prism preview from a real purchase sequence executed
against 0.2.179. [Previous-release save check](../qa/ascension-tree-rank-pacing-001/previous-release-save.json).

All eight PR workflows and nine exact-commit validation workflows passed,
including the 188-scenario main suite and isolated offline catch-up. The
dedicated Windows and Linux Wisp checks and all twelve Tree browser profiles
passed. The PR Lab workflow retried a Chrome startup timeout before any
assertion. The supplemental local Windows full run had motion-preference,
browser and timing failures. The Tree motion-preference failure also reproduced
on 0.2.179. [CI runs](../qa/ascension-tree-rank-pacing-001/integrated-validation.json)
and [Windows diagnostics](../qa/ascension-tree-rank-pacing-001/windows-diagnostic.json).

The [publisher](https://github.com/xariib/Lumenfall/actions/runs/46187704641)
verified the signed upgrade, installed updater flow and retail Android launch.
The versioned and latest public APK downloads were byte-identical. Both saves,
paid Lab work, package identity and signing certificate were retained. All
eleven packaged game assets matched the integrated source and the public
asset manifest. [Public verification](../qa/ascension-tree-rank-pacing-001/android-public.json).

Release acceptance is complete on the emulator. Physical-phone, exact WebView
60, TalkBack and human pacing checks remain unverified.
