/*
 * theme.js: picks the theme stylesheet for the light or dark color scheme before the
 * page renders.
 *
 * Themes come in pairs of CSS files in themes/:
 *   <name>.css        light
 *   <name>-dark.css   dark (optional; without it the light file is used in dark mode)
 *
 * The theme name is chosen, first match wins, by
 *   1. the URL:                     index.html?theme=<name>   (?theme=<name>-dark also forces dark)
 *   2. the <html data-theme="...">  attribute in index.html
 *   3. "default"
 * A theme that fails to load falls back to the default theme.
 *
 * Color scheme: light or dark. It follows the system setting until the user picks one
 * with the toggle; that choice is remembered in localStorage. The current values are
 * mirrored on <html data-theme="<name>" data-color-scheme="light|dark">, and changes
 * fire a "mdview:colorschemechange" event on document.
 *
 * This script is loaded synchronously in <head> (no defer) so that the stylesheet is
 * requested before the body is drawn.
 */
(function () {
  'use strict';

  const FALLBACK = 'default';
  const DARK_SUFFIX = '-dark';
  const SCHEME_KEY = 'mdview.colorScheme';
  const root = document.documentElement;
  const api = window.MDView || (window.MDView = {});
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  const valid = (name) => typeof name === 'string' && /^[\w-]+$/.test(name);
  const fileFor = (name, scheme) => `themes/${name}${scheme === 'dark' ? DARK_SUFFIX : ''}.css`;

  let themeName = FALLBACK;
  let scheme = 'light';
  let loadSeq = 0;
  let firstLoad = true;

  // ------------------------------------------------------------------ stylesheet loading

  // Files to try, in order: the wanted file, the theme's light file, then the default theme.
  function candidates() {
    const list = [fileFor(themeName, scheme)];
    if (scheme === 'dark') list.push(fileFor(themeName, 'light'));
    list.push(fileFor(FALLBACK, scheme));
    if (scheme === 'dark') list.push(fileFor(FALLBACK, 'light'));
    return [...new Set(list)];
  }

  // The new stylesheet is added next to the old one, and the old one is removed only once
  // the new one has loaded, so switching never shows an unstyled page.
  function loadStylesheet() {
    const seq = ++loadSeq;
    const list = candidates();
    const active = document.getElementById('theme-stylesheet');
    if (active && active.getAttribute('href') === list[0]) return;

    const attempt = (k) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.dataset.themeLink = '';
      if (firstLoad) link.setAttribute('blocking', 'render'); // no flash of unstyled content
      link.onload = () => {
        if (seq !== loadSeq) { link.remove(); return; } // a newer switch has started
        for (const old of document.querySelectorAll('link[data-theme-link]')) {
          if (old !== link) old.remove();
        }
        link.id = 'theme-stylesheet';
      };
      link.onerror = () => {
        link.remove();
        if (seq !== loadSeq || k + 1 >= list.length) return;
        console.warn(`[mdview] ${list[k]} could not be loaded, trying ${list[k + 1]}.`);
        attempt(k + 1);
      };
      link.href = list[k];
      document.head.appendChild(link);
    };
    attempt(0);
    firstLoad = false;
  }

  function apply() {
    root.dataset.theme = themeName;
    root.dataset.colorScheme = scheme;
    loadStylesheet();
  }

  // ------------------------------------------------------------------ color scheme

  const storedScheme = () => {
    try {
      const s = localStorage.getItem(SCHEME_KEY);
      return s === 'light' || s === 'dark' ? s : null;
    } catch {
      return null; // storage can be unavailable (privacy settings)
    }
  };

  function setScheme(next) {
    if (next === scheme && document.getElementById('theme-stylesheet')) return;
    scheme = next;
    apply();
    document.dispatchEvent(new CustomEvent('mdview:colorschemechange', { detail: { scheme } }));
  }

  // ------------------------------------------------------------------ public API

  /** Switch to another theme by name (the light/dark choice is kept). */
  api.setTheme = (name) => {
    themeName = valid(name) ? name : FALLBACK;
    apply();
  };

  api.getColorScheme = () => scheme;

  /** Set 'light' or 'dark' and remember it; pass null to follow the system again. */
  api.setColorScheme = (next) => {
    try {
      if (next) localStorage.setItem(SCHEME_KEY, next);
      else localStorage.removeItem(SCHEME_KEY);
    } catch { /* not remembered, still applied */ }
    setScheme(next || (systemDark.matches ? 'dark' : 'light'));
  };

  api.toggleColorScheme = () => api.setColorScheme(scheme === 'dark' ? 'light' : 'dark');

  /**
   * Load an extra stylesheet, such as a custom tag's (tags/<name>.css), once. It goes in
   * before the theme's, so a theme's own rules for the same elements win.
   * href may be relative to `base` (e.g. a tag script's document.currentScript.src).
   */
  api.addStylesheet = (href, base) => {
    const url = new URL(href, base || location.href).href;
    const existing = [...document.querySelectorAll('link[data-extra-stylesheet]')].find((l) => l.href === url);
    if (existing) return existing;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    link.dataset.extraStylesheet = '';
    document.head.insertBefore(link, document.querySelector('link[data-theme-link]'));
    return link;
  };

  systemDark.addEventListener('change', (e) => {
    if (!storedScheme()) setScheme(e.matches ? 'dark' : 'light');
  });

  // ------------------------------------------------------------------ start

  let requested = new URLSearchParams(location.search).get('theme');
  let forcedScheme = null;
  if (valid(requested) && requested.endsWith(DARK_SUFFIX) && requested.length > DARK_SUFFIX.length) {
    requested = requested.slice(0, -DARK_SUFFIX.length);
    forcedScheme = 'dark';
  }
  themeName = valid(requested) ? requested : valid(root.dataset.theme) ? root.dataset.theme : FALLBACK;
  scheme = forcedScheme || storedScheme() || (systemDark.matches ? 'dark' : 'light');
  apply();
})();
