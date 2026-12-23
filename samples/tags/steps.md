---
icon: list-ordered
---

# Steps

`<steps>` numbers a sequence of `<step>` tags, each with a `title` and a description.
Plain Markdown lists are unchanged.

<steps>
<step title="Open the viewer">
Serve the folder with any static web server, such as `python -m http.server`.
</step>
<step title="Choose a document">
Use **Open file**, or add `?file=path/to/file.md` to the address.
</step>
<step title="Pick a theme">
Switch between light and dark with the moon button. <pill blue>Saved</pill>
</step>
</steps>

## Picking up the count

A sequence can continue after other content with `start`:

<steps start="4">
<step title="Share">
Send the link; the reader returns to the same section.
</step>
</steps>
