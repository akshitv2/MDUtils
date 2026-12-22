---
theme: editorial
accent: red
icon: newspaper
---

<splash broadsheet height="full">
<pill>Vol. I · No. 1</pill> <pill>Late edition</pill> <pill>Every page, free</pill>

# The Markdown Times

> Plain text finds its way to the front page

![An evening landscape](../../../media/backdrop.svg)

The words were written in plain text, with a few marks for headings, lists and links.
Nothing else was needed: the viewer took the file as it was and set it in type, in
columns, with a drop cap at the start, the way a newspaper would.

It has no build step and no tools. A single page opens any Markdown file, or a whole
website of them listed in one small index. Themes change its look entirely, from frosted
glass to an old desktop, and this one makes it a newspaper.

Readers can follow the headings in the margin, switch to the night edition, and pick
up where they left off. Writers can add tabs, steps, cards and flowcharts with a few
tags, and open the page with a splash like this one.

- Weather: clear
- Markets: plain text up
- Sport: see page 2

[Read on](#how-it-is-written) [Back to the cover](magazine.md)
</splash>

## How it is written

The `broadsheet` flavor sets the splash as a newspaper's front page:

```markdown
<splash broadsheet height="full">
<pill>Vol. I · No. 1</pill> <pill>Late edition</pill> <pill>Every page, free</pill>

# The Markdown Times

> Plain text finds its way to the front page

![An evening landscape](media/backdrop.svg)

The words were written in plain text, ...

- Weather: clear
- Markets: plain text up
- Sport: see page 2

[Read on](#how-it-is-written) [Back to the cover](magazine.md)
</splash>
```

- **The title** is the masthead, in blackletter where such a font is installed (Old
  English Text MT comes with Microsoft Office), else in a bold serif.
- **The pills** make the dateline between the rules.
- **The tagline** is the headline.
- **A picture** is printed in halftone across the page.
- **The text** runs in ruled columns with a drop cap.
- **The features** are a row of items in a box at the bottom.
