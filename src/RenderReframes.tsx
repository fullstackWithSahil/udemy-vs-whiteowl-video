import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CaptionDisplay, Shot, Stage } from "./Composition";
import { overlayAt, reframes, viewportFor, zoomFor, type Reframe } from "./reframes";
import { theme as t } from "./theme";

const Art = ({ outputFrame }: { outputFrame: number }) => {
  const { beat, scene, at } = overlayAt(outputFrame);
  return <Shot scene={scene} beat={beat} start={0} end={1} graphicOffset={at} overlay />;
};

const Move = ({ piece }: { piece: Reframe }) => {
  const frame = useCurrentFrame();
  const { previous, next, before, after, from, duration } = piece;
  const progress = interpolate(frame, [0, duration - 1], [0, 1], { easing: Easing.inOut(Easing.cubic) });
  const mix = (a: number, b: number) => a + (b - a) * progress;
  const a = viewportFor(previous);
  const b = viewportFor(next);
  const sameLayout = previous.layout === next.layout;
  const sourceFrame = from + frame;
  const priorArt = Math.min(sourceFrame, next.from - 1);
  const nextArt = Math.max(sourceFrame, next.from);
  const position = mix(previous.layout === "split" ? 53 : 50, next.layout === "split" ? 53 : 50);
  const zoom = mix(zoomFor(previous, sourceFrame - previous.from), zoomFor(next, sourceFrame - next.from));
  const videoStyle = { width: "100%", height: "100%", objectFit: "cover", objectPosition: `${position}% center`, scale: zoom } as const;

  return <AbsoluteFill>
    {sameLayout ? <Art outputFrame={sourceFrame} /> : <>
      <AbsoluteFill style={{ opacity: 1 - progress }}><Art outputFrame={priorArt} /></AbsoluteFill>
      <AbsoluteFill style={{ opacity: progress }}><Art outputFrame={nextArt} /></AbsoluteFill>
    </>}
    <div style={{ position: "absolute", left: mix(a.x, b.x), top: mix(a.y, b.y), width: mix(a.width, b.width), height: mix(a.height, b.height), borderRadius: mix(a.radius, b.radius), overflow: "hidden", boxShadow: t.shadow }}>
      <Sequence durationInFrames={before}>
        <OffthreadVideo muted src={staticFile("media/graded.mp4")} trimBefore={previous.start + previous.duration - before} style={videoStyle} />
      </Sequence>
      <Sequence from={before} durationInFrames={after}>
        <OffthreadVideo muted src={staticFile("media/graded.mp4")} trimBefore={next.start} style={videoStyle} />
      </Sequence>
    </div>
    <CaptionDisplay cue={overlayAt(sourceFrame).cue} layout={progress < 0.5 ? previous.layout : next.layout}
      splitAmount={mix(previous.layout === "split" ? 1 : 0, next.layout === "split" ? 1 : 0)} />
  </AbsoluteFill>;
};

export const RenderReframes = () => {
  let offset = 0;
  return <Stage>{reframes.map((piece) => {
    const from = offset;
    offset += piece.duration;
    return <Sequence key={piece.from} from={from} durationInFrames={piece.duration} premountFor={0} postmountFor={0}>
      <Move piece={piece} />
    </Sequence>;
  })}</Stage>;
};

export const ReframeLayer = () => <>{reframes.map((piece) =>
  <Sequence key={piece.from} from={piece.from} durationInFrames={piece.duration} premountFor={0} postmountFor={0}>
    <Stage><Move piece={piece} /></Stage>
  </Sequence>,
)}</>;
