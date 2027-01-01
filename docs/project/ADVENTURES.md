# Adventures

Open **Adventures** in the top bar. The Rift continues while you play. Your first Daily Boss win pays for an evolution. One Weekly Challenge stage after that gives you enough Fragments for an Iron Anchor. Send a crew to the Forgotten Ruins before closing the game.

## Choosing the next visit

Open **Today → Expeditions** with an unfinished pinned form or artifact to select an available route for Sparks or Fragments. Each Wisp shows its contribution including guide, form and gear bonuses. **Use best crew** previews the highest rounded payout for that route. **Use fewer Wisps** offers the same haul with a smaller team when possible. **Undo crew change** restores your previous selection. Only **Depart** sends the crew and remembers the selection.

When at least two crews have returned, **Collect all** shows their locked rewards and credits them together. The crews stay free. Individual collection and **Collect & send again** remain available. A crew that is still away continues its expedition.

Under **Today → Goals & rewards**, each activity has one destination. Its daily and weekly counters can advance together. Claim each reward separately. A pinned Wisp form or artifact accounts for returning crews in the Daily Boss estimate. **Preview crew** selects a route and shows the actual yield of the available or remembered crew. Review the lineup before sending it. A completed expedition waits for collection.

Under **Wisps → Wisp stories**, open the story from an evolution or browse the pairs. A missing partner shows the Rift and any other requirements. Preparing the pair opens an editable Abyss squad. Cast the partners consecutively within three seconds. All links share an eight-second recharge. Finish the battle to save the links. At three links read the next chapter. At ten links and form three read each Wisp’s ending. Completing both reveals the shared afterword.

Under **Combat → Practice & drills**, try one mechanic or expand **Star atlas · mixed drills**. Each of the four patterns follows the corresponding guardian, with phases at 10, 22, 34 and 46 seconds. Cast in the first second for Perfect. The report offers practice for the first missed phase. Training is free and does not award links or loot.

## Returning to the game

After an hour away, a painted sunrise marks your return. Compare time away with time in combat when you exceed the 12-hour combat limit. Your receipt includes enemies defeated, bosses and any Motes used for Lab speed boosts. Lab research can continue beyond 12 hours while resources last. Continue plays a short harp cue if effects are enabled.

The welcome screen offers a shortcut to a waiting reward, an affordable upgrade or a challenge. If there is a daily login reward, the shortcut appears on that card. The compass lights up for a new daily encounter or an expedition waiting to be collected.

### Plan your next visit

In Settings → How to Play, steps 2 and 3 explain the first evolution and the Star journal. Claim a Daily Quest in Deeds to earn the day's star. Saved stars wait for you. Form 2 evolves a Wisp. Form 3 awakens its additional ability.

Before a fight, fill the squad and open **Compare & save squads**. The signed differences compare each saved squad with your selection. Passive damage per second and the sum of one base cast per Wisp include gear sets. The live Hold and Cast hints also account for the opening and Wisp traits. A gold line warns of a phase change. The text remains visible with motion and sound off.

Open **Goals & rewards** and choose a Wisp form or an unlocked artifact recipe. Tap **Pin as goal**. The compass screen and welcome summary show what you have, what you need and how to get there. With 5 of 8 Sparks for Infernal Ember, a crew carrying 6 Sparks home in six hours makes that evolution possible tonight. Collect its reward and choose Evolve. Purchases and light changes remain manual.

- Finish any two daily activities to claim 1 Spark. Choose a Daily Boss victory, a collected expedition, a Daily Quest claim or a manual Forge purchase or new paid Lab study.
- Finish three weekly categories to claim 3 Sparks and 2 Fragments. The targets are three daily victories, four collected trips, three Daily Quest claims, two workshop actions or five stage clears.
- Daily Quests in Deeds reset at local midnight. Adventure goals and bosses reset at UTC midnight. The weekly reset is Monday. Claim completed goals before their countdown ends. Missing a day never removes a form, artifact or pin.
- In the Android app, **Goals & rewards → Phone reminders** lets you select crew returns, Lab completions and the next Daily Boss. Each category is off by default. Leaving schedules its next event. Returning clears pending reminders. These are local, approximate times. Reopen after restarting the phone to schedule again.
- **Party damage** shows passive DPS by Wisp with casts and Support listed separately. Next Empower estimates hold current effects fixed. The light controls in Wisps → Upgrades compare both options against the current enemy.

