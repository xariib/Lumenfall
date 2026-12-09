# Titan's damage role

Status: integrated in [PR #98](https://github.com/xariib/Lumenfall/pull/98) at
`9ed8e37bdd2518b4f0beba7195d1e1f1ce8940c5`. Android acceptance is pending. The
Wisp balance owner handles this follow-up.

The user wants Titan to be the strongest individual Wisp without carrying the
fight alone. Use comparable development and charge when establishing the base
ranking. Keep the existing team effects, meaningful formation order and the
[Ember and Stone roles](WISP_EMBER_ROLE_001.md).

Baseline `fd4b6f48` has Titan ahead in passive damage from developed levels.
Void's attack scales at 5× Power while Titan inherits Stone's 4× multiplier.
In an ability-focused five-Wisp formation with equal charge, Lv. 100 Titan
delivers only 87.3% of Void's direct sustained DPS on Fractured Core.

Raise Titanic Slam to 4.7× Power. Stone's slam stays at 4×. This adjusts a
single damage path before the existing modifiers. Tap Conduit can still give
the first Wisp a charging advantage. The balance target is stronger personal
damage at equal charge, with the other four Wisps still dealing most damage.
No save changes or refunds are needed. Empower, recruitment, and paid rank
costs stay as they were.

The probe covered 96 combinations per candidate, with plain, capped Forge,
and ability-focused builds over two matched levels, four encounter traits,
and representative party orders. Titan wins every tested equal-charge case.
Void can still lead with first-slot priority. In the capped Forge example at
Rift 51,130, Titan's personal share is 28.9%. The maximum within those 96
cases was 42.5%. A separate intentional one-attacker build with Ember, Tide,
Gale and Aurora reached 54.8% personal share on Fractured Core with heavy
ability investment and first-slot charge. Its Bonds and Support still matter.

A ten-minute actual fight at Rift 50,150 used Lv. 10,000, matched Mastery
2,000 and capped Forge. Solo Titan stalled online and fell back to Farm
offline without clearing the boss. The same Titan with Stone, Void, Tide and
Aurora cleared four Rifts and reached 50,154 in both combat modes.

## Candidate checks

Source SHA-256 `33d15fa4cd1c0e477a7e9aa4ac7142d9bac6b1d47b0bc8774db67467909630a1`.
Node 24.22.3 passed 2,077 team assertions and eight controls, including
reverting the change so Void overtakes Titan again. Equal-charge Lv. 70, 100
and 10,000 fixtures cover regular fights and all three boss traits. The
actual live and offline Titanic Slam hit agrees with the preview. The
contribution and frozen scheduler suites passed 8,099 and 28,896 checks.
Source, context, Empower, milestone Rift, Forge pacing, Support, and
rounded-clock checks passed. Four independent eight-hour offline replay
endpoints match the previous source exactly. The golden changes only its
source SHA-256.

The [private Sites test](https://lumenfall-gameplay-test.xarib.chatgpt.site/titan-role/)
is revision 7, deployed from `367671b5434404c45397ec05fbe98846e62dca53`. The
hosted scripts match the packaged source. At Rift 51,140, Titan leads Void
by 8.6% in personal sustained damage and supplies 25.1% of the five-Wisp
team's personal damage. Both combat modes used the new hit. Save reload
preserved all ranks. Chromium at 390px opened the packaged Wisp cards,
showed Titanic Slam's 4.7× coefficient, and displayed 1.58e98 damage per
hit versus Void's 1.55e98. [Hosted receipt](../qa/wisp-titan-role-001/sites.json)

The [first PR run](https://github.com/xariib/Lumenfall/actions/runs/48194930262)
found the new hit leaking into the historical short-window reference. The
frozen comparator now restores Titan's original 4× multiplier only in
that reference. The short-window economy and state assertions and the current
live/offline whole/split purchase checks passed. The current gameplay tests
still use 4.7×.

## Integration and Android

All eight PR checks passed. The [pre-merge run](https://github.com/xariib/Lumenfall/actions/runs/48195504854/attempts/3)
passed after retrying Chromium startup failures. The same Lab browser check
passed locally with 1,182 assertions. The exact merge tree is identical to
the tested PR tree `7bb623bac5e6bf5ccae04fe569cce21a67f1e166`. The independent
offline runner passed all 18 cases and the tooling rejected 12 causal defects.
All nine workflows on the exact merge commit passed on their first attempt.
The review was self-review and automated verification.

| Integrated workflow | Evidence |
| --- | --- |
| Pre-merge validation | [48199911071](https://github.com/xariib/Lumenfall/actions/runs/48199911071) |
| Comet shop and Deeds | [48199914859](https://github.com/xariib/Lumenfall/actions/runs/48199914859) |
| Rift Forge | [48199918541](https://github.com/xariib/Lumenfall/actions/runs/48199918541) |
| Research Lab | [48199922564](https://github.com/xariib/Lumenfall/actions/runs/48199922564) |
| Shared UI | [48199925657](https://github.com/xariib/Lumenfall/actions/runs/48199925657) |
| Ascension Tree | [48199929048](https://github.com/xariib/Lumenfall/actions/runs/48199929048) |
| Migration | [48199931475](https://github.com/xariib/Lumenfall/actions/runs/48199931475) |
| Permanent progression and direct cards | [48199934580](https://github.com/xariib/Lumenfall/actions/runs/48199934580) |
| Wisp scroll | [48199938067](https://github.com/xariib/Lumenfall/actions/runs/48199938067) |

The candidate was tested in the private Site. The Android workflow starts an
emulator, which the project instructions say to skip for this task, so the
signed candidate and device acceptance remain pending. A release must have a
certified-phone green Play Protect scan for its exact signed SHA-256. The public
release feed still identifies [Android 0.2.216](https://github.com/xariib/Lumenfall/releases/tag/android-1000216).
Keep this task and its owner chat open until [Android acceptance](PLAY_PROTECT_NEXT_UPDATE_001.md).
