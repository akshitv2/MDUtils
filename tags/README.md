# Custom tags

Custom tags are extra syntax for the Markdown documents, rendered to richer HTML. Each
tag is a script in this folder, usually with a stylesheet of the same name.

| Tag | Files | What it makes |
|-----|-------|---------------|
| `<pill>` | `pill.js`, `pill.css` | a coloured status label, inline |
| `<reveal>` | `reveal.js`, `reveal.css` | content hidden behind a button until clicked |
| `<cards>`, `<card>` | `cards.js`, `cards.css` | boxes side by side, any number to a row |
| `<steps>`, `<step>` | `steps.js`, `steps.css` | a numbered sequence with bold numbers |
| `<choices>`, `<choice>` | `choices.js`, `choices.css` | versions of the same content behind tabs |
| `<terminal>` | `terminal.js`, `terminal.css` | shell commands and output in a terminal window |
| `<jira>` | `jira.js`, `jira.css` | a small Jira ticket card |
| `<left-right>`, `<left>`, `<right>` | `left-right.js`, `left-right.css` | two pieces of content side by side |
| `<callout>`, `> [!NOTE]` | `callout.js`, `callout.css` | a note, tip, warning … box, also from GitHub's alert syntax |
| `<tooltip>`, `<kbd>` … | `tooltip.js`, `tooltip.css` | a word that explains itself on hover; the shared bubble for `data-tip`; a few safe inline HTML tags |
| `<chart>` | `chart.js`, `chart.css` | bar, line, area, pie, donut and sparkline charts drawn in SVG |
| `<stats>`, `<stat>` | `stat.js`, `stat.css` | headline numbers with change arrows and sparklines |
| `<progress>` | `progress.js`, `progress.css` | progress bars, rings and segmented bars |
| `<timeline>`, `<event>` | `timeline.js`, `timeline.css` | dated events along a line |
| `<hero>`, `<features>`, `<feature>` | `hero.js`, `hero.css` | landing-page bands and feature grids |
| `<faq>`, `<question>` | `faq.js`, `faq.css` | questions that open to their answers |
| `<embed>` | `embed.js`, `embed.css` | videos, maps, designs, slides and pages in a frame, loaded on click |
| `<search-box>`, front matter `search` | `search.js`, `search.css` | site search: the header button, the dialog, the in-page field |
| `<flowchart>`, `<node-n>`, `<arrows>` | `flowchart.js`, `flowchart.css` | card-like nodes joined by arrows, laid out automatically |
| `<splash>` | `splash.js`, `splash.css` | a showcase opening for a page, across the whole window |
| ` ```mermaid ` | `mermaid.js`, `mermaid.css` | Mermaid diagrams from code blocks |
| `<monument>` | `monument.js`, `monument.css` | a few giant words, for the opening of a portfolio |
| `<waypoint>` | `waypoint.js`, `waypoint.css` | a job or project: name, role, dates, place |
| `<kit>` | `kit.js`, `kit.css` | skills whose weight says how long they have been used |
| `<signpost>`, `<sign>` | `signpost.js`, `signpost.css` | links as signs along a mountain path |

## Writing block tags

`<reveal>`, `<cards>`, `<steps>` and `<choices>` are block tags. The opening and closing
tags go on their own lines, and everything between them is Markdown, other tags
included, so they nest freely:

```markdown
<cards columns="2">
  <card title="Install">
    <choices>
    <choice label="npm">`npm install notebook`</choice>
    <choice label="yarn">`yarn add notebook`</choice>
    </choices>
  </card>
  <card title="Then">See the steps below.</card>
</cards>
```

- The contents can be indented for readability; the common indentation is removed.
  (Four spaces before the *opening* tag still make an indented code block.)
- A short tag fits on one line: `<card title="Coverage">92% of lines</card>`.
- Attribute values go in quotes (`title="A title"`); an attribute without a value is
  a switch (`highlight`, `open`). Titles and labels may use inline Markdown.
- A tag that is never closed is not a tag: it shows as text.
- In a code span or a code block a tag stays text, so it can be documented.

## pill

A status label, like Confluence's status macro: bold uppercase text on a tinted
background.

```markdown
<pill>Backlog</pill>                 grey, the default
<pill green>Done</pill>              a colour by name
<pill color="green">Done</pill>      the same, as an attribute
```

Colours: `grey`, `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `blue`,
`indigo`, `purple`, `pink`, `brown`. Also `gray` and `neutral` (grey), `success`
(green), `info` (blue), `warning` (yellow), `danger` and `error` (red). An unknown
colour shows grey and logs a warning.

