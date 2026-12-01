# GAMEPLAY_TRAILER_001 — Lumenfall gameplay trailer

Create a 30–45 second trailer for Lumenfall showing how a new player starts
and what they can achieve later. Acceptance covers a playable MP4, accurate
gameplay captions and a progression arc from Ember to a later Rift boss.

## Footage and edit

Captured the mobile-sized browser game from main `82e68b03`, the verified
[Android 0.2.198 source](RIFT_ENEMY_FRAMING_001.md). The opening uses a fresh save
and retains the same save through Ember's first Empower. Later shots use isolated
demonstration saves. Purchases, recruitment, Ascension and combat are real game
actions. The cinematic backgrounds and wordmark use shipped art. The edit uses
English captions, a landscape frame and an original instrumental score.

| Time | Gameplay |
| --- | --- |
| 0:00–0:05.5 | Ember and the first Rift. Guardian taps earn Lumen. |
| 0:05.5–0:10 | Spend the first 11 Lumen to Empower Ember. |
| 0:10–0:15.5 | Recruit Tide for 60 Lumen and show Formation & Bonds. |
| 0:15.5–0:21.5 | Buy Arcane Calibration in Forge, then show active Lab research. |
| 0:21.5–0:27.5 | Ascend for eight Prisms. The run returns to Rift 1. |
| 0:27.5–0:35 | Fight the Hollow Wyvern in the Crown of Night at Rift 130. |
| 0:35–0:40 | Lumenfall end card and Android platform. |

## Delivery and verification

The delivered local film is `Lumenfall Gameplay Trailer.mp4`, 12,647,911 bytes.
FFmpeg 6.0 decoded all 1,200 frames and both streams. The output is 40.00 seconds,
1920 × 1080 at 30 fps, with H.264 video and stereo AAC at 48 kHz. The mix measures
−15.5 LUFS integrated and −1.4 dB true peak. Sampled the footage across all
seven scenes for composition and legibility. Browser assertions confirm the
opening, purchase, recruitment, Lab, Ascension and boss states.
[Capture evidence](../qa/gameplay-trailer-001/capture.json) ·
[Sample output frames](../qa/gameplay-trailer-001/frame-review.jpg)

SHA-256 `5904d0256942c13999c0c276d5e135af89abae281fa93446fcd20da521bb4d77`.

## Regeneration

Use the repository root, Node.js 20+, Chromium with Playwright Core (tested with
Playwright 1.56.1, Chromium 158, Node.js 24.22.3) and a full FFmpeg with libx264.
Set `TRAILER_PLAYWRIGHT`, `TRAILER_CHROMIUM` or `TRAILER_FFMPEG` if they resolve
outside the default module, browser or PATH locations. Choose a separate scratch
directory in place of `trailer-render`. Reruns capture live timing from fresh
browser contexts, so footage files can differ.

```text
node docs/media/gameplay-trailer/capture.cjs trailer-render
node docs/media/gameplay-trailer/plates.cjs trailer-render
node docs/media/gameplay-trailer/score.cjs trailer-render
node docs/media/gameplay-trailer/render.cjs trailer-render
node scripts/codex/check_context.cjs --task docs/tasks/GAMEPLAY_TRAILER_001.md
```

This task covers a media deliverable and its source. Android build and device
checks are outside its scope.
