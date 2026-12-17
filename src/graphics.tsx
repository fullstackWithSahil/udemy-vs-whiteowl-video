import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { Img, staticFile } from "remotion";
import { ArrowRight, BookOpen, CalendarDays, Check, Globe, LayoutGrid, LockKeyhole, Mail, MessageCircle, Monitor, Play, Store, Users } from "lucide-react";
import { motion, Reveal, useGraphicFrame } from "./layouts";
import { type Beat, frameAt } from "./scenes";
import { theme as t } from "./theme";

const card: CSSProperties = { background: t.white, border: `2px solid ${t.indigoBorder}`, borderRadius: t.radius, padding: "28px 34px", boxShadow: t.shadow };
const heading: CSSProperties = { fontWeight: 800, fontSize: t.headline, lineHeight: 1.09, letterSpacing: "-.042em", margin: "0 0 28px" };
const eyebrow: CSSProperties = { color: t.navy, fontSize: t.eyebrow, fontWeight: 800, letterSpacing: ".11em", textTransform: "uppercase", marginBottom: 18 };
const body: CSSProperties = { color: t.ink, fontSize: t.bodySize, lineHeight: 1.30 };
const accent = { color: t.indigo };

export const HookGraphic = ({ beat }: { beat: Beat }) => {
  const frame = useGraphicFrame();
  if (!beat.title) return null;
  const changed = motion(frame - frameAt(18.8 - beat.at));
  if (beat.kind === "chips") {
    return <div style={{ display: "grid", gap: 16 }}>
      {[beat.title, ...beat.items].map((item, i) => <Reveal key={item} delay={frameAt([39.84, 41.36, 42.68][i] - beat.at)}>
        <div style={{ ...card, ...accent, fontSize: t.bodySize, fontWeight: 700, padding: "17px 24px", width: "fit-content" }}>{item}</div>
      </Reveal>)}
    </div>;
  }
  return <Reveal><div style={card}>
    {beat.kind === "price" && <>
      <div style={eyebrow}>Course price</div>
      <div style={{ position: "relative", fontSize: 94 - 37 * changed, lineHeight: 1.14, fontWeight: 800, color: changed ? t.body : t.ink, width: "fit-content" }}>
        {beat.title}
        <div style={{ position: "absolute", top: "55%", width: `${changed * 100}%`, height: 5, borderRadius: 6, background: t.indigo, rotate: "-11deg" }} />
      </div>
      {changed > 0 && <div style={{ fontSize: 94, fontWeight: 800, color: t.indigo, opacity: changed }}>{beat.items[0]}</div>}
    </>}
    {beat.kind === "email" && <><Mail size={56} strokeWidth={t.stroke} color={t.indigo} /><div style={{ fontSize: 47, fontWeight: 800, marginTop: 14, lineHeight: 1.12 }}>{beat.title}</div></>}
    {beat.kind === "title" && <div style={{ fontSize: t.section, fontWeight: 800, lineHeight: 1.08 }}>{beat.title === "Udemy vs WhiteOwl" ? <><span style={{ color: t.udemy }}>Udemy</span> vs <span style={accent}>WhiteOwl</span></> : beat.title}</div>}
  </div></Reveal>;
};

