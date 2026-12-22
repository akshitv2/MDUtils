---
icon: columns-2
---

# Side by side

A `<left-right>` puts two pieces of content next to each other: text beside a picture,
code beside its output, before beside after. On phones they go one above the other.

<left-right align="center">
<left>

### Write it once

Plain Markdown files, a small index for the pages, and no build step. Open the folder
in a browser and it is a website.

</left>
<right>

![A notebook drawing](../../media/notebook-art.svg)

</right>
</left-right>

```markdown
<left-right align="center">
<left>

### Write it once

Plain Markdown files, a small index for the pages, and no build step.

</left>
<right>

![A notebook drawing](../../media/notebook-art.svg)

</right>
</left-right>
```

Leave a blank line after `<left>` and before `</left>` (the same for `<right>`) so the
Markdown inside is read as usual.

## Code and its result

<left-right ratio="3:2" divider>
<left>

```js
const total = [4, 8, 15]
  .map((n) => n * 2)
  .reduce((a, b) => a + b, 0);
console.log(total);
```

</left>
<right>

<terminal title="node">
$ node total.js
54
</terminal>

</right>
</left-right>

```markdown
<left-right ratio="3:2" divider>
<left>
...a code block...
</left>
<right>
...a terminal...
</right>
</left-right>
```

## Without the inner tags

A line of `---` splits the body instead: the part before it goes left. Leave a blank line
above the `---`, or Markdown reads the line before it as a heading.

<left-right>
**Before.** Every page had its own copy of the menu, and they drifted apart.

---

**After.** The menu comes from one index file, so every page shows the same one.
</left-right>

```markdown
<left-right>
**Before.** Every page had its own copy of the menu.

---

**After.** The menu comes from one index file.
</left-right>
```

## Attributes

| Attribute | |
|---|---|
| `ratio` | the widths: `1:1` (default), `2:1`, `1:2`, `3:2`, `60/40`, ... |
| `align` | `top` (default), `center` or `bottom` |
| `gap` | `none`, `small`, `normal` (default) or `large` |
| `divider` | a thin line between the two |
| `reverse` | on phones, show the right side first |
| `stack` | `never` keeps them side by side on phones; `always` puts one above the other everywhere |

Any Markdown and any tag can go on either side: cards, steps, Jira tickets, terminals,
even another `<left-right>`.
