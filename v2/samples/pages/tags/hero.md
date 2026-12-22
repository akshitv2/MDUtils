---
icon: layout-template
---

<hero eyebrow="New: reports and dashboards" image="../../media/sticker-rocket.svg" alt="A rocket">
# Docs your team will *actually* read

Plain Markdown files, shown as a polished website. Charts, timelines and search
included; no build step, no npm.

[Get started](../guide/website.md) [See the charts](charts.md)
</hero>

## Hero bands

A `<hero>` opens a section of a landing page: a big title, a line or two, buttons and a
picture. The page above starts with one. Further down a page, it makes a banner.

```md
<hero eyebrow="New: reports and dashboards" image="../../media/sticker-rocket.svg">
# Docs your team will *actually* read

Plain Markdown files, shown as a polished website.

[Get started](../guide/website.md) [See the charts](charts.md)
</hero>
```

In the body, the first heading is the title (an *emphasised* word takes the accent), a
paragraph of nothing but links becomes buttons, and anything else is the text.

<hero tone="accent" layout="center" size="compact">
## Ready to move your docs?

Copy one folder, list your pages, done.

[Read the guide](../guide/website.md) [Browse the tags](callouts.md)
</hero>

<hero tone="dark" layout="left">
## Search every page

Set `search: true` in `index.yaml` and press <kbd>Ctrl</kbd> <kbd>K</kbd>.

<search-box placeholder="Try it: search for “chart”" />
</hero>

## Features

`<features>` lays out short points with icons, on their own or inside a hero:

<features columns="3">
<feature icon="zap" title="Fast">Pages are plain files: nothing to build, nothing to wait for.</feature>
<feature icon="palette" title="Themed">Ten themes, each in light and dark, with accent colours.</feature>
<feature icon="search" title="Searchable" href="../guide/search.md">Find any page, any section, as you type.</feature>
<feature icon="chart-column" title="Charts" href="charts.md">Bars, lines and pies from a table in the page.</feature>
<feature icon="shield-check" title="Private">Nothing is sent anywhere; embedded videos wait for a click.</feature>
<feature icon="printer" title="Printable">Reports print cleanly, without the navigation.</feature>
</features>

```md
<features columns="3">
<feature icon="zap" title="Fast">Pages are plain files.</feature>
<feature icon="search" title="Searchable" href="../guide/search.md">Find any page.</feature>
</features>
```

| `<hero>` attribute | Meaning |
|---|---|
| `title`, `eyebrow` | the title (or the first heading) and a small label above it |
| `image`, `alt`, `side` | a picture beside the text, on the `right` (default) or `left` |
| `background` | a picture behind the band, darkened |
| `layout` | `center` (default without a picture), `split`, `left` |
| `tone` | `soft` (default), `plain`, `accent`, `dark`, `outline` |
| `size` | `normal`, `large`, `compact` |
| `wide` | reaches past the text column on wide screens |

| `<features>` / `<feature>` | Meaning |
|---|---|
| `columns`, `style` | the grid: columns, and `cards` (default) or `plain` |
| `icon`, `title`, `href` | a [Lucide](https://lucide.dev/icons) icon, the heading, a link |
