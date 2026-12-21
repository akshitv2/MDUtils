/*
 * doc-icon.js: the `icon` front-matter key.
 *
 *   ---
 *   icon: rocket
 *   ---
 *
 * replaces the "M" in the header's brand mark with that icon. Icons come from Lucide
 * (https://lucide.dev/icons, ISC licence), about 1,500 outline icons in the same style
 * as the page's own; the name is the one shown on the icon's Lucide page. "Book Open",
 * "bookOpen" and "lucide:book-open" all mean book-open.
 *
 * The icon is loaded from the jsDelivr CDN. It is drawn as a CSS mask (the theme's
 * .brand-mark.has-icon rule, with the URL in --brand-icon), so it takes the theme's
 * colours and none of the downloaded file becomes part of the page. Until the icon has
 * loaded, and when the name is unknown or the network is unavailable, the "M" stays.
 */
(function () {
  'use strict';

  // Pinned to Lucide's major version so a future major release cannot rename icons.
  const ICON_URL = (name) => `https://cdn.jsdelivr.net/npm/lucide-static@1/icons/${name}.svg`;

  const mark = document.querySelector('.brand-mark');
  if (!mark) return;

  const loads = new Map(); // icon name -> Promise<boolean>, so each icon is fetched once
  let current = 0;         // guards against a slow icon arriving after the next document

  /** "Book Open", "bookOpen", "lucide:book_open" -> "book-open"; null if not a valid name. */
  function normalize(value) {
    const name = String(value)
      .trim()
      .replace(/^lucide:/i, '')
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .replace(/[\s_]+/g, '-')
      .toLowerCase();
    return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) ? name : null;
  }

  // Resolves true once the icon has loaded, false if it could not be. The request is a
  // CORS one, like the CSS mask's own, so success here means the mask can use it.
  function load(name) {
    if (!loads.has(name)) {
      loads.set(name, new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = ICON_URL(name);
      }));
    }
    return loads.get(name);
  }

  function reset() {
    mark.classList.remove('has-icon');
    mark.style.removeProperty('--brand-icon');
    delete mark.dataset.icon;
  }

  async function apply(value) {
    const request = ++current;
    if (value == null || String(value).trim() === '') { reset(); return; }

    const name = normalize(value);
    if (!name) {
      console.warn(`[mdview] icon: "${value}" is not an icon name; see https://lucide.dev/icons`);
      reset();
      return;
    }
    if (mark.dataset.icon === name) return;

    const ok = await load(name);
    if (request !== current) return; // another document was shown meanwhile
    if (!ok) {
      loads.delete(name); // let a later document retry, e.g. once the network is back
      console.warn(`[mdview] icon: could not load "${name}" (unknown name, or offline); see https://lucide.dev/icons`);
      reset();
      return;
    }
    mark.style.setProperty('--brand-icon', `url("${ICON_URL(name)}")`);
    mark.classList.add('has-icon');
    mark.dataset.icon = name;
  }

  document.addEventListener('mdview:documentchange', (e) => apply(e.detail.meta.icon));

  (window.MDView || (window.MDView = {})).setIcon = apply;
})();
