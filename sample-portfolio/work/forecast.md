---
slideshow: true
scroll: true
trail: true
scenery: snow, python
scenery-time: morning to afternoon
transition: parallax
---

<slide name="The question" side="left" landmark="lighthouse" />

# A forecast people trusted

Every evening at Tidewater, eleven hospitals asked the same thing: how many people will come to the emergency department tomorrow, and how many nurses do we need?

In 2016 I built a model that answered to within nine people. The night shift ignored it.

---

<slide name="Why not" side="right" landmark="cairn" />

## I went and sat with them

Three nights in a plastic chair explained more than three months of metrics.

The model said **212**. On a quiet Monday they had learned to expect 190, and on an icy one 260. One bare number gave them no way to tell which kind of day it had in mind, so they went back to the notebook on the wall.

---

<slide name="The range" />

## So it learned to say “about”

<chart type="line" title="Arrivals in one winter week, one hospital" legend="true" min="150" max="280" height="230" colors="#8fb3d9, accent, #8fb3d9, #14213d">
| Day | Low | Likely | High | Came |
|-----|-----|--------|------|------|
| Mon | 188 | 207 | 226 | 211 |
| Tue | 181 | 198 | 217 | 194 |
| Wed | 179 | 196 | 214 | 201 |
| Thu | 186 | 213 | 249 | 238 |
| Fri | 194 | 222 | 257 | 246 |
| Sat | 190 | 210 | 233 | 217 |
| Sun | 184 | 201 | 219 | 199 |
</chart>

Four days in five should land between low and high. Ice was forecast for Thursday, and the range opened up before it came.

---

<slide name="What changed" side="left" />

## The less certain version won

- The likely figure was slightly *worse* than the old one, by about one person a day.
- Within two months all eleven hospitals planned by the high line.
- Agency shifts booked at the last minute fell by a third over the winter.

Accuracy got the model built. Showing its doubts got it used.

<signpost>
<sign to="quiet-release.md" title="The quiet release" time="2 min" />
<sign to="../traverse.md" title="Back to the traverse" side="left" />
</signpost>
