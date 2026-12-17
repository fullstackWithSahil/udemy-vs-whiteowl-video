import { useEffect, useState } from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useDelayRender } from "remotion";
import { cuesFor, finalCues, sampleCues, type Cue } from "./captions";
import { HookGraphic, SceneGraphic } from "./graphics";
import { EndCard, GraphicFrame, GraphicWithPiP, PresenterFull, PresenterVideo, SectionCard, SplitGraphic, motion } from "./layouts";
import { cardFrames, endFrames, fps, frameAt, sample, scenes, timeline, type Beat } from "./scenes";
import { theme as t } from "./theme";
import { layoutFor, shotsFor } from "./shots";

const fonts = [[400, "Regular"], [600, "SemiBold"], [700, "Bold"], [800, "ExtraBold"]] as const;
export const Stage = ({ children, transparent = false }: { children: React.ReactNode; transparent?: boolean }) => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Load Plus Jakarta Sans"));
  useEffect(() => {
    Promise.all(fonts.map(async ([weight, name]) => {
      const face = await new FontFace(t.font, `url(${staticFile(`fonts/PlusJakartaSans-${name}.ttf`)})`, { weight: String(weight) }).load();
      document.fonts.add(face);
    })).then(() => continueRender(handle)).catch(cancelRender);
  }, [cancelRender, continueRender, handle]);
  return <AbsoluteFill style={{ background: transparent ? "transparent" : t.background, color: t.ink, fontFamily: t.font }}>{children}</AbsoluteFill>;
};

export const CaptionDisplay = ({ cue }: { cue?: Cue }) => {
  if (!cue) return null;
  return <div style={{ position: "absolute", bottom: t.safeBottom, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ fontSize: t.caption, fontWeight: 600, lineHeight: 1.23, borderRadius: 19, background: t.captionSurface, color: t.white, textAlign: "center", padding: "13px 30px", whiteSpace: "pre-line" }}>{cue.lines.join("\n")}</div>
  </div>;
};

const Captions = ({ cues }: { cues: Cue[] }) => {
  const ms = useCurrentFrame() * 1000 / fps;
  const cue = cues.find(({ startMs, endMs }) => ms >= startMs && ms < endMs);
  return <CaptionDisplay cue={cue} />;
};

export const Shot = ({ scene, beat, start, end, graphicOffset, overlay }: { scene: number; beat?: Beat; start: number; end: number; graphicOffset?: number; overlay?: boolean }) => {
  const frame = useCurrentFrame();
  const layout = layoutFor(beat, scene);
  const Layout = layout === "full" ? PresenterFull : layout === "split" ? SplitGraphic : GraphicWithPiP;
  const graphic = beat && (Layout === PresenterFull ? <HookGraphic beat={beat} /> : <SceneGraphic beat={beat} section={scenes[scene].title} />);
  return <Layout overlay={overlay} video={overlay ? null : <PresenterVideo trimBefore={start} trimAfter={end} crop={layout === "split"} push={!beat} />}>
    <GraphicFrame.Provider value={graphicOffset ?? (beat ? frame + start - frameAt(beat.at) : undefined)}>{graphic}</GraphicFrame.Provider>
  </Layout>;
};

const Excerpt = ({ scene, start, end, final = false }: { scene: number; start: number; end: number; final?: boolean }) => {
  const shots = shotsFor(scene, start, end, final);
  return <>
    <Html5Audio src={staticFile("media/master.mp4")} trimBefore={start} trimAfter={end} />
    {shots.map(({ start: shotStart, end: shotEnd, beat }) => {
      return <Sequence key={shotStart} name={beat?.title || "Presenter"} from={shotStart - start} durationInFrames={shotEnd - shotStart}>
        <Shot scene={scene} beat={beat} start={shotStart} end={shotEnd} />
      </Sequence>;
    })}
  </>;
};

export const Closing = ({ at }: { at?: number }) => {
  const current = useCurrentFrame();
  const frame = at ?? current;
  return <AbsoluteFill style={{ background: t.navy }}>
    <AbsoluteFill style={{ opacity: motion(endFrames - 1 - frame) }}><EndCard /></AbsoluteFill>
  </AbsoluteFill>;
};

export const UdemyVsWhiteOwl = () => <Stage>
  {timeline.map(({ kind, scene, from, start, end, duration }) => (
    <Sequence key={from} name={kind === "end" ? "End card" : scenes[scene].title} from={from} durationInFrames={duration}>
      {kind === "card" ? <SectionCard title={scenes[scene].title} index={scene} duration={duration} /> :
        kind === "end" ? <Closing /> : <Excerpt scene={scene} start={start} end={end} final />}
    </Sequence>
  ))}
  <Captions cues={finalCues} />
</Stage>;

export const ReviewSample = () => {
  let offset = 0;
  return <Stage>
    {sample.map((clip) => {
      const from = offset;
      if ("card" in clip) {
        offset += cardFrames;
        return <Sequence key={from} from={from} durationInFrames={cardFrames} name={scenes[clip.card].title}>
          <SectionCard title={scenes[clip.card].title} index={clip.card} duration={cardFrames} />
        </Sequence>;
      }
      const start = frameAt(clip.in);
      const end = frameAt(clip.out);
      offset += end - start;
      return <Sequence key={from} from={from} durationInFrames={end - start} name={scenes[clip.scene].title}>
        <Excerpt scene={clip.scene} start={start} end={end} />
      </Sequence>;
    })}
    <Captions cues={sampleCues} />
  </Stage>;
};

export const ContactFrames = () => <Stage>
  {scenes.map((scene, index) => {
    const start = frameAt(scene.still);
    const beat = scene.beats.filter(({ at }) => at <= scene.still).at(-1);
    const cues = cuesFor(0, 913000, -start * 1000 / fps);
    return <Sequence from={index} name={scene.title} durationInFrames={1} key={scene.title}>
      <Shot scene={index} beat={beat} start={start} end={start + 1} graphicOffset={beat && start - frameAt(beat.at)} />
      <Captions cues={cues} />
      <div style={{ position: "absolute", right: 56, top: 56, background: t.navy, color: t.white, padding: "10px 17px", borderRadius: 12, fontSize: t.eyebrow, fontWeight: 700 }}>{String(index).padStart(2, "0")} · {scene.title}</div>
    </Sequence>;
  })}
</Stage>;
