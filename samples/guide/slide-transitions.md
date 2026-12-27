---
icon: sparkles
slideshow: true
---

<slide align="center" />

# Slide transitions

Each slide here comes in a different way. Press <kbd>→</kbd>, then <kbd>←</kbd> to see it
backwards.

---

<slide transition="slide" />

## Slide

```markdown
<slide transition="slide" />
```

The default: the next slide pushes in from the side.

---

<slide transition="fade" background="linear-gradient(120deg, #312e81, #0e7490)" />

## Fade

```markdown
<slide transition="fade" />
```

One slide fades into the other: the quietest of them.

---

<slide transition="wipe" />

## Wipe

```markdown
<slide transition="wipe" />
```

A soft edge moves across, with the next slide behind it.

---

<slide transition="vertical-wipe" background="linear-gradient(160deg, #0f766e, #1e3a8a)" />

## Vertical wipe

```markdown
<slide transition="vertical-wipe" />
```

The same soft edge, moving up from the bottom.

---

<slide transition="clean-wipe" />

## Clean wipe

```markdown
<slide transition="clean-wipe" />
```

Stripes wipe the page empty, then move on, and the next slide is there. They are white in
light mode and black in dark mode.

---

<slide transition="page-turn" />

## Page turn

```markdown
<slide transition="page-turn" />
```

The page folds over from its corner, like a book's.

<cards columns="3">
<card title="Where">
On the slide that comes in. Going back plays it the other way round.
</card>
<card title="Every slide">
`transition: page-turn` at the top of the page sets the default.
</card>
<card title="Less motion">
Readers whose system asks for reduced motion get no transition.
</card>
</cards>

---

<slide transition="vertical-page-turn" />

## Vertical page turn

```markdown
<slide transition="vertical-page-turn" />
```

The page folds up to its top edge, like a notepad's.

---

<slide transition="flip" background="#0f766e" />

## Flip

```markdown
<slide transition="flip" />
```

The page swings up round its top edge, like a wall calendar's.

---

<slide transition="middle-flip" />

## Middle flip

```markdown
<slide transition="middle-flip" />
```

The page turns over round its middle, with the next slide on its back.

---

<slide transition="cube-turn" background="#7c2d12" />

## Cube turn

```markdown
<slide transition="cube-turn" />
```

The two slides are sides of a cube, which makes a quarter turn.

---

<slide transition="unreveal" />

## Unreveal

```markdown
<slide transition="unreveal" />
```

The old slide closes to a circle that shrinks away, with the next one round it.

---

<slide transition="bounce" background="linear-gradient(120deg, #4c1d95, #be185d)" />

## Bounce

```markdown
<slide transition="bounce" />
```

The next slide drops in from above, and bounces as it lands. Going back, it comes up from
below.

---

<slide transition="parallax" />

## Parallax

```markdown
<slide transition="parallax" />
```

The slides pass sideways, and each thing on them has a speed of its own.

- So they arrive one by one.
- Made for slideshows that scroll.

---

<slide transition="whiteout" background="linear-gradient(120deg, #14213d, #2c5084)" />

## Whiteout

```markdown
<slide transition="whiteout" />
```

A gust of snow blows across. When it clears, the next slide is there.

---

<slide transition="dissolve" background="../media/calm-dusk.svg" />

## Dissolve

```markdown
<slide transition="dissolve" />
```

Fine grains of the next slide come through, at random.

---

<slide transition="datamosh" background="linear-gradient(135deg, #be185d, #f97316)" />

## Datamosh

```markdown
<slide transition="datamosh" />
```

A video that lost its keyframe: blocks of the old slide are dragged along and smeared, the
new one breaks through, then it snaps clean. Best kept for one slide.

---

<slide transition="none" />

## None

```markdown
<slide transition="none" />
```

The next slide is simply there.
