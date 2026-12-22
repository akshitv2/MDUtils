---
theme: report
icon: file-text
---

# Docs site 2.0: weekly status report

**Week 51** · Prepared by the docs team · Status <pill green>On track</pill>

This report covers progress on the documentation site rebuild for the week ending
19 December. It is written in Markdown and shown in the **Report** theme, styled after a
Confluence page.

## Summary

| Area | Owner | Status | Notes |
|---|---|---|---|
| Site navigation | Priya Raman | <pill green>Done</pill> | Shipped to staging on Tuesday |
| Search | Sam Lee | <pill blue>In progress</pill> | Index builds; ranking still to tune |
| Dark mode | Priya Raman | <pill blue>In progress</pill> | Waiting on design review |
| PDF export | Alex Chen | <pill red>Blocked</pill> | Needs a decision on page sizes |
| Analytics | Unassigned | <pill grey>Not started</pill> | Planned for January |

### Highlights

- The new page tree is live on staging; feedback from the support team was positive.
- Page loads are down from 1.8 s to 0.6 s after caching the site index.
- Two more teams have moved their docs over (Billing and Mobile).

### Risks

> PDF export is blocked on a decision about page sizes (A4, Letter or both). Without it
> the January release slips by a week.

## Tickets

<left-right gap="small">
<left>

<jira key="DOC-142" type="story" status="In progress" title="Search across all pages" priority="high" assignee="Sam Lee" points="8" />
<jira key="DOC-150" type="task" status="In review" title="Dark mode for code blocks" priority="medium" assignee="Priya Raman" />

</left>
<right>

<jira key="DOC-151" type="bug" status="Blocked" title="PDF export cuts off wide tables" priority="highest" assignee="Alex Chen" />
<jira key="DOC-133" type="story" status="Done" title="Page tree in the sidebar" priority="medium" assignee="Priya Raman" points="5" />

</right>
</left-right>

## Next week

<steps>
<step title="Decide on PDF page sizes">Product and docs leads, Monday standup.</step>
<step title="Tune search ranking">Titles and headings weigh more than body text.</step>
<step title="Design review for dark mode">Wednesday, with the design system team.</step>
</steps>

## Appendix

<reveal label="How the numbers were measured">

Load times are the median of 50 cold loads of the five most visited pages, from the
London office, measured with:

```bash
for i in $(seq 50); do curl -o /dev/null -s -w '%{time_total}\n' https://docs.example.com/; done | sort -n | sed -n 25p
```

</reveal>

<choices>
<choice label="Staging">`https://docs-staging.example.com`</choice>
<choice label="Production">`https://docs.example.com`</choice>
</choices>
