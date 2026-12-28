# Adventures and manual rewards

## Request and baseline

On 28 December 2026 the player requested manual Daily Quest collection and manual Wisp damage lights, all checks green, integration of this work including Adventures into main, and a signed in-game update for phone testing. This supersedes the automatic quest and light selections in [Idle Return](IDLE_RETURN_001.md) and [Automatic Wisp damage light](AUTO_WISP_LIGHT_001.md). Preserve login rewards and existing manual choices.

Main 527e4102 and [Android 0.2.249](https://github.com/xariib/Lumenfall/releases/tag/android-1000249) are the baseline. Continue on [PR #123](https://github.com/xariib/Lumenfall/pull/123) at 2bd8219c, including [Adventures](../project/ADVENTURES.md), the deployed leaderboard and test Site. The initial worktree was clean. Other open PRs concern Swift Recovery, a measurement and Play distribution. They are separate. The [shared UI run](https://github.com/xariib/Lumenfall/actions/runs/52243142803) failed brand geometry and hidden timer suspension. All other applicable checks passed.

## Acceptance

- Daily progress remains automatic. Collect each earned reward once by hand in Deeds. Preserve paid receipts across save, backup and reload. Test insufficient progress, failed saves, repeat taps, offline gains, daily reset and keyboard focus.
- Each formation keeps the chosen damage light across enemies, bosses, offline time and reload. Preserve damage factors, both radio options and active light display. Remove automatic selection.
- Keep the Adventures entrance accessible and stop background timer wakes. Test gameplay through the private Site. Run all applicable PR checks, then all nine integrated workflows and the [signed release procedure](OFFICIAL_IN_GAME_FEED_001.md). Check the public updater metadata, APK checksum and identity.

## Progress

Updated index.html and the corresponding tests under tests/behavioral. Restored Claim and Deeds attention with a day check, durable payout and a rollback on failed writes. Unclaimed rewards expire when the list resets. Kept login rewards and existing claim receipts. Both formations read their saved Wisp light or the original light. Removed the automatic mode and retained both choices. Adjusted the Adventures entrance to preserve title size and moved clock updates into the foreground loop.

Node 24.24.0 passed source validation, the context check, Adventures, battles, forging, World Boss, leaderboard, full game audit with negative controls, Rift light types, support, balance and team progression. The shared layout passed 8,077 checks on 12 profiles in Edge 159. Regenerated the four eight-hour Swift reference states with the one-second oracle on source 50bfcf6f. Kill totals stayed at 378, 657, 616 and 626 with no Ascensions. The reference captures the changed saved state.

Next verify Site interactions and the PR checks, integrate the exact passing version, run the nine main workflows and verify the signed feed update before phone testing. Physical phone acceptance is outstanding.
