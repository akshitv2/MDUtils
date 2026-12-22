---
icon: square-play
---

# Embeds

An `<embed>` shows a video, a map, a design file, a slide deck or any web page inside
the page. Sites other than your own load only when the reader clicks, so opening the
page does not contact them.

<embed src="https://www.youtube.com/watch?v=aqz-KE-bpKQ" title="Big Buck Bunny, a short film by the Blender Foundation" caption="Videos play from youtube-nocookie.com once clicked." />

```md
<embed src="https://www.youtube.com/watch?v=aqz-KE-bpKQ" title="Big Buck Bunny" />
```

## Maps

`map:` and a place shows it on a map:

<embed src="map:Eiffel Tower, Paris" title="The Eiffel Tower" ratio="21:9" />

```md
<embed src="map:Eiffel Tower, Paris" ratio="21:9" />
```

## Your own pages and files

A page or file on your own site loads straight away (as it scrolls near). A Markdown
file is shown through the viewer itself, so one page can preview another. Here is this
site's weekly status report:

<embed src="../themes/report/status-report.md" title="Weekly status report" ratio="4:3" />

```md
<embed src="../themes/report/status-report.md" ratio="4:3" />
```

Video and audio files get the browser's own player, and PDFs its viewer.

## What it knows

| Source | Example `src` |
|---|---|
| YouTube | `https://www.youtube.com/watch?v=…`, `https://youtu.be/…`, Shorts |
| Vimeo, Loom | `https://vimeo.com/76979871`, `https://www.loom.com/share/…` |
| Figma | `https://www.figma.com/design/…` |
| Google Docs, Sheets, Slides, Drive | the file's address (shown with `/preview`) |
| Google Maps | a maps address, or `map:` and a place |
| CodePen, Spotify | a pen's or track's address |
| Video, audio, PDF | `media/demo.mp4`, `talk.mp3`, `report.pdf` |
| A Markdown page of your own | `other-page.md`: shown through the viewer |
| Anything else | shown as it is, if the site allows it |

| Attribute | Meaning |
|---|---|
| `src` | the address |
| `title`, `caption` | its name, and text under it |
| `ratio` | `16:9` (default), `4:3`, `1:1`, `9:16`, `21:9`, `A4` …; or `height="480"` |
| `load` | `click` (default for other sites) or `auto` |
| `start` | where a video starts: `90` or `1m30s` |
| `poster` | a picture for the placeholder |
