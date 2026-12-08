# Combined Wisp damage

The user asked to “showcase all wisp dmg together” at the top of the Wisps menu. This feature chat owns the roster display, regression checks and delivery.

Baseline main `fa78fa4f`, branch `feature/wisp-total-damage-001`, worktree `C:/lf-wisp-total-damage`. The roster shows individual passive DPS and the Rift already calculates their combined rate using `idleDps`. Benched Wisps contribute zero. Ability bursts and Guardian hits have separate readouts. Baseline Wisp card quick browser test passed 54 checks with Node 24.22.3. Open PRs #63 and #92 do not change the roster.

Acceptance requires a prominent total above the roster, consistent with current Rift passive DPS including Support and Formation bonuses. Keep the existing individual readouts, management controls, combat and saves. Verify the total across lineup and Support changes and at phone widths.

The roster now shares the Rift total and refreshes it with the individual cards using a single Support timestamp. The existing management view hides the roster summary. Changes affect `index.html`, `tests/behavioral/team-progression-ui.cjs`, this checkpoint and project status. No save changes or new rules.

Self-review and local checks passed with Chrome 158.0.8127.36 and Node 24.22.3. The quick Wisp card suite passed all 54 checks before and after the change. The contribution mobile suite passed 818 checks, including independent sums of the individual Wisps in two lineups, a real Tide cast, and roster placement at 320, 390 and 430 pixels with 100% and 200% text. The task context check and diff whitespace check passed.

Next run PR and integrated validation and follow the [Android acceptance procedure](PLAY_PROTECT_NEXT_UPDATE_001.md). Physical-phone acceptance and publication remain pending.

[PR #93](https://github.com/xariib/Lumenfall/pull/93) at `25bfd308` initially failed the offline reference source binding. Ran `node scripts/qa/verify-deeds-offline.cjs --write` with TZ=UTC. All four 28,800-second windows matched the existing full save-state hashes and rewards (378, 320, 321 and 323 kills). Only the source fingerprint in `tests/behavioral/offline-swift-current-golden.json` changed to `63f3ff97c478e7069c2969253df773bee231c242e4ac8a22a1aba9b18c3ad28b`. Next validate the corrected PR.

## Integrated version

[PR #93](https://github.com/xariib/Lumenfall/pull/93) merged into main at `924467d796ea4f34bd3a997c9ce12eeb5470fa20` after all eight PR workflows passed. GitHub's purchase browser initially timed out at startup before its first assertion. The local stationary-purchase suite passed all 496 checks and the CI retry passed. The [320-pixel roster screenshot](../qa/wisp-total-damage-001/roster-320.png) shows the placement on the integrated product source.

Nine integrated workflows and the [unpublished Android candidate build](https://github.com/xariib/Lumenfall/actions/runs/47962361811) are running. No phone was attached through ADB. Retain the signed candidate and verify its package, version, certificate and hash. Record results here on the evidence branch so the scanned candidate can still be promoted from its integrated commit.

The integrated mobile browser suite repeated all 818 checks successfully. Signed candidate 0.2.214 passed emulator upgrade, updater and retail-image launch checks. The [installed roster screenshot](../qa/wisp-total-damage-001/android-roster.png) shows 625.3 DPS above the roster with Ember as the only active Wisp, matching Ember’s card. The downloaded artifact matched the recorded APK hash, package, signer and all 33 expected game assets. [Candidate verification and exact scan hash](../qa/wisp-total-damage-001/android-candidate.json).
