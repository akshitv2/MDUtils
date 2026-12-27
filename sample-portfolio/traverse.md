---
slideshow: true
scroll: true                      # wheel, trackpad, drag or a finger moves along it
trail: true                       # the map along the bottom
scenery: snow, python
scenery-time: dawn to night
transition: parallax
---

<slide name="Trailhead" align="top" />

<monument text="John / Snow" shift="0 / 0.36">
Python tech lead. I find where a problem *starts*, and fix it there.
</monument>

---

<slide name="The name" side="left" landmark="pump" />

## Find the pump

In 1854 a doctor called John Snow marked the cholera deaths in Soho on a street map. The marks crowded around one water pump on Broad Street.

I have his name, and for fourteen years in Python I have borrowed his method. Put the failures on a map. Look at what they share. Then go and stand next to it.

---

<slide name="2012" side="right" landmark="containers 15" />

<waypoint name="Halyard Freight" role="Backend developer" place="Rotterdam" from="2012" to="2015">

Terminals emailed us their container lists in 31 different layouts, and people retyped them. I wrote the parser that read all 31.

Retyping went from six hours a day to none, and I learned that the messy input *is* the job.

</waypoint>

---

<slide name="2015" side="left" landmark="lighthouse" />

<waypoint name="Tidewater Health" role="Senior engineer" place="Bristol" from="2015" to="2018">

I built the forecast that tells eleven hospitals how many people will come through the door tomorrow.

The first version was accurate and nobody used it. The second one showed its doubts, and [the night shift began to plan by it](work/forecast.md).

</waypoint>

---

<slide name="2018" side="right" landmark="turbines 20" />

<waypoint name="Northlight Grid" role="Staff engineer" place="Tromsø" from="2018" to="2022">

Software for 340 wind turbines, updated by twelve people on a Saturday night, with fingers crossed.

I led the move to [small releases on ordinary Tuesdays](work/quiet-release.md). The Saturday rota was abolished, and so was the pizza.

</waypoint>

---

<slide name="2022" side="left" landmark="cairn" />

<waypoint name="Cairn" role="Tech lead" place="Edinburgh" from="2022" to="now">

Build tooling for other developers, and a team of nine. I still write Python most days; the rest is reviews, designs, and asking what we could delete.

One night in 2024 everything failed at once. [It was one connection pool](work/find-the-pump.md).

</waypoint>

---

<slide name="Kit" />

## What I carry

The heavier the word, the longer I've carried it. The small figure is years.

<kit>

- Python: 14
- PostgreSQL: 13
- code review: 12
- SQLAlchemy: 11
- pytest: 11
- Linux: 14
- asyncio: 8
- FastAPI: 6
- Django: 5
- Kubernetes: 7
- Kafka: 5
- OpenTelemetry: 4
- pandas: 9
- Terraform: 5
- Rust, a little: 2

</kit>

---

<slide name="Work" side="left" landmark="flags" />

## Three side paths

<signpost>
<sign to="work/find-the-pump.md" title="Find the pump" time="2 min">
A 3 a.m. outage, drawn as a map
</sign>
<sign to="work/forecast.md" title="A forecast people trusted" time="2 min">
Why the less certain version won
</sign>
<sign to="work/quiet-release.md" title="The quiet release" time="2 min">
340 turbines, no more Saturdays
</sign>
</signpost>

---

<slide name="The team" side="left" landmark="ropeteam" />

## On one rope

The rope only helps if everyone is tied to it, me included.

- Whoever is on call can stop any release. Nobody has to explain first.
- Designs are two pages, and the second page is what could go wrong.
- I review within half a day. Waiting is how good people get stuck.
- The newest person leads a pitch in their first month.

---

<slide name="Camp" side="left" landmark="tent" transition="whiteout" />

## Said at camp

> “He drew the outage on a whiteboard, dot by dot, and then nobody had to argue any more.”

Mira Oduya, engineering manager, Cairn

> “My first design came back with one question on it. It was the right question.”

Tomasz Wren, engineer, Northlight Grid

---

<slide name="Say hello" side="left" />

## Say hello

I know nothing about your problem yet. That is the best moment to call.

[john@johnsnow.example](mailto:john@johnsnow.example)

Edinburgh, or anywhere with a night train. There is also a [CV that prints on two pages](cv.md), and [how this was made](colophon.md).
