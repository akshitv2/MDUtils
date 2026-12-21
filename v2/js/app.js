/*
 * app.js: loads a Markdown document, renders it and builds the heading sidebar.
 *
 * Which document is shown, first match wins:
 *   1. the URL:                    index.html?file=path/to/doc.md   (relative to index.html)
 *   2. the <html data-file="...">  attribute in index.html
 * A local file can also be opened with the "Open" button or by dropping it on the page.
 *
 * Links between Markdown files (e.g. [next](other.md)) open in this viewer, and
 * relative image paths are resolved against the Markdown file's own folder.
 */
(function () {
  'use strict';

  const VERSION = '1.0.0';
  const APP_NAME = 'Markdown Viewer';

  const MDView = window.MDView;
  const { markdown, escapeHtml } = MDView;
  MDView.version = VERSION;
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);

  const els = {
    doc: document.getElementById('doc'),
    toc: document.getElementById('toc'),
    sidebar: document.getElementById('sidebar'),
    title: document.getElementById('doc-title'),
    source: document.getElementById('doc-source'),
    version: document.getElementById('app-version'),
    schemeToggle: document.getElementById('scheme-toggle'),
    fileInput: document.getElementById('file-input'),
  };

  const state = {
    baseUrl: null, // absolute URL of the current .md file (null for files opened from disk)
    headings: [],
    links: new Map(), // heading id -> sidebar link
    active: null,
  };

  // ------------------------------------------------------------------ URL handling

  const pageDir = new URL('.', location.href).href;
  const isAbsolute = (url) => /^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//');

  function resolveUrl(url, kind) {
    if (!url || url.startsWith('#') || isAbsolute(url)) return url;
    const abs = new URL(url, state.baseUrl || location.href);

    // Links to other Markdown files open in this viewer (the theme is kept).
    if (kind === 'link' && /\.(md|markdown)$/i.test(abs.pathname)) {
      const target = new URL(abs.href);
      target.hash = '';
      const file = target.href.startsWith(pageDir) ? target.href.slice(pageDir.length) : target.href;
      const next = new URLSearchParams(location.search);
      next.set('file', decodeURI(file));
      return `?${next}${abs.hash}`;
    }
    return abs.href;
  }

  // ------------------------------------------------------------------ loading

  // The header shows the file name; the full path is in the tooltip.
  function setSource(path) {
    els.source.textContent = path ? path.split(/[\\/]/).pop() : '';
    els.source.title = path || '';
  }

  function setTitle(text) {
    els.title.textContent = text;
    document.title = text;
  }

  async function loadFromUrl(file) {
    setSource(file);
    try {
      const url = new URL(file, location.href);
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      show(await res.text(), { name: file, baseUrl: url.href });
    } catch (err) {
      showLoadError(file, err);
    }
  }

  async function loadFromDisk(file) {
    show(await file.text(), { name: file.name, baseUrl: null });
  }

  function show(text, source) {
    state.baseUrl = source.baseUrl;
    els.doc.innerHTML = markdown.render(text, { resolveUrl });
    setSource(source.name);

    const h1 = els.doc.querySelector('h1');
    setTitle(h1 ? h1.textContent.trim() : source.name);

    buildToc();
    if (location.hash) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      // 'instant': the jump on load should not animate, even if a theme sets smooth scrolling
      if (target) target.scrollIntoView({ behavior: 'instant' });
    } else {
      window.scrollTo(0, 0);
      els.doc.scrollTop = 0;
    }
    updateActive();
  }

  function showLoadError(file, err) {
    const fromDisk = location.protocol === 'file:';
    const reason = fromDisk
      ? `<p>The page was opened straight from disk (<code>file://</code>), and browsers do not let such pages read other files.
         Serve this folder instead, for example with <code>python -m http.server</code>, and open
         <code>http://localhost:8000/</code>. Or open the file yourself:</p>`
      : `<p>${escapeHtml(err.message || String(err))}</p>`;
    els.doc.innerHTML = `
      <div class="notice notice-error" role="alert">
        <p><strong>Could not load <code>${escapeHtml(file)}</code>.</strong></p>
        ${reason}
        <p><button class="button" type="button" data-action="open-file">Choose a Markdown file…</button> or drop one on this page.</p>
      </div>`;
    els.toc.replaceChildren();
    state.headings = [];
    setTitle(APP_NAME);
  }

  // ------------------------------------------------------------------ table of contents

  function buildToc() {
    state.headings = Array.from(els.doc.querySelectorAll('h1, h2, h3, h4, h5, h6')).filter((h) => h.id);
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
      a.textContent = h.textContent;
      li.append(a);
      list.append(li);
      state.links.set(h.id, a);
    }
    els.toc.replaceChildren(list);
  }

  // True when whatever scrolls the document (the window, or a content pane in themes
  // that use one) cannot scroll any further down.
  function atScrollEnd() {
    const scrolls = (el) => /auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1;
    let el = els.doc;
    while (el && el !== document.body && !scrolls(el)) el = el.parentElement;
    if (!el || el === document.body) el = document.scrollingElement;
    return el.scrollHeight > el.clientHeight + 1 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
  }

  // Highlights the sidebar entry of the section being read. Works whether the theme
  // scrolls the window or a content pane, because positions come from the viewport.
  function updateActive() {
    if (!state.headings.length) return;
    const threshold = Math.min(120, window.innerHeight * 0.25);
    let current = state.headings[0];
    for (const h of state.headings) {
      if (h.getBoundingClientRect().top - threshold > 0) break;
      current = h;
    }
    // At the end of the page the last short sections can never reach the top:
    // then the last heading on screen wins.
    if (atScrollEnd()) {
      for (const h of state.headings) if (h.getBoundingClientRect().top < window.innerHeight) current = h;
    }
    if (current === state.active) return;

    if (state.active) state.links.get(state.active.id)?.classList.remove('active');
    state.active = current;
    const link = state.links.get(current.id);
    link.classList.add('active');
    link.setAttribute('aria-current', 'location');
    for (const other of state.links.values()) if (other !== link) other.removeAttribute('aria-current');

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
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; updateActive(); });
  };
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  window.addEventListener('resize', onScroll);

  // ------------------------------------------------------------------ header controls

  els.version.textContent = `v${VERSION}`;

  function syncSchemeToggle() {
    const dark = MDView.getColorScheme() === 'dark';
    els.schemeToggle.setAttribute('aria-pressed', String(dark));
    els.schemeToggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }
  els.schemeToggle.addEventListener('click', () => MDView.toggleColorScheme());
  document.addEventListener('mdview:colorschemechange', syncSchemeToggle);
  syncSchemeToggle();

  // ------------------------------------------------------------------ opening local files

  // Any element with data-action="open-file" (header button, error message) opens the picker.
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="open-file"]')) els.fileInput.click();
  });

  els.fileInput.addEventListener('change', () => {
    const file = els.fileInput.files[0];
    if (file) loadFromDisk(file);
    els.fileInput.value = '';
  });

  let dragDepth = 0;
  const hasFiles = (e) => Array.from(e.dataTransfer?.types || []).includes('Files');
  window.addEventListener('dragenter', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    if (dragDepth++ === 0) root.classList.add('is-dragging');
  });
  window.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
  window.addEventListener('dragleave', () => {
    if (dragDepth > 0 && --dragDepth === 0) root.classList.remove('is-dragging');
  });
  window.addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepth = 0;
    root.classList.remove('is-dragging');
    const file = e.dataTransfer.files[0];
    if (file) loadFromDisk(file);
  });

  // ------------------------------------------------------------------ start

  loadFromUrl(params.get('file') || root.dataset.file || 'README.md');
})();
