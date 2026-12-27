/*
 * tags/signpost.js: the <signpost> tag, links as the yellow signs of a mountain path: where
 * to go next, and how long it takes.
 *
 *   <signpost>
 *   <sign to="work/find-the-pump.md" title="Find the pump" time="4 min">
 *   A 3 a.m. outage, traced to one connection pool.
 *   </sign>
 *   <sign to="https://example.com" title="The code" side="left" />
 *   </signpost>
 *
 * <sign> attributes
 *   to      the page it leads to (also: href): a path or a URL
 *   title   the name on the sign
 *   time    how long, or how far (any text)
 *   side    right (default) or left: where the sign points
 * The body, one line of Markdown, says what is there. A sign outside a <signpost> stands by
 * itself.
 *
 * Renders nav.signpost > a.sign(.sign-left) > .sign-title, .sign-time, .sign-text. Styled by
 * tags/signpost.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;
  const str = (...v) => v.find((x) => typeof x === 'string' && x.trim() !== '');

  // the whole sign is one link, so links in its text give way to their words
  function signHtml(token, h) {
    const a = token.attrs;
    const to = str(a.to, a.href);
    const inner = token.children.length ? h.renderBlocks(token.children).replace(/<\/?(?:p|a)\b[^>]*>/g, '').trim() : '';
    const tag = to ? 'a' : 'div';
    const href = to ? ` href="${h.escapeHtml(h.resolveUrl(to, 'link'))}"` : '';
    return `<${tag} class="sign${String(a.side).toLowerCase() === 'left' ? ' sign-left' : ''}"${href}>` +
      `<span class="sign-title">${h.renderInline(str(a.title, a.name) || to || '')}</span>` +
      (str(a.time) ? `<span class="sign-time">${h.renderInline(a.time)}</span>` : '') +
      (inner ? `<span class="sign-text">${inner}</span>` : '') + `</${tag}>`;
  }

  MDView.markdown.blockTag({ name: 'sign', render: signHtml });
  MDView.markdown.blockTag({
    name: 'signpost',
    render(token, h) {
      const signs = token.children.filter((t) => t.type === 'sign');
      const rest = token.children.filter((t) => t.type !== 'sign');
      return `<nav class="signpost" aria-label="Signpost">${signs.map((t) => signHtml(t, h)).join('')}</nav>${rest.length ? h.renderBlocks(rest) : ''}`;
    },
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('signpost.css', document.currentScript.src);
})(typeof window !== 'undefined' ? window : globalThis);
