---
theme: neobrutalist
accent: pop
icon: rocket
---

<splash brutal height="full">
![A rocket taking off](../../../media/sticker-rocket.svg)

<pill pink>Neobrutalist · 1 of 2</pill>

# Ship it *loud*

> No gradients. No blur. No apologies.

Flat, loud colour, thick ink outlines and hard shadows. Stickers are slapped on top,
and a band of stars runs along the bottom.

- Bold
- Flat
- Honest

[Launch](#how-it-is-written) [Next: bento](bento.md)
</splash>

## How it is written

The `brutal` flavor fills the splash with the palette's first colour. A picture alone in
a paragraph goes beside the text, on a tilted card:

```markdown
<splash brutal height="full">
![A rocket taking off](media/sticker-rocket.svg)

<pill pink>Neobrutalist · 1 of 2</pill>

# Ship it *loud*

> No gradients. No blur. No apologies.

Flat, loud colour, thick ink outlines and hard shadows. ...

- Bold
- Flat
- Honest

[Launch](#how-it-is-written) [Next: bento](bento.md)
</splash>
```

The `*emphasis*` in the title becomes a sticker. `color="..."` picks another background:

<splash brutal color="teal">
## Any *colour*

> color="teal" here.
</splash>

## The Neobrutalist theme

This page asks for the **Neobrutalist** theme in its front matter:

```yaml
---
theme: neobrutalist
accent: pop
---
```

Neobrutalist is flat and loud. Every box has a thick ink outline and a hard shadow,
corners are only slightly rounded, and colours sit right next to each other without
blending.

- **Palette:** each accent is a palette of five strong colours. The header, the current
  page, the section squares, quotes, tables and cards each take one.
- **Type:** a heavy grotesk for headings, a monospace for labels.
- **Buttons:** they lift on hover and press flat when clicked.
- **Dark mode:** the page turns black and the outlines and shadows turn cream. The
  colours stay bright.

| Accent | Palette |
|---|---|
| Pop | yellow, pink, blue, green, orange (the default) |
| Primary | yellow, red, blue, white |
| Candy | soft pastels |
| Acid | lime, hot pink, cyan, violet, orange |
| Tropic | mango, pink, turquoise, sky, tangerine |
| Earth | mustard, clay, sage, olive, terracotta |
