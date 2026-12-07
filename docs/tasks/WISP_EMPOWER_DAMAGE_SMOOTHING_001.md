# WISP_EMPOWER_DAMAGE_SMOOTHING_001

Status: in progress. Owner is the current feature chat.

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

Next action: finish the browser and pacing checks, then verify GitHub CI and
integrated Android acceptance. Self-review only. The candidate is unreleased.
