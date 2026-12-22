---
icon: palette
---

# Themes and accents

The palette button in the header picks the theme and its accent colour. Your pick is
remembered for every page of every website.

## Themes

Two themes come with the viewer: **Default** and **Paper**, a placeholder. Each also has
a dark version, switched with the moon button.

## Accents

The default theme has eleven accents. Try one from the URL: `?accent=violet`, or with a
theme, `?theme=paper&accent=ink`.

## Per page

A page can choose its own theme in its front matter:

```yaml
---
theme: paper
accent: forest
---
```

[A page in another theme](paper.md) does that. Parameters in the URL still win.
