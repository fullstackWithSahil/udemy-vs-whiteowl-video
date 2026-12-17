# Udemy vs WhiteOwl final edit

The final program runs **14:39.333** at 24 fps, or 21,104 frames, from the supplied
3840 × 2160 master. The output is 1920 × 1080 H.264 with stereo AAC and burned-in
Plus Jakarta Sans captions. The separate SRT and WebVTT files use the same cues.

The edit removes 45.917 seconds across nine baked-in title cards and shortens six
quiet holds by a combined 4.125 seconds. It inserts nine 1.625-second native
section cards and a 2.5-second end card. Chapter markers are based on the output
timeline and start on the rebuilt title cards. The presenter’s original voice and
frame rate are preserved.

## Export QA

FFprobe measured 21,104 frames at 24 fps, with both streams starting at zero and
ending at 14:39.333. The encoded narration measured **−14.04 LUFS integrated**
and **−1.37 dBTP**. The audio stream hash matched before and after the final
end-card conform. Waveform checks found no measurable lag at 32 checkpoints
covering both ends of all 16 retained narration segments. The visual QA sheets
sample every authored graphic, all title cards, and the completed numeric
reveals. The thumbnail was verified at 1280 × 720.

## Assets and decisions

- Product and marketplace interfaces are drawn illustrations. The student list
  uses a demo name and `example.com` address. The branded-site preview uses
  `yourbrand.com`. Real WhiteOwl demo captures and approved customer screenshots
  were unavailable.
- The CTA uses the confirmed `trywhiteowl.com` domain. The separate booking and
  pay-as-you-go URLs and the presenter’s name and title were unavailable.
- The final follows the voice-only approval sample. No music, sound effects or
  third-party audio licences were used.
- The revenue example states its $100 applicable-revenue assumption. Check current
  terms with [Udemy Instructor Revenue Share](https://support.udemy.com/hc/en-us/articles/229605008-Instructor-Revenue-Share).

## Export commands

Run from the project directory with the supplied master at `public/media/master.mp4`.
The delivered path uses Remotion-rendered graphics and captions plus FFmpeg
assembly to reuse static frames. The full timeline also remains playable and
renderable in the `UdemyVsWhiteOwl` composition.

```powershell
npm run captions:final
npm run lint
npx remotion still Thumbnail out/thumbnail.png --log=warn
npx remotion render RenderOverlays out/overlays --sequence --image-format=png --concurrency=6 --log=warn
npx remotion render RenderOverlays out/decision-overlays --sequence --frames=1710-1853 --image-format=png --concurrency=6 --log=warn
Get-ChildItem out/decision-overlays -Filter 'element-*.png' | Copy-Item -Destination out/overlays -Force
python scripts/render-final.py narration
python scripts/render-final.py plates
python scripts/render-final.py assemble
& ./scripts/finish-sample.ps1 -Picture out/assembled-picture.mov -Output out/udemy-vs-whiteowl.mp4
npx remotion render UdemyVsWhiteOwl out/centered-end-card.mp4 --frames=21044-21103 --muted --codec=h264 --crf=18 --concurrency=4 --log=warn
ffmpeg -hide_banner -loglevel error -y -i out/assembled-picture.mov -map 0:v:0 -c:v copy -f segment -segment_times 876.833333 -segment_time_delta 0.015 -reset_timestamps 1 out/conform-%d.mp4
ffmpeg -hide_banner -loglevel error -y -i out/centered-end-card.mp4 -map 0:v:0 -c copy -video_track_timescale 12288 out/centered-end-card-timescale.mp4
@('ffconcat version 1.0',"file 'conform-0.mp4'",'duration 876.833333333',"file 'centered-end-card-timescale.mp4'") | Set-Content -Encoding ascii out/final-conform.ffconcat
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i out/final-conform.ffconcat -i out/udemy-vs-whiteowl.mp4 -map 0:v:0 -map 1:a:0 -c copy -t 879.333333 -movflags +faststart out/final-conformed.mp4
Move-Item -LiteralPath out/udemy-vs-whiteowl.mp4 -Destination out/qa-before-end-card.mp4
Move-Item -LiteralPath out/final-conformed.mp4 -Destination out/udemy-vs-whiteowl.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration:format=duration -of json out/udemy-vs-whiteowl.mp4
python scripts/verify-final.py frames sync
```
