/*
 * tags/search.js: search across the website's pages (or the page shown), and the
 * <search-box> tag, a large search field for a page such as a docs home.
 *
 * Search is off unless the front matter turns it on (in index.yaml, for every page):
 *
 *   search: true      search every page listed in the website's index (just this page
 *                     when there is no website)
 *   search: page      search only the page being read
 *
 * It adds a Search button to the header; Ctrl+K (⌘K on a Mac) or "/" opens it too. The
 * pages are read only when the reader first opens search, not when the site loads: each
 * page listed in index.yaml is fetched once and kept for the visit. Results list the
 * section a match is in (page › heading) with the words highlighted; a result opens that
 * page at that section. Words match from their start, all of them must appear, and
 * matches in headings and page titles rank first.
 *
 *   <search-box placeholder="Search the docs" />
 *
 * draws a field in the page that opens the same search, whether or not the front matter
 * turns search on (it searches the website, else the page).
 *
 * The dialog is dialog.search-dialog > .search-panel (.search-field, .search-status,
 * ul.search-results > li.search-result[aria-selected] > a, .search-foot); the header's
 * button is .search-button. Styled by tags/search.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const isMac = /Mac|iPhone|iPad/.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '');
  const SHORTCUT = isMac ? '⌘K' : 'Ctrl K';
  const ICON = '<svg class="icon search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>';
  const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // ------------------------------------------------------------------ the tag

  function box(token, h) {
    const a = token.attrs;
    const text = typeof a.placeholder === 'string' && a.placeholder.trim() ? a.placeholder : 'Search…';
    return `<div class="search-box-wrap"><button type="button" class="search-box" data-search-open>${ICON}` +
      `<span class="search-box-text">${h.escapeHtml(text)}</span><kbd class="search-kbd">${SHORTCUT}</kbd></button></div>`;
  }
  MDView.markdown.blockTag({ name: 'search-box', render: box });
  MDView.markdown.blockTag({ name: 'searchbox', render: box });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('search.css', document.currentScript.src);

  // ------------------------------------------------------------------ settings

  let enabled = false;          // the front matter turned it on (the header button shows)
  let scope = 'site';           // 'site' or 'page'

  function readSetting(meta) {
    const raw = meta && meta.search != null ? String(meta.search).trim().toLowerCase() : '';
    if (['true', 'yes', 'on', '1', 'site', 'all'].includes(raw)) return 'site';
    if (['page', 'this', 'current'].includes(raw)) return 'page';
    if (raw && !['false', 'no', 'off', '0', 'none'].includes(raw)) {
      console.warn(`[mdview] front matter: search: "${meta.search}" is not true, page or false; search stays off.`);
    }
    return null;
  }

  // ------------------------------------------------------------------ the header button

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button search-button';
  button.hidden = true;
  button.style.display = 'none';
  button.setAttribute('aria-label', 'Search');
  button.setAttribute('aria-keyshortcuts', isMac ? 'Meta+K' : 'Control+K');
  button.title = `Search (${SHORTCUT})`;
  button.innerHTML = `${ICON}<span class="search-button-label">Search</span><kbd class="search-kbd">${SHORTCUT}</kbd>`;
  button.addEventListener('click', () => open());
  const actions = document.querySelector('.topbar-actions');
  if (actions) actions.insertBefore(button, actions.firstChild);

  function setEnabled(on) {
    enabled = on;
    button.hidden = !on;
    button.style.display = on ? '' : 'none';   // a theme's display rule would beat [hidden]
  }

  // ------------------------------------------------------------------ the index

  // sections of a rendered page: [{ heading, id, level, text }]
  function sectionsOf(root, pageTitle) {
    const out = [];
    let cur = { heading: pageTitle, id: '', level: 0, text: '' };
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.nodeType === 1) {
          if (/^(SCRIPT|STYLE|TEMPLATE|svg|BUTTON)$/i.test(node.tagName) || node.classList.contains('search-box-wrap') || node.classList.contains('chart-legend')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let skip = null;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (skip && skip.contains(n)) continue;
      skip = null;
      if (n.nodeType === 1) {
        if (/^H[1-6]$/.test(n.tagName) && n.id) {
          if (cur.text.trim() || cur.id) out.push(cur);
          const title = n.textContent.replace(/\s+/g, ' ').trim();
          cur = { heading: title, id: n.id, level: +n.tagName[1], text: '' };
          skip = n;
        } else if (/^(P|LI|TD|TH|PRE|BLOCKQUOTE|DIV|SECTION|FIGURE|DT|DD|H[1-6]|BR|TR)$/.test(n.tagName)) {
          cur.text += ' ';
        }
        continue;
      }
      cur.text += n.nodeValue;
    }
    if (cur.text.trim() || cur.id) out.push(cur);
    for (const s of out) s.text = s.text.replace(/\s+/g, ' ').trim();
    return out;
  }

  function entries(sections, page) {
    return sections.map((s) => ({
      ...s, page,
      nh: norm(s.heading), nt: norm(s.text), np: norm(page.title),
    }));
  }

  // renders Markdown quietly (a tag's warnings were already shown on its own page)
  function renderQuiet(text) {
    const warn = console.warn;
    console.warn = () => {};
    try { return MDView.markdown.render(text); } finally { console.warn = warn; }
  }

  const siteCache = new Map();   // page url -> entries (kept for the visit)
  let building = null;

  async function siteIndex(site, progress) {
    const pages = site.pages;
    let done = 0;
    const queue = pages.slice();
    const worker = async () => {
      while (queue.length) {
        const page = queue.shift();
        if (!siteCache.has(page.url)) {
          try {
            const res = await MDView.fetchFile(page.url);
            if (!res.ok) throw new Error(res.status);
            const tpl = document.createElement('template');
            tpl.innerHTML = renderQuiet(await res.text());
            siteCache.set(page.url, entries(sectionsOf(tpl.content, page.title), { title: page.title, url: page.url }));
          } catch {
            siteCache.set(page.url, []);
          }
        }
        done++;
        progress(done, pages.length);
      }
    };
    await Promise.all(Array.from({ length: Math.min(6, pages.length) }, worker));
    return pages.flatMap((p) => siteCache.get(p.url) || []);
  }

  function pageIndex() {
    const doc = document.getElementById('doc');
    const h1 = document.querySelector('#splash h1, #doc h1');
    const title = (h1 && h1.textContent.trim()) || document.title;
    return entries(sectionsOf(doc, title), { title, url: null });
  }

  async function getIndex(progress) {
    const site = MDView.getSite && MDView.getSite();
    if (scope === 'page' || !site) return pageIndex();
    if (!building) building = siteIndex(site, progress).finally(() => { building = null; });
    return building;
  }

  // ------------------------------------------------------------------ matching

  function find(index, query) {
    const q = norm(query).trim();
    const terms = q.split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    const startOf = (s, term) => {   // where the term starts a word, else -1
      let i = s.indexOf(term);
      while (i > 0 && /[a-z0-9]/.test(s[i - 1])) i = s.indexOf(term, i + 1);
      return i;
    };
    const hits = [];
    for (const e of index) {
      let score = 0;
      let ok = true;
      for (const t of terms) {
        const h = startOf(e.nh, t), p = startOf(e.np, t), x = startOf(e.nt, t);
        if (h < 0 && p < 0 && x < 0) { ok = false; break; }
        if (h >= 0) score += 14 + (h === 0 ? 6 : 0);
        if (p >= 0) score += e.id ? 3 : 9;
        if (x >= 0) {
          let count = 0, i = x;
          while (i >= 0 && count < 5) { count++; i = e.nt.indexOf(t, i + t.length); }
          score += 2 + count;
        }
      }
      if (!ok) continue;
      if (e.nh.includes(q)) score += 12;
      if (e.nh === q) score += 20;
      if (terms.length > 1 && e.nt.includes(q)) score += 6;
      score -= e.level * 0.3;
      hits.push({ e, score });
    }
    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, 40).map((x) => x.e);
  }

  function snippet(text, terms) {
    if (!text) return '';
    const re = new RegExp(terms.map(reEsc).join('|'), 'i');
    const m = re.exec(text);
    let start = 0, end = Math.min(text.length, 160);
    if (m) {
      start = Math.max(0, m.index - 50);
      end = Math.min(text.length, start + 170);
      if (start > 0) { const sp = text.indexOf(' ', start); if (sp > 0 && sp < m.index) start = sp + 1; }
    }
    if (end < text.length) { const sp = text.lastIndexOf(' ', end); if (sp > start + 60) end = sp; }
    return (start > 0 ? '… ' : '') + mark(text.slice(start, end), terms) + (end < text.length ? ' …' : '');
  }
  function mark(text, terms) {
    if (!terms.length) return esc(text);
    const re = new RegExp(`(${terms.map(reEsc).join('|')})`, 'gi');
    return text.split(re).map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part))).join('');
  }

  // ------------------------------------------------------------------ the dialog

  let dialog, input, list, status, active = -1, results = [], lastQuery = null;

  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'search-dialog';
    dialog.setAttribute('aria-label', 'Search');
    dialog.innerHTML =
      '<div class="search-panel">' +
      `<div class="search-field">${ICON}<input type="search" placeholder="Search" autocomplete="off" spellcheck="false" ` +
      'role="combobox" aria-expanded="true" aria-controls="search-results" aria-autocomplete="list" aria-label="Search">' +
      '<button type="button" class="search-close" aria-label="Close">Esc</button></div>' +
      '<div class="search-status" role="status" aria-live="polite"></div>' +
      '<ul class="search-results" id="search-results" role="listbox" aria-label="Results"></ul>' +
      '<div class="search-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>Esc</kbd> close</span></div>' +
      '</div>';
    document.body.append(dialog);
    input = dialog.querySelector('input');
    list = dialog.querySelector('.search-results');
    status = dialog.querySelector('.search-status');
    let timer = 0;
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 70); });
    input.addEventListener('keydown', onKey);
    dialog.querySelector('.search-close').addEventListener('click', close);
    dialog.addEventListener('close', () => document.documentElement.classList.remove('search-open'));
    dialog.addEventListener('click', (e) => { if (e.target === dialog) close(); });   // the backdrop
    list.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
    list.addEventListener('mousemove', (e) => {
      const li = e.target.closest('.search-result');
      if (li) select(Number(li.dataset.i), false);
    });
  }

  let current = null;   // the index in use
  async function open() {
    if (!dialog) build();
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add('search-open');
    input.focus();
    input.select();
    const site = MDView.getSite && MDView.getSite();
    const many = scope === 'site' && site;
    status.textContent = many ? `Reading ${site.pages.length} pages…` : '';
    current = null;
    try {
      current = await getIndex((done, total) => { if (dialog.open) status.textContent = `Reading pages… ${done} of ${total}`; });
    } catch {
      current = pageIndex();
    }
    if (!dialog.open) return;
    lastQuery = null;
    run();
  }
  function close() {
    if (dialog && dialog.open) dialog.close();
  }

  function run() {
    if (!current) return;
    const q = input.value;
    if (q === lastQuery) return;
    lastQuery = q;
    const site = MDView.getSite && MDView.getSite();
    const pages = scope === 'site' && site ? site.pages.length : 1;
    if (!q.trim()) {
      results = [];
      list.replaceChildren();
      status.textContent = pages > 1 ? `Search ${pages} pages` : 'Search this page';
      return;
    }
    results = find(current, q);
    const terms = norm(q).split(/\s+/).filter(Boolean);
    status.textContent = results.length ? `${results.length === 40 ? '40+' : results.length} result${results.length === 1 ? '' : 's'}` : `Nothing found for “${q.trim()}”`;
    list.innerHTML = results.map((e, i) => {
      const href = e.page.url ? `${MDView.pageHref(e.page.url) || '#'}${e.id ? `#${encodeURIComponent(e.id)}` : ''}` : `#${encodeURIComponent(e.id)}`;
      const showPage = e.page.url && e.id && e.heading !== e.page.title;
      return `<li class="search-result${e.id ? '' : ' is-page'}" role="option" id="sr-${i}" data-i="${i}" aria-selected="false"><a href="${esc(href)}" tabindex="-1">` +
        (showPage ? `<span class="search-result-page">${mark(e.page.title, terms)}</span>` : '') +
        `<span class="search-result-title">${mark(e.heading || e.page.title, terms)}</span>` +
        (e.text ? `<span class="search-result-text">${snippet(e.text, terms)}</span>` : '') + '</a></li>';
    }).join('');
    active = -1;
    if (results.length) select(0, false);
  }

  function select(i, scroll = true) {
    const items = list.children;
    if (!items.length) return;
    i = (i + items.length) % items.length;
    if (items[active]) items[active].setAttribute('aria-selected', 'false');
    active = i;
    items[i].setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', items[i].id);
    if (scroll) items[i].scrollIntoView({ block: 'nearest' });
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }   // a search field would only clear itself
    else if (e.key === 'ArrowDown') { e.preventDefault(); select(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(active - 1); }
    else if (e.key === 'Enter') {
      const item = list.children[active];
      if (item) { e.preventDefault(); const a = item.querySelector('a'); close(); a.click(); }
    }
  }

  // ------------------------------------------------------------------ wiring

  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('[data-search-open]')) { e.preventDefault(); open(); }
  });
  document.addEventListener('keydown', (e) => {
    const k = e.key && e.key.toLowerCase();
    const typing = e.target.closest && e.target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
    const hasBox = document.querySelector('#doc [data-search-open], #splash [data-search-open]');
    if (!enabled && !hasBox) return;
    if ((k === 'k' && (e.ctrlKey || e.metaKey) && !e.altKey) || (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) {
      if (dialog && dialog.open) return;
      e.preventDefault();
      open();
    }
  });

  document.addEventListener('mdview:documentchange', (e) => {
    const meta = (e.detail && e.detail.meta) || {};
    const s = readSetting(meta);
    const hasBox = !!document.querySelector('#doc [data-search-open], #splash [data-search-open]');
    scope = s === 'page' ? 'page' : 'site';
    setEnabled(!!s);
    if (!s && hasBox) scope = 'site';
    close();
  });

  MDView.search = { open, close, find, sectionsOf };
})(typeof window !== 'undefined' ? window : globalThis);
