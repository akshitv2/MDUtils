---
theme: backline
icon: guitar
---

<splash backline height="full">
<pill blue>Tonight, and most nights</pill>

# Plug in, *turn up*

> Everything worth writing down, played through one amp.

A home page with a control panel: the title on the grille cloth, and a knob for each thing the site is about.

- Rhythm
- Volume
- Patience
- Neighbours

[See the markup](#how-it-is-written) [Back to the first](../side.md)
</splash>

## How it is written

The `backline` flavor is the front of a guitar amplifier. The text sits on its grille cloth,
with a speaker showing through beside it, and the features are the knobs of the control panel.
They turn to their settings when the page opens. The second one is on full.

```markdown
<splash backline height="full">
<pill blue>Tonight, and most nights</pill>

# Plug in, *turn up*

> Everything worth writing down, played through one amp.

A home page with a control panel: the title on the grille cloth, and a knob for each thing the site is about.

- Rhythm
- Volume
- Patience
- Neighbours

[See the markup](#how-it-is-written) [Back to the first](../side.md)
</splash>
```

## The theme around it

This page is in the Backline theme: a brushed panel in light mode, a black one in dark mode.
Code sits on a black panel in both, its lines close enough for tablature to join up:

```text
e |-----------------|-----------------|
B |-----------------|-----------------|
G |-----------------|-----------------|
D |-----2---2-------|-----2---2-------|
A |-2-2---2---2-2---|-3-3---3---3-3---|
E |-0-0-------0-0---|-1-1-------1-1---|
```

---

Three dashes on a line of their own draw the six strings.

## Tips

- Keep the features to one or two words each, and to three to five of them.
- A picture alone in a paragraph sits in the middle of the speaker. One with a transparent
  background suits it best.
- `align="center"` puts the text over the speaker, with the picture above it.
- Without features there is no panel: a speaker cabinet.
