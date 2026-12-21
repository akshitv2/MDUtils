# Custom tags

Custom tags are extra syntax for the Markdown documents, rendered to richer HTML. Each
tag is a script in this folder, usually with a stylesheet of the same name.

| Tag | Files | Example |
|-----|-------|---------|
| `<pill>` | `pill.js`, `pill.css` | `<pill green>Done</pill>`: a coloured status label |

## pill

A status label, like Confluence's status macro: bold uppercase text on a tinted
background.

```markdown
<pill>Backlog</pill>                 grey, the default
<pill green>Done</pill>              a colour by name
<pill color="green">Done</pill>      the same, as an attribute
```

Colours: `grey`, `red`, `orange`, `yellow`, `lime`, `green`, `teal`, `blue`,
`indigo`, `purple`, `pink`, `brown`. Also `gray` and `neutral` (grey), `success`
(green), `info` (blue), `warning` (yellow), `danger` and `error` (red). An unknown
colour shows grey and logs a warning.

Each colour has a light and a dark version, and its text is at least 6:1 contrast
against its background in both. The text is plain (no Markdown inside) and on one
line. A tag inside a code span stays literal, and `\<pill>` writes it as text. A
pill in a heading is shown in the sidebar too, and is left out of the heading's link,
so the link survives a status change.

## Adding a tag

1. Write `tags/<name>.js`. It registers the syntax with the renderer:

   ```js
   MDView.markdown.use({
     inline: [{
       name: 'kbd',
       start: '<',                       // characters that can start the syntax
       tokenize(src, pos, helpers) {     // return { html, end } or null
         /* read src from pos; escape any text with helpers.escapeHtml */
       }
     }],
     block: [{
       name: 'note',
       tokenize(lines, i, helpers) { /* return { token, end } or null */ },
       render(token, helpers) { /* return an HTML string */ }
     }]
   });
   ```

   Tags are tried before the built-in syntax. The full contract is at the top of
   `js/markdown.js`, and `pill.js` is a complete inline example.
2. If it needs styles, put them in `tags/<name>.css` and load that from the script,
   as `pill.js` does. Tag stylesheets go in before the theme's, so a theme can restyle
   a tag with plain selectors. Follow `html[data-color-scheme="dark"]` for dark mode.
3. Add `<script src="tags/<name>.js" defer></script>` to `index.html`, after
   `js/markdown.js` and before `js/app.js`.

Output is HTML, so escape every piece of document text that goes into it. Mark an
element `data-toc-keep` to have it copied into the sidebar (and left out of the
heading's link) when it appears in a heading.
