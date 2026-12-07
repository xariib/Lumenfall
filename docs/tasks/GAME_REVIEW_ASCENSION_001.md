# Game review and anytime Ascension

The owner requested a game-wide debugging and fair-play review, clearer and shorter cards, current Encyclopedia and Settings information, and manual Ascension at any point. Only clearing beyond the highest rewarded Rift should qualify for record rewards. Shorter runs should earn roughly 5–10% at most.

Work started from main at f5e548df on feature/game-review-ascension-001 in C:/lf-anytime-ascension. The only open PR at startup was #63 for a separate Android Play candidate. The original checkout contains untracked attachments and is untouched.

Baseline on Node 24.22.3 passed source validation, 341,654 independent Prism assertions and 1,924 team progression checks. The old code rejects manual resets before clear 15 and on all ties or lower clears. The wallet commits with both save slots. Existing save files record the highest rewarded clear but do not record its actual payout.

The owner clarified that 30 was an example, the current numbers must remain, and the only implementation requested is anytime manual Ascension with 10% of the previous record payout until surpassing that record. Scope follows this correction. The UI shows the rule in Ascend, the tutorial, Settings and Encyclopedia. The unrelated catalog, menu and card changes explored locally are excluded.

The first Prism reward still requires clear 15. Earlier restarts grant no currency, Deed/daily Ascension count or refresh of spent Resonate uses. From clear 15, every tie or lower clear pays a flat tenth of the actual payout at the highest rewarded Rift, rounded down to whole Prisms. Every repeat uses the same receipt. A higher clear uses the original reward formula including purchased bonuses and sets a new receipt. Old saves retained depth but omitted payout. Their record and wallet remain intact and their next record establishes the exact repeat reward. Preview also bounds an inconsistent receipt by the maximum possible payout at the recorded Rift. The payout receipt is committed alongside the wallet.

Acceptance covers no-progress resets, first and repeated rewards, higher records, threshold and fractional rewards, Farm, save migration, rollback, restore, live/offline retirement of automation, mobile controls and signed-device save preservation.

Local checks passed for the 341,654 independent Prism assertions, 4,734 persistence and payout checks, 15,664 Tree economy checks, 2,020 team progression checks with negative controls, 4,948 old-engine checks on Node 8.3 and the pre-existing fair-play suites (113 and 277 checks). New coverage earns a real 30-Prism reward using the original curve and verifies flat 3-Prism payouts at multiple lower depths, reloading, Farm, a zero-progress reset, a new record, failure/retry and an inconsistent receipt. Product changes are in index.html, plus the Ascension regression tests and rule documentation.

[PR #90](https://github.com/xariib/Lumenfall/pull/90) first ran at be4aa4bd. Initial CI found an extra zero receipt on untouched saves and two Lab negative controls anchored to the prior reset line. The correction writes the field only after a record and keeps the original paid-slot defect controls active. The actual formation rebuild test now checks that repeats preserve the intended team and reset the run. The browser Prism layout/input suite passed 504 checks. A local browser contract timed out during concurrent tests and passed on its isolated retry.

Four paired eight-hour replays made 115,200 independent one-second advances per version. All save fields, kill counts and canonical endpoint hashes matched main. Only the reference source digest changed. [Offline replay evidence](../qa/anytime-ascension-001/offline-replay.json)

The second PR run at 2c8bf4dd hit the 25-second browser deadline in the Prism grid. Each fixture was rendering the same full layout twice. The revised test uses one render and verifies it against the state before rendering. All four positive browser scenarios passed locally, and all five negative controls caught their intended defects with the original timeout.

At 479b4a29 the Tree suite passed on GitHub. In the broader Farm suite, the audit still treated a depth lock and an increased milestone counter as proof of a single manual action. Its updated audit observes the actual manual command and rejects a second mutation in the same command, including an otherwise zero-credit reset. It independently checks milestone eligibility. The full one-hour Farm parity scenario passed locally with all three causal defect controls.

Status is in progress. Next action is PR validation, integrated checks and signed device acceptance.
