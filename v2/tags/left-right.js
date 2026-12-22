/*
 * tags/left-right.js: the <left-right> tag, two pieces of content side by side.
 *
 *   <left-right>
 *   <left>
 *   Any Markdown: text, a picture, code, other tags.
 *   </left>
 *   <right>
 *   The other half.
 *   </right>
 *   </left-right>
 *
 * Without <left> and <right>, a line of only "---" splits the body (the part before it
 * goes left).
 *
 * Attributes
 *   ratio    the columns' widths: 1:1 (default), 2:1, 1:2, 3:2, 60/40, ... (also: split)
 *   align    top (default), center or bottom: how the two line up vertically
 *   gap      small, normal (default) or large
 *   divider  a thin line between the two
 *   reverse  on narrow screens, put the right side first
 *   stack    never | always: keep side by side on phones, or always one above the other
 *
 * Below ~640px the two go one above the other (left first) unless stack="never".
 * Headings inside appear in "On this page" as usual. Styled by tags/left-right.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const on = (v) => v === true || /^(true|yes|on|1)$/i.test(String(v));
  const word = (v, allowed, fallback) => {
    const s = String(v || '').trim().toLowerCase();
    return allowed.includes(s) ? s : fallback;
  };

  // "2:1", "2/1", "60/40", "60-40", "2fr 1fr" -> [2, 1]
  function ratio(value) {
    const m = /^\s*(\d+(?:\.\d+)?)\s*(?:fr)?\s*[:/\-x ]\s*(\d+(?:\.\d+)?)\s*(?:fr)?\s*$/i.exec(String(value || ''));
    if (!m) return null;
    const a = parseFloat(m[1]), b = parseFloat(m[2]);
    return a > 0 && b > 0 ? [a, b] : null;
  }

  // <left> and <right> on their own are plain blocks
  for (const side of ['left', 'right']) {
    MDView.markdown.blockTag({
      name: side,
      render: (token, h) => `<div class="lr-side lr-${side}">\n${h.renderBlocks(token.children)}\n</div>`,
    });
  }

  MDView.markdown.blockTag({
    name: 'left-right',
    render(token, h) {
      const a = token.attrs;
      const kids = token.children;
      let left = kids.filter((t) => t.type === 'left');
      let right = kids.filter((t) => t.type === 'right');
      let leftHtml, rightHtml;
      if (left.length || right.length) {
        leftHtml = left.map((t) => h.renderBlocks(t.children)).join('\n');
        rightHtml = right.map((t) => h.renderBlocks(t.children)).join('\n');
      } else {
        const cut = kids.findIndex((t) => t.type === 'hr');
        leftHtml = h.renderBlocks(cut < 0 ? kids : kids.slice(0, cut));
        rightHtml = cut < 0 ? '' : h.renderBlocks(kids.slice(cut + 1));
      }

      const r = ratio(a.ratio || a.split) || [1, 1];
      const classes = ['left-right',
        `lr-align-${word(a.align || a.valign, ['top', 'center', 'middle', 'bottom'], 'top').replace('middle', 'center')}`,
        `lr-gap-${word(a.gap, ['small', 'normal', 'large', 'none'], 'normal')}`];
      if (on(a.divider)) classes.push('lr-divider');
      if (on(a.reverse)) classes.push('lr-reverse');
      const stack = word(a.stack, ['never', 'always', 'auto'], 'auto');
      if (stack !== 'auto') classes.push(`lr-stack-${stack}`);
      const style = r[0] === r[1] ? '' : ` style="--lr-left: ${r[0]}fr; --lr-right: ${r[1]}fr"`;
      return `<div class="${classes.join(' ')}"${style}>` +
        `<div class="lr-side lr-left">\n${leftHtml}\n</div>` +
        `<div class="lr-side lr-right">\n${rightHtml}\n</div></div>`;
    },
  });

  if (MDView.addStylesheet && typeof document !== 'undefined' && document.currentScript) {
    MDView.addStylesheet('left-right.css', document.currentScript.src);
  }
})(typeof window !== 'undefined' ? window : globalThis);
