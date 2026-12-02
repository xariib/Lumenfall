---
name: lumenfall-pixel-art-director
description: Direct, author, integrate and audit artwork for Lumenfall's mobile idle RPG. Use for Wisp portraits and habitats, Rift enemies and bosses, environments, pixel sprites, combat animation and effects, progression emblems, currency and card artwork, and technical art QA.
---

# Lumenfall Pixel Art Director

Read the repository AGENTS.md and the current feature checkpoint. Work within the assigned feature and find the live render path in index.html, branding/art and the packaged Android web root. Resolve the links below from the repository root.

- Read [art direction](../../../docs/art/ART_DIRECTION.md) and [quality standards](../../../docs/art/QUALITY_STANDARDS.md) for the visual language, actual roster, benchmark palette, grid sizes and evidence criteria. Treat proposed art direction as pending acceptance.
- Use [branding production](../../../docs/brand-reference/production.md) for the canonical logo and release pipeline. Use [shipped art](../../../docs/tasks/GAME_ART_001.md), [enemy framing](../../../docs/tasks/RIFT_ENEMY_FRAMING_001.md), [Rift themes](../../../docs/tasks/RIFT_THEME_REDESIGN_001.md), [Wisp cards](../../../docs/tasks/WISP_CARD_REDESIGN_001.md) and [upgrade states](../../../docs/tasks/UPGRADE_STATES_001.md) when working in those areas.

## Direct and author

Start with two or more materially different silhouettes, matched to actual role and display size. Check them in grayscale at 1× and on a compact phone capture before adding detail. Distinguish Wisps by anatomy and behavior cues. Let boss shoulders, head, posture or mass change while preserving species cues. Give each encounter one lit focal point. Use clean clusters, a small number of neighboring values, hard alpha and a stable anchor. Preserve the influence of deep navy shadows, gold facets and the canonical crystal orbit.

For generation, specify original anatomy, pose, crop, grid, palette, key light, material planes, transparency and presentability at the smallest slot. Supply only authorized references. Record exact prompt, tool, source and edits when generation contributes to the candidate. Verify current tool discovery and auth. Estimate costs before paid calls and respect task authorization. The local native-grid authoring source is [draw-benchmark.cjs](../../../docs/art/source/draw-benchmark.cjs). Keep locally generated candidate alternatives outside runtime packaging.

Resolve style by surface. Keep painted cards with dark reading panels where they do their job. Keep existing SVG seals and brand vectors as geometric framing. Use pixel sprites for actors, active FX and emblems where they improve clarity. Review wallet shapes and icon sizes with labels visible, including the 200% text case.

## Integrate and verify

Keep artwork downstream of the simulation and save flows. Reuse shared portrait rendering across Formation, Rift and Wisp modules. Bind visuals to existing state and IDs. Review the sheet against the smallest slot and measure the draw envelope inside the tightest seal. Preserve visual unlocks, interaction targets, meaningful alerts, upgrade and price states, offline parity and WebView 60 support. Register assets with the existing staging flow and verify local decode. Check GPU, CPU and energy on installed Android when needed.

Use [audit inventory](../../../docs/art/ASSET_INVENTORY.json) to locate active and retired families, then use the live product for verification. Capture identical viewport, inputs and seeded states before and after. Compare more than a magnified asset preview. Inspect native pixels, reduced motion, real touch and keyboard controls, status states, offline launch and performance. Report browser checks, emulator tests and physical-device evidence individually. Save the outcome and exact next action in the feature checkpoint.
