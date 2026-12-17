param(
    [string]$Picture = 'out/sample-picture.mp4',
    [string]$Output = 'out/review-sample.mp4'
)
$ErrorActionPreference = 'Stop'
$voiceFilter = 'highpass=f=75,deesser=i=0.16:m=0.5:f=0.5,acompressor=threshold=0.125:ratio=1.6:attack=12:release=100'
$meter = 'loudnorm=I=-14:TP=-1.4:LRA=11'
$analysis = & ffmpeg -hide_banner -nostats -i $Picture -vn -af "${voiceFilter},${meter}:print_format=json" -f null NUL 2>&1
if ($LASTEXITCODE -ne 0) { throw 'FFmpeg could not measure the narration.' }
$measurement = [regex]::Match(($analysis -join "`n"), '(?s)\{\s*"input_i".*?\}').Value | ConvertFrom-Json
$normalization = "${meter}:measured_I=$($measurement.input_i):measured_TP=$($measurement.input_tp):measured_LRA=$($measurement.input_lra):measured_thresh=$($measurement.input_thresh):offset=$($measurement.target_offset):linear=true"
$pictureDuration = & ffprobe -v error -select_streams v:0 -show_entries stream=duration -of default=noprint_wrappers=1:nokey=1 $Picture
if ($LASTEXITCODE -ne 0) { throw 'FFprobe could not read the picture duration.' }
& ffmpeg -hide_banner -loglevel error -y -i $Picture -map 0:v:0 -map 0:a:0 -c:v copy -af "${voiceFilter},${normalization}" -ar 48000 -c:a aac -b:a 320k -t $pictureDuration -movflags +faststart $Output
if ($LASTEXITCODE -ne 0) { throw 'FFmpeg could not export the normalized video.' }
