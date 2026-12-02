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
| Source validation | Passed both inline scripts and DOM contract. Game and updater script bodies byte-identical to main. |
| Visual audit (main / candidate) | 2,307 assertions each, 16 profiles, no reported findings. |
| Pixel benchmark (main / candidate) | 24 / 43, 3 mobile profiles including 320×600 at 200% and 430×932. Same trusted Tap and Ember ability path, reduced-motion check and matched seeded captures. |
| Upgrade-state browser test | 15,348 checks passed. |
| Rift cosmetics browser test | 167 samples passed. |
| APK input staging | Every new file decoded, RGBA edges fully transparent or opaque, within measured seal radius. Recursive web staging matched all nine unique files. |
| Skill Creator | Validator passed. |
| Android APK | Established workflow is dispatch-only. Native build proof remains pending. |

[Browser and staging receipt](../qa/pixel-art-overhaul-001/browser-evidence.json) · [Rift comparison](../qa/pixel-art-overhaul-001/compare-rift.webp) · [Cards comparison](../qa/pixel-art-overhaul-001/compare-cards.webp)

The nine native PNG files total 6,382 bytes and 209,408 bytes of nominal decoded RGBA storage. Combined index, gallery stylesheet and new image payload is 926 raw bytes smaller. The original shipped paintings remain available for other surfaces. Under 8 seconds of sequential live-tick captures at 390×844, baseline versus candidate rAF p95 was 49.9 versus 33.4 ms, CDP renderer task time 1.036 versus 1.122 seconds, and JS heap 4.09 versus 4.04 MB. These are brief software-rendered Chromium samples and show mixed cost. Startup timing, decoded renderer memory, sustained thermal behavior, GPU and battery require separate verification.

Next action is to review the paired screens and complete the unpublished candidate APK checks. Then confirm or iterate the proposed direction before any asset production beyond the benchmark. The physical-device visibility, TalkBack, exact WebView 60 DOM, long idle stability and complete animation walkthrough remain open.
