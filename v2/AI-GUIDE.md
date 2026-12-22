# Markdown Viewer: guide for AI agents

How to deploy this viewer, write pages for it, and predict what they look like without
seeing them. The shipped file (`dist/index.html`) is minified, so don't read its code:
this guide is the reference.

## 1. What it is

- **One HTML file** (`dist/index.html`, ~200 KB, ~58 KB gzipped). It renders Markdown
  files in the browser. There's no build step for content, no server code, no npm.
- **Two modes:**
  - **Single document:** shows one `.md` file.
  - **Website:** an `index.yaml` lists many `.md` pages. They're shown with a page panel
    and in-place navigation.
- **Built in:**
  - GitHub-style Markdown.
  - Syntax highlighting with a Copy button.
  - Custom block tags: pill, reveal, cards, steps, choices, flowchart, splash.
  - Mermaid diagrams.
  - Themes and accent colours, light/dark mode.
  - A headings column, the "scroll spy".
  - A reading-progress bar.
  - Section links that survive a refresh.
- **External needs:** only two, both optional and loaded on demand from the jsDelivr
  CDN. Lucide icons (front matter `icon:`, flowchart `icon=`) and Mermaid (` ```mermaid `
  blocks). For networks without the CDN, see §9.

## 2. Deploying

1. Put `index.html` in a folder with your Markdown files. Keep the subfolders and images
   as they are.
2. **Serve the folder over HTTP.** Any static server works (nginx, Apache, IIS, GitHub
   Pages, S3, `python -m http.server 8000`).
   - Opened from disk (`file://`), browsers block reading the `.md` files.
   - The one exception is a page built with the content inside it (§10).
3. Open `http://host/path/`. With no settings, it shows the website described by
   `index.yaml` in the same folder (§5). If there is no `index.yaml`, it shows `README.md`.

**Choosing what it opens.** Pick one way:

- **URL parameters** (best for links).
- **`<html>` attributes in `index.html`** (the deployment's default). This is the first
  tag after the comment on line 2. It's safe to edit with any text tool:
  ```html
  <html lang="en" data-theme="default" data-toc="right" class="toc-right" data-site="index.yaml" data-file="README.md">
  ```
- **Rebuilding from source:** `python build.py --site docs/index.yaml` (§10).

### URL parameters

| Parameter | Effect |
|---|---|
| `?file=docs/guide.md` | show one document (relative to `index.html`, or a full URL) |
| `?site=docs/index.yaml` | show a website (relative, or a full URL; the server must allow CORS) |
| `?page=guide/install.md` | which page of the website, relative to the index file |
| `?theme=default` (or `material`, `glass`, `superglass`, `neumorphic`, `neobrutalist`, `retro`, `editorial`, `paper`) | theme; `<name>-dark`, e.g. `retro-dark`, opens it in dark mode |
| `?accent=violet` | accent colour (one the theme has, see §3) |
| `#section-id` | open scrolled to that heading (ids: §4) |

`?file=` wins over `?site=`. The URL's theme and accent win over everything else.

### `<html>` attributes (defaults)

| Attribute | Meaning |
|---|---|
| `data-site="index.yaml"` | website opened by default (wins over `data-file`). If this file doesn't exist (404), `data-file` opens instead. Remove the attribute for a single-document deployment. |
| `data-file="README.md"` | document opened when the URL names none and there's no site |
| `data-theme="default"`, `data-accent="sky"` | default theme and accent |
| `data-toc="right"` + `class="toc-right"` | side of the headings column. For left, use `data-toc="left"` and remove the `toc-right` class. |
| `data-icons-url`, `data-mermaid-url` | local copies of the libraries (§9) |

## 3. What the page looks like

- **Header (56px, sticky).** It holds, left to right:
  - An icon square (the letter "M", or the front matter's `icon`).
  - The title: the document's first `# heading`, or the website's `site_name`.
  - The file name, in a small code chip.
  - A version tag, a palette button (theme/accent menu), and a moon/sun dark-mode
    toggle. Switching mode plays a circle-reveal animation.
  - **Open file** in single-document mode, or **Home** on a website.
  - A thin accent progress bar along its bottom edge. While a page is being fetched, a
    short bar runs along that edge instead and the page being left fades (only when the
    fetch takes longer than ~150ms). The first load shows shimmering placeholder lines.
- **Body: three columns.**
  - Website page panel: 264px, far left, website mode only.
  - Content column: up to ~760px.
  - **"On this page"**: every heading of the page (h1–h6, indented by level). The
    current section is highlighted as you scroll, and the URL `#hash` follows it.
- **Below 1100px wide,** both side columns move into a drawer behind a menu button.
  Phones are fully supported.
- **Default theme.** Clean sans-serif (Inter or the system UI font), white content on a
  light grey page, sky-blue accent. Dark mode uses deep blue-grey.
  - Accents: `sky` (default), `blue`, `indigo`, `violet`, `pink`, `red`, `orange`,
    `amber`, `green`, `teal`, `slate`.
- **`material` theme.** Soft and rounded, after Material You. Tonal pale fills instead
  of borders, and pill-shaped buttons and links. The page panel marks the current page
  with a tinted pill; "On this page" uses an outlined pill. Pictures, tables, quotes and
  cards have 20-24px corners. Code blocks are dark navy in both modes, and headings are
  lighter (weight 500). Font: Google Sans/Lexend/Outfit if installed, else the system
  font; nothing is downloaded.
  - Accents: `indigo` (default), `violet`, `blue`, `teal`, `green`, `rose`, `orange`.
- **`glass` theme.** Glassmorphism. The page sits on a soft, fixed mesh of colour, made
  of large glows in the accent's hues. The header, the page panel, "On this page" and
  the page itself are frosted, translucent panes floating over it, with a bright top
  edge and soft shadow.
  - Main buttons, the current tab and the logo use an accent gradient.
  - Links, tabs and buttons are pills. Code blocks are dark smoked glass in both modes.
  - Dark mode: the glows burn through a deep night blue, and the panes are smoked glass.
  - Splash flavors `aurora`, `split`, `minimal` and `glass` let the mesh show through.
  - Accents: `violet` (default; violet, pink and blue glows), `ocean`, `sunset`,
    `mint`, `rose`, `graphite`.
- **`superglass` theme.** Glass taken further. The panes are almost clear and very
  thin, with a lit top-left edge and a sheen in the corner. Much more colour shows
  through: five glows in three colours per accent, plus blobs that drift slowly.
  - The logo, main buttons, current tab, progress bar and section rules use a
    three-colour gradient. Code blocks are dark smoked glass.
  - Dark mode: smoked, nearly clear glass over deep colour.
  - Accents: `aurora` (default; violet, pink, cyan), `lagoon`, `candy`, `citrus`,
    `neon`, `ice`.
  - Its splash flavors: `fluted`, `prism`.
- **`neumorphic` theme.** Soft UI. Everything is moulded from one colour and lit from
  the top left: raised (header, panels, the page, buttons, cards, pictures) or pressed
  ("On this page", the current page, code, tables). No borders, embossed headings.
  Parts are told apart by light and shadow, so it is deliberately softer than the other
  themes.
  - Each accent tints the whole material: `cloud` (default; cool grey and blue),
    `lavender`, `peach`, `sage`, `sand`, `graphite`.
  - Its splash flavors: `soft`, `controls`.
- **`neobrutalist` theme.** Flat and loud: thick ink outlines, hard offset shadows,
  slightly rounded corners, a heavy grotesk for headings and a monospace for labels.
  Buttons lift on hover and press flat.
  - Each accent is a palette of five strong colours set side by side. The header, the
    current page, the section squares, quotes, tables and cards each take one.
  - Dark mode: black page, cream outlines and shadows, the colours stay bright.
  - Accents: `pop` (default), `primary`, `candy`, `acid`, `tropic`, `earth`.
  - Its splash flavors: `brutal`, `bento`.
- **`retro` theme.** Vaporwave and Y2K. A pastel sky with a striped sun sinking behind
  a perspective grid floor (dark mode: a starry night with scanlines and a glowing grid).
  The page, the page panel and "On this page" are bevelled windows with title bars; the
  header is a taskbar.
  - WordArt headings, pixel-font labels (where a pixel font is installed), a terminal
    for code, a spreadsheet for tables, a dialog box for quotes.
  - Accents (three colours each): `vapor` (default), `outrun`, `y2k`, `arcade`,
    `bubblegum`, `miami`.
  - Its splash flavors: `vapor`, `window`, `arcade`.
- **`editorial` theme.** Swiss and magazine typography. A book serif for text, a
  high-contrast display serif for headings, small sans capitals for labels. Rules
  instead of boxes, no rounded corners, no shadows.
  - The title sits under a heavy rule, then an italic standfirst and a drop cap.
    Sections are numbered (01, 02 ...), and so is "On this page". Pull quotes, booktabs
    tables.
  - Dark mode: the "night edition", cream ink on near-black.
  - Accents (the spot colour): `red` (default), `cobalt`, `forest`, `ochre`,
    `magenta`, `ink` (black and white only).
  - Its splash flavors: `magazine`, `swiss`, `broadsheet`.
- **`paper` theme.** Serif font, warm cream paper.  - Accents: `terracotta` (default), `forest`, `ink`, `plum`.
- **Remembered choices.** The reader's own theme, accent and dark-mode picks are
  remembered in their browser. A page never forces dark mode.

## 4. Writing Markdown for it

Supported: ATX and setext headings, paragraphs, emphasis (`*em*`, `**strong**`,
`~~strike~~`), inline code, fenced (```` ``` ````/`~~~`) and indented code, blockquotes,
ordered/unordered/task lists (nested), GFM tables with alignment, horizontal rules,
links (inline, reference, `<autolinks>`, bare `https://` URLs), images, hard breaks,
backslash escapes, HTML entities.

Rules that differ from GitHub. Get these right:

- **Raw HTML is not rendered.** `<div>`, `<br>`, `<img>`, `<details>` and the like show
  as literal text. Only the custom tags in §6 are recognised. Use Markdown or a tag.
- **Heading ids** come from the heading text: lowercased, punctuation dropped, spaces
  become `-` (`## Install & Run` gets the id `install-run`). Repeated headings get
  `-1`, `-2`, and so on. A pill inside a heading is left out of the id.
- **Links between `.md` files** (`[Next](setup.md)`, `[Part](setup.md#usage)`) open
  inside the viewer, as website pages when they belong to the site. Relative image and
  link paths resolve against the Markdown file's own folder.
- `javascript:` and similar URLs are neutralised.
- **Code blocks** get a header showing the language and a Copy button. Highlighted
  languages: js, ts, json, html, xml, css, python, sh/bash, powershell, sql, yaml,
  markdown, diff, c, cpp, csharp, java, go, rust. Anything else is plain text.
  Always name the language.
- **The tab title** is the first `# heading`, plus `· site name` on a website.

### Front matter

This is an optional block at the very top. Only top-level `key: value` lines are read.

```markdown
---
icon: rocket
theme: paper
accent: forest
toc: left
---
```

| Key | Values | Effect |
|---|---|---|
| `icon` | a [Lucide](https://lucide.dev/icons) name: `book-open`, `rocket`, `chef-hat` (`Book Open`/`bookOpen` also work) | replaces the "M" in the header. An unknown name or no network keeps the "M". |
| `theme` | `default`, `material`, `glass`, `superglass`, `neumorphic`, `neobrutalist`, `retro`, `editorial`, `paper` | the theme for this document |
| `accent` | an accent of that theme | the accent for this document |
| `toc` | `right` (default), `left` | side of the "On this page" column |
| `beautiful-mermaid` | `true`, `false` (default) | draws the page's Mermaid diagrams in the theme's polished style (§6, Mermaid) |

## 5. Websites (`index.yaml`)

```yaml
site_name: Team Handbook        # header title; tab shows "Page · Team Handbook"
icon: book-open                 # any other top-level key = front matter for EVERY page
theme: default
accent: indigo

nav:
  Welcome: welcome.md           # FIRST page = home page (opened with no ?page=, and by Home)
  Getting started:              # a section (folds open/closed in the panel)
    Install: start/install.md
    Configure: start/config.md
    Advanced:                   # sections nest
      Tuning: start/tuning.md
  "FAQ & help": faq.md          # quote titles with : # & or other special characters
  Status page: https://status.example.com/   # external link, opens normally
```

- Paths are relative to `index.yaml`. The MkDocs list form (`- Title: page.md`) works too.
- **Supported YAML:** indented `key: value` lines, `- ` items, quotes and `#` comments.
  Flow style (`[a, b]`) and multi-line values are not supported.
- **Front matter order** (strongest first): URL, then the page's front matter, then the
  index's top-level keys.
- **The left panel** lists `nav` in order. The current page is highlighted and its
  section opens. Clicking loads pages without a reload, and Back/Forward work.
- A section with one same-named page (`Habits:` holding only `Habits: habits.md`) is
  shown as that page.
- A missing page shows an error in place. The site and its panel keep working.

## 6. Custom tags (exact syntax)

**General rules for block tags.** Breaking these is the most common mistake:

- The opening and closing tags each go **on their own line**. The content between them
  is normal Markdown, other tags included, so tags nest.
- A short tag may fit on one line: `<card title="A">text</card>`.
- Content may be indented for readability. Never indent the **opening** tag by 4+
  spaces, or it becomes a code block.
- Attribute values are quoted: `title="My title"`. A bare word is a switch (`open`,
  `highlight`) or a shorthand value (`<pill green>`, `<splash split full>`).
- An unclosed tag is shown as plain text. Inside code spans and code blocks, tags stay
  text.
- Headings inside `<reveal>` and `<choices>` are left out of the headings column.
- **Colour names**, shared by pill, flowchart nodes and splash `color`: `grey` (default),
  `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `blue`, `indigo`, `purple`,
  `pink`, `brown`. Aliases: `gray`/`neutral`, `success` (green), `info` (blue),
  `warning` (yellow), `danger`/`error` (red).

### pill: inline status label
`<pill green>Done</pill>` or `<pill color="red">Blocked</pill>`. With no colour it's grey.
- **Looks like:** a small bold UPPERCASE label on a tinted, rounded background, like
  Confluence's status macro.
- **Content:** plain text, one line, inline anywhere: paragraphs, tables, headings,
  lists.
- **In a heading:** it also shows in the headings column.

### reveal: hidden until clicked
```markdown
<reveal label="Show the answer">
Any Markdown here.
</reveal>
```
- **Looks like:** a button-like bar with a chevron. Clicking it shows the content.
- **Attributes:** `label` (default "Show more"); `open` starts it expanded.
- It's a native `<details>`, so it works without JavaScript.

### cards: boxes in a grid
```markdown
<cards columns="3">
<card title="Fast" highlight>
<pill green>New</pill>

Loads in under a second.

- Bullet lists show arrows
</card>
<card title="Simple">One file.</card>
<card title="Themed">Light and dark.</card>
</cards>
```
- **`columns`:** any number. The default is the number of cards, at most 3.
- **Narrow screens:** fewer per row; on phones, 1 (or 2 when `columns` is 4 or more).
- **`highlight`:** an accent-coloured border.
- **Pills first:** pills at the very start of a card sit above its title.
- **Looks like:** rounded bordered boxes, title in bold.

### steps: numbered sequence
```markdown
<steps>
<step title="Install">Run `pip install x`.</step>
<step title="Configure">Edit `config.yaml`.</step>
</steps>
```
- **Looks like:** large bold numbers in tinted circles, joined by a vertical line.
- **Continuing a sequence:** `<steps start="3">` picks up after other content.
- **Other content:** anything inside `<steps>` that isn't a `<step>` sits between the
  steps, unnumbered.

### choices: tabs
```markdown
<choices sync="os">
<choice label="Windows">`py -m http.server`</choice>
<choice label="macOS" selected>`python3 -m http.server`</choice>
</choices>
```
- **Looks like:** a tab strip over one panel.
- **`sync="name"`:** every set with the same name switches together, and the reader's
  pick is remembered.
- **`selected`:** the tab shown first (default: the first).
- **Accessibility:** follows the standard tabs pattern, including arrow keys.

### flowchart: auto-laid-out node diagram
```markdown
<flowchart direction="horizontal" arrows="curved">
<node-1 title="Plan" icon="target" color="blue" badge="3">
<pill blue>Phase 1</pill>

Define scope.

- Interviews
- Requirements

---

1–2 weeks
</node-1>
<node-2 title="Build" icon="hammer" color="purple">Code it.</node-2>
<node-3 title="Review" icon="check" color="green" outline>Check it.</node-3>

<arrows>
1 -> 2 -> 3
3 ..> 1 : rework
</arrows>
</flowchart>
```
- **Chart attributes:**
  - `direction`: `vertical` (default) or `horizontal`.
  - `arrows`: `square` (default, right angles) or `curved`.
  - `spacing`: `default` or `compact`.
  - `title`: the accessible name.
- **Nodes:**
  - Named `<node-NAME>`, where NAME is a number or word (`<node-start>`).
  - Attributes: `title`; `icon` (a Lucide name, shown in a coloured square); `color`
    (also a bare word: `<node-1 blue>`); `outline` (a light node with a coloured
    border); `badge` (a small round count); `footer="..."`; `level`/`lane` (pin a
    position, from 1).
  - Content: any Markdown. Bullet lists get coloured ticks.
  - Footer: a `---` line, then the footer text. **Leave a blank line before `---`**, or
    the line above becomes a heading.
- **Arrows,** one per line inside `<arrows>`:
  - `a -> b` (solid) and `a ..> b` (dashed). `-->` and `-.->` work too.
  - Chains: `a -> b -> c`. Fan out or in: `a -> b, c` or `b, c -> d`.
  - Labels: `a -> b : label`.
  - Comments: lines starting with `#`.
- **Layout:**
  - Automatic: each node's level follows its arrows, and back-arrows (loops) route
    around the side.
  - Arrows take the colour of their source node and never cross nodes.
  - Wide charts scroll sideways.
- **Full screen:** every chart has a button for it (pan by dragging, zoom with the wheel
  or pinch, `0` fits).

### splash: hero banner at the top of a page
```markdown
<splash flavor="aurora" height="full">
![Logo](logo.svg)

<pill blue>v2.0 is out</pill>

# Product *Name*

> One-line tagline.

A sentence or two of intro.

- Feature one
- Feature two

[Get started](start/install.md) [GitHub](https://github.com/org/repo)
</splash>
```
- **Placement:** put it first in the document. Then it spans the whole window, above
  the content and the headings column, and its headings stay out of the headings
  column. Elsewhere it renders as an in-page banner.
- **Parts are recognised by kind:**

  | You write | It becomes |
  |---|---|
  | an image alone in a paragraph | the logo (`split`/`photo`: the side picture; `solid`: the big centre picture) |
  | pills before the heading | a badge |
  | the first heading | a huge title; `*emphasis*` in it gets the accent colour |
  | a blockquote | the tagline |
  | a bullet list | ticked feature chips |
  | a paragraph of only links | buttons: the first filled, the rest outlined |
  | `<cards>` | a row of feature cards |
  | `![background](img.jpg)` or `![background](#1e1b4b)` | the background picture or colour |

- **`flavor`:**
  - `aurora` (default): soft accent glows on a faint grid, gradient title.
  - `split`: text beside a small picture (logo, drawing) in a soft glow. Picture on
    the right; `side="left"` swaps.
  - `photo`: a tall picture fills one half, edge to edge (cropped to fit); text on the
    other half. `side="left"` puts the photo left. On phones the photo goes on top.
  - `cover`: a calm, full-width picture from `![background](url)`, shaded behind the
    text only. The text colour is picked from the picture's brightness (`text="auto"`,
    the default); force it with `text="light"` or `text="dark"`. Left-aligned by
    default.
  - `poster`: a busy, full-width picture from `![background](url)` and a huge title
    (one or two words, up to ~18rem). The title uses `mix-blend-mode: difference`, so it
    inverts whatever is under it. The tagline and buttons sit on dark frosted glass.
  - `solid`: a solid accent-colour fill (or `![background](#hex)`), the lone image
    large and floating in the centre over faint rings, then centred text. Text and
    buttons switch to the colour that reads on the fill.
  - `glass`: everything but the cards sits on a pane of frosted glass. Without a
    picture, three glossy orbs in the accent colours drift behind the pane. With
    `![background](url)` or `image="..."`, the pane goes over the picture, which the blur
    softens; the pane is a little more opaque there. Its text follows light and dark mode,
    and cards go in a row under the pane. Centred by default; `align="left"` puts the
    pane on the left. Works in every theme and fits the Glass theme best.
  - Flavors made for the newer themes. Each works in every theme, but fits its own
    theme best:
    - `fluted` (SuperGlass): light text straight on reeded glass, over deep accent
      colours that drift. With `![background](url)` or `image="..."`, the reeds go over
      the picture instead. Centred.
    - `prism` (SuperGlass): text on the left; a stack of tilted, almost clear glass cards
      over glossy orbs on the right. A picture goes on the front card.
    - `soft` (Neumorphic): moulded from the page colour. A picture sits in a raised disc
      above the title (without one, a glowing bead); embossed title; soft shapes float at
      the edges. Centred.
    - `controls` (Neumorphic): text on the left; a soft control panel on the right (a
      turning dial, a switch, round buttons, a slider), drawn in CSS. On phones the
      panel goes above the text.
    - `brutal` (Neobrutalist): the palette's first colour (or `color="..."`), a huge
      uppercase title whose `*emphasis*` becomes a sticker, the tagline in a speech box,
      ink-outlined stickers and a band of stars along the bottom. A picture goes beside
      the text on a tilted card.
    - `bento` (Neobrutalist): every part in its own outlined tile of the palette: title,
      picture (without one, a turning sunburst), tagline, features, text and buttons.
      Pills become a sticker on the title tile.
    - `vapor` (Retro): a synthwave sunset with a striped sun, mountains, a rolling neon
      grid and stars; chrome title, neon script tagline. Always light text. Centred.
    - `window` (Retro): the text in a bevelled window on a dotted desktop with icons,
      another window, a progress dialog, a pointer and a taskbar. Features become ticked
      checkboxes.
    - `arcade` (Retro): a pixel title screen: stars, a city skyline, a spinning coin,
      scores in the corners, scanlines. The features become a menu with a blinking
      cursor. Always light text. Centred.
    - `magazine` (Editorial): a cover. The title is the masthead (keep it to one or two
      words), the tagline the cover story, features numbered cover lines, the picture
      tall beside them with a roundel (without one, a big outlined numeral).
    - `swiss` (Editorial): an International Style poster: a huge tight grotesk title, a
      disc of the accent, black bars, the column grid, an arrow. A picture goes in the
      right column in black and white.
    - `broadsheet` (Editorial): a newspaper front page. The title is a blackletter
      masthead (where Old English Text MT or a similar font is installed), pills the
      dateline, the tagline the headline, a picture in halftone, the paragraphs in ruled
      columns with a drop cap (write 2–3 paragraphs), the features a row at the bottom.  - `spotlight`: always dark, with a light beam.
  - `minimal`: page colours, dot grid.
  - `image`: a picture behind a dark veil. Set it with `image="..."`.
- **Other attributes:**
  - `height`: `half` (default), `full` (whole window, with a scroll-down arrow) or
    `auto`.
  - `align`: `center` or `left` (default `left` for split, photo, cover, prism,
    controls, brutal, bento, magazine and swiss).
  - `side`: `right` (default) or `left`, for split, photo and brutal.
  - `text`: `auto`, `light` or `dark`, for cover.
  - `color`: a colour name or `#hex` for this splash's accent.
  - Bare words work for flavor, height and align: `<splash spotlight full>`. `side`
    and `text` need the name.

### Mermaid diagrams
````markdown
```mermaid
sequenceDiagram
  Browser->>Server: GET /page
  Server-->>Browser: 200 OK
```
````
- **Diagram types:** every [Mermaid](https://mermaid.js.org) type: flowchart, sequence,
  class, state, ER, gantt, pie, mindmap, timeline and more.
- **Looks like:** centred in a bordered box, in the theme's colours and font, and
  redrawn on theme or dark-mode changes.
- **Source button:** appears on hover and shows the code.
- **Syntax errors:** the box shows the source and the reason.
- **Beautiful diagrams:** `beautiful-mermaid: true` in the front matter, or at the top
  of `index.yaml` for the whole site, gives the page's diagrams a polished, theme-made
  look:
  - Default: tinted cards with soft shadows on a dotted canvas.
  - Material: tonal shapes rounded almost to pills.
  - Glass: frosted boxes with bright edges on a pane of glass.
  - SuperGlass: clear glass boxes tinted by the accent's three colours.
  - Neumorphic: soft raised shapes without borders, on the page colour.
  - Neobrutalist: blocks of the palette's colours, ink outlines, straight arrows.
  - Retro: bevelled boxes in the accent colours, stepped arrows.
  - Editorial: thin ink outlines and rules, barely tinted, straight arrows.
  - Paper: sketched by hand.

  Boxes are coloured by flowchart shape, so pick shapes by meaning: `[..]` a step,
  `{..}` a decision, `([..])` the start or end, `[(..)]` a data store, `[/../]` an
  input or output. Arrow labels become pills, subgraphs get dashed frames, and pies
  become donuts. Prefer it for sites that use diagrams a lot. Leave out `style` and
  `classDef` lines so the theme's colours apply. A page can opt out with
  `beautiful-mermaid: false`.
- **Use flowchart or Mermaid?**
  - `<flowchart>` for rich card-like nodes with text, lists and icons.
  - Mermaid for standard diagram types and dense graphs.

## 7. Structuring pages to use the features well

- **Exactly one `# Title` per page,** at the top (or the splash's heading). It becomes
  the header and tab title.
- **Structure with `##` and `###`.** They drive the "On this page" column, the scroll
  spy and the shareable `#links`. Aim for 3–10 `##` sections per page, with short
  descriptive names, because the column is narrow. Avoid headings deeper than `###`
  except in long reference pages.
- **Home or intro page:** open with `<splash>` (`height="full"` for a site's landing
  page, `half` otherwise). Follow it with a short `##` overview and `<cards>` linking
  to the main areas.
- **Procedures:** `<steps>`. Platform or language variants: `<choices sync="...">`,
  using the same sync name everywhere, e.g. `os` or `lang`. Optional detail, answers or
  long logs: `<reveal>`. Statuses (in tables, headings or lists): `<pill>`. Overviews or
  comparisons of 2–4 things: `<cards>`. Processes and architecture: `<flowchart>` or
  Mermaid.
- **Website:** put the landing page first in `nav`, group pages into sections of 3–8,
  set `icon`, `theme` and `accent` once at the top of `index.yaml`, and link between
  pages with relative `.md` links.

## 8. Tips for the best-looking result

- Use `icon:` on every page or once in `index.yaml`. The header looks unfinished with
  the plain "M".
- Pick one accent per site, and keep pill colours meaningful: green done, yellow/orange
  in progress, red blocked, grey not started, blue info.
- Keep cards balanced: similar text length, a title on each, and `columns` matching the
  count (3 or 4 cards at most per row). Use `highlight` on one card only, the
  recommended one.
- Keep flowchart nodes short: a title, 1–3 lines or bullets, and an optional footer.
  Use 3–12 nodes. Go `horizontal` for linear pipelines and `vertical` for branching.
  Give every node an `icon` and colour phases consistently.
- **Splash:** a title of 1–4 words, a one-sentence tagline, 2–4 feature bullets and at
  most 2 buttons. Pick the flavor by the picture you have:
  - a logo or drawing: `split`;
  - a tall photo: `photo`;
  - a calm wide photo with empty space (sky, water, blur): `cover`;
  - a loud, busy image plus one word: `poster`;
  - a single striking icon or illustration with a transparent background: `solid`;
  - a colourful or detailed picture that should stay calm behind the text, or a modern
    product launch: `glass`;
  - no picture: `aurora`, `glass` (orbs behind frosted glass), `spotlight` (dramatic)
    or `minimal` (internal docs).
  - with one of the newer themes, its own flavors suit it best: SuperGlass `fluted` or
    `prism`; Neumorphic `soft` (a small icon) or `controls`; Neobrutalist `brutal`
    (a bold flat drawing) or `bento`; Retro `vapor`, `window` or `arcade`; Editorial
    `magazine` (a tall picture), `swiss` or `broadsheet` (a wide picture and 2–3
    paragraphs).
- Prefer tables for comparisons of more than 4 items, and cards for 2–4. Always give
  code blocks a language. Keep paragraphs short, because the column is ~760px.
- Images: SVG or optimised PNG/JPG next to the `.md`, referenced relatively, with alt
  text.
- Don't use raw HTML. It shows as text.

## 9. Offline / internal servers (no CDN access)

Only two things are fetched from outside, both from `cdn.jsdelivr.net`:

| Library | Used for | Without it |
|---|---|---|
| Lucide icons `lucide-static@1` | header `icon:`, flowchart `icon=` | the "M" letter stays; nodes show no icon |
| Mermaid `mermaid@11` | ` ```mermaid ` blocks | each diagram shows its source and "could not be loaded" |

Everything else (themes, tags, highlighting, the site panel) is inside `index.html`.

**1. Get the files** on a machine with internet access:
- Lucide: `npm pack lucide-static@1`, or download the tarball. Unpack it and keep the
  `package/icons/` folder (one `<name>.svg` per icon). You may keep
  only the icons you use.
- Mermaid: `npm pack mermaid@11`. Unpack it and keep the whole `package/dist/` folder.
  `mermaid.esm.min.mjs` loads files from its `chunks/` subfolder, so the layout must
  stay intact.

**2. Place them** on the same server as `index.html`, for example:
```
index.html
vendor/lucide/icons/rocket.svg ...
vendor/mermaid/dist/mermaid.esm.min.mjs
vendor/mermaid/dist/chunks/...
```

**3. Point `index.html` at them.** Add two attributes to the `<html>` tag (paths are
relative to `index.html`, or absolute URLs):
```html
<html lang="en" data-theme="default" data-toc="right" class="toc-right" data-site="index.yaml" data-file="README.md"
      data-icons-url="vendor/lucide/icons/" data-mermaid-url="vendor/mermaid/dist/mermaid.esm.min.mjs">
```
Or build with them: `python build.py --icons-url vendor/lucide/icons/ --mermaid-url vendor/mermaid/dist/mermaid.esm.min.mjs`.

For older builds without these attributes, find and replace in `index.html` instead.
Each string occurs exactly once:
- `https://cdn.jsdelivr.net/npm/lucide-static@1/icons/` with your icons folder URL
  (keep the trailing `/`).
- `https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs` with your
  `mermaid.esm.min.mjs` URL.

**4. Server requirements:**
- Serve `.mjs` as `text/javascript`. Some IIS and old nginx setups need this MIME
  mapping added.
- Serve `.svg` as `image/svg+xml`.
- Libraries on another host must send CORS headers.
- After deploying, no request to `cdn.jsdelivr.net` should remain. Check the browser's
  network tab.

**Content-Security-Policy.** The page uses no `blob:` URLs. It needs:
- `script-src 'unsafe-inline'` (the code is inline).
- `style-src 'unsafe-inline'` (stylesheets go in as `<style>`). Without it, stylesheets
  fall back to `data:` links, which need `style-src data:`. Some flowchart layout and a
  splash's own `color=` / `![background](#hex)` colour are then refused. Splash
  pictures still show.
- `img-src data:` for embedded pictures (`--embed`).
- The CDN host in `script-src`, `img-src` and `connect-src`, unless the libraries are
  local.

## 10. Building and embedding (optional, needs Python 3.8+ and the source folder)

| Command | Result |
|---|---|
| `python build.py` | `dist/index.html`: opens the website `index.yaml` beside it, or `README.md` if there is none |
| `python build.py --site docs/index.yaml` | a different website index |
| `python build.py --file notes.md` | one document only, no website |
| `python build.py --embed docs --site docs/index.yaml` | the site's `.md`, `.yaml` and images go **inside** the HTML. One file, works even from `file://`. |
| `--theme`, `--accent`, `--icons-url`, `--mermaid-url`, `--out DIR`, `--gzip` | as named |

Content changes don't need a rebuild unless the content is embedded.

## 11. Self-check before delivering (when you can't see the result)

- [ ] Every block tag's open and close lines are on their own lines, none indented 4+
      spaces. Every tag is closed.
- [ ] Attribute values are quoted. Colour, theme and accent names come from the lists
      above. Icon names exist on lucide.dev.
- [ ] No raw HTML. Every code fence names its language. Mermaid blocks use ` ```mermaid `.
- [ ] In flowcharts, there's a blank line before a node's footer `---`, and every arrow
      names existing nodes.
- [ ] Each page has one `#` title. Links between pages are relative `.md` paths that
      exist. `#anchors` match the heading-id rule (§4).
- [ ] `index.yaml`: the home page is first, paths are relative to the index, and titles
      with special characters are quoted.
- [ ] Served over HTTP, unless built with `--embed`. Offline deployments set
      `data-icons-url`/`data-mermaid-url`.
- [ ] Problems show in the browser console with the prefix `[mdview]` (unknown colour,
      bad arrow, missing icon, bad theme).
