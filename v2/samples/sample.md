---
title: Sample document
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

Fenced code block with a language:

```javascript
function greet(name) {
  // <b>tags</b> and & signs are shown as written
  return `Hello, ${name}!`;
}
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
