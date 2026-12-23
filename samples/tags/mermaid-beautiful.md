---
icon: sparkles
beautiful-mermaid: true
---
# Beautiful Mermaid

Add `beautiful-mermaid: true` to a page's front matter and its Mermaid diagrams are
drawn in a polished style, in the spirit of the [flowchart tag](flowcharts.md). Put it in
a website's `index.yaml` instead and every page gets it.

```yaml
---
beautiful-mermaid: true
---
```

What changes:

- **Boxes** become tinted cards with rounded corners and a soft shadow. Each kind of box
  has its own colour: steps take the accent, decisions are amber, start and end points
  green, data stores violet, and inputs and outputs teal.
- **Arrows** are quieter, with smooth curves, and their **labels** sit in small pills.
- **Groups** (subgraphs) get a lightly tinted, dashed frame.
- **Charts** use the theme's palette: pies become donuts, and mindmaps, timelines and
  gantt bars are colour-coded.
- **Each theme has its own look.** Default draws crisp cards on a dotted canvas,
  Material uses borderless tonal shapes on a tonal panel, and Paper sketches the
  diagram by hand in ink. Try them from the palette menu.

A node with its own `style` or `classDef` keeps its colours. Without the setting,
diagrams look as they always did (see [Mermaid diagrams](mermaid.md)).

## Flowchart

```mermaid
flowchart LR
  start([Draft ready]) --> review{Review}
  review -->|changes| edit[Edit the page]
  edit --> review
  review -->|approved| build[[Build the site]]
  build --> store[(Archive)]
  build --> publish[/Publish/]
  publish --> done([Readers])
```

## Groups

```mermaid
flowchart TB
  subgraph Browser
    page[Page] --> viewer[Viewer]
  end
  subgraph Server
    index[(index.yaml)]
    md[(Markdown files)]
  end
  viewer -->|fetch| index
  viewer -->|fetch| md
  viewer --> theme{Theme?}
  theme -->|default| css[Default CSS]
  theme -->|paper| paper[Paper CSS]
```

## Sequence diagram

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant V as Viewer
  participant S as Server
  B->>V: open ?page=welcome.md
  V->>S: GET index.yaml
  S-->>V: the site's pages
  loop every page
    V->>S: GET the Markdown
    S-->>V: text
  end
  Note right of V: render, then draw diagrams
  V-->>B: the page
```

## Class diagram

```mermaid
classDiagram
  class Markdown {
    +renderDocument(text, options)
    +blockTag(definition)
  }
  class Tag {
    +name
    +render(token, helpers)
  }
  Markdown "1" o-- "*" Tag : extensions
```

## State diagram

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> Shown : fetched
  Loading --> Error : 404
  Error --> Loading : retry
  Shown --> Loading : another page
  Shown --> [*]
```

## Entity relationship

```mermaid
erDiagram
  SITE ||--o{ SECTION : has
  SECTION ||--|{ PAGE : lists
  PAGE }o--o{ TAG : uses
```

## Gantt chart

```mermaid
gantt
  title Release plan
  dateFormat YYYY-MM-DD
  section Viewer
    Themes        :done,   t1, 2026-01-05, 10d
    Websites      :done,   t2, after t1, 14d
    Diagrams      :active, t3, after t2, 7d
  section Docs
    Guide         :        t4, after t2, 12d
    Launch        :crit,   t5, after t4, 3d
```

## Pie chart

```mermaid
pie title Where the code goes
  "Renderer" : 34
  "Custom tags" : 41
  "Themes" : 15
  "Websites" : 10
```

## Mindmap

```mermaid
mindmap
  root((Viewer))
    Themes
      Default
      Material
      Paper
    Tags
      Pills
      Flowcharts
      Mermaid
    Websites
      Navigation
      Search
```

## Timeline

```mermaid
timeline
  title The viewer
  January : Themes : Code blocks
  February : Custom tags : Flowcharts
  March : Websites : Splash pages
  April : Mermaid : Beautiful diagrams
```
