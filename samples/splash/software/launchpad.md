---
icon: layout-dashboard
---

<splash launchpad height="full">
<pill green>Documentation</pill>

# Everything you need to ship

> Learn the basics in ten minutes, then look things up as you go.

```bash
pip install harbor
```

[See the markup](#how-it-is-written) [Next: blueprint](blueprint.md)

<cards columns="3">
<card title="Quick start">Install it, write a handler and run it.</card>
<card title="Core concepts">Requests, handlers, middleware and state.</card>
<card title="API reference">Every function, option and error.</card>
<card title="Recipes">Sign-in, uploads, queues and tests.</card>
<card title="Deployment">Containers, servers and the edge.</card>
<card title="Upgrading">What changed, and how to move.</card>
</cards>
</splash>

## How it is written

The `launchpad` flavor is for the front page of a documentation site: a centred title on a
faint grid, the install command (a code block of one line) ready to copy, and the
`<cards>` joined into one index of the sections. (Harbor is made up for this page.)

````markdown
<splash launchpad height="full">
<pill green>Documentation</pill>

# Everything you need to ship

> Learn the basics in ten minutes, then look things up as you go.

```bash
pip install harbor
```

[See the markup](#how-it-is-written) [Next: blueprint](blueprint.md)

<cards columns="3">
<card title="Quick start">Install it, write a handler and run it.</card>
<card title="Core concepts">Requests, handlers, middleware and state.</card>
<card title="API reference">Every function, option and error.</card>
<card title="Recipes">Sign-in, uploads, queues and tests.</card>
<card title="Deployment">Containers, servers and the edge.</card>
<card title="Upgrading">What changed, and how to move.</card>
</cards>
</splash>
````

## Tips

- Put a link in each card to make the index work: `[Quick start](guide/start.md)`.
- Three or six cards fill the index evenly; so do two or four with `columns="2"`.
- Leave the features list out: the cards already say what is there.
