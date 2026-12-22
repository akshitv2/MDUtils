---
theme: retro
accent: vapor
icon: sunset
---

<splash vapor height="full">
<pill pink>Retro · 1 of 3</pill>

# Neon *dreams*

> drive into the sunset

A striped sun sinks behind purple mountains. A neon grid rolls towards you under a sky
full of stars.

- Synthwave
- Chrome type
- Neon grid

[Press play](#how-it-is-written) [Next: a desktop window](window.md)
</splash>

## How it is written

The `vapor` flavor draws the whole scene. The title is set in chrome, and the tagline
in neon script.

```markdown
<splash vapor height="full">
<pill pink>Retro · 1 of 3</pill>

# Neon *dreams*

> drive into the sunset

A striped sun sinks behind purple mountains. ...

- Synthwave
- Chrome type
- Neon grid

[Press play](#how-it-is-written) [Next: a desktop window](window.md)
</splash>
```

The sun, the mountains and the grid take the accent's colours. Try **Outrun** or
**Miami** in the accent menu.

## The Retro theme

This page asks for the **Retro** theme in its front matter:

```yaml
---
theme: retro
accent: vapor
---
```

Retro mixes vaporwave with an old desktop:

- **Scenery:** a pastel sky, a striped sun sinking behind the horizon, and a pink grid
  floor in perspective. In dark mode the sky turns to night, with stars, scanlines and
  a glowing grid.
- **Windows:** the page, the page panel and "On this page" are bevelled windows. Each
  has a title bar in the accent's three colours, with buttons to minimise, maximise
  and close (for show).
- **Type:** headings in heavy italic with a rainbow "WordArt" gradient, labels in a
  pixel font where one is installed.
- **Details:** a taskbar for a header, bevelled buttons, a terminal window for code, a
  spreadsheet for tables, a dialog box for quotes.

| Accent | Colours |
|---|---|
| Vapor | pink, violet and cyan (the default) |
| Outrun | hot red, purple and amber |
| Y2K | blue, aqua and lime |
| Arcade | green, blue and yellow |
| Bubblegum | pink, lilac and ice blue |
| Miami | teal, pink and sunshine |
