---
theme: retro
accent: y2k
icon: monitor
---

<splash window height="full">
<pill blue>Retro · 2 of 3</pill>

# Welcome *back*

> It's the year 2000 again.

Your page, in a window on a dotted pastel desktop. Another window waits behind it, a
dialog fills its progress bar, and the pointer wanders about.

- Bevelled buttons
- Title bars
- A taskbar

[OK](#how-it-is-written) [Next: arcade](arcade.md)
</splash>

## How it is written

The `window` flavor puts the splash's text in a window. The rest of the desktop is drawn
around it.

```markdown
<splash window height="full">
<pill blue>Retro · 2 of 3</pill>

# Welcome *back*

> It's the year 2000 again.

Your page, in a window on a dotted pastel desktop. ...

- Bevelled buttons
- Title bars
- A taskbar

[OK](#how-it-is-written) [Next: arcade](arcade.md)
</splash>
```

The features become ticked checkboxes, and the first button is the default button.
`align="left"` moves the window to the left of the desktop.

The window follows light and dark mode. In the Retro theme it uses the theme's own
window chrome, and in other themes a lilac one.
