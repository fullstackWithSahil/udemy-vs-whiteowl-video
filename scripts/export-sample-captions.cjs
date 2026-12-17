const fs = require("node:fs");
const { sampleCues, finalCues } = require("../out/caption-build/src/captions.js");
const { timeline, scenes, fps, frameAt, totalFrames } = require("../out/caption-build/src/scenes.js");
const { overlayPlan } = require("../out/caption-build/src/overlayPlan.js");

function timestamp(ms, separator) {
  const iso = new Date(Math.round(Math.max(0, ms))).toISOString().slice(11, 23);
  return iso.replace(".", separator);
}

function format(cues, separator) {
  return cues.map(({ startMs, endMs, lines }, index) =>
    `${index + 1}\n${timestamp(startMs, separator)} --> ${timestamp(endMs, separator)}\n${lines.join("\n")}\n`,
  ).join("\n");
}

const final = process.argv.includes("--final");
const cues = final ? finalCues : sampleCues;
const base = final ? "out/udemy-vs-whiteowl-revised" : "out/review-sample";
fs.writeFileSync(`${base}.srt`, format(cues, ","));
fs.writeFileSync(`${base}.vtt`, `WEBVTT\n\n${format(cues, ".")}`);

if (final) {
  const chapterTime = (frame) => {
    const seconds = Math.floor(frame / fps);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  };
  const chapterTitles = [
    "Hook / intro", "The Fundamental Difference", "Revenue Sharing",
    "Pricing Control and the Discount Trap", "Content Ownership and Platform Restrictions",
    "Student Data and Customer Relationships", "Brand Perception and Student Experience",
    "Growth Potential", "Where Udemy Wins", "Which Platform Should You Choose? + CTA",
  ];
  const chapters = timeline.filter(({ kind, from }) => kind === "card" || from === 0)
    .map(({ from, scene }) => `${chapterTime(from)} ${chapterTitles[scene]}`).join("\n");
  fs.writeFileSync("out/youtube-chapters-revised.txt", `${chapters}\n`);
  fs.writeFileSync("out/youtube-description-revised.txt", [
    "Udemy vs WhiteOwl: Which Platform Should Course Creators Choose?",
    "",
    "Should you sell your course on a marketplace or build an education business on your own website? This founder-led comparison covers revenue sharing, pricing, content ownership, student relationships, and where Udemy’s built-in audience can help you get started.",
    "",
    "Explore WhiteOwl: https://trywhiteowl.com",
    "Revenue-share figures as stated by Udemy. Check current terms: https://support.udemy.com/hc/en-us/articles/229605008-Instructor-Revenue-Share",
    "",
    chapters,
    "",
  ].join("\n"));
  const audit = [
    ...timeline.filter(({ kind }) => kind !== "speech").map((edit) => ({ label: edit.kind, output: edit.from + Math.floor(edit.duration / 2) })),
    ...timeline.filter(({ kind }) => kind === "speech").flatMap((edit) =>
      scenes[edit.scene].beats.filter(({ at }) => frameAt(at) >= edit.start && frameAt(at) < edit.end)
        .map(({ at, title }) => {
          const start = frameAt(at);
          return { label: title || scenes[edit.scene].title, source: start, output: edit.from + Math.min(edit.end - 1, start + 20) - edit.start };
        })),
    ...[
      [19.8, "$13.99 after price drop"], [149.25, "97% referral share"],
      [159.15, "37% marketplace share"], [165.15, "$100 to $37 example"],
      [256.1, "Discount replaces $200"], [275.2, "$20 beginner course"],
      [282.15, "$500 certificate"], [404.1, "1,000 students"],
      [414.75, "Direct email access"], [447.4, "Illustrative student list"],
      [462, "Illustrative email and community"],
      [834, "Completed comparison table"], [892.2, "Completed consultation card"],
    ].flatMap(([at, label]) => {
      const source = frameAt(at);
      const edit = timeline.find(({ kind, start, end }) => kind === "speech" && source >= start && source < end);
      return edit ? [{ label, source, output: edit.from + source - edit.start }] : [];
    }),
  ].sort((a, b) => a.output - b.output);
  fs.writeFileSync("out/final-timeline.json", JSON.stringify({ fps, totalFrames, timeline, audit }, null, 2));
  fs.writeFileSync("out/overlay-plan.json", JSON.stringify({
    ...overlayPlan, overlays: overlayPlan.overlays.length,
  }));
  const { reframes } = require("../out/caption-build/src/reframes.js");
  fs.writeFileSync("out/reframes.json", JSON.stringify({ fps, totalFrames, reframes }));
}
