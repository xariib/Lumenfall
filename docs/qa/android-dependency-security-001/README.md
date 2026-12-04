# Android dependency security verification

## Baseline and cause

Main `975640057ee9cebe791fc7c65b6ea388913d648c` and [PR #86](https://github.com/xariib/Lumenfall/pull/86) at `a7b7b973b9324c7f47e7b30b916bf09802e32c2a` have the same mobile manifest and lockfile. The open PRs at baseline were #63, #82 and #86. None changed the mobile manifest or lockfile. PR #63 overlaps the pre-merge workflow only. The last dependency lock change on main was `04d78ba8`. The existing worktree was left in place.

The December 2 CI merge ref `26cc893e3673c88e7238b72b4c817bff7e8cd680` passed the APK configuration and negative security checks. The advisory gate then exited 1. Nine other executable jobs in its main workflow passed and the required aggregate failed. Seven companion PR workflows passed and two Prism workflows were inapplicable because of their branch predicate. [Job](https://github.com/xariib/Lumenfall/actions/runs/46975974936/job/143803402246) · [audit excerpt](pr86-ci-audit-excerpt.txt)

| Audit of original lock | Info | Low | Moderate | High | Critical | Exit |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Historical local snapshot | 0 | 0 | 3 | 2 | 0 | Historical exit not recorded here |
| December 2 CI, npm 11.17.0 | 0 | 0 | 4 | 1 | 0 | 1 |
| Live, Node 24.19.0 and npm 11.17.0 | 0 | 0 | 4 | 1 | 0 | 1 |
| Live, Node 22.23.5 and npm 10.9.9 | 0 | 0 | 3 | 2 | 0 | 1 |

The same locked bytes reproduced both reported counts. npm 10 propagates `tar` and `rimraf` into the CLI entry, so the CLI inherits high severity. npm 11.17.0 reports the overridden `tar` as its own high entry and propagates only `rimraf` into the CLI entry. The historical local JSON also contains two fewer primary tar advisories than live data, `GHSA-xm6h-2993-3ch9` and `GHSA-9hmx-4f52-v64x`. Counts are package entries, including propagated entries. [Historical local JSON](historical-local-audit.json) · [Live npm 11 JSON](baseline-lock-audit.json) · [Live npm 10 JSON](baseline-node22-audit.json) · [Installed baseline JSON](baseline-installed-audit.json)

GitHub separately listed 93 open Dependabot alerts on the default branch. Eight affect `mobile/package-lock.json` (six high tar and two moderate minimatch alerts). The candidate versions are beyond all eight affected ranges. The other 85 point to five historical handoff and recovery manifests and are outside the live Android build tree. These default-branch alerts remain open while the remediation is a draft PR. [Live mobile Dependabot baseline](dependabot-mobile-baseline.json)

## Advisory paths and selected fix

| Package | Locked and installed before | Locked and installed after | Exposure and disposition |
| --- | --- | --- | --- |
| `tar` | 7.5.22 | 8.0.5 | CLI → tar. 20 primary advisories, 19 high and one moderate. Archive extraction and resource use during CI or local builds. |
| `glob` | 9.3.5 | 14.0.6 | CLI → rimraf → glob. Primary moderate `GHSA-3g3m-2fjr-6pw4` and propagated minimatch findings. Build-tool filesystem traversal and resource use. |
| `minimatch` | 8.0.7 | 11.0.10 | CLI → rimraf → glob → minimatch. Primary moderate `GHSA-g3hv-75wg-m249` and `GHSA-c859-jr93-m5j4`. Build-tool match correctness and resource use. |
| `rimraf` | 4.4.1 | 4.4.1 | CLI → rimraf. Propagated moderate findings resolve when its sole `glob` path is patched. |
| `@capacitor/cli` | 6.2.2 | 6.2.2 | Direct dev dependency. Propagated moderate under npm 11 and high under npm 10 resolve after both children are patched. |

The [advisory mapping](advisories.json) identifies each active GHSA, CVE, npm advisory ID, severity, affected range and first patched upstream version. The findings affect dev tooling and its supply chain. Android Core, Android, Assets and Status Bar resolved to 6.2.2, 6.2.2, 4.0.0 and 6.0.3 in both trees. No runtime, Android SDK, Gradle, signing, game asset, or save configuration changed. [Before tree](baseline-target-tree.txt) · [After tree](candidate-target-tree.txt)

Official npm metadata for the resolved versions is available for [tar 8.0.5](https://registry.npmjs.org/tar/8.0.5), [rimraf 4.4.1](https://registry.npmjs.org/rimraf/4.4.1), [glob 14.0.6](https://registry.npmjs.org/glob/14.0.6), [minimatch 11.0.10](https://registry.npmjs.org/minimatch/11.0.10), and [Capacitor CLI 6.2.2](https://registry.npmjs.org/@capacitor%2fcli/6.2.2).

- The newest 7.x tar patch does not close the advisories whose first patched version is 8.0.0, or `GHSA-7c32-79xj-j3jp`, which requires 8.0.2. The tar-only trial removed high findings and left four moderate entries. Use 8.0.5 on the first fully patched minor line for its subsequent parser fixes. The existing CI wrapper adapts the named CommonJS export to the CLI's default import. Capacitor uses only `extract({file, cwd})`, which still works. The standalone unwrapped CLI add failed as expected in the trial. Node 22 is now the minimum for mobile archive-based generation. Both CI Node versions satisfy it. [Tar 8 API notes](https://github.com/isaacs/node-tar/releases/tag/v8.0.0) · [8.0.2 security fixes](https://github.com/isaacs/node-tar/releases/tag/v8.0.2) · [8.0.5 fixes](https://github.com/isaacs/node-tar/releases/tag/v8.0.5) · [Existing wrapper](../../../scripts/ci/capacitor_cli.cjs)
- The declared `glob` 9.x and `minimatch` 8.x ranges have no compatible patched release for these advisories. Glob 13.0.7 reaches the first cancellation fix on 13.x but depends on vulnerable minimatch 10.x. Glob 14.0.2 can use patched minimatch 11.x but introduces `GHSA-qxr8-q827-836c` (CVE-2026-137196, moderate, glob `>=13.0.5 <=14.0.5`). Glob 14.0.6 is the first 14.x release fixing both glob advisories and admits npm's locked minimatch 11.0.10 via its own range. Rimraf 4.4.1 imports the same named `glob` and `globSync` functions and was exercised with both on a benign file fixture. The override applies only under rimraf 4.4.1. [Glob cancellation advisory](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) · [Glob 14.0.6 upstream fix](https://github.com/isaacs/node-glob/compare/v14.0.5...v14.0.6) · [Minimatch 11.0.8 upstream fix](https://github.com/isaacs/minimatch/compare/v11.0.7...v11.0.8)
- Rimraf 6 removes the default export used by Capacitor 6 for synchronous cleanup. Capacitor CLI 6.2.3 and 6.2.4 retain the same tar and rimraf ranges. npm proposes a breaking CLI 9.0.0 for the glob chain. That CLI requires Node 24 and still declares tar `^7.5.3`, so it would not replace the required tar fix. Retain the current Capacitor 6 tools and runtime. [Rimraf upstream comparison](https://github.com/isaacs/rimraf/compare/v4.4.1...v6.1.4) · [Capacitor 6.2.4](https://github.com/ionic-team/capacitor/releases/tag/6.2.4) · [npm CLI 9 metadata](https://registry.npmjs.org/@capacitor%2fcli/9.0.0)

## Reproducible checks

Run the staged test commands in the [task checkpoint](../../tasks/ANDROID_DEPENDENCY_SECURITY_001.md). Resolve with npm 11.17.0 from the existing package lock, using `npm install --package-lock-only --no-audit --no-fund`. `npm ci --prefix mobile --no-audit --no-fund` succeeded with both npm versions, left the lockfile hash unchanged, and the complete and targeted installed `npm ls` trees exited 0. `npm explain --prefix mobile` returned each of the five expected paths on the baseline. The regenerated lockfile contains one copy each of tar, rimraf, glob and minimatch.

| Check | Main | Remediation |
| --- | --- | --- |
| `npm audit --prefix mobile --package-lock-only --json` | 4 moderate, 1 high, exit 1 | All severities zero, exit 0 |
| `npm audit --prefix mobile --package-lock-only --audit-level=high` | Exit 1 | Exit 0 |
| `npm audit --prefix mobile --audit-level=high --json` | Exit 1 | Exit 0 on npm 11 and 10 |

[Baseline commands and hashes](baseline-receipt.json) · [Final npm 11 commands and hashes](candidate-receipt.json) · [Final lockfile audit](candidate-lock-audit.json) · [Final installed audit](candidate-installed-audit.json) · [Node 22 npm audit](candidate-android-npm-audit.json) · [Node 22 tooling results](node22-receipt.json)

Locally with Node 22.23.5 and npm 10.9.9, the established wrapper generated and synchronized the Android project with Status Bar 6.0.3. The generated Gradle wrapper is 8.2.1, with min SDK 22 and compile/target SDK 34. Local Temurin 17.0.21.1+2 passed all 37 Java updater policy assertions. The Windows tooling run reached a pre-existing POSIX mode assertion (`438 !== 420`) on both baseline and candidate. The existing Ubuntu workflow is required for the full tooling suite. The APK security regression, identity self-test, negative recap fixture and both browser and JavaScript updater checks passed locally.

The exact CSS/game content in PR #86 and the disposable integration candidate produced identical measurements in all four focused profiles, including 320×600 at 200% text and reduced motion. [Combined audit receipt](combined-audit-receipt.json)

The emulator's existing official updater test already downloads and installs the latest published APK, then installs the signed candidate in-place. The QA script now verifies the latter transition's actual package version, UID, origin, and paid research and Wisp rarity in both slots after launch. This adds coverage to the established signed build without altering the APK or its production updater. Latest published baseline at investigation was [Android 0.2.201](https://github.com/xariib/Lumenfall/releases/tag/android-1000201), source `8e8d8e5013e19d5846d7d95d77c8d0b676bd5a72`, APK SHA-256 `b7312c8b149e30a7877e2f4550f8a8f93f649d378b79ebaf430c731bfad6b834`.

## Candidate acceptance

Implementation `dfe1cde8ae3d3e2cd8c212bda9a0684217fece60` passed all 11 Ubuntu pre-merge jobs and all 189 stateful scenarios. Seven companion PR workflows and the three dispatch-only migration cases also passed. Two branch-specific Prism workflows were inapplicable. The initial `main-1`, `main-2` and migration runs each hit Chromium startup deadlines prior to a scenario's assertions. The unchanged retries passed. [Ubuntu run and scenario receipts](ubuntu-ci-verification.json)

The disposable combined tree passed 229 focused checks, 117 original unlock checks, 1,399 expanded unlock checks and both defect-control rejections. All 72 original portrait/target/crest samples and the six lighting/crop values match exact PR #86. The matching HTML hash, combined tree SHA, both parent SHAs, toolchain and exact commands are recorded. [Visual verification](rift-visual-verification.json) · [Combined audit](combined-audit-receipt.json)

The [signed Android workflow](https://github.com/xariib/Lumenfall/actions/runs/47216809174) succeeded with publication disabled. It compiled the release with Node 22.23.5, npm 10.9.9, Temurin 17.0.21+2, Gradle and AGP 8.2.1, and compile/target SDK 34. APK 0.2.203 (`1000203`) uses the established signing certificate and `com.lumenfall.app`. The archive upgrade verified native navigation, offline recap and paid study retention. The latest-public upgrade retained UID 10145, origin `https://localhost`, and both saves with paid research level 4 and Ember rarity 5 from 0.2.201. The updater trust and installer cases and normal retail-emulator startup passed. The retail image reported private storage protection and no WebView debugger socket. The downloaded APK checksum matches the receipts and all 33 packaged assets match their repository bytes. [APK and emulator receipt](android-verification.json)

The Windows serial probes provide additional matched-input observations. The recorded snapshot includes the same reduced-motion and offline timeout failures before and after the dependency change. The Windows-only POSIX mode control and the browser transport observations are recorded separately from the Ubuntu results. The signed emulator used Android API 31 and WebView 91 for the in-place upgrade. Physical-phone, exact WebView 60, TalkBack and Play Protect results remain unverified. [Windows behavioral snapshot](windows-behavioral-observation.json) · [Local tooling and command exits](local-tooling-verification.json)

## Integrated acceptance

Owner-approved PR head `bdd0301f26e0116e0d1b770946918091f3525cb6` was merged at `b6f507e4689466c3abd59fbfb050b4b35fd074ab`. The tree is identical to the approved PR tree. Both live audit gates exited 0 with zero findings on the integrated commit. All nine integrated workflows passed, including 11 pre-merge jobs and 189 stateful scenarios. One Chromium startup timeout required an unchanged rerun of the affected shard. [Integrated workflow receipts](integrated-ci-verification.json) · [Lockfile audit](integrated-lock-audit.json) · [Installed audit](integrated-installed-audit.json)

The [integrated signed Android run](https://github.com/xariib/Lumenfall/actions/runs/47229394449) passed with `publish=false`. Android 0.2.204 (1000204) used the established certificate and package `com.lumenfall.app`. Public 0.2.201 upgraded in place with matching UID, `https://localhost` origin, paid research and Wisp rarity in both save slots. The archived upgrade, offline recap, Android Back, updater, retail launch, production security, and exact packaged asset checks passed. Both Android log captures contained zero app crash or ANR matches. Local verification bound the actual artifact hash to the receipts and showed that all 33 web assets match the public APK and integrated source. [Integrated Android receipt](integrated-android-verification.json)

GitHub's updated PR #86 merge tree matches the disposable integration tree exactly. Both audit gates and all visual checks passed again. PR #86 remains a separate draft with its own current-base CI and device acceptance still to complete. [Integrated Rift receipt](integrated-rift-verification.json)

The owner separately approved production release 0.2.205 (1000205) from exact integrated main. The established workflow assigned run 205 and passed the release, dependency, signing, APK and emulator gates on that exact SHA and version. The public tag points to the approved commit. All nine public release assets match the workflow's verified signed artifact, and the anonymous in-app feed serves the matching APK checksum. Physical-device, exact WebView 60 and TalkBack checks remain separate. [Public release](https://github.com/xariib/Lumenfall/releases/tag/android-1000205) · [Signed build](published-build-verification.json) · [Anonymous release verification](publication-verification.json) · [Task checkpoint](../../tasks/ANDROID_DEPENDENCY_SECURITY_001.md)

## Rollback

If rollback is needed, revert through a reviewed follow-up on main. Restoring the original dependency files restores the observed high-severity blocker. Keep the existing gates active and require a passing replacement candidate before APK delivery.
