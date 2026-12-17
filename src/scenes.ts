export const fps = 24;
export const frameAt = (seconds: number) => Math.round(seconds * fps);

type Kind = "price" | "email" | "chips" | "title" | "share" | "example" | "card" | "mall" | "store" | "grid" | "browser" | "list" | "chat" | "channels" | "ecosystem" | "decision" | "count" | "slider";
export type Beat = { at: number; kind: Kind; title: string; items: string[]; hold?: number; reveals?: number[] };
const beat = (at: number, kind: Kind, title: string, ...items: string[]): Beat => ({ at, kind, title, items });
const staged = (at: number, kind: Kind, title: string, items: string[], reveals: number[], hold?: number): Beat =>
  ({ at, kind, title, items, reveals, hold });

export const scenes = [
  { title: "Hook / intro", in: 0, out: 57, still: 19.8, beats: [
    beat(2.4, "title", "Six months to build a course"),
    beat(8.1, "title", "From recording to launch"),
    beat(14.58, "price", "$100", "$13.99"),
    beat(29.84, "email", "No direct access to student emails"),
    beat(39.84, "chips", "Your platform", "Your prices", "Your customers"),
    beat(48.68, "title", "Udemy vs WhiteOwl"),
  ] },
  { title: "The fundamental difference", in: 61.9, out: 123, still: 89.4, beats: [
    beat(76.4, "mall", "Udemy is like a shopping mall"),
    beat(85.4, "mall", "Udemy is like a shopping mall", "Their rules", "Their visitors", "Their limits"),
    staged(92.34, "store", "Your independent storefront", ["Your website", "Your domain", "Your branding", "Your pricing"], [97.6, 98.9, 100.3, 102.08], 13),
    beat(110.2, "card", "You focus on teaching", "We design, develop and set up your platform"),
    beat(117.3, "decision", "Selling courses or building a business", "Udemy · A place to sell courses", "WhiteOwl · A business around them"),
  ] },
  { title: "Revenue sharing", in: 128.3, out: 214, still: 159.1, beats: [
    beat(145.98, "share", "Your share of course sales", "Your referral link or coupon", "Udemy marketplace discovery"),
    beat(161.14, "example", "A simplified example"),
    beat(167.26, "card", "Marketplace discounts can reduce your share"),
    beat(172, "card", "What Udemy brings", "Existing audience", "Marketplace discovery", "Promotions"),
    beat(187.9, "channels", "Bring your audience to your platform", "YouTube", "Instagram", "LinkedIn", "Email"),
    beat(200, "channels", "Same revenue, whatever the channel", "YouTube", "Google", "Social media", "Recommendations"),
  ] },
  { title: "Pricing control and the discount trap", in: 219.5, out: 301, still: 256.5, beats: [
    beat(226.6, "grid", "Marketplace promo prices", "$10–$20"),
    staged(238.5, "card", "A premium programming course", ["50 hours", "Projects", "Resources", "Support"], [243.48, 245.3, 246.74, 248.64], 12),
    staged(251.06, "price", "A premium course meets a promo price", ["$200", "$13–$14"], [251.06, 255.34], 9),
    staged(272.9, "slider", "You set the price", ["$20 beginner course", "$500 professional certificate"], [274.52, 281.56], 12),
    beat(284.9, "card", "Your pricing strategy", "Your discount", "Your timing", "Your strategy"),
    beat(294, "card", "Priced by the value it delivers"),
  ] },
  { title: "Content ownership and platform restrictions", in: 306.1, out: 389, still: 342.5, beats: [
    beat(311.1, "card", "Publishing on Udemy", "Your course operates within Udemy’s platform"),
    beat(317, "card", "Marketplace rules", "Their guidelines", "Their promo policies", "Their terms"),
    beat(324, "email", "Platform restrictions", "Sensitive subjects", "External promotion", "Directing students off-platform"),
    beat(340, "card", "Udemy Generative AI program", "2024 · Instructor concerns", "Raised questions about how course content could be used"),
    beat(359, "card", "Your platform, your presentation", "Promote your products", "Own the customer journey"),
    beat(371, "card", "Control how your courses reach students", "Your site", "Your presentation"),
    beat(384, "card", "We provide the technology. You build the business.", "Website", "Courses", "Community"),
  ] },
  { title: "Student data and customer relationships", in: 394, out: 505, still: 448.5, beats: [
    staged(401, "count", "Students enrolled", ["1,000"], [403.18], 8),
    beat(413, "email", "No direct email access"),
    beat(425, "chat", "Message through Udemy’s tools", "Illustrative interface"),
    beat(446, "list", "Your student list", "Subject to privacy and consent"),
    beat(460, "chat", "Email and community", "Announcement", "Group chat"),
    beat(475, "card", "Stay in touch after enrollment", "Share updates", "Invite students back"),
    beat(485, "card", "Build a relationship beyond one course", "Turn one launch into the next"),
    beat(494, "card", "Every course builds the audience for the next one"),
  ] },
  { title: "Brand perception and student experience", in: 512, out: 632, still: 566, beats: [
    beat(515, "card", "Students want to know the course will deliver results", "Clear outcomes", "A credible learning experience"),
    beat(532, "card", "First impressions shape trust", "Website", "Branding", "Student experience"),
    beat(545, "grid", "One course among many", "Price", "Reviews", "Duration"),
    beat(563, "browser", "A website with your brand", "yourbrand.com", "Explore the course"),
    beat(587, "chat", "The experience around your course", "Lesson comments", "Q&A", "Group discussion", "Community"),
    beat(591, "card", "Udemy has Q&A too", "WhiteOwl integrates it into your brand"),
    beat(614, "card", "Premium pricing and a stronger reputation", "Support students along the way", "Build confidence in your course"),
  ] },
  { title: "Growth potential", in: 638, out: 716, still: 688, beats: [
    staged(647, "card", "What you can launch next", ["Advanced course", "Templates and downloads", "Paid community", "New products"], [648.06, 650.16, 653.16, 655], 12),
    beat(663, "grid", "A different tool for every job", "Subscriptions", "Integrations", "Dashboards"),
    beat(684, "ecosystem", "One branded platform", "Courses", "Digital products", "Community"),
    beat(710, "card", "An education business", "Courses, products, and community under one brand"),
  ] },
  { title: "Where Udemy wins", in: 722, out: 782, still: 771, beats: [
    beat(726, "channels", "Students can find you on Udemy", "Search", "Marketplace discovery"),
    beat(729, "card", "Udemy can help you get discovered", "No following", "No email list", "No marketing experience"),
    beat(748, "card", "Your platform still needs marketing", "A website alone doesn’t guarantee sales"),
    beat(767, "decision", "Two paths to start", "Udemy · Marketplace discovery", "WhiteOwl · An independent business"),
  ] },
  { title: "Which platform should you choose?", in: 789, out: 912.25, still: 836, beats: [
    staged(791.88, "decision", "When Udemy fits", ["Hobby or side project", "Little marketing experience", "Marketplace audience", "Comfortable with platform terms"], [793.74, 798.26, 803.26, 806.54], 19),
    staged(813.04, "decision", "When WhiteOwl fits", ["An independent education business", "Control over branding and pricing", "Direct student relationships", "Premium experience and your own audience"], [815, 819.28, 822.7, 827], 26),
    beat(839, "title", ""),
    beat(847.14, "title", "Or build a platform of your own?"),
    staged(857.3, "card", "We help you launch", ["Design and develop your website", "Set up courses", "Configure your platform", "Guide the launch"], [857.3, 861.2, 862.5, 864], 11),
    beat(868, "card", "No code. No complicated builder."),
    staged(878.5, "card", "Book a free consultation", ["Or start pay-as-you-go", "trywhiteowl.com", "Link in the description"], [888.3, 890.2, 891.3], 16),
    beat(894.5, "title", ""),
    beat(900.3, "title", "It deserves a brand."),
    beat(902.02, "title", "A community."),
    beat(903.92, "title", "A business of its own."),
    beat(907.36, "title", ""),
  ] },
];

