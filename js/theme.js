/*
 * theme.js: picks the theme stylesheet, the accent colour and the light or dark colour
 * scheme before the page renders.
 *
 * Themes come in pairs of CSS files in themes/:
 *   <name>.css        light
 *   <name>-dark.css   dark (optional; without it the light file is used in dark mode)
 * and are listed, with their accent colours, in themes/themes.js (loaded before this).
 *
 * The theme is chosen, first match wins, by
 *   1. the URL:          index.html?theme=<name>    (?theme=<name>-dark also forces dark)
 *   2. the document's own front matter:   theme: <name>   (a listed theme)
 *   3. on a website: the user's pick on that website, remembered in localStorage (while
 *      its front matter shows the theme menu, change-theme: true)
 *   4. on a website: the index's theme: <name>
 *   5. the user's last pick anywhere, remembered in localStorage
 *   6. the <html data-theme="..."> attribute in index.html
 *   7. "default"
 * A theme that fails to load falls back to the default theme.
 *
 * The accent is one of the theme's accents, chosen the same way:
 *   1. the URL:          index.html?accent=<name>
 *   2. the document's own front matter: accent: <name>
 *   3. on a website: the user's pick for this theme on that website
 *   4. on a website: the index's accent: <name>
 *   5. the user's last pick for this theme anywhere, remembered
 *   6. the <html data-accent="..."> attribute
 *   7. the theme's own default accent
 * An accent the theme does not have is skipped, with a warning in the console.
 *
 * The URL and the front matter set the theme for that visit and that document only; they
 * do not change what is remembered. Picking in the menu does. It wins over the document's
 * own front matter until another document is shown, and over the website index's for good;
 * it also updates ?theme= and ?accent= if the URL has them, so a refresh keeps the pick.
 *
 * Color scheme: light or dark. It follows the system setting until the user picks one
 * with the toggle; that choice is remembered in localStorage.
 *
 * The current values are mirrored on
 *   <html data-theme="<name>" data-accent="<name>" data-color-scheme="light|dark">
 * and changes fire "mdview:themechange" (detail: { theme, accent }) and
 * "mdview:colorschemechange" (detail: { scheme }) on document.
 *
 * This script is loaded synchronously in <head> (no defer) so that the stylesheet is
 * requested before the body is drawn.
 */
