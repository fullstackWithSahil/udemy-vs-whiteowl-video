"""Assemble Remotion overlay states and source plates at the master frame rate."""
import argparse
import concurrent.futures
import json
from pathlib import Path
import subprocess

OUT = Path("out")
MASTER = "public/media/master.mp4"
GRADED = "public/media/graded.mp4"
PLATES = OUT / "revision-plates"
OVERLAYS = OUT / "revision-overlays"


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *map(str, args)], check=True)


def plate(index_and_shot):
    index, shot = index_and_shot
    layout = shot["layout"]
    output = PLATES / f"{index:03}.mp4"
    if layout == "blank":
        source = ["-f", "lavfi", "-i", f"color=c=0x1E1B4B:s=1920x1080:r={FPS}"]
    else:
        source = ["-ss", f'{shot["start"] / FPS:.9f}', "-threads", "2", "-i", GRADED]
    if layout == "split":
        video_filter = "scale=1772:996,crop=826:996:500:0,pad=1920:1080:1056:42:color=0xF8FAFC"
    elif layout == "pip":
        video_filter = "scale=538:304,pad=1920:1080:1324:592:color=0xF8FAFC"
    elif shot.get("punch"):
        punch = shot["punch"]
        video_filter = f"zoompan=z='1+{punch}*(0.8+0.2*min(on/160,1))':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1920x1080:fps=24"
    else:
        video_filter = "scale=1920:1080"
    ffmpeg(*source, "-filter_threads", "2", "-map", "0:v:0", "-vf", f"{video_filter},setsar=1",
           "-an", "-frames:v", shot["duration"], "-c:v", "libx264", "-preset", "ultrafast",
           "-crf", "0", "-pix_fmt", "yuv420p", "-threads", "2", output)
    return output


def build_plates():
    PLATES.mkdir(exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        names = []
        for output in pool.map(plate, enumerate(PLAN["plates"])):
            names.append(f"file '{PLATES.name}/{output.name}'")
            print(f"Plate {len(names)}/{len(PLAN['plates'])}", flush=True)
    (OUT / "plates.ffconcat").write_text("ffconcat version 1.0\n" + "\n".join(names) + "\n", encoding="ascii")


def build_narration():
    edits = json.loads((OUT / "final-timeline.json").read_text(encoding="utf-8"))["timeline"]
    narration = []
    for i, edit in enumerate(edits):
        samples = edit["duration"] * 48000 // FPS
        if edit["kind"] == "speech":
            first = edit["start"] * 48000 // FPS
            narration.append(f"[0:a]atrim=start_sample={first}:end_sample={first + samples},asetpts=PTS-STARTPTS,afade=d=0.014,afade=t=out:st={samples / 48000 - 0.014:.6f}:d=0.014[a{i}]")
        else:
            narration.append(f"anullsrc=r=48000:cl=stereo,atrim=end_sample={samples},asetpts=PTS-STARTPTS[a{i}]")
    narration.append("".join(f"[a{i}]" for i in range(len(edits))) + f"concat=n={len(edits)}:v=0:a=1[voice]")
    ffmpeg("-i", MASTER, "-filter_complex", ";".join(narration), "-map", "[voice]", "-c:a", "pcm_s16le", OUT / "narration.wav")


def assemble():
    frames = sorted(OVERLAYS.glob("element-*.png"), key=lambda path: int(path.stem.rsplit("-", 1)[1]))
    if len(frames) != PLAN["overlays"]:
        raise RuntimeError(f"Expected {PLAN['overlays']} overlay states, found {len(frames)}")
    lines = ["ffconcat version 1.0"]
    for state in PLAN["runs"]:
        lines += [f"file '{OVERLAYS.name}/{frames[state['index']].name}'", f"option framerate {FPS}", f"duration {state['frames'] / FPS:.12f}"]
    lines += [lines[-3], f"option framerate {FPS}"]
    (OUT / "overlays.ffconcat").write_text("\n".join(lines) + "\n", encoding="ascii")
    expected_frames = sum(plate["duration"] for plate in PLAN["plates"])
    duration = expected_frames / FPS
    ffmpeg("-threads", "3", "-reinit_filter", "0", "-f", "concat", "-safe", "0", "-i", OUT / "plates.ffconcat",
           "-threads", "2", "-reinit_filter", "0", "-f", "concat", "-safe", "0", "-i", OUT / "overlays.ffconcat",
           "-i", OUT / "narration.wav", "-filter_complex_threads", "3",
           "-filter_complex", f"[1:v]fps={FPS},format=rgba[art];[0:v]settb=1/{FPS},setpts=N[plate];[plate][art]overlay=alpha=straight:eof_action=repeat[v]",
           "-map", "[v]", "-map", "2:a:0", "-t", f"{duration:.9f}", "-c:v", "libx264",
           "-preset", "veryfast", "-crf", "18", "-threads", "6", "-pix_fmt", "yuv420p", "-fps_mode", "passthrough",
           "-progress", OUT / "assembly-progress.log", "-stats_period", "3",
           "-c:a", "pcm_s16le", OUT / "revision-picture.mov")
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=nb_frames,avg_frame_rate,duration", "-of", "json", str(OUT / "revision-picture.mov"),
    ])
    video = json.loads(probe)["streams"][0]
    if int(video["nb_frames"]) != expected_frames or video["avg_frame_rate"] != f"{FPS}/1" or abs(float(video["duration"]) - duration) > 0.001:
        raise RuntimeError(f"Picture timing does not match the edit: {video}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("phase", choices=["plates", "assemble", "narration"])
    phase = parser.parse_args().phase
    PLAN = json.loads((OUT / "overlay-plan.json").read_text(encoding="utf-8"))
    FPS = PLAN["fps"]
    {"plates": build_plates, "assemble": assemble, "narration": build_narration}[phase]()
