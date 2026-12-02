# Lumenfall art direction

Proposed for benchmark acceptance under [PIXEL_ART_OVERHAUL_001](../tasks/PIXEL_ART_OVERHAUL_001.md). Existing visual decisions remain authoritative.

Lumenfall takes place among observatories and sluices built to catch falling light. Old bronze clasps hold chipped crystal lenses. Water reflects the structures beneath them. Creatures nest in those ruins and carry traces of the same materials. The recurring shapes are split crescents, inset lenses, interrupted masonry and off-center crystal cuts. Put those details where something is built, worn or repaired, so they read as part of the world.

## Media and hierarchy

| Medium | Use | Treatment |
| --- | --- | --- |
| Native pixel art | Rift inhabitants, active Wisp portraits, encounter staging, short-lived spell frames, selected upgrade emblems | Readable masses first. Use shared dusk shadows and hard alpha. Preserve body profiles, clear eye placement, and visibly different anatomy. |
| Painted illustration | Menu header plates, research scenes, Journal, daily and larger flavor surfaces | Preserve shipped paintings with a quiet value behind text. Match light direction and material colors when commissioning additional plates. |
| SVG and CSS geometry | Production mark, navigation, six seals, controls, borders, role/trait overlays | Keep labels and touch targets independent of decoration. Use distinct silhouettes in each currency and navigation slot. |
| HTML type and status | Currency values, damage, HP, prices, locks, focus, progress bars | Reserve cream and strong contrast for information. The rarity border and status semantics remain authoritative and readable at 200% text. |

Keep the canonical [Rift Crystal](../../branding/lumenfall-mark.svg), open gold arcs, diamond facets and gold orbit. Base navy is #081027, warm gold #E6B759 and prism violet #8C78FF. The Android launcher and splash come from the production SVG. [Brand decisions](../brand-reference/production.md)

## Drawing vocabulary

- Dusk ramp from #14142B through #23324C and #354964 to #6385A0. Use the intermediate navy on lit edges against the Rift well. Limit #ACD9D9 to precise edges or eye accents.
- Ember ramp from #742F47 through #B74442 and #EE7647 to #FFC066 and #FFF0B0. Keep eye whites as separate clusters in a dark face. Use warm gold on the near facets and cool ink where fire recedes.
- Jade #386757 → #70A18A supports the first Serpent. Brass #A57553 → #FFC066 reads as old worked metal in short cuts with interrupted highlights. Slate wears pale chips. Crystal uses planar edges and a single internal light seam. Living energy curls or sheds brief fragments.
- Aim key light from above left. Treat warm emission as local fill across an adjacent edge. Let the opposite side fall into the scene range. Use darker edge clusters in shade and interrupted colored contours in light. Keep dithering for a deliberate material transition at native size.
- Read largest shape, then head/center of mass, then material. A regular Prowler stays horizontal and alert. The first Serpent boss has a concentrated head with brass armor, a stepped coil and a heavier mass. Trait crests retain their existing function. Luminous variants have distinct existing indicators and keep their current reward rules.

## Rift depth and mobility

Use a middle distance of layered architecture and open water with a calm center behind the seal. Frame the edge with broad near structures and a few small lit recesses. Keep the seal and support cues legible over all backgrounds. Start future zone treatments from the same material vocabulary and change depth order, architecture and landmarks. Use Echo-safe repeatable modules and preserve region tint, names, ring selection, six unlock conditions and screen footprint.

Use 32×32 for small companion portraits, 64×64 for encounter bodies, 192×144 for the trial environment, 144×72 for the trial habitat, 24×24 for an instrument and 16×16 for a wallet glyph. Place 32×32 spell cells on one PNG row with a fixed center. Prefer integer device-pixel scale and nearest-neighbor raster sampling. Existing responsive SVG and CSS slots can land at fractional display scales. Inspect at 1× and device DPR with real viewports before approving any export.

## Wisp continuity

| Live ID | Read at small size | Habitat, role and motion cue |
| --- | --- | --- |
| ember | Twin flame tips, visible face, hooked ember tail | Sheltered lava channel. Nova Burst condenses, opens into hot fragments, then dissipates. |
| tide | Curled droplet with wave crest | Sea-cliff current. Blessing expands a readable low ring around allies. |
| stone | Low forward stone shoulders and broad hands | Mossed arches. Bulwark Slam makes a low impact with deliberate weight. |
| gale | Ribbon silhouette tapering into a pointed head | Wind-cut snow spires. Piercing Volley uses aligned cuts, with existing Shard feedback. |
| thorn | Leaf ears and bark legs | Sunken root grove. Bloom Surge opens outward and retains its Lumen cue. |
| void | Curved crescent limbs around negative space | Violet singularity. Void Nova collapses inward. |
| aurora | Wide curtains over a centered narrow face | Aurora ridge and still water. Radiant Blessing fans around the party. |
| titan | Broad gold plates with an isolated core | Gold citadel. Titanic Slam travels downward, with a large silhouette and a short recovery. |

Preserve paint matches and references across Wisp cards, the Formation list, Rift party and Journal. Rank and rarity can add restraint, more deliberate symmetry or stronger material definition; they must remain readable alongside written status. Use approved hold times from the runtime as presentation reference. Keep effects bounded, reduced-motion compatible, and downstream of simulation. [Quality review](QUALITY_STANDARDS.md)
