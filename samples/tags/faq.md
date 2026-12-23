---
icon: circle-help
---

# Questions and answers

A `<faq>` turns headings into questions that open to show their answers.

<faq open="first">
Everything you need to know about the viewer. Can't find it? Ask in `#docs`.

### How do I add a page?
Write a Markdown file and list it in `index.yaml`, under `nav:`. The path is relative
to the index file.

### Can I use my own theme?
Yes. Copy a theme from `themes/`, give it a new name, change its variables, and list it
in `themes/themes.js`.

### Does it work without a server?
The single-file build (`dist/index.html`) opens straight from disk for one document. A
website needs a server, even a simple one: `python -m http.server`.

### How do I turn on search?
Add `search: true` to the front matter in `index.yaml`. The pages are only read the
first time a reader opens search.

### Can a page link to one of these answers?
Yes: each question has an id made from its text, so
[#faq-how-do-i-add-a-page](#faq-how-do-i-add-a-page) opens the first one.
</faq>

```md
<faq open="first">
### How do I add a page?
Write a Markdown file and list it in `index.yaml`.

### Can I use my own theme?
Yes. Copy a theme from `themes/` and change its variables.
</faq>
```

## A long list, with a filter

With eight questions or more, a box above the list narrows it as the reader types (or
`filter` turns it on for fewer). `numbered` numbers them, `single` keeps only one open.

<faq numbered single filter>
### What is front matter?
The block of `key: value` lines between `---` lines at the top of a page.

### Which icons can I use?
Any [Lucide](https://lucide.dev/icons) icon, by its name.

### Can I print a page?
Yes. The navigation is left out, and charts and stats print with their final values.

### How big is the single-file build?
About half a megabyte, or a little over 100 KB compressed.

### Does it send anything to other sites?
Icons come from a CDN unless you host them, and embedded videos load only when clicked.
</faq>

| Attribute | Meaning |
|---|---|
| `open` | `first`, `all` or `none` (default) |
| `single` | opening one closes the others |
| `toggle` | the "Expand all" button: shown for 4 questions or more; `toggle=false` hides it |
| `filter` | a box that narrows the list (default: 8 questions or more) |
| `numbered` | numbers the questions |
