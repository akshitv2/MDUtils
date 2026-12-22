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

- Ten flavors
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
| `flavor` | `aurora` (default), `split`, `photo`, `cover`, `poster`, `solid`, `glass`, `spotlight`, `minimal`, `image`; and for the newer themes `fluted`, `prism`, `soft`, `controls`, `brutal`, `bento`, `vapor`, `window`, `arcade`, `magazine`, `swiss`, `broadsheet` |
| `height` | `half` (default: at least half the window), `full` (the whole window, with an arrow down to the page), `auto` (its content) |
| `align` | `center` or `left` (the default for `split`, `photo`, `cover` and most of the theme flavors) |
| `side` | `right` (default) or `left`: where the picture goes in `split`, `photo` and `brutal` |
| `text` | `cover` only: `auto` (default: measured from the picture), `light` or `dark` |
| `color` | its own accent: a pill colour (`pink`, `teal`, ...) or a `#hex` colour |
| `image` | the picture: the background of `image`, `cover`, `poster` and `glass`; the side picture of `split` and `photo` |

A flavor, height or align can also be written alone: `<splash spotlight full>`.

The **Splash gallery** in the panel opens a page with each of the newer flavors at
full height: [text and a picture](../splash/side.md), [a half-page photo](../splash/photo.md),
[a calm cover picture](../splash/cover.md), [a busy poster](../splash/poster.md) and
[a solid colour](../splash/solid.md). The **Glass gallery** shows the `glass` flavor:
[over orbs](../glass/frosted.md), [over a picture](../glass/over-picture.md) and
[left-aligned, on a launch page](../glass/launch.md). The **Theme gallery** has the flavors
made for each of the newer themes; see [Made for a theme](#made-for-a-theme).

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

The text beside a picture, glowing; `side="left"` swaps them. This page opens with one.

### Photo, cover, poster and solid

A tall photo filling half the splash; a calm picture behind it all, with text that suits
it; a busy picture under one huge word; a solid colour with a picture in the middle.
Each has its own page in the **Splash gallery**.

### Glass

The text on a pane of frosted glass, over glossy orbs of the accent colours that drift
behind it. Give it a picture and the pane goes over the picture instead. The
[Glass gallery](../glass/frosted.md) has full-height examples.

<splash glass>
# Glass

> Frosted, glossy and calm.

- Light and dark
- Over orbs or a picture

[See the gallery](../glass/frosted.md) [Attributes](#attributes)
</splash>

```markdown
<splash glass>
# Glass

> Frosted, glossy and calm.

- Light and dark
- Over orbs or a picture

[See the gallery](../glass/frosted.md) [Attributes](#attributes)
</splash>
```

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

### Made for a theme

Twelve flavors are drawn for one of the newer themes. They work in every theme but fit
their own best. Each has a full-height page in the **Theme gallery**:

| Theme | Flavors |
|---|---|
| SuperGlass | [fluted](../themes/superglass/fluted.md) (reeded glass; also [over a picture](../themes/superglass/fluted-photo.md)), [prism](../themes/superglass/prism.md) (stacked glass cards) |
| Neumorphic | [soft](../themes/neumorphic/soft.md) (moulded and embossed), [controls](../themes/neumorphic/controls.md) (a soft control panel) |
| Neobrutalist | [brutal](../themes/neobrutalist/brutal.md) (stickers and a loud title), [bento](../themes/neobrutalist/bento.md) (coloured tiles) |
| Retro | [vapor](../themes/retro/vapor.md) (synthwave sunset), [window](../themes/retro/window.md) (a Y2K desktop), [arcade](../themes/retro/arcade.md) (a pixel title screen) |
| Editorial | [magazine](../themes/editorial/magazine.md) (a cover), [swiss](../themes/editorial/swiss.md) (a Swiss poster), [broadsheet](../themes/editorial/broadsheet.md) (a newspaper front page) |

They are written like any other splash, with the flavor's name:

```markdown
<splash bento full>
# Bento *box*

> Every idea in its own box.

- One idea per tile
- Five colours

[See the markup](#writing-one) [Back to the start](#splash-pages)
</splash>
```
