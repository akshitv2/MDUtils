# Custom tags (planned)

This folder will hold custom tags: extra Markdown syntax that renders to richer HTML
(for example callouts or tabs). **None are implemented yet.**

## How they will plug in

Each tag will be one script, `tags/<name>.js`, loaded after `js/markdown.js`. It will
register itself with the renderer's extension API, which already exists:

```js
MDView.markdown.use({
  block: [{
    name: 'note',
    tokenize(lines, i, helpers) { /* return { token, end } or null */ },
    render(token, helpers) { /* return an HTML string */ }
  }],
  inline: [{
    name: 'kbd',
    start: '[',
    tokenize(src, pos, helpers) { /* return { html, end } or null */ }
  }]
});
```

Extensions are tried before the built-in syntax. The full contract is documented at
the top of `js/markdown.js`. Loading the tag scripts (for example from a list in
`index.html`) is not built yet.