| Activity | Schedule | What carries over |
| --- | --- | --- |
| Expeditions | 2, 6, 12 or 24 hours | Shards, Motes, Fragments or Sparks respectively. Finished trips wait for collection without expiring. |
| Daily Boss | 90 seconds per attempt | First win per UTC day gives 3 Sparks and 2 Fragments. Replays improve the score with 10 extra points per second left. |
| Weekly Challenge | 20 stages per UTC week | A first clear pays 1 Spark and 1 Fragment per stage. The current stage resets on Monday. |
| World Boss | 60 seconds per attempt | Reach 250 to earn 1 Spark per UTC day. Optionally submit your best daily result toward a weekly group goal of 3,500. |
| Wisp Evolution | Permanent | Five forms and memories per Wisp. Form three adds a combat trait. |
| Artifacts | Permanent | Five recipes and an Abyss reward. An artifact can move freely between Wisps. |
| Story | Permanent | Eight clues open as you win, collect and craft. Solving the puzzle opens the Bell recipe. |

The roster follows unlocked Wisp recruitment. Up to three crews can travel at once. Each route accepts one crew and each Wisp can travel with one crew. Guides, crew size, equipment and forms change the displayed yield. Dispatch locks in that yield. Rift formations and Adventure battles can still use those Wisps.

Each route remembers its last crew when those Wisps are free. **Collect & send again** credits the previous reward and sends the same crew at the displayed new yield in one save. Moonlit Isle opens on Saturday and Sunday UTC for four-hour Fragment trips. If it closes during the journey you can still collect.

The Hollow King, Briar Queen and Glass Moth rotate daily. Weekly rules rotate between three Wisps, double enemy regeneration, abilities only and two squads. For smaller rosters, battles scale to available Wisps. Active combat pauses when the app is hidden. Leaving a fight or restarting ends the attempt without a charge. Fights crossing their UTC reset are free to restart.

## Saves and online play

The optional `adventure` object in `index.html` goes through `normalizeAdventure`, the existing save transaction, recovery slot and backup export. No new login is required. Form and artifact bonuses apply to Adventures. Only expedition Shards and Motes enter the ordinary wallets. Returning to an older client can drop fields it does not recognize. Keep a backup before switching versions.

The Star Eater uses asynchronous co-op. Players who joined the leaderboard can choose to share a hit. The server stores each profile’s best hit for each UTC day. It returns aggregate team progress and the caller’s own score. Sharing again can only raise that day’s result. Removing a profile removes its contributions. Scores come from the client and are capped at 1,000.

Your best damage each day adds to a personal weekly total. Once you reach 250 personal damage this week, you can also use the higher synced group score. The scores never stack. Check **World Boss → See group progress** to sync. Claim each threshold once per week. At 500 you get 1 Fragment, at 1,750 you get 1 Spark and 1 Fragment, and at 3,500 you get 2 Sparks and 2 Fragments. All three are available solo.

The Android game and the gameplay test Site use separate realms. The leaderboard Worker requires the existing players schema followed by `services/leaderboard/drizzle/0001_world_boss.sql`. Run `node services/leaderboard/build.mjs` to stage the Worker and both migrations.

## Regression tests

Run from the repository root with Node 24.

```sh
node scripts/ci/validate_source.cjs
node tests/behavioral/adventures.cjs
node tests/behavioral/goals-rewards.cjs
node tests/behavioral/adventure-battles.cjs
node tests/behavioral/adventure-forge.cjs
node tests/behavioral/world-boss.mjs
node tests/behavioral/leaderboard.mjs
```

## Living world

**Abyss descent** is separate from the 12-hour expedition. Resume the next undefeated floor whenever you like. A floor gives 1 Fragment or 5 on a guardian floor. Every fifth floor has two armor plates. Cast twice to remove them. At half health these foes enrage and recover another 4 HP per second. Every tenth floor is a guardian.

