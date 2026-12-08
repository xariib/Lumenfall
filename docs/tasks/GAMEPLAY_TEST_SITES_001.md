# Next gameplay test in ChatGPT Sites

On 8 December 2026 the user asked, “When testing game next time don't use emulator, use sites to do that”.

The feature owner recorded the testing preference in [AGENTS.md](../../AGENTS.md) and [project status](../PROJECT_STATE.md) against main `fa78fa4f`. Acceptance for this documentation change is that the startup instructions identify ChatGPT Sites for the next gameplay test and explicitly skip the Android emulator.

Verified with Node 24.22.3 using `node scripts/codex/check_context.cjs --task docs/tasks/GAMEPLAY_TEST_SITES_001.md` and an exact-line check of the instruction in AGENTS.md.

At the next gameplay test, open the revision under test in ChatGPT Sites and exercise the requested game flow there.
