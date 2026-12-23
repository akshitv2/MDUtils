---
icon: search
---

# Search

Search finds words across every page of a website, and opens the page at the section
they are in. It is off until the front matter turns it on, usually once for the whole
site in `index.yaml`:

```yaml
site_name: Team handbook
search: true
nav:
  ...
```

This sample site has it on: press <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>⌘</kbd> <kbd>K</kbd>
on a Mac) or <kbd>/</kbd>, or use the **Search** button in the header.

<search-box placeholder="Search this guide" />

## How it works

- Nothing is read until a reader first opens search. Then each page listed in
  `index.yaml` is fetched once and kept for the rest of the visit, so later searches
  are instant.
- Every word typed must appear; words match from their start, so `instal` finds
  *install*. Matches in headings and page titles come first.
- Each result is a section: the page, the heading, and the words around the match.
  <kbd>↑</kbd> <kbd>↓</kbd> move, <kbd>↵</kbd> opens, <kbd>Esc</kbd> closes.

## Settings

| Front matter | Meaning |
|---|---|
| `search: true` | search every page of the website (just this page without one) |
| `search: page` | search only the page being read |
| `search: false` | no search (the default) |

`<search-box placeholder="…" />` puts a large search field in a page, such as a docs
home or a hero band. It opens the same search, even where the front matter leaves the
header's button off.
