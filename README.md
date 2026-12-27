# Markdown Viewer

A web page that renders a Markdown file, with the document's headings listed beside
it. It is plain HTML, CSS and JavaScript, with no npm, no build step and no
third-party libraries. To hand it on as one file, see [One-file build](#one-file-build).
`AI-GUIDE.md` is a compact reference for AI agents (and people) that deploy it or write
pages for it; the build copies it next to the page.

## Running it

Browsers do not let a page opened from disk (`file://`) read other files, so serve the
folder:

```
python -m http.server 8000
```

Then open <http://localhost:8000/>. On localhost the Markdown and `index.yaml` files are
never cached, so a refresh always shows your latest edits. Opened from disk, the page still works with
**Open file** (which shows when no website is open).

There are two sample websites: the guide, which opens by default, and a portfolio that
scrolls sideways through a winter landscape,
<http://localhost:8000/?site=sample-portfolio/index.yaml>. The portfolio's owner is made up.

## One-file build

`build.py` packs the viewer into a single minified page, `dist/index.html`: every
script, theme and tag stylesheet goes inside it. Copy that one file next to your
Markdown and serve the folder; nothing else is needed. It needs Python 3.8 or later and
nothing else (no packages, no npm). Run it again after changing the viewer.

```
python build.py                          # the viewer; opens the website index.yaml next to it
                                         # (README.md when there is no index.yaml)
python build.py --site docs/index.yaml   # opens the website docs/index.yaml by default
python build.py --file notes.md          # opens notes.md by default (no website)
python build.py --embed docs --site docs/index.yaml
                                         # docs/ goes inside the page too
python build.py --demo                   # the viewer with its sample website inside
```

| Option | |
|--------|-|
| `--site PATH`, `--file PATH` | what the page opens by default (its `data-site` / `data-file`); the URL's `?site=`, `?file=` and `?page=` still work |
| `--embed PATH` | a file or folder to carry inside the page (repeatable): Markdown, YAML, text, SVG and pictures. A page with its website inside works even opened straight from disk, with no server. |
| `--demo` | `--embed samples`, opening the sample website |
| `--theme NAME`, `--accent NAME` | the default theme and accent |
| `--icons-url URL`, `--mermaid-url URL` | local copies of Lucide icons and Mermaid instead of the CDN (`data-icons-url`, `data-mermaid-url` on `<html>`); see `AI-GUIDE.md` §9 |
| `--out DIR`, `--name FILE` | where to write (default `dist/index.html`) |
| `--gzip` | also write `index.html.gz` for servers that send precompressed files |
| `--no-minify` | keep the code readable, to debug the build |
| `--no-check` | skip the checks below |

It prints what went in and how big the page is (about 835 KB, 193 KB gzipped, for the
viewer alone). Minifying removes comments and needless whitespace, and leaves strings,
template literals and regular expressions as written. Every script is checked before
anything is written: its tokens must match the original's, and `node --check` must
accept it when Node is installed. If a check fails, the build stops and writes nothing.

Stylesheets and embedded files are served to the page from inside it, so the viewer's
code works the same in both forms: stylesheets go in as `<style>` elements, embedded
pictures as `data:` URLs, and other files through `fetch()`. No `blob:` URLs are used,
so a Content-Security-Policy that blocks them (`blocked:csp`) does not matter. The page
needs `'unsafe-inline'` for scripts. With inline styles also allowed, everything works.
Without them, stylesheets load as `data:` links (`style-src` needs `data:`), but some
flowchart layout and a splash's own colour (`color=`, `![background](#hex)`) are refused;
splash pictures still show. Lucide icons and Mermaid
still come from their CDN and need a connection.

## Websites

The viewer shows a whole website of Markdown files, described by one index file:

```yaml
site_name: Personal notes
theme: paper                      # any other key: front matter for every page

nav:
  Home: index.md                    # a page: its title, then its path
  Cooking:                          # a section: its pages, indented under it
    Learning progression: cooking/progression.md
    Recipes:                        # sections nest
      Scrambled eggs: cooking/recipes/eggs.md
  "Chop Suey!": tabs/chop-suey.md   # quote titles with special characters
```

Paths are relative to the index file. The MkDocs list style (`- Home: index.md`) works
too; `js/site.js` describes the format in full.

- The header shows `site_name`; the browser tab shows "Page · Site".
- The pages are listed in a panel at the far left, in the index's order. Sections fold
  open and shut; the one holding the page you are reading opens by itself, and that page
  is highlighted. The page itself comes next, and its own headings are in a column on the
  right, under "On this page" (`toc: left` moves them between the panel and the page).
- The button at the left of the header hides the panel, and the one that takes its place
  shows it again. The choice is remembered.
- Clicking a page, or a link to one in the text, loads it in place: the panel keeps its
  state, and Back and Forward work.
- The home page (no `?page=`) is the first page listed (`Home: index.md` above). The
  **Home** button at the top right and the site name in the header lead to it.
- Other top-level keys of the index (`theme`, `accent`, `toc`, `icon`, any front-matter
  key) apply to every page, as if each page had them in its front matter. They can also
  be grouped under `defaults:`. Strongest first: the URL, the page's own front matter,
  the index.
- A website shows only its own pages, so **Open file** is replaced by **Home**.
- Below 1100px wide, the panel and the headings share the drawer behind the menu button.
- `menu: top` puts the pages in the header instead: a row of links, with sections as small
  menus. The panel, the Home button, the file's name and the version go. It suits a site of
  a few pages.

| URL                                          | Shows                                   |
|----------------------------------------------|-----------------------------------------|
| `index.html`                                 | the website in `data-site`: `samples/index.yaml` |
| `index.html?site=notes/index.yaml`           | another website, relative to `index.html` or a full URL |
| `index.html?site=notes/index.yaml&page=cooking/progression.md` | one of its pages, relative to the index |

The index and pages are fetched by the browser, so a website on another server must
allow it (GitHub Pages does).

## Choosing the document and theme

| URL                                   | Effect                                       |
|---------------------------------------|----------------------------------------------|
| `index.html?file=docs/guide.md`       | shows one file, without a website, relative to `index.html` |
| `index.html` without `data-site`      | shows `data-file`'s document: `samples/guide/writing-markdown.md` |
| `index.html?theme=paper`              | uses `themes/paper.css` (`paper-dark.css` in dark mode) |
| `index.html?theme=default-dark`       | opens the default theme in dark mode         |
| `index.html?accent=violet`            | uses the theme's violet accent colour        |
| `index.html?theme=paper&accent=ink`   | both together (and with `file=`, in any order) |

A document can also ask for them in its front matter (`theme: paper`, `accent: ink`; see
[Front matter](#front-matter)).

The palette button in the header opens a menu to pick the theme and its accent colour.
It only shows on documents whose front matter (or website index) has `change-theme: true`.
A picked theme sweeps in diagonally from the button's corner (an accent changes at once;
with reduced motion, or in a browser without view transitions, both are instant). A pick applies at once and is remembered in the browser, separately for each theme (so
going back to a theme brings back its accent). An accent the theme does not have is
ignored (the console lists the ones it has).

Where they come from, strongest first, separately for the theme and the accent:

1. the URL, `?theme=` / `?accent=`: for that visit only, not remembered, so a link
   always opens the same way;
2. the document's own front matter, `theme:` / `accent:`: for that document only;
3. on a website, the reader's pick in the menu, remembered for that website (while it has
   `change-theme: true`);
4. on a website, the index's `theme:` / `accent:`;
5. the reader's last pick anywhere, remembered;
6. `data-theme` / `data-accent` on `<html>` in `index.html`, then the theme's default.

A pick in the menu still changes the page straight away, whatever set it: it wins over
the page's own front matter until another document opens, and over the index's on every
page of the website, and updates `?theme=` / `?accent=` if
the URL has them, so a refresh keeps it.

| Theme | Accents |
|-------|---------|
| `default` | `sky` (default), `blue`, `indigo`, `violet`, `pink`, `red`, `orange`, `amber`, `green`, `teal`, `slate` |
| `material` | `indigo` (default), `violet`, `blue`, `teal`, `green`, `rose`, `orange`. Soft and rounded, after Material You: tonal fills instead of borders, pill-shaped buttons and links, large rounded corners, dark navy code blocks |
| `glass` | `violet` (default), `ocean`, `sunset`, `mint`, `rose`, `graphite`. Glassmorphism: frosted, translucent panes (header, page panel, headings, the page) floating over a soft mesh of the accent's colours; accent-gradient buttons, pill links and tabs, dark smoked-glass code blocks |
| `superglass` | `aurora` (default), `lagoon`, `candy`, `citrus`, `neon`, `ice`. Glass taken further: almost clear, very thin panes with lit edges over a vivid mesh of three colours per accent that drifts slowly; three-colour gradients on the logo, buttons, tabs and section rules |
| `neumorphic` | `cloud` (default), `lavender`, `peach`, `sage`, `sand`, `graphite`. Soft UI: everything moulded from one colour and lit from the top left, raised or pressed, with no borders; each accent tints the whole material |
| `neobrutalist` | `pop` (default), `primary`, `candy`, `acid`, `tropic`, `earth`. Flat and loud: thick ink outlines, hard shadows, a heavy grotesk; each accent is a palette of five strong colours set side by side (header, current page, section squares, quotes, tables, cards); cream outlines on black in dark mode |
| `retro` | `vapor` (default), `outrun`, `y2k`, `arcade`, `bubblegum`, `miami`. Vaporwave and Y2K: a sunset sky with a striped sun and a perspective grid floor (a starry night with scanlines in dark mode), bevelled windows with title bars, a taskbar header, WordArt headings, pixel-font labels |
| `editorial` | `red` (default), `cobalt`, `forest`, `ochre`, `magenta`, `ink`. Swiss / magazine: a book serif with a display serif for headings, rules instead of boxes, numbered sections, a drop cap, pull quotes, booktabs tables, one spot colour; a "night edition" in dark mode |
| `report` | `blue` (default), `teal`, `purple`, `green`, `orange`, `slate`. Styled after a Confluence page, for plain reports: a system sans-serif, navy text, a grey page tree, gridded tables with grey header cells, status lozenges for pills, raised cards, the expand section for `<reveal>` and a tab strip for `<choices>`. Prints cleanly |
| `paper` | `terracotta` (default), `ink`, `forest`, `plum`, `ochre`, `graphite`. A book page on a writing desk: a grained sheet with a stacked-paper shadow, a book serif with old-style figures, a brush stroke under the title, an italic standfirst and a drop cap, a hanging § for sections, a highlighter in the contents. Cards are index cards, pills rubber stamps, code a notepad with a margin line. Dark mode reads by lamplight |
| `research` | `blue` (default), `crimson`, `green`, `purple`, `teal`, `black`. A typeset research paper, after LaTeX's article class: a white sheet on a PDF reader's grey, a Roman serif, justified text with indented paragraphs, a centred title and an abstract, sections numbered 1, 1.1, 1.1.1, numbered figure captions, booktabs tables, [1] labels in the reference list. Conventions at the top of `themes/research.css` |
| `backline` | `sonic` (default), `surf`, `fiesta`, `butterscotch`, `shell`, `burgundy`. The front of a guitar amplifier: a brushed-aluminium page (a black panel in dark mode) under a black vinyl header with white piping, lettering in a narrow technical face, six strings under the title, a lit lamp beside the current page, code and tablature on a black panel, knobs for steps; the accents are guitar finishes |
| `sundry` | `indigo` (default), `teal`, `tomato`, `marigold`, `plum`, `slate`. A tabbed notebook for a website about many things: each top-level entry of the index gets one of twelve colours, shown as an index tab in the page panel, and its pages take that colour (their ribbon, section flags, list marks, tables and quotations) while links and buttons keep the accent; white sheets, soft humanist headings; the accents are the notebook's cover |
| `alpine` | `signal` (default), `glacier`, `lichen`, `larch`, `heather`. A mountain map on a winter morning: snow, navy ink and the red of a trail marker, large geometric headings, a ridge of peaks over the page; the same slope by moonlight in dark mode. Made to go with `scenery: snow` ([Scenery](#scenery)) |

Links from one Markdown file to another open in the viewer, and relative images resolve
against the Markdown file's folder.

While you scroll, the URL's `#hash` follows the section you are reading (without adding
history entries), so a refresh or a copied link opens at that section. A bar along the
bottom of the header shows how far down the document you are.

## Custom tags

Tags add syntax beyond Markdown. Each one lives in `tags/`; see `tags/README.md` for
the list and for how to add one.

| Tag | Example | Result |
|-----|---------|--------|
| `<pill>` | `<pill green>Done</pill>` | a coloured status label, like Confluence's status macro; 12 colours |
| `<reveal>` | `<reveal label="Show answer">…</reveal>` | content hidden behind a button until clicked |
| `<cards>` | `<cards columns="3"><card title="A">…</card></cards>` | boxes side by side, any number to a row |
| `<steps>` | `<steps><step title="Install">…</step></steps>` | a numbered sequence with bold numbers |
| `<choices>` | `<choices><choice label="HTTPS">…</choice></choices>` | versions of the same content behind tabs |
| `<terminal>` | `<terminal title="~/site">`, lines like `$ npm install` and their output, `</terminal>` | a terminal window: prompts and highlighted commands, grey output, red/yellow/green for errors, warnings and successes; a copy button that copies the commands only |
| `<jira>` | `<jira key="WEB-1" type="bug" status="In progress" title="…" />` | a small Jira ticket card: type icon, key, status lozenge, title, optional description (the body), priority, assignee and points, with Jira's blue bar |
| `<left-right>` | `<left-right><left>…</left><right>…</right></left-right>` | two pieces of content side by side (`ratio`, `align`, `divider`); one above the other on phones |
| `<callout>` | `<callout type="warning" title="Back up first">…</callout>`, or GitHub's `> [!NOTE]` | a note, tip, warning, danger, success … box with an icon; `collapse` folds it |
| `<tooltip>` | `<tooltip tip="Continuous integration">CI</tooltip>` | a dotted word that explains itself on hover, focus or tap. Also allowed inline: `<kbd>`, `<sub>`, `<sup>`, `<mark>`, `<ins>`, `<del>`, `<abbr title>` |
| `<chart>` | `<chart type="bar" title="Visits">` + a Markdown table, CSV or `label: value` lines `</chart>` | bar, horizontal bar, line, area, pie, donut and sparkline charts in the theme's colours, with values on hover and a clickable legend |
| `<stats>` | `<stats><stat value="$1.2M" label="Revenue" change="+12%" /></stats>` | headline numbers (KPIs) with a change arrow (`good="down"` for costs), optional sparkline and icon; they count up when seen |
| `<progress>` | `<progress value="72" label="Migration" />`, `type="ring"`, `segments="Done: 12, To do: 8"` | progress bars, rings and segmented bars |
| `<timeline>` | `<timeline><event date="Mar" title="Beta" status="current">…</event></timeline>` | dated events on a line: done, current, planned, blocked; `layout="alternate"` or `"horizontal"` |
| `<hero>` | `<hero eyebrow="New" image="art.svg">` + `# Title`, text, links as buttons `</hero>` | a landing-page band: title, pitch, buttons, picture; tones `soft`, `accent`, `dark` …. `<features>` / `<feature icon title>` lays out points with icons |
| `<faq>` | `<faq>` + `### Question` and its answer, … `</faq>` | questions that open to their answers, with "Expand all", a filter for long lists, and `#faq-…` links |
| `<embed>` | `<embed src="https://youtu.be/…" />`, `src="map:Paris"`, a Figma or Google Slides link, `video.mp4` | videos, maps, designs, slides or any page in a frame; other sites load only after a click |
| `<search-box>` | `<search-box placeholder="Search the docs" />` | a large search field in the page (see `search` below) |
| `<flowchart>` | `<flowchart><node-1 title="A">…</node-1><arrows>1 -> 2</arrows></flowchart>` | card-like nodes, laid out automatically and joined by arrows |
| `<splash>` | `<splash full>` + title, tagline, buttons `</splash>` at the start of a page | a showcase opening across the whole window, above the page and its headings; 32 flavors, among them `glass` (the text on frosted glass), scenes (`circuitry`, `pipes`, `waves`, `contours`, `mosaic`), three for software documentation (`workbench`, `launchpad`, `blueprint`) and a few made for each theme: `fluted`, `prism`, `soft`, `controls`, `brutal`, `bento`, `vapor`, `window`, `arcade`, `magazine`, `swiss`, `broadsheet`, `backline`, `sundry` (they work in any theme) |
| `<monument>` | `<monument text="John / Snow">…</monument>` | a few giant words, one below the other, to open a portfolio or a title slide; in a [landscape](#scenery) they stand in the snow |
| `<waypoint>` | `<waypoint name="Cairn" role="Tech lead" from="2022" to="now" place="Edinburgh">…</waypoint>` | a job or project in a CV |
| `<kit>` | `<kit>` + a list of `- Python: 14` `</kit>` | skills as running text: the longer somebody has used one, the heavier the word |
| `<signpost>` | `<signpost><sign to="work.md" title="My work" time="2 min">…</sign></signpost>` | links as the yellow signs of a mountain path |
| Mermaid | a code block marked ` ```mermaid ` | any [Mermaid](https://mermaid.js.org) diagram, in the theme's colours (front matter `beautiful-mermaid: true` gives them a polished, theme-made look); Mermaid loads from a CDN on pages that have one |

Block tags hold any Markdown, other tags included, so they nest (a card can hold
steps, choices or more cards).

## Front matter

A document can start with a YAML block of settings. It is not shown on the page.

```markdown
---
icon: rocket
---

# Launch notes
```

| Key    | Effect |
|--------|--------|
| `icon` | Replaces the "M" in the header with an icon from [Lucide](https://lucide.dev/icons). Use the name from the icon's Lucide page (`book-open`, `chef-hat`); `Book Open` and `bookOpen` work too. If the name is unknown, or the icon cannot be downloaded (offline), the "M" stays and the console says why. |
| `theme` | Shows the document in that theme (one listed in `themes/themes.js`, e.g. `paper`). `?theme=` in the URL wins. |
| `accent` | Uses that accent colour (one the theme has, e.g. `violet`). `?accent=` in the URL wins. |
| `toc` | `right` (default) or `left`: the side of the page the headings column ("On this page") is on. `scroll_spy`, `toc_position` and `toc_side` work too. The default for documents without it is `data-toc` on `<html>` in `index.html`. |
| `change-theme` | `true` shows the header's palette button, so readers can pick another theme and accent. Off by default: the page keeps its theme (`?theme=` and `?accent=` still work). Put it at the top of `index.yaml` for a whole website. |
| `search` | `true` adds a Search button to the header (and Ctrl K or `/`) that finds words across every page of the website and opens the page at that section; `page` searches only the page shown. Off by default. Pages are fetched only the first time a reader opens search, never when the site loads. Put it at the top of `index.yaml`. |
| `beautiful-mermaid` | `true` draws the page's Mermaid diagrams in a polished style that fits the theme: tinted cards coloured by shape, curved arrows, labels in pills, donut pies. Default draws crisp cards on a dotted canvas, Material tonal pills, Glass frosted boxes, SuperGlass clear glass, Neumorphic soft raised shapes, Neobrutalist outlined palette blocks, Retro bevelled boxes with stepped arrows, Editorial thin ink rules, Research thin black outlines, Backline outlined panels wired with square turns, Sundry soft shapes in its topics' colours, and Paper sketches them by hand. See `tags/README.md`. |
| `slideshow` | `true` shows the document one slide at a time, split at each `---`. `fit`, `align` and `transition` set the default for its slides. See [Slideshow](#slideshow). |
| `scroll`, `trail`, `scenery`, `scenery-time` | in a slideshow: scroll sideways through it, show a map of the slides, put a landscape behind them. See [Slideshow](#slideshow). |
| `menu` | `left` (default) or `top`: where a website's pages are listed. |
| `heading-font`, `body-font` | a typeface for the headings or the text: a font file (`media/jost.woff2`, relative to the page, or to `index.yaml` when that names it) or a family the reader has installed. |

On a website, keys at the top of `index.yaml` apply to every page; the page's own
front matter wins over them (see [Websites](#websites)).

Icons are loaded from the jsDelivr CDN (`lucide-static@1`), so they need a network
connection. Only top-level `key: value` lines are read; nested values and lists are
skipped.

### Custom code for front matter

After a document is shown, the page fires `mdview:documentchange` on `document`. Its
`detail` holds `meta` (the front matter as an object), `name`, `baseUrl` and
`element` (the rendered article). A script that handles a new key listens for that
event and reads its key from `meta`. `js/doc-icon.js` does this for `icon` and is the
example to copy; add the script to `index.html` before `js/app.js`.

## Slideshow

`slideshow: true` in the front matter shows a document one slide at a time. `---`, with a
blank line above it, starts the next slide; `***` still draws a line. A `---` inside a code
block, a quote, a list or a tag does not split.

```markdown
---
slideshow: true
---

# First slide

---

<slide align="center" background="#0f172a" />

## Second slide
```

A `<slide ... />` tag on a slide's first line sets that slide:

| Attribute | Values |
|-----------|--------|
| `fit` | `true` (default): content too tall for the slide is made smaller until it fits, never below half its size; past that the slide scrolls. `false`: it keeps its size and the slide scrolls. `fit:` in the front matter sets the default |
| `align` | `top` (default) or `center`: in the middle, with headings and text centred. `align:` in the front matter sets the default |
| `background` | a colour (any CSS colour, or `accent`), a CSS gradient, or a picture's path, relative to the document. Under text, a picture gets a shade; on a slide with nothing else it shows as it is |
| `text` | `light` or `dark`, for the text on that background. Without it, the background's brightness decides |
| `transition` | how the slide comes in: `slide` (default, from the side), `fade`, `wipe`, `vertical-wipe`, `clean-wipe`, `page-turn`, `vertical-page-turn`, `flip`, `middle-flip`, `cube-turn`, `unreveal`, `bounce`, `parallax`, `whiteout`, `dissolve`, `datamosh` or `none` ([what each does](AI-GUIDE.md#slideshow)). Going back plays it the other way round. `transition:` in the front matter sets the default. Readers who ask for reduced motion get none |
| `side` | `left` or `right`: the content keeps to that side of a wide screen |
| `name` | what the trail calls the slide. Without it, its first heading |
| `landmark` | what stands on it in the scenery (below) |

- **Moving:** the arrow keys, Space, Page Up / Down, Home / End, a swipe, or the buttons at
  the bottom right. On a slide that scrolls, the keys that go down scroll it first.
- **Full screen:** `F` or the last button. The header and the page panel hide.
- **Size:** a slide fills the window, and its content grows with it, so it reads the same on
  a laptop and on a projector.
- **URL:** it ends in the slide's number (`#slide-3`). Links to headings and search results
  open the slide they are on.
- **Printing,** or saving as a PDF, puts one slide on each 16:9 page.
- **Scrolling:** `scroll: true` in the front matter turns the deck into one long strip. The
  wheel, a trackpad, a drag or a finger moves along it, every transition follows the hand
  both ways, and the deck comes to rest on a slide.
- **Trail:** `trail: true` shows a winding line along the bottom instead of "3 / 12", with a
  stop for each slide to click.

### Scenery

`scenery: snow` draws a landscape behind all the slides, one long picture that the deck
travels along: mountains, a snowfield, falling snow. Nothing is downloaded for it.

```yaml
slideshow: true
scroll: true
trail: true
transition: parallax
scenery: snow, python          # the python goes along with the reader
scenery-time: dawn to night    # or one time for every slide, such as: morning
```

- **Time:** `scenery-time` takes one or two of `dawn`, `morning`, `noon`, `afternoon`,
  `evening`, `dusk` and `night`. In dark mode the whole deck is in one night. The text turns
  light or dark with the sky.
- **Extras,** after the scene's name: `python` (it takes the theme's accent, threads through
  the letters of a `<monument>` and coils into an @ on the last slide) and `heavy` (more snow).
- **Landmarks:** `<slide landmark="lighthouse" side="left" />` puts something on the snow
  beside the text: `cairn`, `containers`, `flags`, `lighthouse`, `pump`, `ropeteam`, `tent`
  or `turbines`. A number after the name moves it: `lighthouse 60` is 60% across.
- A slide with a `background` of its own covers the landscape. With reduced motion, nothing
  moves by itself.

`js/scenery.js` runs a scene and says at its top how to add one; `js/scenery-snow.js` is this
one.

`js/slideshow.js` does this and `js/slideshow.css` lays it out. The transitions are in
`js/slide-transitions.js`, which says at its top how to add one. A theme can set
`--slides-gap` (room round the slides), `--slides-inset` (room for a frame) and
`--slides-paper` (the page's colour, when it is not its `background-color`).

## Layout

```
index.html        page structure only, no styles
js/theme.js       picks the theme, accent and light/dark file, before the page draws
js/theme-menu.js  the header's theme and accent menu
js/markdown.js    Markdown → HTML renderer and front-matter reader, with an extension API
js/highlight.js   syntax highlighting for code blocks
js/icons.js       loads Lucide icons, for the header and for flowchart nodes
js/doc-icon.js    the front matter's `icon` key: the header icon
js/site.js        websites: reads the index file, builds the page panel
js/menu.js        the page list in the header, for `menu: top` (+ menu.css)
js/fonts.js       the document's own typefaces, `heading-font` and `body-font` (+ fonts.css)
js/slideshow.js   slideshows: the slides, their sizes, keys, scrolling and full screen (+ slideshow.css)
js/slide-transitions.js  how one slide gives way to the next: page turn, dissolve, datamosh …
js/scenery.js     a landscape behind the slides (+ scenery.css); js/scenery-snow.js is the scene "snow"
js/app.js         loads the page or website, renders it, builds the heading sidebar
themes/           <name>.css (light) + <name>-dark.css (dark); default is the default;
                  themes.js lists the themes and their accents
tags/             custom tags: one script (+ stylesheet) per tag, see tags/README.md
samples/          a sample website: index.yaml, guide/, tags/ (a page per tag), splash/ (a gallery),
                  examples/ (whole documents) and media/
sample-portfolio/ another one: the portfolio of a made-up tech lead, as a scrolling slideshow
build.py          packs all of the above into one file, dist/index.html
```

## Code blocks

Fenced code blocks are highlighted for the language named after the fence
(```` ```python ````). Each block gets a header with the language and a copy button.
The highlighter is `js/highlight.js`, written for this project; it knows JavaScript,
TypeScript, JSON, HTML, XML, CSS, Python, Shell, PowerShell, SQL, YAML, Markdown, Diff,
C, C++, C#, Java, Go and Rust. Other languages are shown as plain text. A language can
be added with `MDView.highlight.register(...)`; the format is described at the top of
`js/highlight.js`. Themes color the tokens through the `.tok-*` classes.

## Adding a theme

Themes come in pairs in `themes/`: `<name>.css` is the light version and
`<name>-dark.css` the dark one. The default theme is `default.css` +
`default-dark.css`.

To add one, copy `themes/default.css` to `themes/<name>.css`, edit it and open
`?theme=<name>`. For dark mode add `themes/<name>-dark.css`; it can `@import` the light
file and change only the palette, as `default-dark.css` does. Without a dark file the
light one is used in both modes. To make a theme the default, change `data-theme` in
`index.html` (and `data-accent` for its default accent). A theme owns all styling,
layout included; the class names it can style are listed at the top of `default.css`.
A theme can also start from another one with `@import` and change only its variables,
as `paper.css` and `report.css` do with `default.css`.

The content tags (callout, chart, stats, progress, timeline, hero, FAQ, embed, search)
draw their boxes from six variables, so a theme can restyle them all at once:
`--box-bg`, `--box-border` (a whole border, e.g. `1px solid var(--border)`),
`--box-radius`, `--box-shadow`, `--box-blur` (a `backdrop-filter` value, or `none`)
and `--box-fill` (a tint for tracks and placeholders). Each tag's stylesheet in `tags/`
also has a short per-theme section at its end for what the variables can't express.

To list it in the theme menu and give it accents, add it to `themes/themes.js`:

```js
paper: {
  label: 'Paper',                 // shown in the menu
  accent: 'terracotta',           // used until one is picked
  accents: { terracotta: 'Terracotta', forest: 'Forest', ink: 'Ink', plum: 'Plum' },
},
```

and give each accent its colours in the theme's CSS files (light and dark), with a rule
that sets the accent variables:

```css
[data-accent="forest"] { --accent: #2f7a4f; --accent-hover: #235f3c; --accent-text: #235f3c;
                         --accent-strong: #235f3c; --accent-soft: #dcefe2; --on-accent: #ffffff; }
```

The rule matches any element, not just `<html>`: the menu's swatches carry
`data-accent` too, and show their colour through `var(--accent)`. A theme that is not in
`themes.js` still opens with `?theme=`; it has no accents and is not in the menu.

The moon/sun button in the header switches between the light and dark file. It follows
the system setting until it is used, and then remembers the choice. `?theme=<name>-dark`
opens a theme in dark mode directly. The new mode spreads out from the button in a
growing circle (a view transition; the theme turns off the browser's own cross-fade for
`html.scheme-transition`). Browsers without view transitions, and readers who ask for
reduced motion, get an instant switch.

On screens narrower than 900px (1100px on a website, where the drawer also holds the
page panel) the default theme turns the heading sidebar into a drawer: the menu button
at the left of the header opens it, and tapping a heading or a page, the dimmed page or
Escape closes it. A website sets `html.has-site`, which the theme uses for its three
columns. A theme opts in to this by showing `.toc-toggle`;
the page sets `html.toc-open` while the drawer is open. Below 600px the header drops
the file name and version, and "Open file" becomes a folder icon ("Home", on a website,
a house).

The default theme shows *emphasis* in a top-level heading in the accent colour
(`# Markdown Viewer *Sample*`), and the paragraph right after the title as a larger
lead.
