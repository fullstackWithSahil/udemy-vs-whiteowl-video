import type { Caption } from "@remotion/captions";
import transcript from "../assets/reference/transcript.json";
import { cardFrames, fps, frameAt, sample, timeline } from "./scenes";

const words: Caption[] = [];
for (const { words: segment } of transcript) {
  for (const { w, s, e } of segment) {
    const previous = words.at(-1);
    if (previous && /^(\s?[%.,!?]|\s?\.\d+|\s?-[a-z]+)[.!?,]?$/.test(w)) {
      previous.text += w.trim();
      previous.endMs = e * 1000;
    } else if (previous?.text.trim().toLowerCase() === "white" && /^\sowl\b/i.test(w)) {
      previous.text = " WhiteOwl" + w.trim().slice(3);
      previous.endMs = e * 1000;
    } else {
      words.push({ text: w.replace(/white\s?owl/gi, "WhiteOwl"), startMs: s * 1000, endMs: e * 1000, timestampMs: s * 1000, confidence: null });
    }
  }
}

export type Cue = { startMs: number; endMs: number; lines: string[] };
export const cuesFor = (sourceIn: number, sourceOut: number, offset = 0): Cue[] => {
  const cues: Cue[] = [];
  let group: Caption[] = [];
  let lines: string[] = [];
  const flush = () => {
    if (!group.length) return;
    const display = lines.join("\n")
      .replace(/price instruction/gi, "pricing structure")
      .replace(/valuable written/gi, "valuable in return")
      .replace(/share base on/gi, "share based on");
    cues.push({ startMs: Math.max(group[0].startMs, sourceIn) - sourceIn + offset, endMs: Math.min(group[group.length - 1].endMs, sourceOut) - sourceIn + offset, lines: display.split("\n") });
    group = [];
    lines = [];
  };
  for (const word of words) {
    if (word.endMs <= sourceIn || word.startMs >= sourceOut) continue;
    const text = word.text.trim();
    const previous = group.at(-1);
    if (previous && (word.startMs - previous.endMs > 475 || /[.!?]$/.test(previous.text) || word.endMs - group[0].startMs > 3650)) flush();
    const line = lines.at(-1);
    if (line && line.length + text.length + 1 > 38 && lines.length === 2) flush();
    if (!lines.length || (line && line.length + text.length + 1 > 38)) lines.push(text);
    else lines[lines.length - 1] += " " + text;
    group.push(word);
  }
  flush();
  return cues;
};

export const sampleCues = (() => {
  let position = 0;
  return sample.flatMap((clip) => {
    if ("card" in clip) {
      position += cardFrames;
      return [];
    }
    const start = frameAt(clip.in);
    const end = frameAt(clip.out);
    const cues = cuesFor(start * 1000 / fps, end * 1000 / fps, position * 1000 / fps);
    position += end - start;
    return cues;
  });
})();

export const finalCues = timeline.flatMap(({ kind, start, end, from }) =>
  kind === "speech" ? cuesFor(start * 1000 / fps, end * 1000 / fps, from * 1000 / fps) : [],
);

