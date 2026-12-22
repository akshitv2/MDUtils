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
| `index.html?accent=violet`            | uses the theme's violet accent colour        |
| `index.html?theme=paper&accent=ink`   | both together (and with `file=`, in any order) |

A document can also ask for them in its front matter (`theme: paper`, `accent: ink`; see
[Front matter](#front-matter)).

The palette button in the header opens a menu to pick the theme and its accent colour.
A pick applies at once and is remembered in the browser, separately for each theme (so
going back to a theme brings back its accent). An accent the theme does not have is
ignored (the console lists the ones it has).

Where they come from, strongest first, separately for the theme and the accent:

1. the URL, `?theme=` / `?accent=`: for that visit only, not remembered, so a link
   always opens the same way;
2. the document's front matter, `theme:` / `accent:`: for that document only;
3. the pick in the menu, remembered;
4. `data-theme` / `data-accent` on `<html>` in `index.html`, then the theme's default.

A pick in the menu still changes the page straight away, whatever set it: it wins over
the front matter until another document opens, and updates `?theme=` / `?accent=` if
the URL has them, so a refresh keeps it.

| Theme | Accents |
|-------|---------|
| `default` | `sky` (default), `blue`, `indigo`, `violet`, `pink`, `red`, `orange`, `amber`, `green`, `teal`, `slate` |
| `paper` | `terracotta` (default), `forest`, `ink`, `plum`. A placeholder theme for trying out theme switching: the default layout with a serif font and warm paper colours |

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
| `theme` | Shows the document in that theme (one listed in `themes/themes.js`, e.g. `paper`). `?theme=` in the URL wins. |
| `accent` | Uses that accent colour (one the theme has, e.g. `violet`). `?accent=` in the URL wins. |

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
js/theme.js       picks the theme, accent and light/dark file, before the page draws
js/theme-menu.js  the header's theme and accent menu
js/markdown.js    Markdown → HTML renderer and front-matter reader, with an extension API
js/highlight.js   syntax highlighting for code blocks
js/icons.js       loads Lucide icons, for the header and for flowchart nodes
js/doc-icon.js    the front matter's `icon` key: the header icon
js/app.js         loads the file, renders it, builds the heading sidebar
themes/           <name>.css (light) + <name>-dark.css (dark); default is the default;
                  themes.js lists the themes and their accents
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
`index.html` (and `data-accent` for its default accent). A theme owns all styling,
layout included; the class names it can style are listed at the top of `default.css`.
A theme can also start from another one with `@import` and change only its variables,
as the placeholder `paper.css` does.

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
opens a theme in dark mode directly.

On screens narrower than 900px the default theme turns the heading sidebar into a
drawer: the menu button at the left of the header opens it, and tapping a heading,
the dimmed page or Escape closes it. A theme opts in to this by showing `.toc-toggle`;
the page sets `html.toc-open` while the drawer is open. Below 600px the header drops
the file name and version, and "Open file" becomes a folder icon.

The default theme shows *emphasis* in a top-level heading in the accent colour
(`# Markdown Viewer *Sample*`), and the paragraph right after the title as a larger
lead.
