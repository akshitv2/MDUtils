---
icon: orbit
---

<splash solid height="full">
![A ringed planet](../../media/orbit.svg)

# Out of this world

> One colour, one picture, one message.

Splash gallery · 5 of 5

[See the markup](#how-it-is-written) [Back to the first](side.md)
</splash>

## How it is written

The `solid` flavor fills the splash with the accent colour, sets the first picture large
in the middle (it floats gently, over faint rings) and centres the text under it. Text
and buttons take the colour that reads on the accent.

```markdown
<splash solid height="full">
![A ringed planet](media/orbit.svg)

# Out of this world

> One colour, one picture, one message.

Splash gallery · 5 of 5

[See the markup](#how-it-is-written) [Back to the first](side.md)
</splash>
```

## Other colours

`color` picks another accent for the splash alone; `![background](#hex)` sets any
background colour (the text turns light on a dark one).

<splash solid color="teal" height="auto">
![A ringed planet](../../media/orbit.svg)

# Teal

> `color="teal"`
</splash>

<splash solid height="auto">
![A ringed planet](../../media/orbit.svg)

![background](#111827)

# Midnight

> `![background](#111827)`
</splash>

## Tips

- A picture with a transparent background, in light or white tones, stands out on any
  accent.
- Keep the text short: a title, a tagline, one or two buttons.
