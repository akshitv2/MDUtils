/*
 * app.js: loads a Markdown document, renders it and builds the heading sidebar.
 *
 * It shows either a website of pages or a single document, first match wins:
 *   1. index.html?file=path/to/doc.md        one document (relative to index.html)
 *   2. index.html?site=path/to/index.yaml    a website: its pages are listed in a panel
 *                                            at the left (see js/site.js for the format)
 *   3. the <html data-site="...">            attribute in index.html: a website
 *   4. the <html data-file="...">            attribute: one document (also shown when
 *                                            the data-site index does not exist)
 * On a website, ?page=path/to/page.md (relative to the index file) picks the page;
 * without it, the home page shows: the first page the index lists.
 * The header shows the site's name, and its Home button replaces "Open file". The index's
 * front matter (theme, accent, toc, icon, ...) applies to every page; a page's own front
 * matter wins, and ?theme= / ?accent= win over both. Moving between pages does not
 * reload the viewer, and Back and Forward work as usual.
 * Without a website, a local file can also be opened with the "Open file" button.
 *
 * Front matter `toc: left | right` puts the headings column on that side (default: right,
 * set by data-toc in index.html).
 *
 * Front matter `slideshow: true` shows the document one slide at a time (js/slideshow.js).
 * The URL then ends in the slide's number, #slide-3; links to headings still work.
 *
 * Links between Markdown files (e.g. [next](other.md)) open in this viewer (as pages of
 * the website, when it has them), and relative image paths are resolved against the
 * Markdown file's own folder.
 *
 * Each shown document fires "mdview:documentchange" with its front matter, for custom
 * code such as js/doc-icon.js (see announceDocument below).
 */