Each colour has a light and a dark version, and its text is at least 6:1 contrast
against its background in both. The text is plain (no Markdown inside) and on one
line. `\<pill>` writes the tag as text. A pill in a heading is shown in the sidebar
too, and is left out of the heading's link, so the link survives a status change.

## reveal

Content hidden behind a button until the reader clicks it, like Confluence's expand
macro: for answers, spoilers, long code or optional detail.

```markdown
<reveal label="Show the answer">
Any Markdown, code blocks and other tags included.
</reveal>
```

| Attribute | |
|-----------|-|
| `label` | the button text (default "Show more"; `title` works too) |
| `open` | start revealed |

It is a native `<details>` element, so the keyboard and screen readers work with it
and it needs no script.

## cards

```markdown
<cards columns="3">
<card title="Assist" highlight>
<pill green>Active</pill>

Review and refine what already exists.

- Analyse current documents
- Suggest improvements

[Explore Assist →](#assist)
</card>
<card title="Prevent">Catch problems before they happen.</card>
</cards>
```

| Attribute | |
|-----------|-|
| `<cards columns="n">` | cards per row, any number (default: the number of cards, at most 3) |
| `<card title="…">` | the card's title (`label` works too) |
| `<card highlight>` | outlines the card in the accent colour |

Rows hold fewer cards when the space is narrow: on a phone, one per row (two for
`columns="4"` or more). Pills at the very start of a card sit above its title. Bullet
lists in a card use arrows. A `<card>` outside `<cards>` fills the width.

## steps

```markdown
<steps>
<step title="Open the viewer">
Serve the folder with any static web server.
</step>
<step title="Choose a document">Use **Open file**.</step>
</steps>

<steps start="3">
<step title="Share">Send the link.</step>
</steps>
```

| Attribute | |
|-----------|-|
| `<steps start="n">` | the first number, to continue a sequence after other content |
| `<step title="…">` | the step's title (`label` works too) |

Each number sits in a tinted circle, with a line down to the next step. It is an
ordered list, so screen readers announce the numbers. Content inside `<steps>` that
is not a `<step>` sits between the steps, unnumbered.

## choices

```markdown
<choices sync="os">
<choice label="Windows">`python -m http.server`</choice>
<choice label="macOS" selected>`python3 -m http.server`</choice>
</choices>
```

| Attribute | |
|-----------|-|
| `<choices sync="name">` | every set with the same name switches together, and the reader's pick is remembered on their device. Without it, each set switches on its own. |
| `<choice label="…">` | the tab text (`title` works too; default "Option 1", …) |
| `<choice selected>` | shown first (default: the first choice) |

The tabs follow the standard accessible tabs pattern: arrow keys, Home and End move
between them. When synced sets elsewhere change height, the tab you clicked stays
where it was on screen.

Headings inside `<reveal>` and `<choices>` are left out of the sidebar, since they
are usually hidden.

## flowchart

Nodes, each like a card, joined by arrows. You list the nodes and the arrows; the
layout is worked out for you.

```markdown
<flowchart direction="vertical">
<node-1 title="Scope Definition" icon="target" color="blue" badge="3">
<pill blue>Phase 1</pill>

Establish project boundaries.

- Stakeholder interviews
- Business requirements

---

Duration: 1–2 weeks
</node-1>
<node-2 title="User Research" icon="users" color="purple">...</node-2>
<node-3 title="Documentation" icon="book-text" color="teal" outline>...</node-3>

<arrows>
1 -> 2
2 ..> 1 : review
</arrows>
</flowchart>
```

