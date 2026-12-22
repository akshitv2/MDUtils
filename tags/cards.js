/*
 * tags/cards.js: the <cards> and <card> tags, boxes laid out side by side.
 *
 *   <cards columns="3">
 *   <card title="Assist" highlight>
 *   <pill green>Active</pill>
 *
 *   Review and refine what already exists.
 *
 *   - Analyse documents
 *   - Suggest improvements
 *   </card>
 *   <card title="Prevent">Catch problems before they happen.</card>
 *   </cards>
 *
 * <cards> attributes
 *   columns   cards per row: any number (default: the number of cards, at most 3).
 *             Narrow screens get fewer per row, down to one (two when columns >= 4).
 * <card> attributes
 *   title     the card's title (`label` works too); Markdown inline syntax allowed
 *   highlight outline the card in the accent colour, to mark it out
 *
 * A card holds any Markdown, including other tags (pills, steps, choices, reveal, even
 * more cards). Pills at the very start of a card sit above its title. A <card> outside
 * <cards> fills the width.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const str = (v) => (typeof v === 'string' && v.trim() ? v : null);

  // A first paragraph made only of pills becomes the card's labels, above its title.
  const LEADING_PILLS = /^<p>((?:\s*<span class="pill [^"]*"[^>]*>[^<]*<\/span>)+)\s*<\/p>\n?/;

  MDView.markdown.blockTag({
    name: 'card',
    render(token, h) {
      const a = token.attrs;
      let body = h.renderBlocks(token.children);
      let labels = '';
      const m = LEADING_PILLS.exec(body);
      if (m) { labels = `<div class="card-labels">${m[1].trim()}</div>`; body = body.slice(m[0].length); }
      const title = str(a.title) || str(a.label);
      return `<div class="card${a.highlight ? ' card-highlight' : ''}">` +
        labels +
        (title ? `<div class="card-title">${h.renderInline(title)}</div>` : '') +
        (body.trim() ? `<div class="card-body">\n${body}\n</div>` : '') +
        '</div>';
    },
  });

  MDView.markdown.blockTag({
    name: 'cards',
    render(token, h) {
      const count = token.children.filter((t) => t.type === 'card').length;
      const asked = parseInt(token.attrs.columns || token.attrs.cols, 10);
      const columns = asked >= 1 ? Math.min(asked, 12) : Math.max(1, Math.min(count, 3));
      return `<div class="cards${columns >= 4 ? ' cards-dense' : ''}" style="--cards-columns: ${columns}">` +
        `<div class="cards-grid">\n${h.renderBlocks(token.children)}\n</div></div>`;
    },
  });

  if (MDView.addStylesheet && typeof document !== 'undefined' && document.currentScript) {
    MDView.addStylesheet('cards.css', document.currentScript.src);
  }
})(typeof window !== 'undefined' ? window : globalThis);
