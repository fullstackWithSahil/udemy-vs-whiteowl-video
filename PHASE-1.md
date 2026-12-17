# Phase 1 review

The supplied master is H.264, 3840 × 2160, 24 fps, 15:12.299, with stereo
48 kHz AAC. The review timeline is 1,419 frames at 24 fps, or 59.125 seconds.
It uses the following frame-aligned excerpts. Source intervals are end-exclusive.

| Review time | Master time | Content |
| --- | --- | --- |
| 0:00.000–0:20.250 | 0:12.667–0:32.917 | Hook price drop and direct email access |
| 0:20.250–0:29.417 | 0:37.167–0:46.333 | Your platform, prices, and customers |
| 0:29.417–0:31.042 | — | Native Revenue Sharing section card |
| 0:31.042–0:59.125 | 2:23.167–2:51.250 | Revenue split, worked example, and discounts |

The review cuts between excerpts to show the requested treatments in one minute.
The master is the source of all presenter footage and narration. The contact
sheet has one representative still per section, including the hook. The other
sections use draft layouts and illustrative product UI. The full edit, chapter
timings, thumbnail and publication copy are part of Phase 2.

## Caption and graphic timing

The sample starts each number animation on the corresponding word onset from the
supplied transcript. Burned-in captions and sidecars use the same frame-aligned
excerpt offsets. Plain captions avoid a second animation over the numbers.

| Spoken number | Master onset | Review onset |
| --- | ---: | ---: |
| $100 | 0:14.580 | 0:01.913 |
| $13.99 | 0:18.800 | 0:06.133 |
| 97% | 2:28.700 | 0:36.575 |
| 37% | 2:38.420 | 0:46.295 |
| $100 in the example | 2:42.340 | 0:50.215 |
| $37 in the example | 2:44.360 | 0:52.235 |

The chart labels the percentages as shares of net revenue. The worked example
states the $100 applicable-revenue assumption. [Udemy Instructor Revenue Share](https://support.udemy.com/hc/en-us/articles/229605008-Instructor-Revenue-Share)

## Export checks

FFprobe confirmed 1920 × 1080 H.264 at 24 fps, with 1,419 frames and stereo AAC
over 59.125 seconds. The delivered audio measured −14.03 LUFS integrated and
−1.39 dBTP. Cross-correlation with the source found 0 ms audio lag at all six
number anchors and at an additional anchor from the second hook excerpt, at
0.25 ms measurement resolution. I inspected rendered frames from the hook,
section card, chart, worked example and discount note for caption placement,
face visibility and clipping.

## Supply items still open

| Item | Review treatment |
| --- | --- |
| WhiteOwl demo screenshots or recording of the course site, student list, community, announcement composer, and analytics | Illustrative UI with dummy data for the relevant contact frames |
| Approved customer site examples and permission | Optional. The branded-site review frame uses an illustrative `yourbrand.com` card |
| Presenter name and title | Optional lower-third omitted |
| Confirmed free-consultation and pay-as-you-go URLs | Booking and pricing links pending. `trywhiteowl.com` is confirmed in `ASSETS.md` |
| Music track or licence preference | Voice-only review. No music or SFX were used, so there are no track licences to attach |

## Commands

```powershell
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,avg_frame_rate:format=duration -of json source/udemy-vs-whiteowl-source.mp4
ffmpeg -hide_banner -nostats -i source/udemy-vs-whiteowl-source.mp4 -vn -af silencedetect=noise=-44dB:d=0.28 -f null NUL 2>out/source-silence.log
npm install --save-exact lucide-react @remotion/captions@4.0.550 --fetch-retries=0
npm run dev -- --no-open
npx remotion browser ensure
npm run lint
npm run captions:sample
npx remotion render ReviewSample out/sample-picture.mp4 --codec=h264 --crf=18 --audio-bitrate=320k --concurrency=4 --is-production=false --log=warn
& ./scripts/finish-sample.ps1
npx remotion render ContactFrames out/contact-frames --sequence --frames=0-9 --image-format=png --scale=0.5 --concurrency=2 --is-production=false --log=warn
ffmpeg -hide_banner -loglevel error -y -framerate 1 -i out/contact-frames/element-%d.png -vf 'scale=480:270,tile=2x5:padding=8:margin=12:color=0xE2E8F0' -frames:v 1 out/contact-sheet.png
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration:format=duration -of json out/review-sample.mp4
ffmpeg -hide_banner -nostats -i out/review-sample.mp4 -vn -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null NUL 2>out/sample-loudness.log
python out/verify-sync.py
```

The native Windows Remotion decoder required running the render commands outside
the sandbox. The in-app browser timed out connecting to the local Studio server.
Use the rendered outputs to review the design.
