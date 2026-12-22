---
theme: superglass
accent: aurora
icon: sparkles
---

<splash fluted height="full">
<pill purple>SuperGlass · 1 of 3</pill>

# Fluted *light*

> Reeded glass over a storm of colour.

Deep colours drift behind a sheet of fluted glass. Each reed catches the light on one
edge, and every so often a band of light sweeps across the whole sheet.

- Thin glass
- Bright colour
- Light text

[See the markup](#how-it-is-written) [Next: glass, stacked](prism.md)

<cards columns="3">
<card title="Reeded">
Upright reeds, each lit on its left edge and shaded towards the right.
</card>
<card title="Saturated">
Three deep blobs in the accent's three colours, drifting slowly.
</card>
<card title="Bright">
Light text, straight on the glass, with a soft shadow under it.
</card>
</cards>
</splash>

## How it is written

The `fluted` flavor puts light text straight onto reeded glass. The colours behind it
come from the accent, so they change with the accent menu.

```markdown
<splash fluted height="full">
<pill purple>SuperGlass · 1 of 3</pill>

# Fluted *light*

> Reeded glass over a storm of colour.

Deep colours drift behind a sheet of fluted glass. ...

- Thin glass
- Bright colour
- Light text

[See the markup](#how-it-is-written) [Next: glass, stacked](prism.md)

<cards columns="3">
...
</cards>
</splash>
```

Give it a picture, with `![background](...)` or `image="..."`, and the reeds go over the
picture instead. [Over a picture](fluted-photo.md) shows that.

## The SuperGlass theme

This page asks for the **SuperGlass** theme in its front matter:

```yaml
---
theme: superglass
accent: aurora
---
```

SuperGlass takes the Glass theme further: thinner, clearer glass, and much more colour
behind it.

- **Background:** five glows in the accent's three colours, and a few more that drift
  slowly across the page.
- **Panels:** the header, the page panel, "On this page" and the page are sheets of
  almost clear glass. Each has a bright edge on its top and left and a sheen in its
  corner.
- **Accents:** every accent has three colours. The logo, the main buttons, the current
  tab, the progress bar and the rule under each section use all three.
- **Code blocks:** dark smoked glass, in light mode too.

| Accent | Colours |
|---|---|
| Aurora | violet, pink and cyan (the default) |
| Lagoon | teal, blue and lime |
| Candy | pink, lilac and peach |
| Citrus | orange, yellow and pink |
| Neon | magenta, electric blue and green |
| Ice | pale blue, lilac and white |

Try dark mode: the glass turns to smoked glass, and the colour burns through it.
