---
theme: superglass
accent: lagoon
icon: layers
---

<splash prism height="full">
<pill blue>SuperGlass · 2 of 3</pill>

# Glass, *stacked*

> Clear cards floating in colour.

Thin glass cards hang in space beside the text, tilted towards you. Glossy orbs float
behind them, and their colour throws through the glass.

- Almost clear
- Lit edges
- Floating

[Get started](#how-it-is-written) [Next: over a picture](fluted-photo.md)
</splash>

## How it is written

The `prism` flavor puts the text on the left and a stack of glass cards on the right.

```markdown
<splash prism height="full">
<pill blue>SuperGlass · 2 of 3</pill>

# Glass, *stacked*

> Clear cards floating in colour.

Thin glass cards hang in space beside the text, tilted towards you. ...

- Almost clear
- Lit edges
- Floating

[Get started](#how-it-is-written) [Next: over a picture](fluted-photo.md)
</splash>
```

A picture alone in a paragraph, or `image="..."`, goes onto the front card:

```markdown
<splash prism>
![A document in the viewer](media/viewer.svg)

# Glass, *stacked*
</splash>
```

<splash prism>
![A document in the viewer](../../../media/viewer.svg)

## With a picture

> On the front card, tilted towards you.

[How it is written](#how-it-is-written)
</splash>

`align="center"` puts the text in the middle, with the cards behind it at the edge.