| `<flowchart>` attribute | |
|-----------|-|
| `direction` | `vertical` (default: the flow runs down) or `horizontal` (left to right) |
| `arrows` | `square` (default: right-angle bends) or `curved` (S-bends and wide corners) |
| `spacing` | `default` or `compact` (smaller nodes, closer together) |
| `title` | a name for the chart, read out by screen readers |

**Full screen.** Every chart has a full-screen button at its bottom right. With a
mouse it appears when the chart is hovered; on a touch screen it is always there,
translucent. Full screen is a pan-and-zoom view: the chart opens fitted to the screen,
with nodes at their full width, and has no edges, so you can move it anywhere.

| | Mouse / trackpad | Touch screen | Keys |
|-|-|-|-|
| move | drag | drag with one finger | arrow keys (Shift: further) |
| zoom | scroll wheel or pinch, around the pointer | pinch with two fingers | `+` and `-` |
| reset | Fit button (fit to screen), percentage (100%) | the same | `0` (fit) |

Zoom goes from 10% to 400%. Esc or the button closes it. Where a browser does not let
a page go full screen (an iPhone), the chart covers the window instead.

**Nodes** are `<node-1>` … `<node-n>`; the part after `node-` is the node's name, a
number or a word (`<node-start>`). A node holds any Markdown and other tags.

