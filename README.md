# Udemy vs WhiteOwl — Codex + Remotion handover pack

1. Put the **original-resolution** source video at `source/udemy-vs-whiteowl-source.mp4`
   (the preview copy was 426×240 — do not edit from that).
2. Give Codex this whole folder and paste the contents of `CODEX_PROMPT.md` as the prompt.
3. Codex should stop after Phase 1 (source check + 45–60s sample + contact sheet)
   for your approval before the full render.
4. `ASSETS.md` lists everything the edit needs: what's already here, what Codex
   generates in code, what to screenshot, and the few things only you can supply
   (master video, product screenshots, CTA links).

Contents: CODEX_PROMPT.md · ASSETS.md · assets/brand (logo + style guide) ·
assets/fonts (Plus Jakarta Sans ×4) · assets/reference (transcript + word timings,
blog article, blog thumbnail).

## Phase 1 review

The project uses Remotion 4.0.550 and the supplied local master, logo, fonts, and
word timestamps. Run these commands from the project directory in PowerShell.

```powershell
npm i
New-Item -ItemType Directory -Force public/media, out | Out-Null
Copy-Item source/udemy-vs-whiteowl-source.mp4 public/media/master.mp4
npm run dev
```

Open **ReviewSample** in Studio for the approval edit and **ContactFrames** for the
ten section previews. Edit the source timestamps and graphics copy in
`src/scenes.ts`. The approval video uses three excerpts, with a native section
card before the revenue excerpt.

```powershell
npx remotion browser ensure
npm run lint
npx remotion render ReviewSample out/sample-picture.mp4 --codec=h264 --crf=18 --audio-bitrate=320k --concurrency=4 --is-production=false
& ./scripts/finish-sample.ps1
npm run captions:sample
npx remotion render ContactFrames out/contact-frames --sequence --frames=0-9 --image-format=png --scale=0.5 --concurrency=2 --is-production=false
ffmpeg -y -framerate 1 -i out/contact-frames/element-%d.png -vf 'scale=480:270,tile=2x5:padding=8:margin=12:color=0xE2E8F0' -frames:v 1 out/contact-sheet.png
```

The sample uses the presenter’s original performance with voice cleanup. The
contact sheet represents the visual direction for sections pending approval.
Product UI in the sheet is illustrative demo content. The revenue graphic credits
Udemy’s [Instructor Revenue Share](https://support.udemy.com/hc/en-us/articles/229605008-Instructor-Revenue-Share).

## Final video

Preview **UdemyVsWhiteOwl** in Studio. The full composition renders directly
through Remotion. The audio pass cleans and normalizes the narration to −14 LUFS.

```powershell
npx remotion render UdemyVsWhiteOwl out/final-picture.mp4 --codec=h264 --crf=18 --audio-bitrate=320k
& ./scripts/finish-sample.ps1 -Picture out/final-picture.mp4 -Output out/udemy-vs-whiteowl.mp4
npm run captions:final
npx remotion still Thumbnail out/thumbnail.png
```

The delivered export uses the faster equivalent path below. Remotion renders
each distinct graphic and caption state once. FFmpeg composites the transparent
frames over lossless plates cut from the 4K master. Both paths share the same
shot layouts, source cuts, caption cues and motion timing.

```powershell
npm run captions:final
npx remotion render RenderOverlays out/overlays --sequence --image-format=png --concurrency=6 --log=warn
python scripts/render-final.py narration
python scripts/render-final.py plates
python scripts/render-final.py assemble
& ./scripts/finish-sample.ps1 -Picture out/assembled-picture.mov -Output out/udemy-vs-whiteowl.mp4
npx remotion still Thumbnail out/thumbnail.png
python scripts/verify-final.py frames sync
```

The caption command also writes the YouTube chapter markers, publication copy,
and the frame-accurate edit and visual QA checkpoints to `out/`.
