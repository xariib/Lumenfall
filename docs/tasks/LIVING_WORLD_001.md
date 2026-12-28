# LIVING_WORLD_001 ? one combined update

Owner Codex in this chat. User requested all of the proposed 0.2.253 through 0.2.255 in one release. Start from main 98da516 and signed 0.2.252, branch feature/living-world-001. Preserve saves, manual purchases/claims/lights, Rift balance, existing scores, Android identity and gates. No new rules.

Acceptance includes permanent Abyss, specialization and artifact builds, phased bosses with feedback, team tools, Sanctuary, visual progression and collection, paired Wisps, return comparisons, history, four rotating events and chapters, evolving co-op boss and community objectives. Test migrations and progression in Node and gameplay on ChatGPT Sites, integrate, verify gates and publish one signed 0.2.255 update via official feed.

In progress. Next check baseline and Adventure save, combat and presentation.

## Implementation checkpoint

Baseline Node 24.24.0 passed adventures, adventure-forge, adventure-battles and goals-rewards. No observed baseline failures. Open work #95 touches different progression logic in index.html. #92 and #63 remain separate. The combined build uses the established Android run number and release workflow, with no intermediate live versions.

Changed index.html, the encounter harness, tests/behavioral/living-world.cjs and pre-merge validation. The optional adventure.realm record holds durable unlocks, boss records, paths, temper levels, A/B teams, pairs, cosmetics and chapter progress. Rolls back in the same transaction as the reward. A previous 1,000 or paid weekly group goal still counts when upgrading. Existing crew and Rift saves keep their values. Ascendant battles stay solo so they cannot inflate submitted scores. Returning events preserve unfinished stages and reopen finished chapters with earned appearances intact. See [player guide](../project/ADVENTURES.md).

Local Node runs passed all four existing suites, source validation, startup (72 checks, 209 save boots) and living-world. The latter clears floors 1 through 101 with a prepared late-game team, exercises every path, all four combinations, four rotations, duplicate and failed writes, save reload, export and Ascension. Self-review only. Phone layout and offline comparison in progress. Next run GitHub integration gates, then signed APK checks and feed verification.

Offline one-second reference regenerated. All four phase totals and state hashes match 0.2.252, only the source receipt changed. [Touch checks](../qa/living-world-001/touch.json) on the private Site checkout passed 320, 390 and 430px, including reduced motion, squad save, artifact purchase, combat, victory, next floor and reload in temporary Edge profiles. See [Sanctuary](../qa/living-world-001/390-town.png) and [combat](../qa/living-world-001/320-fight.png). No physical device play claimed. Next verify CI.

## Mastery correction

Self-review of the late-game screenshot after 1db0cd9 found that the open squad picker retained pre-purchase power. Both displayed power and deployed units now use current mastery. Added an immediate-deployment test, distinct wardrobe silhouettes and a battle timeline. Updated the independent offline source receipt after verifying identical phases again. All five Adventure suites, startup and source checks passed. Both early and late-game touch checks passed at each width on SHA-256 672fc4fe57f12afdabbaa2733ca12a5448402f6ef8a86b3f0a58c4bd75f2c962. [Late-game results](../qa/living-world-001/late.json) cover temper 10, path selection, [mastery](../qa/living-world-001/320-mastery.png), wardrobe and reload. [Private Site v53](https://lumenfall-gameplay-test.xarib.chatgpt.site/adventures/?v=fa21357c) deployed from the tested files. Next verify [PR #125](https://github.com/xariib/Lumenfall/pull/125) and integrated main.

## Delivered on 28 December 2026

[PR #125](https://github.com/xariib/Lumenfall/pull/125) passed all nine applicable workflows on 8dcbce6e and merged into [8c7a57b6](https://github.com/xariib/Lumenfall/commit/8c7a57b64ecc64976f2cbf948670f2cd0cd93f75) with the identical tree. Two Prism workflows were inapplicable. Linux Wisp scroll initially timed out at Browser.getVersion before any assertions. Rerunning the failed job passed on the same input. All nine integrated workflows and the release gate passed on main. Repeated the local Adventure suites and startup, context and source checks there.

Build 253 verified the signed package and assets. Build 254 verified the upgrade path and production launch. Neither was published. The first 255 runner stalled in checkout and was cancelled before signing. [Attempt two](https://github.com/xariib/Lumenfall/actions/runs/52293005536/attempts/2) ran the same checks and published [0.2.255](https://github.com/xariib/Lumenfall/releases/tag/android-1000255). Verified the public feed, APK digest, established signing certificate receipt, com.lumenfall.app, all 48 packaged assets, Android security and updater receipts. The automated 0.2.252 to 0.2.255 upgrade retained both save slots. [Run links and receipt](../qa/living-world-001/delivery.json).

Delivered for phone testing. Gameplay testing used the Sites build in temporary touch profiles. Android upgrade and production launch verification used the release workflow. No physical phone test or long-term player data. Next play the first Abyss guardian on a real save to assess pacing. No further build pending.
