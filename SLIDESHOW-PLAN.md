# Slideshow mode

**Turning it on**
- `slideshow: true` in a page's front matter
- Pages without it don't change

**Splitting slides**
- `---` starts a new slide; `***` still draws a line
- Needs a blank line above it, or Markdown reads the text above as a heading
- `---` inside code blocks and tags doesn't split

**Per-slide settings**
- `<slide fit="false" align="center" />` as the slide's first line
- `fit`: shrink content to fit the page, never below 50%, then scroll. On by default
- `align`: `top` (default) or `center`
- `fit:` and `align:` in front matter set the default for all slides

**Must have (v1)**
- One slide at a time, with a quick left/right slide (none with reduced motion)
- Keys: arrows, Space, Page Up/Down, Home/End; swipe on touch
- Keys ignored while typing or using tabs, search or diagrams
- Previous/next buttons and a "3 / 12" counter
- Fullscreen button and `F` key; the header hides in fullscreen
- Header progress bar follows the slides
- URL keeps the slide (`#slide-3`); heading links and search open the right slide
- Headings column hidden, so slides get the width
- Print / save as PDF: one slide per page
- per-slide background

**Build**
- `js/markdown.js`: mark `---` breaks and group blocks into slides
- New `js/slideshow.js` and `js/slideshow.css`: navigation, fit, fullscreen, print
- `js/app.js`: turn it on; skip scroll tracking and the splash move; version 1.5.0
- Refit when charts, diagrams or images change size; check them on slides that start hidden
- Sample deck, `README.md`, `AI-GUIDE.md`; check in several themes, then run `build.py` and commit

**Your call**
- Slide shape: fill the window (my pick) or fixed 16:9?
- Is `<slide ... />` fine for per-slide settings?
