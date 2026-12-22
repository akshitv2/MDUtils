---
theme: glass
accent: ocean
icon: rocket
---

<splash glass align="left" height="full" color="teal">
<pill teal>Glass gallery · 3 of 3</pill> <pill blue>v3.0</pill>

# Ship it *clear*

> A launch page on glass, the text on the left.

Install it, write a page, publish the folder. The pane holds everything a reader needs
to start.

```bash
python -m http.server 8000
```

- One file, no build
- Works offline
- Themes and dark mode

[Get started](#what-is-on-this-page) [Back to the first](frosted.md)

<cards columns="3">
<card title="Write">
Plain Markdown files, in any editor.
</card>
<card title="Arrange">
List the pages in `index.yaml`.
</card>
<card title="Publish">
Serve the folder, or open the one-file build.
</card>
</cards>
</splash>

## What is on this page

`align="left"` moves the pane to the left of the splash, with the orbs gathered beside
it. `color="teal"` gives this splash its own accent, so the orbs, the title's gradient
and the first button are teal, whatever the theme's accent is.

A code block in a splash sits on the pane too, ready to copy.

````markdown
<splash glass align="left" height="full" color="teal">
<pill teal>Glass gallery · 3 of 3</pill> <pill blue>v3.0</pill>

# Ship it *clear*

> A launch page on glass, the text on the left.

Install it, write a page, publish the folder. The pane holds everything a reader needs
to start.

```bash
python -m http.server 8000
```

- One file, no build
- Works offline
- Themes and dark mode

[Get started](#what-is-on-this-page) [Back to the first](frosted.md)

<cards columns="3">
...
</cards>
</splash>
````

## In other themes

The `glass` flavor is not tied to the Glass theme. In Default, Material or Paper it
brings its own soft wash of colour behind the orbs. In the Glass theme the page's own
mesh shows through instead. Switch themes from the palette menu to compare.
