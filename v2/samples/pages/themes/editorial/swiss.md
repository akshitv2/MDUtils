---
theme: editorial
accent: red
icon: type
---

<splash swiss height="full">
# Form follows *function*

> Typography for an orderly world.

A poster in the International Style: one grotesk, set huge and tight; a red disc printed
over it; black bars; and the column grid it was all built on, showing faintly.

- Objective
- Asymmetric
- On the grid

[See the markup](#how-it-is-written) [Next: the front page](broadsheet.md)
</splash>

## How it is written

The `swiss` flavor sets the title across the whole width and the rest in one narrow
column. The disc takes the spot colour.

```markdown
<splash swiss height="full">
# Form follows *function*

> Typography for an orderly world.

A poster in the International Style: ...

- Objective
- Asymmetric
- On the grid

[See the markup](#how-it-is-written) [Next: the front page](broadsheet.md)
</splash>
```

A picture alone in a paragraph goes into the right-hand column, printed in black and
white:

<splash swiss>
![Mountains at dawn](../../../media/tall-photo.svg)

## In black *and* white

> The picture, as it would be printed.

[Back to the cover](magazine.md)
</splash>
