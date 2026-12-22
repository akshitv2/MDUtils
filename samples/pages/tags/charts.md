---
icon: chart-column
---

# Charts

A `<chart>` draws a bar, line, area, pie or donut chart from a small table written in
the page. It takes the theme's colours, and pointing at a bar or slice shows its value.
Click a name in the legend to hide or show that series.

## Bars

<chart type="bar" title="Visitors by quarter" suffix="k" caption="Thousands of visitors, from the access logs.">
| Quarter | 2025 | 2026 |
|---------|------|------|
| Q1      | 120  | 150  |
| Q2      | 135  | 182  |
| Q3      | 128  | 205  |
| Q4      | 160  | 231  |
</chart>

```md
<chart type="bar" title="Visitors by quarter" suffix="k">
| Quarter | 2025 | 2026 |
|---------|------|------|
| Q1      | 120  | 150  |
| Q2      | 135  | 182  |
</chart>
```

A single series writes its values on the bars, and a `goal` draws a target line:

<chart type="bar" title="Deploys per week" goal="20">
Week 1: 12
Week 2: 18
Week 3: 15
Week 4: 24
Week 5: 21
Week 6: 27
</chart>

### Stacked and horizontal

<chart type="bar" stacked title="Tickets closed, by kind">
Month, Bugs, Features, Chores
Jan, 14, 22, 6
Feb, 18, 19, 9
Mar, 9, 31, 7
Apr, 12, 28, 11
</chart>

<chart type="hbar" title="Time to first byte" suffix=" ms" colors="accent">
| Region | Median |
|---|---|
| London | 42 |
| Frankfurt | 48 |
| Virginia | 96 |
| São Paulo | 171 |
| Singapore | 188 |
</chart>

## Lines and areas

<chart type="line" title="Weekly active readers" y-title="Readers">
Week, Docs, Blog
W1, 820, 410
W2, 932, 380
W3, 901, 520
W4, 1034, 610
W5, 1290, 590
W6, 1330, 720
W7, 1420, 760
W8, 1610, 802
</chart>

<chart type="area" title="Storage used" suffix=" GB" stacked>
Month, Images, Video, Text
Jan, 12, 30, 2
Feb, 15, 34, 2
Mar, 19, 41, 3
Apr, 22, 46, 3
May, 30, 52, 4
Jun, 34, 61, 4
</chart>

## Pies and donuts

<left-right>
<left>

<chart type="pie" title="Browsers">
Chrome: 64
Safari: 19
Firefox: 8
Edge: 6
Other: 3
</chart>

</left>
<right>

<chart type="donut" title="Budget" prefix="$" suffix="k">
Salaries: 420
Hosting: 64
Tools: 38
Travel: 22
</chart>

</right>
</left-right>

## Sparklines

A `spark` is a small line with no axes, for a trend beside some text:

<chart type="spark">
Mon: 3
Tue: 5
Wed: 4
Thu: 8
Fri: 7
Sat: 11
Sun: 10
</chart>

## Writing the data

| Form | Example |
|---|---|
| A Markdown table | the first column labels the points; each other column is a series |
| CSV | `Month, Bugs, Features` then one row per line (tabs or `;` work too) |
| `label: value` | one per line, for a single series |

Numbers may carry `$`, `%`, thousands separators or `k` / `M` / `B`. A sign or `%` in the
data is shown on the chart.

| Attribute | Meaning |
|---|---|
| `type` | `bar` (default), `hbar`, `line`, `area`, `pie`, `donut`, `spark` |
| `title`, `caption` | text above and below |
| `stacked` | stack the series |
| `prefix`, `suffix` | before / after each value, e.g. `$`, `%`, `" ms"` |
| `goal`, `goal-label` | a dashed target line |
| `min`, `max` | the value axis' range |
| `values` | `true` / `false`: write values on bars and slices |
| `legend` | `true` / `false` |
| `colors` | the series' colours, e.g. `colors="accent, #e11d48, teal"` |
| `x-title`, `y-title` | axis titles |
| `height` | in pixels |
| `curve` | `smooth` (default) or `straight` |
| `center` | the text in a donut's middle |
