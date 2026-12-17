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

## Editorial revision

The revised edit uses the original master for narration and a graded 1080p
copy for the picture. Create the graded file before opening Studio or rendering.
Preview **UdemyVsWhiteOwl** in Studio. The export renders each distinct Remotion
graphic and caption state once, then composites those frames over the graded
footage and mixes the narration, music, and sound effects.

```powershell
ffmpeg -y -threads 4 -i public/media/master.mp4 -map 0:v:0 -vf "scale=1920:1080,delogo=x=1695:y=995:w=110:h=73,huesaturation=colors=g+c+b:saturation=-0.75:strength=5,eq=gamma=1.08:saturation=0.88,crop=1728:972:100:108,scale=1920:1080,setsar=1" -filter_threads 4 -c:v libx264 -preset ultrafast -crf 13 -threads 5 -g 24 -pix_fmt yuv420p -an public/media/graded.mp4
curl.exe --fail -L https://assets.trywhiteowl.com/landingpage/course-builder.png -o public/whiteowl-course-builder.png
curl.exe --fail -L https://assets.trywhiteowl.com/blog/kajabi-vs-buisnesstools/chat-ui.png -o public/whiteowl-community.png
npm run captions:final
python scripts/revision-sound.py
npx remotion render RenderOverlays out/revision-overlays --sequence --image-format=png --concurrency=6
python scripts/render-final.py narration
python scripts/render-final.py plates
python scripts/render-final.py assemble
& ./scripts/finish-revision.ps1
python scripts/verify-final.py frames sync
```

The grade, music, sound effects, and narration mix are generated locally. The
product images are the first-party course-builder and community captures published
by WhiteOwl. The revision uses a cropped course image and obscures identifiable
details in the community capture.

## Presenter reframing

Studio previews include eased transitions for presenter layout and punch-in
changes. To apply them to the revised export, retain the picture plates and
overlay tracks from the editorial revision above, then run:

```powershell
npm run captions:final
npx remotion render RenderReframes out/smooth-reframes --sequence --image-format=png --concurrency=7
python scripts/finish-reframes.py
```

The result is `out/udemy-vs-whiteowl-smooth.mp4`. It uses the same timeline,
subtitle sidecars, and AAC mix as the revised edit.