| Node attribute | |
|-----------|-|
| `title` | the node's title; inline Markdown allowed |
| `icon` | a [Lucide](https://lucide.dev/icons) icon name, shown in a coloured square (optional) |
| `color` | `grey` (default), `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `blue`, `indigo`, `purple`, `pink`, `brown`; also as a bare word: `<node-1 blue>` |
| `outline` | a light node with a coloured border, for side activities |
| `badge` | a small round badge (a count, a score), in the footer or else the header |
| `footer` | footer text; or end the node with a `---` line and write the footer below it. Leave a blank line before `---`, or Markdown reads the line above it as a heading. |
| `level`, `lane` | pin the node: `level` is its step along the flow, `lane` its place across it (both from 1) |

Pills at the start of a node sit above its title. Bullet lists get ticks in the node's
colour (dots in outlined nodes).

**Arrows** go in an `<arrows>` block, one or more per line:

| | |
|-|-|
| `1 -> 2` | a solid arrow (`-->` works too) |
| `1 ..> 2` | a dashed arrow (`-.->` works too) |
| `1 -> 2 -> 3` | a chain |
| `1 -> 2, 3` | to several nodes; `2, 3 -> 4` from several |
| `1 -> 2 : yes` | with a label (on the last arrow of a chain) |
| `# note` | a comment |

A node can have no arrows, only arrows in, or only arrows out. An arrow to a node that
does not exist is skipped with a warning in the console.

**Layout.** Each node's step along the flow follows its arrows, and nodes without arrows
come last. Nodes in the same step sit side by side, centred under the nodes they come
from. Loops are allowed: an arrow back up the flow leaves its node by the side and runs
round the nodes in its way. Arrows take the colour of the node they leave and never
cross a node; they redraw when the window or a node changes size. A chart wider than
the page scrolls sideways inside its box.


A showcase block for the very start of a page, usually an intro page or a website's
home: a large title, a tagline, buttons and a picture on a decorated background, to set
the page apart from the rest of the documentation. At the start of a page it is shown
across the whole window, above the page and its headings column, and its headings are
left out of that column. Anywhere else it is shown in place, as a banner.

```markdown
<splash flavor="aurora" height="full">
![Logo](logo.svg)

<pill blue>v2.0 is out</pill>

# Notebook

> Write it down once, find it forever.

Plain Markdown files, a fast viewer and no build step.

- Works offline
- Themes and dark mode

[Get started](guide/install.md) [GitHub](https://github.com/)
</splash>
```

The body is ordinary Markdown, and each part is recognised by what it is:

| You write | It becomes |
|-----------|------------|
| an image alone in a paragraph | the logo above the title (`split`, `photo`: the picture beside the text; `solid`: the large picture in the middle) |
| `![background](picture.jpg)` or `![background](#1e1b4b)` | the background, a picture or a colour (`bg` and `color` work as the alt text too); on a dark colour the text turns light |
| pills alone in a paragraph, before the title | a badge above the title |
| the first heading, any level | the title, large; `*emphasis*` in it takes the accent colour |
| a blockquote | the tagline |
| a bulleted list | features: a row of ticked chips |
| a paragraph of nothing but links (spaces, `·` or `\|` between them) | buttons: the first filled, the rest outlined |
| `<cards>` | feature cards in a row under the rest |
| anything else (text, code, other tags) | shown as written |

| Attribute | |
|-----------|-|
| `flavor` | `aurora` (default: soft glows in the accent colour that drift slowly, over a faint grid), `split` (the text beside a picture, a logo or drawing, in a soft glow), `photo` (a tall picture fills one half edge to edge, the text the other), `cover` (a calm picture across the splash, shaded behind the text only; light or dark text to suit the picture), `poster` (a busy picture and a huge title in `difference` blending: each letter shows the opposite colours of what is under it), `solid` (a solid colour, the accent by default; the picture large in the middle, the text under it), `glass` (the text on a pane of frosted glass, over glossy orbs of the accent colours that drift behind it, or over a picture from `image=` / `![background](url)`, softened by the blur), `spotlight` (always dark: a beam of light and a grid), `minimal` (the page's colours, a dot grid, an accent rule over the title), `image` (a picture behind a dark veil). Scenes: `circuitry`, `pipes`, `waves`, `contours`, `mosaic`. For software documentation: `workbench`, `launchpad`, `blueprint`. Made for the newer themes, but working in all of them: `fluted` and `prism` (SuperGlass), `soft` and `controls` (Neumorphic), `brutal` and `bento` (Neobrutalist), `vapor`, `window` and `arcade` (Retro), `magazine`, `swiss` and `broadsheet` (Editorial), `backline` (Backline), `sundry` (Sundry); see below. `style` and `variant` work too. |
| `height` | `half` (default: at least half the window), `full` (the whole window under the header, with an arrow down to the page), `auto` (as tall as its content) |
| `align` | `center` or `left` (the default for `split`, `photo`, `cover`, `prism`, `controls`, `brutal`, `bento`, `magazine`, `swiss`, `backline`, `sundry`, `contours`, `mosaic`, `workbench` and `blueprint`) |
| `side` | `right` (default) or `left`: where the picture goes in `split`, `photo` and `brutal`, the editor in `workbench` and the tiles in `mosaic` |
| `text` | `cover` only: `auto` (default: the picture's brightness behind the text is measured, and the text is light on a dark shade or dark on a pale one), `light` or `dark`. A picture from another site that does not allow reading it keeps light text. |
| `color` | an accent for this splash only: a pill colour name or a `#hex` colour. Without it, the theme's accent. |
| `image` | the picture: the background of `image`, `cover` and `poster`; the side picture of `split` and `photo`. `image="..."` with no flavor means `image`. |

Pictures behind the splash are `<img>` elements (not CSS backgrounds), so they also
load under a Content-Security-Policy that forbids inline styles.

Flavor, height and align values also work as bare words: `<splash spotlight full>`
(`side` and `text` need their name). The title is used for the
browser tab when the page has no other top-level heading first. The parts rise into
place when the page opens (not with reduced motion), and the splash follows dark mode
and the theme's accent. On phones the buttons fill the width and the `split` and `photo`
pictures go above the text. The sample site's "Splash gallery" has a page for each of
`split`, `photo`, `cover`, `poster` and `solid` (under "Any theme"), and three `glass`
splashes (under "Glass"): over orbs, over a picture and left-aligned.

### Scenes, and flavors for software documentation

These work in any theme, take its accent, and need no picture. Their drawings are inline
SVG made by `splash.js` (`ART`) and coloured by `splash-scenes.css` and
`splash-software.css`. The sample site's "Splash gallery" has a page for each, under
"Scenes" and "Software docs".

| Flavor | Looks like |
|---|---|
| `circuitry` | the text on a chip in the middle of a circuit board: traces fan out from its pins, pulses of light run along them. Always dark. |
| `pipes` | glossy pipes that build themselves around the text, after the old screensaver: ball joints, a valve that turns, a gauge |
| `waves` | four layers of water in the accent's colours rolling along the bottom, under a pale sun. Give it height. |
| `contours` | a topographic map: height lines around a summit, a dashed trail up to it; text on the left |
| `mosaic` | the text beside a wall of geometric tiles, some of which turn; `side="left"` moves the wall; a band along the top on phones |
| `workbench` | for a library or framework: the text beside a code editor holding the first code block of several lines; the features a plain ticked list. `side="left"` moves the editor. |
| `launchpad` | for a documentation home: a centred title on a faint grid; `<cards>` joined into one ruled index |
| `blueprint` | for architecture and design: a technical drawing with one layer for each feature (2 to 5, or 3 without a list), numbered to match the list. Always light text on blueprint blue. |

In `workbench`, `launchpad` and `blueprint`, a code block of **one line** is a command: it is
shown with a `$` and a copy button (`.splash-command`).

### Flavors for the newer themes

Each of these is styled in its own stylesheet (`splash-<theme>.css`, loaded by
`splash.js`) and fits its theme best, but works in any theme. Their decorations are
drawn in CSS on six empty `<span>`s in `.splash-decor` (other flavors use the first
three). Consecutive paragraphs of a splash merge into one `.splash-text` block, which
`broadsheet` sets in columns. The sample site's "Splash gallery" has a page for each.

| Flavor | Theme | Looks like |
|---|---|---|
| `fluted` | SuperGlass | light text straight on reeded glass over deep accent colours that drift, with a sheen sweeping across; with a picture, the reeds go over the picture. Always dark. |
| `prism` | SuperGlass | text on the left; a stack of tilted, almost clear glass cards and glossy orbs on the right. A picture goes on the front card. |
| `soft` | Neumorphic | moulded from the page colour: a raised disc holding the picture (or a glowing bead), an embossed title, soft shapes at the edges |
| `controls` | Neumorphic | text on the left, a soft control panel on the right: a dial that turns, a switch, round buttons, a slider (all CSS; above the text on phones) |
| `brutal` | Neobrutalist | the palette's first colour (or `color=`), a huge uppercase title with the `*emphasis*` as a sticker, a speech-box tagline, stickers and a band of stars; a picture goes on a tilted card |
| `bento` | Neobrutalist | every part in its own outlined tile of the palette; without a picture, a turning sunburst tile |
| `vapor` | Retro | a synthwave sunset: striped sun, mountains, a rolling neon grid, stars; chrome title, neon script tagline. Always dark. |
| `window` | Retro | the text in a bevelled window on a dotted desktop with icons, a progress dialog, a pointer and a taskbar; features are checkboxes |
| `arcade` | Retro | a pixel title screen: stars, a skyline, a coin, scores, scanlines; features become a menu with a blinking cursor. Always dark. |
| `magazine` | Editorial | a cover: the title as masthead, the tagline as cover story, numbered cover lines, a tall picture with a roundel (or a big outlined numeral) |
| `swiss` | Editorial | an International Style poster: a huge tight grotesk title, a disc, black bars, the column grid, an arrow; the picture in black and white |
| `broadsheet` | Editorial | a newspaper front page: blackletter masthead, pills as the dateline, the tagline as headline, a halftone picture, paragraphs in ruled columns with a drop cap, features in a row at the bottom |
| `backline` | Backline | a guitar amplifier: the text on grille cloth inside white piping, a speaker showing through beside it (a picture sits at its middle), and a control panel with a knob for each feature, which turn to their settings when the page opens; without features, a speaker cabinet |
| `sundry` | Sundry | an open notebook: the text on a dotted sheet, a picture taped in beside it, and the features as coloured index tabs that slide out from its edge when the page opens; a handwritten tagline, `*emphasis*` marked with a highlighter |

## mermaid

Not a tag but a code block: write a [Mermaid](https://mermaid.js.org) diagram in a
fence marked `mermaid` and the page draws it.

````markdown
```mermaid
sequenceDiagram
  Browser->>Viewer: open a page
  Viewer-->>Browser: the page, diagrams drawn
```
````

Every Mermaid diagram type works (flowchart, sequence, class, state, ER, gantt, pie,
mindmap, timeline, ...). The library (Mermaid 11) is big, so it is loaded from the
jsDelivr CDN only when a page has a diagram, once per visit; it needs a connection,
also in the one-file build. Diagrams take the theme's colours, accent and font, and are
drawn again when any of those or light/dark mode changes. Hovering over a diagram shows
a **Source** button that swaps it for its code (with the copy button). A diagram with a
mistake, or one that cannot be drawn offline, shows its code with the reason above it.
Diagrams are drawn with Mermaid's `strict` security level, so a document cannot run
script through one. `MDView.mermaid.redraw()` draws every diagram on the page again.

### Beautiful diagrams

`beautiful-mermaid: true` in a page's front matter, or at the top of a website's
`index.yaml` for every page, draws that page's diagrams in a polished style modelled on
`<flowchart>`. A page can turn it off again with `beautiful-mermaid: false`.

- **Boxes** are tinted cards with rounded corners and soft shadows, coloured by kind.
  `mermaid.js` reads each flowchart node's shape from the source: `A[..]` and `A(..)`
  are steps (accent), `A{..}` decisions (amber), `A([..])` and `A((..))` start and end
  points (green), `A[(..)]` data stores (violet), and `A[/../]`, `A[[..]]` and `A>..]`
  inputs and outputs (teal). It marks the node `mmd-step`, `mmd-decision`,
  `mmd-terminal`, `mmd-data` or `mmd-io`.
- **Arrows** are thinner, muted and smoothly curved, and their labels are pills.
- **Subgraphs** get dashed, lightly tinted frames with small uppercase titles.
- **Sequence diagrams** get card actors, numbered accent discs and soft notes.
- **Charts:** pies become donuts, and gantt bars, mindmap branches and timeline sections
  take the theme's palette.
- **Own colours win:** a node with a `style` line or a `classDef` keeps its colours.

The look belongs to the theme. `mermaid.css` holds the defaults, and each theme sets
its own `--mmd-*` variables in `html[data-color-scheme] { ... }`. The full list is at
the top of the beautiful section of `mermaid.css`. The main ones are:

- colours: the box colours (`--mmd-step`, `--mmd-decision`, ...) and a palette
  (`--mmd-c1` to `--mmd-c8`);
- boxes: `--mmd-tint`, `--mmd-radius`, `--mmd-shadow`;
- arrows: `--mmd-edge`;
- the canvas: `--mmd-canvas` and `--mmd-dots`;
- two settings `mermaid.js` reads: `--mermaid-look` (`classic` or `handDrawn`) and
  `--mermaid-curve` (`basis`, `linear`, `step`, ...).

| Theme | Beautiful diagrams |
|---|---|
| Default | crisp tinted cards with soft shadows on a dotted canvas, like `<flowchart>` |
| Material | borderless tonal shapes rounded almost to pills, on a tonal panel; labels are tonal chips |
| Glass | frosted boxes with bright edges and a soft glow on a pane of glass; the palette follows the accent's gradient |
| SuperGlass | almost clear glass boxes with lit edges, tinted by the accent's three colours |
| Neumorphic | soft raised shapes without borders, moulded from the page colour; curved arrows |
| Neobrutalist | blocks of the palette's colours with ink outlines and hard shadows; straight arrows |
| Retro | bevelled boxes in the accent colours with square corners; stepped arrows |
| Editorial | thin ink outlines and rules, barely tinted, square corners, no shadows; straight arrows |
| Report | white boxes with a soft raised shadow, tinted by kind, 3px corners, grey arrows, labels in white chips; no grid |
| Paper | sketched by hand in ink (Mermaid's hand-drawn look) with earthy washes, square corners and no shadows |
| Research | thin black outlines, barely tinted, no shadows; straight arrows, like a TikZ figure |
| Backline | a wiring diagram: panels with a firm outline and a light tint, no shadows; arrows with square turns |
| Sundry | soft rounded shapes in the topics' colours, no shadows |

Each has its own dark-mode values. A beautiful diagram's SVG has an id starting with
`mmdb-`, and its figure has the `is-beautiful` class (and `is-hand-drawn` with
`handDrawn`).

## Content tags for reports, docs and landing pages

`callout`, `tooltip`, `chart`, `stats`, `progress`, `timeline`, `hero`, `faq`, `embed`
and `search` are written up for authors in `AI-GUIDE.md` §6, with every attribute. What
follows is for theme and tag authors.

**Shared box variables.** Their boxes use `--box-bg`, `--box-border`, `--box-radius`,
`--box-shadow`, `--box-blur` and `--box-fill`, set in `default.css` and in every theme.
A new theme that sets those six gets reasonable boxes everywhere. Each stylesheet then
ends with a per-theme section (`html[data-theme="…"] …`) for what the variables can't
say, such as Neobrutalist ink outlines, Retro title bars or Editorial rules.

**Strict Content-Security-Policy.** None of these tags write `style="…"` into the
markup:
- **Sizes** go in SVG attributes (`width="72%"`, `stroke-dasharray`, `pathLength`) or
  classes (`embed-16x9`, `stats-cols-4`).
- **Per-element values** are set with the CSS object model after insertion: a stat's
  icon, a chart's custom colours, a tooltip bubble's position.

| Tag | Markup (main classes) | Behaviour and API |
|---|---|---|
| callout | `aside.callout.callout-<type>` > `.callout-head` (`.callout-icon`, `.callout-title`) + `.callout-body`; folded: `details.callout-fold` with `summary.callout-head` | `--co` is the type's colour; a theme can override it per type |
| tooltip | `span.tooltip[tabindex]` > `.tooltip-text` (hidden, for screen readers); one `.tooltip-bubble` | serves `.tooltip` and any `[data-tip]` element. `--tip-bg`, `--tip-fg`, `--tip-border`, `--tip-radius`, `--tip-shadow`, `--tip-font` style the bubble. `MDView.tooltip.show(el, html)` / `.hide()`. Also passes `<kbd>`, `<sub>`, `<sup>`, `<mark>`, `<ins>`, `<del>`, `<s>`, `<u>`, `<small>`, `<abbr title>` through |
| chart | `figure.chart.chart-<type>` > `.chart-title`, `.chart-body` (`.chart-plot` svg, `.chart-legend`), `table.chart-table` (hidden), `figcaption` | drawn in the browser at the figure's width; redrawn on resize, theme and scheme change. Palette `--chart-1` … `--chart-8`, plus `--chart-grid`, `--chart-text`, `--chart-radius`. `MDView.chart.parseData(text)`, `.parseNum(s)`, `.draw(figure)` |
| stats | `.stats-wrap` (a size container) > `.stats.stats-<style>.stats-cols-N` > `.stat` (`.stat-label`, `.stat-icon`, `.stat-value`, `.stat-foot` > `.stat-change.is-good/.is-bad/.is-flat` + `.stat-note`, `svg.stat-spark`) | a theme sets the value's size with `--stat-size`; it shrinks to fit its column. Values count up once when they scroll into view (not with reduced motion, and never when printing) |
| progress | `.progress.progress-bar` > `.progress-head`, `.progress-track` > `svg` > `rect.progress-fill`; `.progress-ring` > `.progress-ring-box` (svg `.progress-ring-track`, `.progress-ring-fill`, `.progress-ring-value`) | `--pc` (fill), `--track`, `--pb-h` (bar height), `--ring` (ring size) |
| timeline | `.timeline.tl-<layout>` > `.tl-event.tl-<status>(.tl-reached, .tl-has-icon)` > `.tl-marker` > `.tl-dot` + `.tl-body` (`.tl-date`, `.tl-title`, `.tl-status`, `.tl-content`) | `--tc` (marker colour); `.tl-scroll` wraps horizontal timelines |
| hero | `section.hero.hero-<tone>.hero-<layout>` > `.hero-inner` (`.hero-text` > `.hero-eyebrow`, `p.hero-title[role=heading]`, `.hero-body`, `.hero-actions` > `a.button.hero-button`; `.hero-media`), `.hero-below`; `.features` > `.feature` (`.feature-icon`, `.feature-title`, `.feature-body`) | the title is not an `<h2>`, so theme heading rules and the headings column leave it alone |
| faq | `.faq` > `.faq-intro`, `.faq-tools` (`.faq-filter input`, `.faq-toggle`), `.faq-list` > `details.faq-item#faq-<slug>` > `summary.faq-q` (`.faq-num`, `.faq-q-text`, `.faq-chevron`) + `.faq-a`; `.faq-empty` | `single` uses the `name` attribute of `<details>`; a `#faq-…` hash opens its question |
| embed | `figure.embed.embed-<kind>` > `.embed-frame.embed-<ratio>` (`button.embed-load` until clicked, then `iframe.embed-media`) + `.embed-bar` + `figcaption` | `MDView.embed.identify(url, attrs)` returns the provider, embed address and link |
| search | `button.search-button` (header), `.search-box-wrap > button.search-box[data-search-open]`, `dialog.search-dialog > .search-panel` (`.search-field`, `.search-status`, `ul.search-results > li.search-result[aria-selected] > a`, `.search-foot`) | `--search-bg`, `--search-blur`, `--search-radius`. Builds the index on first open: fetches every page in `index.yaml` (6 at a time), renders it, and splits it at headings. `MDView.search.open()` / `.close()` / `.find(index, query)` |

## Tags for portfolios

`monument`, `waypoint`, `kit` and `signpost` are written up for authors in `AI-GUIDE.md` §6.

| Tag | Markup (main classes) | For themes |
|---|---|---|
| monument | `.monument` > `h1.monument-words` > `.monument-line` > `.monument-letter`, then `.monument-text` (shown above the words) | `--monument-ink`, `--monument-size`. `js/scenery-snow.js` measures the letters to lay snow on them |
| waypoint | `article.waypoint` > `.waypoint-name`, `.waypoint-line` (`.waypoint-blaze`, `.waypoint-dates`), `.waypoint-body` | the blaze is white, `--accent`, white |
| kit | `ul.kit` > `li` > `.kit-name`, `.kit-years` | `--heavy` (0 to 1) on each `li` sets the weight |
| signpost | `nav.signpost` > `a.sign(.sign-left)` > `.sign-title`, `.sign-time`, `.sign-text` | its colours are its own, in dark mode too |

Large type uses `var(--font-heading, ...)`, which the front matter's `heading-font` sets.

## Adding a tag

1. Write `tags/<name>.js`. A block tag is one call; its body arrives already parsed:

   ```js
   MDView.markdown.blockTag({
     name: 'note',                        // <note kind="tip">...Markdown...</note>
     render(token, helpers) {             // token: { type, attrs, children }
       return `<aside class="note">${helpers.renderBlocks(token.children)}</aside>`;
     }
   });
   ```

   An inline tag (like `<pill>`) uses the lower-level API:

   ```js
   MDView.markdown.use({
     inline: [{
       name: 'kbd',
       start: '<',                       // characters that can start the syntax
       tokenize(src, pos, helpers) {     // return { html, end } or null
         /* read src from pos; escape any text with helpers.escapeHtml */
       }
     }]
   });
   ```

   Tags are tried before the built-in syntax. The full contract is at the top of
   `js/markdown.js`. `pill.js` is an inline example, `reveal.js` the simplest block
   one, and `choices.js` one with page behaviour.
2. If it needs styles, put them in `tags/<name>.css` and load them from the script with
   `MDView.addStylesheet('<name>.css', document.currentScript.src)`. Tag stylesheets go
   in before the theme's, so a theme can restyle a tag's own classes with plain
   selectors. To style ordinary elements inside a tag (paragraphs, lists), prefix the
   rule with `.markdown-body` so it outranks the theme's general rules. Use the theme's
   variables (`--accent`, `--border`, `--surface`, ...) so the tag follows the theme
   and dark mode; `html[data-color-scheme="dark"]` is there for anything else.
3. Add `<script src="tags/<name>.js" defer></script>` to `index.html`, after
   `js/markdown.js` and before `js/app.js`.

Output is HTML, so escape every piece of document text that goes into it
(`helpers.renderInline` and `helpers.renderBlocks` already do). Two markers tie a tag
to the sidebar: `data-toc-keep` on an element copies it into the sidebar (and keeps it
out of the heading's link) when it is in a heading; `data-toc-skip` on a container
leaves the headings inside it out of the sidebar.
