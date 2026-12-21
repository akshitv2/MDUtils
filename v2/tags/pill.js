/*
 * tags/pill.js: the <pill> tag, a coloured status label like Confluence's status macro.
 *
 *   <pill>Backlog</pill>                 grey, the default
 *   <pill green>Done</pill>              a colour by name
 *   <pill color="green">Done</pill>      the same, written as an attribute
 *
 * Colours: grey, red, orange, yellow, lime, green, teal, blue, indigo, purple, pink,
 * brown; also gray, neutral, success (green), info (blue), warning (yellow) and
 * danger / error (red). An unknown colour shows grey and logs a warning.
 *
 * The text is plain (no Markdown inside) and stays on one line. A pill inside a code
 * span stays literal, and \<pill> writes the tag as text. The pill renders as
 *   <span class="pill pill-green" data-toc-keep>Done</span>
 * styled by tags/pill.css, which this script loads; a theme can restyle .pill and
 * .pill-<colour>. data-toc-keep copies the pill into the sidebar when it sits in a
 * heading.
 */
(function (global) {
  'use strict';

  const COLORS = ['grey', 'red', 'orange', 'yellow', 'lime', 'green', 'teal', 'blue', 'indigo', 'purple', 'pink', 'brown'];
  const ALIASES = {
    gray: 'grey', neutral: 'grey', default: 'grey',
    success: 'green', info: 'blue', warning: 'yellow', danger: 'red', error: 'red',
  };
  const DEFAULT = 'grey';

  // <pill ...>text</pill>, at the position the parser is at. The text may not hold "<"
  // or a line break, so a stray "<pill>" never swallows the rest of a paragraph.
  const PILL = /<pill(?:\s+([^<>\n]*?))?\s*>([^<\n]*?)<\/pill\s*>/iy;
  // what may sit between "<pill" and ">": green | color=green | color="green" | color='green'
  const ARG = /^(?:colou?r\s*=\s*)?(["']?)([a-z]+)\1$/i;

  const warned = new Set();
  function colorOf(arg) {
    if (arg == null || arg.trim() === '') return DEFAULT;
    const m = ARG.exec(arg.trim());
    const name = m && m[2].toLowerCase();
    const color = name && (COLORS.includes(name) ? name : ALIASES[name]);
    if (color) return color;
    if (!warned.has(arg) && typeof console !== 'undefined') {
      warned.add(arg);
      console.warn(`[mdview] <pill ${arg}>: unknown colour, using ${DEFAULT}. Colours: ${COLORS.join(', ')}.`);
    }
    return DEFAULT;
  }

  const extension = {
    inline: [{
      name: 'pill',
      start: '<',
      tokenize(src, pos, helpers) {
        PILL.lastIndex = pos;
        const m = PILL.exec(src);
        if (!m) return null;
        const text = m[2].trim();
        if (!text) return null;
        const color = colorOf(m[1]);
        return {
          html: `<span class="pill pill-${color}" data-toc-keep>${helpers.escapeHtml(text)}</span>`,
          end: PILL.lastIndex,
        };
      },
    }],
  };

  const MDView = global.MDView;
  if (MDView && MDView.markdown) MDView.markdown.use(extension);

  // The stylesheet sits next to this script. It goes in before the theme's stylesheet,
  // so a theme's own .pill rules win without needing more specific selectors.
  if (typeof document !== 'undefined' && document.currentScript) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('pill.css', document.currentScript.src).href;
    link.dataset.tag = 'pill';
    document.head.insertBefore(link, document.querySelector('link[data-theme-link]'));
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { extension, COLORS, ALIASES };
})(typeof window !== 'undefined' ? window : globalThis);
