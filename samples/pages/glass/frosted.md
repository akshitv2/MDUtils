---
theme: glass
accent: violet
icon: gem
---

<splash glass height="full">
<pill purple>Glass gallery · 1 of 3</pill>

# Frosted *glass*

> A pane of glass over drifting light.

The text sits on frosted glass. Glossy orbs in the accent's colours float slowly behind
it and blur softly through the pane.

- Light and dark
- Any accent
- Any theme

[See the markup](#how-it-is-written) [Next: over a picture](over-picture.md)

<cards columns="3">
<card title="Frosted">
The pane blurs whatever is behind it, so the text always reads.
</card>
<card title="Glossy">
Three orbs, lit from the top left, drift slowly behind the glass.
</card>
<card title="Calm">
With reduced motion turned on, the orbs stay still.
</card>
</cards>
</splash>

## How it is written

The `glass` flavor puts the splash's text on a pane of frosted glass. Its badge, title,
tagline, text, features and buttons all go on the pane. Cards go in a row under it.

```markdown
<splash glass height="full">
<pill purple>Glass gallery · 1 of 3</pill>

# Frosted *glass*

> A pane of glass over drifting light.

The text sits on frosted glass. Glossy orbs in the accent's colours float slowly behind
it and blur softly through the pane.

- Light and dark
- Any accent
- Any theme

[See the markup](#how-it-is-written) [Next: over a picture](over-picture.md)

<cards columns="3">
<card title="Frosted">
The pane blurs whatever is behind it, so the text always reads.
</card>
...
</cards>
</splash>
```

The orbs take the splash's accent, which is the theme's accent unless the splash sets
`color="..."`. Without a picture, the background is a soft wash of the same colours.

## The Glass theme

This page asks for the **Glass** theme in its front matter:

```yaml
---
theme: glass
accent: violet
---
```

It works the same way on any page. It also works with `?theme=glass` in the URL, or
from the palette menu at the top right. The theme:

- **Background:** the page sits on a soft mesh of colour, three or four large glows in
  the accent's hues.
- **Panels:** the header, the page panel, "On this page" and the page itself are panes
  of frosted glass floating over the mesh, each with a bright top edge.
- **Buttons:** the main buttons, the current tab and the logo are filled with the
  accent's gradient.
- **Code blocks:** dark smoked glass, also in light mode.

<cards columns="3">
<card title="Violet">
Violet, pink and blue glows. The default.
</card>
<card title="Ocean">
Sky blue, teal and indigo.
</card>
<card title="Sunset">
Orange, pink and gold.
</card>
<card title="Mint">
Green, cyan and lime.
</card>
<card title="Rose">
Rose, purple and peach.
</card>
<card title="Graphite">
Slate greys with a hint of indigo, for quieter pages.
</card>
</cards>

Try dark mode as well. The glows then burn through a deep night blue, and the panes turn
to smoked glass.

| Part | Light | Dark |
|---|---|---|
| Panels | white glass | smoked glass |
| Code | smoked glass | smoked glass |
| Buttons | accent gradient | lighter gradient |
