---
icon: sunset
---

<splash cover height="full">
![background](../../media/calm-dusk.svg)

<pill orange>Splash gallery · 3 of 5</pill>

# Quiet waters

> A calm picture behind everything.

Only the side with the text is shaded, so the picture keeps its colours where it matters.

[See the markup](#how-it-is-written) [Next: poster](poster.md)
</splash>

## How it is written

The `cover` flavor spreads `![background](...)` (or `image="..."`) across the whole
splash and shades it behind the text only. The viewer measures how light the picture is
where the text sits, and picks light or dark text to match.

```markdown
<splash cover height="full">
![background](media/calm-dusk.svg)

<pill orange>Splash gallery · 3 of 5</pill>

# Quiet waters

> A calm picture behind everything.

Only the side with the text is shaded, so the picture keeps its colours where it matters.

[See the markup](#how-it-is-written) [Next: poster](poster.md)
</splash>
```

## On a light picture

The same flavor over a pale picture: the text turns dark by itself.

<splash cover height="auto" align="center">
![background](../../media/mist.svg)

# Morning mist

> Dark text, measured from the picture.

[Back to the top](#how-it-is-written)
</splash>

## Attributes

| Attribute | Values |
|-----------|--------|
| `text` | `auto` (default: measured), `light` or `dark`, to choose yourself |
| `align` | `left` (default: shade on the left) or `center` (shade in the middle) |

## Tips

- Pick a calm picture, with space where the text goes: sky, water, a wall, a blur.
- A picture from another site can only be measured if that site allows it; otherwise
  the text stays light, on a dark shade. Set `text="dark"` for a light picture there.