const ShareRow = ({ label, labelFrame, numberFrame, value, color }: { label: string; labelFrame: number; numberFrame: number; value: number; color: string }) => {
  const frame = useGraphicFrame();
  const p = motion(frame - numberFrame);
  return <Reveal delay={labelFrame}>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 175px", alignItems: "center", minHeight: 93, gap: 22 }}>
      <div style={{ ...body, color: t.ink, fontWeight: 700 }}>{label}</div>
      <div style={{ color: t.ink, visibility: frame >= numberFrame ? "visible" : "hidden", fontWeight: 800, fontSize: 78, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{value}%</div>
    </div>
    <div style={{ height: 18, background: t.border, borderRadius: 12 }}>
      <div style={{ width: `${p * value}%`, height: "100%", background: color, borderRadius: 12 }} />
    </div>
  </Reveal>;
};

const Revenue = ({ beat }: { beat: Beat }) => {
  const frame = useGraphicFrame();
  const first = motion(frame - frameAt(162.34 - beat.at));
  const second = motion(frame - frameAt(164.36 - beat.at));
  return <>
    <Reveal><div style={eyebrow}>Revenue sharing</div></Reveal>
    <Reveal delay={3}><h1 style={heading}>{beat.title}</h1></Reveal>
    {beat.kind === "share" ? <Reveal delay={6}><div style={{ ...card, display: "grid", gap: 22 }}>
      <ShareRow label={beat.items[0]} labelFrame={8} numberFrame={frameAt(148.7 - beat.at)} value={97} color={t.indigo} />
      <ShareRow label={beat.items[1]} labelFrame={frameAt(154.58 - beat.at)} numberFrame={frameAt(158.42 - beat.at)} value={37} color={t.udemy} />
      <div style={{ color: t.ink, fontSize: 35, fontWeight: 700, marginTop: 8 }}>Of net revenue · Udemy Instructor Revenue Share</div>
    </div></Reveal> : <Reveal delay={6}><div style={card}>
      <div style={{ display: "flex", alignItems: "center", gap: 30, minHeight: 149, fontSize: 98, fontWeight: 800 }}>
        <span style={{ opacity: first }}>$100</span>
        <ArrowRight style={{ opacity: second }} size={64} strokeWidth={t.stroke} color={t.indigo} />
        <span style={{ ...accent, opacity: second }}>$37</span>
      </div>
      <div style={{ ...body, opacity: first }}>Assuming $100 in applicable revenue</div>
      <div style={{ height: 18, background: t.border, borderRadius: 12, marginTop: 25, opacity: second }}>
        <div style={{ background: t.indigo, height: "100%", width: `${second * 37}%`, borderRadius: 12 }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", ...body, opacity: second, paddingTop: 16 }}><span style={accent}>To you</span><span>$63 remainder</span></div>
    </div></Reveal>}
  </>;
};

const icons: Partial<Record<Beat["kind"], LucideIcon>> = { mall: Store, store: Store, list: Users, chat: MessageCircle, grid: LayoutGrid, email: LockKeyhole, browser: Globe, channels: ArrowRight, ecosystem: BookOpen };

const delayFor = (beat: Beat, index: number) => beat.reveals ? Math.max(8, frameAt(beat.reveals[index] - beat.at)) : 9 + 4 * index;

const PlatformDecision = ({ beat }: { beat: Beat }) => {
  const whiteOwl = beat.at === 813.04;
  const udemyItems = ["Hobby or side project", "Little marketing experience", "Marketplace audience", "Comfortable with platform terms"];
  const whiteOwlItems = ["Independent education business", "Your branding and pricing", "Direct student relationships", "Premium experience and your own audience"];
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
    {[udemyItems, whiteOwlItems].map((items, side) => <div key={side} style={{ borderLeft: `4px solid ${side ? t.indigo : t.udemy}`, paddingLeft: 16 }}>
      <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 11 }}>{side ? "WhiteOwl" : "Udemy"}</div>
      {items.map((item, index) => {
        const text = <div style={{ ...body, fontSize: 34, paddingBottom: 10 }}>{item}</div>;
        if (side === 0 && whiteOwl) return <div key={item}>{text}</div>;
        if (side === 1 && !whiteOwl) return null;
        return <Reveal delay={delayFor(beat, index)} key={item}>{text}</Reveal>;
      })}
    </div>)}
  </div>;
};

const Diagram = ({ beat }: { beat: Beat }) => {
  const frame = useGraphicFrame();
  const Icon = icons[beat.kind];
  const intro = (index: number) => motion(frame - delayFor(beat, index));
  const rows = beat.items.map((item, i) => <Reveal key={item} delay={delayFor(beat, i)}>
    <div style={{ ...body, padding: "5px 0", display: "flex", alignItems: "center", gap: 14 }}>
      {beat.kind === "decision" && <Check size={30} color={t.success} strokeWidth={t.stroke} />}
      <span>{item}</span>
    </div>
  </Reveal>);
  const pill = { border: `2px solid ${t.indigoBorder}`, borderRadius: 18, padding: "11px 18px", background: t.background, ...body };
  if (beat.at === 878.5) return <>
    <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "23px 26px", marginBottom: 18, borderRadius: 18, background: t.indigo, color: t.white, fontSize: 35, fontWeight: 800 }}>
      <CalendarDays size={52} strokeWidth={t.stroke} /> Schedule a free consultation <ArrowRight size={38} />
    </div>
    {rows}
  </>;
  if (beat.kind === "decision" && beat.at >= 789) return <PlatformDecision beat={beat} />;
  if (beat.kind === "count") return <div style={{ ...accent, fontWeight: 800, fontSize: 136, lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>
    {Math.round(1000 * intro(0)).toLocaleString("en-US")}
  </div>;
  if (beat.kind === "price") return <div style={{ fontSize: 90, lineHeight: 1.1, fontWeight: 800, display: "flex", gap: 28, alignItems: "center" }}>
    <span style={{ color: intro(1) ? t.body : t.ink, textDecoration: intro(1) ? "line-through" : undefined }}>{beat.items[0]}</span>
    <span style={{ ...accent, opacity: intro(1) }}>{beat.items[1]}</span>
  </div>;
  if (beat.kind === "slider") return <>
    <div style={{ height: 16, background: t.border, borderRadius: 10, margin: "8px 0 20px" }}>
      <div style={{ position: "relative", background: t.indigo, height: 16, borderRadius: 10, width: `${8 + 85 * intro(1)}%` }}>
        <div style={{ position: "absolute", right: -10, top: -5, width: 26, height: 26, borderRadius: 16, background: t.indigo }} />
      </div>
    </div>
    {rows}
  </>;
  if (beat.kind === "mall" || beat.kind === "store") return <>
    <div style={{ background: t.background, border: `2px solid ${t.indigoBorder}`, borderRadius: t.radius, padding: 20, marginBottom: 12 }}>
      <div style={{ background: t.indigoBorder, textAlign: "center", borderRadius: 12, padding: 9, ...body, fontWeight: 700 }}>
        {beat.kind === "mall" ? "Udemy marketplace" : "yourbrand.com"}
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 34, paddingTop: 12 }}>
        {Array.from({ length: beat.kind === "mall" ? 3 : 1 }, (_, i) => <Store key={i} size={61} color={t.indigo} strokeWidth={t.stroke} />)}
      </div>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px" }}>{rows}</div>
  </>;
  if (beat.kind === "channels" || beat.kind === "ecosystem") return <>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {beat.items.map((item, i) => <Reveal key={item} delay={delayFor(beat, i)}><div style={pill}>{item}</div></Reveal>)}
    </div>
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", color: t.indigo, fontSize: t.bodySize, fontWeight: 800, gap: 14, paddingTop: 22 }}>
      <ArrowRight size={44} strokeWidth={t.stroke} />{beat.title.includes("Udemy") ? "Students find your course" : "One branded website"}
    </div>
  </>;
  if (beat.kind === "list" || beat.kind === "browser" || beat.kind === "chat") return <>
    <div style={{ display: "flex", alignItems: "center", gap: 14, color: t.indigo, fontWeight: 700, fontSize: t.eyebrow, background: t.indigoBorder, padding: "12px 18px", borderRadius: 12, marginBottom: 14 }}>
      {Icon && <Icon size={32} strokeWidth={t.stroke} />} {beat.kind === "browser" ? "WhiteOwl course builder" : beat.kind === "list" ? "Student directory example" : beat.at === 425 ? "Course messaging example" : beat.at === 460 ? "WhiteOwl community · Public product preview" : "Course workspace concept"}
    </div>
    {beat.kind === "list" && <div style={{ ...pill, marginBottom: 10, fontSize: 31 }}><strong>Student</strong> · Email · Access<br />Demo student · student@example.com</div>}
    {beat.kind === "browser" && <div style={{ height: 320, borderRadius: 14, overflow: "hidden", border: `2px solid ${t.border}` }}>
      <Img src={staticFile("whiteowl-course-builder.png")} style={{ width: "100%", display: "block" }} />
    </div>}
    {beat.at === 460 && <div style={{ height: 258, position: "relative", overflow: "hidden", borderRadius: 14, background: t.navy }}>
      <Img src={staticFile("whiteowl-community.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "bottom" }} />
      <div style={{ position: "absolute", inset: "0 auto 42px 0", width: "37%", background: t.navy, color: t.white, padding: "25px 14px", fontSize: 27, fontWeight: 700 }}>Community<br /># General</div>
    </div>}
    {beat.kind === "list" && rows}
    {beat.kind === "chat" && beat.items.filter(item => item !== "Illustrative interface").map((item, i) => <Reveal key={item} delay={delayFor(beat, i)}><div style={{ ...pill, margin: "8px 0", width: "fit-content", display: "flex", alignItems: "center", gap: 12 }}>{beat.at === 587 && i === 0 && <Play size={28} />}{item}</div></Reveal>)}
    {beat.kind === "chat" && beat.items[0] === "Illustrative interface" && <div style={{ ...pill, fontSize: 30 }}><strong>Course announcement</strong><br />To: Enrolled students<br />Subject: New lesson available</div>}
  </>;
  if (beat.kind === "grid") return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
    {(beat.items.length === 1 ? Array<string>(3).fill(beat.items[0]) : beat.items).map((item, i) => <Reveal key={i} delay={delayFor(beat, i)}>
      <div style={{ ...pill, fontSize: 32, fontWeight: 800, textAlign: "center", background: t.indigoBorder }}><Monitor size={44} color={t.navy} strokeWidth={2.4} /><div>{item}</div></div>
    </Reveal>)}
  </div>;
  return <>{Icon && <Icon size={52} strokeWidth={t.stroke} color={t.indigo} />}{rows}</>;
};

export const SceneGraphic = ({ beat, section }: { beat: Beat; section: string }) => {
  if (beat.kind === "share" || beat.kind === "example") return <Revenue beat={beat} />;
  return <>
    <Reveal><div style={eyebrow}>{section}</div></Reveal>
    <Reveal delay={3}><h1 style={{ ...heading, fontSize: beat.title.length > 47 || (beat.kind === "decision" && beat.at >= 789) ? t.section : t.headline }}>{beat.kind === "decision" && beat.at >= 789 ? "Which platform fits your goals?" : beat.title}</h1></Reveal>
    {(icons[beat.kind] || beat.items.length > 0) && <Reveal delay={6}><div style={card}><Diagram beat={beat} /></div></Reveal>}
  </>;
};
