/*
 * tags/reveal.js: the <reveal> tag, content hidden behind a button until clicked, like
 * Confluence's expand macro. For answers, spoilers, long code or optional detail.
 *
 *   <reveal label="Show the answer">
 *   Any Markdown: paragraphs, code blocks, other tags.
 *   </reveal>
 *
 * Attributes
 *   label   the button text (default "Show more"); `title` works too
 *   open    start revealed
 *
 * Renders a native <details> element, so it works with the keyboard and screen readers
 * and needs no script. Headings inside are left out of the sidebar
 * (data-toc-skip), since they are hidden until revealed.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  MDView.markdown.blockTag({
    name: 'reveal',
    render(token, h) {
      const a = token.attrs;
      const label = typeof (a.label || a.title) === 'string' && (a.label || a.title).trim() ? (a.label || a.title) : 'Show more';
      return `<details class="reveal" data-toc-skip${a.open ? ' open' : ''}>` +
        `<summary class="reveal-summary"><span class="reveal-label">${h.renderInline(label)}</span></summary>` +
        `<div class="reveal-body">\n${h.renderBlocks(token.children)}\n</div></details>`;
    },
  });

  if (MDView.addStylesheet && typeof document !== 'undefined' && document.currentScript) {
    MDView.addStylesheet('reveal.css', document.currentScript.src);
  }
})(typeof window !== 'undefined' ? window : globalThis);