| Clear | Permanent unlock |
| --- | --- |
| 10 | Night Fang, a unique ability artifact |
| 25 | Corrupted crest and the last combat requirement for the Sanctuary |
| 50 | Choose and freely change one of three paths for each final-form Wisp in Wisp Evolution |
| 100 | Legendary crest and 10-Spark mastery ranks for +1% power in Abyss and ascendant battles |
| Beyond 100 | 1 Spark and +0.5% Abyss power per new clear |

**Artifacts** include the Tidal Lens for 18 Fragments. Each owned artifact has ten temper levels. Pay 4 times the next level in Fragments to add two percentage points to the main effect. Levels 5 and 10 also multiply passive and ability damage respectively by 1.08. Equip both pieces of a set on the active squad for Dawn (Anchor + Bell), Orbit (Star + Sandglass) or Deep (Fang + Lens).

**Compare & save squads** on the battle screen keeps A and B per encounter family for single-squad battles. A starts selected if it fits. Link two consecutive casts within three seconds with Ember and Gale, Tide and Stone, Void and Aurora, or Thorn and Titan. The combination needs eight seconds to recharge. Finish the battle to keep the memory. At ten links the combination deals 25% more damage.

**Sanctuary** grows when you craft, send crews, solve the Bell puzzle and progress through the Abyss. The last restoration requires the puzzle, ten collected trips and floor 25. The three weekly Star Eater thresholds light the sky and the last one unlocks the Star mantle. Beat the Star Eater with 1,000 to challenge its ascendant forms. These extra fights award 3 Sparks and 5 Fragments per win and never change shared damage.

**Living world** rotates every 28 UTC days. Each of four chapters has six battles, three story passages and a crest. Each clear awards 2 Sparks and 3 Fragments. On a chapter’s return, incomplete progress resumes and a completed chapter can be played again. Earned crests and stories stay in Collection. Progress compares recorded snapshots for the last day, week and month when enough history exists.

Run the additional regression with Node 24 using `node tests/behavioral/living-world.cjs`.

## The Awakening · 0.2.256

In Adventures, **Map** shows upcoming floors and your last 1,000 recorded floor times. Clear floor 10 to enter the weekly guardian race. The first victory each UTC week pays 2 Sparks. A faster win updates the time. Replays with original rules can improve your floor time. Modified rematches and the 30-second training dummy give no rewards or progress. The battle report shows damage before regeneration and overkill. In regular battles, each pair pays 2 Fragments once on reaching ten combinations, or on its next link if you already reached ten before this update.

**Pins** tracks three goals alongside the existing journey pin. **Profile** combines Rift, collection and achievement progress. Choose a title and up to three Wisps. Sharing these, your crest and Abyss floor requires leaderboard membership and a separate opt-in on this device. The public build updates on sync. Other settings, journal entries and practice statistics stay local.

Visit **Sanctuary** to open buildings, see returning crews or read the five latest expedition memories. The day and night scene follows local time. Collection shows unlocked Wisp forms. Artifacts lets you filter and compare equipment before choosing a recipe.

From 0.2.257, **Settings → Game sound** is on by default. Switch it off to mute all channels on this device. **Settings → Sound & visuals** controls music, sound effects and ambience across the whole game. You can adjust your mix even while muted. Music and effects start at 50%, ambience at 25%. A 0.2.256 save with all three levels at zero receives these defaults once because that version also stored zeroes for untouched settings. Existing mixes with any nonzero channel are preserved. Hiding the game pauses audio.

In 0.2.261, **Settings → Sound & visuals** also contains scene detail, animation rate and reduced motion. All eight Wisps use their original Rift portraits at every detail level, including Evolution and Collection. Crests mark the five forms and equipped relics keep their symbols. The scene rate setting affects decorative animation only. Low detail uses vector art and removes weather and decorative motion. Reduced motion also follows the system setting.

Run `node tests/behavioral/awakening.cjs` for saves, practice, mastery and limits.

## The Return, Living Rift and Challenge · 0.2.260

