/*
 * fonts.js: a typeface of the document's own, named in the front matter (or, on a website,
 * in the index, for every page).
 *
 *   ---
 *   heading-font: media/jost.woff2     a font file: woff2, woff, ttf or otf
 *   body-font: Georgia                 or a family the reader has installed
 *   ---
 *
 * A file's path is relative to the document that names it (the index file, when that does).
 * A variable font gives every weight; a static one is used for all of them. Without
 * body-font the text keeps the theme's typeface. Until the file is in, headings leave their
 * room empty for a moment rather than show another typeface first.
 *
 * It sets --font-body, or --font-heading and html.has-heading-font (js/fonts.css); tags that
 * set large type use var(--font-heading, var(--font-body)). `python build.py --embed` packs
 * the font files into the page.
 */
(function () {
  'use strict';

  const MDView = window.MDView;
  if (!MDView) return;
  const root = document.documentElement;
  const FILE = /\.(woff2?|ttf|otf)(?:[?#].*)?$/i;
  const loaded = new Map();     // URL: the family name it was given

  function familyOf(value, base) {
    if (!FILE.test(value)) return /^[\w-]+$/.test(value) ? value : `"${value.replace(/["\\;{}]/g, '')}"`;
    const url = new URL(value, base || location.href).href;
    if (!loaded.has(url)) {
      const family = `mdview-font-${loaded.size + 1}`;
      loaded.set(url, family);
      const src = (window.MDViewBundle && window.MDViewBundle.url(url)) || url;
      const face = new FontFace(family, `url("${src}")`, { weight: '100 900', display: 'block' });
      document.fonts.add(face);
      face.load().catch(() => console.warn(`[mdview] front matter: the font file ${value} could not be loaded; using the theme's typeface.`));
    }
    return loaded.get(url);
  }

  document.addEventListener('mdview:documentchange', ({ detail: { meta, baseUrl } }) => {
    const site = MDView.getSite && MDView.getSite();
    for (const [key, property, fallback] of [['heading-font', '--font-heading', 'var(--font-display, var(--font-body))'], ['body-font', '--font-body', 'system-ui, sans-serif']]) {
      const value = String(meta[key] || '').trim();
      if (!value) { root.style.removeProperty(property); continue; }
      const fromIndex = site && site.defaults && site.defaults[key] === meta[key];
      root.style.setProperty(property, `${familyOf(value, fromIndex ? site.indexUrl : baseUrl)}, ${fallback}`);
    }
    root.classList.toggle('has-heading-font', !!meta['heading-font']);
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('fonts.css', document.currentScript.src);
})();
