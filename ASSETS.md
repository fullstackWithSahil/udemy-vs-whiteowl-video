# ASSETS — Udemy vs WhiteOwl edit (Codex + Remotion)
Checked 2026-12-16 against the uploaded video (15:12, 24fps, 9 baked-in silent title cards)
and the full transcript. Status key:
**HAVE** = in this pack · **GENERATE** = Codex builds it in Remotion code (no file needed) ·
**CAPTURE** = screenshot Codex/you take from a live public page · **SUPPLY** = only you can provide it ·
**OPTIONAL** = nice-to-have, edit works without it.

---

## A. HAVE — already in this pack, ready to drop into Remotion `public/`
| Asset | File | Notes |
|---|---|---|
| WhiteOwl logo (real file, 833×300 PNG, transparent) | `assets/brand/whiteowl-logo.png` | Same file as the explainer video. Full logo on light; on dark put it on a white rounded card or use owl alone. |
| Brand style guide (exact hexes, type, logo/motion rules) | `assets/brand/style-guide.md` | Indigo `#4F46E5`, dark `#1E1B4B`, gradient `#2563EB→#4F46E5→#9333EA`, slate text. |
| Plus Jakarta Sans Regular/SemiBold/Bold/ExtraBold | `assets/fonts/*.ttf` | The video font (#1 in your font report). Load locally in Remotion. |
| Timestamped transcript + word timings | `assets/reference/transcript.txt` / `.json` | 335 segments. Machine transcript — fix "White Owl"→"WhiteOwl" etc. in captions; numbers verified against audio beats in the prompt. |
| Matching blog article (wording reference) | `assets/reference/proofread-udemy-vs-whiteowl.md` | Note: article's "earn 100% / 2.5% fee" line is NOT spoken in the video — keep it out of graphics until you confirm that wording. |
| Blog thumbnail 1200×627 (reference only) | `assets/reference/blog-thumbnail-1200x627.png` | Owl-alone-on-royal-blue style you approved. YouTube needs a new 1280×720 — see GENERATE. |
| Section titles + source timings | in `CODEX_PROMPT.md` §3 | 9 sections + hook; card/speech boundaries measured from the file (silence detection). |
| Spoken numbers to visualise | in `CODEX_PROMPT.md` §4 | $100→$13.99 · 97% vs 37% · $100→$37 · $10–$20 promos · $200 vs $13–$14 · $20 / $500 · 1,000 students. |

## B. SUPPLY — only you can provide these (edit is blocked or weakened without #1)
1. **Original-resolution master of the source video** ⚠️ — the uploaded copy is **426×240, 24fps** (a preview/proxy). Codex needs the camera/original export, ideally 1920×1080. Put it at `source/udemy-vs-whiteowl-source.mp4`. Everything else can start, but no final render from 240p.
2. **WhiteOwl product screenshots or a short screen recording** (dummy/demo account, no real student data): (a) a branded course website home/course page, (b) student list/CRM showing emails, (c) group-chat community, (d) email announcement/composer, (e) dashboard/analytics. These land in §5 Student Data and §6 Brand Perception — real product beats drawn mocks. If you can't supply them, Codex draws labelled-illustrative mock UIs instead.
3. **1–3 real customer website examples** (screenshots + permission to show) for the "your own branded website" beat (§6). Optional but strong proof.
4. **Presenter name + title** if you want a lower-third in the hook (not assumed in the prompt).
5. **Confirmed CTA links**: free-consultation booking URL and pay-as-you-go/pricing URL for the end card + description. The video says "links in the description" — Codex must not invent them. (trywhiteowl.com itself is safe to show.)
6. **Music licence choice** if you already have a track/library (e.g. Epidemic/Artlist/YouTube Audio Library). Otherwise Codex picks a royalty-free calm SaaS bed and saves the licence — see OPTIONAL.

## C. CAPTURE — public screenshots (Codex with a browser, or you in 5 minutes)
Capture at 1920×1080, light mode, hide cookie banners, note capture date in the project README.
Use briefly, for commentary/comparison; crop to the relevant panel, don't linger full-screen.
1. **Udemy marketplace/search results page** — course cards with promo prices (for §3 discount wall + §6 "lost among competitors"). Prefer a generic category page; blur nothing, it's public, but avoid featuring one identifiable small instructor negatively.
2. **A Udemy course landing page** — price block showing list vs discounted price (§3).
3. **Udemy instructor revenue-share help page** — the 97%/37% wording, as a small source citation under the chart (§2). (Rates re-checked 2026-12-16: still 97% referral/coupon, 37% marketplace, of net/applicable revenue.)
4. **trywhiteowl.com homepage + /pricing** — for the end card/CTA and §6 website beat if no product screenshots are supplied. (WhiteOwl Basic was $70/mo, Pro $120/mo, pay-as-you-go $2/student at last check 2026-12-08 — but no WhiteOwl price is spoken in this video, so don't put prices on screen unless you decide to add them.)

## D. GENERATE — Codex builds these in Remotion (no external files, no stock)
- 9 native section cards + end card (replacing the baked-in silent cards) with progress indicator.
- All comparison cards/tables, the §9 decision table, fair-trade checklist (§8).
- Revenue bar chart 97% vs 37%, "$100 → $37" worked example, 1,000-students counter, price tags/slider ($20→$500), $200-vs-$13.99 stamp.
- Diagrams: mall vs standalone storefront, channel-icons→platform, fragmentation (many apps) vs one ecosystem ring, marketplace grid vs branded site mock.
- Mock UIs (only where real screenshots aren't supplied): student list, email composer, group chat, lesson comments/Q&A — dummy data only.
- Captions (burned-in) + `.srt`/`.vtt` from the word timings; YouTube chapters re-measured after cuts.
- Icons via `lucide-react` (mail/lock/storefront/chart/users/community/etc.) — no emoji icons.
- Udemy wordmark as styled text in Udemy purple `#A435F0` (competitor side only) — no logo file needed, don't redraw their logo.
- YouTube thumbnail 1280×720 as a Remotion still, in your approved thumbnail family (competitor colour vs royal blue, owl icon alone on the WhiteOwl side, no wordmark/card on that side).

## E. OPTIONAL — only if you want them
- **Music bed**: one calm instrumental SaaS track, ~15 min or loopable, licensed (YouTube Audio Library / Pixabay Music / your library). Save licence PDF/txt in project.
- **SFX**: soft whoosh (section cards) + soft pop (big numbers) from the same licensed source. Edit works with none.
- **B-roll**: creator recording a course, students learning — only licensed stock (Pexels/Pixabay) and only if a beat feels empty; your style guide prefers drawn UI over stock people, so default is none.
- **Social cutdowns**: 9:16 hook clip (0:00–0:57) and 1:1/9:16 revenue-numbers clip — ask Codex for extra compositions reusing `scenes.ts`; needs no new assets.

## F. Explicitly NOT needed / do not use
- No AI presenter, voice clone, or lip-sync tool — real presenter + real voice throughout.
- No WhiteOwl "100% / 2.5% transaction fee" graphic, no Udemy subscription-pool 15% figure, no WhiteOwl plan prices — none are spoken; adding them needs your explicit decision first.
- No real student names/emails, no customer logos without permission, no unlicensed music/stock, no competitor logo files.
