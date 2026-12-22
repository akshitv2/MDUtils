---
icon: pen-tool
---

<splash split side="left" height="full">
![A notebook and a pencil](../../media/notebook-art.svg)

<pill purple>Splash gallery · 1 of 5</pill>

# Notes that draw you in

> Text on one side, a small picture on the other.

A logo or a simple drawing next to the words: friendly, and still all about the text.

- Picture left or right
- Any size of drawing
- Light and dark mode

[See the markup](#how-it-is-written) [Next: photo](photo.md)
</splash>

## How it is written

The `split` flavor puts the first picture that stands alone in a paragraph beside the
text. `side="left"` moves it to the left; without it, it goes to the right.

```markdown
<splash split side="left" height="full">
![A notebook and a pencil](media/notebook-art.svg)

<pill purple>Splash gallery · 1 of 5</pill>

# Notes that draw you in

> Text on one side, a small picture on the other.

A logo or a simple drawing next to the words: friendly, and still all about the text.

- Picture left or right
- Any size of drawing
- Light and dark mode

[See the markup](#how-it-is-written) [Next: photo](photo.md)
</splash>
```

## Picture on the right

The same, without `side` (shown here as a banner, as a splash is anywhere but the top):

<splash split height="auto">
![A notebook and a pencil](../../media/notebook-art.svg)

# Picture on the right

> The default side.

[Back to the top](#how-it-is-written)
</splash>

## Tips

- Pictures with a transparent background (SVG or PNG) look best: they float in the glow.
- Keep the drawing simple; the title should stay the first thing people read.
- On phones the picture moves above the text.
