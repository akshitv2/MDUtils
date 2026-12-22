---
icon: palette
---

# Themes and accents

The palette button in the header picks the theme and its accent colour. Your pick is
remembered for every page of every website.

## Themes

Nine themes come with the viewer:

- **Default**: clean and crisp.
- **Material**: soft and rounded, after Material You.
- **Glass**: frosted panes over a mesh of colour (see the [Glass gallery](../glass/frosted.md)).
- **SuperGlass**: almost clear, very thin glass over a vivid, drifting mesh of colour.
- **Neumorphic**: everything moulded from one soft colour, raised or pressed.
- **Neobrutalist**: thick ink outlines, hard shadows and a palette of loud colours.
- **Retro**: vaporwave and Y2K, with bevelled windows over a sunset grid.
- **Editorial**: a Swiss magazine, with serif type, rules and one spot colour.
- **Paper**: a placeholder.

The **Theme gallery** in the panel opens splash pages made for each of the newer themes:
[SuperGlass](../themes/superglass/fluted.md), [Neumorphic](../themes/neumorphic/soft.md),
[Neobrutalist](../themes/neobrutalist/brutal.md), [Retro](../themes/retro/vapor.md) and
[Editorial](../themes/editorial/magazine.md).

Each also has a dark version, switched with the moon button.

## Accents

The default theme has eleven accents, Material seven, and Glass and the five newer themes
six each. In Neobrutalist an accent is a whole palette of five colours, and in Retro a
trio. Try one from the URL: `?accent=violet`, or with a theme, `?theme=retro&accent=outrun`.

## Per page

A page can choose its own theme in its front matter:

```yaml
---
theme: paper
accent: forest
---
```

[A page in another theme](paper.md) does that. Parameters in the URL still win.
