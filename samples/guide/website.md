---
icon: map
---

# Making a website

A website is a folder of Markdown files plus an index file that lists them.

## The index file

```yaml
site_name: Personal notes

nav:
  Home: index.md                      # a page: its title, then its path
  Cooking:                            # a section: its title, then its pages, indented
    Learning progression: cooking/progression.md
    Recipes:                          # sections can hold sections
      Scrambled eggs: cooking/recipes/eggs.md
  "Chop Suey!": guitar/chop-suey.md   # quote a title with special characters
  Elsewhere: https://example.com/     # a link to another site
```

- `site_name` is shown in the header, and after the page's title in the browser tab.
- `nav` lists the pages in the order they appear in the panel. Paths are relative to
  the index file.
- The first page listed is the home page, shown when no page is named. **Home** at the
  top right and the site's name lead to it.
- A section holding only one page with the same name (`Habits:` with just
  `Habits: habits.md` under it) is shown as that page.

## Front matter for every page

Any other key at the top of the index is front matter for every page:

```yaml
site_name: Personal notes
theme: paper        # every page in the Paper theme...
accent: ink
toc: left           # ...with its headings on the left
icon: notebook

nav:
  ...
```

A page's own front matter wins over the index's, and `?theme=` / `?accent=` in the URL
win over both. The keys can also be grouped under `defaults:`, indented.

| Key | Effect |
|-----|--------|
| `theme`, `accent` | the theme and accent colour |
| `toc` | `right` (default) or `left`: the side of the page its headings are on |
| `icon` | the header's icon, from [Lucide](https://lucide.dev/icons) |
| `menu` | `left` (default), or `top`: the pages in the header, for a site of a few pages |
| `heading-font`, `body-font` | a font file's path, or an installed family, for the headings or the text |
| `beautiful-mermaid` | `true`: polished Mermaid diagrams on every page ([see them](../tags/mermaid-beautiful.md)) |

The MkDocs style, with `- ` before each entry, works too:

```yaml
nav:
  - Home: index.md
  - Guide:
      - Install: guide/install.md
  - guide/faq.md       # without a title, the page is named after its file: "Faq"
```

## Opening it

| URL | Shows |
|-----|-------|
| `index.html` | the website named by `data-site` in `index.html` (this one) |
| `index.html?site=docs/index.yaml` | another website; the index can be on another server |
| `index.html?site=docs/index.yaml&page=guide/install.md` | one of its pages |
| `index.html?file=notes.md` | a single document, without a website (and with the **Open file** button, which a website does not have) |

The index and the pages are fetched by the browser, so a website on another server
must allow that (GitHub Pages does).

## Links between pages

Link to another page by its path, relative to the page you are writing:
`[Themes and accents](themes.md)` becomes [Themes and accents](themes.md). It opens in
place, like a pick in the panel. A link to a section works too:
[the page's headings](themes.md#accents).