**Welcome back.** After time away, scroll through your main pin and up to three extra goals. Tap one for its next step or open the map to see the next unlock. You still choose when to collect rewards or spend anything. Finish any pending daily reward prompt or paused battle before following a shortcut.

**Rift.** After your first interaction, music follows you between the Rift, Adventures and battles. The same sound switch controls all scenes. Each region has its own moving sky. Boss arrivals and extra cast effects follow the animation and reduced-motion preferences.

**Sanctuary.** Check the restoration works to see what the next building needs. Each recruited Wisp has a story. Finish three paired casts in regular battles to open the second chapter. Ten paired casts and form 3 unlock the ending. The matching relic symbol appears on equipped Wisp portraits. Select an artifact to compare passive damage, cast damage and recharge bonuses, including tempering.

**Map.** The weekly race rotates among cleared guardian floors 10, 20, 30, 50 and 100. The first victory fixes the course for that week. Race records compare the same floor and modifier. Existing weekly wins keep their floor 10 result. Your first winning week also unlocks the Sunburst frame. Retries can improve records without repeating the weekly payout. After a loss, the report estimates the extra damage per second needed and suggests a change to timing or equipment.

**Star atlas.** Clear floors 125, 150, 175 and 200 to challenge the Index of Tides, Glass Gardener, Last Bellsmith and Meridian respectively. Their separate battles unlock Pearl, Jade, Ember and Zenith portrait frames. Open Collection to wear a frame or remove it. These challenges never consume or grant resources and do not advance the Abyss.

Run `node tests/behavioral/return-rift.cjs` to exercise these features, including all four encounters and save rollback.

## Personal journey (combined 0.2.264 update)

Open **Adventures → My journey**. Start the personal challenge to lock this week's Wisp and target. Finish regular battles to record that Wisp's casts, including losses. Practice is excluded. The target is 6 casts below Abyss 25, 12 from 25 and 18 from 100. A completed challenge waits for manual collection across Monday UTC. Collect it to free the slot for a new week. Earn permanent ornaments at 1, 3 and 6 completed weeks.

- Send an echo down one of two routes. Return after 24 hours to choose its next path and again after 24 more hours to collect its story and ornament. Neither stop expires. Try all four endings without tying up an expedition crew.
- Moon crossing runs for 48 hours every other Friday from midnight UTC. Win a regular battle during the window. Collect the matching seasonal ornament any time after earning it. Seasons repeat and each ornament is unique. Four more ornaments come from personal milestones. Wear or remove them in Collection.
- Check **Today** for a pinned target, costs, possible sources and time estimates. **Combat** includes Party damage. Empower times assume repeated kills at the current Rift and no spending. **Wisps** shows the five forms and power changes. Portraits use the original Wisp art. Damage lights, quest claims and evolution stay manual.
- Visit **World → Sanctuary** after the last repair. Abyss clears 50, 100 and 200 open Quiet port, Hall of rivals and Sky pier. The Star atlas now continues at 225, 250, 275 and 300. Follow the attack order at 10, 22, 34 and 46 seconds to win four more frames. Rival pace compares elapsed time with your own record at constant speed. It does not replay inputs. Matching rematches, weekly trials and atlas challenges track separate records.
- Weather, daylight, constellations, individual Wisp reactions and six regional music selections follow game-wide controls under **Settings → Sound & visuals**. Scout and Moon crossing reminders are optional on Android.

Run `node tests/behavioral/personal-journey.cjs` for the new mechanics and save handling.

## The Living Kingdoms (0.2.265)

**Start in Adventures.** The two illustrated shortcuts lead to Lost Kingdoms and the next visitor or finale. The Guide searches currencies, equipment, quest styles, medals and keepsakes. Use Bonds for companion quests and favourites. My journey still holds expeditions, Moon crossings and personal challenges.

**Discoveries.** One choice is available per UTC day. The seven visitors advance only on a choice. A missed day leaves the same visitor waiting. Each of the 14 different choices lights a pane of the Sanctuary window. The last choice sets the first attack in a border battle. After three discoveries in a Monday UTC week, fight the Bell Warden for a cosmetic tower seal. An earned invitation survives reset. The third decision determines the opening attack. No currency is at stake.

