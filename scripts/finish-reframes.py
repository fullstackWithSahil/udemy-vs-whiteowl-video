"""Composite Remotion's moving presenter frames and keep the existing audio mix."""
import json
from pathlib import Path
import subprocess

OUT = Path("out")
FRAMES = OUT / "smooth-reframes"
OUTPUT = OUT / "udemy-vs-whiteowl-smooth.mp4"
MIXED = OUT / "udemy-vs-whiteowl-revised.mp4"


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *map(str, args)], check=True)


def build_concat(plan):
    fps = plan["fps"]
    files = sorted(FRAMES.glob("element-*.png"), key=lambda file: int(file.stem.rsplit("-", 1)[-1]))
    count = sum(piece["duration"] for piece in plan["reframes"])
    if len(files) != count:
        raise RuntimeError(f"Expected {count} transition frames, found {len(files)}")

    blank = OUT / "reframe-clear.png"
    ffmpeg("-f", "lavfi", "-i", "color=c=black@0:s=1920x1080,format=rgba", "-frames:v", "1", blank)
    lines = ["ffconcat version 1.0"]
    cursor = 0
    index = 0

    def frame_run(path, length):
        lines.extend((f"file '{path.relative_to(OUT).as_posix()}'", f"option framerate {fps}",
                      f"duration {length / fps:.12f}"))

    for piece in plan["reframes"]:
        gap = piece["from"] - cursor
        if gap < 0:
            raise RuntimeError("Presenter transition windows overlap.")
        if gap:
            frame_run(blank, gap)
        for file in files[index:index + piece["duration"]]:
            frame_run(file, 1)
        index += piece["duration"]
        cursor = piece["from"] + piece["duration"]
    frame_run(blank, plan["totalFrames"] - cursor)
    lines.extend((f"file '{blank.name}'", f"option framerate {fps}"))
    target = OUT / "smooth-reframes.ffconcat"
    target.write_text("\n".join(lines) + "\n", encoding="ascii")
    return target


def assemble(plan):
    transition_track = build_concat(plan)
    fps = plan["fps"]
    count = plan["totalFrames"]
    filter_graph = (
        f"[0:v]settb=1/{fps},setpts=N[base];"
        f"[1:v]fps={fps},format=rgba[art];"
        f"[2:v]fps={fps},format=rgba[moves];"
        "[base][art]overlay=alpha=straight[locked];"
        "[locked][moves]overlay=alpha=straight[picture]"
    )
    ffmpeg("-threads", 3, "-reinit_filter", 0, "-f", "concat", "-safe", 0, "-i", OUT / "plates.ffconcat",
           "-threads", 2, "-reinit_filter", 0, "-f", "concat", "-safe", 0, "-i", OUT / "overlays.ffconcat",
           "-threads", 2, "-reinit_filter", 0, "-f", "concat", "-safe", 0, "-i", transition_track,
           "-i", MIXED, "-filter_complex_threads", 3, "-filter_complex", filter_graph,
           "-map", "[picture]", "-map", "3:a:0", "-t", f"{count / fps:.9f}",
           "-c:v", "libx264", "-preset", "veryfast", "-crf", 18, "-threads", 6,
           "-pix_fmt", "yuv420p", "-fps_mode", "passthrough", "-c:a", "copy",
           "-movflags", "+faststart", "-progress", OUT / "smooth-progress.log", "-stats_period", 3, OUTPUT)
    video = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=nb_frames,avg_frame_rate,duration", "-of", "json", str(OUTPUT),
    ]))["streams"][0]
    if int(video["nb_frames"]) != count or video["avg_frame_rate"] != f"{fps}/1" or abs(float(video["duration"]) - count / fps) > 0.001:
        raise RuntimeError(f"Unexpected final picture timing: {video}")
    print(f"{len(plan['reframes'])} eased transitions, {count} frames at {fps} fps.")


if __name__ == "__main__":
    assemble(json.loads((OUT / "reframes.json").read_text(encoding="utf-8")))
