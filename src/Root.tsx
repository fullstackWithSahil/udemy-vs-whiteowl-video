import { Composition, Still } from "remotion";
import { ContactFrames, ReviewSample, UdemyVsWhiteOwl } from "./Composition";
import { fps, sampleFrames, sheetFrames, totalFrames } from "./scenes";
import { Thumbnail } from "./Thumbnail";
import { RenderOverlays } from "./RenderOverlays";
import { overlayPlan } from "./overlayPlan";

export const RemotionRoot = () => <>
  <Composition id="ReviewSample" component={ReviewSample} width={1920} height={1080} fps={fps} durationInFrames={sampleFrames} />
  <Composition id="ContactFrames" component={ContactFrames} width={1920} height={1080} fps={fps} durationInFrames={sheetFrames} />
  <Composition id="UdemyVsWhiteOwl" component={UdemyVsWhiteOwl} width={1920} height={1080} fps={fps} durationInFrames={totalFrames} />
  <Still id="Thumbnail" component={Thumbnail} width={1280} height={720} />
  <Composition id="RenderOverlays" component={RenderOverlays} width={1920} height={1080} fps={fps} durationInFrames={overlayPlan.overlays.length} />
</>;
