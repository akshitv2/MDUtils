---
icon: workflow
toc: left           # this page's headings are on the left (the default is the right)
---

# Flowcharts

A `<flowchart>` lays out card-like nodes and draws the arrows between them.

## A small one

<flowchart direction="horizontal" arrows="curved" title="Publishing a page">
<node-1 title="Write" icon="pencil" color="blue">
A Markdown file.
</node-1>
<node-2 title="List it" icon="list" color="purple">
Add it to `index.yaml`.
</node-2>
<node-3 title="Publish" icon="rocket" color="green">
Push the folder.
</node-3>
<arrows>
1 -> 2 -> 3
</arrows>
</flowchart>

The button at the chart's bottom right shows it full screen, where you can drag it
around and zoom with the scroll wheel.

See the [feature tour](../../sample.md#flowchart) for bigger charts and every option.
