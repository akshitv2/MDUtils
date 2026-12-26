---
icon: milestone
---

# Timelines

A `<timeline>` lists dated events along a line: a project's history, a roadmap or
release notes. Each `<event>` has a date, a title, a status and, if you like, more text.

## A roadmap

<timeline>
<event date="Jan 2026" title="Kick-off" status="done">
Scope agreed with **three teams**; the old wiki frozen.
</event>
<event date="Feb 2026" title="Content moved" status="done">
412 pages converted to Markdown, 38 retired.
</event>
<event date="Mar 2026" title="Public beta" status="current">
Open to every team, with feedback collected in the `#docs` channel.
</event>
<event date="May 2026" title="Search and analytics" status="planned" />
<event date="Jun 2026" title="Launch" status="planned" icon="rocket">
The old wiki is switched off.
</event>
</timeline>

```md
<timeline>
<event date="Jan 2026" title="Kick-off" status="done">
Scope agreed with **three teams**.
</event>
<event date="Mar 2026" title="Public beta" status="current" />
<event date="Jun 2026" title="Launch" status="planned" icon="rocket" />
</timeline>
```

Done events get a tick, the current one pulses, planned ones are hollow, and the line is
solid up to where the work has got to.

## Both sides of the line

<timeline layout="alternate" cards>
<event date="2019" title="First release" icon="flag">One page, one theme, no tags.</event>
<event date="2021" title="Websites" icon="globe">Many pages from one `index.yaml`.</event>
<event date="2023" title="Custom tags" icon="puzzle">Pills, cards, steps and flowcharts.</event>
<event date="2025" title="Themes" icon="palette">Thirteen themes, light and dark.</event>
<event date="2026" title="Reports" icon="chart-column" status="current">Charts, stats and timelines.</event>
</timeline>

## Across the page

<timeline layout="horizontal">
<event date="Week 1" title="Discovery" status="done">Interviews with twelve readers.</event>
<event date="Week 2" title="Design" status="done">Wireframes and a style guide.</event>
<event date="Week 3" title="Build" status="current">The new templates.</event>
<event date="Week 4" title="Review" status="planned">With the support team.</event>
<event date="Week 5" title="Ship" status="planned">To everyone.</event>
<event date="Week 6" title="Measure" status="blocked">Waiting on analytics access.</event>
</timeline>

| `<timeline>` attribute | Meaning |
|---|---|
| `layout` | `vertical` (default), `alternate`, `horizontal` |
| `cards` | each event in a box |
| `compact` | tighter spacing |

| `<event>` attribute | Meaning |
|---|---|
| `date` | any text: `Q3`, `2026-04-01`, `Week 12` |
| `title` | what happened (the body says more) |
| `status` | `done`, `current`, `planned`, `blocked` |
| `icon` | a [Lucide](https://lucide.dev/icons) icon name |
| `color` | the marker's colour |
