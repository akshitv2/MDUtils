---
icon: panel-top
---

# Choices

`<choices>` shows one `<choice>` at a time, picked with tabs. Each set switches on its
own:

<choices>
<choice label="HTTPS">
```bash
git clone https://example.com/team/notebook.git
```
</choice>
<choice label="SSH">
```bash
git clone git@example.com:team/notebook.git
```
</choice>
</choices>

## Sets that switch together

Sets with the same `sync` name switch together, and the pick is remembered for the next
visit. Choose an operating system in either set below:

<choices sync="os">
<choice label="Windows">
```powershell
python -m http.server 8000
```
</choice>
<choice label="macOS">
```bash
python3 -m http.server 8000
```
</choice>
<choice label="Linux">
```bash
python3 -m http.server 8000 --bind 127.0.0.1
```
</choice>
</choices>

Then open the page:

<choices sync="os">
<choice label="Windows">Press **Win + R** and enter `http://localhost:8000`.</choice>
<choice label="macOS">Run `open http://localhost:8000`.</choice>
<choice label="Linux">Run `xdg-open http://localhost:8000`.</choice>
</choices>
