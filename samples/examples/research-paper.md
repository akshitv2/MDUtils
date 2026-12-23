---
theme: research
icon: graduation-cap
---

# On Setting Markdown as a Research Paper

A. Writer and B. Reader\
*The Sample Pages, Markdown Viewer*

> We show what the Research theme does with an ordinary Markdown file. The title is
> centred, this quotation becomes the abstract, and sections, figures and references are
> numbered without the author typing a single number. Nothing here is a real study: the
> page is an example to copy.

## Introduction

Most papers in computing and mathematics share one look, that of the LaTeX article
class [2]. Its habits are easy to list: a Roman typeface, justified lines, and paragraphs
that begin with an indent instead of a gap.

This is the second paragraph of the section, so it is indented. Good line breaks matter
more than any ornament, and the classic account of how to choose them is still worth
reading [1]. A browser is less careful than TeX, but it hyphenates and justifies well
enough for the screen.

## Method

The theme reads the structure that is already in the file. An author needs only the
conventions below.

### Front matter of the paper

The paragraph after the title is the abstract. When a quotation follows that paragraph,
as on this page, the paragraph names the authors and the quotation is the abstract:

```markdown
# On Setting Markdown as a Research Paper

A. Writer and B. Reader

> We show what the Research theme does with an ordinary Markdown file.
```

### Figures

A picture with a line of *emphasis* directly under it is a figure, and the emphasis is
its caption.

![A drawing of the viewer's window](../media/viewer.svg)
*The viewer, drawn as a figure. The number is added by the theme.*

## Results

Tables use three horizontal rules and no vertical ones.

| Element | Written as | Set as |
|---|---|---|
| Section | `## Method` | 2 Method |
| Subsection | `### Figures` | 2.2 Figures |
| Caption | `*text*` under a picture | Figure 1: text |
| Reference | a numbered list | [1], [2] |

The other tags keep to the same manner, with thin rules and square corners:

<callout type="note" title="Remark">
References and Acknowledgements are recognised by their headings and get no section number.
</callout>

## Conclusion

A plain Markdown file is enough for a page that reads like a paper. Printing it from the
browser leaves out the navigation and the grey background.

## Acknowledgements

We thank the authors of the works below, whose habits this theme borrows.

## References

1. D. E. Knuth and M. F. Plass. Breaking paragraphs into lines. *Software: Practice and Experience*, 11(11):1119–1184, 1981.
2. L. Lamport. *LaTeX: A Document Preparation System*. Addison-Wesley, 2nd edition, 1994.
