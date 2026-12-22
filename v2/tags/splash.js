/*
 * tags/splash.js: the <splash> tag, a showcase block at the very start of a page, for
 * an intro page or a website's home: a large title, a tagline, buttons and a picture
 * on a decorated background, to set the page apart from the rest of the documentation.
 *
 * At the start of the page it is shown across the whole window, above the page and its
 * headings column ("On this page"); js/app.js moves it there. Anywhere else it is shown
 * in place, as a banner.
 *
 *   <splash flavor="aurora" height="half">
 *   ![Logo](logo.svg)
 *
 *   <pill blue>v2.0 is out</pill>
 *
 *   # Notebook
 *
 *   > Write it down once, find it forever.
 *
 *   Plain Markdown files, a fast viewer and no build step.
 *
 *   - Works offline
 *   - Themes and dark mode
 *
 *   [Get started](#install) [GitHub](https://github.com/)
 *   </splash>
 *
 * Its parts are recognised by what they are, so the body is ordinary Markdown:
 *   an image alone in a paragraph     the logo (in the split flavor: the picture beside
 *                                     the text)
 *   ![background](url or #hex)        the background: an image, or a colour (the text
 *                                     turns light on a dark one)
 *   pills alone in a paragraph        a badge above the title
 *   the first heading (any level)     the title, large
 *   a blockquote                      the tagline, under the title
 *   a bulleted list                   the features: a row of ticked chips
 *   a paragraph of nothing but links  buttons: the first filled, the others outlined
 *   <cards>                           feature cards, in a row under the rest
 *   anything else (text, code...)     as written
 *
 * Attributes (each value also works as a bare word: <splash split full>)
 *   flavor   aurora     soft glows in the accent colour (default)
 *            split      the text on the left, the picture on the right
 *            spotlight  dark, with a beam of light and a grid
 *            minimal    the page's own colours over a fine dot grid
 *            image      a picture behind a dark veil (image="..." or ![background](...))
 *            (`style` and `variant` work too)
 *   height   half (default: at least half the window), full (the whole window, with an
 *            arrow down to the page), auto (as tall as its content)
 *   align    center (default) or left (the default for split)
 *   color    an accent for this splash only: red, orange, yellow, lime, green, teal,
 *            blue, indigo, purple, pink, brown, grey, or a #hex colour
 *   image    the background picture (image flavor) or the side picture (split); with
 *            no flavor named, image="..." means the image flavor
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const FLAVORS = ['aurora', 'split', 'spotlight', 'minimal', 'image'];
  const HEIGHTS = ['half', 'full', 'auto'];
  const ALIGNS = ['center', 'left'];
  const COLORS = {
    red: '#ef4444', orange: '#f97316', yellow: '#eab308', lime: '#84cc16', green: '#22c55e',
    teal: '#14b8a6', blue: '#3b82f6', indigo: '#6366f1', purple: '#a855f7', violet: '#8b5cf6',
    pink: '#ec4899', brown: '#a16207', grey: '#64748b', gray: '#64748b',
  };
  const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

  const IMAGE_ONLY = /^\s*!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)\s*$/;
  const BACKGROUND_ALT = /^(background|bg|color|colour)$/i;
  const PILLS_ONLY = /^\s*((?:<span class="pill [^"]*"[^>]*>[^<]*<\/span>\s*)+)$/;

  const warn = (msg) => { if (global.console) console.warn(`[mdview] <splash>: ${msg}`); };

  // relative luminance of a #hex colour, 0 (black) to 1 (white)
  function luminance(hex) {
    let h = hex.slice(1);
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const [r, g, b] = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // a URL inside CSS url("..."): characters that could end it are percent-encoded
  const cssUrl = (url) => `url("${url.replace(/["'()\\\s]/g, (c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)}")`;

  // one setting from the attributes: name="value", or a bare word that is a known value
  function pick(attrs, names, values, fallback) {
    for (const n of names) {
      if (typeof attrs[n] !== 'string') continue;
      const v = attrs[n].trim().toLowerCase();
      if (values.includes(v)) return v;
      warn(`${n}="${attrs[n]}" is not one of ${values.join(', ')}; using ${fallback}.`);
      return fallback;
    }
    return values.find((v) => attrs[v] === true) || fallback;
  }

  // a paragraph of nothing but links (spaces, · and | between them): the buttons
  function asButtons(html) {
    const inner = /^<p>([\s\S]*)<\/p>\s*$/.exec(html.trim());
    if (!inner) return null;
    const links = inner[1].match(/<a [^>]*>[\s\S]*?<\/a>/g);
    if (!links || inner[1].replace(/<a [^>]*>[\s\S]*?<\/a>/g, '').replace(/[\s·|•]|&middot;|<br>/g, '') !== '') return null;
    return links.map((a, i) => a.replace(/^<a /, `<a class="splash-button ${i === 0 ? 'splash-button-primary' : 'splash-button-secondary'}" `)).join('');
  }

  MDView.markdown.blockTag({
    name: 'splash',
    render(token, h) {
      const a = token.attrs;
      // image="..." without a flavor means the image flavor
      const named = ['flavor', 'flavour', 'style', 'variant'].some((n) => typeof a[n] === 'string') || FLAVORS.some((f) => a[f] === true);
      const flavor = !named && typeof a.image === 'string' ? 'image' : pick(a, ['flavor', 'flavour', 'style', 'variant'], FLAVORS, 'aurora');
      const height = pick(a, ['height', 'size'], HEIGHTS, 'half');
      const align = pick(a, ['align'], ALIGNS, flavor === 'split' ? 'left' : 'center');

      const style = [];
      const classes = ['splash', `splash-${flavor}`, `splash-${height}`, `splash-${align}`];

      // its own accent
      if (typeof a.color === 'string' || typeof a.colour === 'string') {
        const raw = String(a.color || a.colour).trim().toLowerCase();
        const hex = COLORS[raw] || (HEX.test(raw) ? raw : null);
        if (hex) {
          style.push(`--splash-accent: ${hex}`, `--splash-on-accent: ${luminance(hex) > 0.45 ? '#111827' : '#ffffff'}`);
          classes.push('splash-colored');
        } else {
          warn(`color="${raw}" is not a colour name (${Object.keys(COLORS).join(', ')}) or a #hex colour.`);
        }
      }

      let picture = typeof a.image === 'string' && a.image.trim() ? h.resolveUrl(a.image, 'image') : null;
      let background = null;
      const main = [];
      let visual = '';
      let extra = '';
      let title = false;

      for (const t of token.children) {
        if (t.type === 'paragraph') {
          const img = IMAGE_ONLY.exec(t.text);
          if (img && BACKGROUND_ALT.test(img[1].trim())) {   // ![background](...)
            background = img[2];
            continue;
          }
          if (img) {                                         // the logo / picture
            const html = `<div class="splash-media">${h.renderInline(t.text.trim())}</div>`;
            if (flavor === 'split' && !visual) visual = html;
            else main.push(html);
            continue;
          }
          const rendered = h.renderBlocks([t]);
          const buttons = asButtons(rendered);
          if (buttons) { main.push(`<div class="splash-actions">${buttons}</div>`); continue; }
          const inline = h.renderInline(t.text);
          if (!title && PILLS_ONLY.test(inline)) { main.push(`<div class="splash-badge">${inline.trim()}</div>`); continue; }
          main.push(`<div class="splash-text">${rendered}</div>`);
        } else if (t.type === 'heading' && !title) {
          title = true;
          main.push(h.renderBlocks([t]).replace(/^<h([1-6])/, '<h$1 class="splash-title"'));
        } else if (t.type === 'blockquote') {
          main.push(`<div class="splash-tagline">${h.renderBlocks(t.children)}</div>`);
        } else if (t.type === 'list' && !t.ordered) {
          main.push(h.renderBlocks([t]).replace(/^<ul/, '<ul class="splash-features"'));
        } else if (t.type === 'cards' || t.type === 'card') {
          extra += h.renderBlocks([t]);
        } else {
          main.push(h.renderBlocks([t]));
        }
      }

      // the background: a colour, or a picture (which makes the image flavor's veil)
      if (background && HEX.test(background)) {
        style.push(`--splash-bg: ${background}`);
        classes.push('splash-custom-bg');
        if (luminance(background) < 0.2) classes.push('splash-dark');
      } else if (background) {
        picture = h.resolveUrl(background, 'image');
        if (flavor !== 'image') classes.push('splash-has-image');
      }
      if (picture && (flavor === 'image' || classes.includes('splash-has-image'))) {
        style.push(`--splash-image: ${cssUrl(picture)}`);
      } else if (picture && flavor === 'split' && !visual) {
        visual = `<div class="splash-media"><img src="${h.escapeHtml(picture)}" alt=""></div>`;
      }
      if (flavor === 'spotlight' || flavor === 'image' || classes.includes('splash-has-image')) classes.push('splash-dark');
      if (flavor === 'image' && !picture) warn('the image flavor needs a picture: image="..." or ![background](...).');
      if (!title) warn('it has no heading, so it has no title.');
      if (visual) classes.push('splash-with-visual');

      const scroll = height === 'full'
        ? '<button class="splash-scroll" type="button" aria-label="Scroll to the page" title="Scroll to the page">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>'
        : '';

      // data-toc-skip: its title is a showcase, not a section of the page
      return `<section class="${[...new Set(classes)].join(' ')}" data-splash data-toc-skip${style.length ? ` style="${h.escapeHtml(style.join('; '))}"` : ''}>` +
        '<div class="splash-decor" aria-hidden="true"><span></span><span></span><span></span></div>' +
        '<div class="splash-inner">' +
        `<div class="splash-main">\n${main.join('\n')}\n</div>` +
        (visual ? `<div class="splash-visual">${visual}</div>` : '') +
        (extra ? `<div class="splash-extra">\n${extra}\n</div>` : '') +
        '</div>' + scroll + '</section>';
    },
  });

  // ------------------------------------------------------------------ page behaviour

  if (typeof document === 'undefined') return;

  // The arrow of a full-height splash: down to where the page begins, under the header.
  document.addEventListener('click', (e) => {
    const button = e.target.closest && e.target.closest('.splash-scroll');
    if (!button) return;
    const splash = button.closest('.splash');
    const header = document.querySelector('.topbar');
    const top = splash.getBoundingClientRect().bottom + window.scrollY - (header ? header.offsetHeight : 0);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  });

  if (MDView.addStylesheet && document.currentScript) {
    MDView.addStylesheet('splash.css', document.currentScript.src);
  }
})(typeof window !== 'undefined' ? window : globalThis);
