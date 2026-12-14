# Publication fixes after the 0.2.239 review

The player requested all [publication review](PUBLICATION_REVIEW_20261213.md) issues, [critical first](../qa/publication-review-20261213/recheck/README.md), starting with save loss. Stress test each fix before the next one. This chat owns the sequence on `fix/publication-readiness-239` in C:/lf-ready from bcc00f3968a895ffdc133da71e644c154becd032. PRs #63, #92 and #95 have separate distribution, analysis and Forge changes. Preserve existing saves, the release feed, pricing, purchased benefits, intentional manual Farm and WebView 60 support.

First reproduce the read failure on two healthy slots and an older recovery. Require clean retry, fail closed on uncertain reads, no overwrite or startup rewards and unchanged legitimate recovery, restore and reset. Then address leaderboard, distribution, Farm, pacing, onboarding, combat feedback, UI and art in tested increments. Record limits on competitive verification and human playtesting. Delivery requires integrated checks and [verified signed update](OFFICIAL_IN_GAME_FEED_001.md).

## Save read protection

On baseline the new regression reproduced level 20 replacing 21. Startup now retries each failed read once. If a necessary key still cannot be read, it stops before the daily grant, game loop or writes. Retry reloads without changing either slot. Only confirmed missing keys count as an empty install. No migration. Source validation, 209 read cases, 72 startup assertions, exploit and economy suites with negative controls and Comet migrations passed. Added the regression to pre-merge validation.

[Private Sites evidence](../qa/publication-fixes-001/save.json) covers six setups including repeated failure through the autosave period, unchanged bytes, [Retry](../qa/publication-fixes-001/blocked.png), recovery-only, older recovery, marker error and new player. Saved HTML 15c99aec, Site source 7e65b95b. Next address leaderboard registration and removal.

## Leaderboard

Joining is explicit. Legacy identities remain available for removal and stay paused until the player chooses. Pending deletion is durable before requests, refuses uploads, retries on reconnect or boot and treats the service's exact absent-player response as successful removal. Reset describes local scope. Scores are labelled unverified, with no competitive rewards. The Settings disclosure explains profile sharing, backup and removal. This is not server-side certification of progress or Play Console submission.

The existing leaderboard suite now runs consent tests against both Android and Site origins. Its SQLite, client and consent cases passed. [Four browser scenarios](../qa/publication-fixes-001/board.json) on the candidate used intercepted traffic only. No live leaderboard records changed.

## Separate Play candidate

Ported the API 36 unsigned candidate and artifact inspection from #63 at a50cc488, keeping historical receipts distinct from current acceptance. Kept the existing direct-update channel and added the current native Back handler without the installer. Both Play and production APK tooling suites passed, including package, signing configuration, permissions, compiled installer and tampered-asset controls. The Play workflow uses a validation-only version, not an upload. No Play submission, account changes or new signing identity.

## Farm intent

Farm now identifies Auto and Stay. A second press opens an explicit choice, preserving intent through cancellation, Back and reload. Selecting a depth deliberately pins it. The state-transition and negative tests passed. The full Rift screen test passed 787 checks. [Browser test](../qa/publication-fixes-001/farm.json) repeated switches on three viewports including a short landscape screen. Suppressed overlapping notifications while choosing.

## Short returns

Repeated short returns to the same blocked encounter now carry the offline retreat delay. A new enemy clears it. The combat clock and reward interval stay unchanged. Caught a normalization dependency on live Tree state and replaced it with a fixed validation limit. 535 checks plus negative controls passed, including repeated cold starts from 5 to 300 seconds, malformed counters and retry after a failed primary write. All [eight schedules](../qa/publication-fixes-001/windows.json) now yield 42 kills and 379.3 Lumen. Full offline suite running. The unsigned candidate workflow for 34719a62 passed in run 49176314525.

## Campaign, inputs and feedback

The corrected driver uses the purchase plan and checks manual finishes against lifetime kills. All six two-hour or half-hour legacy/current runs passed. The current fresh policy made 84 purchases and still stalled at Rift 60 after 1,798 seconds. Kept the balance intact. The two full chronological offline simulations passed, including the final timer variant at 79dc4dd6. The PR's first pre-merge run failed on the old offline reference binding and its dependent scenarios. Regenerate the four independent eight-hour windows after the product edits.