**Campaign.** Each kingdom has one map secret, a border encounter, a permanent choice with both consequences shown, and a guardian whose first attack depends on that choice. Clear the guardian to earn a medal and open the next region. Choices, medals, secrets and friendships survive Ascension. Revisit earlier maps or look up a medal in the Guide. Sanctuary's illustrated Dock opens Discoveries, the Belfry opens Bonds and the Sky pier opens the campaign.

**Companions.** Select any recruited Wisp in Bonds and choose which one to show in the Rift header. Cast and finish a regular, kingdom or finale battle to earn two friendship points for a victory or one for a loss. Friendship advances at 3, 10, 25 and 50 points. Each Wisp has a quest for casts, wins or interrupts. Claim its style manually, then wear or remove it independently. The original portraits and combat power stay intact.

**Timing.** Pick the training dummy under Combat for the standard 30-second test or a 60-second drill. Practice gives no friendship or quest progress. Time a cast within the first second of a shield, heal or opening to register perfect timing once per window. It does not change damage. New personal bests keep up to 20 recent boss-health traces from the Abyss, unmodified replays, atlas and trial courses. Compare the first observed health percentage each second. Missing samples and older records use the time target. No inputs are replayed.

**Device settings.** Sound & visuals includes a battery saver that reduces decorative motion without changing combat timing or muting the game. Goals & rewards → Phone reminders lets Android players choose a local hour per category and quiet hours. Reminders remain opt-in. The next selected hour follows the event, and quiet time defers delivery until its end. Android can delay alarms. Local schedule choices stay on this device.

Run `node tests/behavioral/living-kingdoms.cjs` and `node tests/tooling/app-update-policy.cjs` (JDK required) for campaign, saves, records and quiet time boundaries.

## A Reason to Return · 0.2.266

**Daily focus.** Open Adventures for one next action. Pinned goals and rewards take priority. A Daily Quest can lead directly to Deeds, where claims remain manual. New daily sets draw three different types of task. Quests already saved for today keep their progress and payouts. Daily Quest dates and login rewards use the local calendar. Adventure challenges keep their own UTC schedule.

**Star journal.** Open it from Adventures or below Daily Quests in Deeds. The first Daily Quest you claim each local day earns one star. Light it when you like. Seven lit stars finish a constellation. Select a completed chart to decorate the journal shortcut or follow the current chart. Eight charts rotate and the completion total continues. Missed days keep saved stars. The separate seven-day login schedule displays the existing Comet and Prism rewards. A missed login restarts that streak. Next unlocks shows the required Rift, Lab and kill progress for the next Wisp and the next Abyss milestone.

**Coming back.** Your chosen companion reacts to time away, earned stars and approaching battles. The recap includes offline gains, available rewards and recent progress. Opening it does not claim quests or spend stars.

**Combat.** Watch the action bar above your squad. Amber warns you to hold a cast, red indicates a shield or heal and green marks an opening. The text names an available Wisp or gives the next cooldown. Attack patterns, timers and damage calculations are unchanged. Test a pattern in Training before retrying.

## Your first victory

Open **Adventures** and choose **Meet the boss** when the first fight appears. A ready reward, pinned goal or special event may take priority. You can always find **Daily Boss** in **Today**. The first win pays 3 Sparks and 2 Fragments. Choose a Wisp to see what the first evolution changes. Opening this screen costs nothing. Confirm the evolution yourself to spend 3 Sparks.

**Squads.** The picker suggests pairs you have recruited. Cast Tide followed by Stone within three seconds to trigger Tidal Fortress. When a partner is ready, the battle shows their name and the time left. Warnings and interrupt instructions take priority. Links recharge in eight seconds. Save squad A or B in training, drills, kingdom battles and the weekly finale. A compatible squad A starts selected next time.

**Small screens.** The compact row shows each Wisp, damage or recharge time. Check the picker for the full ability description. During a battle, assistive technology can read the spell and effect from the cast button. The battle log appears below the controls so new events do not move the cast buttons.
