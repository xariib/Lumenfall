# Lumenfall art benchmark progress

Status **open for art acceptance and Android verification**. Main baseline 975640057ee9cebe791fc7c65b6ea388913d648c. Candidate branch art/lumenfall-pixel-overhaul.

## Evidence and tools

- The [visual audit](VISUAL_AUDIT.md), [inventory](ASSET_INVENTORY.json), [art direction](ART_DIRECTION.md), [quality standards](QUALITY_STANDARDS.md) and [sequenced plan](ART_OVERHAUL_PLAN.md) capture the observed renderer, art evaluations and acceptance criteria. The [repo skill](../../.agents/skills/lumenfall-pixel-art-director/SKILL.md) was scaffolded and validated with the bundled Skill Creator. Codex loads the repository's .agents/skills folder.
- PixelLab returned MCP initialize and tools/list with 142 tools, server 0.2.0. Published capabilities include characters, tiling, frame templates, image editing, palette and grid repair, VFX and its pixel workbench. Trial fit is strongest for consistent companion sets, effects and editable tile components. Authenticated generation requires an account token and applicable credits or subscription. [PixelLab MCP](https://www.pixellab.ai/mcp)
- Retro Diffusion returned MCP initialize and tools/list with 33 tools, server 2.14.7. Its tools support reference-led assets and equipment sheets, sequential animation, palette conversion, edit estimates and grid recovery. Trial fit is strongest for silhouette studies and reference-led instrument families. [Retro Diffusion API and MCP](https://retrodiffusion.ai/app/guide/api)
- Neither token was present in the environment. Network discovery succeeded without authentication. Account and generation calls, connection registration and paid jobs remain unperformed. The two URLs and suggested token names for a later supported Codex configuration are below. Generations should retain exact prompts, input rights, model settings and edited output provenance.
- Aseprite CLI was absent from PATH and the local tool scan. Node 24.22.3 authored the nine PNGs at native size, Chromium decoded and inspected pixels, and existing Sharp produced evidence sheets. This pass used local drawing and two native alternative designs. [Aseprite CLI](https://aseprite.org/docs/cli)

Suggested local configuration once the owner has authorized provider access and placed tokens in their environment.

```toml
[mcp_servers.pixellab]
url = "https://api.pixellab.ai/mcp"
bearer_token_env_var = "PIXELLAB_API_KEY"

[mcp_servers.retrodiffusion]
url = "https://mcp.retrodiffusion.ai/mcp"
bearer_token_env_var = "RD_API_KEY"
```

## Verification to date

| Check | Result |
| --- | --- |
| Source validation | Passed both inline scripts and DOM contract. The final candidate keeps all index.html bytes and native code identical to main. |
| Visual audit (main / candidate) | 2,307 assertions each, 16 profiles, no reported findings. |
| Pixel benchmark (main / candidate) | 25 / 51, 3 mobile profiles including 320×600 at 200% and 430×932. Same trusted Tap and Ember ability path, reduced-motion check and matched seeded captures. |
| Upgrade-state browser test | 15,348 checks passed. |
| Rift cosmetics browser test | 167 samples passed. |
| APK input staging | Every new file decoded, RGBA edges fully transparent or opaque, within measured seal radius. Recursive web staging matched all nine unique files. |
| Skill Creator | Validator passed. |
| Android APK | Established workflow is dispatch-only. The unpublished build stopped at the dependency audit before assembly. |

[Browser and staging receipt](../qa/pixel-art-overhaul-001/browser-evidence.json) · [Rift comparison](../qa/pixel-art-overhaul-001/compare-rift.webp) · [Cards comparison](../qa/pixel-art-overhaul-001/compare-cards.webp)

The nine native PNG files total 6,382 bytes and 209,408 bytes of nominal decoded RGBA storage. The production web payload grew by 9,939 raw bytes, including gallery.css. The original shipped paintings and the Ember SVG remain in the game. With identical 390×844, DPR 1 and software-rendering settings, the 90-second browser samples measured 33.4 versus 49.9 ms rAF p95, 11.22 versus 10.40 seconds of renderer task time, and 4.34 versus 4.13 MB of JS heap. Both peaked at four effect nodes. Desktop workload was uncontrolled. The measurements show mixed cost and do not establish an Android performance improvement.

Next action is to review the paired screens and complete the unpublished candidate APK checks. Then confirm or iterate the proposed direction before any asset production beyond the benchmark. The physical-device visibility, TalkBack, exact WebView 60 DOM, long idle stability and complete animation walkthrough remain open.

## CI and extended verification

[Draft PR #85](https://github.com/xariib/Lumenfall/pull/85) reviews the benchmark. [Unpublished Android run 46832743786](https://github.com/xariib/Lumenfall/actions/runs/46832743786) failed before APK assembly at the dependency audit. The same lockfile and package-lock-only audit on main and the candidate produced four moderate findings and one high finding for tar. The reported failure is outside the visual change. The required gate was preserved. Main's 0.2.201 APK is 6,132,833 bytes and passed exact packaged-asset comparison. The candidate APK size, signed upgrade, emulator launch and device measurements are pending the dependency fix. The first pre-merge run also hit the dependency gate, a Browser.getVersion deadline before stationary-purchase assertions, plus two art integration failures. The final candidate retains the original Ember symbol and boss trait outline. It leaves index.html identical to main so the existing source-bound offline oracle stays valid. Local Rift Status, both offline browser cases and the 496 stationary-purchase checks passed after the repair. [Local audit comparison and check evidence](../qa/pixel-art-overhaul-001/runtime-and-android.json)

The focused Rift unlock/framing runner passed 117 checks. The browser accessibility scenario passed five mobile profiles and 16 presentation states each. The 12-hour offline regression passed 34 cases. The roster walkthrough covers all 23 boss bodies plus 24 ability frames, eight active Wisp portraits with their habitats, trusted tap and three real defeat types. It passed 30 checks per version. Reproduce with node tests/behavioral/pixel-art-roster.cjs index.html followed by an evidence output directory.

Three clean 390×844 Chromium contexts per version loaded the real game with external HTTPS blocked. Median FCP was 140 ms on main and 148 ms on the candidate. Median readiness including the intro was 2,028 ms on main and 2,066 ms on the candidate. The timing result is mixed alongside the short combat measurements and justifies a repeated device profile after the APK blocker is removed. [Cold-start and offline receipts](../qa/pixel-art-overhaul-001/runtime-and-android.json)
