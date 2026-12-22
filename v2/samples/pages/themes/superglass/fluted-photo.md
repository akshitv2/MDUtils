---
theme: superglass
accent: candy
icon: aperture
---

<splash fluted height="full">
![background](../../../media/prism.svg)

<pill pink>SuperGlass · 3 of 3</pill>

# Through the *reeds*

> Any picture, broken into light.

Behind fluted glass a picture turns into upright strips of colour. The text sits on top
and reads on almost any picture.

[See the markup](#how-it-is-written) [Back to the start](fluted.md)
</splash>

## How it is written

Give the `fluted` flavor a picture, and the reeds go over the picture instead of the
drifting colour:

```markdown
<splash fluted height="full">
![background](media/prism.svg)

<pill pink>SuperGlass · 3 of 3</pill>

# Through the *reeds*

> Any picture, broken into light.

Behind fluted glass a picture turns into upright strips of colour. ...

[See the markup](#how-it-is-written) [Back to the start](fluted.md)
</splash>
```

`image="media/prism.svg"` does the same as the `![background](...)` line. The picture is
softened a little and darkened a little, so the light text stays readable. Colourful,
busy pictures suit it best.
