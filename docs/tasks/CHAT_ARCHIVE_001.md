# Archive Lumenfall chats on request

On 11 December 2026 the user asked, “Update the shared Lumenfall instructions so chats only get archived when I ask you to.”

At baseline `157fa7a2`, the shared instructions directed the owner to archive a chat after verifying completion and saving its checkpoint. The user had already asked to keep chats open, and another task chat archived itself after delivery.

The [startup instructions](../../AGENTS.md), [feature workflow](../project/FEATURE_WORKFLOW.md), [handoff template](../HANDOFF_TEMPLATE.md) and [account recovery prompt](../project/ACCOUNT_RECOVERY.md) now require an explicit request for the specific chat. Completed chats stay open. The [source index](../CONTEXT_INDEX.md) and [project status](../PROJECT_STATE.md) point to the current guidance. This decision supersedes archive steps in older task records.

The task owner verified the four instruction files on `docs/chat-archive-on-request` with Node.js 24.22.3. Each contained the request requirement and passed a check for the removal of its old completion-based instruction. The baseline and revised task context checks passed. The revised check included all 1,509 archive integrity checks and 96 historical sources:

```sh
node scripts/codex/check_context.cjs --task docs/tasks/CHAT_ARCHIVE_001.md --archives
```

The documentation diff passed `git diff --check` and self-review. After delivery, leave this chat open.