(function () {
  'use strict';

  const FALLBACK = 'default';
  const DARK_SUFFIX = '-dark';
  const SCHEME_KEY = 'mdview.colorScheme';
  const THEME_KEY = 'mdview.theme';
  const ACCENTS_KEY = 'mdview.accents';      // { theme: accent }, the pick for each theme
  const SITES_KEY = 'mdview.sitePicks';      // { index URL: { theme, accents: { theme: accent } } }
  const root = document.documentElement;
  const api = window.MDView || (window.MDView = {});
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  const valid = (name) => typeof name === 'string' && /^[\w-]+$/.test(name);
  const fileFor = (name, scheme) => `themes/${name}${scheme === 'dark' ? DARK_SUFFIX : ''}.css`;

  // The single-file build (build.py) carries the stylesheets inside the page:
  // window.MDViewBundle.css(path) gives one's text (null if it has no such file), which
  // goes in as a <style> element. That needs no URL, so a Content-Security-Policy that
  // forbids blob: or data: stylesheets does not stop it. Where the policy forbids inline
  // styles instead, MDViewBundle.url(path) gives a data: URL for a <link>. Without the
  // build, the file itself.
  const assetUrl = (url) => (window.MDViewBundle && window.MDViewBundle.url(url)) || url;
  let inlineStyles = true;   // false once the page's policy is seen to refuse them

  // A <style> holding the bundled stylesheet at url, put in place by insert(el); null
  // (and nothing left behind) when there is none or inline styles are refused.
  function inlineSheet(url, insert) {
    const text = inlineStyles && window.MDViewBundle && window.MDViewBundle.css ? window.MDViewBundle.css(url) : null;
    if (text == null) return null;
    const style = document.createElement('style');
    style.textContent = text;
    insert(style);
    let rules = 0;
    try { rules = style.sheet ? style.sheet.cssRules.length : 0; } catch { rules = 0; }
    if (rules || !/\{/.test(text)) return style;
    style.remove();             // refused (style-src without 'unsafe-inline'): a data: <link>
    inlineStyles = false;
    return null;
  }

  // ------------------------------------------------------------------ the theme list

  const themes = () => api.themes || {};
  const listed = (theme) => Object.prototype.hasOwnProperty.call(themes(), theme);
  const accentsOf = (theme) => Object.keys((themes()[theme] || {}).accents || {});
  const hasAccent = (theme, accent) => valid(accent) && accentsOf(theme).includes(accent);
  function defaultAccent(theme) {
    const list = accentsOf(theme);
    const own = (themes()[theme] || {}).accent;
    return list.includes(own) ? own : list[0] || null;
  }
  // the first of the wanted accents the theme has, else its default
  const pickAccent = (theme, wanted) => wanted.find((a) => hasAccent(theme, a)) || defaultAccent(theme);
  const accentList = (theme) => {
    const list = accentsOf(theme);
    return list.length ? `its accents are ${list.join(', ')}.` : 'it has no accents.';
  };

  // ------------------------------------------------------------------ remembered choices

  const read = (key) => {
    try { return localStorage.getItem(key); } catch { return null; } // storage can be off (privacy settings)
  };
  const write = (key, value) => {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch { /* not remembered, still applied */ }
  };
  const storedScheme = () => {
    const s = read(SCHEME_KEY);
    return s === 'light' || s === 'dark' ? s : null;
  };
  // a remembered theme counts only while it is still listed
  const storedTheme = () => {
    const t = read(THEME_KEY);
    return valid(t) && listed(t) ? t : null;
  };
  const storedAccents = () => {
    try { return JSON.parse(read(ACCENTS_KEY)) || {}; } catch { return {}; }
  };

  // the picks made on each website, by its index's URL
  const sitePicks = () => {
    try { return JSON.parse(read(SITES_KEY)) || {}; } catch { return {}; }
  };
  // the picks that count for the page shown (none without a website, or without its menu)
  const sitePick = () => (fromSite.key && fromSite.canPick && sitePicks()[fromSite.key]) || {};
  function rememberForSite(theme, forTheme, itsAccent) {
    if (!fromSite.key) return;
    const all = sitePicks();
    const pick = all[fromSite.key] || {};
    if (theme) pick.theme = theme;
    if (itsAccent) pick.accents = { ...pick.accents, [forTheme]: itsAccent };
    all[fromSite.key] = pick;
    write(SITES_KEY, JSON.stringify(all));
  }

  // ------------------------------------------------------------------ the choices

  // where the theme and accent can come from, strongest first (see the top of the file)
  const fromUrl = { theme: null, accent: null };
  const fromDoc = { theme: null, accent: null };
  const fromSite = { key: null, canPick: false, theme: null, accent: null };   // the website's index
  const fromPage = { theme: valid(root.dataset.theme) ? root.dataset.theme : null, accent: root.dataset.accent || null };

  let themeName = FALLBACK;
  let accent = null;
  let scheme = 'light';

  function resolve() {
    const pick = sitePick();
    const picked = listed(pick.theme) ? pick.theme : null;
    themeName = fromUrl.theme || fromDoc.theme || picked || fromSite.theme || storedTheme() || fromPage.theme || FALLBACK;
    accent = pickAccent(themeName, [fromUrl.accent, fromDoc.accent, (pick.accents || {})[themeName], fromSite.accent, storedAccents()[themeName], fromPage.accent]);
  }

  // ------------------------------------------------------------------ stylesheet loading

  let loadSeq = 0;
  let firstLoad = true;
  let ready = Promise.resolve();   // settles once the current theme's stylesheet is in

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
    const pending = document.querySelector('[data-theme-link]:not(#theme-stylesheet)');
    if (active && active.dataset.file === list[0] && !pending) { ready = Promise.resolve(); return; }

    ready = new Promise((done) => {
      const loaded = (el) => {
        if (seq !== loadSeq) { el.remove(); done(); return; } // a newer switch has started
        for (const old of document.querySelectorAll('[data-theme-link]')) {
          if (old !== el) old.remove();
        }
        el.id = 'theme-stylesheet';
        done();
      };
      const attempt = (k) => {
        // carried by the page (the single-file build): in at once, as a <style>
        const style = inlineSheet(list[k], (el) => {
          el.dataset.themeLink = '';
          el.dataset.file = list[k];
          document.head.appendChild(el);
        });
        if (style) { loaded(style); return; }

        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.dataset.themeLink = '';
        if (firstLoad) link.setAttribute('blocking', 'render'); // no flash of unstyled content
        link.onload = () => loaded(link);
        link.onerror = () => {
          link.remove();
          if (seq !== loadSeq || k + 1 >= list.length) { done(); return; }
          console.warn(`[mdview] ${list[k]} could not be loaded, trying ${list[k + 1]}.`);
          attempt(k + 1);
        };
        link.dataset.file = list[k];
        link.href = assetUrl(list[k]);
        document.head.appendChild(link);
      };
      attempt(0);
    });
    firstLoad = false;
  }

  function apply() {
    root.dataset.theme = themeName;
    if (accent) root.dataset.accent = accent;
    else delete root.dataset.accent;
    root.dataset.colorScheme = scheme;
    loadStylesheet();
  }

  // A pick in the menu also rewrites ?theme= and ?accent= where the URL has them, so the
  // URL never brings back what the user just changed.
  function syncUrl() {
    const url = new URL(location.href);
    const p = url.searchParams;
    if (!p.has('theme') && !p.has('accent')) return;
    if (p.has('theme')) {
      const keepDark = p.get('theme').endsWith(DARK_SUFFIX) && scheme === 'dark';
      p.set('theme', themeName + (keepDark ? DARK_SUFFIX : ''));
    }
    if (p.has('accent')) {
      if (accent) p.set('accent', accent);
      else p.delete('accent');
    }
    // (slashes and colons stay readable: ?file=docs/guide.md, not docs%2Fguide.md)
    const search = p.toString().replace(/%2F/gi, '/').replace(/%3A/gi, ':');
    history.replaceState(history.state, '', `${url.pathname}?${search}${url.hash}`);
  }

  // re-applies after a change of source; fires themechange if anything changed
  function update() {
    const before = themeName + '/' + accent;
    resolve();
    if (themeName + '/' + accent === before) return false;
    apply();
    document.dispatchEvent(new CustomEvent('mdview:themechange', { detail: { theme: themeName, accent } }));
    return true;
  }

  // ------------------------------------------------------------------ color scheme

  function setScheme(next) {
    if (next === scheme && document.getElementById('theme-stylesheet')) return;
    scheme = next;
    apply();
    document.dispatchEvent(new CustomEvent('mdview:colorschemechange', { detail: { scheme } }));
  }

  // ------------------------------------------------------------------ public API

  /** The listed themes: { name: { label, accents: { name: label }, accent } }. */
  api.getThemes = () => themes();
  api.getTheme = () => themeName;
  api.getAccent = () => accent;

  /**
   * The user picks a theme (the theme menu): applied and remembered; the light/dark
   * choice is kept. Its accent is the one last picked for it, else the current accent if
   * the theme has it too, else the theme's default.
   */
  api.setTheme = (name) => {
    const next = valid(name) ? name : FALLBACK;
    if (next === themeName) return;
    const nextAccent = pickAccent(next, [storedAccents()[next], accent]);
    write(THEME_KEY, listed(next) ? next : null);
    if (nextAccent) write(ACCENTS_KEY, JSON.stringify({ ...storedAccents(), [next]: nextAccent }));
    rememberForSite(listed(next) ? next : null, next, nextAccent);
    // the pick wins over this document's front matter, and over the URL (which follows it)
    fromDoc.theme = fromDoc.accent = fromSite.theme = fromSite.accent = null;
    if (fromUrl.theme) fromUrl.theme = next;
    if (fromUrl.accent) fromUrl.accent = nextAccent;
    if (!listed(next)) fromUrl.theme = next;   // an unlisted theme is not remembered
    update();
    syncUrl();
  };

  /** The user picks one of the current theme's accents: applied, remembered for the theme. */
  api.setAccent = (name) => {
    if (!hasAccent(themeName, name)) {
      console.warn(`[mdview] The "${themeName}" theme has no accent "${name}"; ${accentList(themeName)}`);
      return false;
    }
    write(ACCENTS_KEY, JSON.stringify({ ...storedAccents(), [themeName]: name }));
    rememberForSite(null, themeName, name);
    // the pick wins over this document's front matter, and over the URL (which follows it)
    fromDoc.accent = fromSite.accent = null;
    if (fromUrl.accent) fromUrl.accent = name;
    update();
    syncUrl();
    return true;
  };

  /**
   * The document's front matter asks for a theme and/or accent (pass null for none; the
   * next document without them goes back to the remembered pick). ?theme= and ?accent=
   * still win. Returns a promise that settles once the theme's stylesheet is in, so the
   * document can be shown in its own theme straight away.
   * site: on a website, { key, theme, accent, canPick }: its index's URL, the theme and
   * accent the index gives every page, and whether the page shows the theme menu. These
   * give way to the reader's pick on that website, which so carries over from page to page.
   * (js/app.js warns about mistakes in them, once.)
   */
  api.setDocumentTheme = (theme, wantedAccent, site = null) => {
    const clean = (v) => (v == null || String(v).trim() === '' ? null : String(v).trim().toLowerCase());
    theme = clean(theme);
    wantedAccent = clean(wantedAccent);
    if (theme && !(valid(theme) && listed(theme))) {
      console.warn(`[mdview] front matter: "${theme}" is not a theme; the themes are ${Object.keys(themes()).join(', ')}.`);
      theme = null;
    }
    fromDoc.theme = theme;
    fromDoc.accent = wantedAccent;
    const siteTheme = clean(site && site.theme);
    fromSite.key = (site && site.key) || null;
    fromSite.canPick = !!(site && site.canPick);
    fromSite.theme = listed(siteTheme) ? siteTheme : null;
    fromSite.accent = clean(site && site.accent);
    update();
    // an accent this theme does not have (unless the URL chose another theme)
    if (wantedAccent && !fromUrl.theme && !hasAccent(themeName, wantedAccent)) {
      console.warn(`[mdview] front matter: the "${themeName}" theme has no accent "${wantedAccent}"; ${accentList(themeName)}`);
    }
    return ready;
  };

  /** Settles once the current theme's stylesheet has loaded (or failed to). */
  api.themeReady = () => ready;

  api.getColorScheme = () => scheme;

  /** Set 'light' or 'dark' and remember it; pass null to follow the system again. */
  api.setColorScheme = (next) => {
    write(SCHEME_KEY, next || null);
    setScheme(next || (systemDark.matches ? 'dark' : 'light'));
  };

  api.toggleColorScheme = () => api.setColorScheme(scheme === 'dark' ? 'light' : 'dark');

  /**
   * Load an extra stylesheet, such as a custom tag's (tags/<name>.css), once. It goes in
   * before the theme's, so a theme's own rules for the same elements win.
   * href may be relative to `base` (e.g. a tag script's document.currentScript.src). A
   * script inlined by the single-file build has no src; its data-src stands in for it.
   */
  api.addStylesheet = (href, base) => {
    const script = document.currentScript;
    const from = base || (script && script.dataset.src && new URL(script.dataset.src, location.href).href) || location.href;
    const url = new URL(href, from).href;
    const existing = [...document.querySelectorAll('[data-extra-stylesheet]')].find((l) => l.dataset.file === url);
    if (existing) return existing;
    const place = (el) => {
      el.dataset.file = url;
      el.dataset.extraStylesheet = '';
      document.head.insertBefore(el, document.querySelector('[data-theme-link]'));
    };
    const style = inlineSheet(url, place);   // carried by the page (the single-file build)
    if (style) return style;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = assetUrl(url);
    place(link);
    return link;
  };

  systemDark.addEventListener('change', (e) => {
    if (!storedScheme()) setScheme(e.matches ? 'dark' : 'light');
  });

  // ------------------------------------------------------------------ start

  const params = new URLSearchParams(location.search);
  let requested = params.get('theme');
  let forcedScheme = null;
  if (requested != null && !valid(requested)) {
    console.warn(`[mdview] "${requested}" is not a theme name (letters, digits, - and _ only).`);
    requested = null;
  }
  if (requested && requested.endsWith(DARK_SUFFIX) && requested.length > DARK_SUFFIX.length) {
    requested = requested.slice(0, -DARK_SUFFIX.length);
    forcedScheme = 'dark';
  }
  fromUrl.theme = requested || null;
  fromUrl.accent = params.get('accent');
  resolve();
  if (fromUrl.accent != null && !hasAccent(themeName, fromUrl.accent)) {
    console.warn(`[mdview] The "${themeName}" theme has no accent "${fromUrl.accent}"; ${accentList(themeName)}`);
  }

  scheme = forcedScheme || storedScheme() || (systemDark.matches ? 'dark' : 'light');
  apply();
})();
