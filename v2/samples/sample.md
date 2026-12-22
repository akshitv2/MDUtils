---
title: Sample document
icon: book-open        # any icon name from https://lucide.dev/icons
# theme: paper         # a theme from themes/themes.js (?theme= in the URL wins)
# accent: violet       # one of the theme's accents (?accent= in the URL wins)
change-theme: true     # show the header's theme button (hidden by default)
note: this front matter is not rendered
---

# Markdown Viewer *Sample*

This document uses every feature the viewer supports. Each heading also appears in the
sidebar on the left; the entry for the section you are reading is highlighted.

![Viewer logo](logo.svg "A relative image, loaded from the samples folder")

## Text formatting

Plain text with *emphasis*, _also emphasis_, **strong**, __also strong__,
***strong emphasis***, ~~strikethrough~~ and `inline code`.
Emphasis can be **nested *inside* strong** text, and snake_case_words stay untouched.

A line ending in two spaces  
forces a line break, and so does a trailing backslash\
like this.

Special characters are escaped: <div>raw HTML is shown as text</div>, 5 > 3 & 2 < 4.
Entities still work: &copy; &mdash; &#8594;. Escaped markers stay literal: \*not emphasis\*, \# not a heading.

A code span holding backticks: `` `code` `` and one with a pipe: `a | b`.

## Links

