# Handoff: NUTZ Calisthenics, video testimonials

## Overview
Video testimonials for the NUTZ Calisthenics site (Hebrew, `dir="rtl"`, `lang="he"`), coach Liav Brodash. Two surfaces:
- **A. Home section "תוצאות אמיתיות"**: replaces the current text-only results section. Sits after the method section, before the FAQ.
- **B. /results page content**: everything under the existing page hero.

Plus a reusable **video testimonial card / inline player** used on both surfaces.

Audience is mostly men aged 30-45. Oren (the only trainee in that age range) must be the most prominent video on both surfaces.

## About the design files
The files in this bundle are **design references built in HTML**: prototypes showing the intended look and behavior, not production code to paste in. Recreate them in the site's existing stack and patterns. The player logic in `VideoCard.dc.html` (class `Component`) is written close to production and can be ported almost line for line (React class → hooks or vanilla JS).

To view: open `NUTZ Video Testimonials.dc.html` in a browser (it needs `support.js` next to it). It is a pan/zoom canvas of artboards:
- **1A** Home, desktop 1440, 3 equal columns
- **1B** Home, desktop 1440, Oren larger + two beside him (alternative; pick one)
- **1C** Home, mobile 390, swipe row
- **1D** /results, desktop 1440
- **1E** /results, mobile 390 (Tweak `mobileResults`: `grid` default, or `swipe` rows per pillar)
- **1F** Player states: idle, hover/focus, playing, paused, ended
- **1G** Optional: link from each "למי זה מתאים?" card to the matching video

