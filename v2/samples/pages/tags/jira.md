---
icon: ticket
---

# Jira tickets

A `<jira>` is a small card for a Jira ticket: its type, key, status and title, and if
you like a description, priority, assignee and story points. The card carries Jira's
blue bar down its left edge.

<jira key="WEB-142" type="story" status="In progress" title="Add a dark mode to the docs site" priority="medium" assignee="Priya Raman" points="5">
Readers can switch between light and dark from the header. The choice is
**remembered** between visits.
</jira>

<jira key="WEB-97" type="bug" status="Blocked" title="Theme menu closes when the page scrolls on iOS" priority="high" assignee="Sam Lee" />

<jira key="WEB-120" type="task" status="Done" title="Write the release notes for 2.0" priority="low" />

```markdown
<jira key="WEB-142" type="story" status="In progress" title="Add a dark mode to the docs site" priority="medium" assignee="Priya Raman" points="5">
Readers can switch between light and dark from the header. The choice is
**remembered** between visits.
</jira>

<jira key="WEB-97" type="bug" status="Blocked" title="Theme menu closes when the page scrolls on iOS" priority="high" assignee="Sam Lee" />
```

The opening tag stays on one line. Without a body, end it with `/>`; with one, the body
is the description, in Markdown.

## Types

<left-right gap="small">
<left>

<jira key="DOC-1" type="epic" status="In progress" title="Docs site 2.0" />
<jira key="DOC-8" type="feature" status="To do" title="Search across all pages" />
<jira key="DOC-14" type="improvement" status="In review" title="Faster page loads" />
<jira key="DOC-15" type="subtask" status="Done" title="Cache the site index" />

</left>
<right>

<jira key="DOC-22" type="spike" status="On hold" title="Try a static search index" />
<jira key="DOC-31" type="bug" status="Rejected" title="Links break in Safari 15" />
<jira key="DOC-40" type="task" status="Backlog" title="Update the screenshots" />
<jira key="DOC-41" type="story" status="Closed" title="Print-friendly pages" />

</right>
</left-right>

`story` (the default), `bug`, `task`, `epic`, `subtask`, `improvement`, `feature` and
`spike`. `user story`, `sub-task`, `new feature`, `defect` and `research` work too.

## Status colours

The status is shown as you write it. Its colour follows the words, as Jira groups them:

| Words | Colour |
|---|---|
| to do, open, backlog, anything else | grey |
| in progress, in review, testing, QA | blue |
| done, closed, resolved, released, merged | green |
| blocked, rejected, failed, cancelled | red |
| on hold, waiting, pending | yellow |

`status-color="purple"` (or grey, blue, green, red, yellow) picks one yourself.

## Attributes

| Attribute | |
|---|---|
| `key` | the ticket number, e.g. `WEB-142` |
| `title` | the summary |
| `type` | the issue type (above) |
| `status` | any text, shown as a lozenge |
| `priority` | `highest`, `high`, `medium`, `low`, `lowest` (or `blocker`, `critical`, `major`, `minor`, `trivial`) |
| `assignee` | a name, shown with its initials |
| `points` | story points |
| `url` | makes the key a link to the ticket |

Each theme fits the card to its look. The blue bar shows in most of them; Neumorphic
raises the card instead, and Editorial sets it as a news brief between rules.
