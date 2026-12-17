param(
    [string]$Picture = 'out/revision-picture.mov',
    [string]$Output = 'out/udemy-vs-whiteowl-revised.mp4'
)
$ErrorActionPreference = 'Stop'
$probe = & ffprobe -v error -select_streams v:0 -show_entries stream=duration -of json $Picture
if ($LASTEXITCODE -ne 0) { throw 'Could not measure picture duration.' }
$duration = ($probe | ConvertFrom-Json).streams[0].duration
$outFade = ([double]::Parse($duration, [Globalization.CultureInfo]::InvariantCulture) - 2).ToString('0.000', [Globalization.CultureInfo]::InvariantCulture)
$mix = "[0:a]highpass=f=80,afftdn=nr=7:nf=-48,agate=threshold=0.028:ratio=1.7:attack=4:release=105:range=0.24,equalizer=f=240:t=q:w=1.2:g=-3,equalizer=f=3200:t=q:w=1:g=2,deesser=i=0.15:m=0.45:f=0.5,acompressor=threshold=0.125:ratio=1.7:attack=12:release=100,volume=4dB[voice];[1:a]lowpass=f=2100,volume=8dB,afade=d=1.8,afade=t=out:st=$($outFade):d=2[bed];[2:a]volume=3dB[ui];[voice][bed][ui]amix=inputs=3:duration=first:normalize=0[mix]"
$inputs = @('-i', $Picture, '-stream_loop', '-1', '-i', 'out/revision-bed.wav', '-i', 'out/revision-ui.wav')
$meter = 'loudnorm=I=-14:TP=-1.4:LRA=11'
$analysis = & ffmpeg -hide_banner -nostats @inputs -filter_complex "$mix;[mix]$($meter):print_format=json[a]" -map '[a]' -f null NUL 2>&1
if ($LASTEXITCODE -ne 0) { throw ($analysis -join [Environment]::NewLine) }
$m = [regex]::Match(($analysis -join [Environment]::NewLine), '(?s)\{\s*"input_i".*?\}').Value | ConvertFrom-Json
$normal = "$($meter):measured_I=$($m.input_i):measured_TP=$($m.input_tp):measured_LRA=$($m.input_lra):measured_thresh=$($m.input_thresh):offset=$($m.target_offset):linear=true"
& ffmpeg -hide_banner -loglevel error -y @inputs -filter_complex "$mix;[mix]$normal[a]" -map 0:v:0 -map '[a]' -c:v copy -ar 48000 -c:a aac -b:a 320k -t $duration -movflags +faststart $Output
if ($LASTEXITCODE -ne 0) { throw 'Could not export the revised video.' }
