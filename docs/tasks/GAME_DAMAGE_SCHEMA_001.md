# Whole-game damage schema

The Wisp balance owner is designing a damage progression for the full roster, from the first Guardian taps through mature five-Wisp formations. The user wants smooth Empower purchases, Stone to beat equally developed Ember, late Ember to earn its place mainly through Bonds at roughly 1% personal damage, and Titan to lead a developed team that still needs its other members.

The starting point is main `df9befcd`, including the [Empower taper](WISP_EMPOWER_DAMAGE_SMOOTHING_001.md), [Ember role](WISP_EMBER_ROLE_001.md) and [Titan role](WISP_TITAN_ROLE_001.md). This is a design and calibration task. Check personal damage, ability charge, Support, Bonds, taps, enemy regeneration, Farm income and the Empower levels that actual prices buy. Distinguish current game measurements from proposed tuning. The owner is working in `C:/lf-whole-game-damage-schema` on `docs/whole-game-damage-schema`. Concurrent Swift Recovery, Ascension analysis and Play Store work are separate.

Acceptance requires a single readable schema for all eight Wisps, numerical comparisons across progression, the requested Lv. 65–80 comparison at fixed upgrades, and a check of whether the late hierarchy is attainable at the same investment. Keep the existing game and the current player save as the baseline for this design.

## Design and verification

The [damage schema](../project/DAMAGE_SCHEMA.md) gives a continuous Empower curve, roster weights, an example of a gradual decline in the late recruits' relative Empower prices, encounter damage sources, economy metrics and migration criteria. The numerical weights and prices are recommendations. The game, APK and binding project rules are unchanged. Existing Android acceptance is tracked in the Ember and Titan tasks.

The [comparison](../qa/game-damage-schema-001/comparison.md) records three production versions and the proposed model. Earlier production is `b14e4552`, Android 0.2.216 is `9da2589b`, and integrated main is `df9befcd`. The [measurement script](../qa/game-damage-schema-001/compare.cjs) uses those exact Git objects, a single fielded Common Wisp and the actual passive combat function. It checks every proposed level to the 10,000 cap, runs the five spending budgets for all eight Wisps and samples 700 late formations and first slots across four encounters at one fixed build. Formation shares use personal passive-plus-cast damage. Boss regeneration, Guardian Tap and shared effects are evaluated separately.

At Lv. 70 → 71 the proposed Empower gives Ember 1.75% and the other seven 2.03%. At Lv. 95 → 96 those gains are 1.32% and 1.57%. Titan supplies 28.19% and Ember 1.04% in the reference Ember/Stone/Titan/Void/Thorn party. The relative quote change lets a developed Titan catch Stone at a tested budget while preserving a genuinely weak newly recruited Titan. Matching new-game Ember's absolute damage puts proposed Lv. 100 Stone near 249 DPS versus 444,990 on main. The design therefore includes enemy calibration rather than treating the relative numbers as a drop-in product change.

Node 24.22.3 ran the comparison and the existing team regression with 2,077 passing assertions and eight successful causal controls. Document acceptance covers regeneration of the published table, the repository context/link checks and scope review. Prior [private Sites gameplay evidence](../qa/wisp-titan-role-001/sites.json) applies to integrated main. The model was evaluated numerically. A future playable balance change requires earned-budget replays at the listed checkpoints, discounted prices, legacy saves and live/offline acceptance. No APK is required for delivery of this document.

