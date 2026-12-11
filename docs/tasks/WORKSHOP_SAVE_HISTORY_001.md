# Workshop, Wisp navigation and save history

The 11 December 2026 request and five marked phone screenshots cover collapsible Forge and Lab categories, readable centered controls, consistent Lab spacing, accurate rank-gate copy, right-side Rift-style back arrows and Android Back in the research picker. Wisp Manage becomes Upgrades. Make the Lab help disclosure, speed timer, close and research replacement actions clear. Remove the remaining Ascend and Deeds header icons. Explain the offline policy and remove the redundant Comets card. Add active time, AFK time, save age, a progression graph and an activity log with measured upgrade effects under Settings → Save.

The feature owner works from main `40138ae7` in `C:/lf-workshop-history` on `feature/workshop-save-history-001`. PR #95 also edits Forge pacing in index.html. PRs #92 and #63 overlap the delivery status file. Preserve their independent work. The original checkout contains the supplied screenshots. Node 24.22.3. [Workflow](../project/FEATURE_WORKFLOW.md) · [Sites gameplay test](GAMEPLAY_TEST_SITES_001.md) · [Release procedure](OFFICIAL_IN_GAME_FEED_001.md).

Acceptance covers touch and keyboard disclosure, active and paused Lab work, Back through each layer, save migration, backup/restore and offline accounting, attributable upgrade changes, graph accessibility and history size. Preserve paid work, prices, automation, the offline cap and refund receipts. Old saves contain a capped offline reward counter but no creation timestamp or complete active-play history. Show tracking coverage honestly.

## Implementation and checks

Baseline passed the Forge pacing comparison (480 checks) and Wisp upgrade display on Node 24.22.3 and Chrome 158.0.8127.36. The screenshots matched the duplicate Forge gate and mixed Lab card margins in source. The offline shop card advertised a universal rule. Removed it for ordinary saves and retained actual refund receipts and the combat/Lab explanation in the Encyclopedia.

Implemented in index.html and branding/art/gallery.css. Category choices are independent and remembered on this device. The native Back callback consumes the picker, speed editor and replacement confirmation one layer at a time. Settings → Save tracks visible foreground time and full time away independently of the twelve-hour combat reward counter. History retains up to 240 timestamped graph readings and 180 recent activity entries in the save, including backups. It groups catch-up by absence and reports simultaneous effects together. The DPS and tap reference is a regular enemy without temporary buffs.

Focused tests cover display at 390px/100% and 320px/200%, equal ten-pixel gaps and matching arrow positions, with 32 browser assertions. The model tests cover old saves, fifteen hours away with a twelve-hour combat cap, failed writes, backup roundtrip, paid effects and bounded history. The purchase rollback suite passed 14 checks and both negative controls. The 390px visual audit passed after replacing the decorative banners with plain headings. The signed release workflow also exercises Android system Back from the Lab picker. No new binding rules.

Status in progress. Current public release is Android 0.2.218. Next verify the private Site, PR gates and integrated release before publication.
