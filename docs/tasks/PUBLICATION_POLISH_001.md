# First-session, readability and boss progression polish

The owner asked to fix the three findings in the [publication review](PUBLICATION_REVIEW_20261129.md) and specifically keep the current Wisp recruitment difficulty. Baseline main `81b0f774` contains Android 0.2.187. Work takes place on `feature/publication-polish-001`. Open PR #63 covers Google Play distribution separately.

Acceptance covers a quiet cue for an earned, affordable first Wisp action, legible currency text across compact and enlarged layouts, plain upgrade effects and actionable midgame boss guidance. Verify the original unlocks, prices, combat and offline progression with real inputs and matched simulations. Check the recorded touch-count and retreat-recap issues, integrated workflows and a signed Android upgrade. Device and human playtest results require direct evidence.

The [baseline measurements](../qa/publication-review-20261129/player-checks.json) include the missed Tide cue, fixed-size currency text, misleading upgraded retreat duration and duplicate synthetic touch.

In a fresh 320 × 680 touch session on Chromium 158, the player bought Ember’s first Empower, reached Rift 5, switched to Farm and earned the Tide cue on defeat 25. Reloading preserved the offer and recruiting Tide manually for 60 Lumen cleared it. Both cues use the purchase plan that powers their buttons. The recruitment suite passed 107 checks, including locked, unfunded and returning-player cases.

Wallet names and balances now scale with text size. The first Forge card shows the actual recharge time, with more precision in its details. Ascend shows the Prism reward up front and the full calculation on request. The existing Wisps guide can point to a funded upgrade, a missing resource or a newly beatable Push boss. At Rift 190 the guide identified Battle Tempering 54 and showed when Masterwork 16 opens. The return recap uses the purchased Wall Wisdom delay. Guardian input filters duplicate touch clicks while preserving pointer-down and native button activation.

Four independently replayed eight-hour windows reproduced all four released full-save endpoints, including 378, 320, 321 and 323 defeats. Only the source binding changed in the existing golden file. [Offline results](../qa/publication-polish-001/offline.json)

[Earned Tide cue](../qa/publication-polish-001/earned-recruit.png) · [Fresh touch results](../qa/publication-polish-001/opening.json) · [Wallet at double text size](../qa/publication-polish-001/wallet-large.png) · [First Forge card](../qa/publication-polish-001/first-forge.png)

The [paired Rift 190 replay](../qa/publication-polish-001/rift-190.json) uses the previously earned Rift 175 roster placed at record depth 190. Two two-minute visits around an eight-hour absence, with the same paid choice, produced 619 offline defeats and identical complete states and save slots in both versions.

The first [PR #79](https://github.com/xariib/Lumenfall/pull/79) validation exposed a Solar boss framing issue with enlarged text. At 320 × 640, the minimum measured clearance through the animation increased from 1.59 to 6.37 pixels after insetting the art. The Forge and Tree browser tests also exercised longer pages at large text sizes. The required workflows and signed Android delivery are next. Physical-phone handling, TalkBack and player pacing require hands-on acceptance.

The [seven-day campaign](../qa/publication-polish-001/idle-week.json) reproduced the earlier release with three two-minute visits each day. All nineteen daily fields and five milestone times matched. The party reached Rifts 40, 70 and 90 on days one, three and seven. At 320 × 640 with doubled text, the 24px names and 26px balances fit alongside the full party, boss, boost and trial. Long balances keep every digit and exponent when selected. The compact Rift checks passed 86 assertions and rejected all five deliberately broken variants. [Large-text geometry](../qa/publication-polish-001/wallet-layout.json)
