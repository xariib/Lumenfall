# PLAY_PROTECT_NEXT_UPDATE_001 — verify the next Android update

The user replaced this publication requirement on 10 December 2026. See the [current in-game release procedure](OFFICIAL_IN_GAME_FEED_001.md). This checkpoint records the prior rule and test history.

Original request, 7 December 2026: "Check everything for my game so next time i do an update, when it scans the Google play protection should be green for this game, it should not say it's a harmful app do you want to install anyway"

The public APK audit passed. Google Play Protect blocked the 0.2.210 in-game update and the 0.2.213 candidate opened from its ZIP on the reported phone. The 0.2.213 candidate failed phone acceptance and was later published under a one-time exception authorized by the owner. A green Play Protect result remains unconfirmed. The audit started from main `f5e548df` in worktree `C:/lf-play-protect-next-update`. This follow-up covers the existing GitHub APK and in-game update channel. [PR #63](https://github.com/xariib/Lumenfall/pull/63) still tracks the separate Google Play bundle and requires reconciliation with current main. [PR #90](https://github.com/xariib/Lumenfall/pull/90) owns the pending Ascension change.

On 7 December 2026 the user confirmed the release decision. "Can you make sure we scan the exact next Lumenfall update with Play Protect before you publish it, and only release it if the scan is green?" The release workflow will require a human-confirmed green scan for the exact APK, the scanned SHA-256, and a reference to retained evidence. This prevents a different build from being published under the scan result. A warning or missing positive result leaves the update unpublished. The release work started from main `433fdd75` in worktree `C:/lf-play-protect-next-update` on branch `release/play-protect-gate`.

## Findings from the public APKs

| Public version | SHA-256 from anonymous download | Phone evidence |
| --- | --- | --- |
| [0.2.95](https://github.com/xariib/Lumenfall/releases/tag/android-1000095) | `3f95ee3e46d28ae160a04f9328f905abeaf86606e2caf617bbfba1c5cb6d587e` | Google displayed “This app looks safe.” The user identified the APK from the supplied ZIP. The phone did not show a version or hash. [Phone receipt](../qa/play-protect-001/phone-scan-2026-11-04.json) |
| [0.2.139](https://github.com/xariib/Lumenfall/releases/tag/android-1000139) | `cd5ad9f74c45ac0c71482219603caf46889fa2e29c58579ab15af7a225e44bd9` | User reported a harmful-app warning for this GitHub release. The exact dialog and phone-side hash remain unknown. [Prior investigation](https://github.com/xariib/Lumenfall/pull/63) |
| [0.2.210](https://github.com/xariib/Lumenfall/releases/tag/android-1000210) | `375a6f384289c08566af6b52d39cdff01812508f6b1491b49a62b0b32a7ba9a4` | User supplied a harmful-app screenshot and confirmed Settings → App updates offered 0.2.210. The phone hash was not independently measured. |

- All three downloaded APKs share the same package, signer, target SDK 34 and permission list. Android Build Tools 36.0.0 verified v1 and v2 signatures and the established Lumenfall certificate SHA-256 `a91cbf3427d2ceb1cdbe07e5225f17d471b1829e52f7ab66497e754975ad3e21`. The current APK passed ZIP alignment and the production manifest/WebView guard. The v1 verifier reported metadata entries outside its coverage. APK-wide v2 verification and the published SHA-256 matched.
- The versioned and latest 0.2.210 links delivered identical 6,133,475-byte APKs. The 33 bundled game assets matched the published receipt and the game source from `908d139e5d911774d906f0acd6fa1b6cf454ea77`. The lockfile and relevant Android security and updater source are the same in that commit and baseline main. [Public receipt](../qa/wisp-empower-damage-smoothing-001/android-public.json)
- The current APK declares Internet, the APK install request used by the GitHub updater, and its own signature-protected AndroidX receiver permission. It has no SMS, notification-listener, or accessibility-service permission. The updater restricts the source to the official HTTPS release, checks the hash, signer, package, and version, and opens Android's installer for user approval. Google Play distribution restricts APK self-updates. The shared permission list across the two historical outcomes does not establish a cause for the harmful-app report. [App install permission policy](https://support.google.com/googleplay/android-developer/answer/12085295?hl=en)
- Fresh npm audits of the entire lockfile and production dependencies reported zero known advisories. GitHub Dependabot reported 125 open alerts across five historical recovery and handoff lockfiles and zero in the live mobile lockfile. The Android workflow installs dependencies from the live lockfile. On Node 24.19.0 and Java 17, the APK identity self-test, APK security, 37 native update policy assertions, native updater operation and JavaScript updater checks passed. Source validation passed. The exact public APK also passed the signed emulator upgrade, tamper rejection, refusal and cancellation, and both save-slot preservation checks. [Android workflow](https://github.com/xariib/Lumenfall/actions/runs/47887312370)
- Separate compatibility finding. Google documents an older-Android warning when an APK targets more than two API levels below the device. Target 34 meets that condition on Android 17 (API 37). Confirm the warning text on the affected device before treating this as relevant to the harmful-app report. An SDK upgrade would change native compatibility behavior and needs its own device checks. [Google warning guidance](https://developers.google.com/android/play-protect/warning-dev-guidance) · [Android 17 release](https://developer.android.com/blog/posts/android-17-is-here)

## Next update acceptance

1. Build the actual update from integrated main using [Build Android APK](../../.github/workflows/build-android.yml) with `publish: false`. Use the successful run's `signed-apk-<run-id>` artifact. Record the run ID, source commit, version and SHA-256. Run the existing integrated-commit release validation for the same source commit.
2. On a certified Android phone with Play Protect enabled, verify the SHA-256 of the APK to be scanned against `apk-sha256.txt`. Open the file through the normal Android installer. Keep the existing Lumenfall installation for an in-place update. If Google offers **Scan app**, allow it to finish. Record the explicit green result, APK hash, Android and Play Protect versions, install source, and whether both saves survived the update. Keep a screenshot of the result. A scan offer or a silent install leaves the release pending until there is an explicit green result. [Google warning guidance](https://developers.google.com/android/play-protect/warning-dev-guidance)
3. If Google flags the APK as harmful, capture the full warning and exact candidate hash. Review the reason against Google's guidance and assemble the package, version, hash, signing fingerprint, official download, and permission and updater evidence for a classification appeal if the warning appears erroneous. [Play Protect appeal form](https://support.google.com/googleplay/android-developer/contact/protectappeals)
4. Dispatch **Build Android APK** on `main` with `publish: true`, the original `candidate_run_id`, `play_protect_green: true`, the `scanned_apk_sha256` and a public-safe `play_protect_evidence` reference to the retained screenshot. The publisher downloads that run's artifact and matches the actual APK hash to the scan and build receipts. It uses the original version and rechecks the [integrated release CI](../../scripts/ci/release-ci-gate.cjs), current main commit and published version floor before publication. A moved commit or expired artifact requires a new candidate and a fresh scan. The release contains `play-protect.json` with the human confirmation, hash, build run ID and evidence reference. Compare the public versioned and latest downloads to the verified hash. Use this workflow for public APK promotion.

## Verification and continuation

The release update changes the build workflow, promotion script and their
tests, plus this checkpoint and project instructions. Signing, Android
manifest, updater, gameplay and save files are outside the diff. Local
regression controls cover missing or non-green evidence, candidate
provenance, changed APK bytes, wrong receipts, CI failure, stale versions,
and main moving before publish. The phone scan and public release of the
actual next game update remain pending. A release operator records Google's
result from the phone and CI verifies the APK hash and build provenance.

## 7 December integration and hosted acceptance

[PR #91](https://github.com/xariib/Lumenfall/pull/91) merged at
`a7a8310f8172072e8615d6019bfeed2b8130c975`, after the Ascension change from
[PR #90](https://github.com/xariib/Lumenfall/pull/90). The merge tree matched
the local rehearsal. All eight applicable PR workflows passed. Actionlint
1.7.12 passed on both workflows. The exact merge passed 21 release-promotion
rejection controls, 68 integrated CI checks, Android security, repository
migration, behavioral-plan, source and task context checks on Node 24.19.0.
A read-only promotion rehearsal matched a real 0.2.210 signed GitHub artifact
and its receipts and rejected the already-published version.

The [hosted no-scan control](https://github.com/xariib/Lumenfall/actions/runs/47924858117)
skipped the build and stopped promotion with the expected message that an
explicit green Google Play Protect scan is required. The latest public tag
remained `android-1000210`. The [unpublished candidate build](https://github.com/xariib/Lumenfall/actions/runs/47925077781)
has started on `a7a8310f`. After the build, verify the artifact checksum and
verify the phone result before promotion. This evidence branch keeps the
candidate's source commit stable on main.

The Ascension owner added a main checkpoint at `4584896a` and dispatched a
[new unpublished build](https://github.com/xariib/Lumenfall/actions/runs/47925169778).
The earlier candidate build was cancelled before it could delay the current
main build. Use the replacement candidate once its exact APK and version are
verified. Keep the public release on hold until the phone scan is green.

The current-main signed candidate [0.2.213](https://github.com/xariib/Lumenfall/actions/runs/47925169778/artifacts/16108063240)
(version code 1000213) passed the Android build, save-preserving emulator
upgrade, updater and retail launch checks. A fresh download passed APK
signature, package, production manifest and all 33 bundled asset checks.
The APK is 6,133,704 bytes with SHA-256
`444626705cb53bd55cf1b94f3a26cd3e5d78b3fdd1f03cac94ccd450518390a3`.
It was built from `4584896a172a1f5b52f24b0c0149975d8b847483`, which was still
main when verified. The public release was still Android 0.2.210.
The connected emulator cannot establish the required phone verdict. The next
action is to scan this APK on a certified phone and retain the explicit green
result with the hash above. Check the current main SHA again before using that
result for publication.

## 7 December harmful-app report

The user reported a red flag for Lumenfall and supplied two phone
screenshots. Lumenfall shows Google Play Protect's Danish
“En skadelig app er blokeret” (a harmful app was blocked), an option to
install anyway, and Lumenfall Settings behind the dialog. Wyrdholt: Idle
shows “Denne app ser sikker ud” (this app looks safe) and an install option.
Its update panel shows installed version 0.15.0. Neither dialog identifies
the pending APK version or SHA-256. The screenshot fingerprints are
`b171b1d7a5be904dfdaae468f97c911d8333171aa2985f7478e2bd06baa10ff9`
(Lumenfall) and
`028b0bd4f12dce719cd966a024c6f4e9dbdb412872f1c3b9c1bc2ade527fa9d1`
(Wyrdholt). The raw phone images remain with the user's attachments.

Android update publication is on hold. The normal Lumenfall in-game
updater only uses the public GitHub release feed and verifies the downloaded
APK. At this check the public APK was
[0.2.210](https://github.com/xariib/Lumenfall/releases/tag/android-1000210),
SHA-256 `375a6f384289c08566af6b52d39cdff01812508f6b1491b49a62b0b32a7ba9a4`.
The user confirmed the red warning appeared in Settings → App updates
while trying to install 0.2.210. The version and route are user-confirmed.
The official release checksum was verified independently, and the phone's
cached APK was not extracted. The separate
[0.2.213 candidate](https://github.com/xariib/Lumenfall/actions/runs/47925169778/artifacts/16108063240),
SHA-256 `444626705cb53bd55cf1b94f3a26cd3e5d78b3fdd1f03cac94ccd450518390a3`,
remains unpublished and awaits a phone scan of those exact bytes.

Comparison on downloaded APKs with Android Build Tools 36.0.0. Both
Lumenfall APKs target API 34, have min SDK 22, and declare
`REQUEST_INSTALL_PACKAGES` for the verified, user-approved in-app install
flow. The current public [Wyrdholt 0.16.0 APK](https://github.com/xariib/Wyrdholt/releases/tag/android-v0.16.0-37)
matches SHA-256 `e67499e60e0a3a7a305e246fa813fa22092d7597f8fe0dfc039d3d2fa41d8bb7`,
targets API 36, has min SDK 24, and omits that permission. Its new updater
hands the official HTTPS download to a browser. All three signatures verified
and the games have distinct package names and release certificates. The
positive Wyrdholt screenshot does not establish which of these differences
affected Google's judgement. [Wyrdholt updater source change](https://github.com/xariib/Wyrdholt/commit/e86721f6c5ddecb6d2d652979721f6243d62d4a2)

The message matches Google's harmful-app category. The dialog does not
identify a malware or unwanted-software subtype. Keep the warning in place
and close it with **OK**. The official classification review requires the
package name, contact email, and VirusTotal SHA-256 for the exact APK.
Retain the screenshot, source, APK hash, signing fingerprint and verification
receipts for that review. The APKs and release workflow remain unchanged,
and no external submission was made. [Google warning guidance](https://developers.google.com/android/play-protect/warning-dev-guidance)
· [Play Protect appeal form](https://support.google.com/googleplay/android-developer/contact/protectappeals)

## 7 December verification and Play Protect review draft for 0.2.210

Fresh anonymous downloads from the versioned and latest GitHub URLs match
the published checksum above. Android Build Tools 36.0.0 verified both APK
signature schemes v1 and v2, package `com.lumenfall.app`, version code
`1000210`, and the established signer with SHA-256
`a91cbf3427d2ceb1cdbe07e5225f17d471b1829e52f7ab66497e754975ad3e21`.
The manifest and WebView security checks passed. The release's mobile code
and lockfile match current main, and a fresh production lockfile npm audit
reported zero known advisories. The updater verifies size, SHA-256, package,
version and signer again before handing the downloaded APK to Android's
installer. The local verification does not resolve Google's classification.
[Public release](https://github.com/xariib/Lumenfall/releases/tag/android-1000210)
· [Signed release workflow](https://github.com/xariib/Lumenfall/actions/runs/47887312370)

Draft statement for Google's review.

> Please review the Google Play Protect classification of Lumenfall 0.2.210,
> version code 1000210, package com.lumenfall.app, APK SHA-256
> 375a6f384289c08566af6b52d39cdff01812508f6b1491b49a62b0b32a7ba9a4.
> On 7 December 2026 a player selected Settings → App updates in Lumenfall
> and confirmed that the offered update was 0.2.210. The Danish Play Protect
> dialog stated “En skadelig app er blokeret.”
>
> The official APK is distributed through the xariib/Lumenfall GitHub release
> android-1000210. The game requests Internet access for the update feed,
> REQUEST_INSTALL_PACKAGES to open Android's installer for its own signed
> update, and an app-specific signature-protected AndroidX broadcast
> permission. The updater uses the official HTTPS release assets and verifies
> the APK's size, checksum, package, version and signer before asking Android
> to present its installer. Please review the exact published file above.

The [Google appeal form](https://support.google.com/googleplay/android-developer/contact/protectappeals)
requires a contact email and a VirusTotal entry for the exact APK. A public
lookup could not verify an existing entry. No upload or appeal submission
occurred. Continue the public 0.2.210 review using its exact hash. Keep the
separate 0.2.213 candidate unpublished until an explicit green scan on a
certified phone is recorded for its own hash.

## 8 December Settings update request

The user requested access to the newest version from Settings. The existing
**Settings → App updates → Check for updates** already checks the latest
public GitHub release. The public feed still serves 0.2.210, which the user
reported was blocked. To offer 0.2.213 in Settings, promote the exact signed
candidate through the Android release workflow after its green Play Protect
phone scan. All nine integrated-commit workflows and the signed candidate
build have passed on `4584896a`. The updater controller and 21 publication
rejection controls passed when rerun. No green 0.2.213 result is recorded and
no certified phone was connected. The candidate remains unpublished pending
that result. [Signed 0.2.213 APK](https://github.com/xariib/Lumenfall/actions/runs/47925169778/artifacts/16108063240)

## 8 December phone block for the 0.2.213 candidate

The user reported “Still error” after being directed to open the signed
0.2.213 candidate. The screenshot shows Play Protect blocking Lumenfall
with “En skadelig app er blokeret” (a harmful app was blocked). The archive
viewer behind the dialog shows `Lumenfall.apk`, 6.13 MB, last modified
7 December 2026 at 21:42, alongside the 43-entry `release-evidence` folder.
These details match the fresh [GitHub Actions artifact](https://github.com/xariib/Lumenfall/actions/runs/47925169778/artifacts/16108063240)
download. The downloaded ZIP matched GitHub's artifact SHA-256, and the APK
entry is 6,133,704 bytes with timestamp 7 December 2026 at 21:42 and SHA-256
`444626705cb53bd55cf1b94f3a26cd3e5d78b3fdd1f03cac94ccd450518390a3`.
The screenshot SHA-256 is
`d75dc4a44e5e73cd2835548c1ea3e281b1dcc8cd6da5820fc2fbec063c21aca4`.
The raw screenshot stays in the user attachments. We matched the archive
metadata and did not independently read the phone's APK hash.

Phone acceptance for 0.2.213 failed. Hold publication and leave Play Protect
enabled. The public updater still serves 0.2.210, which the user reported
was blocked through a different install route. The two APKs share the same
signing identity, target SDK and native updater code. The different install
routes mean the in-app installer alone cannot explain both reported blocks.
The reason for the classification is still unknown. No APK, Settings or
release workflow change was made. [Google warning guidance](https://developers.google.com/android/play-protect/warning-dev-guidance)

Draft statement for a separate Google review of 0.2.213.

> Please review the Google Play Protect classification of the unpublished
> Lumenfall 0.2.213 release candidate, version code 1000213, package
> com.lumenfall.app, APK SHA-256
> 444626705cb53bd55cf1b94f3a26cd3e5d78b3fdd1f03cac94ccd450518390a3.
> The player opened Lumenfall.apk from GitHub Actions artifact
> signed-apk-47925169778 on an Android phone. Play Protect displayed the
> Danish harmful-app block. The archive timestamp, APK size and evidence
> folder in the screenshot match that artifact. The APK uses the same
> established Lumenfall signing key as the public release. The candidate
> passed local signature and manifest checks and GitHub's Android upgrade
> checks. We have kept it out of the public update feed pending review.

The [Google appeal form](https://support.google.com/googleplay/android-developer/contact/protectappeals)
requires a developer contact email and a VirusTotal entry for the exact APK
under review. Neither candidate nor public APK was uploaded for this report
and no appeal was sent. The next action is an official classification review
using the affected APK's own SHA-256. Retain the release hold until Google
Play Protect shows a green result for the exact candidate on a certified phone.

## 8 December appeal retry

The user authorized uploading the exact 0.2.213 APK to VirusTotal and
submitting its Play Protect appeal. A fresh local SHA-256 and length check
matched the signed artifact. The official VirusTotal API requires an API
key and no key was configured. The browser extension reached both official
forms. VirusTotal reported that this exact SHA-256 has no existing entry.
Its upload states that submission accepts the Terms of Service and shares
the sample with its security community. Awaiting the user's acceptance of
those terms before sending the APK.

The official Google appeal form is staged with the developer name, package,
exact SHA-256 and a checked 814-character description. The signed-in Google
account prefilled the contact field. The upload and appeal are still
unsubmitted. Keep 0.2.213 unpublished until the exact APK receives a green
Play Protect scan. [VirusTotal](https://www.virustotal.com/gui/home/upload)
· [Google appeal form](https://support.google.com/googleplay/android-developer/contact/protectappeals)

## 8 December upload and appeal confirmation

The user accepted the VirusTotal terms and sample sharing. The local
6,133,704-byte signed APK matched SHA-256
`444626705cb53bd55cf1b94f3a26cd3e5d78b3fdd1f03cac94ccd450518390a3` again.
The browser's native file picker was used after the extension's automated
file selection was unavailable. The exact VirusTotal SHA-256 report opened
a live analysis. The browser displayed vendor results while analysis was
still in progress. This is separate from the Play Protect phone verdict.
[VirusTotal SHA-256 report](https://www.virustotal.com/gui/file/444626705cb53bd55cf1b94f3a26cd3e5d78b3fdd1f03cac94ccd450518390a3)

The staged Google appeal tab displayed **“Your email has been sent”** on
reopening it. That is the observed submission confirmation. No duplicate
was sent, and the page displayed no case number. Google says it does not
send a decision response for this form. [Google Play Protect appeals](https://support.google.com/googleplay/android-developer/contact/protectappeals)

The public update feed still serves 0.2.210 and the 0.2.213 candidate
remains unpublished. The release acceptance blocker is an explicit green
Play Protect scan for the same signed APK on a certified phone. After that
result, recheck the main commit and the release gate before promotion.

## 8 December one-time release exception for 0.2.213

The owner wrote “Can you check if Google Play Protect has cleared 0.2.213
yet? Even not green still publish”. This authorizes publishing the verified
0.2.213 APK once despite the missing green result. VirusTotal reported
0/66 for the exact SHA-256, with Google listed as undetected. The last
confirmed Play Protect phone result remains the harmful-app block, and
the appeal receipt supplies no classification verdict. Use the existing
candidate and exact-commit CI evidence. The release notes and scan receipt
will disclose the outstanding Play Protect status. The regular Android
release workflow continues to require a green scan for later updates.

The owner-authorized exception was used to publish
[Android 0.2.213](https://github.com/xariib/Lumenfall/releases/tag/android-1000213)
at 00:26:22 CET on 8 December 2026. All nine integrated-commit CI gates were
rechecked. The tag points to `4584896a`. The ten release assets matched
their local hashes before publication, and fresh anonymous versioned and
latest APK downloads matched the signed candidate and published checksum.
The public update feed identifies `android-1000213` as latest. The
published `play-protect.json` records `NO_GREEN_RESULT` and the one-time
exception. No new phone verdict was observed. Keep the existing workflow
requirement for future versions and retain the outstanding appeal record.
