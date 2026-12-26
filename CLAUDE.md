# Lumenfall

@AGENTS.md

Start from the current `main` in `xariib/Lumenfall` for new work. If the owner
asks you to continue an existing task, open its `docs/tasks/<FEATURE_ID>.md`
checkpoint and verify the recorded branch, commit and PR before editing.

1. Read [project status](docs/PROJECT_STATE.md) for recent deliveries and the
   [December handoff](docs/tasks/CLAUDE_HANDOFF_001.md) for the transfer snapshot.
   Check GitHub for current PR state when resuming open work.
2. Read the checkpoint for the requested task. Use the
   [source index](docs/CONTEXT_INDEX.md) for requirements and evidence, and
   [known issues](docs/project/KNOWN_ISSUES.md) for recorded limitations.
3. Use the [setup and test guide](docs/project/CODEX_START.md). Run
   `node scripts/codex/check_context.cjs --task docs/tasks/<FEATURE_ID>.md`
   with the actual checkpoint path. See the
   [feature workflow](docs/project/FEATURE_WORKFLOW.md) for delivery.

The live web game is [index.html](index.html). Browser regression tests are in
[tests/behavioral](tests/behavioral), and Android packaging is in [mobile](mobile).
The tracked source and checks work independently of the previous chat or its
local extensions. The task checkpoint records any account-specific access needed
for private Sites, hosted model review or Android signing.
