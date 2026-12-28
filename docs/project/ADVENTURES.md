# Adventures

Open **Adventures** in the top bar. The Rift continues while you play. Your first Daily Boss win pays for an evolution. One Weekly Challenge stage after that gives you enough Fragments for an Iron Anchor. Send a crew to the Forgotten Ruins before closing the game.

## Returning to the game

The welcome screen offers a shortcut to a waiting reward, an affordable upgrade or a challenge. If there is a daily login reward, the shortcut appears on that card. The compass lights up for a new daily encounter or an expedition waiting to be collected.

| Activity | Schedule | What carries over |
| --- | --- | --- |
| Expeditions | 2, 6, 12 or 24 hours | Shards, Motes, Fragments or Sparks respectively. Finished trips wait for collection without expiring. |
| Daily Boss | 90 seconds per attempt | First win per UTC day gives 3 Sparks and 2 Fragments. Replays improve the score with 10 extra points per second left. |
| Weekly Challenge | 20 stages per UTC week | A first clear pays 1 Spark and 1 Fragment per stage. The current stage resets on Monday. |
| World Boss | 60 seconds per attempt | Reach 250 to earn 1 Spark per UTC day. Optionally submit your best daily result toward a weekly group goal of 3,500. |
| Wisp Evolution | Permanent | Five forms and memories per Wisp. Form three adds a combat trait. |
| Artifacts | Permanent | Four unique recipes. An artifact can move freely between Wisps. |
| Story | Permanent | Eight clues open as you win, collect and craft. Solving the puzzle opens the final recipe. |

The roster follows unlocked Wisp recruitment. Up to three crews can travel at once. Each route accepts one crew and each Wisp can travel with one crew. Guides, crew size, equipment and forms change the displayed yield. Dispatch locks in that yield. Rift formations and Adventure battles can still use those Wisps.

The Hollow King, Briar Queen and Glass Moth rotate daily. Weekly rules rotate between three Wisps, double enemy regeneration, abilities only and two squads. For smaller rosters, battles scale to available Wisps. Active combat pauses when the app is hidden. Leaving a fight or restarting ends the attempt without a charge. Fights crossing their UTC reset are free to restart.

## Saves and online play

The optional `adventure` object in `index.html` goes through `normalizeAdventure`, the existing save transaction, recovery slot and backup export. No new login is required. Form and artifact bonuses apply to Adventures. Only expedition Shards and Motes enter the ordinary wallets. Returning to an older client can drop fields it does not recognize. Keep a backup before switching versions.

The Star Eater uses asynchronous co-op. Players who joined the leaderboard can choose to share a hit. The server stores each profile’s best hit for each UTC day. It returns aggregate team progress and the caller’s own score. Sharing again can only raise that day’s result. Removing a profile removes its contributions. Scores come from the client and are capped at 1,000. The group milestone grants no currency.

The Android game and the gameplay test Site use separate realms. The leaderboard Worker requires the existing players schema followed by `services/leaderboard/drizzle/0001_world_boss.sql`. Run `node services/leaderboard/build.mjs` to stage the Worker and both migrations.

## Regression tests

Run from the repository root with Node 24.

```sh
node scripts/ci/validate_source.cjs
node tests/behavioral/adventures.cjs
node tests/behavioral/adventure-battles.cjs
node tests/behavioral/adventure-forge.cjs
node tests/behavioral/world-boss.mjs
node tests/behavioral/leaderboard.mjs
```
