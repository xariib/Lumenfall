# Lumenfall artwork and in-game update

The player asked to improve all of the game's art, including every game card, work only on art in this chat, and deliver a version through the in-game updater. This chat owns the art, visual checks and Android delivery. Status is in progress.

## Baseline and scope

Main `4026e3bb` carries the [signed Android 0.2.189 release](https://github.com/xariib/Lumenfall/releases/tag/android-1000189). Its game source matches `ee25a9ad`. The worktree is `C:/lf-game-art` on `feature/game-art-001`. The original checkout contains separate work. The sole open PR at intake, #63, is the separate Play distribution candidate.

The released interface has eight Wisp portraits, 23 active enemy species, six selectable Rift seals, one combat landscape, six currencies, navigation and brand marks. Cards span Wisps, Formation, Forge, Lab, Ascension and its Tree, Deeds, Comets, daily rewards, Collection, Journal and reference sheets. The [Wisp layout](WISP_CARD_REDESIGN_001.md), [Rift theme contracts](RIFT_THEME_REDESIGN_001.md), [menu removals](MENU_CLEANUP_001.md) and [upgrade states](UPGRADE_STATES_001.md) guide this pass.

## Acceptance

Use original illustrations with recognizable silhouettes, consistent lighting and clear family-specific art. Inspect the work in the actual game at compact phone widths and enlarged text, including locks, unaffordable purchases, maxed gold borders, Bosses and reduced motion. Keep navigation, typography scaling, touch targets, theme selection and existing card footprints functional. Artwork ships inside the APK and works offline. Gameplay, progression, saves, prices and balance stay at the released baseline.

Verify source, assets, matching offline replay and relevant browser tests. Complete integrated validation and the signed Android upgrade, save retention, retail launch and public updater checks. Record human or physical-device checks separately when unavailable.

## Candidate

The new [artwork](../../branding/art) includes a painted Rift sanctuary, eight individual Wisp habitats, nine card scenes, sixteen illustrated instruments and six currency glyphs. All eight Wisps and 23 active species use new scalable ink separations inside their original portrait canvases. Six seals have distinct inlay motifs. The existing effects, navigation icons and shared crystal mark have new detailing. Card paintings fade into a solid reading surface. On narrow enlarged-text screens the Wisp controls can occupy separate rows, keeping the Empower label and its price together. [Phone preview](../qa/game-art-001/phone-preview.webp) and [original illustration prompts](../qa/game-art-001/illustration-sources.md).

Both shipped scripts are byte-identical to 0.2.189. The independent one-second simulation reproduced all four full-save hashes and rewards before updating the source binding. [Offline replay](../qa/game-art-001/offline.json). Source validation and the staged Rift contract passed on Node 24.22.3. Chromium 158.0.8127.36 passed 117 focused Rift checks on both the released and candidate interfaces. The visual audit now decodes the packaged art, checks each Wisp's painting and measures label/price overlap. Self-review covered actual phone layouts and enlarged text.

The first local pass met all 1,985 visual assertions across 16 layout profiles. A separate walk through 12 screens using the normal game controls found seven Settings guide cards missing their journal painting. The selector and a focused regression assertion now cover those cards.

The revised 16-profile audit passed 1,987 assertions. A further check sampled the rendered pixels under 57 text runs. Long descriptions sometimes crossed bright details in the Comet, Collection and Settings paintings. The final shading keeps more light at the top of each illustration and deepens the surface behind the copy. The lowest sampled text contrast rose from 2.80 to 4.87. The Deeds chapter title rose from 3.67 to 6.28. These measurements cover the sampled views and exclude text shadows.

The focused accessibility-control scenario exposed a layout mismatch in the first compact-button fix. The final card layout lets Manage move below the primary action when space is tight. The primary control preserves its horizontal, minimum 44px touch target and price. The existing accessibility and reduced-motion regressions pass with that layout, and the visual audit measures the shared row at every viewport.

The offline policy card may contain a refund history. It now has an illustrated Comet header with an opaque surface below for the entire notice. The existing nine-profile offline notice check verifies the copy, contrast, controls, focus and historical refund amounts. The [preceding signed Android candidate](https://github.com/xariib/Lumenfall/actions/runs/46617680813) retained both saves and paid research, installed through the updater and launched on the retail Android emulator.

The [first Android candidate](https://github.com/xariib/Lumenfall/actions/runs/46613045996) stopped at the packaging dependency audit. Updating the locked build dependency cross-spawn from 7.0.6 to 7.1.2 cleared the critical advisory. Only that package's version, tarball URL and integrity changed. The Android security regression and npm high/critical audit passed locally. A [hosted browser startup](https://github.com/xariib/Lumenfall/actions/runs/46613035556) also timed out creating its context before loading the game.

Changed product files are index.html, branding/lumenfall-mark.svg and branding/art. Verification changes are visual-audit.cjs and the source binding in offline-swift-current-golden.json. Android packaging uses the updated mobile/package-lock.json. The next step is to verify the revised public [PR #80](https://github.com/xariib/Lumenfall/pull/80), the exact integration commit and the signed Android upgrade before publishing the updater feed.
