---
theme: retro
accent: arcade
icon: gamepad-2
---

<splash arcade height="full">
# Pixel *quest*

> Insert coin to continue

A title screen from the arcade: stars over a city at night, a spinning coin and the
high score in the corner.

- Start game
- Options
- High scores

[Start](#how-it-is-written) [Back to the start](vapor.md)
</splash>

## How it is written

The `arcade` flavor is a pixel title screen. The title is stacked in arcade colours, and
the features become a menu with a blinking cursor on the first item.

```markdown
<splash arcade height="full">
# Pixel *quest*

> Insert coin to continue

A title screen from the arcade: ...

- Start game
- Options
- High scores

[Start](#how-it-is-written) [Back to the start](vapor.md)
</splash>
```

The title and the menu use a pixel font where one is installed, such as *Press Start
2P*, *Silkscreen* or *VT323*. Otherwise they use a plain monospace font. Nothing is
downloaded.
