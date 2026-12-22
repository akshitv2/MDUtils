---
icon: palette
---

# Themes and accents

The palette button in the header picks the theme and its accent colour. Your pick is
remembered and carries over to the other pages, except those that set a theme of their own
(see [Per page](#per-page)). A new theme sweeps in from the button's corner.

The button only shows when the front matter asks for it, with `change-theme: true`. This
site sets it once, at the top of its `index.yaml`. Without it, readers keep the theme you chose.

## Themes

Ten themes come with the viewer:

- **Default**: clean and crisp.
- **Material**: soft and rounded, after Material You.
- **Glass**: frosted panes over a mesh of colour (see the [Glass gallery](../glass/frosted.md)).
- **SuperGlass**: almost clear, very thin glass over a vivid, drifting mesh of colour.
- **Neumorphic**: everything moulded from one soft colour, raised or pressed.
- **Neobrutalist**: thick ink outlines, hard shadows and a palette of loud colours.
- **Retro**: vaporwave and Y2K, with bevelled windows over a sunset grid.
- **Editorial**: a Swiss magazine, with serif type, rules and one spot colour.
- **Report**: a plain team-wiki page, styled after Confluence, for reports.
- **Paper**: a book page on a writing desk, in a book face with ink accents.

The **Theme gallery** in the panel opens splash pages made for each of the newer themes:
[SuperGlass](../themes/superglass/fluted.md), [Neumorphic](../themes/neumorphic/soft.md),
[Neobrutalist](../themes/neobrutalist/brutal.md), [Retro](../themes/retro/vapor.md),
[Editorial](../themes/editorial/magazine.md), and pages showing off
[Report](../themes/report/status-report.md) and [Paper](../themes/paper/notebook.md).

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
