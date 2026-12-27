---
icon: signpost
---

# Portfolio tags

Four tags for a portfolio or a CV: `<monument>`, `<waypoint>`, `<kit>` and `<signpost>`. They
work on any page and in any theme. The sample portfolio uses all four over a winter
landscape: open the viewer with `?site=sample-portfolio/index.yaml`.

## Waypoints

One job or project at a time: the name, then the dates, the role and the place.

<waypoint level="3" name="Halyard Freight" role="Backend developer" from="2012" to="2015" place="Rotterdam">
Wrote the parser that reads **31 layouts** of container lists.
</waypoint>

```md
<waypoint level="3" name="Halyard Freight" role="Backend developer" from="2012" to="2015" place="Rotterdam">
Wrote the parser that reads **31 layouts** of container lists.
</waypoint>
```

The name is a level-2 heading unless `level` says otherwise.

## Kit

A list of skills and years. The longer somebody has used one, the heavier the word.

<kit>

- Python: 14
- PostgreSQL: 11
- Kubernetes: 6
- Rust, a little: 2

</kit>

```md
<kit>

- Python: 14
- PostgreSQL: 11
- Kubernetes: 6
- Rust, a little: 2

</kit>
```

The weights show best in a variable font, which `heading-font:` at the top of the page can
name.

## Signposts

Links as signs along a path, with how long each way takes.

<signpost>
<sign to="timeline.md" title="Timelines" time="2 min">
A whole career on one line
</sign>
<sign to="hero.md" title="Hero bands" side="left" />
</signpost>

```md
<signpost>
<sign to="timeline.md" title="Timelines" time="2 min">
A whole career on one line
</sign>
<sign to="hero.md" title="Hero bands" side="left" />
</signpost>
```

## Monuments

A few giant words for the opening. `/` begins a new line, `shift` moves each line to the
right, and the text in the tag stands above them.

```md
<monument text="John / Snow" shift="0 / 0.35">
Python tech lead. I find where it *starts*, and fix it there.
</monument>
```

They are the page's title, so there is none on this page. On a slide with `scenery: snow`
they stand in the snow.
