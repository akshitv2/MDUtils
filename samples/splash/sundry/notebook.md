---
theme: sundry
icon: notebook-tabs
---

<splash sundry height="full">
![A notebook](../../media/notebook-art.svg)

<pill indigo>Kept since last spring</pill>

# A bit of *everything*

> One notebook, however many subjects.

For a site that does not have a single subject: recipes next to bills, a training plan next to a reading list.

- Kitchen
- Money
- Garden
- Music
- Repairs

[See the markup](#how-it-is-written) [The theme](#a-colour-for-each-topic)
</splash>

## How it is written

The `sundry` flavor is an open notebook. The text is on its sheet, a picture is taped in
beside it, and the features are the index tabs along the edge, each in its own colour. The
tagline is handwritten, and `*emphasis*` is marked with a highlighter.

```markdown
<splash sundry height="full">
![A notebook](notebook-art.svg)

<pill indigo>Kept since last spring</pill>

# A bit of *everything*

> One notebook, however many subjects.

For a site that does not have a single subject.

- Kitchen
- Money
- Garden
- Music
- Repairs

[See the markup](#how-it-is-written) [The theme](#a-colour-for-each-topic)
</splash>
```

## A colour for each topic

This page is in the Sundry theme, made for websites about many things. Each entry at the top
level of the site's index gets a colour, in order, shown as a tab in the page panel. A page
takes the colour of the entry it is in: its ribbon, the flags beside its sections, its list
marks and its quotations. There is nothing to set.

> To see the colour change, pick Sundry in the palette menu, then open a page from another
> part of the panel.

There are twelve colours, after which they start again. Links and buttons keep the accent,
which is also the colour of the notebook's cover.

---

## Tips

- List three to seven features, of one or two words each.
- A picture with a transparent background looks best taped in; it is optional.
- `align="center"` puts the picture above the text.
- On phones the tabs move to the sheet's lower edge.
