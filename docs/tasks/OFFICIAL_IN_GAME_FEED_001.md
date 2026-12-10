# Publish signed Android updates through the in-game feed

On 10 December 2026 the user directed, “Forget about play protect, you must do the ingame update possible anytime there's a new apk”. This supersedes the [earlier Play Protect publication requirement](PLAY_PROTECT_NEXT_UPDATE_001.md). The replacement rule in [AGENTS.md](../../AGENTS.md) is “Publish verified, signed APKs through the official in-game update feed after the existing release checks pass.” It removes the phone verdict from publication. Build identity, signer, checksum, release tests, integrated CI and the stable feed remain required.

Baseline `ff4e7186`; current public app 0.2.216. The five changes are already present in the source used by the [unpublished 0.2.217 artifact](https://github.com/xariib/Lumenfall/actions/runs/48521576385/artifacts/16393610472). Worktree `C:/lf-update-after-loading`, branch `release/official-in-game-feed-001`. Launch a fresh signed build from the integrated release workflow and deliver it through the public in-game feed. The original [Sites decision](GAMEPLAY_TEST_SITES_001.md) applied to the next gameplay test, which was performed on the private Site. Run the existing Android workflow checks for technical release acceptance.

## Release procedure

Run the nine [exact-commit validation workflows](../../scripts/ci/release-ci-gate.cjs) on current `main`. Dispatch [Build Android APK](../../.github/workflows/build-android.yml) with `publish: true` and a blank `candidate_run_id` to build, verify and publish. To reuse an already verified build from the same commit, enter its run ID instead. A build-only run keeps the artifact unpublished. Use the official latest release so the existing in-game updater receives `Lumenfall.apk` and `apk-sha256.txt` through its normal channel.

Acceptance covers publication using the trusted signed artifact, preserving all native and integrated gates, exact checksum and packaged assets, and the latest stable feed resolving to the new version for 0.2.216. Next implement and verify the workflow, build and publish through the release gate, then check the anonymous APK and in-game update metadata.

## Local checks

Node 24.22.3 passed promotion for both a completed candidate and a successful build in the current release workflow. The 23 rejection controls still block unverified, altered, stale or wrong-source candidates. The integrated gate's 68 controls, APK security, repository migration, Actionlint 1.7.12 and context checks passed. The game and native updater files are byte-identical to the five-change baseline. Self-review covered the workflow conditions, artifact provenance, version, checksum, release receipt and stable latest tag.
