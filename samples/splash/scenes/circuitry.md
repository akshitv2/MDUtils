---
icon: cpu
---

<splash circuitry height="full">
<pill green>All systems go</pill>

# Wired for *speed*

> Every part talks to every other part.

- Low power
- Real time
- Open hardware

[See the markup](#how-it-is-written) [Next: pipes](pipes.md)
</splash>

## How it is written

The `circuitry` flavor sets the text on a chip in the middle of a circuit board. Traces
fan out from its pins, and pulses of light run along them. It is always dark, and the
copper, the pulses and the lights take the accent.

```markdown
<splash circuitry height="full">
<pill green>All systems go</pill>

# Wired for *speed*

> Every part talks to every other part.

- Low power
- Real time
- Open hardware

[See the markup](#how-it-is-written) [Next: pipes](pipes.md)
</splash>
```

## Tips

- Good for hardware, electronics, embedded software and anything about performance.
- Keep the text short, so the chip stays a chip: a title, a tagline, a few features.
- `color="green"` gives the classic board; `color="orange"` a copper one.
