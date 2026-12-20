# QUALITY_001 — browser diagnostics and review

The user asked to use the recommended tools to improve Lumenfall. This chat owns
Chrome DevTools MCP, Playwright MCP, selected Agent Skills and evaluation of
Codex Action alongside existing AGENTS.md. Baseline main 8d14304f, Android
0.2.249. Branch tools/quality-001 in C:/lf-quality-001. PRs 63, 92 and 95
cover Play packaging, progression and Swift. Keep gameplay, saves, assets,
existing gates, Android packaging and release feed unchanged.

Acceptance criteria. Exercise both servers on the matching private Sites
portable preview with isolated saves, capture measurements, verify reproducible
tooling and review access, integrate and check the resulting main. No emulator.

## Reproduce the optional browser check

Use Node 24, Chrome for Testing and the static directory for the corresponding
[private Sites game](https://lumenfall-gameplay-test.xarib.chatgpt.site/shard-harvest/).
The check reads the Sites portable checkout without changing or redeploying it.
It verifies every game file against this repository before opening a loopback
preview. Pass the directory containing the game HTML, fonts and branding.
Install dependencies outside this repository in an empty tools directory.

```sh
npm install --prefix "$TOOLS" --ignore-scripts --save-exact @modelcontextprotocol/sdk@1.32.3 @playwright/mcp@0.0.88 chrome-devtools-mcp@1.17.0
node scripts/codex/browser-check.mjs "$SITE_GAME" "$TOOLS" "$CHROME"
```

On this PC the tools directory is `$env:LOCALAPPDATA/Lumenfall/quality`,
Chrome is `chrome-win64/chrome.exe` under it, and the matching game directory is
`C:/lf-gale-site/.sites-checkout/dist/shard-harvest` (Sites commit 0b863f3d).
The two servers use separate disposable browser profiles. The preview returns
204 for Chrome's optional /favicon.ico request. The original static preview
returned 404 there. Other missing assets fail the check.

Playwright skips the intro and checks first-attack HP loss, the Ember upgrade
shortcut and return to the Rift, document width at 320/390/430 and console errors.
HP loss includes passive damage between snapshots. DevTools captures two lab
traces at 390 × 844, checks console warnings/errors and confirms the attack control.
The first navigation starts with a fresh profile. Reload reuses that session.
Largest Contentful Paint measures a visual event, not time to play. The game has
a timed, skippable intro. Treat LCP and layout shift as diagnostics, not gates.

The main Windows checkout has local Codex entries `lumenfall_devtools` and
`lumenfall_playwright` in `.codex/config.toml` using these packages and browser.
Both use isolated headless Chrome. DevTools statistics and CrUX queries are off.
The project-local [Browser Testing with DevTools skill](https://github.com/addyosmani/agent-skills/tree/6d9652ef3c1d10676d2bd61284e66c86cd3c6b41/skills/browser-testing-with-devtools)
and MIT license are installed in `.agents/skills/browser-testing-with-devtools`.
These two local paths are ignored. The script runs independently of Codex settings.

## Optional read-only review

Run [Codex review](https://github.com/xariib/Lumenfall/actions/workflows/codex-review.yml)
on main with 0 for an installation check without inference. A positive PR number
requests a model review using the repository OPENAI_API_KEY secret and may incur
API charges. The workflow checks out trusted main, downloads the diff as data
and keeps review output in the run summary. No PR comments, automatic triggers,
write permissions, publishing or changes to required checks. A missing key
stops review with an explicit error. The installation check is separate.

## Initial checks

Node 24.24.0, Chrome for Testing 159.0.8154.112. The 48 preview assets matched.
The three Playwright widths passed. An intentionally stale HTML copy was
rejected before launch. The context check and actionlint 1.7.12 passed. The
existing repo had no OPENAI_API_KEY secret. Codex recognizes both local servers.

Chrome sometimes omitted LCP from its trace summary even with a longer capture.
The check also reads first paint with content and buffered LCP from the browser,
marking missing LCP as unavailable. Exit code 2 preserves DevTools warnings
alongside measurements. A short capture showed 2528 ms first LCP, 971 ms on
reload and zero layout shift on both. These are individual desktop measurements.

[INTRO-FOCUS](../project/KNOWN_ISSUES.md) appeared on the unchanged game in a
longer trace. Chrome blocked aria-hidden on #startup-intro with #startup-skip
focused. playStartupIntro marks the dialog hidden before closeOverlay restores
focus, with a 430 ms exit on new games. Record this for separate app work.
No physical accessibility, WebView or Android performance claims.

Changed paths are the browser runner, manual workflow, local ignore entries,
this checkpoint, project status and the findings register. No new binding rules.

## Integration and remaining work

[PR #121](https://github.com/xariib/Lumenfall/pull/121) merged at
[00a5943d](https://github.com/xariib/Lumenfall/commit/00a5943db40d33a8b447630b5ef4181ecd226b99).
The tested PR merge f23c805f and main had identical tree 1a2024f6.
All eight applicable workflows passed, including all 11 jobs in
[pre-merge validation](https://github.com/xariib/Lumenfall/actions/runs/50605703115).
Two Prism workflows skipped under their existing conditions. Self-review only.

[Results and run IDs](../qa/quality-001/results.json) include the integrated
48-file browser check, three widths, zero reported CLS at trace precision,
and a 20.8 HP drop including passive damage. First-visit LCP was 6236 ms,
reload 324 ms. Timings varied substantially between runs. Neither is a target
or evidence of a speedup. Two additional early combat samples showed no frame
interval over 50 ms during the 12 seconds measured after each warmup.
Startup order passed 72 checks and 209 save-read boots. Context, whitespace
and actionlint passed again. Both installed MCP configurations launched.

The integrated trace was clean. Separate Playwright samples on the same game
confirmed Skip intro still held focus after aria-hidden changed. The normal
animation kept the button focused for about 445 ms before the dialog stopped
displaying. Enter, Escape, timer and reduced motion all reached the Rift.
Address INTRO-FOCUS in a separate app task with accessibility regression coverage.

[Codex Action setup](https://github.com/xariib/Lumenfall/actions/runs/50606883200)
passed on main with input 0. No inference ran. Live model review is still
blocked by the absent repository OPENAI_API_KEY. Once configured, dispatch with
a PR number and verify the review summary. No app build or release was needed.

Separate follow-up. GitHub reported existing default-branch dependency alerts
during the push. Their relevance to shipped code has not been assessed here.
