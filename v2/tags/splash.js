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
 * Attributes (each value of flavor, height and align also works as a bare word:
 * <splash split full>)
 *   flavor   aurora     soft glows in the accent colour (default)
 *            split      the text beside a picture (a logo, a drawing) in a soft glow
 *            photo      a tall picture filling one half, edge to edge; the text on the other
 *            cover      a calm picture across the whole splash, shaded behind the text only;
 *                       the text is light or dark to suit the picture (see text=)
 *            poster     a busy picture across the whole splash and a huge title (a word or
 *                       two) that inverts the colours under it, so it reads on anything
 *            solid      a solid colour (the accent, or ![background](#hex)); the picture
 *                       large in the middle, the text under it
 *            glass      a pane of frosted glass holding the text, over floating orbs of the
 *                       accent colours, or over a picture (image="..." or ![background](url))
 *            fluted     reeded glass over drifting colour (or over a picture), light text
 *            prism      the text beside a stack of floating glass cards (or a picture on one)
 *            soft       moulded from the page's own colour: the picture in a raised disc
 *            controls   the text beside a soft control panel: a dial, a switch, a slider
 *            brutal     a flat, loud colour, ink outlines, stickers and a marquee of stars
 *            bento      every part in its own tile of the palette, outlined in ink
 *            vapor      a synthwave sunset: a striped sun, a moving neon grid, chrome type
 *            window     the text in an old desktop window, among other windows
 *            arcade     a pixel title screen: stars, a skyline, a menu of the features
 *            magazine   a magazine cover: a masthead, cover lines, the picture beside them
 *            swiss      a Swiss poster: huge grotesk type, a red disc, bars and an arrow
 *            broadsheet a newspaper's front page: a masthead, a headline, columns
 *            spotlight  dark, with a beam of light and a grid
 *            minimal    the page's own colours over a fine dot grid
 *            image      a picture behind a dark veil
 *            (`style` and `variant` work too)
 *   height   half (default: at least half the window), full (the whole window, with an
 *            arrow down to the page), auto (as tall as its content)
 *   align    center or left. Default: left for split, photo, cover, prism, controls,
 *            brutal, bento, magazine and swiss; else center
 *   side     right (default) or left: where the picture goes in split and photo
 *   text     cover only: auto (default: measured from the picture), light or dark
 *   color    an accent for this splash only: red, orange, yellow, lime, green, teal,
 *            blue, indigo, purple, pink, brown, grey, or a #hex colour
 *   image    the picture: the background (image, cover, poster) or the one beside the
 *            text (split, photo); with no flavor named, image="..." means image
 * The pictures of image, cover, poster, glass and fluted come from image="..." or
 * ![background](url); those of split, photo, prism, brutal, bento, magazine and swiss go
 * beside the text.
 *
 * The flavors made for the themes (fluted ... broadsheet) are styled in their own sheets:
 * tags/splash-superglass.css, splash-neumorphic.css, splash-neobrutalist.css,
 * splash-retro.css and splash-editorial.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const FLAVORS = ['aurora', 'split', 'photo', 'cover', 'poster', 'solid', 'glass', 'spotlight', 'minimal', 'image',
    'fluted', 'prism', 'soft', 'controls', 'brutal', 'bento', 'vapor', 'window', 'arcade', 'magazine', 'swiss', 'broadsheet'];
  const HEIGHTS = ['half', 'full', 'auto'];
  const ALIGNS = ['center', 'left'];
  const SIDES = ['right', 'left'];
  const TEXTS = ['auto', 'light', 'dark'];
  const BESIDE = ['split', 'photo', 'prism', 'brutal', 'bento', 'magazine', 'swiss'];   // the picture beside the text
  const BEHIND = ['image', 'cover', 'poster', 'glass', 'fluted'];   // the picture behind everything
  const TEXT_OPEN = '<div class="splash-text">';
  const OPTIONAL = ['glass', 'fluted'];                  // ... which may also do without one
  const ALWAYS_DARK = ['spotlight', 'image', 'poster', 'fluted', 'vapor', 'arcade'];   // light text
  const LEFT_ALIGNED = ['split', 'photo', 'cover', 'prism', 'controls', 'brutal', 'bento', 'magazine', 'swiss'];
  // each theme's flavors have a stylesheet of their own
  const SHEETS = ['splash-superglass.css', 'splash-neumorphic.css', 'splash-neobrutalist.css', 'splash-retro.css', 'splash-editorial.css'];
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

  // one setting from the attributes: name="value", or (when bare) a bare word that is a
  // known value
  function pick(attrs, names, values, fallback, bare = true) {
    for (const n of names) {
      if (typeof attrs[n] !== 'string') continue;
      const v = attrs[n].trim().toLowerCase();
      if (values.includes(v)) return v;
      warn(`${n}="${attrs[n]}" is not one of ${values.join(', ')}; using ${fallback}.`);
      return fallback;
    }
    return (bare && values.find((v) => attrs[v] === true)) || fallback;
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
      const align = pick(a, ['align'], ALIGNS, LEFT_ALIGNED.includes(flavor) ? 'left' : 'center');
      // named only: bare "left" is the align, bare "auto" the height
      const side = pick(a, ['side'], SIDES, 'right', false);
      const text = pick(a, ['text', 'tone'], TEXTS, 'auto', false);

      const style = [];
      const classes = ['splash', `splash-${flavor}`, `splash-${height}`, `splash-${align}`, `splash-side-${side}`];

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
            if (BESIDE.includes(flavor) && !visual) visual = html;
            else main.push(html);
            continue;
          }
          const rendered = h.renderBlocks([t]);
          const buttons = asButtons(rendered);
          if (buttons) { main.push(`<div class="splash-actions">${buttons}</div>`); continue; }
          const inline = h.renderInline(t.text);
          if (!title && PILLS_ONLY.test(inline)) { main.push(`<div class="splash-badge">${inline.trim()}</div>`); continue; }
          // paragraphs in a row share one block (the broadsheet sets it in columns)
          const last = main.length - 1;
          if (last >= 0 && main[last].startsWith(TEXT_OPEN)) main[last] = main[last].slice(0, -'</div>'.length) + rendered + '</div>';
          else main.push(`${TEXT_OPEN}${rendered}</div>`);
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
        if (!BEHIND.includes(flavor)) classes.push('splash-has-image');
      }
      // a picture behind everything: a real <img> (no inline CSS, which a strict
      // Content-Security-Policy refuses), filling the splash
      let backdrop = '';
      if (picture && (BEHIND.includes(flavor) || classes.includes('splash-has-image'))) {
        backdrop = `<div class="splash-backdrop" aria-hidden="true"><img src="${h.escapeHtml(picture)}" alt="" decoding="async"></div>`;
      } else if (picture && BESIDE.includes(flavor) && !visual) {
        visual = `<div class="splash-media"><img src="${h.escapeHtml(picture)}" alt=""></div>`;
      }

      // light text on dark backgrounds; a cover's is measured from its picture (below)
      if (flavor === 'cover') {
        if (text === 'dark') classes.push('splash-on-light');
        else classes.push('splash-dark');
      }
      if (ALWAYS_DARK.includes(flavor) || classes.includes('splash-has-image')) classes.push('splash-dark');
      if (OPTIONAL.includes(flavor) && backdrop) classes.push(`splash-${flavor}-photo`);   // over a picture: no orbs, no colour
      if (BEHIND.includes(flavor) && !OPTIONAL.includes(flavor) && !picture) warn(`the ${flavor} flavor needs a picture: image="..." or ![background](...).`);
      if (flavor === 'photo' && !visual) warn('the photo flavor needs a picture: one alone in a paragraph, or image="...".');
      if (!title) warn('it has no heading, so it has no title.');
      if (visual) classes.push('splash-with-visual');
      const auto = flavor === 'cover' && text === 'auto' && backdrop ? ' data-splash-text="auto"' : '';

      const scroll = height === 'full'
        ? '<button class="splash-scroll" type="button" aria-label="Scroll to the page" title="Scroll to the page">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>'
        : '';

      // data-toc-skip: its title is a showcase, not a section of the page
      return `<section class="${[...new Set(classes)].join(' ')}" data-splash data-toc-skip${auto}${style.length ? ` style="${h.escapeHtml(style.join('; '))}"` : ''}>` +
        backdrop +
        '<div class="splash-decor" aria-hidden="true">' + '<span></span>'.repeat(6) + '</div>' +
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

  // A cover with text="auto": the picture's brightness, where the text sits, picks the
  // text's colour. A light picture gets dark text (on a pale shade), a dark one light
  // text. A picture from another site that does not allow it cannot be measured: it
  // keeps light text on a dark shade, which reads on most pictures.
  function brightness(img, left) {
    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    // as drawn: object-fit cover, centred, so measure the same crop
    const w = img.naturalWidth, h = img.naturalHeight, box = img.getBoundingClientRect();
    if (!w || !h) return null;
    const bw = box.width || w, bh = box.height || h;   // not laid out: the whole picture
    const scale = Math.max(bw / w, bh / h);
    const sw = Math.min(w, bw / scale), sh = Math.min(h, bh / scale);
    ctx.drawImage(img, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, size, size);
    let data;
    try { data = ctx.getImageData(0, 0, size, size).data; } catch { return null; }
    // the text's part of the picture: its left 60% (left-aligned) or the middle
    const [x0, x1] = left ? [0, Math.round(size * .6)] : [Math.round(size * .2), Math.round(size * .8)];
    let sum = 0, n = 0;
    for (let y = Math.round(size * .15); y < Math.round(size * .85); y++) {
      for (let x = x0; x < x1; x++) {
        const i = (y * size + x) * 4;
        sum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        n++;
      }
    }
    return n ? sum / n : null;
  }

  function measureCovers() {
    for (const splash of document.querySelectorAll('.splash[data-splash-text="auto"]')) {
      const img = splash.querySelector('.splash-backdrop img');
      if (!img) continue;
      const apply = () => {
        const b = brightness(img, splash.classList.contains('splash-left'));
        if (b == null) return;
        const light = b > 0.58;
        splash.classList.toggle('splash-on-light', light);
        splash.classList.toggle('splash-dark', !light);
      };
      if (img.complete && img.naturalWidth) apply();
      else img.addEventListener('load', apply, { once: true });
    }
  }
  document.addEventListener('mdview:documentchange', measureCovers);

  if (MDView.addStylesheet && document.currentScript) {
    MDView.addStylesheet('splash.css', document.currentScript.src);
    for (const sheet of SHEETS) MDView.addStylesheet(sheet, document.currentScript.src);
  }
})(typeof window !== 'undefined' ? window : globalThis);
