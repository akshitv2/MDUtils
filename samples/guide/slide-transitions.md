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

<slide transition="flip" background="#0f766e" />

## Flip

```markdown
<slide transition="flip" />
```

The page swings up round its top edge, like a wall calendar's.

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
