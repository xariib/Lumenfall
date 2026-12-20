# QUALITY_001 — browser diagnostics and review

The user asked to use the recommended tools to improve Lumenfall. This chat owns
Chrome DevTools MCP, Playwright MCP, selected Agent Skills and evaluation of
Codex Action alongside existing AGENTS.md. Baseline main 8d14304f, Android
0.2.249. Branch tools/quality-001 in C:/lf-quality-001. PRs 63, 92 and 95
cover Play packaging, progression and Swift. Keep gameplay, saves, assets,
existing gates, Android packaging and release feed unchanged.

Acceptance in progress. Exercise both servers on the matching private Sites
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
Next, check integration, rerun diagnostics and exercise installation on main.
