/*
 * theme.js: picks the theme stylesheet and the light/dark color scheme before the
 * page renders.
 *
 * Theme: one CSS file, themes/<name>.css, chosen (first match wins) by
 *   1. the URL:                     index.html?theme=<name>
 *   2. the <html data-theme="...">  attribute in index.html
 *   3. "default"
 * If a theme file fails to load, the default theme is loaded instead.
 *
 * Color scheme: <html data-color-scheme="light|dark">. It follows the system setting
 * until the user picks one with the toggle; that choice is remembered in localStorage.
 * Themes that support dark mode style [data-color-scheme="dark"]; others can ignore it.
 * Changes fire a "mdview:colorschemechange" event on document.
 *
 * This script is loaded synchronously in <head> (no defer) so that the stylesheet and
 * the scheme are set before the body is drawn.
 */
(function () {
  'use strict';

  const FALLBACK = 'default';
  const SCHEME_KEY = 'mdview.colorScheme';
  const root = document.documentElement;
  const api = window.MDView || (window.MDView = {});

  // ------------------------------------------------------------------ theme file

  const valid = (name) => typeof name === 'string' && /^[\w-]+$/.test(name);

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.id = 'theme-stylesheet';
  link.setAttribute('blocking', 'render'); // keeps unstyled content from flashing where supported

  function setTheme(name) {
    if (!valid(name)) name = FALLBACK;
    link.onerror = () => {
      if (name === FALLBACK) return;
      console.warn(`[mdview] theme "${name}" could not be loaded, falling back to "${FALLBACK}".`);
      setTheme(FALLBACK);
    };
    link.href = `themes/${name}.css`;
    root.dataset.theme = name;
  }

  const requested = new URLSearchParams(location.search).get('theme');
  setTheme(valid(requested) ? requested : root.dataset.theme || FALLBACK);
  document.head.appendChild(link);
  api.setTheme = setTheme;

  // ------------------------------------------------------------------ light / dark

  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  const storedScheme = () => {
    try {
      const s = localStorage.getItem(SCHEME_KEY);
      return s === 'light' || s === 'dark' ? s : null;
    } catch {
      return null; // storage can be unavailable (privacy settings)
    }
  };

  function applyScheme(scheme) {
    root.dataset.colorScheme = scheme;
    document.dispatchEvent(new CustomEvent('mdview:colorschemechange', { detail: { scheme } }));
  }

  api.getColorScheme = () => root.dataset.colorScheme;

  /** Set 'light' or 'dark' and remember it; pass null to follow the system again. */
  api.setColorScheme = (scheme) => {
    try {
      if (scheme) localStorage.setItem(SCHEME_KEY, scheme);
      else localStorage.removeItem(SCHEME_KEY);
    } catch { /* not remembered, still applied */ }
    applyScheme(scheme || (systemDark.matches ? 'dark' : 'light'));
  };

  api.toggleColorScheme = () => api.setColorScheme(api.getColorScheme() === 'dark' ? 'light' : 'dark');

  systemDark.addEventListener('change', (e) => {
    if (!storedScheme()) applyScheme(e.matches ? 'dark' : 'light');
  });

  applyScheme(storedScheme() || (systemDark.matches ? 'dark' : 'light'));
})();
