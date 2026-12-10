# Android release containing the five merged changes

The [current in-game release checkpoint](OFFICIAL_IN_GAME_FEED_001.md) continues publication of these five changes under the user's updated release rule.

The user requests a signed APK with all five changes merged after Android 0.2.216 and requires the in-game update path to work. Baseline `bc9eda50` contains [PRs #96–#100](https://github.com/xariib/Lumenfall/compare/android-1000216...bc9eda50). The [update timing checkpoint](UPDATE_AFTER_LOADING_001.md) records the package source. All nine integrated workflows passed on that baseline. Android 0.2.216 is the current public release. The other open changes are outside this release.

Worktree `C:/lf-update-after-loading`, branch `release/android-five-changes-001`. Preserve the exact game source, the existing application ID and signer, both saves, and the official stable update feed. Prepare an unpublished signed APK and verify its version, signature, packaged assets and digest. Verify that 0.2.216 can discover the proposed newer version through the same metadata and updater flow. Public feed promotion requires the existing Android acceptance and the [green Play Protect result](PLAY_PROTECT_NEXT_UPDATE_001.md) on the same APK. Skip the Android emulator for this build.

The current workflow uploads its signed release candidate after emulator acceptance. The new workflow option retains an unpublished scan artifact and lets the existing release checks resume later with the exact bytes and original version. Scan artifacts are ineligible for direct promotion. No gameplay, updater trust, save or native dependency changes.

## Signed build and release steps

1. Dispatch [Build Android APK](../../.github/workflows/build-android.yml) on `main` with `scan_only: true`. Download `scan-apk-<run-id>` and compare the APK SHA-256 to `release-evidence/apk-sha256.txt`. The workflow verifies the package, established signer, version, manifest and exact packaged game assets before uploading the artifact. It keeps the public release feed on the existing version.
2. Scan that exact file on a certified phone using the [Play Protect procedure](PLAY_PROTECT_NEXT_UPDATE_001.md). To run the existing Android release checks later, dispatch with `scan_only: false`, `publish: false` and `candidate_run_id` set to the scan build run ID. The workflow reuses the same APK bytes and keeps the scan build's assigned Android version. The original source commit must still be current `main`.
3. Use the resulting verified build run ID with `publish: true`, the scanned SHA-256 and green result evidence. Publication uses the existing Android, integrated CI and Play Protect gates. Once live, verify the same official release metadata and APK bytes through the channel used by 0.2.216.

## Verification

On Node 24.22.3, the baseline passed the APK security, 21 promotion rejection and 68 integrated CI controls. The revised workflow passed these checks plus scan-artifact restoration, changed-file and wrong-version controls, two additional promotion rejections, and original-version preservation across runs. Repository migration checks passed. Next integrate the workflow, build and verify the candidate, then record its download and scan requirements.
