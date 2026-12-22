---
icon: terminal
---

# Terminal

A `<terminal>` shows shell commands and what they print, in a terminal window. Lines
that start with a prompt are commands; the rest is output.

<terminal title="~/site — zsh">
$ npm create vite@latest docs -- --template vanilla
✓ Scaffolding project in ./docs
$ cd docs && npm install
added 12 packages, and audited 13 packages in 2s
found 0 vulnerabilities
$ python -m http.server 8000
Serving HTTP on 0.0.0.0 port 8000 (http://0.0.0.0:8000/) ...
$
</terminal>

The **Copy** button copies the commands only, one per line, without the prompts or the
output. A prompt alone on the last line shows a blinking cursor.

```markdown
<terminal title="~/site — zsh">
$ npm create vite@latest docs -- --template vanilla
✓ Scaffolding project in ./docs
$ cd docs && npm install
added 12 packages, and audited 13 packages in 2s
$
</terminal>
```

## Prompts

`$`, `%`, `#` (as root), `❯` and `➜` start a command, and so do PowerShell's `PS>` and
`PS C:\path>` and cmd's `C:\path>`. Commands after a PowerShell prompt are highlighted as
PowerShell. Add your own with `prompt`, for a REPL or a database shell:

<terminal title="Windows PowerShell" os="windows">
PS C:\Users\dev> Get-ChildItem -Filter *.md | Measure-Object
Count    : 14
PS C:\Users\dev> python build.py --site samples/index.yaml
warning: no favicon set; using the default
✓ dist/index.html (438 KB)
</terminal>

<terminal title="python3" prompt=">>>">
>>> import json
>>> json.dumps({"theme": "retro"})
'{"theme": "retro"}'
>>> 1 / 0
Traceback (most recent call last):
ZeroDivisionError: division by zero
</terminal>

```markdown
<terminal title="Windows PowerShell" os="windows">
PS C:\Users\dev> Get-ChildItem -Filter *.md | Measure-Object
Count    : 14
</terminal>

<terminal title="python3" prompt=">>>">
>>> import json
</terminal>
```

## Coloured output

Output lines starting with `error`, `fatal`, `failed`, `✗` or `✖` are red; `warning` or
`⚠` yellow; `✓`, `✔`, `done`, `ok`, `success` or `passed` green. Everything else is grey,
so the commands stand out.

## Attributes

| Attribute | |
|---|---|
| `title` | the title bar text (default "Terminal") |
| `prompt` | an extra prompt to recognise, e.g. `>>>` or `mysql>` |
| `lang` | the commands' language for highlighting (default `bash`) |
| `os` | `mac` (default: three coloured dots) or `windows` (buttons on the right) |
| `copy` | `false` hides the copy button |

The body is shown exactly as written: no Markdown, no tags. It can also be wrapped in a
code fence (` ``` `), which is dropped, if your editor prefers that. The window is dark in
every theme; each theme gives it its own frame. Try the palette menu.
