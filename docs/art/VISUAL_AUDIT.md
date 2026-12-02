# Lumenfall visual audit

The owner declined the pixel-art direction. This audit describes the shipped game. Any benchmark comparisons in the evidence directory are historical. [Owner decision](../tasks/PIXEL_ART_OVERHAUL_001.md)

Baseline **9756400** on origin/main. The active web game is index.html with inline SVG symbols, CSS effects and DOM layout. gallery.css layers 20 previous WebP illustrations and a six-glyph SVG atlas under card controls. The app WebView loads the local game and the Android pipeline rasterizes the canonical SVG into the launcher and splash. The audit includes rendered browser captures and source references.

[Painted art and instruments](../qa/pixel-art-overhaul-001/painted-art.webp) · [23 live species and one retired symbol at the bottom](../qa/pixel-art-overhaul-001/creature-atlas.webp) · [Wisp portraits](../qa/pixel-art-overhaul-001/wisp-atlas.webp) · [Six regions, six seals, traits and Luminous example](../qa/pixel-art-overhaul-001/rift-regions-and-seals.webp) · [Screens and overlays](../qa/pixel-art-overhaul-001/menus-before.webp) · [Machine-readable inventory](ASSET_INVENTORY.json)

## Baseline assessments

Numbers are self-reviewed 0–10. Column order is craft (C), originality (O), style consistency (S), pixel authenticity (Px), silhouette (Sil), color (Col), lighting (Lit), material (Mat), progression (Prog), animation (Anim), phone readability (Mob), technical implementation (Tech), identity (ID). A dash is inapplicable or unobserved, with the scope specified below. Ratings describe the shipped baseline.

| Family | C | O | S | Px | Sil | Col | Lit | Mat | Prog | Anim | Mob | Tech | ID | Classification |
| --- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --- |
| Canonical mark and header | 9 | 8 | 9 | — | 9 | 9 | 9 | 8 | — | — | 9 | 9 | 10 | Preserve |
| Wisp portraits | 8 | 7 | 7 | — | 7 | 8 | 7 | 7 | 7 | — | 7 | 8 | 8 | Minor refinement |
| Wisp habitats | 8 | 7 | 8 | — | — | 9 | 8 | 8 | 8 | — | 7 | 8 | 8 | Preserve |
| Regular enemy portraits | 8 | 7 | 7 | — | 8 | 8 | 7 | 8 | 7 | 5 | 8 | 8 | 8 | Preserve |
| Boss bodies and traits | 7 | 5 | 8 | — | 7 | 8 | 7 | 7 | 5 | 5 | 8 | 8 | 7 | Major refinement |
| Rift landscape as region progression | 8 | 7 | 8 | — | — | 8 | 8 | 8 | 4 | — | 8 | 8 | 8 | Major refinement |
| Rift seal designs and Collection previews | 8 | 8 | 9 | — | 8 | 8 | 8 | 7 | 8 | — | 8 | 8 | 9 | Preserve |
| Wallet, costs and reference glyphs | 8 | 7 | 8 | — | 8 | 8 | 7 | — | — | — | 8 | 9 | 8 | Preserve |
| Forge, Workshop, Lab scenes | 8 | 7 | 8 | — | 8 | 8 | 8 | 9 | 7 | — | 8 | 8 | 8 | Preserve |
| Upgrade instruments and Tree icons | 7 | 6 | 7 | — | 6 | 8 | 7 | 7 | 6 | — | 7 | 8 | 7 | Minor refinement |
| Ascension and Tree surfaces | 8 | 7 | 8 | — | 8 | 8 | 8 | 8 | 8 | — | 8 | 8 | 9 | Preserve |
| Formation roster and bonds | 7 | 7 | 8 | — | 6 | 8 | 7 | — | 7 | — | 7 | 8 | 8 | Minor refinement |
| Deeds, Comets, Daily, Journal | 8 | 7 | 8 | — | 8 | 8 | 8 | 8 | 7 | — | 8 | 8 | 8 | Preserve |
| Startup and offline recap | 8 | 7 | 8 | — | 8 | 8 | 8 | 8 | — | 7 | 8 | 8 | 9 | Preserve |
| Navigation icons and upgrade states | 8 | 7 | 8 | — | 8 | 8 | — | — | 8 | — | 8 | 8 | 8 | Preserve |
| Ember shot and Nova Burst | 7 | 6 | 7 | — | 6 | 8 | 7 | — | — | 6 | 7 | 7 | 7 | Minor refinement |
| Other Wisp casts and combat feedback | 7 | 7 | 7 | — | 7 | 8 | 7 | — | — | 7 | 7 | 7 | 7 | Minor refinement |
| Retired alternate art packs | — | — | — | — | — | — | — | — | — | — | — | — | — | Obsolete or unused |

