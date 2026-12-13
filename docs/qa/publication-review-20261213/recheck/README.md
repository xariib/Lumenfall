# Lumenfall 0.2.239 — Second publication review

**Hold the public release. Use disposable saves for testing until the storage fault is fixed.** I withdraw the numerical ratings from the first review. They implied precision I did not have, especially for save reliability. A passing test count tells us how many assertions passed. It cannot tell us how often players will lose progress or whether they will come back.

This recheck of main [36695532](https://github.com/xariib/Lumenfall/commit/3669553244c8ffa2a8d2c47ba2124bec11379312) challenged the [first review](../../../tasks/PUBLICATION_REVIEW_20261213.md) at the player's request. Same production HTML and release, no game changes. The existing Google Play distribution and privacy findings still apply. The main new results follow in order of player impact.

## 1. A temporary read error can permanently replace valid progress

I seeded the private gameplay Site with two disposable saves at Ember level 21, highest Rift 10 and 887 kills. I made the first read of each save throw once. The reset marker remained readable and writes succeeded. The game [welcomed me as a new player](unreadable-after.png) and wrote level 1, Rift 1 and zero kills to **both slots**. Reloading without any fault still showed the new save.

[The loader](../../../../index.html#L7009) records a failed read as a null payload plus an error. [The new-game branch](../../../../index.html#L7066) checks only the payloads. A missing key and a failed read can therefore have the same outcome. There is also a partial rollback case.

| Isolated test | What survived a clean reload |
| --- | --- |
| Healthy slots | Ember 21 |
| Invalid JSON or empty object in primary, valid recovery | Ember 21 recovered |
| Unsupported newer primary | Newer primary preserved |
| Only primary read throws, recovery deliberately one level older | Ember 20 overwrote a valid 21 |
| Both save reads throw once, writes succeed | Ember 1 in both slots |
| Primary write fails during Empower | Level and funds unchanged |
| Recovery write fails during Empower | Level 22, charged 130 Lumen once, recovery caught up on reload |

This is a fault-injection result. I have no rate for these errors in Android WebView and no evidence of a real player's lost save. The failure requires reads to fail while later writes work. A persistent storage denial is a different case.

**Release test:** Only initialize a new game after both keys are confirmed absent. On an uncertain read preserve both slots, retry, and offer recovery without overwriting an unreadable primary. Rerun the whole matrix after a cold start, including a newer primary with an older recovery. Verify previously earned resources, purchases and the offline time boundary.

## 2. One invisible control change cost 30 Rifts

Starting from the same natural save after the second two-minute visit, I tested three actions. The game had retreated to Farm Rift 9 automatically. Ember was level 21 and Tide was level 6. The next visit began after 7 hours 58 minutes away.

| Action before leaving | Highest Rift reached | Away Lumen | Away Sigils |
| --- | ---: | ---: | ---: |
| Leave the selected Farm button alone | 40 | 188.63K | 6 |
| Tap the already selected Farm button once | 10 | 63.59K | 0 |
| Tap Farm and then Push in simulation | 40 | Same ending wallet as the first case | Not measured |

[Before tapping Farm](farm-before.png) · [After tapping Farm](farm-after.png) · [Automatic return recap](normal-recap.png) · [Manual Farm recap](pinned-recap.png)

The first two results also reproduced through the hosted game's real offline return flow. At both 320 × 520 and 390 × 844, tapping changed the saved retry flag from true to false. The button text, accessible label and pressed state stayed identical. The change survived reload.

This is intentional [manual takeover behavior](../../../../tests/behavioral/progression-pacing.cjs#L64). The design failure is that two visually identical states have radically different consequences. The [handler](../../../../index.html#L15984) and [selection logic](../../../../index.html#L7321) explain the transition. Make automatic retry visible. Give “Stay on this Rift” its own explicit action and make repeat taps on selected Farm harmless. Keep deliberate manual farming available.

There is a second timing effect. From a stalled Rift 10 save I divided one identical hour of absence into separate offline calculations with no active play between them. Twelve five-minute windows earned 33 kills. Fifteen four-minute windows earned **zero**. Each new window restarts the baseline five-minute grace. This protects brief interruptions but can also punish frequent checking. Test repeated short returns before changing the grace period.

## 3. My first simulation wasted 6,111 opportunities to upgrade

The [campaign policy](../../../../tests/behavioral/campaign-pacing-current.cjs#L23) checks an old depth field, sorts by price and stops purchasing if the cheapest candidate fails. At 17m 53s it tried locked Stoneheart with 1,342 Lumen available. Tide cost 375 and Ember cost 391. This repeated across 6,111 simulated seconds with a valid alternative. These are failed choices by the test policy, not player transactions.

I repeated the two-hour run with the actual purchase eligibility function. All other decisions were unchanged. A third run also skipped the first Ascension.

| Strategy | Final Ember / Tide | Highest Rift | Time of last kill |
| --- | --- | ---: | ---: |
| Original | 30 / 15 | 60 | 33m 02s |
| Eligible purchases only | 44 / 29 | 60 | 29m 58s |
| Eligible purchases, no Ascension | 44 / 29 | 60 | 28m 02s |

The original stall is reproducible. It does **not** establish that the boss needs a nerf. The corrected strategy spends more on levels and finishes with zero Wisp Ascendancy study levels versus three previously. It still ignores several systems. At the original wall, switching Tide to Pearl alone failed to clear in five minutes. Five taps per second cleared in roughly 233 seconds with 1,165 simulated attacks. That is a poor fallback for a mostly idle audience.

The more informative test used the player's preferred pattern of three two-minute visits a day. Each visit used ten taps and at most eight cheapest legal Wisp purchases at the start, minute one and minute two. No manual Forge, Lab, Tree or Ascension decisions. I used the game's offline return calculation for every gap.

| Policy after 72 hours | Highest Rift | Total kills |
| --- | ---: | ---: |
| Leave automatic retreats alone | 90 | 7,014 |
| Return to Push on each visit | 90 | 6,933 |
| Return to Push, manually Farm if no kills for 50 seconds at a boss | 60 | 20,542 |

The last policy earned almost three times as many kills while progressing 30 fewer Rifts. Kill count alone would reward the wrong outcome. Track new highest Rift, time without progress, successful returns from Farm and voluntary repeat visits. These are deterministic policies, not human retention measurements.

## 4. Paying for Ember can slow down an active player

I replayed the same first overnight return with Ember alone, buying levels before entering Rift 10. The comparison covers 23 levels and five tapping rates. The table gives simulated time to clear.

| Ember | Tap damage | No taps | 1 tap/s | 5 taps/s | 10 taps/s |
| --- | ---: | ---: | ---: | ---: | ---: |
| Level 3 | 19.60 | No clear in 600s | 84s | 13s | 6.3s |
| Level 21 | 6.41 | 40s | 33s | 19s | 12.6s |

The [opening tap bonus](../../../../index.html#L7911) falls as the highest Wisp level rises. This helps hand combat over to the Wisps. It also means spending 890 Lumen made the fight 46% longer at five taps per second. The guide explains the taper. The purchase screen does not show the loss. Preview both values and test whether players understand it before adjusting the curve.

## 5. Leaving the leaderboard can silently reverse after a network failure

I used the real Site client and intercepted every ranking request with a local simulation of the [service's record and revision rules](../../../../services/leaderboard/worker.mjs#L50). No public profiles or scores changed.

- With a successful deletion response, the profile stayed hidden after reload.
- With deletion completed but the response lost, the client showed a connection error. Reload sent the score again without a new Join action, recreating the simulated profile.
- Reset Save returned the game to Rift 1. The next sync paired the [old Rift 59 record](reset-after.png) with a level 1 Ember build. This follows the lifetime record rule. It makes the current build weak evidence of how the record was earned.

[Leave](../../../../index.html#L15894) records the local opt-out only after receiving confirmation. Save a pending removal locally before sending the request, suppress uploads while pending, retry removal safely and clearly distinguish “sharing stopped” from “server deletion confirmed”. Preserve a clear route to rejoin. Scores remain client-reported. No evidence of actual cheating was found.

## What I would ship first

1. Protect saves and make removal survive a lost response. Keep public sharing off until the player knowingly joins.
2. Expose automatic versus manual Farm and teach the recovery action. Validate the first boss and Ember purchase with uncoached players. A useful check is to ask what the game will do overnight **before** they close it.
3. Verify the Play-specific build on physical phones. Observe the first 24 hours of play and look for progress after the first boss. Do not spend the next iteration on new region art while the same button can mean two different things.

The art critique stands as a preference. Region reuse is visible, but I have no evidence it causes abandonment. I would prioritize compact-screen text and missing state cues. During 45 tab changes in three browser runs all requested tabs activated. One run recorded a 150 ms frame gap. That is a reason to measure on hardware, not an Android performance verdict.

## Reproduction and limits

[Browser observations](browser.json) · [Campaign and idle branches](progression.json) · [Rift 10 timing grid](tap.json) · [Additional regression results](checks.json)

All five additional suites passed on Node 24.24.0, including the offline catch-up and Farm intent tests. The browser probes covered 17 disposable profiles. The existing Farm test asserts that a manual selection cancels retry. It does not assert that a player can tell whether retry is active.

Chrome 158 with disposable profiles on the private ChatGPT gameplay Site. Production HTML matched the reviewed source after excluding the hosting insertion. The read tests injected one error per specified key, then restored ordinary reads. The write tests failed only the named slot until reload. No Android emulator, real-player changes, network attacks or production edits. The Node tests used the production game through the existing Forge harness, exposing the actions to the driver. Timings are simulated, and the five-minute multi-tap probes grouped taps by second. The separate Rift 10 grid spaces attacks evenly. Each grid row records the target Ember level, damage, rounded remaining balance and seconds to clear at each input rate. Null means no clear within ten minutes.

The first two policies in the overnight comparison use identical deterministic snapshots except for the automatic retry flag. Real browser time can shift kills by one. The third is a simulation control. In the 72-hour test, the 50-second check occurs at minute one after ten initial taps. The results describe these choices only. This is self-review. It does not certify crash rates, storage reliability across Android versions, competitive integrity, monetization or retention.