The schema was integrated by fast-forward at [3bd036b4](https://github.com/xariib/Lumenfall/commit/3bd036b47dd1c4ceddfc3b0904d3f9f565a7319c). The table reproduced byte-for-byte, the exact integrated tree passed the team regression and context checks, and the five-file diff was self-reviewed. In the separate ability-heavy comparison Titan supplied 55.06% of personal damage, while the full formation delivered 2.12× solo Titan's sustained damage. The documentation and numerical study are complete. A playable rebalance remains a separate delivery.

## Playable implementation

The user approved implementing the entire schema, enemy HP and Farm income with protection for reached Rifts. Baseline is main 50cc4577, Android 0.2.216. Feature branch is feature/whole-game-damage-schema. Verify saved fight progress, catch-up, funded purchases, actual Rift clears, Farm earnings and the private Sites gameplay test before integration.

The candidate uses one level curve anchored to 1 DPS for fresh Ember. Five late recruits converge on the approved Stone-relative Empower premiums. Interpolated Rift HP was tuned with funded Farm and Push replays. Farm kills pay a depth-dependent bonus to Lumen and Shards reaching 10% at Rift 100. Schema 7 settles a schema 6 absence on the published Android combat curve before converting the fight at its existing HP fraction. A fixed per-run ceiling covers the reached frontier and fades beyond it. The next Ascension starts on the normal curve.

The supplied save kept its Rift 280 record after a short return and a 60-second catch-up. The funded milestone suite passed. One hour stalled at both bosses, eight hours at 1,500 reached 1,510 and four hours at 2,500 reached 2,520, with matching live and offline clears. The full integration and Android gates remain open.

The private [Sites candidate](https://lumenfall-gameplay-test.xarib.chatgpt.site/damage-schema/) is revision 9, Site source ae35658e1edd17e3335dff0028612c3cc3a5a1d3 and deployment appgdep_6b19cd1673c88191ba67030bd5f1c196. Its hosted script was checked against the packaged Site and exercised through the production purchase handler. Ember 95 to 96 cost 1,102,687 Lumen, moved unbuffed Power from 138.050293 to 139.865895 and persisted across reload. This was an authenticated served-source check. The Android emulator was skipped.

Product candidate c558fd0a has HTML SHA-256 4b764df74483c837f6af95b74a68cf78a068bb8e58593604b6f6667af04316a2. [Draft PR 99](https://github.com/xariib/Lumenfall/pull/99) is open. The supplied four-Wisp roster, replayed for ten minutes starting at the already reached Rift 270, reached 280 on Android 0.2.216 and 291 on the candidate, in both live and offline play. The game tests also confirm that the current HP fraction and paid ranks survive the conversion and reload.

A conflicting early-game target surfaced in the [opening Tap contract](TAP_EARLY_BALANCE_001.md). With Ember 25, Tide 10, Stone 5, and the original flat 20 plus 2% party-power Tap formula and Kindling, three taps per second yield 78.37 DPS and the formation produces 44.92 passive DPS. Taps supply 63.6% of passive-plus-tap damage and 50.9% including sustained abilities, against the established less-than-one-third passive-plus-tap criterion. Enemy HP and Farm income cannot change this fixed-investment ratio. At Ember 100, Tide 50 and Stone 25, taps supply 27.0% of passive-plus-tap damage against the previous less-than-8% criterion. Keep this PR out of main until the opening damage choice is resolved, the remaining CI checks pass and the build is accepted. Options include making the opening tap bonus fade as Wisps develop or accepting a longer tap-led opening. Changing the flat Tap formula extends the approved Wisp, enemy and Farm scope.

The initial CI run identified failures in prior formula assertions, schema migration expectations and offline replay alongside the genuine tap balance regression. Updated current-version assertions and recorded-Rift fixtures are on the feature branch. After the opening choice, verify the independent offline windows, rerun the complete integration suite and the private Site, then follow the signed-device release procedure. Android remains on 0.2.216.

## Four-tap opening and Wisp takeover

The owner chose to taper the opening bonus as the Wisps level. The highest owned Wisp level in the current run sets the flat bonus to `20 / (1 + ((level - 1) / 13)²)`. The 2% active-party term and paid tap modifiers still apply to manual and automatic hits. A benched Wisp still counts. Old absences use the published formula until the return timestamp. Time spent processing the return uses the new formula.

The focused regression passed 56 checks including five negative controls. The 69 HP opening enemy takes four manual hits. At three manual taps per second the Wisp passive shares for Ember/Tide/Stone at 25/10/5, 50/25/10 and 100/50/25 were 68.79%, 89.13% and 92.59%. Casts are excluded from these shares. The supplied save again cleared the previously reached Rift 280 in the ten-minute live and offline replays.

### Same-upgrade passive DPS per Wisp

Each cell shows Android 0.2.216 → integrated update, rounded to one decimal. Each Wisp is active alone, Common, with no paid damage upgrades, buffs or Bonds.

| Level | Ember | Tide | Stone | Gale | Thorn | Void | Aurora | Titan |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 65 | 1,260.2 → 86.6 | 1,034.1 → 97.3 | 2,771.6 → 133.3 | 2,771.6 → 109.3 | 2,771.6 → 109.3 | 2,771.6 → 139.9 | 2,771.6 → 109.3 | 2,771.6 → 151.9 |
| 66 | 1,575.2 → 88.2 | 1,292.6 → 99.4 | 2,831.4 → 136.1 | 2,831.4 → 111.6 | 2,831.4 → 111.6 | 2,831.4 → 142.9 | 2,831.4 → 111.6 | 2,831.4 → 155.2 |
| 67 | 1,969 → 89.8 | 1,615.8 → 101.5 | 2,891.7 → 139 | 2,891.7 → 114 | 2,891.7 → 114 | 2,891.7 → 146 | 2,891.7 → 114 | 2,891.7 → 158.5 |
| 68 | 2,461.2 → 91.4 | 2,019.7 → 103.6 | 3,046.2 → 142 | 2,952.6 → 116.4 | 2,952.6 → 116.4 | 3,167.2 → 149 | 2,952.6 → 116.4 | 3,409.1 → 161.8 |
| 69 | 3,076.6 → 93.1 | 2,524.7 → 105.8 | 3,807.8 → 144.9 | 3,203.1 → 118.8 | 3,203.1 → 118.8 | 3,959 → 152.1 | 3,203.1 → 118.8 | 4,261.4 → 165.2 |
| 70 | 3,845.7 → 94.7 | 3,155.8 → 107.9 | 4,759.8 → 147.9 | 4,003.8 → 121.3 | 4,003.8 → 121.3 | 4,948.7 → 155.3 | 4,003.8 → 121.3 | 5,326.7 → 168.6 |
| 71 | 4,807.1 → 96.4 | 3,944.8 → 110.1 | 5,949.7 → 150.9 | 5,004.8 → 123.7 | 5,004.8 → 123.7 | 6,185.9 → 158.4 | 5,004.8 → 123.7 | 6,658.4 → 172 |
| 72 | 6,008.9 → 98 | 4,931 → 112.3 | 7,437.1 → 153.9 | 6,256 → 126.2 | 6,256 → 126.2 | 7,732.4 → 161.6 | 6,256 → 126.2 | 8,323 → 175.4 |
| 73 | 7,511.1 → 99.7 | 6,163.7 → 114.6 | 9,296.4 → 157 | 7,820 → 128.7 | 7,820 → 128.7 | 9,665.5 → 164.8 | 7,820 → 128.7 | 10,403.7 → 178.9 |
| 74 | 9,388.9 → 101.4 | 7,704.6 → 116.8 | 11,620.5 → 160 | 9,775 → 131.2 | 9,775 → 131.2 | 12,081.9 → 168 | 9,775 → 131.2 | 13,004.6 → 182.4 |
| 75 | 11,736.1 → 103.1 | 9,630.8 → 119.1 | 14,525.6 → 163.1 | 12,218.8 → 133.8 | 12,218.8 → 133.8 | 15,102.3 → 171.3 | 12,218.8 → 133.8 | 16,255.8 → 186 |
| 76 | 14,670.1 → 104.7 | 12,038.5 → 121.4 | 18,157 → 166.3 | 15,273.4 → 136.3 | 15,273.4 → 136.3 | 18,877.9 → 174.6 | 15,273.4 → 136.3 | 20,319.7 → 189.5 |
| 77 | 18,337.7 → 106.4 | 15,048.1 → 123.7 | 22,696.3 → 169.4 | 19,091.8 → 138.9 | 19,091.8 → 138.9 | 23,597.4 → 177.9 | 19,091.8 → 138.9 | 25,399.6 → 193.1 |
| 78 | 22,922.1 → 108.1 | 18,810.2 → 126 | 28,370.4 → 172.6 | 23,864.8 → 141.5 | 23,864.8 → 141.5 | 29,496.8 → 181.2 | 23,864.8 → 141.5 | 31,749.6 → 196.7 |
| 79 | 28,652.6 → 109.8 | 23,512.7 → 128.3 | 35,019.3 → 175.8 | 29,316.9 → 144.1 | 29,316.9 → 144.1 | 36,444.9 → 184.6 | 29,316.9 → 144.1 | 39,296.1 → 200.4 |
| 80 | 35,343.2 → 111.6 | 28,876 → 130.7 | 42,443.2 → 179 | 35,403.2 → 146.8 | 35,403.2 → 146.8 | 44,203.2 → 188 | 35,403.2 → 146.8 | 47,723.2 → 204.1 |

The final product source SHA-256 is 37f5f74762b864fb771ca9996a66f319d197fb2e839ddcdd5ee7117a8101c2f4. Reached-Rift protection now also covers a tap-led early save. Its measured damage per enemy HP at the reached boss survives the conversion. The independent four-window offline oracle was regenerated. The long catch-up suite passed the slow-return processing check, 72-hour absence and clock-correction cases.

The owner-private Site hosts a [fresh four-tap opening](https://lumenfall-gameplay-test.xarib.chatgpt.site/damage-schema/opening/) and a [level-95 purchase save](https://lumenfall-gameplay-test.xarib.chatgpt.site/damage-schema/). The final Site source is 2d50f61acff2abf35b55ffdfc67e32720d90f085, deployment appgdep_6b1a0a2cff24819181e6d7b40c85c8ef.

On the deployed revision, the hosted scripts matched the packaged scripts. The first enemy took four hits and the level-95 Ember purchase survived reload. In the signed-in Site UI, buying Ember level 2 took the displayed 11 Lumen from 37.8 to 26.8 and the card showed 2 DPS. On the final game source, the matched level-100 Stone had 1.69 times Ember’s passive Power. At level 10,000 Ember supplied 1.15% of direct damage in the tested formation. In the two level-10,000 boss matchups Titan led every teammate and supplied 38.8–39.3% of direct damage. The funded Rift 1,500 and 2,500 replays passed in both live and offline play.

## Integration and Android status

[PR #99](https://github.com/xariib/Lumenfall/pull/99) merged by fast-forward at `d9faa3e0b28d721cc0ef22f3862bc915f2c36d4e` on 10 December 2026. All eight applicable PR workflows passed. The browser startup timeout passed on an unchanged rerun. [Pre-merge results](https://github.com/xariib/Lumenfall/actions/runs/48459605242) · [Shared UI results](https://github.com/xariib/Lumenfall/actions/runs/48459605224)

On integrated main with Node 24.22.3, `tap-early-balance.cjs index.html --negative` passed 56 checks and five controls. `early-wisp-curve-current.cjs index.html --negative` passed 173,492 checks and eight curve controls, plus the saved-fight and funded Farm replays. Source validation and the task context check passed. The integrated HTML matched the tested product hash above.

Android remains on 0.2.216. The current signing workflow requires two emulator checks before retaining the candidate APK. The project requests Sites gameplay testing and skips the emulator. No certified-phone scan of an APK containing this update is available. The next Android step is to obtain a signed candidate through a supported build path, then retain a green Play Protect result for its exact SHA-256 on a certified phone before publication. [Release procedure](PLAY_PROTECT_NEXT_UPDATE_001.md)
