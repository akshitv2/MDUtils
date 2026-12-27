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

Fourteen themes come with the viewer:

- **Default**: clean and crisp.
- **Material**: soft and rounded, after Material You.
- **Glass**: frosted panes over a mesh of colour.
- **SuperGlass**: almost clear, very thin glass over a vivid, drifting mesh of colour.
- **Neumorphic**: everything moulded from one soft colour, raised or pressed.
- **Neobrutalist**: thick ink outlines, hard shadows and a palette of loud colours.
- **Retro**: vaporwave and Y2K, with bevelled windows over a sunset grid.
- **Editorial**: a Swiss magazine, with serif type, rules and one spot colour.
- **Report**: a plain team-wiki page, styled after Confluence, for reports.
- **Paper**: a book page on a writing desk, in a book face with ink accents.
- **Research**: a typeset research paper, after LaTeX, with an abstract and numbered sections.
- **Backline**: a guitar amplifier, with a brushed panel, knobs, lamps and grille cloth.
- **Sundry**: a tabbed notebook, with a colour for each topic of the site.
- **Alpine**: a mountain map on a winter morning, and the same slope by moonlight.

To see them at work:

- the **Example pages** are whole documents, each in the theme that suits it: a
  [status report](../examples/status-report.md) in Report, a
  [field journal](../examples/field-journal.md) in Paper and a
  [research paper](../examples/research-paper.md) in Research;
- the **Splash gallery** has opening screens made for [Glass](../splash/glass/frosted.md),
  [SuperGlass](../splash/superglass/fluted.md), [Neumorphic](../splash/neumorphic/soft.md),
  [Neobrutalist](../splash/neobrutalist/brutal.md), [Retro](../splash/retro/vapor.md),
  [Editorial](../splash/editorial/magazine.md), [Backline](../splash/backline/amplifier.md) and
  [Sundry](../splash/sundry/notebook.md).

Each also has a dark version, switched with the moon button.

## Accents

The default theme has eleven accents, Material seven, and the others six each.
In Neobrutalist an accent is a whole palette of five colours, and in Retro a trio. Try one from the URL: `?accent=violet`, or with a theme, `?theme=retro&accent=outrun`.

## Per page

A page can choose its own theme in its front matter:

```yaml
---
theme: paper
accent: forest
---
```

The page then opens in that theme whatever the reader picked elsewhere, as the
[field journal](../examples/field-journal.md) does. The other pages go back to the reader's
own choice. Parameters in the URL still win.
