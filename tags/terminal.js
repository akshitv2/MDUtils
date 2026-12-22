/*
 * tags/terminal.js: the <terminal> tag, shell commands and their output in a terminal
 * window: a title bar with window buttons, a dark screen, coloured prompts.
 *
 *   <terminal title="~/site">
 *   $ npm install
 *   added 120 packages in 3s
 *   $ python build.py
 *   ✓ dist/index.html written
 *   </terminal>
 *
 * The body is shown exactly as written (no Markdown). It may also be wrapped in a code
 * fence, which is dropped. A line that starts with a prompt is a command: "$ ", "% ",
 * "# " (as root), "❯ ", "PS> " or "PS C:\path> ", "C:\path> ", or the `prompt` attribute's.
 * Commands are highlighted as shell (PowerShell after a PS prompt). Other lines are
 * output; lines starting with error / warning / success words or ✗ ⚠ ✓ are coloured.
 * A prompt alone on the last line shows a blinking cursor.
 *
 * Attributes
 *   title    the title bar text (default "Terminal")
 *   prompt   an extra prompt to recognise, e.g. prompt=">>>" or prompt="mysql>"
 *   lang     the language of the commands (default bash; powershell after "PS")
 *   os       mac (default: three coloured dots on the left) or windows (buttons on the right)
 *   copy     false hides the copy button (it copies the commands, without prompts)
 *
 * Renders .terminal > .term-bar + .term-screen > .term-line (.term-cmd | .term-out),
 * styled by tags/terminal.css. The screen is not a <pre>, so the page's code-block
 * header is not added to it.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const FENCE = /^\s*(`{3,}|~{3,})/;
  const PROMPTS = [
    /^(PS(?: [^>\n]*)?>)\s?(.*)$/,          // PowerShell: PS> or PS C:\path>
    /^([A-Za-z]:\\[^>\n]*>)\s?(.*)$/,       // cmd: C:\path>
    /^(\$|%|#|❯|➜)(?:\s(.*)|$)/,          // $ % # ❯ ➜
  ];
  const TONES = [
    [/^\s*(?:✗|✖|×|error\b|err!|fatal\b|failed\b|traceback\b)/i, 'term-error'],
    [/^\s*(?:⚠|warn(?:ing)?\b)/i, 'term-warn'],
    [/^\s*(?:✓|✔|success\b|done\b|ok\b|passed\b)/i, 'term-ok'],
  ];
  const off = (v) => v === false || /^(false|no|off|0)$/i.test(String(v));
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

  function promptOf(line, extra) {
    if (extra && line.startsWith(extra)) return [extra, line.slice(extra.length).replace(/^\s/, '')];
    for (const re of PROMPTS) {
      const m = re.exec(line);
      if (m) return [m[1], m[2] || ''];
    }
    return null;
  }

  function highlight(code, lang) {
    const hl = MDView.highlight && code.trim() ? MDView.highlight.highlight(code, lang) : null;
    return hl == null ? esc(code) : hl;
  }

  function render(token, h) {
    const a = token.attrs;
    let lines = token.lines.slice();
    // a fence around the body is only a wrapper
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    if (lines.length >= 2 && FENCE.test(lines[0]) && FENCE.test(lines[lines.length - 1])) lines = lines.slice(1, -1);

    const extra = typeof a.prompt === 'string' && a.prompt.trim() ? a.prompt.trim() : null;
    const asked = typeof a.lang === 'string' && a.lang.trim() ? a.lang.trim() : null;
    const rows = lines.map((line, i) => {
      const p = promptOf(line, extra);
      if (p) {
        const lang = asked || (/^PS\b|^[A-Za-z]:\\/.test(p[0]) ? 'powershell' : 'bash');
        const last = i === lines.length - 1 && !p[1].trim();
        return `<div class="term-line term-cmd"><span class="term-prompt">${esc(p[0])}</span> ` +
          `<span class="term-input">${highlight(p[1], lang)}</span>${last ? '<span class="term-cursor" aria-hidden="true"></span>' : ''}</div>`;
      }
      const tone = (TONES.find(([re]) => re.test(line)) || [])[1];
      return `<div class="term-line term-out${tone ? ` ${tone}` : ''}">${line ? esc(line) : ''}</div>`;
    });

    const title = typeof a.title === 'string' && a.title.trim() ? a.title : 'Terminal';
    const os = /^win/i.test(String(a.os || '')) ? 'windows' : 'mac';
    const copy = !off(a.copy) && lines.some((l) => promptOf(l, extra));
    const copyButton = copy
      ? '<button class="term-copy" type="button" title="Copy the commands"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg><span>Copy</span></button>'
      : '';
    const buttons = '<span class="term-buttons" aria-hidden="true"><i></i><i></i><i></i></span>';
    return `<figure class="terminal term-${os}"${extra ? ` data-prompt="${esc(extra)}"` : ''}>` +
      `<figcaption class="term-bar">${os === 'mac' ? buttons : ''}<span class="term-title">${esc(title)}</span>${copyButton}${os === 'windows' ? buttons : ''}</figcaption>` +
      `<div class="term-screen" tabindex="0" role="region" aria-label="${esc(title)}">${rows.join('')}</div></figure>`;
  }

  // the body stays as written: read the tag here instead of through blockTag
  const start = /^ {0,3}<terminal(?=[\s>/])/i;
  MDView.markdown.use({
    block: [{
      name: 'terminal',
      interrupts: (line) => start.test(line),
      tokenize(lines, i, helpers) {
        if (!start.test(lines[i])) return null;
        const tag = helpers.readBlockTag(lines, i, 'terminal');
        if (!tag) return null;
        return { token: { type: 'terminal', attrs: tag.attrs, lines: tag.body }, end: tag.end };
      },
      render,
    }],
  });

  // ------------------------------------------------------------------ copy button
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* below */ }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.className = 'term-copy-area';
    document.body.append(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
    return ok;
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('click', async (e) => {
      const button = e.target.closest && e.target.closest('.term-copy');
      if (!button) return;
      const term = button.closest('.terminal');
      const text = [...term.querySelectorAll('.term-cmd .term-input')].map((el) => el.textContent).filter((t) => t.trim()).join('\n');
      const ok = await copyText(text);
      const label = button.querySelector('span');
      button.classList.toggle('copied', ok);
      label.textContent = ok ? 'Copied' : 'Copy failed';
      clearTimeout(button._reset);
      button._reset = setTimeout(() => { button.classList.remove('copied'); label.textContent = 'Copy'; }, 1600);
    });
  }

  if (MDView.addStylesheet && typeof document !== 'undefined' && document.currentScript) {
    MDView.addStylesheet('terminal.css', document.currentScript.src);
  }
})(typeof window !== 'undefined' ? window : globalThis);
