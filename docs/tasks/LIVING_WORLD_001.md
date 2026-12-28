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
