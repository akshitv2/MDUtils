# Markdown Viewer: guide for AI agents

How to deploy this viewer, write pages for it, and predict what they look like without
seeing them. The shipped file (`dist/index.html`) is minified, so don't read its code:
this guide is the reference.

## 1. What it is

- **One HTML file** (`dist/index.html`, ~835 KB, ~193 KB gzipped). It renders Markdown
  files in the browser. There's no build step for content, no server code, no npm.
- **Two modes:**
  - **Single document:** shows one `.md` file.
  - **Website:** an `index.yaml` lists many `.md` pages. They're shown with a page panel
    and in-place navigation.
- **Built in:**
  - GitHub-style Markdown.
  - Syntax highlighting with a Copy button.
  - Custom tags (§6):
    - layout: cards, steps, choices, reveal, left-right, faq;
    - notes and labels: callout, pill, tooltip;
    - data: chart, stats, progress, timeline;
    - diagrams: flowchart, and Mermaid code blocks;
    - technical: terminal, jira;
    - landing pages: splash, hero, features;
    - other: embed (videos, maps, designs), search-box.
  - Search across the website (off until `search: true`, §4).
  - Slideshows: a page shown one slide at a time (`slideshow: true`, §4).
  - Fourteen themes with accent colours, light/dark mode.
  - A headings column, the "scroll spy".
  - A reading-progress bar.
  - Section links that survive a refresh.
