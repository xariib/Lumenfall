# CLAUDE_HANDOFF_001 — continue Lumenfall from GitHub

The owner asked to put the project on GitHub so Claude can continue with a clear
starting point. This handoff covers the checked-out project and its Git history.
The starting baseline was `a906aad0962355f9ee2033ec5abe2e98b214fd1e` on `main` in
`xariib/Lumenfall`. There were no uncommitted changes to tracked product files.
The handoff changes `CLAUDE.md`, `README.md`, `docs/PROJECT_STATE.md` and this
checkpoint. Existing rules are imported from [AGENTS.md](../../AGENTS.md).

## First session

Start from the default branch and read [CLAUDE.md](../../CLAUDE.md). Use
[project status](../PROJECT_STATE.md) and the checkpoint for the owner's next
request. Run the context check with that task's file. Follow the specific task's
branch and verified version if resuming a PR. The owner chooses the next task.

At handoff, the last published Android build was [0.2.249](https://github.com/xariib/Lumenfall/releases/tag/android-1000249).
[Browser diagnostics](QUALITY_001.md) and the Codex Action installation check are
complete. Model review needs a repository `OPENAI_API_KEY` secret. The known
[INTRO-FOCUS issue](../project/KNOWN_ISSUES.md) is open. If assigned, reproduce
focus transfer on intro dismissals by timer, keyboard and touch, including
reduced motion. The prior check and evidence are linked in QUALITY_001.

Open PRs verified at handoff were [#63, Google Play packaging](https://github.com/xariib/Lumenfall/pull/63),
[#92, draft Ascension Tree study](https://github.com/xariib/Lumenfall/pull/92) and
[#95, Swift Recovery pacing](https://github.com/xariib/Lumenfall/pull/95).
Check their live status if assigned any of this work.

## Preserved Git history

The `handoff/2026-12-26/*` branches retain older local Git tips for reference.
Start gameplay and feature work from the current `main` or assigned PR branch.

| Original branch | Commit | Snapshot suffix |
| --- | --- | --- |
| `ci/delivery-speed-001` | `c69e7a81` | `delivery-speed` |
| `ci/delivery-speed-verified` | `783645d5` | `delivery-speed-verified` |
| `codex/retain-android-rift-20261216` | `7da3329b` | `android-rift-retained` |
| `docs/game-startup-001-delivery` | `a6cc3a81` | `game-startup-delivery` |
| `fix/exploit-balance-hunt-001` | `c9c09c94` | `balance-hunt-delivery` |
| `release/android-five-changes-001` | `a11d1712` | `android-five-changes` |
| `release/play-protect-gate` | `574c206b` | `play-protect-gate` |

The older `feature/damage-schema-tap` tip is already available as
[commit e8e5752d](https://github.com/xariib/Lumenfall/commit/e8e5752d1a35b0aa55521dc9d88e6420940ce09b).
GitHub declined an additional branch for this commit because it modifies a
workflow and the local Git credential lacks workflow scope.

The public repository contains the tracked product, project decisions, evidence
and recovery material. Local chat attachments, machine-specific backups, Codex
configuration and installed tools are outside the transfer. Reproduce the
tracked checks with the [setup guide](../project/CODEX_START.md). Private Sites
access, model credentials and Android signing depend on the assigned task and
the available accounts.

## Acceptance

Before publishing, the context check passed with the handoff task selected on
Node 24.24.0. The archive check passed 1,509 checks over 96 sources. Historical
Git objects were reviewed by path and checked for common credential patterns.

Verify the context checks, the GitHub default branch entrypoints, and the saved
branch tips from a fresh checkout. Documentation and historical Git snapshots
carry no APK release scope.
