---
icon: eye
---

# Reveal

`<reveal>` hides its content behind a button until the reader clicks it, like
Confluence's expand macro. It suits answers, spoilers and long listings. Set the
button text with `label`, and add `open` to start revealed.

<reveal label="What does 2 + 2 make?">
**4**, as long as nobody is rounding.
</reveal>

<reveal label="Show the full configuration">

```json
{
  "theme": "default",
  "file": "notes/setup.md",
  "tags": ["pill", "reveal", "cards", "steps", "choices"]
}
```

</reveal>
