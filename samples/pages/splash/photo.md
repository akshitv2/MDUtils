---
icon: image
---

<splash photo height="full">
![Mountains at dawn](../../media/tall-photo.svg)

<pill pink>Splash gallery · 2 of 5</pill>

# Higher ground

> A tall picture takes half the page.

The photo runs edge to edge, top to bottom, cropped to fit; the text gets the other
half to itself.

[See the markup](#how-it-is-written) [Next: cover](cover.md)
</splash>

## How it is written

The `photo` flavor takes the first picture that stands alone in a paragraph (or
`image="..."`) and fills one half of the splash with it. `side="left"` puts it on the
left.

```markdown
<splash photo height="full">
![Mountains at dawn](media/tall-photo.svg)

<pill pink>Splash gallery · 2 of 5</pill>

# Higher ground

> A tall picture takes half the page.

The photo runs edge to edge, top to bottom, cropped to fit; the text gets the other
half to itself.

[See the markup](#how-it-is-written) [Next: cover](cover.md)
</splash>
```

## Photo on the left

<splash photo side="left" height="auto">
![Mountains at dawn](../../media/tall-photo.svg)

# Photo on the left

> `side="left"`

Portrait pictures suit this flavor best. A wide one works too, it is cropped at the sides.
</splash>

## Tips

- Use a portrait (tall) photo, at least 1000 pixels high, so it stays sharp at full height.
- The middle of the picture is kept when it is cropped: put the subject there.
- On phones the photo goes across the top, with the text under it.
