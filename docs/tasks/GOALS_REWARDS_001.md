# Goals and Rewards · Android 0.2.252

## Request and baseline

On 28 December 2026 the player requested the eight improvements proposed after [0.2.251](ADVENTURES_MANUAL_001.md). Give players a specific upgrade to look forward to tonight. Keep manual decisions, fixed rewards and progress through days away.

Clean main e5dfb850, last signed release 0.2.251. Isolated branch feature/goals-rewards-001. PR 95 shares index.html for unrelated Lab pacing, 63 touches Android tooling for Play and 92 measures progression. Keep those separate. Node 24.24.0 passed source validation, Adventures, Adventure battles and World Boss at baseline. The official build run number is currently 251.

## Acceptance

- Daily and weekly milestones with deterministic, manual collection. A persistent personal target shows its price, gap and a practical next action. World Boss progress awards participating players once per milestone.
- Expeditions remember crews and can be sent again by hand. Optional Android reminders respect consent, toggles, cancellation and timing. Show damage contributions, before and after comparisons and a more useful return summary. Display consistent countdowns without changing existing reset times.
- Preserve saves, accessibility, WebView 60 and offline parity. Test through the private Site. Run applicable PR checks, integrate, verify nine main workflows and follow the [signed release procedure](OFFICIAL_IN_GAME_FEED_001.md).

## Progress

Implemented the eight changes in index.html. Adventures → Goals & rewards tracks a pinned form or artifact, its cost and remaining gap. The welcome summary and shortcut use the same target. Team damage shows live passive shares, next Empower estimates and casts. Individual Wisp light choices show a manual DPS comparison.

Collect any two daily goals for 1 Spark and any three weekly goals for 3 Sparks and 2 Fragments. Counters roll with Adventures at UTC midnight, weeks on Mondays. Existing Daily Quests keep local midnight. The Star Eater uses personal daily bests for the week, or a higher same-week synced group total after 250 personal damage. Each threshold of 500, 1,750 and 3,500 pays once on manual claim. No new uploads or account are required. Crew presets persist and collection with redispatch is one saved transaction. Moonlit Isle opens on UTC weekends and its four-hour trips still pay after closing.

Android local reminders use a Capacitor plugin, a non-exported receiver and an optional permission. Schedule only the next selected expedition, study and daily reset when leaving. Returning cancels outstanding reminders. Delivery may be delayed by Android. The verifier admits the notification permission only with that private receiver. Existing Android checks remain in place.

Node 24.24.0 passed source validation, Adventures, battles, forging, World Boss, leaderboard, game audit, Rift light types, Android recap and updater tests. The new goals test covers payouts, backup, failed writes, clock changes, stale claims, weekend payouts, manual previews and a simulated reminder bridge. It caught an uncredited weekend reward, now corrected. All four eight-hour reference states were unchanged after regeneration. Native trust and build configuration passed with JDK 21, as did Android manifest and Play controls. Added the goals and Adventure suites to pre-merge validation.

[PR #124](https://github.com/xariib/Lumenfall/pull/124) first ran at 2913d38. The Play candidate compiled. The updater-only browser timed out on startup because the new plugin lookup assumed a complete native bridge. Added guards for absent and partial reminder APIs. The original updater browser test passed unchanged at 320px with enlarged text and 390px, including install, cancellation and retry.

The private Site package passed touch tests at 320, 390 and 430px. A player pinned Blazing Ember, earned the final Spark, evolved, collected Star Eater rewards, sent the same crew again and reloaded. A separate fresh run won the Daily Boss and retained the evolution. The in-memory test realm verified opted-in submissions.

At 88420311 the original updater browser test passed on GitHub. Lab ran into a Chrome connection timeout before any assertions. A six-hour simulated return secured Infernal Ember and retained the purchase after reload. It revealed a one-minute rounding difference between the pinned forecast and route tile. Unified expedition countdowns, including the final seconds, and added coverage. The updated guide is [Adventures](../project/ADVENTURES.md).

At 6f5a1072 the browser protected-state check for quest claims expected no Adventure record on an untouched save. The new requirement credits one daily and one weekly action. The regression now specifies the complete initial record independently and checks exactly those two increments alongside all original protected fields and both save slots. All 1,273 local checks passed, and both deliberately broken controls failed for the expected reasons.

## Publication

[PR #124](https://github.com/xariib/Lumenfall/pull/124) passed all nine applicable workflows on eb0a3ec2. Both Prism workflows were inapplicable. GitHub integrated the identical tree at [79091d3e](https://github.com/xariib/Lumenfall/commit/79091d3e8c084ae2e6dc4e3e130b11a4100920e3). All nine main workflows and the signed Android release checks passed. The first release attempt passed the legacy save upgrade. The test image then resolved api.github.com to loopback and could not reach the public feed, while the host returned HTTP 200. The same release was retried without changes to the commit or checks. [Evidence and run links](../qa/goals-rewards-001/delivery.json).

[Private Site version 51](https://lumenfall-gameplay-test.xarib.chatgpt.site/adventures/?v=2a8f5f02) deployed successfully. Local touch input on the published files covered three phone widths, consent controls with a simulated native bridge and a six-hour offline return. The [pinned goal](../qa/goals-rewards-001/plan.png) and expedition now agree on the time. The [welcome shortcut](../qa/goals-rewards-001/return.png) led to collection. Infernal Ember and the remaining 3 Sparks persisted after reload. [Gameplay evidence](../qa/goals-rewards-001/gameplay.json).

[Android 0.2.252](https://github.com/xariib/Lumenfall/releases/tag/android-1000252) is available via Settings → App updates → Check for updates. Downloaded through the public feed and checked the package, established certificate receipt, version, SHA-256, notification permission and 48 exact assets. The automated upgrade from 0.2.251 retained both save slots. [Signed workflow](https://github.com/xariib/Lumenfall/actions/runs/52276920848).

Published for phone testing. Physical delivery timing remains open. On Android enable a single reminder in Goals & rewards, leave the game with an active expedition or Lab project and check for the notification after it finishes.
