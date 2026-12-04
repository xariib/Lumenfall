# RIFT_VISUAL_POLISH_001 — painted Rift presentation

Status **released as [Android 0.2.207](https://github.com/xariib/Lumenfall/releases/tag/android-1000207)**. The user asked if the shipped art has room to improve and authorized implementing improvements in the existing painted and vector style.

## Owner correction

> I don't like that new hollow serpent I like the old style more.

Restore the shipped Hollow Serpent and keep the regional lighting work. The original Serpent is rendered through the original in-page SVG in both regular encounters and bosses. Removed the experimental artwork and its CSS overrides. The initial proposed portrait and its evidence remain in Git history at [8b2e68dc](https://github.com/xariib/Lumenfall/commit/8b2e68dc4d31fd62535dffee534483de1b52395f).

## Baseline and acceptance

Based on main at 975640057ee9cebe791fc7c65b6ea388913d648c. Worktree C:/lf-rift-polish, branch art/rift-visual-polish. Public Android 0.2.201 has the same game assets. The six Rift regions use the existing sanctuary painting with individual crops and restrained side lighting. The original reading veil stays above the washes. Preserve the six selectable seals, compact controls, reduced motion and current gameplay. [Shipped artwork](GAME_ART_001.md) · [portrait framing](RIFT_ENEMY_FRAMING_001.md) · [Rift theme contracts](RIFT_THEME_REDESIGN_001.md)

## Local verification and delivery

The revised focused suite passed 229 browser checks. All 72 boss, seal and phone-profile combinations used the original portrait with their existing trait crests and active Guardian target. Rift Visual Unlocks passed 117 checks. The game HTML, native Android source and artwork files match main. The product diff is limited to the regional lighting and crop rules in the existing stylesheet.

- [Restored boss portrait](../qa/rift-visual-polish-001/hollow-serpent.webp)
- [Six paired regions](../qa/rift-visual-polish-001/regional-lighting.webp)
- [320×600 comparison at 200% text](../qa/rift-visual-polish-001/compact-text.webp)
- [Browser evidence](../qa/rift-visual-polish-001/browser-evidence.json)

[PR #86](https://github.com/xariib/Lumenfall/pull/86) carries the revised candidate. The December 4 follow-up brings in main at `b6f507e4` (Android 0.2.205). [PR #87](https://github.com/xariib/Lumenfall/pull/87) resolved the dependency audit failure reported by the original PR run. The merge retains the regional lighting and the original Hollow Serpent and keeps the existing test gates.

All eight [PR workflows](https://github.com/xariib/Lumenfall/pull/86/checks) passed. The [unpublished signed Android 0.2.206 candidate](https://github.com/xariib/Lumenfall/actions/runs/47288865212) retained both saves and paid progression when updating from 0.2.205. The 1,399-check Rift Visual Unlocks run passed in Chrome and on the Edge retry after an initial navigation-dot assertion failure.

## Public Android delivery

The owner asked for the latest Rift changes through the in-game updater. [PR #86](https://github.com/xariib/Lumenfall/pull/86) merged at `752a7f6d`. The original Hollow Serpent and the six new regional lighting and crop treatments are in the release.

All nine required workflows passed on the exact integrated commit, including 189 stateful scenarios and the isolated offline catch-up. The focused run passed 229 checks, with the original Serpent in all 72 boss, seal and phone-profile combinations. The Android dependency audit reported zero findings. [Integrated checks](../qa/rift-visual-polish-001/integrated-validation.json)

The [signed Android workflow](https://github.com/xariib/Lumenfall/actions/runs/47313064123) preserved both saves and paid progression when updating from public 0.2.205. The installed APK passed normal launch on a retail Android emulator. All 33 packaged game assets matched the integrated source. Anonymous downloads from the versioned and latest URLs matched the signed APK and checksum, and the in-game release feed advertised 0.2.207. [Public verification](../qa/rift-visual-polish-001/android-public.json)

Players can open **Settings → App updates → Check for updates**. Physical-phone, exact WebView 60 and TalkBack acceptance remain open. Google Play work stays on hold.
