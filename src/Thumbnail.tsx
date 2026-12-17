import { AbsoluteFill, Img, staticFile } from "remotion";
import { Stage } from "./Composition";
import { theme as t } from "./theme";

export const Thumbnail = () => <Stage>
  <AbsoluteFill style={{ background: t.blue, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: "0 50% 0 0", background: t.udemy }} />
    <div style={{ position: "absolute", inset: "70px 50% 70px 0", display: "grid", placeItems: "center", color: t.white, fontSize: 126, fontWeight: 800, letterSpacing: "-.075em", paddingRight: 44 }}>Udemy</div>
    <div style={{ position: "absolute", right: 154, top: 113, width: 314, height: 479, overflow: "hidden" }}>
      <Img src={staticFile("whiteowl-logo.png")} style={{ position: "absolute", left: -20, top: -27, width: 1416, maxWidth: "none" }} />
    </div>
    <div style={{ position: "absolute", left: 585, top: 305, width: 110, height: 110, display: "grid", placeItems: "center", borderRadius: 55, background: t.navy, color: t.white, fontSize: 39, fontWeight: 800 }}>vs</div>
  </AbsoluteFill>
</Stage>;
