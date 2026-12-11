# Selected damage lights on the Rift party

The player asked to show the selected light icon next to every active Wisp on the Rift so they can spot strong and weak matchups against the current enemy. This follows the [Wisp picker and enemy light readout](WISP_LIGHT_DISPLAY_001.md) in Android 0.2.233. The baseline is main `a5d27404`. This owner is using branch `feature/rift-party-light-001` in the clean isolated worktree `C:/lf-light-display`.

The existing party cards show a portrait, Bond marks, name, charge and current passive damage. Add the configured light's mark and color plus a visible indication of the Wisp's effectiveness. Use the [combat rules](RIFT_ENEMY_LIGHT_TYPES_001.md) and current formation preset. Before the first unlock, keep the opening formation simple. After unlock, earlier Rifts are neutral. Keep the level-zero state clear.

Verify a mixed party, a regular enemy and a boss, changing enemies and lights, preset changes, benching and reload. Preserve Bond marks, current damage, cast and charge updates, accessible names, save state and phone layouts. Run gameplay acceptance on the private ChatGPT Site and technical Android acceptance through the [signed release procedure](OFFICIAL_IN_GAME_FEED_001.md). Open PRs #63, #92 and #95 have no overlap with this party renderer. The original source has no party light indicator and passes 7,702 light and combat checks on Node 24.22.3.

## Implementation and gameplay acceptance

Each powered party card displays its equipped light glyph below passive DPS and a Strong, Weak or Neutral label. The screen reader description includes the light name and damage multiplier. The renderer uses the active preset and the existing combat matchup function. A level-zero card retains its light and shows a dash alongside its existing Lv 0 state. The change is limited to the Rift renderer and styles in `index.html`. The party regression runs from the existing enemy-light UI suite. The offline reference has the new HTML digest with the same four simulation results.

The original mobile suite passed 874 assertions. The new test failed on the released HTML at the first missing party light and passed on the candidate as part of 1,213 mobile assertions in Chrome 158.0.8127.36. The test covers boss and regular enemies, loadouts, manual selection, benching, reload, early Rifts, level zero, compact layouts and screen reader labels. All 7,702 light and combat checks passed. Independent one-second simulation reproduced the four released phase hashes and kill counts of 378, 657, 616 and 626. A 320 × 480 boss and trial with double text exposed overlapping status lines. Reclaiming a few pixels of spacing in short portrait layouts preserved the full status text and passed the compact regression.

Both phone profiles on the private ChatGPT Site passed six gameplay scenarios. Five Wisps displayed their four equipped colors alongside their live matchups. The test changed the enemy, selected a new light, reloaded and switched the formation. The [gameplay receipt](../qa/rift-party-light-001/sites.json) and [Rift screenshot](../qa/rift-party-light-001/rift.png) show the tested page. The tested HTML has SHA-256 `304daa73e358610aef14dc6de5447485d9a2585f0bc24d0447b7d283dfa44dff`.

The full Rift layout suite passed 715 checks across 18 profiles and rejected five deliberate regressions. Real Chromium 60 and 91 at 320 × 520 and 320 × 616 displayed all five colored party indicators inside their cards. Enemy labels and creature art retained clearance on all 24 regular and boss samples. [Browser compatibility receipt](../qa/rift-party-light-001/compat.json)

## Integration

All eight PR workflows passed. In the first shared UI run, Chrome timed out reporting its version before the phone-menu test reached its first assertion. That test passed all 89 assertions locally and the retry passed on GitHub. [Shared UI validation](https://github.com/xariib/Lumenfall/actions/runs/48870124710)

[PR #111](https://github.com/xariib/Lumenfall/pull/111) merged at [`95c8c912`](https://github.com/xariib/Lumenfall/commit/95c8c91238381d6ac4995c78b09a1e4727225211). A full tree comparison against the validated PR head `55070aa9` matched. Owner self-review covered the UI diff, lookup against combat state, existing save and selection behavior, accessible names, compatibility and the new regression. The integrated Wisp card migration job timed out obtaining Chrome's version before it reached a game assertion. Its 12 local profiles passed 27,552 assertions and the GitHub retry passed.

The [signed Android build](https://github.com/xariib/Lumenfall/actions/runs/48874976561) produced 0.2.235 (1000235) with SHA-256 `039f58dd6d9b458ab7b8ef47999fa4b946715a5a2d7a59beccc544544ed15d86`. The package and signing certificate verified. All 44 packaged game files matched the repository, including the HTML played on Sites. The installed Rift 117 screenshot shows the five colored indicators below party DPS. The in-game update from 0.2.233 and retail-image launch passed. Both save slots survived the migration check. [Signed artifact and Android evidence](https://github.com/xariib/Lumenfall/actions/runs/48874976561/artifacts/16570715087)

## Delivered

All nine workflows passed on the integrated commit. The [publication workflow](https://github.com/xariib/Lumenfall/actions/runs/48877495927) promoted the verified signed binary to [Android 0.2.235](https://github.com/xariib/Lumenfall/releases/tag/android-1000235). Anonymous latest and versioned downloads returned identical APK and checksum bytes. All ten release assets verified. Players can update through Settings → App updates. [Public feed verification](../qa/rift-party-light-001/delivery.json)

The feature is complete. Gameplay acceptance used two phone layouts in the private ChatGPT Site. Device acceptance used the automated signed upgrade and retail Android images.
