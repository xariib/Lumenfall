# RIFT_ENEMY_FRAMING_001 — full enemy portraits in the Rift

## Request and baseline

Keep the published art style and show the whole body and details of every enemy inside the big combat circle. Deliver the correction through the Android in-game updater. The player reported clipped enemies on the [game-art release](GAME_ART_001.md), Android 0.2.195. Work started from main `079f0499de02fc479f79a47b79eaf0b640f55c5d` in an isolated art worktree. The open Google Play readiness PR concerns a separate feature.

## Acceptance and checkpoint

- Inspect the original illustrations, the shipped symbols and their actual combat framing for all 23 enemy species. Preserve the approved painted appearance and gameplay.
- Verify body extremities, details and boss decoration against the visible aperture across Rift looks, combat motion and phone layouts. Save visual evidence and a focused regression check.
- Validate the integrated candidate under the existing checks. Deliver and verify the signed update and record its actual version and acceptance limits.

## Implementation and local evidence

The released Glass Wastes, Void Basilica and Crown of Night applied polygon clips to regular enemies after the SVGs had been laid out. The original size check passed because clipping did not change the measured bounding box. Removing those three masks keeps the full portraits at their published scale. The original bestiary plate also put two columns of the Wyvern's wing inside the Mantis cell. Both SVGs were traced from their complete, separate painted silhouettes with their original nine color layers. The other 21 enemy drawings and both game scripts are byte-identical to 0.2.195. [Before and after](../qa/rift-enemy-framing-001/before-after.webp)

The existing Rift browser gate now checks unbounded source ink, actual painted hit targets and boss crests against the innermost ring. It runs all species in their regular and boss forms, tests motion and reduced motion, and includes a 320 × 640 phone at double text size. The published game failed on the Mantis at Rift 51. Reapplying one published mask or oversizing the figure triggers the corresponding regression check. All four full-state offline reference windows agreed before rebinding the source hash. The wider art audit passed 1,987 checks across 16 profiles. [Browser evidence](../qa/rift-enemy-framing-001/portrait-checks.json)

Changed product bytes are confined to the enemy CSS and two SVGs in `index.html`. Tests extend `rift-visual-unlocks.cjs` with `rift-enemy-framing.cjs`, update the verified offline source binding and capture three representative encounters on the installed APK in `scripts/ci/android-upgrade.cjs`. Node 24.22.3 and Chromium 158.0.8127.36 passed the local checks. The Android fixture also passed a browser rehearsal at the previous installed viewport of 320 × 616.

The [first signed candidate](https://github.com/xariib/Lumenfall/actions/runs/46660808149) captured the partially painted startup frames on WebView 91. The screenshot check now samples the continuous ring on the actual PNG and waits for it to be visible before accepting the picture. The first three frames scored 0 of 24 sectors in a replay, and the settled controls scored 24 of 24. The product bytes stayed identical through this test correction.

Across the four detailed phone and motion profiles, 1,104 encounters covered 5,520 poses and 83,916 painted hit probes. The least clearance measured between the artwork and the inside rim was 5.38 CSS pixels.

## In-game delivery and acceptance

[PR #81](https://github.com/xariib/Lumenfall/pull/81) integrated at `1ba6f226372561ec77af7c71fcfa79cdd80c2b8f`. Eight PR workflows, nine workflows on the exact merge, both pre-merge jobs and the [signed candidate](https://github.com/xariib/Lumenfall/actions/runs/46664007937) passed. The [publication build](https://github.com/xariib/Lumenfall/actions/runs/46674679718) shipped [Android 0.2.198](https://github.com/xariib/Lumenfall/releases/tag/android-1000198) with version code `1000198`. The update is available under Settings → App updates. [Validation runs](../qa/rift-enemy-framing-001/integrated-validation.json)

The anonymous latest and versioned downloads returned identical signed APK bytes, SHA-256 `6087ed836448406ca5d6c3801b47f5339c3680201c6b175e6c7f637292c3f167`. All 33 packaged files matched the public manifest. The emulator installed the signed update through the system installer and retained both save slots and paid research. The installed WebView showed all three portraits inside the inner rim. Clearance around the full bounding box measured 5.77 CSS pixels for the Wyvern at Rift 61, 2.97 for the Gargoyle at Rift 117, and 4.20 for the Harrier at Rift 128. The separate retail Android launch succeeded. [Public APK verification](../qa/rift-enemy-framing-001/android-public.json) · [Installed Android screenshots](../qa/rift-enemy-framing-001/installed-portraits.webp) · [All 23 combat portraits](../qa/rift-enemy-framing-001/all-portraits.webp)

The signed update is published. Physical-phone and exact WebView 60 visual acceptance remain open. The next acceptance step is a physical handset check of the three encounters captured above.
