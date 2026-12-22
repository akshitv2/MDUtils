---
theme: glass
accent: rose
icon: aperture
---

<splash glass height="full">
![background](../../media/prism.svg)

<pill pink>Glass gallery · 2 of 3</pill>

# Through the glass

> Any picture, softened behind a pane.

A busy, colourful picture is hard to read text on. Behind frosted glass it melts into
soft colour, and the text stays sharp.

[See the markup](#how-it-is-written) [Next: a launch page](launch.md)
</splash>

## How it is written

Give the `glass` flavor a picture, with `![background](...)` or `image="..."`, and the
pane goes over the picture instead of the orbs:

```markdown
<splash glass height="full">
![background](media/prism.svg)

<pill pink>Glass gallery · 2 of 3</pill>

# Through the glass

> Any picture, softened behind a pane.

A busy, colourful picture is hard to read text on. Behind frosted glass it melts into
soft colour, and the text stays sharp.

[See the markup](#how-it-is-written) [Next: a launch page](launch.md)
</splash>
```

- **Readability:** the pane is a little more opaque over a picture than over the orbs.
  Its text follows light and dark mode, so it does not depend on how light the picture
  is.
- **Busy pictures work too:** this one is all crisp shapes and strong colours. Compare
  the [poster](../splash/poster.md) flavor, which keeps a busy picture sharp and makes
  its title invert the colours instead.
- **Pictures that fit:** photos of light, water, leaves, crowds or city lights, and
  abstract art. The blur keeps their colours and loses their detail.

## A banner in the page

A splash that is not at the start of a page is shown in place, as a banner:

<splash glass height="auto">
![background](../../media/calm-dusk.svg)

## A pane over dusk

> The same glass, inside the page.

[Back to the top](#how-it-is-written)
</splash>