- Inline link: [Example](https://example.com "Example title")
- Reference link: [CommonMark spec][spec] and a shortcut reference: [GFM]
- Autolink: <https://www.markdownguide.org> and an email: <someone@example.com>
- Bare URL: https://developer.mozilla.org/en-US/docs/Web/HTML (also www.example.org)
- Jump inside this page: [go to Tables](#tables)
- Another Markdown file opens in the viewer: [the project README](../README.md)

[spec]: https://spec.commonmark.org/ "CommonMark"
[gfm]: https://github.github.com/gfm/

## Lists

### Unordered

* Fruit
  * Apples
  * Oranges
    - Blood orange
    - Navel
* Vegetables
+ A new list starts when the bullet character changes

### Ordered

1. First step
2. Second step
   1. Sub-step A
   2. Sub-step B
3. Third step

A list can start at any number:

7. seven
8. eight

### Loose list with paragraphs

1. The first item has two paragraphs.

   This is its second paragraph, indented to line up with the item text.

2. The second item contains a code block:

   ```js
   console.log('inside a list item');
   ```

### Task list

- [x] Write the parser
- [x] Build the sidebar
- [ ] Add custom tags
- [ ] Add more themes

## Blockquotes

> A blockquote can contain **formatting**,
lazy continuation lines,
>
> > nested quotes,
>
> - and lists
> - with several items

## Code

A fenced code block names its language after the opening fence, and is highlighted
for it. Each block has a header with the language and a copy button.

```javascript
import { readFile } from 'node:fs/promises';

// <b>tags</b> and & signs are shown as written
export async function loadConfig(path = './config.json') {
  const text = await readFile(path, 'utf8');
  const config = JSON.parse(text);
  if (!/^v\d+$/.test(config.version)) throw new Error(`Bad version: ${config.version}`);
  return { ...config, loadedAt: new Date(), retries: 3 };
}
```

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: float = 0.0
    y: float = 0.0

    def distance(self, other: "Point") -> float:
        """Straight-line distance to another point."""
        return ((self.x - other.x) ** 2 + (self.y - other.y) ** 2) ** 0.5

print(Point(3, 4).distance(Point()))  # 5.0
```

```json
{
  "name": "markdown-viewer",
  "version": "1.0.0",
  "private": true,
  "themes": ["default", "default-dark"],
  "maxWidth": 760,
  "homepage": null
}
```

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <link rel="stylesheet" href="themes/default.css">
    <style>body { margin: 0; }</style>
  </head>
  <body>
    <!-- the rendered document goes here -->
    <article id="doc" class="markdown-body">Loading&hellip;</article>
    <script src="js/app.js" defer></script>
  </body>
</html>
```

```css
/* the sidebar sticks below the header */
.sidebar {
  position: sticky;
  top: var(--header-height);
  max-height: calc(100vh - 56px);
  color: #64748b !important;
}

.toc-link:hover { background: rgb(0 0 0 / .05); }
```

```bash
# serve the folder, then open the page
cd ~/projects/viewer && python3 -m http.server 8000 --bind 127.0.0.1
export THEME="default-dark"
echo "Open http://localhost:8000/?theme=$THEME" | tee -a "$HOME/viewer.log"
```

```diff
@@ -1,4 +1,4 @@
 .markdown-body ul {
-  padding-left: 1.5rem;
+  padding-left: 1.25rem;
 }
```

A language the highlighter does not know is shown as plain text, under its own name:

```brainfuck
++++++++[>++++[>++>+++>+++>+<<<<-]>+>+>->>+[<]<-]>>.>---.+++++++..+++.
```

Fenced with tildes:

~~~
plain text
    keeps its indentation
~~~

Indented code block:

    $ python -m http.server
    Serving HTTP on :: port 8000

## Tables

| Left aligned | Centered | Right aligned |
|:-------------|:--------:|--------------:|
| apples       | **10**   | $1.20         |
| oranges      | *25*     | $0.80         |
| escaped \| pipe | `code` | [link](#links) |

A table without outer pipes:

Name | Value
--- | ---
alpha | 1
beta | 2

## Custom tags

Custom tags add syntax that plain Markdown does not have. Each one lives in its own
file in the `tags/` folder.

### Pill <pill blue>New</pill>

A pill is a coloured status label, like Confluence's status macro. It sits in running
text: the release is <pill green>Done</pill>, the docs are <pill yellow>In review</pill>
and the migration is <pill red>Blocked</pill>.

Write `<pill>Text</pill>` for a grey pill, and name a colour for any other:
`<pill green>Done</pill>`, or as an attribute, `<pill color="green">Done</pill>`.

| Colour | Pill | Colour | Pill |
|:-------|:-----|:-------|:-----|
| `grey` (default) | <pill>Backlog</pill> | `teal` | <pill teal>Testing</pill> |
| `red` | <pill red>Blocked</pill> | `blue` | <pill blue>In progress</pill> |
| `orange` | <pill orange>At risk</pill> | `indigo` | <pill indigo>Design</pill> |
| `yellow` | <pill yellow>In review</pill> | `purple` | <pill purple>Research</pill> |
| `lime` | <pill lime>Ready</pill> | `pink` | <pill pink>Urgent</pill> |
| `green` | <pill green>Done</pill> | `brown` | <pill brown>Archived</pill> |

The names `success`, `info`, `warning`, `danger` and `error` work too, as do `gray`
and `neutral`. Pills also work in lists and headings; the one in this section's
heading shows in the sidebar as well.

- [x] Parser extension <pill green>Done</pill>
- [ ] Theme overrides <pill blue>In progress</pill>
- [ ] Nested tags <pill>Backlog</pill>

To show the tag itself as text, put it in a code span or escape it: \<pill>Done</pill>.

### Reveal

`<reveal>` hides its content behind a button until the reader clicks it, like
Confluence's expand macro. It suits answers, spoilers and long listings. Set the
button text with `label`, and add `open` to start revealed.

<reveal label="What does 2 + 2 make?">
**4**, as long as nobody is rounding.
</reveal>

<reveal label="Show the full configuration">

```json
{
  "theme": "default",
  "file": "samples/sample.md",
  "tags": ["pill", "reveal", "cards", "steps", "choices"]
}
```

</reveal>

### Cards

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

### Steps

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

A sequence can continue after other content with `start`:

<steps start="4">
<step title="Share">
Send the link; the reader returns to the same section.
</step>
</steps>

### Choices

`<choices>` shows one `<choice>` at a time, picked with tabs. Each set switches on its
own:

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

Sets with the same `sync` name switch together, and the pick is remembered for the next
visit. Choose an operating system in either set below:

<choices sync="os">
<choice label="Windows">
```powershell
python -m http.server 8000
```
</choice>
<choice label="macOS">
```bash
python3 -m http.server 8000
```
</choice>
<choice label="Linux">
```bash
python3 -m http.server 8000 --bind 127.0.0.1
```
</choice>
</choices>

Then open the page:

<choices sync="os">
<choice label="Windows">Press **Win + R** and enter `http://localhost:8000`.</choice>
<choice label="macOS">Run `open http://localhost:8000`.</choice>
<choice label="Linux">Run `xdg-open http://localhost:8000`.</choice>
</choices>

### Flowchart

`<flowchart>` lays out card-like nodes, `<node-1>` to `<node-n>`, and joins them with
the arrows listed in `<arrows>`. Nodes are placed automatically; `level` and `lane` pin
one in place, as in this chart. Reviews only receive an arrow, and Documentation has
none.

<flowchart title="Design process">
<node-1 title="Scope Definition" icon="target" color="blue" badge="3" level="1" lane="1">
<pill blue>Phase 1</pill>

Establish project boundaries and align stakeholders on goals

- Stakeholder interviews
- Business requirements
- Project charter creation

---

Duration: 1–2 weeks
</node-1>

<node-2 title="User Research" icon="users" color="purple" badge="5" level="1" lane="2">
<pill purple>Phase 2</pill>

Deep dive into user needs, behaviours and pain points

- User interviews (8–12)
- Contextual inquiry
- Competitive analysis

---

Duration: 2–4 weeks
</node-2>

<node-3 title="Analysis & Synthesis" icon="chart-line" color="pink" badge="4" lane="3">
<pill pink>Phase 3</pill>

Transform raw data into actionable insights

- Affinity mapping
- Persona development
- Journey mapping

---

Duration: 1–2 weeks
</node-3>

<node-4 title="Ideation & IA" icon="lightbulb" color="orange" badge="4" lane="3">
<pill orange>Phase 4</pill>

Generate solutions and structure information

- Brainstorming sessions
- Card sorting
- Site map creation

---

Duration: 1–2 weeks
</node-4>

<node-5 title="Wireframing" icon="pencil-ruler" color="teal" lane="3">
<pill teal>Phase 5</pill>

Create low- to high-fidelity prototypes

- Low-fi sketches
- Mid-fi wireframes
</node-5>

<node-6 title="Stakeholder Reviews" icon="handshake" outline level="2" lane="1">
Continuous alignment throughout the process

- Weekly check-ins
- Milestone presentations
</node-6>

<node-7 title="Documentation" icon="book-text" color="teal" outline level="4" lane="1">
Ongoing documentation of decisions

- Research findings
- Design rationale
- Testing results
</node-7>

<arrows>
1 -> 2 -> 3 -> 4 -> 5
5 ..> 6 : review
</arrows>
</flowchart>

`direction="horizontal"` runs the flow from left to right. Arrows can branch, carry a
label, and loop back. `arrows="curved"` draws them as curves instead of right angles:

<flowchart direction="horizontal" arrows="curved" title="Sign-in check">
<node-1 title="Request" icon="globe">A visitor opens a page.</node-1>
<node-2 title="Signed in?" icon="key-round" color="indigo">Check the session cookie.</node-2>
<node-3 title="Show the page" icon="circle-check" color="green">Render it for the visitor.</node-3>
<node-4 title="Sign-in form" icon="lock" color="red">Ask for the visitor's details.</node-4>

<arrows>
1 -> 2
2 -> 3 : yes
2 ..> 4 : no
4 ..> 1 : retry
</arrows>
</flowchart>

A long flow scrolls sideways inside its box. This release pipeline branches into two
checks, joins again, and loops back twice; the changelog has no arrows, so it comes
last. `spacing="compact"` packs it tighter. Every chart has a full-screen button at its
bottom right: full screen, drag to move the chart anywhere, scroll (or pinch) to zoom,
and press Esc to come back.

<flowchart direction="horizontal" spacing="compact" title="Release pipeline">
<node-1 title="Commit" >
</node-1>

<node-2 title="Build" icon="hammer" color="blue" badge="2m">
Compile and package the app.
</node-2>

<node-3 title="Unit tests" icon="flask-conical" color="green">
<pill green>Required</pill>

- 1,240 tests
- Coverage over 85%
</node-3>

<node-4 title="Lint" icon="scan-search" color="teal">
<pill teal>Required</pill>

- Style rules
- Type checks
</node-4>

<node-5 title="Code review" icon="git-pull-request" color="purple">
Two approvals needed.

---

Owner: the team on call
</node-5>

<node-6 title="Staging" icon="server" color="orange">
Deploy to the staging cluster.
</node-6>

<node-7 title="QA sign-off" icon="clipboard-check" color="yellow" badge="1d">
- Smoke tests
- Exploratory testing
</node-7>

<node-8 title="Production" icon="rocket" color="pink">
<pill pink>Live</pill>

Roll out to 10%, then everyone.
</node-8>

<node-9 title="Monitor" icon="activity" color="indigo">
Watch errors and latency for 24 hours.
</node-9>

<node-10 title="Changelog" icon="scroll-text" color="brown" outline>
Kept up to date by hand, alongside every step.
</node-10>

<arrows>
1 -> 2 -> 3, 4
3, 4 -> 5
5 -> 6 -> 7 -> 8 -> 9
5 ..> 1 : changes requested
7 ..> 2 : bug found
</arrows>
</flowchart>

The syntax, in brief:

```markdown
<flowchart direction="vertical" arrows="square" spacing="default">
<node-1 title="Plan" icon="target" color="blue" badge="3">
<pill blue>Phase 1</pill>

Any Markdown: text, lists, code, other tags.

---

Footer text: below a `---` line
</node-1>
<node-2 title="Build" icon="hammer" color="purple" outline>...</node-2>

<arrows>
1 -> 2          a solid arrow
2 ..> 1 : redo  a dashed arrow, with a label
</arrows>
</flowchart>
```

## Headings

Setext heading level 2
----------------------

### Level 3

#### Level 4

##### Level 5

###### Level 6

## Headings

The heading above repeats an earlier name, so its id gets a numeric suffix to stay unique.

---

*End of sample.* Back to the [top](#markdown-viewer-sample).
