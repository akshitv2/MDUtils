/*
 * tags/monument.js: the <monument> tag, a few giant words, one below the other: the opening
 * of a portfolio, a poster, a title slide.
 *
 *   <monument text="John / Snow" shift="0 / 0.35">
 *   Python tech lead. I find where it *starts*, and fix it there.
 *   </monument>
 *
 * Attributes
 *   text    the words; "/" begins a new line. They are the page's level-1 heading
 *   shift   how far each line is moved to the right, in letter heights (default: 0)
 *   lower   keeps small letters small (default: all capitals)
 * The body (Markdown) stands above the words.
 *
 * On a slide with scenery (js/scenery.js) the words stand on the ground: snow covers their
 * feet and settles on their tops, and the python threads through the round ones.
 *
 * Renders .monument > h1.monument-words > .monument-line > .monument-letter, and
 * .monument-text. Styled by tags/monument.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  MDView.markdown.blockTag({
    name: 'monument',
    render(token, h) {
      const a = token.attrs;
      const lines = String(a.text || a.title || '').split('/').map((s) => s.trim()).filter(Boolean);
      const shifts = String(a.shift || '').split('/').map((s) => parseFloat(s) || 0);
      const body = token.children.length ? `<div class="monument-text">${h.renderBlocks(token.children)}</div>` : '';
      if (!lines.length) return body;
      const letters = (s) => [...s].map((ch) => (ch === ' ' ? '<span class="monument-space"> </span>' : `<span class="monument-letter">${h.escapeHtml(ch)}</span>`)).join('');
      const longest = Math.max(...lines.map((l, i) => l.length + (shifts[i] || 0) * 1.3));
      const rows = lines.map((l, i) => `<span class="monument-line" style="--shift:${shifts[i] || 0}">${letters(l)}</span>`).join(' ');
      return `<div class="monument${a.lower ? ' monument-lower' : ''}" style="--letters:${longest.toFixed(2)};--lines:${lines.length}">` +
        `<h1 class="monument-words" id="${h.slug(lines.join(' '))}">${rows}</h1>${body}</div>`;
    },
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('monument.css', document.currentScript.src);
})(typeof window !== 'undefined' ? window : globalThis);