- **External needs:** only two, both optional and loaded on demand from the jsDelivr
  CDN. Lucide icons (front matter `icon:`, and `icon=` on flowchart nodes, stats, events
  and features) and Mermaid (` ```mermaid ` blocks). For networks without the CDN, see §9.
  An `<embed>` of another site also needs that site, once the reader clicks it.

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
| `?theme=default` (or `material`, `glass`, `superglass`, `neumorphic`, `neobrutalist`, `retro`, `editorial`, `report`, `paper`, `research`, `backline`, `sundry`, `alpine`) | theme; `<name>-dark`, e.g. `retro-dark`, opens it in dark mode |
| `?accent=violet` | accent colour (one the theme has, see §3) |
| `#section-id` | open scrolled to that heading (ids: §4) |
| `#slide-3` | in a slideshow, open on the third slide |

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
  - A button that hides the page panel, or shows it again (website mode, windows wider
    than 1100px). The reader's choice is remembered.
  - An icon square (the letter "M", or the front matter's `icon`).
  - The title: the document's first `# heading`, or the website's `site_name`.
  - The file name, in a small code chip.
  - A Search button (only with front matter `search`), at the start of the right-hand group.
  - A version tag, a palette button (theme/accent menu; only with front matter
    `change-theme: true`), and a moon/sun dark-mode toggle. Switching mode plays a
    circle-reveal animation; a theme picked from the menu sweeps in diagonally.
  - **Open file** in single-document mode, or **Home** on a website.
  - A thin accent progress bar along its bottom edge. While a page is being fetched, a
    short bar runs along that edge instead and the page being left fades (only when the
    fetch takes longer than ~150ms). The first load shows shimmering placeholder lines.
- **Body: three columns.**
  - Website page panel: 264px, far left, website mode only.
  - Content column: up to ~760px, growing on windows wider than 1440px (to ~1400px).
  - **"On this page"**: every heading of the page (h1–h6, indented by level). The
    current section is highlighted as you scroll, and the URL `#hash` follows it.
- **Narrow windows:** the side columns move into a drawer behind a menu button, below
  1100px on a website and below 900px for a single document. Phones are fully supported.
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
- **`report` theme.** Styled after a Confluence page; the plainest theme, for status
  reports and documentation that people skim. System sans-serif at 16px, navy text,
  a grey page tree, a white page without a lead paragraph.
  - Tables are full grids with grey header cells; pills are status lozenges (small
    bold capitals: use them for statuses in tables); cards are raised white boxes;
    `<reveal>` is an expand section; `<choices>` a tab strip; `<jira>` cards fit right in.
  - Accents: `blue` (default), `teal`, `purple`, `green`, `orange`, `slate`.
  - Prints cleanly: no navigation, no shadows.
- **`paper` theme.** A book page on a writing desk, for long reading: journals, essays,
  guides. A grained sheet with a stacked-paper shadow, a book serif at 18px.
  - The title gets a brush stroke (an `*italic*` word in it takes the accent), the
    first paragraph is an italic standfirst, and the next one opens with a drop cap.
    So write a one-sentence summary straight after the title.
  - `##` sections hang a § in the margin; quotes hang their mark; `---` is an asterism.
  - Cards are index cards (a `highlight` card is taped on), pills rubber stamps,
    steps inked rings, code a notepad with a margin line.
  - Dark mode: lamplight on a dark sheet.
  - Accents (inks): `terracotta` (default), `ink`, `forest`, `plum`, `ochre`, `graphite`.
- **`research` theme.** A typeset research paper, after LaTeX's article class: a white
  sheet on a PDF reader's grey, a Roman serif at 18px, justified lines, indented
  paragraphs. For papers, technical reports, essays with references.
  - The title is centred and the first paragraph after it is the abstract. To name
    authors, write them in that paragraph and put the abstract in a `>` quote right after it.
  - `##`, `###` and `####` are numbered (1, 1.1, 1.1.1), also in "On this page", so don't
    type numbers. `## References`, `## Bibliography` and `## Acknowledgements` get none.
  - A picture with `*its caption*` on the very next line is a numbered figure. A numbered
    list straight after `## References` gets [1], [2] labels; cite them by typing `[1]`.
  - Tables have booktabs rules; code is a listing between two rules.
  - Dark mode: a PDF reader's night mode. Prints without the sheet and navigation.
  - Accents (the link colour): `blue` (default), `crimson`, `green`, `purple`, `teal`, `black`.
- **`backline` theme.** The front of a guitar amplifier, for personal notes, music and
  hobby sites. A brushed-aluminium page, a black vinyl header with white piping, headings
  and labels in a narrow technical sans (DIN/Bahnschrift).
  - Six strings, thin to thick, run under the title; `---` draws them too.
  - A lit lamp marks the current page and the section being read.
  - Code sits on a black panel in both modes, with close lines, so guitar tablature in a
    ```` ```text ```` block joins up.
  - Steps are knobs, `<choices>` a selector switch, `<progress>` a segmented level meter,
    quotes have an edge of grille cloth.
  - Dark mode: the black-panel amp, near-black with warm white lettering.
  - Accents (guitar finishes): `sonic` (default, blue), `surf` (green), `fiesta` (red),
    `butterscotch`, `shell` (pink), `burgundy`.
  - Its splash flavor: `backline`.
- **`sundry` theme.** A tabbed notebook, for a personal site or knowledge base whose pages
  cover many different things. The page is a white sheet; headings are in a soft humanist
  face, "On this page" in handwriting.
  - Each entry at the top level of `index.yaml` (a page or a section) gets one of twelve
    colours, in order, shown as an index tab in the page panel. A page takes the colour of
    the entry it is in: its ribbon, the flags beside its `##` sections, list marks, table
    heads, quotes, steps and default progress bars. Nothing to set; the order of the index
    decides. After twelve entries the colours start again.
  - Links and buttons keep the accent in every topic. Without a website, the topic's colour
    is the accent.
  - Cards and features go through the colours; `<choices>` are dividers; `---` draws five
    coloured dots.
  - Dark mode: a charcoal sheet with lighter shades of the colours.
  - Accents (the cover): `indigo` (default), `teal`, `tomato`, `marigold`, `plum`, `slate`.
  - Its splash flavor: `sundry`.
- **`alpine` theme.** A mountain map on a winter morning: snow, navy ink, one signal colour,
  large geometric headings. An ordinary page opens under a ridge of peaks. Dark mode is the
  same slope by moonlight. Made to go with `scenery: snow` (§4, Slideshow).
  - Accents: `signal` (default, red), `glacier` (blue), `lichen` (green), `larch` (amber),
    `heather` (purple).
- **Remembered choices.** The reader's own theme, accent and dark-mode picks are
  remembered in their browser. A page never forces dark mode.
  - On a website with `change-theme: true`, a reader's pick replaces the `theme` and
    `accent` of `index.yaml` on every page, for that website only.
  - A page with its own `theme:` in its front matter still opens in that theme. So set the
    theme in `index.yaml`, not on each page, if picks should carry through the site.

## 4. Writing Markdown for it

Supported: ATX and setext headings, paragraphs, emphasis (`*em*`, `**strong**`,
`~~strike~~`), inline code, fenced (```` ``` ````/`~~~`) and indented code, blockquotes,
ordered/unordered/task lists (nested), GFM tables with alignment, horizontal rules,
links (inline, reference, `<autolinks>`, bare `https://` URLs), images, hard breaks,
backslash escapes, HTML entities.

Rules that differ from GitHub. Get these right:

- **Raw HTML is not rendered.** `<div>`, `<br>`, `<img>`, `<details>` and the like show
  as literal text. Only the custom tags in §6 are recognised, plus a few inline ones:
  `<kbd>`, `<sub>`, `<sup>`, `<mark>`, `<ins>`, `<del>`, `<s>`, `<u>`, `<small>`,
  `<abbr title>`. Use Markdown or a tag.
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
| `theme` | `default`, `material`, `glass`, `superglass`, `neumorphic`, `neobrutalist`, `retro`, `editorial`, `report`, `paper`, `research`, `backline`, `sundry`, `alpine` | the theme for this document |
| `accent` | an accent of that theme | the accent for this document |
| `toc` | `right` (default), `left` | side of the "On this page" column |
| `change-theme` | `true`, `false` (default) | shows the header's palette button so readers can change the theme and accent; set it once in `index.yaml` for a site |
| `beautiful-mermaid` | `true`, `false` (default) | draws the page's Mermaid diagrams in the theme's polished style (§6, Mermaid) |
| `search` | `true` (whole website), `page` (this page only), `false` (default) | a Search button in the header plus Ctrl K / `/`; results are sections, opened at the heading. Every word typed must match, from the start of a word. Pages are only fetched the first time a reader opens search, never on load. Set it once in `index.yaml` |
| `slideshow` | `true`, `false` (default) | shows the page as slides, split at each `---` (below) |
| `scroll`, `trail` | `true`, `false` (default) | in a slideshow: scroll sideways through it; a clickable map of the slides (below) |
| `scenery`, `scenery-time` | `snow`, `snow, python`; `dawn to night` (default), `night` … | in a slideshow: a landscape behind the slides (below) |
| `menu` | `left` (default), `top` | on a website: the pages in a panel, or in the header (for up to about 6 entries); set it in `index.yaml` |
| `heading-font`, `body-font` | a font file's path (woff2, woff, ttf, otf), relative to the file that names it, or an installed family | a typeface for the headings, or for the text |
| `fit`, `align`, `transition` | `true` (default) / `false`; `top` (default) / `center`; `slide` (default) and others, below | in a slideshow, the default for every slide |

### Slideshow

```markdown
---
slideshow: true
---

<slide align="center" />

# Deck title

One line about it.

---

## A slide

- A point
- Another point

---

<slide background="media/team.jpg" />

## Text over a picture
```

- **Splitting:** `---` with a **blank line above it** starts the next slide (right under
  text, it makes that text a heading). `***` draws a line. A `---` inside a code block, a
  quote, a list or a tag doesn't split. Never put a block tag's opening line on one slide
  and its closing line on another. Empty slides are dropped.
- **`<slide ... />`** goes on the slide's first line, and shows nothing itself:
  - `fit`: `true` (default) shrinks content too tall for the slide, down to half its size,
    then the slide scrolls. `false` keeps the size and scrolls.
  - `align`: `top` (default) or `center` (in the middle, headings and text centred).
  - `background`: a CSS colour (`#0f172a`, `navy`), `accent`, a CSS gradient
    (`linear-gradient(120deg, #312e81, #0e7490)`) or a picture's path. A picture gets a
    shade under the text; on a slide with nothing else it shows as it is.
  - `text`: `light` or `dark`. Leave it out: the background's brightness decides. Cards,
    tables, code and other boxes keep the theme's colours on any background.
  - `transition`: how the slide comes in (going back plays it in reverse):
    - `slide` (default): pushes in from the side, 0.35s.
    - `fade`: one fades into the other, 0.45s.
    - `wipe`: a soft edge moves across from the right, the new slide behind it, 0.6s.
    - `vertical-wipe`: the same, upwards from the bottom, 0.6s.
    - `clean-wipe`: stripes (white in light mode, black in dark mode) wipe the page empty,
      then move on and the new slide is there, 1.1s.
    - `page-turn`: the old page folds over from its lower right corner, like a book's, 0.85s.
    - `vertical-page-turn`: the same, folding up to the top edge, like a notepad's, 0.85s.
    - `flip`: the old page swings up round its top edge, like a wall calendar's, 0.75s.
    - `middle-flip`: the page turns over round its middle, the new slide on its back, 0.8s.
    - `cube-turn`: the slides are two sides of a cube that makes a quarter turn, 0.85s.
    - `unreveal`: the old slide closes to a circle that shrinks away, 0.75s.
    - `bounce`: the new slide drops in from above and bounces as it lands (going back, it
      comes up from below), 1s.
    - `parallax`: the slides pass sideways and each block on them moves at its own speed, so
      they arrive one by one, 0.8s. The one for `scroll: true` and `scenery`.
    - `whiteout`: a gust of snow blows across and hides everything; when it clears, the new
      slide is there, 1.3s.
    - `dissolve`: fine grains of the new slide come through at random, 0.7s.
    - `datamosh`: a glitch, like a video that lost its keyframe: blocks of the old slide are
      dragged and smeared, the new one breaks through, then it snaps clean, 1.15s.
    - `none`: at once. Readers who ask for reduced motion always get this.
  - `side`: `left` or `right`: the content keeps to that side of a wide screen, about 60% of
    it (a landmark or empty space takes the rest).
  - `name`: what the trail calls the slide. Without it, its first heading.
  - `landmark`: what stands on it in the scenery (next).
- **A deck that scrolls:** `scroll: true` in the front matter. The wheel, a trackpad, a drag
  or a finger moves along the deck, the transitions follow the hand, and it comes to rest on
  a slide. `trail: true` puts a map of the slides along the bottom.
- **Scenery:** `scenery: snow` draws a winter landscape behind every slide, one long picture
  the deck travels along. Use it with `scroll: true`, `trail: true` and `transition: parallax`.
  - `scenery: snow, python` adds a python in the accent's colour that travels with the reader:
    it threads through the letters of a `<monument>` on the first slide and coils into an @ on
    the last, which should therefore be the contact slide, with `side="left"`. `heavy` adds snow.
  - `scenery-time`: one or two of `dawn`, `morning`, `noon`, `afternoon`, `evening`, `dusk`,
    `night` (`dawn to night` is the default). Dark mode shows the whole deck in one night.
  - `landmark` is one of `cairn`, `containers`, `flags`, `lighthouse`, `pump`, `ropeteam`,
    `tent`, `turbines`. It stands opposite the content, so give the slide a `side`. A number
    moves it: `landmark="tent 60"` is 60% across.
  - Text lies straight on the sky and changes between light and dark with it. Leave
    `background` off, and keep to a heading and two short paragraphs or four bullets.
- **What it looks like:** each slide fills the window under the header. Content is laid out
  about 960px wide and grows with the window. No headings column. Bottom right: previous,
  "3 / 12", next, full screen. Only whole slides move; nothing on them appears in steps.
- **Keys:** arrows, Space, Page Up/Down, Home/End, `F` for full screen. Touch: swipe.
- **Printing** or saving as a PDF puts one slide on each 16:9 page.
- **Writing a deck:** one idea per slide, a `##` heading on each, 3–6 short bullets or one
  chart, diagram or table. If a slide needs `fit` to shrink it, split it in two. Use
  `align="center"` for the title, section and closing slides, and a `background` on those
  only. Keep one transition for the deck, and at most one or two slides with a loud one
  (`datamosh`, `cube-turn`, `bounce`, `clean-wipe`, a page turn or a flip). In `index.yaml`, `slideshow: true` would turn **every**
  page into slides: set it on the page.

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
- A short tag may fit on one line: `<card title="A">text</card>`. A tag without a body
  can close itself: `<stat value="98%" label="Uptime" />`.
- **One block tag per line.** Two on the same line show as text.
- **Keep the whole opening tag on one line,** however many attributes it has. Split
  over several lines, it shows as text.
- `<stats>`, `<timeline>`, `<features>` and `<choices>` show only their own items
  (`<stat>`, `<event>`, `<feature>`, `<choice>`). Anything else directly inside is dropped.
- Content may be indented for readability. Never indent the **opening** tag by 4+
  spaces, or it becomes a code block.
- Attribute values are quoted: `title="My title"`. A bare word is a switch (`open`,
  `highlight`) or a shorthand value (`<pill green>`, `<splash split full>`).
- An unclosed tag is shown as plain text. Inside code spans and code blocks, tags stay
  text.
- Headings inside `<reveal>`, `<choices>`, `<flowchart>` and `<splash>`, a `<hero>`'s
  title and `<faq>` questions are left out of the headings column.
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

### terminal: commands and output in a terminal window
```markdown
<terminal title="~/site">
$ npm install
added 120 packages in 3s
$ python build.py
✓ dist/index.html written
$
</terminal>
```
- **Looks like:** a dark terminal window in every theme, with a title bar (three
  coloured dots, or `os="windows"` buttons on the right) and a copy button.
- **Body:** shown exactly as written, no Markdown. A code fence around it is dropped.
- **Commands:** lines starting with `$`, `%`, `#`, `❯`, `➜`, `PS>`, `PS C:\path>`,
  `C:\path>`, or the `prompt="..."` attribute's (e.g. `>>>`). Highlighted as shell
  (PowerShell after a PS prompt; `lang` overrides).
- **Output:** every other line, grey. It's red if it starts with error/fatal/failed/✗,
  yellow for warning/⚠, and green for ✓/done/ok/success/passed.
- A prompt alone on the last line shows a blinking cursor. Copy copies the commands
  only. `copy="false"` hides the button.
- Use it instead of a ` ```bash ` block when the output matters or for a tutorial
  transcript; use a code block for a script to copy as a whole.

### jira: a Jira ticket card
```markdown
<jira key="WEB-142" type="story" status="In progress" title="Add a dark mode" priority="medium" assignee="Priya Raman" points="5">
Optional description, in **Markdown**.
</jira>
<jira key="WEB-97" type="bug" status="Blocked" title="Menu closes on scroll" />
```
- **Looks like:** a small card (max ~600px wide) with Jira's blue bar on the left. It
  shows the type icon, key, status lozenge, title, the description (the body), and a
  footer with priority, points and an assignee avatar.
- Without a body, close it with `/>`.
- **`type`:** `story` (default), `bug`, `task`, `epic`, `subtask`, `improvement`,
  `feature`, `spike`.
- **`status`:** free text, coloured by its words:
  - to do, backlog: grey;
  - in progress, review, testing: blue;
  - done, closed, resolved: green;
  - blocked, rejected: red;
  - on hold, waiting: yellow.

  `status-color` forces one of these, or purple.
- **`priority`:** `highest`, `high`, `medium`, `low`, `lowest`.
- **Other attributes:** `assignee`, `points`, and `url` (makes the key a link).
- Consecutive cards stack. For two columns of tickets, wrap them in `<left-right>`.
- Neumorphic shows no bar, and Editorial shows the card as a brief between rules.

### left-right: two things side by side
```markdown
<left-right ratio="2:1" align="center" divider>
<left>

Text, code, a terminal, cards...

</left>
<right>

![Diagram](diagram.png)

</right>
</left-right>
```
- **Blank lines** inside `<left>` / `<right>` are needed for their Markdown.
- **Without the inner tags,** a `---` line (with a blank line above it) splits the
  body; the part before it goes left.
- **`ratio`:** `1:1` (default), `2:1`, `1:2`, `3:2`, `60/40`...
- **`align`:** `top` (default), `center`, `bottom`.
- **`gap`:** `none`, `small`, `normal`, `large`.
- **`divider`:** a vertical rule between the two.
- **Phones (under 640px):** one above the other, left first. `reverse` puts the right
  side first; `stack="never"` keeps them side by side, and `stack="always"` always
  stacks.
- **Good uses:** text beside a picture, code beside its output, before/after, two
  ticket lists.

### callout: a note, tip or warning set apart
```markdown
<callout type="warning" title="Back up first">
The migration rewrites every page. **Copy the folder** first.
</callout>
<callout tip>One line is fine too.</callout>

> [!NOTE]
> GitHub's alert syntax works as it is.

> [!WARNING]- Folded
> `-` after the type folds it, `+` folds it open. A title may follow the type.
```
- **Looks like:** a tinted box with a coloured left edge, an icon and a bold title.
  Each theme draws it in its own way (Report: Confluence-like panels; Neobrutalist:
  bright blocks; Editorial: a rule above).
- **`type`** (or a bare word): `note` (default), `info`, `tip`, `success`, `important`,
  `warning`, `danger`, `question`, `example`, `quote`. Aliases: `caution`/`error` →
  danger, `hint` → tip, `check`/`done` → success.
- **`title`:** default is the type's name; `title="none"` drops the heading line.
- **`collapse`:** folds the body under the title; `collapse="open"` starts open.
- `icon="false"` hides the icon.

### tooltip, kbd and other inline HTML
```markdown
Builds run through <tooltip tip="Continuous integration: every push is tested">CI</tooltip>.
Press <kbd>Ctrl</kbd> <kbd>K</kbd>. H<sub>2</sub>O, x<sup>2</sup>, <mark>new</mark>.
```
- **tooltip:** the term gets a dotted underline. Hovering, focusing (Tab) or tapping it
  shows `tip` in a small bubble. `tip` may hold inline Markdown. Keep the tag on one line,
  with no other tag inside the term.
- **Allowed inline HTML** (one line, no attributes except `abbr`'s `title`): `<kbd>`,
  `<sub>`, `<sup>`, `<mark>`, `<ins>`, `<del>`, `<s>`, `<u>`, `<small>`, `<abbr title="…">`.
  Any other HTML is still shown as text.

### chart: bar, line, area, pie and donut charts
```markdown
<chart type="bar" title="Visitors by quarter" suffix="k">
| Quarter | 2025 | 2026 |
|---------|------|------|
| Q1      | 120  | 150  |
| Q2      | 135  | 182  |
</chart>

<chart type="donut" title="Budget" prefix="$" suffix="k">
Salaries: 420
Hosting: 64
</chart>
```
- **Data,** inside the tag, one of:
  - a Markdown table: the first column labels the points, each other column is a series;
  - CSV: `Month, Bugs, Features` then one row per line (tab or `;` also work);
  - `label: value` lines, for one series.

  A header row of years (`Q, 2025, 2026`) is read as series names. An empty cell or `-`
  is a gap.
- **Numbers** may carry `$ € £ ¥ ₹`, `%`, thousands commas, `k`/`M`/`B`, or
  `(accounting negatives)`. The data's `$` or `%` is shown on the chart.
- **`type`:** `bar` (default), `hbar` (horizontal), `line`, `area`, `pie`, `donut`,
  `spark` (a small line with no axes).
- **Other attributes:**
  - `title`, `caption`;
  - `stacked`;
  - `prefix`, `suffix`;
  - `decimals`, `min`, `max`;
  - `goal` with `goal-label` (a dashed target line);
  - `values="false"`, to leave values off bars and slices;
  - `legend="false"`;
  - `colors="accent, #e11d48, teal"`;
  - `x-title`, `y-title`;
  - `height` (pixels, default 280);
  - `curve="straight"`, and `dots="true|false"` for the points (line and area);
  - `center` (a donut's middle text; default is the total).
- **Behaviour:**
  - The chart is drawn at the page's width and redrawn on resize and theme change.
  - Hovering shows the values.
  - Clicking a legend entry hides that series.
  - Colours come from the theme's palette (series 1 = accent).
  - The data also sits in a hidden table, for screen readers and search.
- **Keep it readable:** at most ~6 series and ~12 categories. Use `hbar` for long labels,
  and pie/donut for at most ~6 parts of a whole.

### stats and progress: headline numbers and how far along
```markdown
<stats>
<stat value="$1.24M" label="Revenue" change="+12.4%" note="vs last quarter" icon="banknote" spark="0.8, 0.9, 1.1, 1.24" />
<stat value="214 ms" label="p95 latency" change="-18%" good="down" />
</stats>

<progress value="72" label="Migration" />
<progress value="3" max="8" show="value">Tickets closed</progress>
<progress type="ring" value="86" label="Coverage" color="auto" />
<progress segments="Done: 12: green, In review: 5: blue, To do: 8" label="Sprint 14" />
```
- **`<stat>`:**
  - `value` and `label`.
  - `change` gives the arrow from its sign, or set `trend="up|down|flat"`.
  - `good="down"` makes a fall green, for costs, latency and errors. `good="none"` keeps
    the change neutral.
  - `note` is small text (or use the tag's body).
  - `spark` is comma-separated values drawn as a trend line.
  - Also: `icon` (a Lucide name), `color`, `href`.
  - A lone `<stat>` is a single card; values count up when first seen.
- **`<stats>`:**
  - `columns` sets the count; by default 2–4 stats share one row, 5–6 use three columns.
  - Rows fold to 2 or 1 columns when narrow.
  - `style="plain"` (no boxes, rules between) or `style="tinted"`.
- **`<progress>`:**
  - `value`, `max` (default 100) and `label` (or the body).
  - `type="ring"`; consecutive rings sit side by side.
  - `color` takes a colour name, or `auto` (red < 34% ≤ yellow < 67% ≤ green).
  - `show="percent|value|none"`, or `text="…"`.
  - `size="small|large"`.
  - `segments="label: value[: colour], …"` draws several parts with a key; max = their total.
    Labels can't contain commas or colons.

### timeline: dated events along a line
```markdown
<timeline>
<event date="Jan 2026" title="Kick-off" status="done">
Scope agreed with **three teams**.
</event>
<event date="Mar 2026" title="Public beta" status="current" />
<event date="Jun 2026" title="Launch" status="planned" icon="rocket" />
</timeline>
```
- **`<timeline>`:** `layout` is `vertical` (default), `alternate` (events on both sides,
  wide screens) or `horizontal` (a row that scrolls). `cards` puts each event in a box;
  `compact` tightens it.
- **`<event>`** (or `<milestone>`):
  - `date` is any text; `title`; the body is Markdown.
  - `status` is `done` (a tick), `current` (pulses, plus an "In progress" label),
    `planned` (hollow), or `blocked` (a cross, red).
  - The line is solid up to the last done/current event.
  - Also: `icon` (Lucide), `color`.
- **Good uses:** roadmaps, project history, release notes, incident timelines.

### hero and features: landing-page bands
```markdown
<hero eyebrow="New: dashboards" image="media/art.svg">
# Docs your team will *actually* read

One or two lines of pitch.

[Get started](start.md) [See examples](examples.md)
</hero>

<features columns="3">
<feature icon="zap" title="Fast">Plain files, nothing to build.</feature>
<feature icon="search" title="Searchable" href="search.md">Find any page.</feature>
</features>
```
- **In the hero body:**
  - A heading at the very start is the title; an *emphasised* word takes the accent
    colour. Put nothing before it (use `eyebrow` for a label), or it becomes an ordinary
    heading.
  - The first paragraph of only links becomes buttons (first = primary).
  - `<features>`, `<stats>`, `<cards>` or `<chart>` inside sit below the text and buttons.
  - Anything else, `<search-box>` included, is the pitch, above the buttons.
- **The title is not a page heading:** it is left out of "On this page" and ids.
- **`<hero>` attributes:**
  - `title` and `eyebrow` (a small label above the title).
  - `image` + `alt`, with `side="left|right"`.
  - `background="pic.jpg"`: behind the band, darkened, light text.
  - `layout="center|split|left"`.
  - `tone="soft"` (default), `plain`, `accent`, `dark`, `outline`.
  - `size="compact|large"`, and `wide`.
- **Hero or splash?** `<splash>` is the full-window opening of a page. `<hero>` is a
  band that can go anywhere, and several can be used per page (a call to action at
  the end, for one).
- **`<features>`:** `columns` and `style="cards|plain"`. **`<feature>`:** `icon`
  (Lucide), `title`, `href` (the whole box links), and a short body.

### faq: questions that open to their answers
```markdown
<faq open="first">
Optional intro text before the first question.

### How do I add a page?
List it in `index.yaml`.

### Can I use my own theme?
Yes.
</faq>
```
- **Questions:** each heading inside is one, and the text up to the next heading is its
  answer. `<question q="…">answer</question>` also works.
- **Attributes:**
  - `open="first|all|none"`.
  - `single`: one open at a time.
  - `toggle`: "Expand all", shown by default from 4 questions (never with `single`).
  - `filter`: a box that narrows the list, shown by default from 8.
  - `numbered`.
- **Links:** each question has the id `faq-<slug of the question>`, and a link to
  `#faq-…` opens it. FAQ questions don't appear in "On this page".

### embed: videos, maps, Figma, slides, any page
```markdown
<embed src="https://www.youtube.com/watch?v=aqz-KE-bpKQ" title="Product tour" />
<embed src="map:Eiffel Tower, Paris" ratio="21:9" />
<embed src="https://www.figma.com/design/abc123/Onboarding" />
<embed src="media/demo.mp4" caption="The editor in action" />
```
- **Known `src` forms:**
  - YouTube (also `youtu.be`, Shorts), played from youtube-nocookie.com;
  - Vimeo, Loom, Figma, CodePen, Spotify;
  - Google Docs/Sheets/Slides/Drive, shown with `/preview`, and Google Forms;
  - Google Maps addresses, or `map:<place>`;
  - video/audio files, which get the browser's player, and PDFs;
  - a `.md` file of your own site, shown through the viewer (a site page keeps its
    `?page=` link), to preview one page inside another;
  - anything else, shown as an iframe.
- **Privacy:** other sites load only when the reader clicks the placeholder, so opening
  the page contacts nobody. Your own site's files load straight away. Use
  `load="auto"` to skip the click.
- **Attributes:** `title`, `caption`, `ratio` (`16:9`, `4:3`, `1:1`, `9:16`, `21:9`,
  `3:2`, `2:3`, `3:4`, `A4`) or `height` in pixels; `start` (`90` or `1m30s`, YouTube and
  Vimeo); `poster`; `autoplay`.
- **Default shape:** 16:9, except maps and CodePen 4:3, Google Docs/Sheets/Drive 3:4,
  PDFs A4, and YouTube Shorts 9:16.
- An "Open on …" link under each embed always works. That matters when a site refuses
  to be framed, or a Content-Security-Policy `frame-src` blocks it.

### search-box: search field in the page
`<search-box placeholder="Search the docs" />` draws a large field that opens search
(Ctrl K). It works even when front matter leaves the header's Search button off. Put it
on a docs home page or inside a `<hero>`. See `search` in §4's front matter table.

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

- **`flavor`:** 32 looks, listed below by group. Every flavor works in every theme and takes
  its accent (or `color="..."`). How to read the tables:
  - **Text** is where the text sits by default; `align=` changes it.
  - **Tone:** *follows* means light or dark with the page; *dark* means always dark, with
    light text.
  - **Picture** is what a lone `![](...)` does. *Logo* means it is shown small above the
    title and is optional. *Background* means it needs `![background](url)` or
    `image="..."`.
  - Movement stops for readers who prefer reduced motion.

  **General purpose**

  | Flavor | What it looks like | Text | Tone | Picture |
  |---|---|---|---|---|
  | `aurora` (default) | three large blurred glows in the accent's colours drift behind a faint square grid; the title runs through a gradient of the accent | centre | follows | logo |
  | `split` | text on one side, a small picture floating in a soft round glow on the other; gradient title | left | follows | beside the text (a logo or drawing) |
  | `photo` | the window cut in two: a tall photo fills one half edge to edge, plain background and text on the other. On phones the photo goes on top | left | follows | beside the text, cropped to fit (needed) |
  | `cover` | one calm photo across the whole splash, shaded only behind the text | left | from the photo's brightness, or `text="light"` / `text="dark"` | background (needed) |
  | `poster` | a busy photo across everything and one gigantic title that inverts the colours under each letter; tagline and buttons on dark frosted glass. Title of 1–2 words | centre | dark | background (needed) |
  | `image` | a photo behind an even dark veil, white text. Used when `image="..."` is set and no flavor | centre | dark | background (needed) |
  | `solid` | flat accent colour (or `![background](#hex)`), a large picture floating in the middle over faint rings, the text under it; white-on-colour buttons | centre | text suits the colour | large, in the middle |
  | `glass` | a rounded pane of frosted glass holds the text; three glossy 3D orbs drift behind it, or a photo blurred by the pane. Cards go under the pane | centre | follows | logo; optional background |
  | `spotlight` | near-black stage: a cone of accent light from above, a faint grid, a thin glowing line along the bottom; white title fading into the accent | centre | dark | logo |
  | `minimal` | the page's own background with a fine dot grid that fades out, and a short accent bar above the title. The quietest one | centre | follows | logo |

  **Scenes** (drawn and animated; no picture needed)

  | Flavor | What it looks like | Text | Tone | Picture |
  |---|---|---|---|---|
  | `circuitry` | a circuit board seen from above. The text is printed on a black chip with metal pins in the middle; copper traces fan out from the pins to the edges, ending in round pads, and pulses of light run along them. `*emphasis*` glows; features are chips with a lit LED. `color="green"` is the classic board | centre | dark | logo |
  | `pipes` | thick glossy 3D pipes in several colours, like the old screensaver, build themselves around the edges when the page opens: ball joints, elbows, a red valve wheel that turns, a pressure gauge. The middle stays clear | centre | follows | logo |
  | `waves` | four layers of flat waves roll along the bottom, pale at the back to full accent in front, with a big pale sun behind them and empty sky above. Needs height: prefer `height="full"` | centre | follows | logo |
  | `contours` | a topographic map: thin rings around a summit on the right, tinted deeper towards the top, with a dotted trail past two stops up to a triangle | left | follows | logo |
  | `mosaic` | a wall of square tiles with quarter circles, stripes, dots and triangles in five colours fills the right 42%; some tiles turn. `side="left"` moves it; a band along the top on phones | left | follows | logo |

  **Software documentation** (libraries, frameworks, APIs, tools). In these three a code
  block of **one line** is a command: a rounded box with a `$` in front (do not write one)
  and a copy button.

  | Flavor | What it looks like | Text | Tone | Picture |
  |---|---|---|---|---|
  | `workbench` | the pitch on the left; on the right a floating code editor window with three coloured dots, a language label, highlighted code and an accent status bar. Features are a plain ticked list in two columns | left | follows | logo |
  | `launchpad` | a documentation home: a big centred title on a fine square grid with a glow from the top, two vertical rails and a few lit squares; under it `<cards>` joined into one ruled table of sections | centre | follows | logo |
  | `blueprint` | blueprint paper: blue with a white grid and a drawn frame, capitals in a technical face, `*emphasis*` in outline. On the right an exploded isometric drawing of stacked slabs, one per feature, with numbered callouts that match the numbered list | left | dark | logo |

  - `workbench`: the first block of **several lines** goes into the editor, wherever it is
    written in the splash; write 8–14 short lines and name the language. `side="left"` puts
    the editor left. Under the text on small windows.
  - `launchpad`: use 3 or 6 cards with `columns="3"`, each with a link; leave the features out.
  - `blueprint`: list 2–5 features from the top layer down, as `Name: what it does`. Without
    a list it draws 3 slabs.

  **Made for a theme** (they work in all, and look best in their own)

  | Flavor | Theme | What it looks like | Text | Tone | Picture |
  |---|---|---|---|---|---|
  | `fluted` | SuperGlass | light text straight on ribbed glass; deep accent colours drift behind the ribs and a sheen sweeps across | centre | dark | logo; optional background, seen through the ribs |
  | `prism` | SuperGlass | a stack of tilted, almost clear glass cards over glossy orbs on the right | left | follows | on the front card |
  | `soft` | Neumorphic | everything moulded from the page colour: an embossed title, soft raised shapes at the edges, a raised disc above the title | centre | follows | in the disc (else a glowing bead) |
  | `controls` | Neumorphic | a soft plastic control panel on the right: a turning dial, a switch, round buttons, a slider. Above the text on phones | left | follows | logo |
  | `brutal` | Neobrutalist | one flat loud colour, a huge uppercase title with `*emphasis*` as a sticker, the tagline in a speech box, ink outlines, a band of stars along the bottom | left | the palette's colour | beside the text, on a tilted card |
  | `bento` | Neobrutalist | a grid of ink-outlined tiles in the palette's colours, one for each part: title, picture, tagline, features, text, buttons | left | the palette's colours | in its own tile (else a turning sunburst) |
  | `vapor` | Retro | a synthwave sunset: a striped sun, mountains, a neon grid rolling towards you, stars; chrome title, neon script tagline | centre | dark | logo |
  | `window` | Retro | an old desktop: the text in a bevelled window among icons, another window, a progress dialog, a pointer and a taskbar; features are ticked checkboxes | centre | follows | logo |
  | `arcade` | Retro | a pixel title screen: stars, a city skyline, a spinning coin, scores in the corners, scanlines; features are a game menu with a blinking cursor | centre | dark | logo |
  | `magazine` | Editorial | a magazine cover: the title as masthead (1–2 words), the tagline as cover story, features as numbered cover lines | left | follows | tall, beside the text, with a roundel (else a big outlined numeral) |
  | `swiss` | Editorial | a Swiss poster: a huge tight grotesk title, an accent disc, black bars, an arrow, lots of space | left | follows | right column, black and white |
  | `broadsheet` | Editorial | a newspaper front page: a blackletter masthead, pills as the dateline, the tagline as headline, paragraphs in ruled columns with a drop cap (write 2–3), features in a row at the bottom | centre | follows | in halftone |
  | `backline` | Backline | a guitar amplifier as wide as the window: the text on woven grille cloth inside white piping, a speaker showing through on the right, and a control panel along the bottom with **one knob per feature**, a jack and a red lamp. The knobs turn to their settings as the page opens; the second is on full. `*emphasis*` is slanted with a tail under it | left | follows | in the middle of the speaker |
  | `sundry` | Sundry | an open notebook as wide as the window: a dotted sheet on a cover in the accent's colour, **the features as coloured index tabs** along its edge, which slide out as the page opens (along the lower edge on phones). The tagline is handwritten, `*emphasis*` is marked with a highlighter | left | follows | taped in beside the text |

- **Example: a framework's home page.**

  ````markdown
  <splash workbench height="full">
  <pill blue>v3.2 is out</pill>

  # Routes that explain *themselves*

  > A small, typed router for the web.

  ```bash
  npm install waypoint
  ```

  - Fully typed
  - No dependencies

  [Get started](guide/start.md) [API reference](api/index.md)

  ```ts
  import { createRouter, route } from 'waypoint';

  const router = createRouter({
    home: route('/'),
    post: route('/posts/:id'),
  });

  router.go('post', { id: 'hello-world' });
  ```
  </splash>
  ````
- **Other attributes:**
  - `height`: `half` (default), `full` (whole window, with a scroll-down arrow) or
    `auto`.
  - `align`: `center` or `left` (default `left` for split, photo, cover, prism,
    controls, brutal, bento, magazine, swiss, backline, sundry, contours, mosaic,
    workbench and blueprint).
  - `side`: `right` (default) or `left`, for split, photo, brutal, workbench and mosaic.
  - `text`: `auto`, `light` or `dark`, for cover.
  - `color`: a colour name or `#hex` for this splash's accent.
  - Bare words work for flavor, height and align: `<splash spotlight full>`. `side`
    and `text` need the name.

### monument, waypoint, kit and signpost: portfolios and CVs

```markdown
<monument text="John / Snow" shift="0 / 0.35">
Python tech lead. I find where it *starts*, and fix it there.
</monument>

<waypoint name="Halyard Freight" role="Backend developer" from="2012" to="2015" place="Rotterdam">
Wrote the parser that reads 31 layouts of container lists.
</waypoint>

<kit>
- Python: 14
- PostgreSQL: 13
- Rust, a little: 2
</kit>

<signpost>
<sign to="work/find-the-pump.md" title="Find the pump" time="2 min">
A 3 a.m. outage, drawn as a map
</sign>
<sign to="index.md" title="Back" side="left" />
</signpost>
```

- **`<monument>`**: a few giant words; `/` begins a new line. They are the page's `#`
  heading, so write no other. `shift` moves each line to the right, in letter heights;
  `lower` keeps small letters. The body stands above the words. One per page, on a slide of
  its own; 3–6 letters to a line look best.
- **`<waypoint>`**: one job or project. `name` (a `##` heading; `level="3"` for `###`),
  `role`, `from`, `to`, `place`; the body says what was done.
- **`<kit>`**: a list of `- Skill: years`. The more years, the heavier the word; the years
  show as a small figure. `unit="projects"` counts something else. Needs a typeface with many
  weights to show at its best (`heading-font`).
- **`<signpost>`** holds `<sign>`s: `to` (a page or URL), `title`, `time` (any text) and
  `side` (`right`, the default, or `left`: where it points). The body is one line.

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
  - Report: white boxes, softly raised, tinted by kind; grey arrows.
  - Paper: sketched by hand.
  - Research: thin black outlines, barely tinted, straight arrows, like a TikZ figure.
  - Backline: a wiring diagram: firmly outlined panels, arrows with square turns.
  - Sundry: soft rounded shapes in the topics' colours, no shadows.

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
  Mermaid. Shell sessions with output: `<terminal>`. Tickets in release notes, status
  pages or plans: `<jira>`. Two things to compare or pair up: `<left-right>`. Notes,
  tips and warnings: `<callout>`. Jargon: `<tooltip>`. Videos, designs, maps:
  `<embed>`. Questions: `<faq>`.
- **Reports and dashboards** (Report theme suits them): open with a `<stats>` row of 3–4
  headline numbers. Then use `<chart>` for trends and breakdowns, `<progress>` for
  goals and sprints, `<timeline>` for what happened and what's next, `<callout>` for
  risks and decisions, and a table for details.
- **Landing pages:** `<splash>` or a first `<hero>`, then `<features>`, a `<stats>`
  row, more `<hero>` bands (one `tone="accent"` call to action near the end), and a `<faq>`.
- **Talks and briefings:** `slideshow: true` on that page (§4).
- **Portfolios:** the `alpine` theme with `menu: top` in `index.yaml`, and a first page with
  `slideshow`, `scroll`, `trail`, `scenery: snow, python` and `transition: parallax`:
  a `<monument>`, one `<waypoint>` a slide with a `landmark` that says something about it, a
  `<kit>`, a `<signpost>` to the case studies, contact last. `sample-portfolio/` is one.
- **Large sites:** `search: true` in `index.yaml`, and a `<search-box>` on the home page.
- **Website:** put the landing page first in `nav`, group pages into sections of 3–8,
  set `icon`, `theme`, `accent` (and `change-theme: true` if readers may switch themes)
  once at the top of `index.yaml`, and link between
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
    or `minimal` (internal docs);
  - no picture, but something to look at: `waves` (calm, suits anything), `contours`
    (guides, roadmaps), `mosaic` (design), `pipes` (pipelines, integrations), `circuitry`
    (hardware, performance);
  - the documentation of software: `workbench` (show the code), `launchpad` (an index of the
    sections) or `blueprint` (the layers of a system);
  - with one of the newer themes, its own flavors suit it best: SuperGlass `fluted` or
    `prism`; Neumorphic `soft` (a small icon) or `controls`; Neobrutalist `brutal`
    (a bold flat drawing) or `bento`; Retro `vapor`, `window` or `arcade`; Editorial
    `magazine` (a tall picture), `swiss` or `broadsheet` (a wide picture and 2–3
    paragraphs); Backline
    `backline` (3–5 features of one or two words each, as they label the knobs);
    Sundry `sundry` (3–7 features of one or two words each, the notebook's index tabs, and an
    optional picture with a transparent background).
- Prefer tables for comparisons of more than 4 items, and cards for 2–4. Always give
  code blocks a language. Keep paragraphs short, because the column is ~760px (wider on big screens).
- Images: SVG or optimised PNG/JPG next to the `.md`, referenced relatively, with alt
  text.
- Don't use raw HTML. It shows as text.

## 9. Offline / internal servers (no CDN access)

Only two things are fetched from outside, both from `cdn.jsdelivr.net`:

| Library | Used for | Without it |
|---|---|---|
| Lucide icons `lucide-static@1` | header `icon:`; `icon=` on flowchart nodes, stats, timeline events and features | the "M" letter stays; the others show no icon |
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
  fall back to `data:` links, which need `style-src data:`. These are then refused: some
  flowchart layout, `<cards columns>`, a `<left-right ratio>`, table column alignment,
  and a splash's own `color=` / `![background](#hex)` colour. Splash pictures still show.
- `img-src data:` for embedded pictures (`--embed`).
- The CDN host in `script-src`, `img-src` and `connect-src`, unless the libraries are
  local.
- `frame-src` for the sites `<embed>` shows (e.g. `https://www.youtube-nocookie.com
  https://www.figma.com`). An embed that is refused still has its "Open on …" link.
  Charts, stats, progress, timelines and search need nothing extra: they draw with SVG
  attributes and classes, and search fetches only the site's own pages
  (`connect-src 'self'`).

## 10. Building and embedding (optional, needs Python 3.8+ and the source folder)

| Command | Result |
|---|---|
| `python build.py` | `dist/index.html`: opens the website `index.yaml` beside it, or `README.md` if there is none |
| `python build.py --site docs/index.yaml` | a different website index |
| `python build.py --file notes.md` | one document only, no website |
| `python build.py --embed docs --site docs/index.yaml` | the site's `.md`, `.yaml` and images go **inside** the HTML. One file, works even from `file://`. |
| `python build.py --demo` | the viewer with its sample website (`samples/`) inside |
| `--theme`, `--accent`, `--icons-url`, `--mermaid-url`, `--out DIR`, `--name FILE`, `--gzip` | as named |

`--embed` can be repeated, for several files or folders. Content changes don't need a
rebuild unless the content is embedded.

**The source folder.** Run `build.py` from its top level, where these sit side by side:

| Path | Holds |
|---|---|
| `index.html` | the unbuilt page. Served over HTTP, it works as it is and opens the sample website. |
| `js/`, `tags/`, `themes/` | the viewer's code: core scripts, custom tags, theme stylesheets |
| `samples/` | the sample website, with a working page for almost every tag and splash flavor: `samples/index.yaml` lists them |
| `build.py` | writes `dist/index.html`, and a copy of this guide beside it |
| `README.md`, `tags/README.md` | notes for people changing the viewer: adding a theme or a tag |

## 11. Self-check before delivering (when you can't see the result)

- [ ] Every block tag's open and close lines are on their own lines, none indented 4+
      spaces. Every opening tag is on a single line, one tag per line. Every tag is closed.
- [ ] Attribute values are quoted. Colour, theme and accent names come from the lists
      above. Icon names exist on lucide.dev.
- [ ] No raw HTML (except the inline `<kbd>`, `<sub>`, `<sup>`, `<mark>` … of §4).
      Every code fence names its language. Mermaid blocks use ` ```mermaid `.
- [ ] Chart data has the label in the first column and numbers in the others. One-line
      tags (`<stat … />`, `<progress … />`, `<embed … />`, `<tooltip>`) stay on one line.
- [ ] In flowcharts, there's a blank line before a node's footer `---`, and every arrow
      names existing nodes.
- [ ] Each page has one `#` title. Links between pages are relative `.md` paths that
      exist. `#anchors` match the heading-id rule (§4).
- [ ] In a slideshow, every `---` between slides has a blank line above it, and `<slide />`
      is the first line of its slide.
- [ ] `index.yaml`: the home page is first, paths are relative to the index, and titles
      with special characters are quoted.
- [ ] Served over HTTP, unless built with `--embed`. Offline deployments set
      `data-icons-url`/`data-mermaid-url`.
- [ ] Problems show in the browser console with the prefix `[mdview]` (unknown colour,
      bad arrow, missing icon, bad theme).
