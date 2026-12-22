/*
 * icons.js: Lucide icons (https://lucide.dev/icons, ISC licence), for the header icon
 * (js/doc-icon.js) and custom tags such as flowchart nodes.
 *
 *   MDView.icons.normalize('Book Open')   -> 'book-open' (null if not an icon name)
 *   MDView.icons.url('book-open')         -> the icon's SVG on the jsDelivr CDN
 *   MDView.icons.load('book-open')        -> Promise<boolean>: did it load?
 *
 * Icons are drawn as CSS masks (mask: url(...)), so they take the colour of the element
 * and none of the downloaded file becomes part of the page. "Book Open", "bookOpen" and
 * "lucide:book-open" all mean book-open.
 */
(function () {
  'use strict';

  // Pinned to Lucide's major version so a future major release cannot rename icons.
  // <html data-icons-url="vendor/lucide/icons/"> serves them from elsewhere (e.g. a copy
  // on the same server, for networks without the CDN): a folder of <name>.svg files,
  // relative to the page.
  const CDN = 'https://cdn.jsdelivr.net/npm/lucide-static@1/icons/';
  const custom = document.documentElement.dataset.iconsUrl;
  const base = custom ? new URL(custom.replace(/\/?$/, '/'), document.baseURI).href : CDN;
  const url = (name) => `${base}${name}.svg`;

  function normalize(value) {
    if (value == null) return null;
    const name = String(value)
      .trim()
      .replace(/^lucide:/i, '')
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .replace(/[\s_]+/g, '-')
      .toLowerCase();
    return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) ? name : null;
  }

  const loads = new Map(); // name -> Promise<boolean>, so each icon is fetched once

  // A CORS request, like the CSS mask's own, so success here means the mask can use it.
  // A failed load is forgotten, so a later attempt (back online) can retry.
  function load(name) {
    if (!loads.has(name)) {
      const p = new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(true);
        img.onerror = () => { loads.delete(name); resolve(false); };
        img.src = url(name);
      });
      loads.set(name, p);
    }
    return loads.get(name);
  }

  (window.MDView || (window.MDView = {})).icons = { normalize, url, load };
})();
