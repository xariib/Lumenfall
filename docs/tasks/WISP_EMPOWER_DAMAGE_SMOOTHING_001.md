# WISP_EMPOWER_DAMAGE_SMOOTHING_001

Status: integrated and released as Android 0.2.210. Owner is the current feature
chat. Physical-phone, exact WebView 60 and TalkBack checks remain open.

## Request and baseline

The user reports a large damage jump when empowering a Wisp at about level 70
and afterwards, with Ember going from roughly 30k to 100k as an illustrative
example. Smooth single-level damage increases for every Wisp.

Baseline is `f33a8b8c6fa2ca291168f375f9bd9b8d4b659383` on main, Android
0.2.207. Worktree `C:/lf-wisp-empower-damage` is isolated. Startup PR #88
changes boot scheduling separately in `index.html`. Google Play PR #63 is
separate native/store work. Recheck main and overlapping changes before merge.

The [previous development curve](../decisions/2026-11-16-manual-team-progression.md)
adds `352 * max(0, level - 70)^2 * strength` to base Power. Common Ember
goes from 118.30 at level 70 to 472.70 at 71, then 1531.12 at 72. Its first
jump is almost 4x before damage multipliers. Actual player save and damage
readout are unknown.

## Change and acceptance

Keep the original base Power outside the short transition. Inside it, pay out
some of the existing development bonus earlier so an Empower adds no more
than 25% Power per level, with any larger modifier gains still coming from
separate upgrades. Use the smallest increase that satisfies the growth bound
without lowering a paid Wisp's damage. Keep the existing damage path, all
levels and modifiers, Lumen prices, Support effects, and Gale/Thorn resource
curves. No save schema change.

Verify the original outcome and the new maximum, monotonic gains, zero damage
loss and exact early/late Power. Exercise real paid Empower at the threshold,
including passive damage and ability hits, and check offline/reference fixtures
and pacing. Run the required [CI gates](../../.github/workflows/pre-merge-validation.yml)
and follow the [feature workflow](../project/FEATURE_WORKFLOW.md) for integration
and signed Android acceptance.

## Candidate evidence

`index.html` calculates a per-Wisp transition by working backward from
level 80. Each level keeps the greater of its original Power and the next
level's Power divided by 1.25. Only levels 51–79 are eligible to change.
The original curve applies through 50 and from 80 onward. This preserves the
strength of existing Wisps and intentionally gives some levels below 70 more
Power to spread the old bonus across more purchases.

On Node 24.22.3 the baseline early-Wisp suite passed 2,400 checks and five
controls. Candidate source `c254c03c495c1cd52a43a6afb61a471962eb1dfb2f10a7f9d9d84a0c07c8c03e`
passes the curve, team progression, acquisition and ability pacing checks.
The live purchase test saw a 25% Power gain at 70→71 for all eight Wisps.
`app-update-preservation.cjs` compared 115,200 independent one-second
calls per version. All four complete save states and their canonical hashes
matched, with 378, 320, 321 and 323 kills. The offline fixture updates only
its source binding. Source validation and task context checks pass.

The focused checks cover 3,806 curve and purchase assertions, six causal
controls, 1,924 team assertions, 907 Wisp progression assertions, 28,896
contribution preservation assertions and 14,783 Farm recap assertions.
Chromium 158 passed 758 browser assertions across 12 mobile profiles. A
separate production-VM check funded one Auto-Empower at Ember level 70.
Live and offline both bought level 71 for the same price and reached the
same Power, enemy HP and empty wallet.

A matched seven-day, three-check-in/day campaign used the existing
`endless-campaign.cjs` `idle_checkins` policy on both source versions. Max
Rifts matched for days 1–5 (30, 40, 47, 48, 55). At day 7 the candidate
reached Rift 76 with 10 Ascends and the baseline reached Rift 90 with 9
Ascends. The candidate recruited Gale a simulated day earlier. These are
coupled spending and Ascend decisions from one policy, not calendar forecasts
or evidence that any fixed-level Wisp lost damage.

