# ANDROID_DEPENDENCY_SECURITY_001 — Android dependency audit and build

**Status:** Security and signed emulator acceptance passed on the implementation commit. [Draft PR #87](https://github.com/xariib/Lumenfall/pull/87) is open for owner approval after the evidence-only update completes PR checks.

## Requirements and scope

Restore the existing Android dependency audit gates with the smallest compatible change. Identify current advisories and compare the prior local and GitHub reports. Retain the Capacitor 6 runtime, Android identity, signing, SDK and release configuration where possible, and preserve gameplay, assets, both save slots and updater behavior. Run the existing security and behavioral suites, repeat PR #86 acceptance on a disposable combined tree, and verify an unpublished signed Android build and upgrade where the secure environment permits.

The owner authorized an isolated branch, tests, unpublished builds, branch push and a separate draft PR. Merge, major Capacitor migration, and publication require separate owner approval. PR #86 remains independent. Keep all existing checks and thresholds.

## Baseline

Main `975640057ee9cebe791fc7c65b6ea388913d648c`; branch `fix/android-dependency-security`, worktree `C:/lf-android-dependency-security`. [PR #86](https://github.com/xariib/Lumenfall/pull/86) is open and draft at `a7b7b973b9324c7f47e7b30b916bf09802e32c2a`, with no dependency overlap. [Its December 2 CI job](https://github.com/xariib/Lumenfall/actions/runs/46975974936/job/143803402246) passed the APK security regression script and failed the lockfile audit. The original workspace is on an unrelated branch and has local work; it remains untouched.

## Remediation and evidence

- Refresh the existing tar override from 7.5.22 to 8.0.5. Scope glob 14.0.6 to rimraf 4.4.1. npm resolves minimatch 11.0.10. Preserve the Capacitor 6 runtime, CLI, plugins and existing tar compatibility wrapper.
- Extend the established signed emulator updater check to verify paid progression in both save slots after the tested device upgrades from the official APK to the unpublished candidate. This changes only the QA script.
- npm 11.17.0 reported four moderate and one high on main, while npm 10.9.9 reported three moderate and two high on the same lockfile. Both npm versions report zero findings after remediation. The npm 11 lockfile and installed high gates and the npm 10 Android installed gate exit 0. [Advisories, alternatives, hashes, raw audits and rollback](../qa/android-dependency-security-001/README.md)
- APK security, identity self-test, negative recap, updater browser/controller and JDK 17 trust-policy checks passed locally. Windows tooling fails the same POSIX mode check on main and the candidate. Verify that suite on Ubuntu CI. Android project generation and synchronization pass on Node 22.23.5 and npm 10.9.9. The generated wrapper is Gradle 8.2.1, with min SDK 22 and compile/target SDK 34.

## Review candidate

Implementation commit `dfe1cde8ae3d3e2cd8c212bda9a0684217fece60` is pushed to the isolated branch. [Pre-merge workflow](https://github.com/xariib/Lumenfall/actions/runs/47212272051) attempt 2 passed all 11 jobs and all 189 stateful scenarios. The Ubuntu Android audit, APK identity and full tooling steps passed. First-attempt shards `main-1` and `main-2` each hit a Chromium `Browser.getVersion` deadline before any assertions in one scenario. The two jobs and downstream aggregate passed on retry with their original assertions and deadlines. All seven applicable companion PR workflows passed. [Migration validation](https://github.com/xariib/Lumenfall/actions/runs/47212338989) passed all three jobs on attempt 2 after its first Chromium startup timeout. [Ubuntu verification](../qa/android-dependency-security-001/ubuntu-ci-verification.json)

[Unpublished Android build](https://github.com/xariib/Lumenfall/actions/runs/47216809174) passed with explicit `publish=false` on the exact implementation commit above. The established certificate, package `com.lumenfall.app` and version `0.2.203` (1000203) were verified. The API 31 emulator kept the same Android UID, both save slots, paid research and Wisp rarity through the `0.2.201` → `0.2.203` in-place upgrade. The archived upgrade, offline recap, native Back, updater tamper/permission controls and normal retail launch also passed. Locally rechecked the downloaded APK hash and all 33 packaged assets. [Signed build verification](../qa/android-dependency-security-001/android-verification.json)

The PR #86 rehearsal is local commit `f762fd470c53426e0559e47f495957535a8a8149` with tree `b23e98e92c9df050dcddf6430721499fe14cc5e6`. Its 229 focused measurements match PR #86 exactly, including all 72 portrait/target/crest combinations and six regional lighting/crop values. Both dependency gates, the original 117-check unlock run and its 1,399-check expansion passed. Two visual defect controls rejected their mutations. The combined commit is local only. [Matched browser verification](../qa/android-dependency-security-001/rift-visual-verification.json)

The supplemental Windows serial runs use the same staged source hash. The snapshot records shared reduced-motion, timing and other Windows results, and the candidate's browser teardown timeout in the Forge check. The existing CDP pipe passed the three affected `upgrade-identity-ui` profiles with explicit media emulation. Ubuntu completed the full required suite and all 189 scenarios. Raw local logs, probes and receipts are under `C:/lf-tools/android-dependency-security-001`. [Windows snapshot](../qa/android-dependency-security-001/windows-behavioral-observation.json) · [Local tool verification](../qa/android-dependency-security-001/local-tooling-verification.json)

## Validation commands

From the repository root, stage `index.html`, `fonts/` and `branding/` into `mobile/www` as documented in [Codex Start](../project/CODEX_START.md).

```bash
node scripts/codex/check_context.cjs --task docs/tasks/ANDROID_DEPENDENCY_SECURITY_001.md
npm ci --prefix mobile --no-audit --no-fund
npm ls --prefix mobile --all
npm audit --prefix mobile --package-lock-only --json
npm audit --prefix mobile --package-lock-only --audit-level=high
npm audit --prefix mobile --audit-level=high --json
node tests/tooling/apk-security.cjs
node tests/tooling/run.cjs
node scripts/verify_apk_identity.cjs --self-test
node tests/behavioral/run.cjs --web-root mobile/www
```

Repeat `rift-visual-polish.cjs` and `rift-visual-unlocks.cjs` against staged `mobile/www/index.html` on a disposable tree containing exact PR #86 and the remediation. Verify the lockfile and installed audits on this tree. Use the existing PR workflows, the dispatch-only migration validation, and `build-android.yml` exclusively with `publish=false`. The latest published version at baseline is Android 0.2.201.

## Next action

Confirm draft PR checks on the evidence commit and request approval to merge the exact reviewed PR head. Physical-device, exact WebView 60, and TalkBack checks remain open. PR #86 can continue its own remaining acceptance after the dependency remediation is integrated. APK publication requires separate approval after integrated-commit verification.
