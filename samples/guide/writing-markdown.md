---
icon: pen-line
---

# Writing Markdown

Everything standard Markdown offers, as this viewer shows it. For what goes beyond it, see
the pages under **Tags**.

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
- Another Markdown file opens in the viewer: [Making a website](website.md)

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

## Pictures

A picture is written like a link with a `!` in front, its path relative to the page:

![Viewer logo](../media/logo.svg "The words shown on hover")

## Headings

Every heading is listed under "On this page", and the one you are reading is highlighted.
The six levels:

Setext heading level 2
----------------------

### Level 3

#### Level 4

##### Level 5

###### Level 6

## Headings

This heading repeats an earlier name, so its id gets a number at the end to stay unique:
links to it end in `#headings-1`.

---

Next: [Making a website](website.md) out of several pages.
