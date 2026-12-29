# One level per Android Back action

The player wants Android Back to dismiss the foremost window or return one
level at a time and to leave the app only at the main menus. Follow up the
published [0.2.266](REASON_TO_RETURN_001.md) with the next signed feed build.
Preserve saves, gameplay and the existing [Wisp return path](FORGE_PROGRESS_AND_ANDROID_BACK_001.md).

Baseline main f1abc81, branch feature/android-one-back-001. PR 63 targets a
separate Play build and touches CI, with no pending edits to this Back handler.
PRs 92 and 95 cover unrelated progression. No local product edits.
The native handler drops another press during a WebView callback and delegates
even when the page is unavailable. The game returns false for startup, update
dialogs and several open windows. Verify at each depth, including repeated
Back, protected work, return to a parent and explicit root exit.
Next step is to check the UI paths, add coverage, then run the
[release procedure](OFFICIAL_IN_GAME_FEED_001.md) after integration checks.

## Implementation and local checks

Only Rift, Wisps roster, Workshop Forge, Ascend and Deeds can return control
to Android. Formation returns to the roster, Lab to Forge and Comets to Deeds.
The existing Wisp return paths, Lab catalogue, confirmation and speed editor
keep their own handlers. index.html handles the top overlay before its parent,
including the intro, tutorial steps, login and offline receipts, farm options,
Settings pages and cancellations. The mandatory update and loading screen
consume Back. The login and offline windows display already committed rewards.
Back does not claim quests.

The leaderboard steps out of a leave prompt, profile, requests, friends and
standings. Adventures follows the actual page history, including direct entry
from Deeds, recipe selection, ceremony and pause before leaving combat.
Persistent inline upgrade groups and ordinary filters remain preferences.
The native GameBackNavigation.java serializes pending presses. It delegates
only on the explicit root response, discarding missing results and stale
requests after loss of focus.

Extended the existing CI tests in tests/behavioral/app-update-browser.cjs
and tests/tooling/app-update-policy.cjs with android-one-back.cjs and
GameBackNavigationTest.java. Local Java 21 passed the generated registration,
trust, quiet hours and queued Back tests. Node 24 passed the full audit (427),
startup (72), update controller, source validation, return goals, copy review,
quest draws, adventures, battle, world and save regressions. The browser
passed at 320×568 (100% and 200% text) and 390×844, including the mandatory
gate. scripts/ci/android-upgrade.cjs and verify_upgrade_receipt.cjs require
two real Back keys on the installed build after the Wisp roster check.
Next is to finish the touch pass, integrate and verify the release.

## Candidate

HTML SHA-256 `32c3cdba783ae4705d3460bc665da3bd6420f5f4b9ef1371fd60e6d60f8d279d`. Only the source hash changed in the
offline Swift golden after regeneration. The repository migration tests
accepted the complete receipt and rejected the missing Settings step. The
sparse checkout needed four historical fixtures restored from pinned Git
objects. No historical content changed.

[Touch evidence](../qa/android-one-back-001/touch.json) covers the exact
[private preview v65](https://lumenfall-gameplay-test.xarib.chatgpt.site/adventures/?v=692a2e59) files. All 105 taps
and 100 Back decisions passed at 320, 390 and 430 pixels with isolated
profiles and test leaderboard data. A simulated next day covered both
notices. The first test script read child geometry in a closed disclosure
and expected Training Arena to skip Training Dummy. Correcting those two
test expectations and rerunning produced zero runtime or layout issues.
Self-reviewed changes. Pending PR checks, exact main validation, signed
upgrade and public feed verification. Physical phone testing remains open.

## PR 133 correction

The first PR run caught three control regressions. Escape left the inline
Lab selector and reopened Settings from the tutorial. The on-screen Settings
arrow stayed in Save Backup while confirmation was pending. Restored all
three existing contracts. Only Android Back performs the new step out of
tutorial and cancellation within Backup. Added coverage for Escape followed
by Android Back in the same Lab. No checks were relaxed. The first local
repeat passed the in-page focus assertions but exceeded the Edge shutdown
deadline under load. Repeated the full touch and update browser checks and
regenerated the offline golden against the corrected HTML above. Only the
source hash changed. Next check the corrected PR and exact merge commit.
