# Should Lumenfall launch?

**Second review, 13 December 2026. Hold launch and use disposable saves until the read-failure case is fixed.** The [recheck and updated priorities](../qa/publication-review-20261213/recheck/README.md) supersede the first recommendation below. The player requested a more critical review of the same version. I reproduced save replacement under injected read errors, a hidden Farm behavior change and a lost leaderboard deletion acknowledgement. I also corrected the campaign's buying strategy in a separate simulation and compared three days of idle play. The game and original tests are unchanged.

**I would invite a small group of new players to a private test after clarifying leaderboard sharing. I would hold the public launch.** The combat is responsive, the Wisps are distinct and the save and economy checks held up. The biggest player risk is that someone can leave this idle game open, stop earning and have little idea why. The current Android package also needs work for Google Play.

This is a review of **Android 0.2.239 (1000239)** requested on 13 December 2026. It covers bugs, gameplay exploits, progression, visual quality, readability and publication. Findings apply to [shipped source e860b865](https://github.com/xariib/Lumenfall/tree/e860b865f5c5b06d27152450b4d1a8ea16afc520) and exclude open work in #63, #92 and #95. [Signed build history](RIFT_WISP_SHORTCUT_001.md) · [Test results](../qa/publication-review-20261213/checks.json) · [Gameplay observations](../qa/publication-review-20261213/site.json) · [Progression measurements](../qa/publication-review-20261213/pacing.json)

## Three decisions before public launch

1. **Prepare the Play build separately.** I read target API 34 from the signed APK and matched its hash to the release security report. It requests `REQUEST_INSTALL_PACKAGES` for direct updates. Google requires [API 36 for a new phone game](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en-UM) and [restricts that permission and self-updates](https://support.google.com/googleplay/android-developer/answer/16558241?hl=en). Retain the current channel for existing direct installs. Verify the Play artifact targets the required API and excludes both the installer permission and self-updater. Test the actual Play update path with existing saves before rollout. These restrictions apply to Play distribution.
2. **Make public sharing clear before it starts.** With empty storage I attacked, opened Ember, bought a level and visited Settings. I never opened Deeds. The game attempted to sync a score, build and revision. Every ranking request was intercepted locally. In a second run with a simulated successful registration, [Yes, delete everything](../qa/publication-review-20261213/new-reset.png) reset local progress to Rift 1 but retained the device identity and issued no profile deletion. The service keeps the highest historical score. A player can leave separately under Deeds → Leaderboard → My build. The current flow follows the [original global leaderboard design](RIFT_ENEMY_ABILITY_FX_001.md). I recommend explicit Join, an explanation of what other players can see and a separate removal option alongside reset. A player who skips joining should send no ranking data. Check removal and retry after network loss. I found no privacy policy in the shipped game HTML. Supply an in-app policy and complete the Play disclosures against actual behavior under [Google's User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311). Play Console entries were outside this review.
3. **Decide how much players should trust rankings.** The client calculates the record and build. The [ranking service](../../services/leaderboard/worker.mjs) validates the structure, ranges, identity and revision, then preserves the higher score. It has no independent record that a player cleared those Rifts. This is a competitive integrity risk. I have no evidence of cheating by any player. Keep rankings informational and label them as unverified, or require independently verified progress before using them for prizes. Test ordinary offline returns, legitimate restores and implausible progress in an isolated environment.

## The first hour

The starting fight feels good when you know to tap. The first enemy takes four quick taps. In the hosted test, ten taps took me to Rift 3 with 12 Lumen and 2 Shards. Tapping Ember and buying Empower spent precisely 11 Lumen, raised Ember from level 1 to 2 and doubled the displayed base DPS. Back returned to the Rift.

The first objective obscures the creature for about 4.5 seconds. The tap instruction is available to screen readers but visually clipped. The player sees six currencies, a locked Farm button with a conspicuous dashed border and a prompt to recruit Tide later. The obvious first question is still “What do I press?” Keep the accessible instruction and show “Tap the enemy to attack” below the target until the first hit. Move the Tide goal to a small progress line that updates as kills accrue.

| First objective | After the banner | First boss without upgrades |
| --- | --- | --- |
| ![Objective across the enemy](../qa/publication-review-20261213/fresh-start.png) | ![Initial battle with no visible attack instruction](../qa/publication-review-20261213/new-settled.png) | ![Rift 10 with negative net damage](../qa/publication-review-20261213/early-boss.png) |

### A player who leaves the game open can earn less than one who closes it

I ran a fresh save without purchases. Ten taps, one each second at the start, got to Rift 5 with **4 kills** at two minutes. Tide needs both Rift 5 and 25 kills. The [roster](../qa/publication-review-20261213/early-tide.png) lists the requirements without showing the current count. I forked the same two-minute save and advanced one hour without input.

| Next hour | Total kills | Lumen | End state |
| --- | ---: | ---: | --- |
| Left open | 9 | 79 | Stalled on Rift 10 |
| Away | 42 | 363.7 | Farming Rift 9, Tide's kill requirement met |

This also happened later. The [campaign simulation](../../tests/behavioral/campaign-pacing-current.cjs) taps once per second, buys cheap Wisp and Forge upgrades, attempts Lab work and Ascends once. It earned eight Prisms at 2m 35s. Its 75th and final kill was at 33m 02s. **The following 86m 58s produced zero kills.** I checked the lifetime kill counter independently because the campaign's passive-kill counter can miss manual finishes.

| Next ten minutes from that same Rift 60 state | Extra kills | Final Lumen |
| --- | ---: | ---: |
| Stay on Push, no input | 0 | 2,621 |
| Go offline | 8 | 16,559.4 |
| Farm Rift 59, no further input | 17 | 44,934 |

This is a recoverable stall. The [boss screen](../qa/publication-review-20261213/wall-boss.png) correctly shows healing and negative net damage. The [simulation](../../index.html#L13511) enables automatic retreat only while away. A player can still Farm, change lights, upgrade or Ascend. The scripted strategy does not explore every option, so these timings cannot predict average player retention. I would first add a contextual “This boss heals faster than your Wisps deal damage. Farm Rift 59” action when the existing wall detector is confident. Keep Push available. Check with unfamiliar players before changing rewards or boss HP.

## Reproduced defects and visual polish

| Priority | What I observed | Recommended check after a fix |
| --- | --- | --- |
| Medium | Right-click and middle-click each failed an active legacy Quiet Guardian trial with “manual attack”. Touch failed it as intended. A script click did nothing. The [pointer handler](../../index.html#L15956) accepts any trusted pointer button. | For a mouse, only the primary button attacks. Preserve touch, Enter, Space and the tap limit. Repeat with an active trial and a fresh save. |
| Medium | The [Ascend summary](../qa/publication-review-20261213/rich-ascend.png) omits Shards from Keeps. A controlled Ascension at Rift 17 retained exactly 4,321 Shards. | List Shards. Compare every listed currency with balances before and after the reset. |
| Medium | At 320 × 520 and [150% root text](../qa/publication-review-20261213/type150-largeup.png), Starcaller splits before its last letter. At 200%, Ember also breaks inside the word. | Let the title use its own row above Bench. Retest long names and large text on a real phone. |
| Lower | At [320 × 480](../qa/publication-review-20261213/short-rift.png), “Glass Wastes · Echo 2” becomes “Glass Wast…”. At 360 × 640 the Echo number also disappears. Farm loses its destination on compact screens. | Prioritize the Echo number and destination, shorten the region name or expose the full text on tap. |
| Lower | On the Rift 60 screen the enemy is weak to Pearl while Tide says “Weak” for its current Frost attack. Both are correct but require reversing perspective. | Try “Best against this enemy” and “Resisted”, or show the actual multipliers. Keep the existing shapes and text alongside color. |

### Art direction

The creature silhouettes, bronze frame, Wisp colors and compact charge indicators read well. The most useful art improvement is regional variety. Compare the hanging lanterns, ruins and central ring on [Rift 30, Ashen Canopy](../qa/publication-review-20261213/boss-30.png) and [Rift 76, Drowned Observatory](../qa/publication-review-20261213/zone-3.png). The boss and regular enemy also share the same husk silhouette. Small accent changes and gold boss brackets have to carry most of the difference. Try distinct backgrounds or foreground silhouettes for each region and a boss-only silhouette detail. Preserve the clear central combat area. I saw no missing portraits or broken textures in the inspected views.

## Evidence and limits

- After [integrating the review](https://github.com/xariib/Lumenfall/commit/0705268f), I checked all 156 open Dependabot alerts by manifest. Five historical handoff and recovery lockfiles account for 155, including all 10 critical and 105 high alerts. The live mobile lockfile has one medium development alert. In `mobile/`, npm 11.6.2 reported zero production advisories with `npm audit --omit=dev`. The full audit returned four moderate development entries in the Capacitor asset tooling chain and exited 1. Track that tooling separately. The [dependency breakdown](../qa/publication-review-20261213/dependencies.json) covers npm and GitHub's alerts only. The archives were left intact.

- Verified all 44 packaged game assets against the checkout using `node scripts/ci/verify_apk_assets.cjs Lumenfall.apk`. Compared the private ChatGPT gameplay Site HTML with that same source, allowing the host's inserted snippet. No emulator used for this review.
- Chrome 158.0.8127.36, simulated touch and mouse input, reduced motion and throwaway saves. The [Site record](../qa/publication-review-20261213/site.json) covers 13 profiles and 58 captured states including landscape. The Rift 201 profile stresses five Wisps and large balances. It is synthetic. The second Rift 60 capture aligns the campaign's simulated timestamps with browser time. I discarded an earlier mismatched-clock capture. Font scaling is a CSS stress test. No page exceptions in the recorded runs.
- All 16 [listed checks](../qa/publication-review-20261213/checks.json) passed under Node 24.24.0. Run the listed scripts against `index.html`, adding `--negative` where marked. Source validation takes no arguments. Visual audit takes a separate output directory. Loadout memory uses `--source index.html --chrome <browser>`. Coverage included 3,360 payment cases, 30,502 manual/offline parity assertions, 2,307 visual assertions over 16 profiles, clock changes, quest claims, payment failures, backup recovery, legacy saves and scripted regression controls. I reproduced no duplicate-claim, clock-replay or free-purchase exploit in these checks.
- Self-review and automated tests only. No live leaderboard writes or service attacks, independent security review, new Android device run, store submission, rights clearance, battery or thermal test, or human retention study. The [previous signed upgrade](../qa/rift-wisp-shortcut-001/delivery.json) covers that release's upgrade path. It does not certify a future Play build.
- This review changes only the checkpoint, evidence directory and project status. No gameplay, balances, saves or builds changed. Next I would watch five unfamiliar players try to attack, recruit Tide, recover from the first boss, predict what Ascend keeps and explain what is public without coaching. Then verify resume, updates, text size and frame pacing on a lower-end phone before a broader launch.
