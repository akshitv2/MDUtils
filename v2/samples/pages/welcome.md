---
icon: house
---

<splash full>
![Markdown](../logo.svg)

<pill blue>Sample website</pill>

# Markdown Viewer

> Plain Markdown files, shown as a website.

No build step and no npm: put `.md` files in a folder, list them in `index.yaml`, and
serve the folder.

- Pages and sections
- Themes and dark mode
- Custom tags

[Make a website](guide/website.md) [Take the feature tour](../sample.md)
</splash>

## How it works

This is a small website made of Markdown files. The panel on the left lists its pages;
the column on the right lists the headings of the page you are reading. The block above
is a [splash](tags/splash.md): an opening for an intro page.

One file, [`index.yaml`](../index.yaml), names the site and lists its pages. The viewer
reads it, shows the site's name in the header and builds the panel from it. Each page is
an ordinary Markdown file.

- Pick a page in the panel, or follow a link: [Making a website](guide/website.md) explains
  the index file.
- Sections fold open and shut. The section holding the page you are on is opened for you.
- Back and Forward move between the pages you have read.
- **Home**, at the top right, and the site's name both lead to the home page: the index
  file itself, shown as a list of every page.

## Where to next

<cards columns="2">
<card title="Making a website">
Write an `index.yaml` for your own pages. [Read the guide](guide/website.md).
</card>
<card title="Feature tour">
Everything the viewer can render, on one long page. [Take the tour](../sample.md).
</card>
</cards>
