---
theme: neumorphic
accent: cloud
icon: cloud
---

<splash soft height="full">
![A cloud in front of the sun](../../../media/soft-cloud.svg)

<pill blue>Neumorphic · 1 of 2</pill>

# Softly *made*

> Everything pressed from the same clay.

Nothing here has a border. The picture sits in a raised disc, the title is embossed, and
soft shapes float around the edges, all moulded from the page's own colour.

- Raised
- Pressed
- Quiet

[See the markup](#how-it-is-written) [Next: a control panel](controls.md)
</splash>

## How it is written

The `soft` flavor moulds the whole splash from the page's colour. A picture alone in a
paragraph goes into the raised disc at the top:

```markdown
<splash soft height="full">
![A cloud in front of the sun](media/soft-cloud.svg)

<pill blue>Neumorphic · 1 of 2</pill>

# Softly *made*

> Everything pressed from the same clay.

Nothing here has a border. ...

- Raised
- Pressed
- Quiet

[See the markup](#how-it-is-written) [Next: a control panel](controls.md)
</splash>
```

Without a picture, the disc holds a glowing bead of the accent colour:

<splash soft>
## No picture

> A bead of colour in a raised disc.
</splash>

## The Neumorphic theme

This page asks for the **Neumorphic** theme in its front matter:

```yaml
---
theme: neumorphic
accent: cloud
---
```

Neumorphic shapes everything out of one soft colour, lit from the top left. Parts stand
out by their light and shadow, not by borders or colour. That makes the page calm and
tactile, and a little less sharp than the other themes, on purpose.

- **Raised:** the header, the panels, the page, buttons, cards and pictures.
- **Pressed:** "On this page", the current page in the page panel, code, tables and an
  open reveal.
- **Embossed:** headings carry a soft light and shadow.

Each accent tints the whole material, not just the links:

| Accent | Material |
|---|---|
| Cloud | cool grey with a blue accent (the default) |
| Lavender | lilac grey with violet |
| Peach | warm sand with coral |
| Sage | grey green with green |
| Sand | beige with amber |
| Graphite | darker grey with slate |

In dark mode the material becomes dark charcoal, and the light and shadow are softer.
