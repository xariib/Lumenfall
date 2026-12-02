# RIFT_VISUAL_POLISH_001 — painted Rift presentation

Status **browser-tested candidate, Android delivery blocked**. The user asked if the shipped art has room to improve and authorized implementing improvements. The same conversation explicitly declined pixel art. Use the existing painted-and-vector treatment.

## Baseline and scope

Fetched main at 975640057ee9cebe791fc7c65b6ea388913d648c. Worktree C:/lf-rift-polish, branch art/rift-visual-polish. Public Android 0.2.201 has the same game assets. Open PR #82 changes trailer evidence and PR #63 changes Play packaging and checks. Neither overlaps the proposed artwork. The [previous audit](https://github.com/xariib/Lumenfall/blob/9d5ab3c389c36b414c9d1db52a64b942ab612b18/docs/art/VISUAL_AUDIT.md) documents the stronger shipped surfaces and retired benchmark. The build remains manually dispatched.

## Acceptance

- Give the first Serpent boss a distinct silhouette consistent with the existing green Serpent family. Preserve regular creature art, the three existing boss trait markers and the original encounter geometry.
- Distinguish the regions with framing and lighting based on the existing sanctuary painting and region accents. Preserve the six selectable seals, current region progression and the original artwork on its other surfaces.
- Preserve the compact Rift, HP labels and controls at 320px and enlarged text, accessibility, reduced motion and current gameplay and assets outside the Rift. Compare matched browser states and verify existing Rift portrait framing and cosmetics. Check product identity, file packaging and any inherited delivery blocker.

[Shipped artwork](GAME_ART_001.md) · [portrait framing](RIFT_ENEMY_FRAMING_001.md) · [Rift theme contracts](RIFT_THEME_REDESIGN_001.md)

## Implementation and local verification

The Hollow Serpent gains a frontal hood, worn brass and a jade coil in the shipped vector style. Regular Serpents keep their painted profile. CSS selects the local boss artwork through the existing encounter classes and keeps the existing trait rim and crest. The six regions use the same sanctuary illustration with distinct crops and restrained side lighting. The original upper and lower reading veil stays above the washes. Visual progress now comes from shifts in hue and framing within the same location.

- [Boss and regular encounter comparison](../qa/rift-visual-polish-001/hollow-serpent.webp)
- [Six paired regions](../qa/rift-visual-polish-001/regional-lighting.webp)
- [320×600 comparison at 200% text](../qa/rift-visual-polish-001/compact-text.webp)
- [Source-bound browser and staging evidence](../qa/rift-visual-polish-001/browser-evidence.json)

The 305 focused assertions passed on Chromium 158.0.8127.36 and Node 24.22.3. All 72 boss, seal and profile combinations retained the Guardian target and the correct crest. The tightest measured SVG ink clearance was 15.39 CSS px. The staged visual audit passed 2,307 assertions across 16 profiles. Rift Visual Unlocks passed 117 checks. Rift Status and Layout Accessibility passed. The cosmetic suite passed 169 samples with negative controls. The boss portrait is bundled locally and adds 8,507 raw web bytes including CSS. Source, branding mark, game logic, fonts, Android configuration and mobile lockfiles match main.

The matched compact screenshots show the inherited abbreviated region label at enlarged text. The first boss has its own artwork. Other boss bodies follow the shipped roster. The general art assessment remains strong, with the most meaningful potential refinements in encounter presentation.

## Delivery status

Browser-tested candidate for draft review. The dependency audit reproduced three moderate and two high findings on both identical main and branch package locks. npm identifies the high entries for @capacitor/cli and tar. This inherited Android security gate blocks a signed build and integration. Device rendering, signed APK verification and full pre-merge status remain open. The next delivery action is to rerun the gates once the separate dependency issue is resolved.