[PR #89](https://github.com/xariib/Lumenfall/pull/89) began at `81ffca9f`.
Startup PR #88 then reached main at `b14e4552`. The changes combine without a
product conflict. The shared golden changed its source digest in both PRs.
The combined source `9809155b7ff91ff6483f97afdbc2b3ed5cb46f887681c74fbebcf4b6753fa48b`
passes the focused curve check and the same paired replay against `b14e4552`.
All four canonical endpoints still match. Only the golden source digest
changed relative to the updated main.

## Integration checkpoint

All eight applicable workflows passed on PR head `6b9122b7`, including the
full [pre-merge validation](https://github.com/xariib/Lumenfall/actions/runs/47879948514),
all four stateful shards and isolated offline catch-up. PR #89 merged at
`908d139e5d911774d906f0acd6fa1b6cf454ea77`, with the same tree as the tested PR.
Dispatched all nine exact-main workflows against the merge commit. The earlier
[signed candidate](https://github.com/xariib/Lumenfall/actions/runs/47879368830)
passed save-preserving emulator upgrade and retail launch on the pre-startup
reconciliation build. Startup's separate Android 0.2.209 publication preceded
the merge to preserve its exact-main release gate.

A second seven-day campaign used `idle_patient_checkins`, with idle Push and
at least a day between later Ascends. The candidate reached Rift 100 with
5 Ascends and the baseline reached Rift 90 with 4. A separate complete scan
of levels 51–10,000 for each Wisp confirmed monotonic gains at or below 25%
and no loss of base Power. The largest affected interval was Ember 53–78.

All nine workflows passed on the merge commit. The [full regression](https://github.com/xariib/Lumenfall/actions/runs/47884594443)
passed every shard and the isolated offline test. The first Windows Wisp
scroll job hit a `Browser.getVersion` deadline before running any assertions.
The local Windows replay and [exact-commit rerun](https://github.com/xariib/Lumenfall/actions/runs/47885425455)
both passed with the original inputs, checks and deadlines.

| Integrated workflow | Successful run |
| --- | ---: |
| Pre-merge validation | 47884594443 |
| Comet shop and Deeds | 47884599177 |
| Rift Forge expansion | 47884603955 |
| Research Lab expansion | 47884609670 |
| Shared UI layout | 47884614168 |
| Ascension Tree focused | 47884620148 |
| Migration focused | 47884624691 |
| Permanent progression and direct cards | 47884629669 |
| Wisp scroll | 47885425455 |

## Android delivery

The [signed Android 0.2.210 release workflow](https://github.com/xariib/Lumenfall/actions/runs/47887312370)
passed against the exact integrated source. The emulator upgrade from public
0.2.209 retained both saves and paid progression. The updater, installer Open,
and normal production launch on a retail emulator passed. The published APK
uses the original package and signer. The latest and versioned downloads
match the published checksum and all 33 packaged assets match main.
[Public verification](../qa/wisp-empower-damage-smoothing-001/android-public.json)

Players can use **Settings → App updates → Check for updates**. Self-review and
automated and emulator checks only. Physical-phone, exact WebView 60, TalkBack
and human pacing remain separate checks.

## 8 December follow-up — reported jump at 95→96

Status: integrated, Android publication pending. The user supplied roster screenshots showing Uncommon
Ember at Lv. 95 with 2.58M DPS and Lv. 96 with 2.79M DPS. Tide and Stone show
the same DPS across both images. The earlier fix resumed the quadratic curve
at Lv. 80. A single level 95→96 on that curve gives about 8.15% more Power,
consistent with the displayed increase. The owner's exact save is unavailable.

Baseline is current main `e111a796` and the public Android 0.2.216 gameplay
code. Branch `fix/wisp-empower-damage-taper` uses `C:/lf-wisp-empower-taper`.
PR #95 touches separate Swift Recovery pacing and PRs #92 and #63 are separate
Ascension analysis and Google Play work. Verify overlap before integration.

Test a taper to 4% for the purchase of Lv. 95 and all levels afterward. Keep
the 25% maximum around Lv. 70. Beginning with Lv. 84, lower the maximum to
24.9%, then by 1.9 percentage points per level to the 4% floor. Retain the
original high-level curve from Lv. 124. Give some development damage earlier
to avoid a loss at any level. Keep Empower prices, paid multipliers, saved
levels and utility rewards. Assess the before/after using the same gear and
buff state and check the transition boundaries for all eight Wisps.

Acceptance includes the production Empower flow in [ChatGPT Sites](GAMEPLAY_TEST_SITES_001.md)
using synthetic fixtures and publishing evidence. The Android emulator is
out of scope. An APK remains unpublished pending an explicit green Play
Protect result on a certified phone for that exact signed APK. Follow the
[release procedure](PLAY_PROTECT_NEXT_UPDATE_001.md).

Candidate game HTML SHA-256 `09a9bad8e6c844a73db67829078e44c9e8b081b752d8ec83c98a3c47989adc5d`.
Node 24.22.3 passed 242,878 curve/purchase checks, seven negative controls,
2,020 team checks, and 907 Wisp progression checks. The all-level scan found
no loss of damage at fixed level. The revised game matches through Lv. 81
and from Lv. 124 onward. All four paired eight-hour replay windows match
their original full-state hashes, with 378, 320, 321 and 323 kills.

With the screenshot's constant damage multipliers inferred from 2.58M at
Lv. 95, the old curve projects 2.79M at Lv. 96. The candidate projects
3.87M → 4.03M and reduces the increment from about 210k to 155k. The level
95 starting damage is higher because the earlier levels grant more Power.

The private [Sites candidate](https://lumenfall-gameplay-test.xarib.chatgpt.site/empower-check/)
and [baseline](https://lumenfall-gameplay-test.xarib.chatgpt.site/empower-check/before.html)
use isolated synthetic saves on two routes. Site version 4 was deployed from
Site source `cad147e0c5bcecc02c9fb1339ac1ccf7e7849bb5`, preserving the root game
and its audience. The actual roster Empower button was exercised at 390px in
Chromium on the two deployed archive entries. The old card went 2.65M → 2.87M,
and the candidate went 3.98M → 4.14M. Both charged exactly 1,102,687 Lumen in
the production purchase test and preserved the purchase on reload. Hosted Site
browser verification reached ChatGPT sign-in. A separate authenticated read of
both hosted routes verified that all original game scripts match the deployed
archive byte-for-byte, then exercised the real paid purchase and cold reload on
both served sources. [Hosted test receipt](../qa/wisp-empower-damage-smoothing-001/sites-late-empower.json).
The signed-in browser interaction remains unobserved. No Android emulator was
used for this follow-up. The same funded Auto-Empower in live and offline play
bought level 96 with identical Power, debit, and enemy HP. Wisp contribution
checks passed 8,099 assertions and 28,896 preservation assertions after supplying
the intentional damage-curve input to the frozen scheduler comparison.

[PR #96](https://github.com/xariib/Lumenfall/pull/96) passed all eight applicable
checks and merged at `cb982946d94d6a374574e6176824db74b271530a`. The merge tree
matches the tested PR head `b6e2cfce`. All nine exact-main workflows passed,
including all 11 jobs in [pre-merge validation](https://github.com/xariib/Lumenfall/actions/runs/48062774322)
and the isolated offline catch-up. The first stateful shard 4 timed out on
`Browser.getVersion` before any Formation assertions. The local exact-source
Formation check passed 517 assertions, and the unchanged shard passed on the
same-commit retry.

Integrated run IDs: Comet `48062778144`, Forge `48062782343`, Lab `48062787307`,
shared UI `48062791091`, Tree `48062794796`, migration `48062799464`, permanent
progression `48062803699`, and Wisp scroll `48062808628`. Self-review and automated
tests only. Next Android action is to prepare an exact signed candidate and
retain the certified-phone scan before publication. The official build
candidate workflow currently includes Android emulator checks. No Android
workflow was started during this Sites test. Acceptance remains open.
