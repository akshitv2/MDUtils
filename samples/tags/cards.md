---
icon: layout-grid
---

# Cards

`<cards columns="3">` lays out `<card>` tags side by side, any number to a row; narrow
screens get fewer. A card holds any Markdown, including other tags. Pills at the start
of a card sit above its title, and `highlight` marks one out.

<cards columns="3">
  <card title="Assist" highlight>
    <pill green>Active</pill>

    Review and refine what already exists.

    - Analyse current documents
    - Suggest improvements
    - Highlight risks

    [Explore Assist →](#cards)
  </card>
  <card title="Prevent">
    <pill orange>Coming soon</pill>

    Catch problems before they happen.

    - Validate new specifications
    - Enforce standards early
  </card>
  <card title="Generate">
    <pill purple>Future</pill>

    Create documents from requirements.

    - Draft from templates
    - Fill in the details
  </card>
</cards>

## How many to a row

Two to a row:

<cards columns="2">
<card title="Readable output">Headings, tables and code are laid out for reading, in light and dark.</card>
<card title="No build step">Plain HTML, CSS and JavaScript: serve the folder and open `index.html`.</card>
</cards>

Four to a row:

<cards columns="4">
<card title="Build"><pill green>Passing</pill></card>
<card title="Coverage">92% of lines</card>
<card title="Release">`v1.0.0`</card>
<card title="Owner">[Docs team](#cards)</card>
</cards>

## A single card

A `<card>` on its own fills the width, and can hold other block tags:

<card title="Getting the code">
  <choices>
  <choice label="HTTPS">
  ```bash
  git clone https://example.com/team/notebook.git
  ```
  </choice>
  <choice label="SSH">
  ```bash
  git clone git@example.com:team/notebook.git
  ```
  </choice>
  </choices>
</card>
