import { overlayPlan, type Plate } from "./overlayPlan";

const framesBefore = 6;
const framesAfter = 7;

export const reframes = overlayPlan.plates.flatMap((next, index, plates) => {
  const previous = plates[index - 1];
  if (!previous || previous.layout === "blank" || next.layout === "blank") return [];
  const layoutChanged = previous.layout !== next.layout;
  const zoomChanged = (previous.punch ?? 0) !== (next.punch ?? 0);
  if (!layoutChanged && !zoomChanged) return [];
  const before = Math.min(framesBefore, Math.floor(previous.duration / 2));
  const after = Math.min(framesAfter, Math.floor(next.duration / 2));
  if (before < 2 || after < 2) return [];
  return [{ previous, next, before, after, from: next.from - before, duration: before + after }];
});

export const reframeFrames = reframes.reduce((sum, piece) => sum + piece.duration, 0);
export type Reframe = typeof reframes[number];

const overlayFrames = overlayPlan.runs.flatMap(({ index, frames }) => Array<number>(frames).fill(index));
export const overlayAt = (frame: number) => overlayPlan.overlays[overlayFrames[frame]];

export const viewports = {
  full: { x: 0, y: 0, width: 1920, height: 1080, radius: 0 },
  split: { x: 1056, y: 42, width: 826, height: 996, radius: 24 },
  pip: { x: 1324, y: 593, width: 538, height: 303, radius: 24 },
};

export const viewportFor = ({ layout }: Plate) => viewports[layout === "blank" ? "full" : layout];
export const zoomFor = (plate: Plate, localFrame: number) => plate.punch
  ? 1 + plate.punch * (0.8 + 0.2 * Math.min(Math.max(localFrame, 0) / 160, 1))
  : 1;
