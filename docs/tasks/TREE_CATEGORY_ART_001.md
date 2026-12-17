# Ascension Tree categories and backgrounds

The player asked, “Inside the ascension tree there should also be made the category with backgrounds like forge and lab”.

This feature chat owns the Tree presentation on `feature/tree-category-art-001` in `C:/lf-tree-art`. Baseline main `244ab2536dd38b7f569448f563015e1caa42a65c` ships Android 0.2.244. The Tree lists 19 active paths without headings. The [Tree upgrades](TREE_EXPANSION_001.md) already have four group names for the expansion. Match the [Workshop artwork and saved open states](WORKSHOP_CATEGORY_ART_001.md). Preserve every path, rank, price, effect, unlock, purchase state and save. No progression migration.

Check that each active upgrade appears once, headers are illustrated in both states, and touching, using the keyboard, refreshing and reloading preserve the intended choices. Exercise narrow layouts and enlarged text, the existing Workshop and Tree regressions and the [private gameplay Site](GAMEPLAY_TEST_SITES_001.md). Review and integrate, check the exact integrated version and follow [Android delivery](OFFICIAL_IN_GAME_FEED_001.md). The open Swift Recovery PR #95 touches Forge code, #92 measures Tree progression and #63 concerns Play. All three have status entries on their own branches.

In progress. Next run the baseline and implement the Tree groups.

## Implementation and baseline

The Tree in `index.html` groups cards for display only. Swift Ascension goes with Prism paths, Cheaper Recruitment with Recruitment and Echoing Rest with Automation alongside offline retreat. New beginnings retains all six carryover paths. All groups start open and use the Workshop toggle, focus and local preference handling. [Four original paintings](../qa/tree-category-art-001/illustrations.md) in `branding/art/workshop/` and matching tints in `branding/art/gallery.css` use the existing header and expanded card styles.

Node 24.24.0 and Chrome 141.0.7390.37 passed the baseline Workshop suite (89 checks), Tree core (10,486) and reduced motion at 320/390/430px. The default local browser reports reduced motion, so the baseline normal-motion check stopped on its preference assertion at all three widths. The project's `LUMENFALL_QA_DOM_TRANSPORT=pipe` sets the requested preference and passed without changing the system or test. The changed version passes both modes in that transport, plus the same core checks and 101 assertions in `node tests/behavioral/lab-speed-controls.cjs index.html --workshop-history`. The expanded coverage in `tests/behavioral/workshop-history-ui.cjs` verifies category membership, painting, spacing, independent folding and a purchase. Source validation and context passed. Private Site, integrated checks and release pending.
