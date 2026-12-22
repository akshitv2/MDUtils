---
theme: editorial
accent: red
icon: book-open
---

<splash magazine height="full">
![Terracotta arches against the sea](../../../media/arches.svg)

<pill red>The summer issue</pill>

# Margins

> The quiet art of *white space*

Why the best pages leave room to breathe, and how a few rules, one typeface and a
single spot colour do the rest.

- Grids that disappear
- A case for serifs
- The rule of one red

[Read the issue](#how-it-is-written) [Next: a Swiss poster](swiss.md)
</splash>

## How it is written

The `magazine` flavor sets the splash as a cover. The title is the masthead across the
top, the picture stands beside the cover lines, and a roundel sits on the picture's
corner.

```markdown
<splash magazine height="full">
![Terracotta arches against the sea](media/arches.svg)

<pill red>The summer issue</pill>

# Margins

> The quiet art of *white space*

Why the best pages leave room to breathe, ...

- Grids that disappear
- A case for serifs
- The rule of one red

[Read the issue](#how-it-is-written) [Next: a Swiss poster](swiss.md)
</splash>
```

- **The title** is the masthead: short names work best, like a magazine's.
- **The tagline** is the cover story, under a red kicker.
- **The features** become numbered cover lines.
- **No picture?** A large outlined numeral stands in its place.

## The Editorial theme

This page asks for the **Editorial** theme in its front matter:

```yaml
---
theme: editorial
accent: red
---
```

Editorial reads like a well-set magazine:

- **Type:** a book serif for reading, a high-contrast display serif for headings, a
  small grotesk in capitals for labels.
- **Rules instead of boxes:** a masthead rule under the header, rules between sections,
  a double rule under the title. There are no rounded corners and no shadows.
- **Numbers:** sections are numbered 01, 02, 03 in the spot colour, and "On this page"
  numbers them the same way.
- **Details:** an italic standfirst under the title, a drop cap, pull quotes, booktabs
  tables.

| Accent | Spot colour |
|---|---|
| Swiss red | the default |
| Cobalt | blue |
| Forest | green |
| Ochre | yellow ochre |
| Magenta | magenta |
| Ink | none: black and white only |

In dark mode it becomes the night edition: cream ink on near-black paper.
