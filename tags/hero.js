/*
 * tags/hero.js: the <hero> tag, a band that opens a section of a landing page: a big
 * title, a line or two, buttons and a picture. <features> and <feature> lay out a grid
 * of short points with icons, inside a hero or on their own.
 *
 *   <hero eyebrow="New in 2.0" image="media/rocket.svg">
 *   # Docs your team will *actually* read
 *
 *   Plain Markdown files, shown as a polished website. No build step, no npm.
 *
 *   [Get started](guide/website.md) [See the tags](tags/callout.md)
 *   </hero>
 *
 *   <features columns="3">
 *   <feature icon="zap" title="Fast">Pages load in a blink.</feature>
 *   <feature icon="palette" title="Themed">Eleven themes, light and dark.</feature>
 *   <feature icon="search" title="Searchable" href="guide/search.md">Find any page.</feature>
 *   </features>
 *
 * In a hero's body: the first heading (or title="…") is the title, and *emphasis* in it
 * takes the accent; a paragraph of nothing but links becomes buttons (the first filled);
 * <features> and other tags go below the text; anything else is the text.
 *
 * <hero> attributes
 *   title, eyebrow     the title, and a small label above it (also: kicker, badge)
 *   image, alt         a picture beside the text (layout split) …
 *   side               … on the right (default) or left
 *   background         a picture behind the whole band, darkened so the text stays
 *                      legible (the tone becomes dark unless tone= says otherwise)
 *   layout             center (default without a picture), split (default with one), left
 *   tone               soft (default: a wash of the accent), plain, accent (a solid band
 *                      in the accent colour), dark, or outline
 *   size               normal (default), large or compact
 *   wide               reaches a little past the text column on wide screens
 *
 * <features> attributes: columns (default: as many as fit), style cards (default) or plain.
 * <feature> attributes: icon (a Lucide name, https://lucide.dev/icons), title, href.
 *
 * The title is not listed in "On this page" (write a ## heading after the hero for that).
 * Buttons use the theme's own .button and .button-primary styles. Styled by tags/hero.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const str = (...v) => v.find((x) => typeof x === 'string' && x.trim() !== '');
  const on = (v) => v === true || /^(true|yes|on|1)$/i.test(String(v));
  const word = (v, allowed, fallback) => { const s = String(v || '').trim().toLowerCase(); return allowed.includes(s) ? s : fallback; };

  // a paragraph of nothing but links: buttons, the first filled
  function asButtons(html) {
    const inner = /^<p>([\s\S]*)<\/p>\s*$/.exec(html.trim());
    if (!inner) return null;
    const links = inner[1].match(/<a [^>]*>[\s\S]*?<\/a>/g);
    if (!links || inner[1].replace(/<a [^>]*>[\s\S]*?<\/a>/g, '').replace(/[\s·|•]|&middot;|<br>/g, '') !== '') return null;
    return links.map((a, i) => a.replace(/^<a /, `<a class="button hero-button ${i === 0 ? 'button-primary' : 'button-secondary'}" `)).join('');
  }

  // ------------------------------------------------------------------ features

  function feature(token, h) {
    const a = token.attrs;
    const icon = str(a.icon);
    const title = str(a.title, a.name);
    const href = str(a.href, a.link, a.url);
    const body = token.children && token.children.length ? h.renderBlocks(token.children) : '';
    const tag = href ? 'a' : 'div';
    return `<${tag} class="feature"${href ? ` href="${esc(h.resolveUrl(href))}"` : ''}>` +
      (icon ? `<span class="feature-icon" data-icon="${esc(icon)}" aria-hidden="true"></span>` : '') +
      (title ? `<div class="feature-title">${h.renderInline(title)}${href ? '<span class="feature-arrow" aria-hidden="true">→</span>' : ''}</div>` : '') +
      (body ? `<div class="feature-body">${body}</div>` : '') + `</${tag}>`;
  }
  function features(items, attrs, h) {
    const cols = parseInt(attrs.columns || attrs.cols, 10);
    const style = word(attrs.style || attrs.variant, ['cards', 'plain'], 'cards');
    return `<div class="features features-${style}${cols >= 1 && cols <= 6 ? ` features-cols-${cols}` : ''}">${items.map((t) => feature(t, h)).join('')}</div>`;
  }
  MDView.markdown.blockTag({ name: 'feature', render: (token, h) => features([token], {}, h) });
  MDView.markdown.blockTag({
    name: 'features',
    render: (token, h) => features(token.children.filter((t) => t.type === 'feature'), token.attrs, h),
  });

  // ------------------------------------------------------------------ hero

  MDView.markdown.blockTag({
    name: 'hero',
    render(token, h) {
      const a = token.attrs;
      const kids = token.children.slice();
      let title = str(a.title) ? h.renderInline(a.title) : null;
      if (!title) {
        const i = kids.findIndex((t) => t.type === 'heading');
        if (i === 0) title = h.renderInline(kids.splice(i, 1)[0].text);
      }
      const text = [], below = [];
      let actions = '';
      for (const t of kids) {
        if (t.type === 'features' || t.type === 'feature' || t.type === 'stats' || t.type === 'cards' || t.type === 'chart') { below.push(t); continue; }
        const html = h.renderBlocks([t]);
        const buttons = t.type === 'paragraph' && !actions ? asButtons(html) : null;
        if (buttons) actions = buttons;
        else text.push(html);
      }
      const loose = below.filter((t) => t.type === 'feature');
      const belowHtml = below.filter((t) => t.type !== 'feature').map((t) => h.renderBlocks([t])).join('\n') +
        (loose.length ? features(loose, {}, h) : '');

      const image = str(a.image, a.img, a.picture);
      const bg = str(a.background, a.bg, a['background-image']);
      const layout = word(a.layout, ['center', 'centre', 'split', 'left'], image ? 'split' : 'center').replace('centre', 'center');
      const tone = word(a.tone || a.theme || a.variant, ['soft', 'plain', 'accent', 'dark', 'outline'], bg ? 'dark' : 'soft');
      const size = word(a.size, ['normal', 'large', 'compact'], 'normal');
      const side = word(a.side, ['left', 'right'], 'right');
      const eyebrow = str(a.eyebrow, a.kicker, a.badge, a.label);
      const alt = str(a.alt) || '';

      const classes = ['hero', `hero-${layout}`, `hero-${tone}`, `hero-${size}`];
      if (image && layout === 'split') classes.push(`hero-media-${side}`);
      if (bg) classes.push('hero-has-bg');
      if (on(a.wide)) classes.push('hero-wide');

      const textHtml = '<div class="hero-text">' +
        (eyebrow ? `<span class="hero-eyebrow">${h.renderInline(eyebrow)}</span>` : '') +
        (title ? `<p class="hero-title" role="heading" aria-level="2">${title}</p>` : '') +
        (text.length ? `<div class="hero-body">${text.join('\n')}</div>` : '') +
        (actions ? `<div class="hero-actions">${actions}</div>` : '') + '</div>';
      const media = image ? `<div class="hero-media"><img src="${esc(h.resolveUrl(image, 'image'))}" alt="${esc(alt)}" loading="lazy"></div>` : '';
      return `<section class="${classes.join(' ')}">` +
        (bg ? `<img class="hero-bg" src="${esc(h.resolveUrl(bg, 'image'))}" alt="" aria-hidden="true">` : '') +
        `<div class="hero-inner">${textHtml}${media}</div>` +
        (belowHtml ? `<div class="hero-below">${belowHtml}</div>` : '') + '</section>';
    },
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('hero.css', document.currentScript.src);

  document.addEventListener('mdview:documentchange', () => {
    const icons = MDView.icons;
    if (!icons) return;
    for (const el of document.querySelectorAll('.feature-icon[data-icon]')) {
      const name = icons.normalize(el.dataset.icon);
      if (!name) { el.remove(); continue; }
      icons.load(name).then((ok) => {
        if (ok) { el.style.setProperty('--feature-icon', `url("${icons.url(name)}")`); el.classList.add('is-loaded'); }
        else el.classList.add('is-missing');
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
