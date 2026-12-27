---
icon: presentation
slideshow: true
---

<slide align="center" />

# Slideshow

Any page can be a set of slides. This one is.

Press <kbd>→</kbd> to go on, or swipe.

---

## Turn it on

Two things make a slideshow: `slideshow: true` at the top of the page, and `---` between
the slides.

```markdown
---
slideshow: true
---

# First slide

---

## Second slide
```

Leave a blank line above each `---`: right under a line of text, Markdown reads it as a
heading. To draw a line on a slide, write `***`.

---

## Moving around

| Key | What it does |
|---|---|
| <kbd>→</kbd> <kbd>↓</kbd> <kbd>Space</kbd> <kbd>Page Down</kbd> | next slide |
| <kbd>←</kbd> <kbd>↑</kbd> <kbd>Page Up</kbd> | previous slide |
| <kbd>Home</kbd> <kbd>End</kbd> | first and last slide |
| <kbd>F</kbd> | full screen |

The buttons at the bottom right do the same. The address ends in the slide's number, such as
`#slide-3`, so a refresh or a copied link opens on it.

---

## Settings for one slide

Put a `<slide />` tag on the slide's first line.

| Attribute | Values |
|---|---|
| `fit` | `true` (default): content too tall for the slide shrinks to fit. `false`: the slide scrolls |
| `align` | `top` (default) or `center` |
| `background` | a colour, a CSS gradient, `accent` or a picture |
| `text` | `light` or `dark`; worked out from the background when left out |
| `transition` | `slide` (default), `fade`, `wipe`, `vertical-wipe`, `clean-wipe`, `page-turn`, `vertical-page-turn`, `flip`, `middle-flip`, `cube-turn`, `unreveal`, `bounce`, `parallax`, `whiteout`, `dissolve`, `datamosh` or `none`: [see them](slide-transitions.md) |

`fit:`, `align:` and `transition:` at the top of the page set the default for every slide.

---

## A full slide shrinks to fit

This slide has more on it than the others, so everything on it is a little smaller.

<cards columns="3">
<card title="Text">
Shrinks, and uses the full width of the slide, so lines get longer and there are fewer.
</card>
<card title="Charts">
Are drawn again for the size they have on the slide.
</card>
<card title="Limits">
Nothing goes below half its size. After that, the slide scrolls.
</card>
</cards>

<chart type="bar" title="Slides per talk">
| Talk | Slides |
|---|---|
| Lightning | 8 |
| Team update | 15 |
| Workshop | 42 |
| Keynote | 60 |
</chart>

1. Content is measured when its slide comes up.
2. It is measured again when the window, or anything on the slide, changes size.
3. A slide with room to spare is left alone.

---

<slide fit="false" />

## This slide scrolls

With `fit="false"` the text keeps its size. <kbd>↓</kbd> and <kbd>Space</kbd> scroll to the
end first, then go to the next slide.

```python
def fibonacci(limit):
    """The Fibonacci numbers below a limit."""
    a, b = 0, 1
    while a < limit:
        yield a
        a, b = b, a + b


def is_prime(n):
    """Whether n is a prime number."""
    if n < 2:
        return False
    return all(n % d for d in range(2, int(n ** 0.5) + 1))


def prime_fibonacci(limit):
    """The Fibonacci numbers below a limit that are prime."""
    return [n for n in fibonacci(limit) if is_prime(n)]


if __name__ == "__main__":
    print(prime_fibonacci(100_000))
```

The list it prints starts with 2, 3, 5, 13 and 89.

---

<slide align="center" background="linear-gradient(120deg, #312e81, #0e7490)" />

## Backgrounds

`background="linear-gradient(120deg, #312e81, #0e7490)"`

The text turns light or dark, whichever reads better.

---

<slide background="../media/calm-dusk.svg" />

## A picture behind the text

`background="../media/calm-dusk.svg"`

- The path is relative to the page, like any picture's.
- A shade over the picture keeps the text readable.
- With no text on the slide, the picture shows as it is.

---

## Diagrams

<flowchart direction="horizontal">
<node-1 title="Write" color="blue">
A Markdown page
</node-1>
<node-2 title="Split" color="indigo">
A slide for each `---`
</node-2>
<node-3 title="Present" color="green">
<kbd>F</kbd> for full screen
</node-3>
<arrows>
1 -> 2 -> 3
</arrows>
</flowchart>

---

## A deck that scrolls

```yaml
slideshow: true
scroll: true                   # the wheel, a drag or a finger moves along the deck
trail: true                    # a map of the slides along the bottom
transition: parallax
scenery: snow, python          # a landscape behind all the slides
scenery-time: dawn to night
```

Each works without the others. The sample portfolio has them all: open the
viewer with `?site=sample-portfolio/index.yaml`.

---

<slide align="center" background="accent" />

# That's all

Printing the page, or saving it as a PDF, puts one slide on each sheet.
