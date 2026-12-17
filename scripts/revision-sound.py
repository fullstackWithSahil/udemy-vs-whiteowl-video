"""Generate an original ambient bed and sparse UI sounds."""
from array import array
import json
import math
from pathlib import Path
import wave

OUT = Path("out")
RATE = 24000
TAU = 2 * math.pi


def write(name, samples):
    with wave.open(str(OUT / name), "wb") as file:
        file.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        file.writeframes(samples.tobytes())


def ambient():
    chords = [(45, 52, 59, 60), (41, 48, 55, 57), (48, 55, 59, 64), (43, 50, 55, 57)]
    count = 24 * RATE
    bed = array("f", [0]) * count
    for index, chord in enumerate(chords):
        frequencies = [440 * 2 ** ((note - 69) / 12) for note in chord]
        for n in range(8 * RATE):
            time = n / RATE
            envelope = min(1, time / 1.7, (8 - time) / 1.7)
            pad = sum(math.sin(TAU * f * time) + 0.12 * math.sin(TAU * f * 2 * time) for f in frequencies)
            bed[(n + index * 6 * RATE) % count] += pad * envelope * 0.008
    write("revision-bed.wav", array("h", (round(v * 32767) for v in bed)))


def cues(timeline):
    fps = timeline["fps"]
    length = timeline["totalFrames"] * RATE // fps
    samples = array("h", [0]) * length
    chapters = {edit["from"] for edit in timeline["timeline"] if edit["kind"] == "card"}
    events = [(tick, True) for tick in chapters]
    last = -6.0
    for point in timeline["audit"]:
        if "source" not in point:
            continue
        tick = max(0, point["output"] - 20)
        time = tick / fps
        if time - last >= 5 and not any(abs(tick - chapter) < 45 for chapter in chapters):
            events.append((tick, False))
            last = time
    for tick, chapter in events:
        start = tick * RATE // fps
        duration = 0.37 if chapter else 0.105
        amplitude = 420 if chapter else 180
        for n in range(min(round(duration * RATE), length - start)):
            time = n / RATE
            envelope = math.sin(math.pi * time / duration) ** 2
            phase = TAU * ((280 if chapter else 720) * time + (1200 if chapter else -1200) * time * time)
            samples[start + n] += round(amplitude * envelope * math.sin(phase))
    write("revision-ui.wav", samples)


if __name__ == "__main__":
    ambient()
    cues(json.loads((OUT / "final-timeline.json").read_text(encoding="utf-8")))
