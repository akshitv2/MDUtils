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
**Open…** or by dropping a `.md` file on it.

## Choosing the document and theme

| URL                                   | Effect                                       |
|---------------------------------------|----------------------------------------------|
| `index.html`                          | shows `samples/sample.md` (set in `data-file`) |
| `index.html?file=docs/guide.md`       | shows another file, relative to `index.html` |
| `index.html?theme=dark`               | uses `themes/dark.css`                       |

Links from one Markdown file to another open in the viewer, and relative images resolve
against the Markdown file's folder.

## Layout

```
index.html        page structure only, no styles
js/theme.js       loads themes/<name>.css and sets light/dark, before the page draws
js/markdown.js    Markdown → HTML renderer, with an extension API
js/app.js         loads the file, renders it, builds the heading sidebar
themes/           one CSS file per theme; default.css is the default
tags/             custom tags (planned, see tags/README.md)
samples/          sample document
```

## Adding a theme

Copy `themes/default.css` to `themes/<name>.css`, edit it and open `?theme=<name>`.
To make it the default, change `data-theme` in `index.html`. A theme owns all styling,
layout included; the class names it can style are listed at the top of `default.css`.

The moon button in the header switches light and dark mode. It sets
`<html data-color-scheme="light|dark">`, follows the system setting until it is used,
and then remembers the choice. A theme supports dark mode by styling
`[data-color-scheme="dark"]`.

The default theme shows *emphasis* in a top-level heading in the accent colour
(`# Markdown Viewer *Sample*`), and the paragraph right after the title as a larger
lead.
