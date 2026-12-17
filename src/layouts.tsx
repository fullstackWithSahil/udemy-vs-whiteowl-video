import { createContext, useContext, type ReactNode } from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import { theme as t } from "./theme";

export const motion = (frame: number) => interpolate(frame, [0, t.motion], [0, 1], {
  extrapolateLeft: "clamp", extrapolateRight: "clamp",
});

export const GraphicFrame = createContext<number | undefined>(undefined);

export const useGraphicFrame = () => {
  const timelineFrame = useCurrentFrame();
  return useContext(GraphicFrame) ?? timelineFrame;
};

export const Reveal = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => {
  const p = motion(useGraphicFrame() - delay);
  return <div style={{ opacity: p, translate: `0 ${(1 - p) * 12}px` }}>{children}</div>;
};

export const Logo = ({ centered = false }: { centered?: boolean }) => <div style={{ display: "inline-flex", background: t.white, borderRadius: t.radius, padding: "14px 24px", alignSelf: centered ? "center" : "start" }}>
  <Img src={staticFile("whiteowl-logo.png")} style={{ width: 240 }} />
</div>;

type LayoutProps = { video: ReactNode; children?: ReactNode; overlay?: boolean };
export const PresenterFull = ({ video, children }: LayoutProps) => <AbsoluteFill>
  {video}
  {children && <div style={{ position: "absolute", left: 76, top: 324, width: 535 }}>{children}</div>}
</AbsoluteFill>;

const Aperture = ({ x, y, width, height }: { x: number; y: number; width: number; height: number }) => <svg width={1920} height={1080} style={{ position: "absolute" }}>
  <defs><mask id="presenter-aperture">
    <rect width={1920} height={1080} fill={t.white} />
    <rect x={x} y={y} width={width} height={height} rx={t.radius} fill="black" />
  </mask></defs>
  <rect width={1920} height={1080} fill={t.background} mask="url(#presenter-aperture)" />
</svg>;

export const SplitGraphic = ({ video, children, overlay }: LayoutProps) => <AbsoluteFill style={{ background: overlay ? "transparent" : t.background }}>
  {overlay && <Aperture x={1056} y={42} width={826} height={996} />}
  <div style={{ position: "absolute", left: 72, top: 63 }}><Logo /></div>
  <div style={{ position: "absolute", inset: "211px 920px 158px 76px", display: "flex", flexDirection: "column", justifyContent: "center" }}>{children}</div>
  <div style={{ position: "absolute", left: 1056, right: 38, top: 42, bottom: 42, overflow: "hidden", borderRadius: t.radius, boxShadow: t.shadow }}>
    {video}
  </div>
</AbsoluteFill>;

export const GraphicWithPiP = ({ video, children, overlay }: LayoutProps) => <AbsoluteFill style={{ background: overlay ? "transparent" : t.background }}>
  {overlay && <Aperture x={1324} y={593} width={538} height={303} />}
  <div style={{ position: "absolute", top: 54, left: 72 }}><Logo /></div>
  <div style={{ position: "absolute", left: 76, top: 223, right: 664 }}>{children}</div>
  <div style={{ position: "absolute", right: 58, bottom: 184, width: 538, height: 303, overflow: "hidden", borderRadius: t.radius, boxShadow: t.shadow }}>{video}</div>
</AbsoluteFill>;

const dark = { alignItems: "center", justifyContent: "center", textAlign: "center", background: t.navy, color: t.white } as const;
export const SectionCard = ({ title, index, duration, at }: { title: string; index: number; duration: number; at?: number }) => {
  const current = useCurrentFrame();
  const frame = at ?? current;
  return <AbsoluteFill style={dark}>
    <div style={{ width: 1250, display: "grid", justifyItems: "center", gap: 29, opacity: Math.min(motion(frame), motion(duration - frame)), translate: `0 ${(1 - motion(frame)) * 12}px` }}>
      <Logo />
      <div style={{ color: t.lightIndigo, fontSize: t.eyebrow, fontWeight: 700, letterSpacing: ".15em" }}>{String(index).padStart(2, "0")} / 09</div>
      <div style={{ fontSize: t.section, fontWeight: 700 }}>{title}</div>
      <div style={{ display: "flex", gap: 8 }}>{Array.from({ length: 9 }, (_, i) => <span key={i} style={{ width: 46, height: 5, borderRadius: 4, background: i < index ? t.lightIndigo : t.indigo }} />)}</div>
    </div>
  </AbsoluteFill>;
};

export const EndCard = () => <AbsoluteFill style={dark}>
  <Logo centered />
  <div style={{ fontSize: t.headline, fontWeight: 800, margin: "42px 0 24px" }}>You focus on teaching, we’ll handle the tech.</div>
  <div style={{ color: t.lightIndigo, fontSize: t.bodySize }}>trywhiteowl.com</div>
</AbsoluteFill>;

export const PresenterVideo = ({ trimBefore, trimAfter, crop, punch = 0 }: { trimBefore: number; trimAfter: number; crop?: boolean; punch?: number }) => {
  const frame = useCurrentFrame();
  return <OffthreadVideo muted src={staticFile("media/graded.mp4")} trimBefore={trimBefore} trimAfter={trimAfter}
    style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: crop ? "53% 50%" : "center", scale: punch ? 1 + punch * (0.8 + 0.2 * Math.min(frame / 160, 1)) : 1 }} />;
};

