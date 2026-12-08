# Swift Recovery pacing

8 December 2026. Owner is this feature chat. Baseline main e111a796. The player approved ranks 8, 9 and 10 at record Rifts 140, 300 and 500 and asked to retain maximum recharge speed and permanent Support uptime in late play.

Previously Swift ranks 8–9 opened at Rift 65 and rank 10 at Rift 140. The [fresh campaign benchmark](../qa/workshop-mastery-simulation-001/README.md) reached the old cap in 24 simulated hours. The approved target is a Rift record. Calendar time to the new cap has not been measured.

The implementation changes the Swift entry in the Forge unlock table. Ranks 1–4 open at Rift 1 and 5–7 at Rift 25. Prices and earned effects use the existing paths. Ten single purchases cost 4,317 Shards. At ten ranks a full natural recharge takes 10/3 seconds. Historical purchases and their original refund follow the [Swift Recovery contract](SWIFT_CURRENT_001.md).

The [year-earned Support decision](../decisions/2026-11-17-year-earned-support.md) keeps the 13-second recast minimum through Endurance 7. At Endurance 8, Tide and Aurora each have a 5.4-second buff with a 4.8-second minimum between casts. Swift 4 already supplies enough charge for that interval. Eight ranks take at least 360 dedicated research days after access.

## Checks and delivery

Node 24.22.3. Baseline checks passed on e111a796 (242 Forge band assertions, 22 Swift groups including 110 purchase cases, 11,886 Support checks). No failure observed in this baseline selection. The implementation and updated fixtures are in index.html and tests/behavioral/{forge-expansion.cjs,swift-current-core.cjs,r3-destinations.js}. The new cases check all four band boundaries, manual and Max purchases, queue waits, wallet preservation and record-based unlocking while farming a lower Rift. Existing cases check historical paid ranks after reload.

Candidate product SHA-256 c0d2642533f86461e363ae44c3bdda22d9a51b2ccd566d14d4c75ea7ad86abb4. Forge expansion passed 9,689 assertions including 270 band assertions and rejected all 26 negative controls. Swift passed 22 groups, 110 purchase cases and 16 negative controls. Legacy Swift passed 173 checks. Support passed 11,886 checks and rejected six negative controls, including tests for premature continuous uptime, lost duration and shortened research.

Published the exact candidate HTML to the existing owner-private [gameplay test Site](https://lumenfall-gameplay-test.xarib.chatgpt.site), Site source 64b5c7cf, deployment appgdep_6b17f40d3e9c81918c421a4e604a7c18. Hosted gameplay acceptance remains open. Browser control stopped because it could not verify the active browser URL on Windows. The Android emulator was skipped.

Next actions are PR checks, integration and integrated checks, hosted gameplay verification and the signed APK/device release process. The [Play Protect procedure](PLAY_PROTECT_NEXT_UPDATE_001.md) requires retained green evidence on the exact candidate before Android publication.
