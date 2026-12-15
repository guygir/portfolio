# Guy Girmonsky — Personal Site Design Spec

Shipped shape: **Notebook**. One centered column on near-white dot-grid paper. A big-name intro with a taped polaroid portrait, a horizontal career timeline with a red branch for games, three sticky notes, a honeycomb of seven illustrated sticker hexagons beside one detail panel, a publications list, a static GitHub calendar, and a contact block with a highlighted email. Side dots, `J`/`K`, and a print stylesheet that turns ⌘P into a one-page CV.

One idea per section, centered, with air around it. Detail is one hover or click away, never dumped beside the overview.

This file matches the shipped site. If they disagree, change the site or change this file.

The previous shape (Editorial Monograph) is kept for reference at `previews/editorial-monograph.html` with its spec in `previews/DESIGN-editorial-monograph.md`.

---

## 1. Intent

A clean, light, slightly playful page that sits between a portfolio and a CV, and treats AI systems research and playable games with equal polish.

**Visitor takeaway in ten seconds:** name, role, CV and email in the first fold; the timeline heading is visible below it.

Motion is limited to arrival and response: sections rise in, the timeline draws left to right, stickers and notes lift and straighten on hover. All of it stops under `prefers-reduced-motion`. Every hover state has a matching keyboard focus state.

---

## 2. Information architecture

One static page (`index.html`), plus standalone explore notes (`projects/zipnn.html`, `projects/llmd.html`).

```
Intro (first fold, no sticky header)
  Key hints, top right: J / K next and previous section · ⌘P prints a one-page CV
  Name (Fraunces, large) + one-sentence role with two highlighter strokes
  Download CV (primary) · email (ghost) · GitHub / Scholar / itch.io / Hugging Face
  Taped polaroid portrait — click to play a 3×3 sliding puzzle (Esc quits)

01 · Timeline — "A line, and a branch"
  Three lines on a year scale (2015–19 compressed):
  Middle, work: Military service · TA at Tel Aviv University · Club Tech · IBM Research
  Upper, studies (blue): B.Sc. leaves the main line in 2019 and rejoins in 2023;
  M.Sc. leaves again right after and carries Thesis · AGT Day talk
  Lower, games & play (red): first itch.io game (2019) · Riftbound collection (Oct 2025)
  Hover / focus / click a dot → entry shown in the card below (default: IBM Research,
  with the TCAP award and llm-d-kv-cache code ownership in a highlighted box)

02 · Notes — "Pinned right now"
  Three sticky notes: day job, thesis in progress, off the clock (Riftbound / Collectr)

03 · Selected work — "Things I've made"
  Tabs: Research · Games · Tools · Archive (with counts)
  Each tab is a honeycomb of sticker hexagons + one detail panel (cover/hover image,
  tag, title, blurb, links). Hover/focus a sticker to update the panel.
  Every project has a drawn sticker icon in the same flat style (`STICKER` in `js/home.js`).

04 · Publications & patent — "On paper"
05 · GitHub activity — "The last year, by day" (static 53-week calendar)

Contact
  "Say hello", highlighted Fraunces email, profile links, one-line colophon

Fixed: section dots on the right edge (desktop only)
Print: everything hidden except a generated one-page CV
```

---

## 3. Visual system

### 3.1 Color

| Token | Value | Use |
|---|---|---|
| `--ground` | `#FCFBF8` | Page surface, with a faint 22px dot grid |
| `--paper` | `#FFFFFF` | Contact block, key caps, ghost button, sticker edge |
| `--ink` | `#1B1D22` | Primary type, primary button |
| `--mute` | `#555B66` | Secondary body |
| `--subtle` | `#8A909B` | Years, labels, quiet metadata |
| `--line` | `#E3E5EA` | Hairlines |
| `--wash` | `#F3F4F6` | Image placeholders |
| `--stamp` | `#D6402B` | Accent: section numbers, games branch, focus ring, link hover |
| `--hi` | `#FFE873` (blue variant `#BFE3FF`) | Highlighter strokes |

Sticky notes: yellow `#FFF1A8`, blue `#CFE6FF`, pink `#FFD9D2`.
Stickers each carry their own flat color (defined with the artwork in `js/home.js`); they are the only saturated color on the page.

### 3.2 Brand mark (`logo/card/`)

The folded-card symbol is not shown on the page. Favicons and touch icon load from `logo/card/kit/`.

### 3.3 Type

- **Display:** Fraunces (`fonts/fraunces-latin-wght.woff2`) — name, intro sentence, section headings (italic 400), card and publication titles, sticky-note text, contact email.
- **UI & body:** Helvetica Neue / system sans. Tabular numerals on years.
- Section headings: italic Fraunces between two short rules, with a numbered uppercase label beneath (`01 · TIMELINE`).

### 3.4 Signature elements

- **Timeline:** SVG lines revealed with a clip-path; dots are real buttons.
- **Stickers:** hexagon clip-path, white die-cut edge, drawn SVG icon, title on a dark lower band, ±2° tilt. Hover/focus: straighten, lift, siblings dim. Selected: ink edge.
- **Sticky notes:** tape strip, slight tilt, curled corner shadow; hover straightens and lifts.
- **Polaroid:** tape, 2° tilt, italic caption that doubles as the puzzle's move counter.

### 3.5 Explore pages

`projects/zipnn.html` and `projects/llmd.html` are unchanged and still use `css/styles.css` + `css/explore.css`.

---

## 4. Implementation notes

Static HTML / CSS / vanilla JS. No framework, no build step.

- Home page: `index.html`, `css/home.css`, `js/home.js`.
- Data: `js/data.js` (projects), `js/timeline.js`, `js/activity.js` (GitHub snapshot).
- `css/styles.css` is still required by the explore pages. `js/app.js` and `js/pulse.js` are no longer loaded by the home page.
- Project records have no dates, so the games on the timeline branch are not in chronological order.
- The AGT Day slides link appears in the timeline, the thesis note, the Publications row and the project panel because `slides` is set on the Scheduling Games entry in `js/timeline.js` and on `iagt` in `js/data.js`.
