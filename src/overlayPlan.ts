import { finalCues, type Cue } from "./captions";
import { fps, frameAt, timeline, type Beat } from "./scenes";
import { shotsFor } from "./shots";
import { theme } from "./theme";

type Overlay = { kind: "card" | "speech" | "end"; scene: number; beat?: Beat; at: number; duration?: number; cue?: Cue };
export type Plate = { layout: "full" | "split" | "pip" | "blank"; from: number; start: number; duration: number; punch?: number };
const overlays: Overlay[] = [];
const runs: { index: number; frames: number }[] = [];
const plates: Plate[] = [];
const indexByState = new Map<string, number>();

const animationStarts = (beat: Beat) => {
  const time = (source: number) => frameAt(source - beat.at);
  if (beat.kind === "share") return [0, 3, 6, 8, time(148.7), time(154.58), time(158.42)];
  if (beat.kind === "example") return [0, 3, 6, time(162.34), time(164.36)];
  if (beat.kind === "chips") return [39.84, 41.36, 42.68].map(time);
  if (beat.kind === "price" && beat.at === 14.58) return [0, time(18.8)];
  return [0, 3, 6, ...beat.items.map((_, i) => beat.reveals ? Math.max(8, time(beat.reveals[i])) : 9 + 4 * i)];
};

const add = (state: Overlay) => {
  const key = JSON.stringify([state.kind, state.scene, state.beat?.at, state.at, state.cue?.lines]);
  let index = indexByState.get(key);
  if (index === undefined) {
    index = overlays.length;
    indexByState.set(key, index);
    overlays.push(state);
  }
  const last = runs.at(-1);
  if (last?.index === index) last.frames++;
  else runs.push({ index, frames: 1 });
};

let cueIndex = 0;
for (const edit of timeline) {
  const { kind, scene, start, end, from, duration } = edit;
  if (kind !== "speech") {
    plates.push({ layout: "blank", from, start: 0, duration });
    for (let position = 0; position < duration; position++) {
      const at = position < theme.motion || position >= duration - theme.motion ? position : theme.motion;
      add({ kind, scene, at, duration });
    }
    continue;
  }
  for (const shot of shotsFor(scene, start, end, true)) {
    const shotFrom = from + shot.start - start;
    plates.push({ layout: shot.layout, from: shotFrom, start: shot.start, duration: shot.end - shot.start, punch: shot.punch });
    const starts = shot.beat ? animationStarts(shot.beat) : [];
    for (let f = shot.start; f < shot.end; f++) {
      const at = shot.beat ? f - frameAt(shot.beat.at) : 0;
      const keyframe = starts.reduce((key, delay) => delay <= at ? Math.max(key, Math.min(at, delay + theme.motion)) : key, 0);
      const ms = (from + f - start) * 1000 / fps;
      while (cueIndex < finalCues.length && finalCues[cueIndex].endMs <= ms) cueIndex++;
      const cue = finalCues[cueIndex]?.startMs <= ms ? finalCues[cueIndex] : undefined;
      add({ kind, scene, beat: shot.beat, at: keyframe, cue });
    }
  }
}

export const overlayPlan = { overlays, runs, plates, fps };
