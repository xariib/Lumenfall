# Wisp Ember and Stone damage roles

Status: integrated in [PR #97](https://github.com/xariib/Lumenfall/pull/97) at
`dab12968e59116cd0fa2bc09c72566e9dde03ca6`. Android acceptance is pending. This
feature chat owns the balance change.

## Request and baseline

The user wants Stone to be stronger than Ember at comparable development,
including when both reach level 100. A freshly recruited Stone may trail a
level-100 Ember. In a mature team, Ember should deal roughly 1% of damage and
earn its slot mainly through Formation Bonds.

Baseline main `45a8c098` includes the validated [Empower taper](WISP_EMPOWER_DAMAGE_SMOOTHING_001.md).
The public Android app is 0.2.216. The isolated worktree is
`C:/lf-ember-stone-damage`, branch `feature/ember-stone-damage-ordering-001`.
PR #95 changes Swift Recovery, PR #92 is Ascension analysis, and PR #63 is
separate Google Play work. Verify overlap again before integration.

The [previous shared curve](../decisions/2026-11-16-manual-team-progression.md)
makes Stone only about 1.11× as strong as Ember at equal level 100. A matched
level-10,000 team with Stone, Titan, Void, and Thorn gives Ember about 18.5%
of passive DPS and 20.3% of direct sustained DPS at Rift 51,130. Use the
same five-member roster and matched Wisp investment as the reference for
the approximate 1% target. The [endgame test](ENDGAME_WALL_001.md) uses
level 10,000 and Mastery 2,000 as its representative late build.

## Selected rule and acceptance

Ember uses its existing Power through Lv. 75. Above 75, multiply its
level-scaled Power by `sqrt(20 / (20 + level - 75))` before Rarity, Mastery
and Workshop effects. This targets about 1% in the matched five-Wisp late
team. It applies to passive and ability damage and preserves increasing
Power on every Empower. Existing high-level Ember damage is recalculated
downward. Keep all paid levels, multipliers, ability cadence, prices, Bonds,
and the unchanged combat curves of the other seven Wisps.

Check Stone's advantage for equal levels, the fresh-recruit exception, the
late damage share and the value of Ember's Bonds. Preserve the recent
Empower gain limits, existing saves, real purchases and offline parity.
Use the private [ChatGPT Sites test](GAMEPLAY_TEST_SITES_001.md) with synthetic
saves. Follow the [Play Protect release gate](PLAY_PROTECT_NEXT_UPDATE_001.md).

## Candidate checks

Source SHA-256 `d30328463e7f65be1db12ddc4d7f353753c3d184936c709fda20b6b12f14b3bd`.
Node 24.22.3 passed 173,564 curve and purchase assertions, eight causal
controls, 2,038 team checks, 907 Wisp progression checks, 8,099 contribution
checks, 28,896 frozen scheduler comparisons, 14,783 Farm recap checks and 72
wide-arithmetic checks. The paired eight-hour replay preserved all four
canonical endpoints and their hashes. A seven-day idle check-in simulation
matched the baseline exactly. Both runs stalled at Rift 10 and exercised no
high-level Ember progression. In the previously supplied level-290 Ember and
level-245 Stone roster, Ember falls from 3.61B to 1.05B DPS and Stone stays at
2.52B. The whole roster falls from 8.17B to 5.61B with matched buffs. At Lv. 95
to 96, Ember's shared 4% Empower gain is multiplied by `sqrt(40 / 41)`, for
about a 2.72% gain at fixed investment. The user's screenshots showed 8.14%.

Private Sites version 6 deployed from Site source `b30686969f8aec0f3cba6fe6dbf70fb5beb488c0`.
The [level-100 matchup](https://lumenfall-gameplay-test.xarib.chatgpt.site/ember-role/)
shows 1.04M Ember DPS and 1.74M Stone DPS with identical Uncommon and Lab
investment, an exact 1.66× advantage. The [recruitment test](https://lumenfall-gameplay-test.xarib.chatgpt.site/ember-role/recruit.html)
paid 360 Lumen and gave Stone Lv. 1 with 65 DPS versus the already developed
Ember at 669.82K. The [late team](https://lumenfall-gameplay-test.xarib.chatgpt.site/ember-role/late.html)
shows Ember contributing 1.01% passive and 1.06% direct sustained damage at
Rift 51,130. At the same level and Mastery without that fixture's Wisp
Ascendancy levels, the corresponding direct share is 1.13%. Starcaller and
Vanguard still require Ember, and Vanguard reduces boss regeneration by 20%.

The [hosted receipt](../qa/wisp-ember-role-001/sites.json) comes from an
authenticated fetch of all three private routes. The production scripts
match the deployment source, and the engine exercised the recorded cases.
Chromium also opened the three deployment archive entries at 390px, showed the
matchup and late DPS and Bonds, and exercised Stone's Recruit button. The
browser check used those packaged bytes. No Android emulator was used.

The [first PR validation](https://github.com/xariib/Lumenfall/actions/runs/48068011638)
found that the previous Ember-led pacing fixture stalled at both Rift 1,500
and Rift 2,500 after its longer Farm. The current pacing fixture fields Ember,
Stone, Gale, Thorn and Void. It retains the same starting investment, Farm
budgets, reinvestment and assertions. One hour still stalls at both bosses.
After eight hours the Rift 1,500 fixture reaches 1,510, and after four hours
the Rift 2,500 fixture reaches 2,520. Live and offline Push agree on the clear
and kill count. The historical comparison and first-Mastery fixture keep their
original party. The game source and hosted candidate are unchanged by this fix.

The separate capped-Forge test also used high-level Ember as a solo damage
dealer. Its Rift 490 boss now fields Stone at the same level. It still
records zero kills without the completed combat Labs and reaches Rift 508
with them in both live and offline play. The full Forge regression and its
negative controls passed. The scheduler's historical rounded-clock control
restores its original Ember Power so it still reproduces the captured stall.
Its 444 endpoint, parity and clock checks passed with the positive cases
running the candidate's actual Power.

The [isolated offline regression](https://github.com/xariib/Lumenfall/actions/runs/48069327118)
also detected the changed combat input in its frozen one-hour chronology
comparison. That historical lane now shares the earlier Ember Power reference
with the clock control. Both one-hour modes passed their full legacy summary
and state comparisons and the current whole/split and purchase assertions.
The long windows and other current checks retain the candidate's actual Power.

The full local offline validation passed all 18 cases, and the runner's 12
negative controls passed. All eight PR workflows passed. A first-attempt
Chromium startup timeout ran zero purchase assertions. The
[pre-merge retry](https://github.com/xariib/Lumenfall/actions/runs/48070295767/attempts/2)
passed every job. The merge tree is identical to the validated PR tree
`0a5431e9a8b265bb9672bc8631c53d935a261c4e`.

## Integration and Android

All nine workflows passed on the integrated commit. Pre-merge validation and
permanent progression passed on retry after their first attempts timed out
during Chromium startup. Self-review covered the full diff and the automated
and hosted evidence. There was no independent reviewer or device test.

| Integrated workflow | Evidence |
| --- | --- |
| Pre-merge validation | [48074088031, attempt 2](https://github.com/xariib/Lumenfall/actions/runs/48074088031/attempts/2) |
| Comet shop and Deeds | [48074093253](https://github.com/xariib/Lumenfall/actions/runs/48074093253) |
| Rift Forge | [48074098536](https://github.com/xariib/Lumenfall/actions/runs/48074098536) |
| Research Lab | [48074103101](https://github.com/xariib/Lumenfall/actions/runs/48074103101) |
| Shared UI | [48074107413](https://github.com/xariib/Lumenfall/actions/runs/48074107413) |
| Ascension Tree | [48074111873](https://github.com/xariib/Lumenfall/actions/runs/48074111873) |
| Migration | [48074116574](https://github.com/xariib/Lumenfall/actions/runs/48074116574) |
| Permanent progression and direct cards | [48074120685, attempt 2](https://github.com/xariib/Lumenfall/actions/runs/48074120685/attempts/2) |
| Wisp scroll | [48074125489](https://github.com/xariib/Lumenfall/actions/runs/48074125489) |

The Android candidate build was held because its workflow automatically starts
the Android emulator, which the project instructions say to skip for this task.
Android 0.2.216 remains public. The next release requires a signed candidate from
main and a green certified-phone Play Protect scan for its exact SHA-256. Keep
this task and its owner chat open pending Android acceptance.

## 9 December roster review

The user asked whether the damage schema makes sense across the roster. The
analysis used main `8979ba0d`, game source SHA-256 `d30328463e7f65be1db12ddc4d7f353753c3d184936c709fda20b6b12f14b3bd`.
The matched passive numbers below use Stone as 100 at each level, with the
same Rarity and paid ranks. Shared modifiers cancel in the ratio.

| Wisp | Lv. 100 | Lv. 10,000 |
| --- | ---: | ---: |
| Ember | 60.2 | 4.1 |
| Tide | 72.4 | 72.7 |
| Stone | 100.0 | 100.0 |
| Gale | 81.9 | 81.8 |
| Thorn | 81.9 | 81.8 |
| Void | 104.5 | 104.5 |
| Aurora | 81.9 | 81.8 |
| Titan | 113.5 | 113.6 |

The production estimator ranked all 56 legal five-Wisp formations in regular
Rifts and against each boss trait. At Rift 50,020 with Support Endurance Lv. 0,
the best Ember party had 32.6% more sustained damage after enemy regeneration
than the best party without Ember, while Ember provided 1.04% of personal
damage. At Support Endurance Lv. 8, the strongest Ember party trailed by 5.3%
at Regrowth Rift 50,140 and led by 24.8% at Guardian's Mark Rift 50,370.
The sampled regular-Rift leader used Tide, Gale, Thorn, Aurora and Titan.

Equal Empower spending can produce very different levels. A budget of 1B
Lumen from already-recruited Lv. 1 with no discounts funds Ember 134 and
Stone 104, so Ember leads passive damage by 39%. With 1e15 Lumen, Stone 217
leads Ember 247, and Titan reaches 30. These comparisons sum production
Empower quotes. Recruitment, other paid upgrades and earned income are
outside this comparison. Titan's next Empower at Lv. 100 costs 637.64 quadrillion
Lumen in this setup versus Stone's 73.14 million. The review found plausible
combat roles and a price gap that merits a broader economy study before tuning.
No game changes were made. The team regression on this source passed 2,038
assertions and all causal controls.