Reproduced the right-click attack before the fix. The short Rift suite passed 96 checks with secondary buttons, Quiet Guardian, keyboard and touch. The Ascend panel lists Shards. Six restart depths, wallets and negative controls passed within 588 pacing checks. Corrected the direct-update privacy wording.

The [opening](../qa/publication-fixes-001/hint320.png) keeps the enemy visible. The new gift and tap cue share a line until the first attack. The live Tide count and [Farm suggestion](../qa/publication-fixes-001/wall60-320.png) passed [three viewport tests](../qa/publication-fixes-001/onboard.json) at both boss depths. The [Empower preview](../qa/publication-fixes-001/emp320.png) compares tap damage and passive party DPS without charging the wallet. 461 tap checks passed with negative controls and 81 actual purchases. [Twelve browser purchases](../qa/publication-fixes-001/emp.json) matched the next displayed values. Human comprehension, device performance and retention remain unknown.

## Readability and art

The compact region line prioritizes the Echo number with the full description accessible. [Large text](../qa/publication-fixes-001/big320.png) passed at [three sizes and widths](../qa/publication-fixes-001/type2.json), including all eight management views at double size. Party glyphs show the actual damage factor with spoken matchup names. Wisp contribution and light controls passed 1,306 checks. Six static foregrounds share the existing landscape. Trait crests distinguish bosses. Compared [Glass](../qa/publication-fixes-001/region-2.png) with [Drowned](../qa/publication-fixes-001/region-3.png). Regional and boss checks passed 235 assertions. Regenerated the independent one-second reference for HTML 3012a8d8. All four eight-hour full states matched, only the source digest changed. Private Site d34200d7 deployed for final gameplay checks. Next run the full PR gates.

## Android development dependencies

The live manifest reproduced four moderate development entries and zero production advisories. Applied a targeted css-what 8.1.0 override under css-select 4.3.0. Kept all unrelated lock metadata and archived packages unchanged. Clean Node 22.23.5 installation, selector query, Capacitor add and sync, generation of 123 Android asset files, APK and Play negative controls passed. npm audit on that installation and the mobile lockfile both reported zero. The Android toolchain uses Node 22. The new parser requires Node 20.19 or later.

## PR feedback

The first full UI sweep passed the visual audit (2,307 checks, 16 profiles) and all 1,399 enemy framing checks with both negative controls. Six hosted startup fault profiles passed. Two Auto returns reached Rift 40 and one deliberate Stay reached 10. All 45 tab switches succeeded. The next pre-merge run caught two regressions. Moved the forecast just below Empower so wrapping cannot shift the purchase target (27,840 stationary checks), and moved the retreat deadline adjustment into the policy so the shared exact clock and embedded runtime remain identical. 94 cycle checks, 588 pacing checks with controls and all four eight-hour reference states passed on HTML 31e67721. Final Site source d3131769. Repeat acceptance and verify the release on the integrated revision.

## Roster scroll correction

The next pre-merge suite passed, but Shared UI caught a name above the visible area when the browser centered Bench at 320 pixels and double text size. Reproduced locally, then placed the roster toggle under its portrait. [The same fixture](../qa/publication-fixes-001/scroll.png) now keeps the name in view. HTML 227b7b22 passed 8,077 shared layout checks across 12 profiles and all three negative controls, 27,840 Wisp card checks, 632 permanent progression checks, all four independent eight-hour states and the targeted save, ranking, campaign, damage and pacing suites. Deployed Site source 17b8df00 for final testing.

## Compact card correction

The compact-card gate measured a default height of 229.53 pixels after the scroll correction. Kept the stacked control for large text and the smaller side-by-side layout for normal text. [Standard card](../qa/publication-fixes-001/compact.png) and [scaled card](../qa/publication-fixes-001/large.png). The combined revision 83021a7e passed 44,568 compact-card checks across 18 profiles, 1,182 flat-navigation checks, 8,077 shared layout checks and their negative controls. Re-ran the source-bound independent windows, save matrix, consent and SQLite tests, campaign, damage and pacing checks. Final Site source 380378f3. Next complete PR #114, integrated gates and official update.