(function () {
  'use strict';

  const VERSION = '1.9.0';
  const APP_NAME = 'Markdown Viewer';

  const MDView = window.MDView;
  const { markdown, escapeHtml } = MDView;
  MDView.version = VERSION;
  // For custom code such as tags/search.js: the website shown (js/site.js's parse result,
  // or null for a single document), and the address that opens one of its pages here.
  MDView.getSite = () => state.site;
  MDView.pageHref = (url) => (state.site ? pageHref(url) : null);

  // Reads a Markdown or index file. On localhost the browser's cache is skipped, so a
  // refresh always shows the files as they are on disk; elsewhere it works as usual.
  const isLocalhost = /^(localhost|.+\.localhost|127(\.\d+){3}|\[::1\])$/.test(location.hostname);
  MDView.fetchFile = (url) => fetch(url, isLocalhost ? { cache: 'no-store' } : undefined);

  const root = document.documentElement;
  const params = new URLSearchParams(location.search);

  const els = {
    doc: document.getElementById('doc'),
    toc: document.getElementById('toc'),
    sidebar: document.getElementById('sidebar'),
    siteNav: document.getElementById('site-nav'),
    brand: document.querySelector('.brand'),
    homeButton: document.getElementById('home-button'),
    splash: document.getElementById('splash'),
    title: document.getElementById('doc-title'),
    source: document.getElementById('doc-source'),
    version: document.getElementById('app-version'),
    schemeToggle: document.getElementById('scheme-toggle'),
    tocToggle: document.getElementById('toc-toggle'),
    backdrop: document.getElementById('sidebar-backdrop'),
    navHide: document.getElementById('nav-hide'),
    navShow: document.getElementById('nav-show'),
    fileInput: document.getElementById('file-input'),
  };

  const state = {
    baseUrl: null, // absolute URL of the current .md file (null for files opened from disk)
    headings: [],
    links: new Map(), // heading id -> sidebar link
    active: null,
    syncHash: false,  // keep the URL #hash on the current section (on once a document is shown)
    site: null,       // the website (js/site.js), when one is shown
    siteParam: null,  // its ?site= value as given (null when it comes from data-site)
    deck: null,       // the slides (js/slideshow.js), when the document is a slideshow
  };

  // ------------------------------------------------------------------ URL handling

  const pageDir = new URL('.', location.href).href;
  const isAbsolute = (url) => /^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//');

  function resolveUrl(url, kind, baseUrl = state.baseUrl) {
    if (!url || url.startsWith('#') || isAbsolute(url)) return url;
    const abs = new URL(url, baseUrl || location.href);

    // Links to other Markdown files open in this viewer (the theme is kept): as pages of
    // the website when one is shown, else with ?file=.
    if (kind === 'link' && /\.(md|markdown)$/i.test(abs.pathname)) {
      const target = new URL(abs.href);
      target.hash = '';
      if (state.site) return pageHref(target.href) + abs.hash;
      const file = target.href.startsWith(pageDir) ? target.href.slice(pageDir.length) : target.href;
      const next = new URLSearchParams(location.search);
      next.set('file', decodeURI(file));
      return `?${next}${abs.hash}`;
    }
    // a picture carried inside the single-file build (build.py --embed): its data: URL
    const bundled = kind === 'image' && window.MDViewBundle && window.MDViewBundle.url(abs.href);
    return bundled || abs.href;
  }

  // ------------------------------------------------------------------ loading

  // The header shows the file name; the full path is in the tooltip.
  function setSource(path) {
    els.source.textContent = path ? path.split(/[\\/]/).pop() : '';
    els.source.title = path || '';
  }

  // The header shows the site's name on a website, else the document's title; the
  // browser tab shows the page's title (and the site's).
  function setTitle(text) {
    const siteName = state.site && state.site.name;
    els.title.textContent = siteName || text;
    document.title = siteName && text !== siteName ? `${text} · ${siteName}` : text;
  }

  // While a document is fetched, html gets .is-loading and the content aria-busy: the
  // theme shows a moving bar under the header and fades the page being left (after a
  // short delay, so quick loads show nothing). Cleared once a document or error shows.
  function setLoading(on) {
    root.classList.toggle('is-loading', on);
    if (on) document.getElementById('content').setAttribute('aria-busy', 'true');
    else document.getElementById('content').removeAttribute('aria-busy');
  }

  // file: relative to index.html, or absolute; name: what the header and messages call it
  let loadSeq = 0;
  async function loadFromUrl(file, name = file) {
    const seq = ++loadSeq;
    const url = new URL(file, location.href);
    setLoading(true);
    markPage(url.href);   // the panel follows the click straight away
    setSource(name);
    try {
      const res = await MDView.fetchFile(url);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      const text = await res.text();
      if (seq !== loadSeq) return;   // another page was asked for meanwhile
      show(text, { name, baseUrl: url.href });
    } catch (err) {
      if (seq === loadSeq) showLoadError(name, err, url.href);
    }
  }

  async function loadFromDisk(file) {
    ++loadSeq;
    show(await file.text(), { name: file.name, baseUrl: null });
  }

  // A <splash> (tags/splash.js) that starts the document leaves the article for the
  // space above the layout: across the whole width, before the page and its headings
  // column, which leaves its headings out. Further down it stays where it is, as a banner.
  function placeSplash() {
    const first = els.doc.firstElementChild;
    const splash = first && first.matches('[data-splash]') ? first : null;
    els.splash.replaceChildren(...(splash ? [splash] : []));
    els.splash.hidden = !splash;
    root.classList.toggle('has-splash', !!splash);
  }

  // the website's front matter for every page (empty without a website)
  const siteDefaults = () => (state.site && state.site.defaults) || Object.create(null);

  // Front matter `toc: left | right` puts the headings column on that side of the page
  // (the theme reads html.toc-right). Also accepted: scroll_spy, toc_position, toc_side.
  // Without it: <html data-toc="..."> in index.html, else the right.
  const TOC_KEYS = ['toc', 'scroll_spy', 'scroll-spy', 'scrollspy', 'toc_position', 'toc-position', 'toc_side', 'toc-side'];
  const tocSide = (value) => {
    value = String(value || '').trim().toLowerCase();
    if (value === 'right' || value === 'end') return 'right';
    if (value === 'left' || value === 'start') return 'left';
    return null;
  };
  const DEFAULT_TOC_SIDE = tocSide(root.dataset.toc) || 'right';
  function setTocSide(meta) {
    const key = TOC_KEYS.find((k) => meta[k] != null && String(meta[k]).trim() !== '');
    let side = key && tocSide(meta[key]);
    if (key && !side) console.warn(`[mdview] front matter: ${key}: "${meta[key]}" is not left or right; using ${DEFAULT_TOC_SIDE}.`);
    root.classList.toggle('toc-right', (side || DEFAULT_TOC_SIDE) === 'right');
  }

  // Front matter `change-theme: true` shows the header's theme button (the palette);
  // without it, or with false, the button is hidden and readers keep the page's theme.
  // On a website the index can set it for every page. ?theme= and ?accent= still work.
  const themeButton = document.getElementById('theme-button');
  const themeMenu = document.getElementById('theme-menu');
  const CHANGE_THEME_KEYS = ['change-theme', 'change_theme', 'changetheme', 'theme-menu', 'theme_menu'];
  function changeTheme(meta) {
    const key = CHANGE_THEME_KEYS.find((k) => meta[k] != null && String(meta[k]).trim() !== '');
    const value = key ? String(meta[key]).trim().toLowerCase() : 'false';
    return { key, value, show: ['true', 'yes', 'on', '1', 'show'].includes(value) };
  }
  // what js/theme.js needs to know of the website (null without one)
  const siteTheme = (meta) => state.site && {
    key: state.site.indexUrl, theme: siteDefaults().theme, accent: siteDefaults().accent, canPick: changeTheme(meta).show,
  };
  function setThemeButton(meta) {
    if (!themeButton) return;
    const { key, value, show } = changeTheme(meta);
    if (key && !show && !['false', 'no', 'off', '0', 'hide'].includes(value)) {
      console.warn(`[mdview] front matter: ${key}: "${meta[key]}" is not true or false; hiding the theme button.`);
    }
    themeButton.hidden = !show;
    themeButton.style.display = show ? '' : 'none';   // a theme's display rule would beat [hidden]
    root.classList.toggle('theme-change-off', !show);
    if (!show && themeMenu) {
      try { if (themeMenu.matches(':popover-open')) themeMenu.hidePopover(); } catch { themeMenu.hidden = true; }
    }
  }
  setThemeButton(Object.create(null));

  let showSeq = 0;

  async function show(text, source) {
    const seq = ++showSeq;
    // On a website, the index's front matter applies to every page; the page's own wins.
    const { meta: own } = MDView.splitFrontMatter(text);
    const defaults = siteDefaults();
    const meta = Object.assign(Object.create(null), defaults, own);

    const slideshow = MDView.slideshow && MDView.slideshow.isOn(meta) ? MDView.slideshow : null;
    const html = markdown.render(text, {
      resolveUrl: (url, kind) => resolveUrl(url, kind, source.baseUrl),
      highlight,
      renderSlide: slideshow && slideshow.renderer(meta),
    });

    // The front matter's theme and accent (?theme= and ?accent= win; see js/theme.js).
    // The document waits for its theme's stylesheet, briefly, so it never shows in the
    // previous theme first. The index's theme and accent are passed apart from the page's
    // own: they give way to the reader's pick, which carries over to the next page.
    if (MDView.setDocumentTheme) {
      const shown = MDView.setDocumentTheme(own.theme, own.accent, siteTheme(meta));
      await Promise.race([shown, new Promise((r) => setTimeout(r, 1000))]);
      if (seq !== showSeq) return;   // another document came first
    }

    cancelScrollAnimation();
    state.syncHash = false;
    state.baseUrl = source.baseUrl;
    setTocSide(meta);
    setThemeButton(meta);
    if (!slideshow) stopSlides();   // the next slideshow takes over by itself, still in full screen
    els.doc.innerHTML = html;
    setLoading(false);
    enhanceCodeBlocks();
    if (slideshow) state.deck = slideshow.start(els.doc, onSlide, meta);
    placeSplash();   // on a slide it stays there
    setSource(source.name);

    // the title: the first top-level heading (the splash's comes first), else the
    // splash's title, else the file's name
    const h1 = els.splash.querySelector('h1') || els.doc.querySelector('h1') || els.splash.querySelector('.splash-title') ||
      (state.deck && els.doc.querySelector('.splash-title'));
    setTitle(h1 ? plainText(h1) : source.name);

    buildToc();
    markPage(source.baseUrl);
    announceDocument(meta, source);
    window.scrollTo({ top: 0, behavior: 'instant' });
    els.doc.scrollTop = 0;

    if (state.deck) {   // the slide the URL names, else the first
      state.syncHash = true;
      const { index, target } = slideFromHash() || { index: 0 };
      state.deck.show(index, { target, animate: false });
      return;
    }

    // Return to the section named in the URL (kept up to date while scrolling, so a
    // refresh comes back to where the reader was): a brief scroll down from the top.
    // The URL keeps that section while the animation passes the ones before it.
    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const resumeSync = () => { state.syncHash = true; onScroll(); };
    if (target) {
      onScroll();
      animateScrollTo(target).then(resumeSync);
    } else {
      resumeSync();
    }
  }

  // ------------------------------------------------------------------ slides

  // leaves the slideshow, if one is on
  function stopSlides() {
    if (state.deck) MDView.slideshow.stop();
    state.deck = null;
  }

  // The slide the URL's #hash asks for: { index, target }. #slide-3 is the third one; any
  // other is a heading (or such), on whichever slide has it. null: not on any slide.
  function slideFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return { index: 0 };
    const number = /^slide-(\d+)$/.exec(id);
    if (number) return { index: Number(number[1]) - 1 };
    const target = document.getElementById(id);
    const index = target ? state.deck.indexOf(target) : -1;
    return index < 0 ? null : { index, target };
  }

  // A slide is shown: the header's progress bar, the URL and the headings (in the drawer
  // of narrow screens) follow it, as they follow scrolling on other pages.
  function onSlide(index) {
    const last = state.deck.length - 1;
    root.style.setProperty('--scroll-progress', (last ? index / last : 1).toFixed(4));
    if (!root.classList.contains('is-loading')) syncHash(index ? `slide-${index + 1}` : null);
    const slideOf = state.headings.map((h) => state.deck.indexOf(h));
    const here = slideOf.indexOf(index);
    markHeading(state.headings[here >= 0 ? here : slideOf.filter((s) => s < index).length - 1] || null);
  }

  // a link to a heading or a slide, an edited URL, or Back and Forward
  window.addEventListener('hashchange', () => {
    if (!state.deck || root.classList.contains('is-loading')) return;
    const to = slideFromHash();
    if (to) state.deck.show(to.index, { target: to.target });
  });

  // ------------------------------------------------------------------ scroll animation

  let scrollAnimation = null; // { cancel } while an animated scroll runs

  function cancelScrollAnimation() {
    if (scrollAnimation) scrollAnimation.cancel();
  }

  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Scrolls so `target` sits at the top (minus its scroll-margin-top). Brief: 300–800 ms
  // depending on the distance. Stops as soon as the reader scrolls, clicks or presses a
  // key, and jumps without animating when the system asks for reduced motion.
  function animateScrollTo(target) {
    cancelScrollAnimation();
    const el = scrollContainer();
    const isPage = el === document.scrollingElement;

    // Recomputed every frame, so content that shifts while animating (images loading)
    // does not make it miss.
    const destination = () => {
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const offset = isPage ? 0 : el.getBoundingClientRect().top;
      const y = el.scrollTop + target.getBoundingClientRect().top - offset - margin;
      return Math.max(0, Math.min(y, el.scrollHeight - el.clientHeight));
    };
    // behavior 'instant': a theme's CSS scroll-behavior: smooth must not fight the frames
    const jump = (y) => el.scrollTo({ top: y, behavior: 'instant' });

    return new Promise((resolve) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        jump(destination());
        resolve();
        return;
      }

      const start = el.scrollTop;
      const duration = Math.min(800, 300 + Math.abs(destination() - start) / 12);
      const interrupts = ['wheel', 'touchstart', 'keydown', 'mousedown'];
      let frame = 0;
      let t0 = null;

      const finish = () => {
        cancelAnimationFrame(frame);
        for (const type of interrupts) window.removeEventListener(type, finish, true);
        scrollAnimation = null;
        resolve();
      };
      for (const type of interrupts) window.addEventListener(type, finish, { capture: true, passive: true });

      const step = (now) => {
        if (t0 === null) t0 = now;
        const t = Math.min(1, (now - t0) / duration);
        jump(start + (destination() - start) * easeInOutCubic(t));
        if (t < 1) frame = requestAnimationFrame(step);
        else finish();
      };
      frame = requestAnimationFrame(step);
      scrollAnimation = { cancel: finish };
    });
  }

  function showLoadError(file, err, url = null) {
    ++showSeq;
    // no document, no front matter of its own: the website's, if any
    const defaults = siteDefaults();
    if (MDView.setDocumentTheme) MDView.setDocumentTheme(null, null, siteTheme(defaults));
    setTocSide(defaults);
    cancelScrollAnimation();
    stopSlides();
    setLoading(false);
    const fromDisk = location.protocol === 'file:';
    const reason = fromDisk
      ? `<p>The page was opened straight from disk (<code>file://</code>), and browsers do not let such pages read other files.
         Serve this folder instead, for example with <code>python -m http.server</code>, and open
         <code>http://localhost:8000/</code>.${state.site ? '' : ' Or open the file yourself:'}</p>`
      : `<p>${escapeHtml(err.message || String(err))}</p>`;
    // on a website: back to its home page; else: open a file from this computer
    const action = state.site
      ? `<p><a class="button" href="${escapeHtml(homeHref())}">Back to the home page</a></p>`
      : '<p><button class="button" type="button" data-action="open-file">Choose a Markdown file…</button></p>';
    els.doc.innerHTML = `
      <div class="notice notice-error" role="alert">
        <p><strong>Could not load <code>${escapeHtml(file)}</code>.</strong></p>
        ${reason}
        ${action}
      </div>`;
    placeSplash();   // none: the previous document's goes
    els.toc.replaceChildren();
    state.headings = [];
    state.syncHash = false;
    setTitle(state.site ? file : APP_NAME);   // on a website: "missing/page.md · Site"
    markPage(url);
    announceDocument(Object.create(null), { name: file, baseUrl: null });
    onScroll();
  }

  /*
   * Custom code hooks in here. After each document is shown (or fails to load), the page
   * fires "mdview:documentchange" on document, with detail:
   *   meta     the front matter's "key: value" pairs, e.g. { icon: 'rocket' } (may be empty)
   *   name     the file's path or name
   *   baseUrl  absolute URL of the file, or null for a file opened from disk
   *   element  the article holding the rendered document
   * Each handler reads the keys it owns: js/doc-icon.js handles `icon`, for example.
   */
  function announceDocument(meta, source) {
    MDView.meta = meta;
    document.dispatchEvent(new CustomEvent('mdview:documentchange', {
      detail: { meta, name: source.name, baseUrl: source.baseUrl, element: els.doc },
    }));
  }

  // ------------------------------------------------------------------ code blocks

  // Syntax highlighting comes from js/highlight.js; without it, code stays plain text.
  const highlight = (code, lang) => (MDView.highlight ? MDView.highlight.highlight(code, lang) : null);

  const COPY_ICON =
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/>' +
    '<path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';
  const CHECK_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

  // Wraps every <pre> in a .code-block with a header: the language and a copy button.
  function enhanceCodeBlocks() {
    for (const pre of els.doc.querySelectorAll('pre')) {
      const code = pre.querySelector('code');
      const lang = ((code && code.className.match(/(?:^|\s)language-(\S+)/)) || [])[1] || '';
      const label = MDView.highlight ? MDView.highlight.label(lang) : lang || 'Text';

      const block = document.createElement('div');
      block.className = 'code-block';
      if (lang) block.dataset.lang = lang;
      block.innerHTML = `
        <div class="code-header">
          <span class="code-lang">${escapeHtml(label)}</span>
          <button class="code-copy" type="button" title="Copy to clipboard">${COPY_ICON}<span>Copy</span></button>
        </div>`;
      pre.replaceWith(block);
      block.append(pre);
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Clipboard API unavailable (e.g. some file:// pages): fall back to a hidden textarea.
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.append(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      area.remove();
      return ok;
    }
  }

  els.doc.addEventListener('click', async (e) => {
    const button = e.target.closest('.code-copy');
    if (!button) return;
    const code = button.closest('.code-block')?.querySelector('pre code, pre');
    if (!code) return;
    const ok = await copyText(code.textContent);
    button.classList.toggle('copied', ok);
    button.innerHTML = ok ? `${CHECK_ICON}<span>Copied</span>` : `${COPY_ICON}<span>Copy failed</span>`;
    clearTimeout(button._reset);
    button._reset = setTimeout(() => {
      button.classList.remove('copied');
      button.innerHTML = `${COPY_ICON}<span>Copy</span>`;
    }, 1600);
  });

  // ------------------------------------------------------------------ table of contents

  // A heading's sidebar entry is its text. Elements a custom tag marks with
  // data-toc-keep (such as a status pill) are copied as they are instead.
  function tocContent(node) {
    const parts = [];
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) parts.push(child.textContent);
      else if (child.nodeType !== Node.ELEMENT_NODE) continue;
      else if (child.hasAttribute('data-toc-keep')) parts.push(child.cloneNode(true));
      else parts.push(...tocContent(child));
    }
    return parts;
  }

  // The heading's text without those elements: for the page title.
  function plainText(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[data-toc-keep]').forEach((el) => el.remove());
    return copy.textContent.replace(/\s+/g, ' ').trim();
  }

  function buildToc() {
    // Headings inside content that a tag may hide (marked data-toc-skip, such as
    // <reveal> and <choices>) are left out: the sidebar would point at hidden text.
    state.headings = Array.from(els.doc.querySelectorAll('h1, h2, h3, h4, h5, h6'))
      .filter((h) => h.id && !h.closest('[data-toc-skip]'));
    state.links.clear();
    state.active = null;

    if (!state.headings.length) {
      const empty = document.createElement('p');
      empty.className = 'toc-empty';
      empty.textContent = 'No headings';
      els.toc.replaceChildren(empty);
      return;
    }

    const list = document.createElement('ul');
    list.className = 'toc-list';
    for (const h of state.headings) {
      const level = h.tagName[1];
      const li = document.createElement('li');
      li.className = `toc-item toc-level-${level}`;
      li.dataset.level = level;
      const a = document.createElement('a');
      a.className = 'toc-link';
      a.href = `#${encodeURIComponent(h.id)}`;
      a.append(...tocContent(h));
      li.append(a);
      list.append(li);
      state.links.set(h.id, a);
    }
    els.toc.replaceChildren(list);
  }

  // ------------------------------------------------------------------ scroll tracking

  // The element that scrolls the document: the window, or a content pane in themes
  // that use one.
  function scrollContainer() {
    const scrolls = (el) => /auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1;
    let el = els.doc;
    while (el && el !== document.body && !scrolls(el)) el = el.parentElement;
    return !el || el === document.body ? document.scrollingElement : el;
  }

  function atScrollEnd(el = scrollContainer()) {
    return el.scrollHeight > el.clientHeight + 1 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
  }

  // Reading progress from 0 (top) to 1 (bottom), published as the CSS variable
  // --scroll-progress on <html>; the theme draws the bar.
  function updateProgress(el = scrollContainer()) {
    const max = el.scrollHeight - el.clientHeight;
    const progress = max > 1 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
    root.style.setProperty('--scroll-progress', progress.toFixed(4));
  }

  // Keeps the URL's #hash on the section being read, so a refresh returns to it.
  // replaceState: no new history entries, and the page does not jump.
  function syncHash(id) {
    if (!state.syncHash) return;
    const hash = id ? `#${encodeURIComponent(id)}` : '';
    if (location.hash === hash) return;
    history.replaceState(history.state, '', location.pathname + location.search + hash);
  }

  // Highlights the sidebar entry of the section being read. Works whether the theme
  // scrolls the window or a content pane, because positions come from the viewport.
  function updateActive(el = scrollContainer()) {
    if (!state.headings.length) return;
    const threshold = Math.min(120, window.innerHeight * 0.25);
    let current = state.headings[0];
    let reached = false; // has the reader scrolled past the start of any section?
    for (const h of state.headings) {
      if (h.getBoundingClientRect().top - threshold > 0) break;
      current = h;
      reached = true;
    }
    // At the end of the page the last short sections can never reach the top:
    // then the last heading on screen wins.
    if (atScrollEnd(el)) {
      for (const h of state.headings) if (h.getBoundingClientRect().top < window.innerHeight) current = h;
      reached = true;
    }
    if (el.scrollTop < 1) reached = false; // at the very top the URL needs no #hash
    syncHash(reached ? current.id : null);
    markHeading(current);
  }

  // Marks a heading's sidebar entry as the one being read (null: none of them).
  function markHeading(current) {
    if (current === state.active) return;

    if (state.active) state.links.get(state.active.id)?.classList.remove('active');
    state.active = current;
    const link = current && state.links.get(current.id);
    for (const other of state.links.values()) if (other !== link) other.removeAttribute('aria-current');
    if (!link) return;
    link.classList.add('active');
    link.setAttribute('aria-current', 'location');

    // Keep the active entry visible in a scrollable sidebar, without moving the page.
    const box = els.sidebar;
    if (box.scrollHeight > box.clientHeight) {
      const top = link.getBoundingClientRect().top - box.getBoundingClientRect().top;
      if (top < 0 || top > box.clientHeight - link.offsetHeight) {
        box.scrollTop += top - box.clientHeight / 3;
      }
    }
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking || state.deck) return;   // slides: see onSlide
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (state.deck) return;
      const el = scrollContainer();
      updateProgress(el);
      updateActive(el);
    });
  };
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  window.addEventListener('resize', onScroll);
  // The page height also changes when images load or the document is replaced.
  new ResizeObserver(onScroll).observe(els.doc);

  // ------------------------------------------------------------------ header controls

  els.version.textContent = `v${VERSION}`;

  function syncSchemeToggle() {
    const dark = MDView.getColorScheme() === 'dark';
    els.schemeToggle.setAttribute('aria-pressed', String(dark));
    els.schemeToggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  // Light <-> dark: the new scheme spreads out from the button in a growing circle (a
  // view transition: the browser shows the old page, then reveals a picture of the new
  // one). Without view transitions, or with reduced motion, it switches at once.
  function toggleSchemeAnimated() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce || document.visibilityState !== 'visible') {
      MDView.toggleColorScheme();
      return;
    }
    const r = els.schemeToggle.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add('scheme-transition');
    const transition = document.startViewTransition(() => {
      MDView.toggleColorScheme();
      // the picture of the new page is taken once its stylesheet is in
      return Promise.race([MDView.themeReady ? MDView.themeReady() : null, new Promise((res) => setTimeout(res, 800))]);
    });
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => {});
    // a window resized meanwhile (a phone turned round) would leave the circle in the
    // wrong place: finish at once
    const skip = () => transition.skipTransition();
    window.addEventListener('resize', skip, { once: true });
    transition.finished.finally(() => {
      root.classList.remove('scheme-transition');
      window.removeEventListener('resize', skip);
    });
  }
  els.schemeToggle.addEventListener('click', toggleSchemeAnimated);
  document.addEventListener('mdview:colorschemechange', syncSchemeToggle);
  syncSchemeToggle();

  // ------------------------------------------------------------------ contents drawer

  // On narrow screens the theme hides the sidebar off-canvas and shows the toggle
  // button; html.toc-open slides it in. On wide screens the toggle is hidden and the
  // sidebar is always visible, so none of this has any effect.
  const drawerMode = () => getComputedStyle(els.tocToggle).display !== 'none';
  const drawerOpen = () => root.classList.contains('toc-open');

  function setDrawer(open) {
    if (open === drawerOpen()) return;
    root.classList.toggle('toc-open', open);
    els.tocToggle.setAttribute('aria-expanded', String(open));
    els.tocToggle.setAttribute('aria-label', open ? 'Close contents' : 'Contents');
    els.tocToggle.title = open ? 'Close contents' : 'Contents';
    if (open) {
      // show the current section in the drawer and move keyboard focus into it
      const link = (state.site && els.siteNav.querySelector('.nav-link.active')) ||
        els.toc.querySelector('.toc-link.active') || els.sidebar.querySelector('.nav-link, .toc-link');
      if (link) {
        els.sidebar.scrollTop = Math.max(0, link.offsetTop - els.sidebar.clientHeight / 3);
        link.focus({ preventScroll: true });
      }
    } else if (els.sidebar.contains(document.activeElement)) {
      els.tocToggle.focus({ preventScroll: true });
    }
  }

  els.tocToggle.addEventListener('click', () => setDrawer(!drawerOpen()));
  els.backdrop.addEventListener('click', () => setDrawer(false));
  // picking a section closes the drawer; the link then scrolls to it as usual
  els.sidebar.addEventListener('click', (e) => {
    if (e.target.closest('.toc-link, .nav-link') && drawerOpen()) {
      root.classList.remove('toc-open');
      els.tocToggle.setAttribute('aria-expanded', 'false');
      els.tocToggle.setAttribute('aria-label', 'Contents');
      els.tocToggle.title = 'Contents';
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawerOpen()) {
      setDrawer(false);
      els.tocToggle.focus({ preventScroll: true });
    }
  });
  // widening the window past the breakpoint leaves no drawer to close
  window.addEventListener('resize', () => { if (drawerOpen() && !drawerMode()) setDrawer(false); });

  // ------------------------------------------------------------------ hiding the page panel

  // On a website, the header's two buttons hide the page panel (html.nav-hidden) and show
  // it again; the theme shows the one that applies. The choice is remembered. On narrow
  // screens the panel is in the drawer instead, and this has no effect.
  const NAV_HIDDEN_KEY = 'mdview.navHidden';

  function setNavHidden(hidden) {
    root.classList.toggle('nav-hidden', hidden);
    try {
      if (hidden) localStorage.setItem(NAV_HIDDEN_KEY, '1');
      else localStorage.removeItem(NAV_HIDDEN_KEY);
    } catch { /* storage can be off (privacy settings) */ }
    // the button just used is gone: keyboard focus goes to the one in its place
    (hidden ? els.navShow : els.navHide).focus({ preventScroll: true });
    // the page may have changed while the panel was hidden: scroll the panel to it
    const active = !hidden && els.siteNav.querySelector('.nav-link.active');
    if (active) MDView.site.setActive(els.siteNav, active.dataset.page);
  }

  try { root.classList.toggle('nav-hidden', localStorage.getItem(NAV_HIDDEN_KEY) === '1'); } catch { /* storage is off */ }
  els.navHide.addEventListener('click', () => setNavHidden(true));
  els.navShow.addEventListener('click', () => setNavHidden(false));

  // ------------------------------------------------------------------ opening local files

  // Any element with data-action="open-file" (header button, error message) opens the
  // picker; not on a website, which shows its own pages only (the theme hides the
  // button there, and shows the Home button instead).
  document.addEventListener('click', (e) => {
    if (state.site || !e.target.closest('[data-action="open-file"]')) return;
    els.fileInput.click();
  });

  els.fileInput.addEventListener('change', () => {
    const file = els.fileInput.files[0];
    if (file && !state.site) loadFromDisk(file);
    els.fileInput.value = '';
  });

  // ------------------------------------------------------------------ website

  // A page's link: the viewer's URL with ?page= relative to the index file (none for the
  // home page, the first page listed); the other parameters (?site=, ?theme=, ...) are kept.
  function pageHref(url) {
    const next = new URLSearchParams(location.search);
    next.delete('file');
    const { base, home } = state.site;
    if (url === home.url) next.delete('page');
    else next.set('page', decodeURI(url.startsWith(base) ? url.slice(base.length) : url));
    const search = next.toString().replace(/%2F/gi, '/').replace(/%3A/gi, ':');
    return location.pathname + (search ? `?${search}` : '');
  }
  const homeHref = () => pageHref(state.site.home.url);

  // the page the URL asks for: absolute URL and the name to show; no ?page= (or the
  // index file itself) is the home page, the first page listed
  function currentPage() {
    const page = new URLSearchParams(location.search).get('page');
    let url = page ? new URL(page, state.site.base).href : state.site.home.url;
    if (url === state.site.indexUrl) url = state.site.home.url;
    const name = decodeURI(url.startsWith(state.site.base) ? url.slice(state.site.base.length) : url);
    return { url, name };
  }

  // highlights the page in the panel (nothing when it is not listed)
  function markPage(url) {
    if (!state.site || !MDView.site) return;
    MDView.site.setActive(els.siteNav, url ? new URL(url, location.href).href : null);
  }

  // fallback: when the default index (data-site, not ?site=) does not exist, the default
  // document (data-file) shows instead
  async function loadSite(value, fallback = null) {
    const indexUrl = new URL(value, location.href).href;
    try {
      if (!MDView.site) throw new Error('js/site.js is not loaded');
      const res = await MDView.fetchFile(indexUrl);
      if (!res.ok) throw Object.assign(new Error(`${res.status} ${res.statusText}`), { status: res.status });
      state.site = MDView.site.parse(await res.text(), indexUrl);
    } catch (err) {
      root.classList.remove('has-site');
      if (fallback && err.status === 404) loadFromUrl(fallback);
      else showLoadError(value, err);
      return false;
    }
    MDView.site.renderNav(els.siteNav, state.site, (page) => pageHref(page.url));
    // the name in the header and the Home button lead to the home page, the first page
    els.brand.href = homeHref();
    els.brand.title = 'Home';
    els.homeButton.href = homeHref();
    checkDefaults(state.site.defaults);
    return true;
  }

  // The index's theme and accent apply to every page, so a mistake there is pointed out
  // once, here, rather than on every page.
  function checkDefaults(d) {
    const themes = MDView.getThemes ? MDView.getThemes() : {};
    const theme = d.theme && String(d.theme).toLowerCase();
    if (theme && !themes[theme]) console.warn(`[mdview] site index: "${d.theme}" is not a theme; the themes are ${Object.keys(themes).join(', ')}.`);
    // the accent belongs to the index's theme, or else to the theme in use
    const accentTheme = (theme && themes[theme]) ? theme : (MDView.getTheme ? MDView.getTheme() : 'default');
    const accents = (themes[accentTheme] || {}).accents || {};
    if (d.accent && !accents[String(d.accent).toLowerCase()]) {
      console.warn(`[mdview] site index: the "${accentTheme}" theme has no accent "${d.accent}"; its accents are ${Object.keys(accents).join(', ')}.`);
    }
  }

  // Shows the document the URL asks for.
  let routedPage;
  function route() {
    routedPage = new URLSearchParams(location.search).get('page');
    if (state.site) {
      const { url, name } = currentPage();
      return loadFromUrl(url, name);
    }
    return loadFromUrl(params.get('file') || root.dataset.file || 'README.md');
  }

  // Links to other pages of the website load them in place: no reload, so the panel,
  // its open sections and its scroll position stay. The browser's history still works.
  document.addEventListener('click', (e) => {
    if (!state.site || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    const here = new URLSearchParams(location.search);
    if (url.searchParams.has('file') || url.searchParams.get('site') !== here.get('site')) return;
    const page = url.searchParams.get('page');
    if (page === here.get('page')) {
      if (url.hash) return;            // a section of this page: the browser scrolls to it
      e.preventDefault();              // this page itself (the header's name on the home page): to the top
      history.replaceState(history.state, '', location.pathname + location.search);
      if (state.deck) state.deck.show(0);
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    e.preventDefault();
    // the current parameters (?theme= may have changed since the link was made), new page
    if (page) here.set('page', page); else here.delete('page');
    const search = here.toString().replace(/%2F/gi, '/').replace(/%3A/gi, ':');
    history.pushState(null, '', location.pathname + (search ? `?${search}` : '') + url.hash);
    route();
  });
  window.addEventListener('popstate', () => {
    if (state.site && new URLSearchParams(location.search).get('page') !== routedPage) route();
  });

  // ------------------------------------------------------------------ start

  // The document arrives after the page loads, so the browser's own scroll restoration
  // would act too early; the #hash (see syncHash) restores the position instead.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // ?file= shows one document, even where index.html names a website
  const siteValue = params.get('site') || (params.has('file') ? null : root.dataset.site) || null;
  if (siteValue) {
    root.classList.add('has-site');   // the layout makes room for the panel straight away
    setLoading(true);                 // the index comes first, then the page
    const fallback = params.get('site') ? null : root.dataset.file || null;
    loadSite(siteValue, fallback).then((ok) => { if (ok) route(); });
  } else {
    route();
  }
})();
