---
theme: neumorphic
accent: lavender
icon: sliders-horizontal
---

<splash controls height="full">
<pill purple>Neumorphic · 2 of 2</pill>

# Turn it *up*

> A control panel you almost want to touch.

Beside the text stands a soft panel: a dial that turns, a switch that flips, two round
buttons (one held down) and a slider that glides back and forth. They are drawn in CSS
and only for show.

- Dial
- Switch
- Slider

[See the markup](#how-it-is-written) [Back to the start](soft.md)
</splash>

## How it is written

The `controls` flavor puts the text on the left and the panel on the right. Write the
splash as usual. The panel is drawn for you, in the accent's colours.

```markdown
<splash controls height="full">
<pill purple>Neumorphic · 2 of 2</pill>

# Turn it *up*

> A control panel you almost want to touch.

Beside the text stands a soft panel. ...

- Dial
- Switch
- Slider

[See the markup](#how-it-is-written) [Back to the start](soft.md)
</splash>
```

The panel grows and shrinks with the window. On a phone it moves above the text. With
reduced motion turned on, the controls stay still.

Both Neumorphic flavors work in every theme. Elsewhere, the light and shadow are worked
out from that theme's background colour.
