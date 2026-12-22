---
theme: neobrutalist
accent: acid
icon: layout-grid
---

<splash bento height="full">
<pill green>Neobrutalist · 2 of 2</pill>

# Bento *box*

> Every idea in its own box.

Each part of the splash gets its own tile: the title, the tagline, the text, the
features and the buttons. Each tile is a colour of the palette, outlined in ink.

- One idea per tile
- Five colours
- Hard shadows

[See the markup](#how-it-is-written) [Back to the start](brutal.md)
</splash>

## How it is written

The `bento` flavor turns every part into a tile and sets the tiles in a grid. Write the
splash as usual:

```markdown
<splash bento height="full">
<pill green>Neobrutalist · 2 of 2</pill>

# Bento *box*

> Every idea in its own box.

Each part of the splash gets its own tile: ...

- One idea per tile
- Five colours
- Hard shadows

[See the markup](#how-it-is-written) [Back to the start](brutal.md)
</splash>
```

- **Title:** the large tile at the top left. The pills sit on its corner like a sticker.
- **Picture:** a picture alone in a paragraph gets the tall tile on the right. Without
  one, a sunburst turns slowly there.
- **The rest:** the tagline, then the features, the text and the buttons side by side.
  If one is missing, the others share its room.

On a phone the tiles stack in two columns.

<splash bento>
![A notebook and a pencil](../../../media/notebook-art.svg)

## With a *picture*

> The picture takes the tall tile.

Same markup, with a picture line at the top.

[Back to the start](brutal.md)
</splash>
