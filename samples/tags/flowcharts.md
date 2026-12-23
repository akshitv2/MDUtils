---
icon: workflow
toc: left           # this page's headings are on the left (the default is the right)
---

# Flowcharts

A `<flowchart>` lays out card-like nodes and draws the arrows between them.

## A small one

<flowchart direction="horizontal" arrows="curved" title="Publishing a page">
<node-1 title="Write" icon="pencil" color="blue">
A Markdown file.
</node-1>
<node-2 title="List it" icon="list" color="purple">
Add it to `index.yaml`.
</node-2>
<node-3 title="Publish" icon="rocket" color="green">
Push the folder.
</node-3>
<arrows>
1 -> 2 -> 3
</arrows>
</flowchart>

## Placing the nodes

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

## Branches and labels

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

## Long flows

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

## Syntax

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
