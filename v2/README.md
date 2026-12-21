# Markdown Viewer

A web page that renders a Markdown file, with the document's headings listed on the
left. It is plain HTML, CSS and JavaScript, with no npm, no build step and no
third-party libraries.

## Running it

Browsers do not let a page opened from disk (`file://`) read other files, so serve the
folder:

```
python -m http.server 8000
```

Then open <http://localhost:8000/>. Opened from disk, the page still works with
**Open file** or by dropping a `.md` file on it.

## Choosing the document and theme

| URL                                   | Effect                                       |
|---------------------------------------|----------------------------------------------|
| `index.html`                          | shows `samples/sample.md` (set in `data-file`) |
| `index.html?file=docs/guide.md`       | shows another file, relative to `index.html` |
| `index.html?theme=paper`              | uses `themes/paper.css` (`paper-dark.css` in dark mode) |
| `index.html?theme=default-dark`       | opens the default theme in dark mode         |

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
| `<flowchart>` | `<flowchart><node-1 title="A">…</node-1><arrows>1 -> 2</arrows></flowchart>` | card-like nodes, laid out automatically and joined by arrows |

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

Icons are loaded from the jsDelivr CDN (`lucide-static@1`), so they need a network
connection. Only top-level `key: value` lines are read; nested values and lists are
skipped.

### Custom code for front matter

After a document is shown, the page fires `mdview:documentchange` on `document`. Its
`detail` holds `meta` (the front matter as an object), `name`, `baseUrl` and
`element` (the rendered article). A script that handles a new key listens for that
event and reads its key from `meta`. `js/doc-icon.js` does this for `icon` and is the
example to copy; add the script to `index.html` before `js/app.js`.

## Layout

```
index.html        page structure only, no styles
js/theme.js       loads the theme's light or dark file, before the page draws
js/markdown.js    Markdown → HTML renderer and front-matter reader, with an extension API
js/highlight.js   syntax highlighting for code blocks
js/icons.js       loads Lucide icons, for the header and for flowchart nodes
js/doc-icon.js    the front matter's `icon` key: the header icon
js/app.js         loads the file, renders it, builds the heading sidebar
themes/           <name>.css (light) + <name>-dark.css (dark); default is the default
tags/             custom tags: one script (+ stylesheet) per tag, see tags/README.md
samples/          sample document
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
`index.html`. A theme owns all styling, layout included; the class names it can style
are listed at the top of `default.css`.

The moon/sun button in the header switches between the light and dark file. It follows
the system setting until it is used, and then remembers the choice. `?theme=<name>-dark`
opens a theme in dark mode directly.

On screens narrower than 900px the default theme turns the heading sidebar into a
drawer: the menu button at the left of the header opens it, and tapping a heading,
the dimmed page or Escape closes it. A theme opts in to this by showing `.toc-toggle`;
the page sets `html.toc-open` while the drawer is open. Below 600px the header drops
the file name and version, and "Open file" becomes a folder icon.

The default theme shows *emphasis* in a top-level heading in the accent colour
(`# Markdown Viewer *Sample*`), and the paragraph right after the title as a larger
lead.
