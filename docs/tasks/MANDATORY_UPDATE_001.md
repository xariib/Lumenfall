# Mandatory Android startup updates

Request: “when the game is opening look for an update if there's one make it mandatory to update”. This feature chat owns implementation and delivery. Baseline main `e4c8ad2b`, branch `feature/mandatory-update-001`. PR #63 is a separate Play candidate without the APK updater and #92 is a progression analysis. Neither edits the startup controller.

The [existing in-app updater](IN_APP_UPDATES_001.md) offers voluntary installation via Settings, with a six-hour native check cache. Baseline controller and source validation passed on Node 24.22.3. Preserve official stable feed, signer and APK verification, user-approved Android installation, both saves, offline rewards and browser startup.

Acceptance requires a fresh native check on cold launch, a blocking prompt for confirmed newer versions, installation and retry from the prompt, no gameplay bypass after cancellation or permission refusal, and ordinary startup when current. Keep previously known requirements offline. A connection failure alone allows offline play when the installed app has no recorded update. No save migration.

**Delivered in Android 0.2.216.** Players on 0.2.213 can update through Settings. See the release verification below.

The Android cold-launch path now presents the updater before game initialization. The required screen reuses Settings download, progress, cancellation, permission and installation controls. The app checks the network on every cold launch. A cached verified download can still be installed if the feed is unreachable. During play the existing save-before-install protection still applies. Native verification code, save format and gameplay formulas are unchanged.

Local acceptance passed on Node 24.22.3 and Chrome 158.0.8127.36. The updater controller, three browser profiles including 320 px at 200% text, 67 startup assertions, 37 native trust assertions and native operation ordering passed. Browser tests exercised the production HTML with a native plugin double. Escape, external focus, download cancellation and installer cancellation could not open gameplay. With the GHA purchase-cancellation mutation applied, the expected assertion failed. Four independent eight-hour, one-second offline replays matched all existing full-state hashes and rewards. Only the golden source binding changed. The Android workflow now checks for the mandatory screen on discovery and restart. Source, diff and context checks passed. Self-review covered the UI, bootstrap, controller, acceptance drivers, replay fingerprint, README and project status.

Next run the PR gates, integrate, verify the integrated version and retain the unpublished signed candidate for the required certified-phone scan.

## Integrated version

[PR #94](https://github.com/xariib/Lumenfall/pull/94) merged to main at `9da2589b94a06efdebaf2d5c417b9757c429bc71` after all eight PR workflows passed. Two jobs needed retries. A native keyboard Ascension assertion passed on both baseline and candidate locally, then passed remotely. The first retry timed out starting Chromium for Wisp scroll before an assertion; the same test passed locally and in the final PR run. A separate Tree browser job passed on retry. No gates were weakened.

Controller, [browser profiles](../qa/mandatory-update-001/browser.json), 67 startup checks and task context passed again on the merge. The [update screen](../qa/mandatory-update-001/required-update.png) uses an older-version browser fixture. The [Android build](https://github.com/xariib/Lumenfall/actions/runs/48007878229) and integrated CI were dispatched on the merge. ADB reported no attached device. Next verify the signed candidate and integrated CI, then retain it for the certified-phone scan. Evidence is stored on the evidence branch so the release commit stays eligible for promotion.

All [nine integrated workflows and the signed build](../qa/mandatory-update-001/integrated-checks.json) passed on `9da2589b`. The integrated Lab slot-speed job initially timed out launching Chrome before any assertion and passed on retry. The [downloaded candidate](../qa/mandatory-update-001/android-candidate.json) is version **0.2.216** (1000216), 6,134,348 bytes, package `com.lumenfall.app`, with the established signer. SHA-256 is `8923c0ddd341fe7bacdc8cb1f2d16da9aa26085648b4a0b1e79ba8cd86544430`. Both the APK checksum and all 33 packaged assets were verified locally. Normal production launch passed.

The [Android installer receipt](../qa/mandatory-update-001/in-app-updater.json) covers the required prompt on an older-version fixture, cancellation, cached retry on cold restart, permission refusal, tampered-file rejection, approved installation of the public APK, and the public 0.2.213 → candidate 0.2.216 upgrade with both save slots. Existing older installations receive their first copy through Settings → App updates when the release becomes available.

**Status: integrated and signed, public release pending.** No certified phone scan or green result has been supplied for this candidate. Next scan this exact APK on a certified phone, retain the verdict screenshot and hash, then follow the existing release procedure. A missing green result leaves the update unpublished. Keep this checkpoint on `evidence/mandatory-update-001` to preserve the candidate’s main commit.

## Updating from the public 0.2.213 app

The user specifically requested an in-game 0.2.213 → 0.2.216 update. Verified the retained 0.2.213 APK against its public GitHub asset digest and ran its packaged HTML in Chrome. Starting from “You are up to date”, Settings → App updates → Check for updates discovered 0.2.216 through a simulated native release response. Download & install reached the installer boundary, with cancellation and retry available. [Three browser profiles](../qa/mandatory-update-001/213-to-216-browser.json). The native feed, APK trust policy and plugin match between the 0.2.213 release source and 0.2.216. The earlier Android receipt separately verifies installation over 0.2.213 with both saves retained.

The public latest release currently resolves to android-1000213. A public-feed download of 0.2.216 from inside 0.2.213 awaits publication. Next obtain the certified-phone green verdict for the signed 0.2.216 candidate referenced above, publish through the release workflow, then verify the live Settings check.

## One-time release authorization for 0.2.216

The owner directed, “I don't care if it gives green, just give the update possibility.” This authorizes publishing the existing signed 0.2.216 candidate to the official in-game feed without a confirmed green Play Protect result. Record the phone verdict as unverified. This exception is limited to version code 1000216 and SHA-256 `8923c0ddd341fe7bacdc8cb1f2d16da9aa26085648b4a0b1e79ba8cd86544430`.

## Public release verification

[Android 0.2.216](https://github.com/xariib/Lumenfall/releases/tag/android-1000216) is the published latest stable release. The anonymous feed used by 0.2.213 returned android-1000216. Its APK and checksum downloaded successfully from the versioned and latest URLs. The 6,134,348-byte APK matched the signed candidate and all ten published asset digests matched their local files. The release tag resolves to the integrated build commit. [Verification receipt](../qa/mandatory-update-001/public-release.json)

Players upgrading from 0.2.213 can select Settings → App updates → Check for updates → Download & install and approve the Android prompt. From 0.2.216 onward, a confirmed newer version is mandatory at startup. The certified-phone Play Protect verdict is unverified under the authorization above.
