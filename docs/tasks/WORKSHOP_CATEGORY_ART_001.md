# Forge and Lab category backgrounds

The player asked for a meaningful background for every expandable Forge and Lab category. The [existing disclosures](WORKSHOP_SAVE_HISTORY_001.md) remember their state and use + and −. On main `9ced1bfbd6db58d787cee5af726d33d794bc30f9` their headers all use the same flat fill. Individual upgrade cards already have [painted artwork](GAME_ART_001.md).

Use the six Forge groups and five Lab groups defined in the game. Give each a recognizable illustration in its header and a matching surface around its open contents. Keep the titles, controls, card spacing, keyboard focus, touch targets, saved disclosure state and purchase states readable at narrow widths and enlarged text. Keep gameplay and save data intact. Check the actual menus on the private [gameplay Site](GAMEPLAY_TEST_SITES_001.md), then follow the [signed Android release procedure](OFFICIAL_IN_GAME_FEED_001.md).

The feature worktree is `C:/lf-workshop-category-art` on `feature/workshop-category-art-001`. The concurrent live-boss change is already integrated in the baseline. Open PRs #95, #92 and #63 are independent.

## Artwork and local acceptance

The six Forge illustrations depict an anvil, a clamped boss shell, a metronome, mineral trays, tuning forks and tempered plates. The five Lab illustrations depict a primer, a Wisp in a research cradle, an alchemical retort, a survey map and a gem-cutting wheel. The [eleven original illustrations and prompts](../qa/workshop-category-art-001/illustrations.md) add 157,424 bytes of WebP assets. Each header keeps its painting when opened. Matching color in the gaps connects the upgrade cards to the category. Recharge details, Slider controls and How research works also carry related artwork. All product changes are in `branding/art/`.

The baseline passed 36 Workshop browser assertions. The updated suite passes 62 on Node 24.22.3 and Chrome 158.0.8127.36 at 390px/100% and 320px/200%. It checks all eleven specific paintings in both states, heading clearance, the three secondary disclosures and the existing purchase and navigation behavior. A first phone test exposed a long heading overlapping the control. The corrected spacing fits every title. Sampling the rendered background under the actual title text found a minimum contrast ratio of 11.33 to 1 after adding a dark backing sized to each title. The groups also retained their choices through reload.

## Private gameplay test and integration

Private Site version 18 serves the reviewed game at [Workshop category art](https://lumenfall-gameplay-test.xarib.chatgpt.site/workshop-category-art/). The hosted stylesheet and all eleven WebP files matched the checkout. Touch opened or closed every category at 390px with normal text and at 320px with double text. Enter and Space exercised a category in each menu. Both sets of saved disclosure choices survived reload, and the lowest measured title contrast was 11.33 to 1. The full visual audit passed 2,307 checks across sixteen profiles. [Folded categories](../qa/workshop-category-art-001/closed.webp) · [Open categories](../qa/workshop-category-art-001/open.webp) · [Hosted measurements](../qa/workshop-category-art-001/sites.json)

The feature was rebased onto the 0.2.223 delivery documentation at `a698b583`. Both owners' status entries were preserved. Product code is identical to the Sites-tested baseline apart from the eleven images and gallery CSS. [PR #105](https://github.com/xariib/Lumenfall/pull/105) merged at `662a79de37c7c82f046a5e976268de33aa452732` after all eight applicable workflows passed. The integrated tree matches tested PR head `5a87f898`, and the 62 focused browser checks passed on integrated main as well. The Forge/Lab touch suite passed 600 checks and the Lab speed and queue suite passed 1,191.

The [first signed Android run](https://github.com/xariib/Lumenfall/actions/runs/48744232323/attempts/1) stopped on the installed Deeds progress check. Live combat had advanced the test save to Rift 33. The bar showed 33 of 2,500 (1.32%), while the fixture expected its earlier Rift 30 (1.20%). The signed workflow was rerun on the same commit with every check enabled.

The nine release workflows and [signed Android candidate](https://github.com/xariib/Lumenfall/actions/runs/48744232323) target the integrated commit. All nine validation workflows passed. The Android retry is running. The in-game updater currently serves 0.2.223. Next verify the signed candidate, promote it, then check the anonymous APK download and all eleven packaged paintings.
