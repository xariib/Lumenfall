# Publish signed Android updates through the in-game feed

On 10 December 2026 the user directed, “Forget about play protect, you must do the ingame update possible anytime there's a new apk”. This supersedes the [earlier Play Protect publication requirement](PLAY_PROTECT_NEXT_UPDATE_001.md). The replacement rule in [AGENTS.md](../../AGENTS.md) is “Publish verified, signed APKs through the official in-game update feed after the existing release checks pass.” It removes the phone verdict from publication. Build identity, signer, checksum, release tests, integrated CI and the stable feed remain required.

Baseline `ff4e7186`; current public app 0.2.216. The five changes are already present in the source used by the [unpublished 0.2.217 artifact](https://github.com/xariib/Lumenfall/actions/runs/48521576385/artifacts/16393610472). Worktree `C:/lf-update-after-loading`, branch `release/official-in-game-feed-001`. Launch a fresh signed build from the integrated release workflow and deliver it through the public in-game feed. The original [Sites decision](GAMEPLAY_TEST_SITES_001.md) applied to the next gameplay test, which was performed on the private Site. Run the existing Android workflow checks for technical release acceptance.

## Release procedure

Run the nine [exact-commit validation workflows](../../scripts/ci/release-ci-gate.cjs) on current `main`. Dispatch [Build Android APK](../../.github/workflows/build-android.yml) with `publish: true` and a blank `candidate_run_id` to build, verify and publish. To reuse an already verified build from the same commit, enter its run ID instead. A build-only run keeps the artifact unpublished. Use the official latest release so the existing in-game updater receives `Lumenfall.apk` and `apk-sha256.txt` through its normal channel.

Acceptance covers publication using the trusted signed artifact, preserving all native and integrated gates, exact checksum and packaged assets, and the latest stable feed resolving to the new version for 0.2.216. Next implement and verify the workflow, build and publish through the release gate, then check the anonymous APK and in-game update metadata.

## Local checks

Node 24.22.3 passed promotion for both a completed candidate and a successful build in the current release workflow. The 23 rejection controls still block unverified, altered, stale or wrong-source candidates. The integrated gate's 68 controls, APK security, repository migration, Actionlint 1.7.12 and context checks passed. The game and native updater files are byte-identical to the five-change baseline. Self-review covered the workflow conditions, artifact provenance, version, checksum, release receipt and stable latest tag.

## Integrated release candidate

[PR #102](https://github.com/xariib/Lumenfall/pull/102) merged at `40138ae777278d428a87680718d0478772d3ba04` after eight applicable PR checks passed. The Startup and Rift UI worker timed out before it produced a formula test result. Formula and Rift acceptance passed locally with 715 Rift checks and five defect controls. The hosted retry passed unchanged. The merge tree matches the reviewed tree. [Pre-merge checks](https://github.com/xariib/Lumenfall/actions/runs/48525190027)

Android 0.2.218 (1000218) passed the signed build, in-place upgrade, updater and retail Android launch. The exact APK retains the established package and signer. It contains all 33 expected bundled assets, including the game source from the five changes. The verified APK is 6,135,553 bytes with SHA-256 `eef1628f30a5b93ca725f2dcb8cd885ccf2472c3b507ef08f0b271f512ba7261`. Local Android tools and the policy from 0.2.216 accepted the package. 0.2.216's packaged interface passed automatic and manual discovery and installer handoff with this candidate metadata in three Chrome profiles. [Signed build](https://github.com/xariib/Lumenfall/actions/runs/48528419385) · [Candidate receipt](../qa/official-in-game-feed-001/release-candidate.json)

## Public release

All nine exact-commit workflows passed on `40138ae7`. The [publication workflow](https://github.com/xariib/Lumenfall/actions/runs/48530734588) promoted verified build run `48528419385` as the latest stable [Android 0.2.218 release](https://github.com/xariib/Lumenfall/releases/tag/android-1000218). Both anonymous APK routes and the public updater checksum matched the verified 6,135,553-byte candidate. The latest release metadata includes `Lumenfall.apk` and `apk-sha256.txt` at the versioned official URLs. 0.2.216's shipped native policy accepts the signer, Android version, digest and package for this update. [Integrated checks](../qa/official-in-game-feed-001/integrated-checks.json) · [Public verification](../qa/official-in-game-feed-001/public-release.json) · [0.2.216 updater browser evidence](../qa/official-in-game-feed-001/update-from-216-browser.json)

Status is complete. An owner on 0.2.216 can reopen the game for the update prompt or use **Settings → App updates → Check for updates**, then approve Android's installer. This release's installer, in-place upgrade and retail launch checks ran on GitHub Actions Android images. A physical phone install was not observed. Future approved releases use the same verified APK and checksum feed under the updated rule in [AGENTS.md](../../AGENTS.md).
