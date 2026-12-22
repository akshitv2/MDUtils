/*
 * tags/callout.js: the <callout> tag, a coloured box that sets a note, tip or warning
 * apart from the text around it, with an icon and a title.
 *
 *   <callout type="warning" title="Back up first">
 *   The migration rewrites every page. **Copy the folder** before you start.
 *   </callout>
 *
 *   <callout tip>A short tip on one line.</callout>
 *
 * GitHub's alert syntax works too, so Markdown written for GitHub shows the same way:
 *
 *   > [!NOTE]
 *   > Useful information.
 *
 *   > [!WARNING] A title of your own
 *   > ...
 *
 *   > [!TIP]-        a "-" after the type folds the callout (closed); "+" folds it, open
 *
 * Types (type="..." or the bare word): note (the default), info, tip, success, important,
 * warning, caution, danger, error, question, example, quote. GitHub's five (NOTE, TIP,
 * IMPORTANT, WARNING, CAUTION) and Obsidian's names map onto these.
 *
 * Attributes
 *   title     the heading; without it the type's name ("Warning"); title="none" leaves
 *             the heading out (the icon then sits beside the text)
 *   icon      false hides the icon
 *   collapse  folds the callout behind its title: collapse (closed) or collapse="open"
 *
 * The body is Markdown, other tags included. Renders aside.callout.callout-<type> >
 * .callout-head (.callout-icon, .callout-title) + .callout-body; with collapse, a
 * <details> instead of the aside. Styled by tags/callout.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const TYPES = {
    note: 'Note', info: 'Info', tip: 'Tip', success: 'Success', important: 'Important',
    warning: 'Warning', danger: 'Danger', question: 'Question', example: 'Example', quote: 'Quote',
  };
  const ALIASES = {
    information: 'info', hint: 'tip', check: 'success', done: 'success', ok: 'success',
    caution: 'danger', error: 'danger', bug: 'danger', failure: 'danger', fail: 'danger', missing: 'danger',
    attention: 'warning', warn: 'warning', help: 'question', faq: 'question', abstract: 'note',
    summary: 'note', tldr: 'note', todo: 'info', cite: 'quote',
  };
  // the label GitHub shows for its own names
  const LABELS = { caution: 'Caution', error: 'Error' };

  // icons: 24px strokes, drawn in the callout's colour
  const P = {
    note: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16.5v-5M12 7.6v-.1"/>',
    info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16.5v-5M12 7.6v-.1"/>',
    tip: '<path d="M9 18h6M10 21.5h4M12 2.5a6.5 6.5 0 0 0-3.9 11.7c.6.5.9 1.2.9 2V17h6v-.8c0-.8.3-1.5.9-2A6.5 6.5 0 0 0 12 2.5Z"/>',
    success: '<circle cx="12" cy="12" r="9.5"/><path d="m7.8 12.3 2.8 2.8 5.6-5.8"/>',
    important: '<path d="M4 4.5h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-9l-5 4v-4H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1Z"/><path d="M12 8v4.5M12 15.2v-.1"/>',
    warning: '<path d="M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9.5v4M12 17v-.1"/>',
    danger: '<path d="M8.2 2.5h7.6l5.7 5.7v7.6l-5.7 5.7H8.2l-5.7-5.7V8.2Z"/><path d="M12 7.5v5.5M12 16.4v-.1"/>',
    question: '<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.5-2.7 4M12 17.2v-.1"/>',
    example: '<path d="M4 6.5h16M4 12h16M4 17.5h10"/>',
    quote: '<path d="M7.5 7C5.3 7 4 8.6 4 10.8S5.3 14.5 7.3 14.5c0 1.8-1 3-2.8 3.5M17.5 7c-2.2 0-3.5 1.6-3.5 3.8s1.3 3.7 3.3 3.7c0 1.8-1 3-2.8 3.5"/>',
  };
  const icon = (type) => `<svg class="callout-icon" viewBox="0 0 24 24" aria-hidden="true">${P[type]}</svg>`;
  const off = (v) => v === false || /^(false|no|off|0|none)$/i.test(String(v));

  // "warning" -> ['warning', 'Warning'];  unknown -> null
  function typeOf(word) {
    const w = String(word || '').trim().toLowerCase();
    if (TYPES[w]) return [w, TYPES[w]];
    if (ALIASES[w]) return [ALIASES[w], LABELS[w] || TYPES[ALIASES[w]]];
    return null;
  }

  const warned = new Set();
  function pickType(attrs) {
    if (attrs.type != null) {
      const t = typeOf(attrs.type);
      if (t) return t;
      if (!warned.has(attrs.type)) {
        warned.add(attrs.type);
        console.warn(`[mdview] <callout type="${attrs.type}">: unknown type, using note. Types: ${Object.keys(TYPES).join(', ')}.`);
      }
      return ['note', TYPES.note];
    }
    for (const [k, v] of Object.entries(attrs)) {   // <callout warning>
      if (v === true) { const t = typeOf(k); if (t) return t; }
    }
    return ['note', TYPES.note];
  }

  // title: undefined (the type's label), '' / none (no heading), or inline Markdown
  function build({ type, label, title, showIcon, fold, bodyHtml, h }) {
    const bare = title != null && (title === '' || off(title));
    const head = bare ? '' :
      `${showIcon ? icon(type) : ''}<span class="callout-title">${title != null ? h.renderInline(String(title)) : label}</span>`;
    const classes = `callout callout-${type}${bare ? ' callout-bare' : ''}${showIcon ? '' : ' callout-no-icon'}`;
    if (fold && !bare) {
      return `<details class="${classes} callout-fold"${fold === 'open' ? ' open' : ''}>` +
        `<summary class="callout-head">${head}<svg class="callout-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></summary>` +
        `<div class="callout-body">\n${bodyHtml}\n</div></details>`;
    }
    return `<aside class="${classes}" role="note" aria-label="${label}">` +
      (bare ? (showIcon ? icon(type) : '') : `<div class="callout-head">${head}</div>`) +
      `<div class="callout-body">\n${bodyHtml}\n</div></aside>`;
  }

  MDView.markdown.blockTag({
    name: 'callout',
    render(token, h) {
      const a = token.attrs;
      const [type, label] = pickType(a);
      const collapse = a.collapse != null ? a.collapse : a.collapsible;
      const fold = collapse == null || off(collapse) ? null : (/^open$/i.test(String(collapse)) ? 'open' : 'closed');
      return build({
        type, label,
        title: typeof a.title === 'string' ? a.title : undefined,
        showIcon: !off(a.icon == null ? true : a.icon),
        fold, bodyHtml: h.renderBlocks(token.children), h,
      });
    },
  });

  // ------------------------------------------------------------------ > [!NOTE] alerts
  // A quote whose first line is [!TYPE], optionally followed by -/+ and a title. The quote
  // goes on while lines start with ">".
  const ALERT = /^ {0,3}>[ \t]?\[!([A-Za-z]+)\]([-+]?)[ \t]*(.*)$/;
  const QUOTE_LINE = /^ {0,3}>[ \t]?(.*)$/;
  MDView.markdown.use({
    block: [{
      name: 'callout-alert',
      tokenize(lines, i, helpers) {
        const m = ALERT.exec(lines[i]);
        if (!m) return null;
        const t = typeOf(m[1]);
        if (!t) return null;   // [!something] that is not a type: an ordinary quote
        const body = [];
        let j = i + 1;
        while (j < lines.length) {
          const q = QUOTE_LINE.exec(lines[j]);
          if (!q) break;
          body.push(q[1]);
          j++;
        }
        return {
          token: {
            type: 'callout-alert', calloutType: t[0], label: t[1],
            title: m[3].trim() || undefined, fold: m[2] === '-' ? 'closed' : m[2] === '+' ? 'open' : null,
            children: helpers.parseBlocks(body),
          },
          end: j,
        };
      },
      render(token, h) {
        return build({
          type: token.calloutType, label: token.label, title: token.title, showIcon: true,
          fold: token.fold, bodyHtml: h.renderBlocks(token.children), h,
        });
      },
    }],
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('callout.css', document.currentScript.src);
})(typeof window !== 'undefined' ? window : globalThis);
