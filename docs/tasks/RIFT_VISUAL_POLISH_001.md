# RIFT_VISUAL_POLISH_001 — painted Rift presentation

Status **browser-tested candidate, Android delivery blocked**. The user asked if the shipped art has room to improve and authorized implementing improvements in the existing painted and vector style.

## Owner correction

> I don't like that new hollow serpent I like the old style more.

Restore the shipped Hollow Serpent and keep the regional lighting work. The original Serpent is rendered through the original in-page SVG in both regular encounters and bosses. Removed the experimental artwork and its CSS overrides. The initial proposed portrait and its evidence remain in Git history at [8b2e68dc](https://github.com/xariib/Lumenfall/commit/8b2e68dc4d31fd62535dffee534483de1b52395f).

## Baseline and acceptance

Based on main at 975640057ee9cebe791fc7c65b6ea388913d648c. Worktree C:/lf-rift-polish, branch art/rift-visual-polish. Public Android 0.2.201 has the same game assets. The six Rift regions use the existing sanctuary painting with individual crops and restrained side lighting. The original reading veil stays above the washes. Preserve the six selectable seals, compact controls, reduced motion and current gameplay. [Shipped artwork](GAME_ART_001.md) · [portrait framing](RIFT_ENEMY_FRAMING_001.md) · [Rift theme contracts](RIFT_THEME_REDESIGN_001.md)

## Local verification and delivery

The revised focused suite passed 229 browser checks. All 72 boss, seal and phone-profile combinations used the original portrait with their existing trait crests and active Guardian target. Rift Visual Unlocks passed 117 checks. The candidate game HTML, Android source and branding match main.

- [Restored boss portrait](../qa/rift-visual-polish-001/hollow-serpent.webp)
- [Six paired regions](../qa/rift-visual-polish-001/regional-lighting.webp)
- [320×600 comparison at 200% text](../qa/rift-visual-polish-001/compact-text.webp)
- [Browser evidence](../qa/rift-visual-polish-001/browser-evidence.json)

[Draft PR #86](https://github.com/xariib/Lumenfall/pull/86) carries the revised candidate. The existing mobile dependency audit gate remains the delivery blocker. Rerun the required gates and complete device acceptance after that separate issue is resolved.