// Only these excerpts are used in the approval video. Contact-sheet frames use
// the full beat list, with representative layouts for the remaining sections.
export const sample = [
  { scene: 0, in: 12.67, out: 32.92 },
  { scene: 0, in: 37.17, out: 46.33 },
  { card: 2 },
  { scene: 2, in: 143.17, out: 171.25 },
] as const;
export const cardFrames = frameAt(1.625);
export const sampleFrames = sample.reduce((sum, clip) => sum + ("card" in clip ? cardFrames : frameAt(clip.out) - frameAt(clip.in)), 0);
export const sheetFrames = scenes.length;

export const endFrames = frameAt(2.5);

// Measured on the master. Each pair removes the baked-in section title.
export const sectionCuts = [
  [57.208, 62.208], [123.25, 128.25], [214.833, 219.833],
  [301.458, 306.458], [389.125, 394.125], [505.792, 511.58],
  [632.333, 637.333], [716.625, 721.625], [782.5, 788.42],
] as const;

export const pauseCuts = [
  [12.375, 12.75], [32.96, 37.22], [46.65, 47.30], [101.083, 101.542],
  [132.042, 132.583], [171.208, 171.917], [175.167, 175.75],
  [194.875, 195.417], [199.417, 199.792], [203.833, 204.25],
  [221.5, 221.875], [241.417, 242.042], [249.292, 249.792], [271.208, 271.667],
  [276.75, 277.167], [284.25, 284.917], [291.458, 291.833],
  [311.5, 317.08], [324.125, 324.542], [334.2, 334.65], [339.083, 339.5],
  [358.5, 359.042], [412.83, 413.46], [445.49, 446.12], [451.208, 451.625],
  [460.01, 460.62], [469.29, 470.12], [498, 498.417], [524, 524.375],
  [536.792, 537.208], [573.958, 574.417], [613.458, 613.833], [624.792, 625.167],
  [644.02, 646.42], [678.19, 678.99], [726.208, 726.625], [728.708, 729.167],
  [775.708, 776.125], [795.458, 795.875], [847.23, 850.80], [856.875, 857.292],
  [877.708, 878.542], [901.458, 901.833], [903.458, 903.958], [906.708, 907.25],
] as const;

export type Edit = { kind: "card" | "speech" | "end"; scene: number; from: number; start: number; end: number; duration: number };
export const timeline: Edit[] = [];
const append = (kind: Edit["kind"], scene: number, start: number, end: number) => {
  const from = timeline.length ? timeline[timeline.length - 1].from + timeline[timeline.length - 1].duration : 0;
  const duration = kind === "card" ? cardFrames : kind === "end" ? endFrames : end - start;
  timeline.push({ kind, scene, from, start, end, duration });
};
for (let scene = 0; scene < scenes.length; scene++) {
  let start = scene === 0 ? 0 : sectionCuts[scene - 1][1];
  const end = scene === scenes.length - 1 ? 912.25 : sectionCuts[scene][0];
  if (scene > 0) append("card", scene, 0, 0);
  for (const [left, right] of pauseCuts) {
    if (left <= start || right >= end) continue;
    append("speech", scene, frameAt(start), frameAt(left));
    start = right;
  }
  append("speech", scene, frameAt(start), frameAt(end));
}
append("end", scenes.length - 1, 0, 0);
export const totalFrames = timeline.at(-1)!.from + endFrames;
