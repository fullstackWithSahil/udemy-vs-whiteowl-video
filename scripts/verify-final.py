"""Extract every authored beat and compare narration sync against the master."""
import array
import json
import math
from pathlib import Path
import subprocess
import sys

OUT = Path("out")
SOURCE = "source/udemy-vs-whiteowl-source.mp4"
FINAL = "out/udemy-vs-whiteowl-revised.mp4"
DATA = json.loads((OUT / "final-timeline.json").read_text(encoding="utf-8"))
FPS = DATA["fps"]
RATE = 4000


def contact_sheets():
    audit = DATA["audit"]
    folder = OUT / "revision-qa"
    folder.mkdir(exist_ok=True)
    checkpoints = sorted({point["output"] for point in audit})
    frames = "+".join(f"eq(n,{frame})" for frame in checkpoints)
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-reinit_filter", "0", "-i", FINAL,
        "-an", "-vf", f"select='{frames}',setpts=N/({FPS}*TB),scale=560:315",
        "-fps_mode", "passthrough", str(folder / "frame-%03d.png"),
    ], check=True)
    extracted = sorted(folder.glob("frame-*.png"))
    if len(extracted) != len(checkpoints):
        raise RuntimeError(f"Extracted {len(extracted)} frames, expected {len(checkpoints)}")
    for offset in range(0, len(extracted), 12):
        subprocess.run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-framerate", "1",
            "-start_number", str(offset + 1), "-i", str(folder / "frame-%03d.png"),
            "-vf", "tile=3x4:padding=8:margin=10:color=0xE2E8F0",
            "-frames:v", "1", str(folder / f"beats-{1 + offset // 12:02}.png"),
        ], check=True)
    (folder / "beat-order.txt").write_text("\n".join(
        f'{index + 1:02} · {point["output"] / FPS:7.3f} · {point["label"]}'
        for index, point in enumerate(audit)
    ), encoding="utf-8")
    print(f"Extracted {len(audit)} authored beat and title-card checkpoints.")


def pcm(file, *, clean_reference=False):
    filter_args = ["-af", "highpass=f=75"] if clean_reference else []
    samples = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", file,
        "-vn", *filter_args, "-ac", "1", "-ar", str(RATE), "-f", "s16le", "pipe:1",
    ])
    return array.array("h", samples)


def compare_audio():
    master_pcm = pcm(SOURCE, clean_reference=True)
    output_pcm = pcm(FINAL)
    for i, edit in enumerate(DATA["timeline"]):
        if edit["kind"] != "speech":
            continue
        seconds = edit["duration"] / FPS
        window = min(0.75, seconds * 0.45)
        anchors = [0.35, seconds - 1.15] if seconds >= 3 else [(seconds - window) / 2]
        for offset in anchors:
            first = round((edit["start"] / FPS + offset) * RATE)
            mapped = round((edit["from"] / FPS + offset) * RATE)
            count = round(window * RATE)
            source = master_pcm[first:first + count]
            output = output_pcm[mapped - 200:mapped + count + 200]
            power = sum(x * x for x in source)
            candidates = []
            for shift in range(len(output) - len(source) + 1):
                excerpt = output[shift:shift + len(source)]
                power_out = sum(y * y for y in excerpt)
                if power and power_out:
                    score = sum(x * y for x, y in zip(source, excerpt)) / math.sqrt(power * power_out)
                    candidates.append((score, shift))
            if not candidates:
                raise RuntimeError(f"No speech signal at edit {i + 1}, within {offset:.2f}s")
            score, shift = max(candidates)
            deviation = (shift / RATE - 0.05) * 1000
            print(f'Edit {i + 1:02} +{offset:6.2f}s: {deviation:+.2f} ms, correlation {score:.3f}', flush=True)
            if abs(deviation) > 1000 / FPS or score < 0.65:
                raise RuntimeError(f"Narration timing differs at edit {i + 1}")


if __name__ == "__main__":
    if "frames" in sys.argv:
        contact_sheets()
    if "sync" in sys.argv:
        compare_audio()
