---
icon: gauge
---

# Stats and progress

`<stats>` lays out headline numbers (KPIs) in a row, with how they changed. `<progress>`
shows how far along something is, as a bar or a ring.

## Stats

<stats>
<stat value="$1.24M" label="Revenue" change="+12.4%" note="vs last quarter" icon="banknote" spark="0.82, 0.91, 0.88, 1.02, 1.1, 1.24" />
<stat value="98.2%" label="Uptime" change="-0.3%" note="30 days" icon="activity" />
<stat value="214 ms" label="p95 latency" change="-18%" good="down" note="lower is better" icon="gauge" spark="290, 270, 262, 240, 231, 214" />
<stat value="1,204" label="Open tickets" change="+38" good="down" icon="ticket" color="orange" />
</stats>

```md
<stats>
<stat value="$1.24M" label="Revenue" change="+12.4%" note="vs last quarter" icon="banknote" />
<stat value="214 ms" label="p95 latency" change="-18%" good="down" icon="gauge" />
</stats>
```

The arrow follows the sign of `change`; `good="down"` makes a fall good news (green)
and a rise bad (red), for costs, latency and errors. The numbers count up the first
time they come into view.

### Plain and tinted

<stats style="plain">
<stat value="42" label="Pages" />
<stat value="10" label="Themes" />
<stat value="0" label="Build steps" change="0" />
</stats>

<stats style="tinted" columns="3">
<stat value="86%" label="Coverage" color="green" change="+4%" />
<stat value="3" label="Incidents" color="red" change="+1" good="down" />
<stat value="12 d" label="Lead time" color="blue" change="-2 d" good="down" />
</stats>

| Attribute | Meaning |
|---|---|
| `value`, `label` | the number and what it measures |
| `change` | `+12%`, `-3`: gives the arrow (or `trend="up"`, `down`, `flat`) |
| `good` | `up` (default), `down` or `none`: which way is good news |
| `note` | small text after the change (or the tag's body) |
| `spark` | recent values, comma-separated: a small trend line |
| `icon` | a [Lucide](https://lucide.dev/icons) icon name |
| `color` | `accent`, `green`, `red`, `blue`, `orange`, `purple`, `teal` … |
| `href` | the whole stat becomes a link |
| `<stats columns="3" style="plain">` | the row: columns, and `cards`, `plain` or `tinted` |

## Progress

<progress value="72" label="Migration to the new site" />
<progress value="3" max="8" show="value" color="green">Tickets closed this sprint</progress>
<progress value="18" label="Translations" color="auto" size="small" />
<progress segments="Done: 12: green, In review: 5: blue, In progress: 4: orange, To do: 8: grey" label="Sprint 14" />

```md
<progress value="72" label="Migration to the new site" />
<progress value="3" max="8" show="value">Tickets closed this sprint</progress>
<progress segments="Done: 12: green, In review: 5: blue, To do: 8" label="Sprint 14" />
```

### Rings

Rings written one after another sit side by side:

<progress type="ring" value="86" label="Test coverage" color="auto" />
<progress type="ring" value="64" label="Docs written" />
<progress type="ring" value="27" label="Translated" color="auto" />
<progress type="ring" value="9" max="12" show="value" label="Milestones" color="purple" />

| Attribute | Meaning |
|---|---|
| `value`, `max` | how far, out of what (default 100) |
| `label` | the text (or the tag's body) |
| `type` | `bar` (default) or `ring` |
| `color` | a colour name, or `auto`: red, yellow or green by how far |
| `show` | `percent` (default), `value` or `none`; or `text="…"` |
| `size` | `small`, `medium`, `large` |
| `segments` | `"label: value[: colour], …"`: several parts in one bar |
