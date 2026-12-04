# WISP_DPS_SCREENSHOT_001

The player asked whether the damage numbers in their Wisp roster screenshot
are correct. Scope is diagnosis of the four visible passive DPS readouts and
their adjacent Empower quotes. Acceptance is a comparison with the shipped game
formulas and an explanation of the gap. This chat owns the diagnosis.

Baseline main f33a8b8c, Android 0.2.207 product 752a7f6d. The task record is in the
isolated docs/wisp-dps-screenshot-001 worktree at C:/lf-wisp-dps-screenshot.
The original checkout is on an older feature. The only open PR at startup
was the separate Google Play candidate. Product code is outside task scope.

[Wisp display contract](WISP_RIFT_DISPLAY_001.md) and
[later-Wisp price requirements](WISP_GAMEPLAY_PACING_001.md) apply.
The comparison uses the integrated release source.

## Result

On Node 24.22.3 a VM loaded the release's full game script and ran
`spiritPower`, `wispPower`, `chipEffectivePower`, `spiritCost` and the game's
number formatters on a fixture with the visible levels and rarity. Each
displayed DPS was treated as a rounding interval, divided by its level- and
rarity-derived Power. The four intervals intersect at a shared multiplier
between 15.713927 and 15.715266. Passing the midpoint as the combined damage
factor reproduced all four displayed values. The unmodified Empower price
formula reproduced all four quotes with default cost modifiers.

| Wisp | Level | Rarity | Power | Passive DPS | Next Empower |
| --- | ---: | --- | ---: | ---: | ---: |
| Ember | 151 | Rare | 5,197,161.375 | 81.67M | 1.03B |
| Tide | 137 | Rare | 2,847,867.75 | 44.75M | 1.12B |
| Stone | 122 | Rare | 2,371,497.57 | 37.27M | 1.08B |
| Gale | 51 | Common | 1,989 | 31.26K | 1.20B |

The quadratic damage term starts after level 70. Rare multiplies Power by
2.25 versus Common's 1. Gale's higher unlock-economy base drives its comparable
price. At the fitted factor, the next Empower adds about 825 passive DPS for
Gale and 2.03M for Ember. Gale's ability hit and Shards are calculated separately.
The bench control removes Gale from active damage in the same fixture.

Result is consistent with the shipped formulas. The player's app version and
individual research, Bond and Support values are unavailable from the image.
The fit checks consistency, with no reconstruction of the player's save. This
answers the diagnosis. A pacing or gameplay change would be a separate request.
