---
icon: drafting-compass
---

<splash blueprint height="full">
<pill grey>Architecture · Rev. C</pill>

# How it fits *together*

> Four layers, and each one only knows the layer below.

- Interface: components and routes
- Runtime: scheduling and state
- Core: the types everything shares
- Adapters: storage, network, platform

[See the markup](#how-it-is-written) [Back to the first](workbench.md)
</splash>

## How it is written

The `blueprint` flavor is for the design of a system: architecture pages, contributor
guides, specifications. It draws **one layer for each feature** in the list, two to five of
them, numbered from the top to match. It is always on blueprint blue, tinted a little by
the accent.

```markdown
<splash blueprint height="full">
<pill grey>Architecture · Rev. C</pill>

# How it fits *together*

> Four layers, and each one only knows the layer below.

- Interface: components and routes
- Runtime: scheduling and state
- Core: the types everything shares
- Adapters: storage, network, platform

[See the markup](#how-it-is-written) [Back to the first](workbench.md)
</splash>
```

## With fewer layers

The drawing follows the list (shown here as a banner, as a splash is anywhere but the top):

<splash blueprint height="auto">
# Two parts

- Client
- Server

```bash
git clone https://example.com/two-parts.git
```
</splash>

## Tips

- Write the list from the top layer down, as `Name: what it does`.
- `*emphasis*` in the title is drawn in outline.
- With no list it draws three layers, so it works as a plain title page too.
