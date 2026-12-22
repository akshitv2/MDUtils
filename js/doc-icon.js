/*
 * doc-icon.js: the `icon` front-matter key.
 *
 *   ---
 *   icon: rocket
 *   ---
 *
 * replaces the "M" in the header's brand mark with that icon. Icons come from Lucide
 * (https://lucide.dev/icons) through js/icons.js; the name is the one shown on the
 * icon's Lucide page. "Book Open", "bookOpen" and "lucide:book-open" all mean book-open.
 *
 * The icon is drawn as a CSS mask (the theme's .brand-mark.has-icon rule, with the URL in
 * --brand-icon), so it takes the theme's colours. Until the icon has loaded, and when the
 * name is unknown or the network is unavailable, the "M" stays.
 */
(function () {
  'use strict';

  const icons = window.MDView && window.MDView.icons;
  const mark = document.querySelector('.brand-mark');
  if (!mark || !icons) return;

  let current = 0; // guards against a slow icon arriving after the next document

  function reset() {
    mark.classList.remove('has-icon');
    mark.style.removeProperty('--brand-icon');
    delete mark.dataset.icon;
  }

  async function apply(value) {
    const request = ++current;
    if (value == null || String(value).trim() === '') { reset(); return; }

    const name = icons.normalize(value);
    if (!name) {
      console.warn(`[mdview] icon: "${value}" is not an icon name; see https://lucide.dev/icons`);
      reset();
      return;
    }
    if (mark.dataset.icon === name) return;

    const ok = await icons.load(name);
    if (request !== current) return; // another document was shown meanwhile
    if (!ok) {
      console.warn(`[mdview] icon: could not load "${name}" (unknown name, or offline); see https://lucide.dev/icons`);
      reset();
      return;
    }
    mark.style.setProperty('--brand-icon', `url("${icons.url(name)}")`);
    mark.classList.add('has-icon');
    mark.dataset.icon = name;
  }

  document.addEventListener('mdview:documentchange', (e) => apply(e.detail.meta.icon));

  window.MDView.setIcon = apply;
})();
