---
icon: sparkles
---

<splash split>
![A document in the viewer](../../media/viewer.svg)

<pill purple>Custom tag</pill>

# Splash pages

> Open a page with something worth looking at.

A `<splash>` at the very start of a page spans the whole window, above the page and its
headings: a big title, a tagline, buttons and a picture.

- Five flavors
- Full or half height
- Any accent

[See the flavors](#flavors) [How to write one](#writing-one)
</splash>

## Writing one

Put the `<splash>` first on the page, before anything else (front matter aside). Inside
it, write ordinary Markdown; each part is recognised by what it is:

```markdown
<splash flavor="aurora" height="full">
![Logo](logo.svg)

<pill blue>v2.0 is out</pill>

# Notebook

> Write it down once, find it forever.

Plain Markdown files, a fast viewer and no build step.

- Works offline
- Themes and dark mode

[Get started](guide/install.md) [GitHub](https://github.com/)
</splash>
```

| You write | It becomes |
|-----------|------------|
| an image alone in a paragraph | the logo, above the title (in the split flavor, the picture beside the text) |
| `![background](picture.jpg)` or `![background](#1e1b4b)` | the background: a picture, or a colour |
| pills alone in a paragraph | a badge above the title |
| the first heading | the title, large |
| a blockquote | the tagline under the title |
| a bulleted list | features, as a row of ticked chips |
| a paragraph of nothing but links | buttons: the first filled, the others outlined |
| `<cards>` | feature cards, in a row under the rest |
| anything else | shown as written: text, code, other tags |

A splash anywhere else on a page is shown where it is, as a banner, like the examples
below.

## Attributes

| Attribute | Values |
|-----------|--------|
| `flavor` | `aurora` (default), `split`, `spotlight`, `minimal`, `image` |
| `height` | `half` (default: at least half the window), `full` (the whole window, with an arrow down to the page), `auto` (its content) |
| `align` | `center` (default) or `left` (the default for `split`) |
| `color` | its own accent: a pill colour (`pink`, `teal`, ...) or a `#hex` colour |
| `image` | the picture: the background of `image`, the side picture of `split` |

A value can also be written alone: `<splash spotlight full>`.

## Flavors

### Aurora

Soft glows in the accent colour drift behind a faint grid; the title runs through the
accent's colours. The default.

<splash aurora>
<pill green>Stable</pill>

# Aurora

> Soft light in your accent colour.

[Get started](#writing-one) [Attributes](#attributes)
</splash>

```markdown
<splash>
<pill green>Stable</pill>

# Aurora

> Soft light in your accent colour.

[Get started](#writing-one) [Attributes](#attributes)
</splash>
```

### Split

The text on the left and the picture on the right, glowing. This page opens with one.

### Spotlight

Dark, whatever the mode, with a beam of light from above and a grid beneath it.

<splash spotlight>
# Spotlight

> For a launch, a release, a big moment.

- Always dark
- Light text

[Read the release notes](#flavors) [Upgrade guide](#attributes)
</splash>

```markdown
<splash spotlight>
# Spotlight

> For a launch, a release, a big moment.

- Always dark
- Light text

[Read the release notes](#flavors) [Upgrade guide](#attributes)
</splash>
```

### Minimal

The page's own colours over a fine dot grid, with an accent rule over the title.

<splash minimal align="left">
# Minimal

> Quiet, and still a cut above a heading.

Fits reference documentation that only needs a clear start.

[Browse the reference](#attributes)
</splash>

```markdown
<splash minimal align="left">
# Minimal

> Quiet, and still a cut above a heading.

Fits reference documentation that only needs a clear start.

[Browse the reference](#attributes)
</splash>
```

### Image

A picture behind a dark veil, so the text stays readable.

<splash image>
![background](../../media/backdrop.svg)

# Image

> Your own picture, edge to edge.

[Explore](#flavors) [Learn more](#writing-one)
</splash>

```markdown
<splash image>
![background](media/backdrop.svg)

# Image

> Your own picture, edge to edge.

[Explore](#flavors) [Learn more](#writing-one)
</splash>
```

### Your own colours

`color` gives a splash its own accent, and `![background](#hex)` its own background; on a
dark background the text turns light.

<splash color="teal">
![background](#042f2e)

<pill teal>Any colour</pill>

# Teal on deep green

- `color="teal"`
- `![background](#042f2e)`

[Try it](#writing-one)
</splash>

```markdown
<splash color="teal">
![background](#042f2e)

<pill teal>Any colour</pill>

# Teal on deep green

- `color="teal"`
- `![background](#042f2e)`

[Try it](#writing-one)
</splash>
```

### With feature cards

`<cards>` inside a splash become a row of cards under the rest.

<splash color="indigo">
# Everything in one place

> Cards line up under the buttons.

[Start here](#writing-one)

<cards columns="3">
<card title="Fast">No build step: edit a file, refresh the page.</card>
<card title="Portable">Plain Markdown, readable anywhere.</card>
<card title="Yours">Themes, accents and custom tags.</card>
</cards>
</splash>

```markdown
<splash color="indigo">
# Everything in one place

> Cards line up under the buttons.

[Start here](#writing-one)

<cards columns="3">
<card title="Fast">No build step: edit a file, refresh the page.</card>
<card title="Portable">Plain Markdown, readable anywhere.</card>
<card title="Yours">Themes, accents and custom tags.</card>
</cards>
</splash>
```
