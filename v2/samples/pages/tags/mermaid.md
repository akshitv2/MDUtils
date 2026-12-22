---
icon: workflow
---
# Mermaid diagrams

Write a [Mermaid](https://mermaid.js.org) diagram in a code block marked `mermaid`, and
the page draws it. Every Mermaid diagram type works. The diagrams take the theme's
colours and font, and follow light and dark mode. Hover over one for its **Source**
button.

````markdown
```mermaid
flowchart LR
  A[Write] --> B{Review}
  B -->|changes| A
  B -->|approved| C[Publish]
```
````

Mermaid is loaded from a CDN the first time a page has a diagram, so it needs a
connection. A diagram with a mistake shows its source, with the reason above it.

Want them to look more polished? Add `beautiful-mermaid: true` to the front matter:
see [Beautiful Mermaid](mermaid-beautiful.md) for the same diagrams in each theme's style.

## Flowchart

```mermaid
flowchart LR
  A[Write] --> B{Review}
  B -->|changes| A
  B -->|approved| C[Publish]
  C --> D([Readers])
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
  V->>S: GET pages/welcome.md
  S-->>V: Markdown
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
      Paper
    Tags
      Pills
      Flowcharts
      Mermaid
    Websites
```

## A diagram with a mistake

```mermaid
flowchart LR
  A --> B -->
```