## Fidelity
**High fidelity** for layout, colors, type, spacing and player behavior. Copy marked as placeholder (headlines for Oren/Zohar/Michael, all quotes, written testimonials, Oren's pillar) is to be finalized by the client. Posters are neutral placeholders; real posters come from the clean video files.

## Design tokens
Colors
- bg `#120C06` (page)
- surface `#2A1C0E` (home results band, CTA band)
- warm lift `#3A2410`
- text `#F0E4CC`, cream `#E8DCC4`, muted `#9A8868`
- amber `#D4A24E` (labels, tags, progress fill, active chip border)
- gold bright `#F0D9A8` (text links, focus ring, active chip text)
- flame `#E07B2D` (label flame bar only)
- border `rgba(212,162,78,0.15)`
- Primary gradient `linear-gradient(135deg, #E89B3E, #B85E1A)`, text `#120C06`, shadow `0 6px 20px rgba(224,123,45,0.25)`; hover shadow `0 10px 28px rgba(224,123,45,0.4)`
- Card bg `linear-gradient(160deg, rgba(58,36,16,0.6), rgba(26,18,8,0.4))`

Accent budget: flame gradient is used only for the primary CTA and the play button. Amber for labels/tags.

Type
- Rubik for all Hebrew (400/500/600/700/900). Headings 900.
- Bebas Neue for Latin labels (RESULTS, TESTIMONIALS, GOOGLE REVIEWS), durations and time.
- Section label: Bebas 20px (mobile 18), letter-spacing 3px, amber, with a 28×3px flame bar (radius 2) on its right (first in RTL flow), gap 12.
- H2 section: Rubik 900, 60px desktop / 40px mobile, line-height 1.05. Sub-sections on /results: 48px desktop / 34px mobile.
- No long dashes (— –) in Hebrew copy.

Radius: cards and video frames 16px; pills/chips/buttons 999px.

## Video card / player (VideoCard)
Structure, top to bottom:
1. **Video frame**: `aspect-ratio: 9/16`, radius 16, 1px border, card gradient bg, `overflow:hidden`.
2. **Meta BELOW the frame** (never on the face), padding-top 18, gap 8:
   - Row: name (Rubik 900, `clamp(18px, 7.5cqw, 32px)`) + pillar tag (Rubik 600 13px, amber text, bg `rgba(212,162,78,0.1)`, border `rgba(212,162,78,0.3)`, pill, padding 3/10).
   - Headline: Rubik 500, `clamp(15px, 5.2cqw, 21px)`, line-height 1.45, cream.
   - Process: Rubik 14px, muted.
   - Optional quote (Temesgen, Eden): top border, 15px/1.65 cream, clamped to 3 lines with a "קראו את העדות המלאה" / "הצג פחות" toggle (amber, `aria-expanded`) when longer than ~110 chars.
   - Placeholders: missing pillar → dashed muted tag "קטגוריה תיקבע"; missing headline → muted text.

The card root uses `container-type: inline-size` so play button and type scale with card width (cqw).

### States
- **Idle**: poster image (`<img>` / `poster`), centered play button, duration chip top-left (speaker icon 14px + Bebas 19px, bg `rgba(18,12,6,0.72)`, pill). No `<video>` element exists yet. Nothing loads until tap.
- **Hover / focus**: play button `scale(1.08)` and glow shadow `0 10px 32px rgba(224,123,45,0.5)` (default `0 6px 20px rgba(224,123,45,0.3)`); poster `scale(1.03)`; transitions 0.2s / 0.5s ease. Keyboard focus adds a 3px `#F0D9A8` ring inset on the frame (keyboard only, like `:focus-visible`).
- **Playing**: `<video>` mounts with `preload="none"`, `playsinline`, sound ON. Bottom control bar (gradient scrim `rgba(18,12,6,0.88)→0`, padding 32/10/14, gap 6): pause, mute, CC (captions), time remaining (Bebas 19px, pushed to the far left). Buttons are circles `clamp(32px, 15cqw, 44px)`, bg `rgba(18,12,6,0.6)`, border `rgba(240,228,204,0.16)`, icon cream; hover bg `rgba(58,36,16,0.95)`; focus outline 2px `#F0D9A8`. Progress bar 3px at the very bottom, track `rgba(240,228,204,0.18)`, fill amber, **fills from the right** (RTL).
- **Paused**: video frame stays, dim overlay `rgba(18,12,6,0.5)`, play button (resume), controls remain.
- **Ended**: video unmounts, back to poster with dim overlay, play button shows a replay icon, label "צפייה חוזרת" (Rubik 600 15px) under it. Click restarts from 0.

Play button: circle `clamp(48px, 24cqw, 88px)`, primary gradient, icon `#1A1208`. It must be the strongest element on the card.

Icons: Lucide-style inline SVGs (play, pause, rotate-ccw, volume-2, volume-x, captions). Media icons are not mirrored in RTL.

### Behavior
- One full-frame transparent `<button>` sits over the video and toggles play/pause. Its `aria-label` changes with state: "נגן את העדות של {name}" / "השהה את העדות של {name}" / "המשך לנגן את העדות של {name}" / "נגן שוב את העדות של {name}". Keeping one element keeps focus across states. Enter/Space work natively.
- **Only one video plays at a time**: on play, dispatch a global event (`nutz-play` with the card id). Every other playing card pauses.
- Mute button: `aria-pressed`, labels "השתק" / "בטל השתקה".
- **Captions slot**: CC button (`aria-label="כתוביות בעברית"`, `aria-pressed`). If a `captions` (.vtt) URL exists, a `<track kind="subtitles" srclang="he">` is rendered and the toggle sets `textTracks[0].mode`. Until then, toggling shows a placeholder line above the controls.
- No autoplay, no looping previews, no preloading.
- `prefers-reduced-motion: reduce`: no hover scaling. There are no reveal animations.
- In the prototype, cards with no `src` run a fake timer so states can be reviewed. Remove that in production.

### Data per trainee
`{ id, name, pillar, headline, process, length, poster, src, captions, quote, shot }`

| id | name | pillar | headline | process | length |
|---|---|---|---|---|---|
| oren | אורן | TBD | TBD | TBD | TBD (not shot) |
| nadav | נדב | מתקיעות לפריצה | ממקום אחרון למקום ראשון | תהליך של שנה | 0:41 |
| temesgen | טמסגן | מאפס לשליטה | מאפס מתח ומקבילים לסטים של 4-5, תוך 90 יום | 3 חודשים + המשך לחצי שנה | TBD (not shot) |
| eden | עדן | מאפס לשליטה | מאגוז שבור לאתלט קליסטניקס | תהליך של שנה+ | TBD (not shot) |
| zohar | זוהר | חזרה מפציעה | TBD | TBD | 0:30 |
| ilai | אילאי | מאפס לשליטה | התמיד והיה עקבי לאורך כל התהליך | TBD | 0:53 |
| gal | גל | מתקיעות לפריצה | התאמן ולמד עם ליאב יותר משנתיים | שנתיים+ | 0:57 |
| michael | מיכאל | TBD | TBD | TBD | 0:55 |

Temesgen and Eden also have written quotes. Show them inside their video card, not again in the written section.

## Surface A: Home "תוצאות אמיתיות"
Band bg `#2A1C0E`, padding 112px 0 (mobile 72px 0). Container 1152px.
- Header (unchanged): label RESULTS + H2 "תוצאות אמיתיות". Margin to videos: 56px (mobile 36).
- Videos: Oren, Nadav, Temesgen, in that order (Oren rightmost/first).
  - **Option 1A**: `grid-template-columns: repeat(3, minmax(0,1fr))`, gap 48, align start.
  - **Option 1B**: `grid-template-columns: 440px 1fr 1fr`, gap 44, `align-items: end` (bottoms line up; Oren ~440×782 frame, others ~312×555).
  - **Mobile 1C**: horizontal row, `overflow-x:auto; scroll-snap-type:x mandatory; scroll-padding-inline:20px; padding:0 20px; gap:16px`, cards `flex:0 0 264px; scroll-snap-align:start`. RTL makes it start from the right. About 90px of the next card peeks. Scrollbar hidden. `role="list"` / `listitem`.
- CTA row, margin-top 64 (mobile 44): primary pill "הגשת מועמדות" (height 58, padding 0 40, Rubik 800 19px) + text link "עוד תוצאות ←" to /results (Rubik 600 17px, gold bright; hover cream + underline), gap 32. Mobile: pill full width (height 56), link centered under it, gap 20.
- The 3 existing written quote cards move to /results.

## Surface B: /results (below the existing hero)
Page bg `#120C06`, container 1152 (mobile padding 20).
1. **Featured Oren** (margin-top 72): card (gradient, border, radius 16, padding 40), grid `380px 1fr`, gap 64, centered vertically. Video on the right (no meta under it); on the left: pillar tag, name (Rubik 900 72px), headline (Rubik 700 30px), amber "״" mark (64px) + short quote (22px/1.6 cream), process (15px muted). Mobile: card padding 16/16/24, video full width with meta + quote below.
2. **Filter chips** (margin-top 96, 40 above grid): הכל / מאפס לשליטה / מתקיעות לפריצה / חזרה מפציעה. Height 44, padding 0 22, pill, Rubik 16px. Inactive: transparent, border `rgba(212,162,78,0.25)`, cream text, hover border `rgba(212,162,78,0.6)` + bg `rgba(58,36,16,0.5)`. Active: bg `rgba(212,162,78,0.16)`, border amber, text gold bright, `aria-pressed="true"`. Wrapped in `role="group" aria-label="סינון לפי מסלול"`. Chips filter the grid only (Oren stays). On filter change, stop any playing grid video. Mobile: chips scroll horizontally, nowrap.
3. **Grid of the other 7**: desktop `repeat(4, minmax(0,1fr))`, gap 56 row / 32 column. Mobile: 2 columns, gap 36/16 (alternative: swipe rows per pillar, cards 220px, plus an "עוד עדויות" row for trainees without a pillar).
4. **Written testimonials** (margin-top 120; mobile 88): label TESTIMONIALS, H2 "במילים שלהם" (draft), 3-column grid of quote cards (padding 32, gap 20, amber "״", 18px/1.7 cream quote, name Rubik 900 + pillar tag). Mobile: stacked. Text to come from the current home cards (excluding Temesgen and Eden).
5. **Google reviews slot** (margin-top 120): label GOOGLE REVIEWS, H2 "ביקורות בגוגל", dashed container `rgba(212,162,78,0.25)` with skeleton cards and a centered note "מקום שמור לווידג׳ט ביקורות גוגל". Replace with the widget.
6. **CTA band** (existing): bg `#2A1C0E`, padding 96 (mobile 64/20), centered H2 "רוצה להיות הסיפור הבא?" (52px / 34px) + primary pill "הגשת מועמדות".

## Optional: pillar card links (1G)
On each "למי זה מתאים?" card add a text link (Rubik 600 16px amber, hover gold bright + underline):
- מאפס לשליטה → "צפו בעדות של טמסגן ←" → `/results#temesgen`
- מתקיעות לפריצה → "צפו בעדות של נדב ←" → `/results#nadav`
- חזרה מפציעה → "צפו בעדות של זוהר ←" → `/results#zohar`

Give each video card an `id` matching the trainee id for these anchors.

## Accessibility
- Every play control has a Hebrew accessible name including the trainee's name.
- Visible focus ring on all controls (`#F0D9A8`).
- Text contrast meets WCAG AA on `#2A1C0E` / `#120C06` (muted `#9A8868` ≈ 4.7:1 on surface).
- Respect `prefers-reduced-motion`.

## Assets
- Fonts: Google Fonts, Rubik (400,500,600,700,900) and Bebas Neue.
- Posters: placeholders in the prototype. Use a frame from each clean video file (9:16, about 720×1280 JPG/WebP).
- Videos: vertical 9:16 MP4 (H.264/AAC), 20-60s. Oren, Temesgen and Eden are not shot yet.
- Icons: inline SVG, Lucide-style.

## Files
- `NUTZ Video Testimonials.dc.html`: canvas with all artboards (1A-1G), data and filter logic.
- `VideoCard.dc.html`: the card + player (template + `Component` logic class).
- `support.js`: runtime needed only to open the prototypes in a browser.
