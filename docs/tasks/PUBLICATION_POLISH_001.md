# First-session, readability and boss progression polish

The owner asked to fix the three findings in the [publication review](PUBLICATION_REVIEW_20261129.md) and specifically keep the current Wisp recruitment difficulty. Baseline main `81b0f774` contains Android 0.2.187. Work takes place on `feature/publication-polish-001`. Open PR #63 covers Google Play distribution separately.

Acceptance covers a quiet cue for an earned, affordable first Wisp action, legible currency text across compact and enlarged layouts, plain upgrade effects and actionable midgame boss guidance. Verify the original unlocks, prices, combat and offline progression with real inputs and matched simulations. Check the recorded touch-count and retreat-recap issues, integrated workflows and a signed Android upgrade. Device and human playtest results require direct evidence.

The [baseline measurements](../qa/publication-review-20261129/player-checks.json) include the missed Tide cue, fixed-size currency text, misleading upgraded retreat duration and duplicate synthetic touch.

In a fresh 320 × 680 touch session on Chromium 158, the player bought Ember’s first Empower, reached Rift 5, switched to Farm and earned the Tide cue on defeat 25. Reloading preserved the offer and recruiting Tide manually for 60 Lumen cleared it. Both cues use the purchase plan that powers their buttons. The recruitment suite passed 107 checks, including locked, unfunded and returning-player cases.

Wallet names and balances now scale with text size. The first Forge card shows the actual recharge time, with more precision in its details. Ascend shows the Prism reward up front and the full calculation on request. The existing Wisps guide can point to a funded upgrade, a missing resource or a newly beatable Push boss. At Rift 190 the guide identified Battle Tempering 54 and showed when Masterwork 16 opens. The return recap uses the purchased Wall Wisdom delay. Guardian input filters duplicate touch clicks while preserving pointer-down and native button activation.

Four independently replayed eight-hour windows reproduced all four released full-save endpoints, including 378, 320, 321 and 323 defeats. Only the source binding changed in the existing golden file. [Offline results](../qa/publication-polish-001/offline.json)

[Earned Tide cue](../qa/publication-polish-001/earned-recruit.png) · [Fresh touch results](../qa/publication-polish-001/opening.json) · [Wallet at double text size](../qa/publication-polish-001/wallet-large.png) · [First Forge card](../qa/publication-polish-001/first-forge.png)

The [paired Rift 190 replay](../qa/publication-polish-001/rift-190.json) uses the previously earned Rift 175 roster placed at record depth 190. Two two-minute visits around an eight-hour absence, with the same paid choice, produced 619 offline defeats and identical complete states and save slots in both versions.

The first [PR #79](https://github.com/xariib/Lumenfall/pull/79) validation exposed a Solar boss framing issue with enlarged text. At 320 × 640, the minimum measured clearance through the animation increased from 1.59 to 6.37 pixels after insetting the art. The Forge and Tree browser tests also exercised longer pages at large text sizes. Lab checks cover the 44px button during and after its tab entrance. [Lab touch evidence](../qa/publication-polish-001/lab-repeat.json)

The [seven-day campaign](../qa/publication-polish-001/idle-week.json) reproduced the earlier release with three two-minute visits each day. All nineteen daily fields and five milestone times matched. The party reached Rifts 40, 70 and 90 on days one, three and seven. At 320 × 640 with doubled text, the 24px names and 26px balances fit alongside the full party, boss, boost and trial. Long balances keep every digit and exponent when selected. The compact Rift checks passed 86 assertions and rejected all five deliberately broken variants. [Large-text geometry](../qa/publication-polish-001/wallet-layout.json)

The complete local Rift suite passed 715 assertions across 18 browser profiles. The four original layout fixtures passed at all five phone sizes and rejected nine broken layouts. [Browser results](../qa/publication-polish-001/readability.json) · [Full party and large balances at 2×](../qa/publication-polish-001/boss-large-text.png)

All nine validation workflows passed on proposed merge `668bc792`, including 188 deterministic scenarios and isolated offline catch-up. A repeat of the seven-day campaign and paired Rift 190 replay on this exact game matched the release baseline. The [unpublished signed candidate](https://github.com/xariib/Lumenfall/actions/runs/46255437543) passed its emulator upgrade, save and retail-launch checks. Three PR runs stopped during touch tests, twice before tapping Ember and once when selecting the second Lab slot. Both steps passed on the exact merge. The traces below explain the missed touches.

On Chromium 141 at 390 × 844, a player’s swipe or Page Up/Down during roster entry kept its chosen scroll position after both the animation and a resize. A scripted scroll before the first paint could be overwritten by the saved position. That reproduced the missed automated Ember tap. [Roster input traces](../qa/publication-polish-001/roster-input.json)

Under slower rendering, the Lab restored its previous scroll offset of 416px after the test had located the second slot. The old test tapped 16px above the screen. The repaired test tapped the correct button on five successive returns. Both Wisp and Lab tests wait for the screen to settle and still check the real touch and its effect. Separate controls detected a covered target and a disconnected or missing gesture. [Touch fixture verification](../qa/publication-polish-001/touch-fixtures.json)

Chromium exposed the earned Ember and Tide actions as button names and reported both Forge and Ascend disclosure states. Following the Rift 190 recommendation put keyboard focus on the correct Forge purchase. Its button announces the price and “Upgrade,” with the upgrade name available separately on the card. [Accessibility tree results](../qa/publication-polish-001/accessibility.json)

## Delivery

[PR #79](https://github.com/xariib/Lumenfall/pull/79) merged at `ee25a9ad` and shipped in [Android 0.2.189](https://github.com/xariib/Lumenfall/releases/tag/android-1000189). All eight PR workflows and nine workflows on the integrated commit passed. They include the 188-scenario suite and isolated offline catch-up. [Integrated validation](../qa/publication-polish-001/integrated-validation.json)

Both public APK download addresses matched the release checksum and all 11 packaged game assets matched the integrated source. The signed Android emulator upgrade preserved both save slots and paid Lab research. The in-app installer and normal retail-image launch passed. The recruitment, boss guidance and offline recap tests also passed directly on the downloaded game. [Public APK verification](../qa/publication-polish-001/android-public.json)

The signed APK is ready for direct-download beta play. Hands-on acceptance remains open. On physical phones, including a TalkBack session, observe a new player finding the earned upgrade, choosing a next action at a stalled boss and reading the recap after an overnight absence. Exact WebView 60 and human pacing still need direct testing.
