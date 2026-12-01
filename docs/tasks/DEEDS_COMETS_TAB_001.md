# DEEDS_COMETS_TAB_001 — Comets tab in Deeds

## Request and baseline

“Can you move exclusive comet unlocks and collection from deeds into a tab for it self inside the deeds menu”

Work from main `82e68b03ab063ca6ef79f3891fee09fab497d58c` in `C:/lf-deeds-comets-tab` on `feature/deeds-comets-tab-001`. The existing checkout holds unrelated work. The two open PRs concern the trailer and Google Play packaging and have no overlapping game HTML or behavioral runner changes.

## Acceptance

- Open Deeds to Daily Quests and Deeds. A Comets tab within that menu shows Exclusive Comet Unlocks and Collection, with any associated legacy Comet Journal entries.
- Keep the existing purchase prices, affordability updates, theme choices, legacy entitlements and saved progress. Preserve the five main navigation destinations and the Rift's fixed viewport.
- Verify touch and keyboard switching, readable controls on narrow phones, separate scroll positions, and purchasing and equipping through the moved surfaces. Follow the [feature workflow](../project/FEATURE_WORKFLOW.md) for integration and Android verification.

## Checkpoint

`index.html` reuses the existing nested tab and scroll behavior. The main Deeds button opens Deeds & Quests, while Comets contains the shop, Journal and Collection. The Encyclopedia points to the new location. Existing purchase, reward, theme and save logic is shared by the same controls. The installed Android check now opens both tabs before testing theme persistence.

The first staged offline UI check caught an illustration rule still targeting Deeds. `branding/art/gallery.css` now gives the moved offline notice its original illustrated header and opaque reading surface. The driver visits Comets for the notice and returns to Deeds for milestone counters.

Baseline Chromium 158.0.8127.36 passed the permanent-upgrade UI on 18 profiles and collection prices on 12 profiles. The candidate passed the same profiles after routing the existing checks through Comets and adding touch, keyboard, separate scroll restoration and theme-save assertions. Node 24.22.3 matched all four full offline endpoint states and canonical digests before rebinding the source hash. [Offline replay](../qa/deeds-comets-tab-001/offline-replay.json)

The signed Android 0.2.200 candidate reached both Deeds sections with native touch and saved the Default and Ember themes to both slots. The first attempt lost its WebView connection during the later Wisp migration check. The retry passed the complete upgrade, updater and retail launch checks. The final browser fixtures check both labelled Deeds panels and use Comets for the existing capped, locked and affordability checks. These test updates retain the signed candidate's production bytes. [Candidate run](https://github.com/xariib/Lumenfall/actions/runs/46689916150)

Next, run GitHub validation and the signed Android upgrade checks for [PR #83](https://github.com/xariib/Lumenfall/pull/83). Physical-phone and exact WebView 60 acceptance are pending.