No active family warrants wholesale replacement based on the observed baseline. The current media reflect a coherent hybrid in larger surfaces, especially Forge, Lab, the Journal and the canonical mark. The Rift has weaker separation between visual tiers. All six depth regions reuse the same blue ruin composition. Compare Starlit Verge and Crown of Night in the first sheet row and second sheet row. The seal variations communicate visually distinct unlocks, especially Aurora and Radiant. Keep their geometry and progression rules.

The three sampled boss traits frame the same drawing system as common enemies. Regrowth has sprigs, Fractured has shards, and Guardian has brackets. The sample Serpent and Hydra show that the shipped green scales and fins already create an enemy family worth preserving. Give bosses a unique body pose and anatomy before adding brighter effects. Prowler and Stalker use similar quadruped lines. Watcher, Carapace and Harrier hold distinct silhouettes in the same framing. The Effigy, Revenant and dark Wraith details fade into the well more easily.

The eight Wisps have distinct shapes at portrait size. Tide, Gale and Aurora use related flowing shapes but have distinct crests, tails and wings. Stone and Titan share a heavy mass and separate by moss and armor. Thorn's leaf ears are a readable alternative to the Ember/Void flame family. Ember's most valuable trait is the animated flame silhouette and at least two readable eye clusters. Its active and locked portraits have the expected style treatment. All eight habitats carry distinct geography. Existing Formation portraits reuse the same identity, although very small bench portraits lose detail.

The painted upgrade plate is rich as a sheet. Tap Conduit uses a narrow sword shared with damage-focused upgrades. A visible contact and lit conductor relate more directly to charge per tap. Leave the existing card layout, status, labels and painted Forge material. Collection repeated card art can be assessed later independently of the already differentiated seal previews.

Lumen is a triangle, Shards a faceted hex, Motes a pentagonal gem, Prisms a narrow diamond, Comets a directional streak and Sigils a medallion. They work with text and keep distinct outlines. The shipped coin set is the visual reference for future artwork. Existing resource color rules and affordability stay in place.

## Coverage and limits

- All 20 baseline WebP plates, all eight active portrait symbols, all 23 live enemy species, representative bosses and traits, all six live zone variants and six seals were visually reviewed. Bosses rotate through the same species. Evidence samples three trait presentations and one Luminous variant.
- Browser captures cover Rift, Wisp active and locked, Formation and Bonds, Workshop, Forge, Lab and catalogue, Ascension and Tree, Deeds & Quests, Comet unlocks, Collection, Settings, Wisp reference, daily reward, startup and return recap. The recap uses the real renderer and a synthetic reward record. The focused run exercises a trusted Guardian Tap and the real Ember ability path.
- Upgrade coverage includes affordable, unaffordable, locked and gold/maxed states in the dedicated browser suite. Full manual inspection of every individual study, upgrade and historical Journal entry remains open. Any equipped-gear interface must be established from live code before assigning scope. The observed progression icons represent upgrades rather than equipment slots.
- A follow-up walkthrough captured all 23 live boss bodies and all eight owned Wisp cards. The three timed samples per ability show how Tide's low ripple and Aurora's higher fan divide the support family. Stone and Titan share an impact language. Gale's angled cuts read quickly. The ranged and Lumen reward cues continue through text. The captured defeat blooms have different hues but near-identical impact shapes. Crit research contributes averaged damage in the active runtime. The encounter loop has no corresponding enemy attack animation sequence. [Boss rotation](../qa/pixel-art-overhaul-001/boss-roster.webp) · [Wisp cards](../qa/pixel-art-overhaul-001/wisp-cards-before.webp) · [Cast triplets](../qa/pixel-art-overhaul-001/wisp-abilities.webp) · [Tap and defeat](../qa/pixel-art-overhaul-001/combat-feedback.webp)
- Continuous human motion review, every cosmetic/encounter permutation, exact WebView 60 and physical device acceptance remain open. The triplets establish how discrete presentation changes across the sampled poses.
