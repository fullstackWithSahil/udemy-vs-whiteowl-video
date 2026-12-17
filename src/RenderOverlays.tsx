import { useCurrentFrame } from "remotion";
import { CaptionDisplay, Closing, Shot, Stage } from "./Composition";
import { SectionCard } from "./layouts";
import { overlayPlan } from "./overlayPlan";
import { scenes } from "./scenes";
import { layoutFor } from "./shots";

export const RenderOverlays = () => {
  const frame = useCurrentFrame();
  const { kind, scene, beat, at, duration, cue } = overlayPlan.overlays[frame];
  return <Stage transparent>
    {kind === "card" && <SectionCard title={scenes[scene].title} index={scene} duration={duration!} at={at} />}
    {kind === "end" && <Closing at={at} />}
    {kind === "speech" && <Shot scene={scene} beat={beat} start={0} end={1} graphicOffset={at} overlay />}
    <CaptionDisplay cue={cue} layout={layoutFor(beat, scene)} />
  </Stage>;
};
