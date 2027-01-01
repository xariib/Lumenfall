# Lumenfall art and feedback

Visual reference for [the quality pass](../tasks/QUALITY_PASS_001.md). Examples from 0.2.268 include [Adventures at 320 px](../qa/rift-review-001/320-new.png), [three Wisps in combat](../qa/rift-review-001/320-link.png) and [the first victory](../qa/rift-review-001/390-first-win.png).

## The painted world

- **Light and materials.** Layer moonlit stone, soft mist and warm windows behind the action. Keep the brightest rim on a Wisp, the main enemy or a lit landmark. Use brushed edges on landscapes and fine metal borders on frames. Keep texture away from body copy.
- **Regions.** The Starlit Verge starts in gold. Ashen Canopy shifts to rust, Glass Wastes to ice blue, Drowned Observatory to deep blue, Void Basilica to violet and Crown of Night to rose. Preserve the horizon and focal landmark when cropping. The weather and hour can change while the scene stays recognizable.
- **Silhouettes.** Reuse the same Wisp portraits from recruitment through evolution. The crest, frame and equipment show growth. Keep Ember's flame, Tide's curl and Stone's facets readable at 32 px. Leave space around horns and wings. A quiet patch of sky or ground behind the foe helps separate it from distant scenery.
- **Menus.** Use midnight indigo surfaces (#0d0f1f, #161933, #1f2344), ivory text (#f0effb) and muted lavender (#b5b4cb). Cinzel identifies places and names. Manrope carries controls, prices and numbers. Pair icons with labels. Keep gold borders for maxed upgrades and spell out unavailable actions.
- **Arrival and rewards.** Keep Skip reachable through the opening title. Let the first enemy, tap action and Ember lead on the Rift. Frame a victory with a regional panorama, the party and the exact reward. Show evolution costs and the next choice alongside the Wisp's familiar portrait.

## Timing map

These are presentation timings from [the game](../../index.html). Simulation time determines combat and payouts.

| Trigger | Purpose and timing | Static information |
|---|---|---|
| Launch and tab changes | Skippable intro once at boot, 3.25 s or 1.05 s with OS reduced motion. Tab fade 250 ms. | Title, selected tab and heading |
| Passive Rift attack | Sample one contributing Wisp at most every 350 ms, or 700 ms at 30 FPS. A projectile takes 700 ms. | Party DPS and enemy HP |
| Tap, offensive cast or support | Tap recoil for 90 ms. Cast shapes run 650–850 ms at the foe or lower support position. Up to 12 effects at once. | HP, active effects and each Wisp's charge and casting status |
| Adventure cast or link | Per cast, 380 ms Wisp lift and 280 ms hit after 260 ms. Linked attacks add a 480 ms party move. | Hit report, links and readiness |
| Enemy phase | Warning in the last four seconds. One 540 ms lunge at the phase change. A heal takes three seconds, exposure lasts five. | Countdown and tactic, solid heal line, double shield line or dashed opening |
| Victory, evolution and milestones | 650 ms result pose, 1.4 s evolution rise. A Rift banner normally holds for 1.45 s, with a 1.85 s interval between live notices. | Result, rewards, form and milestones |
| Atmosphere | Sky drifts over six seconds, mist over 16 seconds. Regional music fades over 400 ms. Rift effects have a 3.2 s minimum interval, shortened to 900 ms for boss defeat. | Landscape, region and enemy labels |
| Return after an hour | A fixed dawn panorama above the receipt. A direct Continue gesture plays a 3.2 s harp phrase through Effects. | Time away, combat and rewards |

Low detail, battery saver and reduced motion suppress decorative battle motion. Phase audio follows sound settings independently. Check the same fight muted and still. Keep Show hint and Claim rewards free of flashes, with keyboard focus visible.

## Friendships and combat practice

The four painted story settings belong to pairs. Follow Ember and Gale’s ribbon to the beacon, Tide and Stone’s ferry under the bridge, Void and Aurora’s stars out of the box and Thorn’s flower in Titan’s hand. Each 864 × 209 WebP sits above the pair’s name. Keep the existing portraits next to their words. The landscape carries no required text. A shared afterword appears once both stories are complete.

During Adventure casts, the wave under the party lasts 540 ms. An interruption replaces the wave or projectile with a 420 ms falling shield. The hit changes opacity for 280 ms without moving the layout. The text reports the action and remaining effects. Announce an incoming phase once, with the countdown kept visual. The drill meter tracks time, and the report lists each response even when motion and sound are off.

On victory, the medal rises for 480 ms after a 500 ms delay. A 2.6 s original harp and bell cadence plays through Effects for a successfully recorded regular win. A drill uses the short practice feedback instead. Keep the text receipt and retry action independent of playback, including when a write fails.
