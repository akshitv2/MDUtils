---
icon: message-square-warning
---

# Callouts and tooltips

A `<callout>` sets a note, tip or warning apart from the text around it. A `<tooltip>`
explains a word when the reader points at it.

## Callouts

<callout type="note">
Notes carry useful information the reader may want even when skimming.
</callout>

<callout type="tip" title="Write the summary first">
A one-line summary at the top of a page helps readers decide whether to keep reading.
</callout>

<callout type="warning" title="Back up first">
The migration rewrites every page. **Copy the folder** before you start, and keep the
copy until you have checked the result.
</callout>

<callout type="danger">
Deleting a site also deletes its history. This cannot be undone.
</callout>

<callout type="success" title="All checks passed">The build finished in 3.2 seconds.</callout>

<callout type="important">Reviews are required for every change to `main`.</callout>

<callout type="question" title="Why Markdown?">
Because it reads well as plain text, diffs cleanly in review, and outlives any tool.
</callout>

<callout type="info" title="none">A callout with `title="none"` has no heading: the icon sits beside the text.</callout>

<callout type="example" title="Folded until opened" collapse>
`collapse` hides the body behind the title; `collapse="open"` starts it open. Useful
for long examples and edge cases.
</callout>

```md
<callout type="warning" title="Back up first">
The migration rewrites every page. **Copy the folder** before you start.
</callout>
```

### GitHub's alert syntax

Markdown written for GitHub works as it is:

> [!NOTE]
> Highlights information that users should take into account, even when skimming.

> [!TIP]
> Optional information to help a user be more successful.

> [!IMPORTANT]
> Crucial information necessary for users to succeed.

> [!WARNING] Mind the gap
> A title can follow the type, as in Obsidian.

> [!CAUTION]-
> A `-` after the type folds the alert; `+` folds it but starts open.

```md
> [!WARNING] Mind the gap
> A title can follow the type, as in Obsidian.
```

## Tooltips

Point at (or tab to, or tap) the dotted words. The build runs on every push through
<tooltip tip="Continuous integration: each change is built and tested automatically">CI</tooltip>,
and pages are served from a <tooltip tip="A **content delivery network**: copies of the site on servers near each reader">CDN</tooltip>.
Tips can hold `code` and **bold**: the <tooltip tip="Set `search: true` in `index.yaml`">search box</tooltip>
is off until you turn it on.

```md
The build runs on every push through <tooltip tip="Continuous integration">CI</tooltip>.
```

| Attribute | Meaning |
|---|---|
| `tip` | the explanation, with inline Markdown (also `text`, `title`) |
