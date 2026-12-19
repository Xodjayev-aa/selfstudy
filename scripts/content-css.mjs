// CSS track content. Same lesson shape as Python — explanations are prose,
// code is real CSS, breakdown lines quote the exact CSS they explain.
export const cssTrack = {
  id: "css",
  title: "CSS",
  tagline: "Selectors to container queries — layout anything, beautifully.",
  accent: "violet",
  modules: [
    {
      slug: "selectors-and-box-model",
      title: "Selectors & Box Model",
      level: "Beginner", order: 1, minutes: 35,
      description: "Target elements precisely, resolve specificity conflicts, and master the box every element lives in.",
      lessons: [
        {
          slug: "selectors-and-specificity", title: "Selectors & Specificity", minutes: 14,
          what: [
            "Selectors are how CSS finds elements to style. Type selectors (`p`), class selectors (`.card`), ID selectors (`#header`), attribute selectors (`input[type=\"email\"]`), and combinators (`>`, space, `+`, `~`) let you target almost any relationship in the document without touching the HTML.",
            "When rules collide, specificity decides the winner: the tuple (inline, IDs, classes/attributes/pseudo-classes, elements) is compared lexicographically. `!important` beats everything — and that's usually a smell. The tie-breaker is source order: later wins at equal specificity.",
          ],
          filename: "selectors.css",
          code: `/* target: paragraphs inside .card, but not nested lists */
.card > p { color: #1e293b; }

/* class + pseudo-class beats a lone class */
.btn:hover { background: #4f46e5; }

/* attribute selector: no extra class needed */
input[type="email"] { border-color: #94a3b8; }

/* the universal selector: use sparingly (it hits everything) */
* { box-sizing: border-box; }`,
          breakdown: [
            [".card > p", "Child combinator `>`: direct-child paragraphs only. A space (` .card p`) would match at ANY depth, including inside nested lists."],
            [".btn:hover", "Pseudo-class `:hover` adds class-level specificity (0,2,0) — it beats plain `.btn` (0,1,0) without `!important`."],
            ["input[type=\"email\"]", "Type + attribute = (0,1,1). Targets by markup already present — no utility class required."],
            ["* { box-sizing: border-box; }", "Universal selector = (0,0,0) specificity — loses to everything, which makes it safe for global resets like this one."],
            ["specificity math", "Compare left-to-right: one ID beats any number of classes. `!important` inverts the cascade — last resort only."],
          ],
          mistakes: [
            "Fighting specificity wars with `!important` and ever-longer selector chains — instead, lower the losing rule or restructure classes.",
            "Over-nesting selectors (`.header .nav .list .item a …`) — brittle when markup changes. Prefer flat, reusable classes.",
            "Using IDs for styling (only one per page; specificity 1,0,0 makes overrides painful). Reserve IDs for anchors/JS hooks.",
          ],
          challenge: "Style a fake form: give `input[type=\"password\"]` a red border via attribute selector, make it blue on `:focus`, and explain (in a comment) the specificity of each rule.",
        },
        {
          slug: "the-box-model", title: "The Box Model", minutes: 13,
          what: [
            "Every element is a rectangle of four layers: content, padding (inside, clickable area), border, and margin (outside, transparent). The total size = content + padding + border + margin — which is why a `width: 200px` box with `padding: 20px` surprises beginners by rendering 240px wide under the default `content-box`.",
            "`box-sizing: border-box` fixes the mental model: the declared width INCLUDES padding and border, so `width: 200px` is 200px total. Margins COLLAPSE between siblings (the larger margin wins, they don't add) — the most misunderstood behaviour in CSS. Margins also collapse through parents unless padding/border/flex/grid intervenes.",
          ],
          filename: "box-model.css",
          code: `.card {
  /* content-box (default): total = 200 + 2*20 + 2*2 = 244px */
  width: 200px;
  padding: 20px;
  border: 2px solid #334155;
  margin: 16px;
}

.card {
  /* border-box: total stays exactly 200px — much saner */
  box-sizing: border-box;
  width: 200px;
  padding: 20px;
  border: 2px solid #334155;
}

/* sibling margins collapse: gap is 24px, NOT 24+16 */
.first  { margin-bottom: 24px; }
.second { margin-top: 16px; }`,
          breakdown: [
            ["width: 200px  (content-box)", "Declares the CONTENT width. Padding and border are added on top: 200 + 40 + 4 = 244px rendered."],
            ["padding: 20px", "Space inside the border, around the content. Background colour extends into padding — margins stay transparent."],
            ["box-sizing: border-box", "The one-line fix. Declared width now absorbs padding+border; content shrinks to compensate."],
            ["margin: 16px", "Transparent space outside the border. Vertical margins between siblings collapse to the larger value."],
            [".first + .second gap", "24px bottom + 16px top margins collapse to max(24, 16) = 24px — not 40px. Intentional design from CSS's typographic roots."],
          ],
          mistakes: [
            "Forgetting `box-sizing: border-box` globally, then wondering why grids overflow by a few px.",
            "Expecting margins to add up — they collapse. Use `gap` in flex/grid or padding on parents for predictable spacing.",
            "Setting explicit heights on text containers — content grows and overflows. Prefer `min-height` and let boxes size to content.",
          ],
          challenge: "Build two 200px boxes (content-box vs border-box) with 24px padding and a 4px border, side by side on a dashed outline. Measure both in devtools and write down actual rendered widths.",
        },
      ],
    },
    {
      slug: "typography-and-colors",
      title: "Typography & Colors",
      level: "Beginner", order: 2, minutes: 35,
      description: "Font stacks, fluid sizing, line-height rhythm — and a colour system built on variables (next module's superpower).",
      lessons: [
        {
          slug: "type-fonts-and-color", title: "Type, Fonts & Color", minutes: 14,
          what: [
            "Web fonts load from a server (`@font-face` or Google Fonts) and fall back through a stack: `font-family: Inter, system-ui, sans-serif`. `font-weight` and `font-style` select variants; browsers SYNTHESISE missing ones (faux bold/italic) if you don't load them — load exactly the weights you use. `line-height` controls leading: unitless values (`1.6`) scale with font-size and inherit sanely.",
            "Colour formats: hex, `rgb()/rgba()`, modern `hsl()/oklch()`. oklch matches human perception, so equal lightness steps LOOK equal — ideal for generated scales. Contrast matters: body text needs ≥ 4.5:1 against its background (WCAG AA).",
          ],
          filename: "type.css",
          code: `@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap");

body {
  font-family: Inter, system-ui, sans-serif;
  font-size: 1rem;        /* 16px by default */
  line-height: 1.6;       /* unitless: scales with font-size */
  color: oklch(0.28 0.03 260);
  background: oklch(0.99 0.005 260);
}

h1 {
  font-weight: 800;
  letter-spacing: -0.02em;  /* tighten big headlines */
  line-height: 1.1;
}`,
          breakdown: [
            ["@import url(…Inter:wght@400;600;800…)", "Loads exactly three weights. (In production prefer a <link> — @import blocks rendering until the CSS downloads.)"],
            ["font-family: Inter, system-ui, sans-serif", "Fallback stack: brand font → OS UI font → generic. Missing webfont still looks native and clean."],
            ["line-height: 1.6", "Unitless multiplier of font-size (25.6px here). Unlike `160%`/px it inherits as a FACTOR, so children rescale correctly."],
            ["color: oklch(0.28 0.03 260)", "Lightness 28%, tiny chroma, hue 260° (blue-violet). Perceptually uniform — equal L steps look equal."],
            ["letter-spacing: -0.02em", "Tight headline tracking. `em` units scale with the element's own font-size, so it works at any size."],
          ],
          mistakes: [
            "Loading a whole font family (9 weights × formats) for a page that uses two — page weight explodes. Subset and load only what's used.",
            "`line-height` in px on a parent: children inherit the fixed px, wrecking their own leading. Use unitless.",
            "Pure black text (`#000`) on pure white — harsh. Slightly softened neutrals (oklch 0.28 on 0.99) feel premium and still pass AA.",
          ],
          challenge: "Set body copy to a 65ch max-width (readable measure!), line-height 1.7, and check two text/background pairs with a contrast checker. Note the ratios in a comment.",
        },
        {
          slug: "units-and-sizing", title: "Units & Sizing", minutes: 12,
          what: [
            "Absolute units (`px`) are literal; relative units scale: `rem` = root font-size (usually 16px, user-adjustable — always size text in rem so browser accessibility settings work), `em` = parent's font-size (compounds dangerously in nested components), `%` = containing block. Viewport units: `vw/vh`, and the modern `svh/dvh` that account for mobile browser chrome.",
            "`ch` measures the width of the “0” glyph — perfect for text measure (`max-width: 65ch`). `min()`, `max()` and `clamp()` turn sizing into formulas: `clamp(1rem, 2.5vw, 1.5rem)` gives fluid type with hard limits, no media queries needed.",
          ],
          filename: "units.css",
          code: `.prose { max-width: 65ch; }            /* readable line length */

h1 { font-size: clamp(2rem, 6vw, 3.5rem); }  /* fluid, bounded */

.hero { min-height: 100svh; }            /* small-viewport height */

.card {
  width: min(90vw, 26rem);   /* narrower of the two */
  padding: 1.5em;            /* relative to THIS element's font-size */
  font-size: 1.125rem;       /* relative to root — 18px */
}`,
          breakdown: [
            ["max-width: 65ch", "≈65 zero-glyphs ≈ 60–75 characters per line — the classic readable measure for body copy."],
            ["clamp(2rem, 6vw, 3.5rem)", "Middle value grows with viewport; clamped to [2rem, 3.5rem]. Fluid type with zero media queries."],
            ["min-height: 100svh", "`svh` = smallest viewport (browser chrome shown). Avoids the mobile jump-cut that `vh` heroes suffer."],
            ["width: min(90vw, 26rem)", "Responsive without breakpoints: 90% of screen on phones, capped at 26rem on desktops."],
            ["padding: 1.5em", "`em` on padding = 1.5 × THIS element's font-size. Change the font-size and padding rescales — a feature for components, a trap in nests."],
          ],
          mistakes: [
            "Sizing all text in px — users who raise their browser font size get nothing. Use `rem` for type.",
            "`em` font-size compounding: nested 1.2em × 1.2em × 1.2em explodes. Prefer `rem` below the root.",
            "100vh heroes on mobile Safari popping as the URL bar hides — reach for `svh`/`dvh`.",
          ],
          challenge: "Make an h1 with clamp() (1.75rem → 3rem), a container `width: min(92vw, 70rem)`, and a button whose padding in `em` rescales when you change its font-size. Verify in devtools at two widths.",
        },
      ],
    },
    {
      slug: "flexbox",
      title: "Flexbox",
      level: "Beginner", order: 3, minutes: 40,
      description: "One-dimensional layout: distribute space along a row or column, align, wrap and grow/shrink items.",
      lessons: [
        {
          slug: "flex-container", title: "The Flex Container", minutes: 13,
          what: [
            "Flexbox lays out items along ONE main axis (row by default) and one cross axis. `display: flex` makes children flex items. `justify-content` distributes them along the main axis; `align-items` aligns across it. `gap` spaces them — use it instead of margins between items.",
            "`flex-direction: column` swaps the axes (then `justify-content` is vertical). `flex-wrap: wrap` lets items spill onto multiple lines — essential for responsive rows. Axis confusion is the #1 flexbox bug: always name which axis is main before reaching for properties.",
          ],
          filename: "flexbox.css",
          code: `.toolbar {
  display: flex;
  flex-direction: row;          /* main axis → horizontal */
  justify-content: space-between; /* spread along main axis */
  align-items: center;          /* align along cross axis */
  gap: 1rem;
  flex-wrap: wrap;
}

.sidebar-layout {
  display: flex;
  flex-direction: column;       /* axes swap */
  justify-content: flex-start;  /* now VERTICAL distribution */
}`,
          breakdown: [
            ["display: flex", "Container becomes flex formatting context; direct children become flex items (their floats/margins behave differently)."],
            ["flex-direction: row", "Main axis left→right. Every `justify-*` property refers to THIS axis. Flip to `column` and they all rotate 90°."],
            ["justify-content: space-between", "First item flush start, last flush end, leftover space distributed between. Other values: `center`, `space-around` (edge half-spaces), `space-evenly` (equal everywhere)."],
            ["align-items: center", "Cross-axis alignment for all items at once. Per-item override: `align-self` on the child."],
            ["gap: 1rem", "Real gaps between rows AND columns — replaced the hacky negative-margin tricks of the float era."],
          ],
          mistakes: [
            "Expecting `justify-content` to centre vertically in the default row direction — that's `align-items`. Draw the axes first.",
            "Items shrinking unexpectedly: flex items default `flex-shrink: 1`. Set `flex: none` (or min-width) for items that must not compress.",
            "Nesting flex containers with stray margins instead of `gap` — margins don't collapse in flex, so gaps end up inconsistent.",
          ],
          challenge: "Build a navbar: logo left, links centre, button right — one flex line, wraps on narrow screens (`flex-wrap`), items vertically centred, 1.5rem gaps. No floats, no absolutes.",
        },
        {
          slug: "flex-items-that-behave", title: "Flex Items That Behave", minutes: 14,
          what: [
            "Three properties govern item sizing: `flex-grow` (absorb extra space, default 0), `flex-shrink` (give space up, default 1), and `flex-basis` (starting size). The shorthand `flex: 1` means grow 1, shrink 1, basis 0 — the item's content size is IGNORED, so siblings share space strictly by grow ratios.",
            "Watch the classic overflow: flex items refuse to shrink below content size (`min-width: auto` = min-content). Long words or images blow out layouts until you set `min-width: 0` on the item. Text truncation needs `min-width: 0` + `overflow: hidden` + `text-overflow: ellipsis` together.",
          ],
          filename: "flex-items.css",
          code: `.row { display: flex; gap: 1rem; }

.fixed  { flex: 0 0 200px; }   /* never grow/shrink; 200px wide */
.fluid  { flex: 1; }          /* grow 1, shrink 1, basis 0 — shares leftover */
.grower { flex-grow: 2; }     /* takes 2× the free space of grow-1 siblings */

.truncate {
  min-width: 0;               /* allow shrinking below content size */
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}`,
          breakdown: [
            ["flex: 0 0 200px", "Grow 0, shrink 0, basis 200px — a rigid column. The sidebar pattern. (Write `flex: none` for the common case.)"],
            ["flex: 1", "Shorthand for `flex: 1 1 0%`. Basis zero means “ignore my content width, split the row equally with other flex:1 items”."],
            ["flex-grow: 2", "Relative, not absolute: one grow-2 + one grow-1 split free space 2:1. Grow distributes only EXTRA space beyond basis."],
            ["min-width: 0", "Defeats `min-width: auto` (min-content). Without it, a long unbreakable word forces the item (and row) too wide."],
            ["text-overflow: ellipsis", "Only renders when overflow is hidden AND white-space is nowrap — all three together, or nothing truncates."],
          ],
          mistakes: [
            "Setting `width` on flex items and wondering why flex-basis wins — basis overrides width along the main axis.",
            "Blaming “flexbox is broken” for overflow: it's `min-width: auto`. The fix is one line: `min-width: 0`.",
            "`flex: 1` on text blocks of different content lengths expecting content-sized columns — basis 0 erases content size. Use `flex: 1 1 auto` to keep it.",
          ],
          challenge: "Create a media-row: 64px avatar (fixed), a title+subtitle block that truncates with ellipsis, and a button pinned right. Shrink the container until truncation kicks in — then remove `min-width:0` and see the break.",
        },
      ],
    },
    {
      slug: "css-grid",
      title: "CSS Grid",
      level: "Intermediate", order: 4, minutes: 45,
      description: "Two-dimensional layout: explicit tracks, named areas, auto-placement and the repeat() toolkit.",
      lessons: [
        {
          slug: "grid-tracks-and-template", title: "Grid Tracks & Template", minutes: 15,
          what: [
            "Grid divides a container into rows and columns (tracks) and places items into cells — full 2D control, unlike flexbox's single axis. `grid-template-columns` defines the columns; `fr` units share leftover space proportionally (fraction of free space AFTER fixed tracks and gaps). `repeat(auto-fit, minmax(220px, 1fr))` builds a responsive card grid with NO media queries.",
            "Named line names and `grid-template-areas` with ASCII-art strings make complex layouts self-documenting: the template literally draws your page. Explicit placement (`grid-column: 2 / 5`) uses line numbers — negative indices count from the end (`-1` = last line).",
          ],
          filename: "grid.css",
          code: `.gallery {
  display: grid;
  gap: 1rem;
  /* as many ≥220px columns as fit — responsive, zero breakpoints */
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
}
.header { grid-area: header; }
.sidebar { grid-area: sidebar; }`,
          breakdown: [
            ["grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))", "auto-fit creates as many ≥220px tracks as fit, then stretches them equally. Rows wrap automatically. The responsive-card-grid one-liner."],
            ["minmax(220px, 1fr)", "Floor 220px, ceiling flexible. Compare `auto-fill`, which keeps empty tracks — with auto-fit they collapse so items truly stretch."],
            ["240px 1fr", "Fixed sidebar + fluid main. `fr` claims only space LEFT after gaps and fixed tracks — that's why it never overflows."],
            ["grid-template-areas: \"header header\"", "ASCII blueprint: each string is a row; repeated name spans columns. All names in a row-path must form rectangles."],
            ["grid-area: header", "Places the item into the named rectangle. One line per item — the layout reads top-to-bottom in CSS."],
          ],
          mistakes: [
            "Mismatched area strings (rows with different cell counts, or an L-shaped area) — the whole declaration is dropped silently. Keep rows equal-length and areas rectangular.",
            "Expecting `fr` to be a fraction of the container — it's a fraction of REMAINING space. `1fr 2fr` in a 900px grid = 300/600 only with no gaps/fixed tracks.",
            "Forcing grid for 1D rows (navbars, button groups) — flexbox is simpler there. Grid earns its keep in 2D.",
          ],
          challenge: "Lay out a blog page with named areas (header/nav/main/aside/footer), a 260px sidebar on desktop, collapsing to one column under 700px via a media query. No floats.",
        },
        {
          slug: "placement-and-auto-flow", title: "Placement & Auto-Flow", minutes: 14,
          what: [
            "Grid items auto-place into cells in order, flowing row by row. `grid-auto-flow: dense` backfills gaps left by spanning items — great for masonry-ish galleries, but can reorder items visually away from DOM order (accessibility: keep visual order == DOM order for keyboard/screen-reader users).",
            "Spanning is explicit: `grid-column: span 2` (or `1 / 3` line syntax) makes an item cover two tracks. Implicit tracks (created beyond the explicit template) are sized by `grid-auto-rows`/`grid-auto-columns` — forget this and spanning items create content-sized rows that break rhythm.",
          ],
          filename: "placement.css",
          code: `.masonry-ish {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-flow: dense;       /* backfill holes */
  grid-auto-rows: 180px;       /* implicit rows, fixed rhythm */
}

.featured { grid-column: span 2; grid-row: span 2; }
.wide     { grid-column: 1 / -1; }   /* full-bleed: first line to last */`,
          breakdown: [
            ["grid-auto-flow: dense", "Re-scans from the top for every item, filling holes a spanning item left behind. Trade-off: visual order may diverge from DOM order."],
            ["grid-auto-rows: 180px", "Sizes rows created implicitly by overflow/placement. Without it they'd size to content and the rhythm breaks."],
            ["grid-column: span 2", "Span syntax: “take 2 tracks wherever I land”. Pair with auto-flow for pack-it-in layouts."],
            ["grid-column: 1 / -1", "Line-based: from line 1 to line -1 (the final line). Full-width regardless of column count — robust to template changes."],
            ["grid-row: span 2 + span 2", "Featured tile covers a 2×2 block. With dense flow the layout packs tightly around it."],
          ],
          mistakes: [
            "Using `dense` and breaking reading order for screen readers — visual ≠ DOM order confuses assistive tech. Only use when order is truly decorative.",
            "Line numbers off-by-one: `1 / 3` covers tracks 1–2 (lines ARE the fences, tracks are the fields between).",
            "Forgetting implicit-track sizing, then wondering why extra rows look uneven.",
          ],
          challenge: "Build a 4-column gallery where item 1 spans 2×2 and items 5 spans 2 wide. Toggle `dense` on/off and screenshot the difference in hole-filling.",
        },
      ],
    },
    {
      slug: "responsive-design",
      title: "Responsive Design & Media Queries",
      level: "Intermediate", order: 5, minutes: 40,
      description: "Mobile-first breakpoints, fluid layouts that bend before they break, and modern range syntax.",
      lessons: [
        {
          slug: "media-queries", title: "Media Queries", minutes: 13,
          what: [
            "A media query applies styles conditionally — most often by viewport width: `@media (min-width: 48em) { … }`. Mobile-first means base styles target small screens and `min-width` queries layer enhancements upward: content never depends on JS to appear, and desktop rules ADD rather than REPAIR.",
            "Use `em` in breakpoints (they follow the user's browser font setting, unlike px) — ~30em / 48em / 64em are sane starting points, but the honest rule is: add a breakpoint where the DESIGN breaks, not at device widths. Modern range syntax `@media (width >= 48em)` reads like the math it is.",
          ],
          filename: "responsive.css",
          code: `/* Mobile-first base: single column, stacked */
.grid { display: grid; gap: 1.5rem; grid-template-columns: 1fr; }

/* ≥ 48em (768px): two columns */
@media (min-width: 48em) {
  .grid { grid-template-columns: 1fr 1fr; }
}

/* ≥ 64em (1024px): three columns — modern range syntax */
@media (width >= 64em) {
  .grid { grid-template-columns: repeat(3, 1fr); }
}

/* respect reduced-motion users (see Animations module) */
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}`,
          breakdown: [
            ["grid-template-columns: 1fr  (base)", "The un-queried default IS the mobile layout. No JS, no desktop CSS needed to be usable on phones."],
            ["@media (min-width: 48em)", "Applies at 768px+. `em` here = initial font-size (16px), so user font settings actually move your breakpoints."],
            ["@media (width >= 64em)", "Range syntax: same meaning, readable as an inequality, and composable: `(48em <= width < 64em)`."],
            ["prefers-reduced-motion", "Honours the OS setting for vestibular disorders. Accessibility is a media query too — not just widths."],
            ["breakpoint philosophy", "Breakpoints belong where the layout breaks (the h1 wraps ugly, cards squeeze), not at iPhone widths. Test by resizing, not by device."],
          ],
          mistakes: [
            "Desktop-first with a pile of `max-width` overrides that fight the base styles — mobile-first layering is strictly easier to reason about.",
            "Hard-coding breakpoints to specific devices (375px etc.) — devices multiply; content-driven breaks don't.",
            "Touch targets under ~44px on mobile icon buttons — looks fine on desktop, unusable with thumbs. Keep tap targets ≥ 44×44px.",
          ],
          challenge: "Take any static layout you've built and make it mobile-first: stack everything under 42em, fluid type with clamp(), and one `prefers-reduced-motion` guard. Resize-test at 320px, 768px, 1400px.",
        },
        {
          slug: "mobile-first-and-fluid", title: "Mobile-First & Fluid Everything", minutes: 14,
          what: [
            "Fluid design scales continuously between breakpoints instead of jumping: `clamp()` type, `min()`/`max()` widths, percentages and `fr` tracks. Combined with intrinsic sizing (`auto-fit` grids, flex-wrap), many layouts need few or no media queries at all — the layout responds to SPACE, not screen size.",
            "Container queries (final module) finish the job: components respond to their container's width, so a card in a sidebar and the same card full-width can adapt independently. Until you reach that module, fluid units + wrapping flex/grid get you 90% of the way.",
          ],
          filename: "fluid.css",
          code: `.shell {
  /* centered column: fluid gutters, capped measure */
  width: min(92vw, 72rem);
  margin-inline: auto;
}

h2 { font-size: clamp(1.5rem, 4vw + 0.5rem, 2.5rem); }

.cards {
  display: grid;
  gap: clamp(1rem, 3vw, 2rem);
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
}`,
          breakdown: [
            ["width: min(92vw, 72rem)", "Always 92% of viewport until the 72rem cap. Gutters built-in; no breakpoint needed for the page shell."],
            ["margin-inline: auto", "Logical property: centres either writing direction (LTR/RTL) — margin-inline is the modern writing-mode-aware choice."],
            ["clamp(1.5rem, 4vw + 0.5rem, 2.5rem)", "Preferred value is a SUM — legal inside clamp. Type grows smoothly; bounds keep headlines sane."],
            ["minmax(min(100%, 18rem), 1fr)", "The nested min() prevents overflow: on a 280px screen the 18rem floor would force a horizontal scroll. Tiny screens, one column."],
            ["gap: clamp(1rem, 3vw, 2rem)", "Spacing breathes with viewport too — fluid rhythm from phone to widescreen."],
          ],
          mistakes: [
            "`minmax(18rem, 1fr)` without the inner `min(100%, …)` — on sub-288px screens the grid overflows horizontally.",
            "Fluid-everything chaos: if EVERYTHING scales, nothing has hierarchy. Anchor a few sizes, fluid-scale the rest.",
            "Testing only at “device” widths in devtools — resize continuously; fluid layouts fail BETWEEN the presets.",
          ],
          challenge: "Rebuild a 3-card row as the auto-fit grid above. Drag-resize from 1400px to 280px: columns should go 3 → 2 → 1 with never a scrollbar. Fix any overflow you find.",
        },
      ],
    },
    {
      slug: "transitions-and-animations",
      title: "Transitions & Animations",
      level: "Intermediate", order: 6, minutes: 40,
      description: "Animate state changes smoothly, choreograph keyframe sequences, and respect reduced-motion users.",
      lessons: [
        {
          slug: "transitions", title: "Transitions", minutes: 12,
          what: [
            "A transition animates the change between two states (hover, focus, a class toggle). You declare WHICH properties, HOW LONG, and the easing curve: `transition: background-color .25s ease, transform .25s ease`. Transitions are triggered by state changes — no trigger, no animation.",
            "Animate `transform` and `opacity` for performance: the compositor moves them on the GPU without repainting layout. Animating `width`/`top`/`margin` forces layout every frame and janks on low-end devices. `ease` is cubic-bezier(0.25, 0.1, 0.25, 1) — custom curves via `cubic-bezier()` or `linear()` for springy, multi-stop easings.",
          ],
          filename: "transitions.css",
          code: `.btn {
  background: #4f46e5;
  transform: translateY(0);
  transition: transform .2s ease, background-color .2s ease,
              box-shadow .2s ease;
}
.btn:hover {
  background: #4338ca;
  transform: translateY(-2px);   /* compositor-friendly */
  box-shadow: 0 8px 20px rgb(79 70 229 / .35);
}
.btn:active { transform: translateY(0) scale(.98); }`,
          breakdown: [
            ["transition: transform .2s ease, …", "Per-property list — each gets its own duration/easing. Shorthand order: property duration easing delay."],
            ["transform: translateY(-2px)", "GPU-composited: the browser moves the already-rendered layer. No layout, no paint — 60fps even on phones."],
            ["background-color transition", "Colour DOES repaint, but it's cheap on small elements. The expensive ones are layout properties (width/top/margin)."],
            ["box-shadow …", "Shadows paint too; keep blur radii moderate on large surfaces. The .35 alpha keeps it subtle."],
            [":active scale(.98)", "Press feedback: instant tactile response. `transform` combines translate+scale in one property — last value wins, order matters."],
          ],
          mistakes: [
            "Animating `width`/`height`/`top` for movement — use `transform: translate()` instead; watch the jank vanish.",
            "`transition: all .3s` — animates unintended properties (and can animate layout properties you forgot). List properties explicitly.",
            "No `:focus-visible` style — keyboard users get hover-only feedback. Mirror hover affordances on focus.",
          ],
          challenge: "Make a card that lifts on hover (`translateY(-4px)` + shadow) with a .25s ease, and a separate element animating `width` 100→200px. Compare smoothness scrolling; then switch the second to `transform: scaleX` and re-test.",
        },
        {
          slug: "keyframes-and-animation", title: "Keyframes & Animation", minutes: 14,
          what: [
            "Keyframes define a full timeline independent of state changes: `@keyframes pulse { 0% {…} 50% {…} 100% {…} }`, applied with `animation: pulse 2s ease-in-out infinite`. Between keyframes the browser interpolates; `animation-fill-mode` controls before/after behaviour, and delays can be negative to start mid-flight.",
            "Stagger via `animation-delay` per item (often `calc(var(--i) * 80ms)` from an inline `--i`). And always gate decorative motion behind `@media (prefers-reduced-motion: no-preference)` — vestibular disorders make gratuitous motion a genuine barrier.",
          ],
          filename: "keyframes.css",
          code: `@keyframes rise {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

.item {
  opacity: 0;
  animation: rise .5s ease forwards;
  animation-delay: calc(var(--i, 0) * 90ms);  /* stagger */
}

@media (prefers-reduced-motion: reduce) {
  .item { animation: none; opacity: 1; }
}`,
          breakdown: [
            ["@keyframes rise { from…to… }", "`from`/`to` = 0%/100%. Multi-stop timelines use percentages (0%, 50%, 100%) — bounce and pulse live there."],
            ["opacity: 0  (base style)", "Pre-animation state. With a delay, the element would show until the animation starts — set the start state in CSS or use fill-mode backwards."],
            ["animation: rise .5s ease forwards", "`forwards` keeps the END state after finishing. Without it, the element snaps back to its base style."],
            ["calc(var(--i, 0) * 90ms)", "Each item carries `--i: 0`, `--i: 1`, … inline; delays stagger 0ms, 90ms, 180ms… One rule animates any list length."],
            ["prefers-reduced-motion block", "Motion-sensitive users get the final state instantly. Note `opacity: 1` restores visibility — removing the animation alone would strand them at 0."],
          ],
          mistakes: [
            "Forgetting `forwards`/backwards fill — elements flash visible before delayed animations start, or snap back after.",
            "Animating infinite decorative loops behind “hide” buttons that don't exist — respect the OS setting instead (above).",
            "Staggering with nth-child(1)…nth-child(20) rules — use `calc(var(--i) * step)` and set `--i` inline; it scales to any N.",
          ],
          challenge: "Create a 6-item staggered fade-up list (set `--i` inline per item). Then add a `prefers-reduced-motion` block and emulate it in devtools Rendering → reduced motion. Confirm items appear instantly.",
        },
      ],
    },
    {
      slug: "custom-properties-and-architecture",
      title: "Custom Properties & Architecture",
      level: "Advanced", order: 7, minutes: 45,
      description: "Design tokens via CSS variables, cascade layers, and naming systems that scale past one file.",
      lessons: [
        {
          slug: "custom-properties", title: "Custom Properties (Variables)", minutes: 14,
          what: [
            "Custom properties (`--brand: #4f46e5`) are runtime CSS variables declared on any element — conventionally `:root` for design tokens. `var(--brand)` reads them, with inheritance and runtime switching (dark mode = redefine tokens under a class/media query — zero component CSS changes). Unlike Sass variables, they respond to conditions and can be set from JS.",
            "Fallbacks are built in: `var(--brand, hotpink)`. The `calc()` partner turns tokens into scales: spacing rhythm, fluid type. Registering a property with `@property` gives it a type, initial value, and — crucially — makes it ANIMATABLE (registered custom properties can transition/interpolate).",
          ],
          filename: "tokens.css",
          code: `:root {
  --brand: oklch(0.55 0.22 270);
  --surface: oklch(0.99 0.005 270);
  --ink: oklch(0.28 0.03 270);
  --space: 1rem;
}
@media (prefers-color-scheme: dark) {
  :root {
    --surface: oklch(0.16 0.02 270);
    --ink: oklch(0.92 0.02 270);
  }
}
.card {
  background: var(--surface);
  color: var(--ink);
  padding: calc(var(--space) * 1.5);
  border-top: 3px solid var(--brand, hotpink);
}`,
          breakdown: [
        [":root { --brand: … }", "Token definition scope: inherited by EVERYTHING. `:root` is the <html> element — the global design-token layer."],
            ["@media (prefers-color-scheme: dark)", "Redefine ONLY tokens; components referencing var() update automatically — dark mode with no component edits."],
            ["color: var(--ink)", "Consumers never hard-code colours. This single indirection is what makes theming possible."],
            ["calc(var(--space) * 1.5)", "Custom properties compose with calc() — spacing scales derived from one base token."],
            ["var(--brand, hotpink)", "Fallback fires only if --brand is undefined/invalid. Defensive theming for third-party embeds."],
          ],
          mistakes: [
            "Hard-coded hex values scattered through components — the token system only works if components consume var() exclusively.",
            "Circular or typo'd names (`--brnad`) — var() silently falls back; unregistered typos fail invisibly. Name carefully, lint if you can.",
            "Expecting unregistered custom properties to transition — register with @property (type + initial-value) or the animation jumps.",
          ],
          challenge: "Theme a small card + button entirely with tokens, then add a `.theme-ocean` class overriding --brand/--surface. Toggle the class and watch components restyle without a single component-rule change.",
        },
        {
          slug: "naming-and-architecture", title: "Naming & Architecture (BEM, Layers)", minutes: 14,
          what: [
            "As CSS grows, naming discipline matters more than clever selectors. BEM (Block__Element--Modifier) gives every class a self-describing, flat name — `.card`, `.card__title`, `.card--featured` — with specificity (0,1,0) everywhere, so overrides never become specificity wars. Alternatives: CUBE (utility-first composition) and Tailwind-style utilities; the shared principle is FLAT classes, composition over nesting.",
            "`@layer` adds explicit cascade ordering: `theme, base, components, utilities` — later layers win regardless of specificity, and unlayered styles beat ALL layered ones (a gotcha to use deliberately for resets). Layers let a utility class reliably override a component without `!important`.",
          ],
          filename: "architecture.css",
          code: `@layer reset, base, components, utilities;

/* BEM: block / element / modifier — flat, (0,1,0) each */
.card { padding: 1.25rem; }
.card__title { font-size: 1.25rem; margin: 0 0 .5rem; }
.card__title--muted { color: var(--ink-soft); }
.card--featured { border-top: 3px solid var(--brand); }

@layer components {
  .btn { padding: .5rem 1rem; border-radius: .5rem; }
}
@layer utilities {
  .u-text-center { text-align: center; }  /* reliably wins */
}`,
          breakdown: [
            ["@layer reset, base, components, utilities;", "Declares the order ONCE. Later layers beat earlier ones at any specificity — `!important` inverts this (earlier layer wins), rarely needed."],
            [".card__title", "BEM element: ALWAYS (0,1,0) specificity. No `.card .card__title` chains — flat rules compose and override predictably."],
            [".card--featured", "Modifier flag: same block, variant styling. Toggle by adding/removing one class in markup or JS."],
            ["@layer components { .btn … }", "Organising rules into layers documents intent: components here, override utilities below. Order in file stops mattering."],
            ["unlayered styles caveat", "Styles OUTSIDE any layer beat every layered style! Put only deliberate global resets unlayered — everything else belongs in a layer."],
          ],
          mistakes: [
            "Nesting selectors 4-deep (`.a .b .c .d`) — specificity balloons and markup refactors break styles. Flat BEM/utility classes don't.",
            "Assuming later-in-file wins inside layers — layer order dominates source order. A utilities layer beats components even if written first.",
            "Mixing BEM with utility soup randomly on the same element for the same property — pick a system per concern: components vs one-off utilities.",
          ],
          challenge: "Refactor a nested stylesheet snippet (`.list .item a {…}` chains) into BEM classes with `@layer components`, then add one utility that overrides a component colour WITHOUT `!important`. Prove it in devtools' cascade pane.",
        },
      ],
    },
    {
      slug: "container-queries-and-modern-layout",
      title: "Container Queries & Modern Layout",
      level: "Advanced", order: 8, minutes: 50,
      description: "Components that respond to their container, :has() relationships, scroll-snap and the newest layout tricks.",
      lessons: [
        {
          slug: "container-queries", title: "Container Queries", minutes: 15,
          what: [
            "Media queries respond to the VIEWPORT; container queries respond to a CONTAINER's size. Declare `container-type: inline-size` on a wrapper, then `@container (min-width: 30rem)` inside it restyles descendants based on the wrapper — the same card component adapts narrow-in-a-sidebar and wide-in-main, with zero duplication.",
            "Container units (`cqw`, `cqi`) size relative to the container. Browser support is universal in modern evergreen browsers (2023+). This is the correct primitive for design systems and component libraries: a component's behaviour travels with it wherever it's placed.",
          ],
          filename: "container.css",
          code: `.card-shell { container-type: inline-size; }  /* the container */

.card { display: grid; gap: 1rem; }               /* stacked (narrow) */

@container (min-width: 28rem) {
  .card { grid-template-columns: 180px 1fr; }     /* side-by-side */
  .card h3 { font-size: 1.25rem; }
}

@container (min-width: 48rem) {
  .card { grid-template-columns: 260px 1fr; }
  .card p { font-size: 1.05rem; }
}`,
          breakdown: [
            ["container-type: inline-size", "Makes .card-shell a queryable container for its inline (width) axis. Its children may now use @container — the shell itself needs a definite size from layout."],
            [".card { display: grid }  base", "Mobile/narrow treatment is the DEFAULT (stacked) — container queries inherit mobile-first thinking."],
            ["@container (min-width: 28rem)", "Not the viewport — the SHELL's width. Drop this card into a sidebar and the viewport query would lie; the container query tells the truth."],
            ["rule placement", "@container blocks live wherever the component CSS lives — descendants of the container get styled. The container's OWN styles can't be queried from inside (chicken-and-egg avoided by design)."],
            ["unit siblings: cqw/cqi", "`1cqw` = 1% of container width. Combined with clamp() you get container-relative fluid type inside components."],
          ],
          mistakes: [
            "Querying the container element itself from inside its own @container block — style descendants (or use style queries, newer still).",
            "Forgetting the container needs a size: `container-type: inline-size` on a shrink-to-fit wrapper can collapse weirdly. Give shells layout-driven widths (grid/flex children).",
            "Reaching for viewport media queries for embeddable components — a widget in a narrow sidebar on a 4K monitor breaks. Containers don't lie.",
          ],
          challenge: "Build one card component, place two copies: one in a 320px sidebar shell, one in a full-width shell. Add @container rules at 28rem/48rem so each copy lays out differently with IDENTICAL markup. Verify by resizing only the sidebar.",
        },
        {
          slug: "modern-layout-tricks", title: "Modern Layout Tricks", minutes: 15,
          what: [
            "`:has()` — “parent selector” — styles an element based on its contents: `form:has(input:invalid)` highlights the whole form, or `.card:has(img) {…}` gives image-less cards a different layout. It shipped in all evergreen browsers by 2023 and is safe for progressive enhancement today.",
            "Scroll-snap (`scroll-snap-type: x mandatory` + `scroll-snap-align`) gives carousels native, accessible paging without JS. Logical properties (`margin-inline-start`, `inset-inline-end`) make layouts direction-aware for RTL for free. And `aspect-ratio` reserves space for media before it loads — no CLS (cumulative layout shift) surprises.",
          ],
          filename: "modern.css",
          code: `/* :has — style the parent by its contents */
.field:has(:user-invalid) { border-color: #dc2626; }
.card:has(> img) { padding-top: 0; }        /* media flush to top */

/* scroll-snap carousel, no JavaScript */
.carousel {
  display: flex; overflow-x: auto;
  scroll-snap-type: x mandatory;
}
.carousel > * { scroll-snap-align: start; flex: 0 0 85%; }

/* reserve media space: zero layout shift */
figure img { aspect-ratio: 16 / 9; width: 100%; object-fit: cover; }

/* logical properties: RTL-safe spacing */
.note { margin-inline-start: 1rem; padding-inline: 1.25rem; }`,
          breakdown: [
            [".field:has(:user-invalid)", ":has() matches by DESCENDANT state — the parent reacts to the child's validity. `:user-invalid` only flags after user interaction, so no angry red fields on load."],
            [".card:has(> img)", "Child-combinator inside :has — cards WITH a top image drop top padding and bleed the image edge-to-edge."],
            ["scroll-snap-type: x mandatory", "`mandatory` forces resting positions onto snap points — the carousel can't stop half-way between cards. `proximity` is gentler."],
            ["flex: 0 0 85%", "Each slide takes 85% of the viewport so the NEXT card peeks — the affordance that says “scroll me”."],
            ["aspect-ratio: 16 / 9 + width: 100%", "Box reserves 16:9 space pre-load; object-fit: cover crops the photo to fill without distortion. CLS ≈ 0."],
          ],
          mistakes: [
            "Heavy `:has()` selectors on huge subtrees (performance was the early concern; modern engines handle typical use fine — don't write `:has(*)` fishing expeditions).",
            "Snap carousels with `mandatory` + variable slide widths that can never satisfy snapping — keep slides uniform or use `proximity`.",
            "Hard-coded physical properties (`margin-left`) in i18n-facing products — logical properties flip automatically for RTL locales.",
          ],
          challenge: "Build: (1) a form field group that turns red via :has(:user-invalid); (2) a 3-slide snap carousel with peek affordance; (3) an image figure using aspect-ratio. Ship all three with zero JavaScript.",
        },
      ],
    },
  ],
};
