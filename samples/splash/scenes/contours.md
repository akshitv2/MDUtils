---
icon: mountain
---

<splash contours height="full">
<pill green>Field guide</pill>

# Know the terrain

> Where you are, where you are going and the way up.

Height lines, a trail and a summit: a map for pages that show people around.

- Handbooks
- Roadmaps
- Travel and research

[See the markup](#how-it-is-written) [Next: mosaic](mosaic.md)
</splash>

## How it is written

The `contours` flavor lays the text on a topographic map. The land deepens towards the
summit on the right, every fifth line is drawn heavier, and a dashed trail walks up past
two stops.

```markdown
<splash contours height="full">
<pill green>Field guide</pill>

# Know the terrain

> Where you are, where you are going and the way up.

Height lines, a trail and a summit: a map for pages that show people around.

- Handbooks
- Roadmaps
- Travel and research

[See the markup](#how-it-is-written) [Next: mosaic](mosaic.md)
</splash>
```

## Tips

- The text sits on the left by default, clear of the summit; `align="center"` centres it.
- On phones the map fades behind the text.
