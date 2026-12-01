# DELIVERY_SPEED_001 — faster Lumenfall updates

## Request and baseline

The user wants Lumenfall update requests to finish as quickly as Wyrdholt's.
Baseline is Lumenfall main `82e68b03` in the isolated `ci/delivery-speed-001`
worktree. Open PRs #63, #82 and #83 address Play readiness, trailer source,
and the Deeds menu respectively. PR #83 shares game test inputs with this
workflow and can use it once updated from main.

The [portrait patch](RIFT_ENEMY_FRAMING_001.md) took 65 minutes from its merge
commit timestamp to publication. Its [integrated validation job](https://github.com/xariib/Lumenfall/actions/runs/46663968585/job/142700750697)
took 54 minutes, including 23 minutes for the default stateful scenarios.
The [signed APK workflow](https://github.com/xariib/Lumenfall/actions/runs/46674679718)
took 8 minutes 40 seconds. Wyrdholt 0.14.0 took 5 minutes 32 seconds from
release-commit timestamp to [public release](https://github.com/xariib/Wyrdholt/releases/tag/android-v0.14.0-34).
[Startup text](CODEX_STARTUP_001.md) was already reduced on main.

## Scope and acceptance

- Run independent validation steps and stateful scenario groups in parallel
  for pull requests and exact-commit validation. Preserve the existing check
  names, full scenario coverage, defect controls, input sources and offline deadline.
- Keep full evidence and require all jobs to succeed before the existing gates
  report success. Preserve Android signing, emulator checks and publication flow.
- Compare GitHub job results and wall time to the baseline on the workflow-only
  change. Verify exact integration, recording any limit in the comparison.

## Checkpoint

Status: [PR #84](https://github.com/xariib/Lumenfall/pull/84) exercises the
parallel workflow. Five focused jobs run the original checks and upload new
or updated evidence alongside the existing browser diagnostics. Existing
historical evidence is available in Git. Four browser jobs each run 47 stateful scenarios.
The isolated job still runs the remaining offline catch-up scenario. The named
aggregate and publication gate require all jobs to succeed. The production
game, packaged assets, fixtures, and Android build workflow have no changes.

Local checks with Node 24.22.3: source validation, diff whitespace and context
passed. The plan verifies all 189 cases exactly once and keeps the original
300,000 ms offline child deadline. The publication gate checks passed 68
negative controls, including omitting a job or giving it a non-success status.
Actionlint 1.7.12 validates the revised workflow.

The first exact-commit rehearsal and the next PR run recorded a Chromium
`Browser.getVersion` timeout before the Auto Ascend UI checks ran. The workflow
now preserves the failed launch and retries once only when the first protocol
request times out before any checks or profiles run. Browser assertions and
deadlines are unchanged. The rehearsal also found roughly 145 MB of tracked
historical evidence included in each generic upload, so the workflow now
collects the files created or changed by the current job before upload.

Next: verify the full PR and integrated checks and record the observed wall
time. This workflow-only change requires no new APK release.
