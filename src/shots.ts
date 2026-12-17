import { frameAt, scenes, type Beat } from "./scenes";

export const layoutFor = (beat: Beat | undefined, scene: number): "full" | "split" | "pip" => {
  if (!beat || scene === 0 || beat.kind === "title") return "full";
  return beat.kind === "share" || beat.kind === "example" ? "pip" : "split";
};

export const shotsFor = (scene: number, start: number, end: number, final: boolean) => {
  const beats = scenes[scene].beats;
  const boundaries: { start: number; beat?: Beat }[] = [
    { start, beat: beats.filter(({ at }) => frameAt(at) <= start).at(-1) },
    ...beats.filter(({ at }) => frameAt(at) > start && frameAt(at) < end).map((beat) => ({ start: frameAt(beat.at), beat })),
  ];
  const shots = boundaries.flatMap((item, index) => {
    const next = boundaries[index + 1]?.start ?? end;
    const beat = item.beat;
    if (!final || !beat || scene === 0 || beat.kind === "title") return [item];
    const hold = frameAt(beat.hold ?? (beat.kind === "share" ? 15.5 : beat.kind === "decision" || beat.kind === "slider" ? 15 : 8));
    const release = frameAt(beat.at) + hold;
    if (release <= item.start) return [{ start: item.start }];
    return release < next - frameAt(2) ? [item, { start: release }] : [item];
  });
  return shots.flatMap((item, index) => {
    const stop = shots[index + 1]?.start ?? end;
    const layout = layoutFor(item.beat, scene);
    const plain = final && layout === "full" && !item.beat?.title;
    const interval = plain ? frameAt(7.5) : stop - item.start;
    return Array.from({ length: Math.ceil((stop - item.start) / interval) }, (_, chunk) => {
      const start = item.start + chunk * interval;
      return { ...item, start, end: Math.min(start + interval, stop), layout, punch: plain ? (chunk % 2 ? 0.09 : 0.05) : 0 };
    });
  });
};
