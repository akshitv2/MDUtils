---
icon: tag
---

# Status pills

A pill is a coloured status label, like Confluence's status macro. It sits in running
text: the release is <pill green>Done</pill>, the docs are <pill yellow>In review</pill>
and the migration is <pill red>Blocked</pill>.

## Colours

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
and `neutral`.

## In headings <pill teal>New</pill>

A pill in a heading also shows in the headings column. Pills work in lists as well:

- [x] Parser extension <pill green>Done</pill>
- [ ] Theme overrides <pill blue>In progress</pill>
- [ ] Nested tags <pill>Backlog</pill>

## As plain text

To show the tag itself as text, put it in a code span or escape it: \<pill>Done</pill>.
