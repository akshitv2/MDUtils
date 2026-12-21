/*
 * tags/choices.js: the <choices> and <choice> tags, versions of the same content behind
 * tabs; the reader picks the one they want (HTTPS or SSH, npm or yarn, Windows or Mac).
 *
 *   <choices>
 *   <choice label="HTTPS">
 *   ```bash
 *   git clone https://example.com/team/notebook.git
 *   ```
 *   </choice>
 *   <choice label="SSH">...</choice>
 *   </choices>
 *
 * <choices> attributes
 *   sync      a name: every set with the same name switches together, and the reader's
 *             pick is remembered (on this device) for the next visit. Without it each
 *             set switches on its own.
 * <choice> attributes
 *   label     the tab text (`title` works too; default "Option 1", "Option 2", ...)
 *   selected  show this one first (default: the first)
 *
 * The tabs follow the ARIA tabs pattern: arrow keys, Home and End move between them.
 * Headings inside are left out of the sidebar (data-toc-skip): most are hidden.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const STORE = 'mdview.choice.';   // + sync name -> chosen key
  let seq = 0;                      // unique ids across documents

  const str = (v) => (typeof v === 'string' && v.trim() ? v : null);
  // The key that matches tabs across synced sets: the rendered label as plain lower-case
  // text, so "`SSH`" and "SSH" match.
  const keyOf = (label) => label.replace(/<[^>]*>/g, '').trim().toLowerCase().replace(/\s+/g, ' ');

  MDView.markdown.blockTag({
    name: 'choice',
    // A <choice> outside <choices> just shows its content.
    render: (token, h) => `<div class="choice-alone">\n${h.renderBlocks(token.children)}\n</div>`,
  });

  MDView.markdown.blockTag({
    name: 'choices',
    render(token, h) {
      const items = token.children.filter((t) => t.type === 'choice');
      if (!items.length) return h.renderBlocks(token.children);
      const id = `choices-${++seq}`;
      let selected = items.findIndex((t) => t.attrs.selected || t.attrs.default);
      if (selected < 0) selected = 0;

      const tabs = [];
      const panels = [];
      items.forEach((item, k) => {
        const label = h.renderInline(str(item.attrs.label) || str(item.attrs.title) || `Option ${k + 1}`);
        const on = k === selected;
        const tabId = `${id}-tab-${k}`;
        const panelId = `${id}-panel-${k}`;
        tabs.push(`<button class="choices-tab" type="button" role="tab" id="${tabId}" aria-controls="${panelId}" ` +
          `aria-selected="${on}" tabindex="${on ? 0 : -1}" data-key="${h.escapeHtml(keyOf(label))}">${label}</button>`);
        panels.push(`<div class="choices-panel" role="tabpanel" id="${panelId}" aria-labelledby="${tabId}" tabindex="0"${on ? '' : ' hidden'}>\n` +
          `${h.renderBlocks(item.children)}\n</div>`);
      });
      const sync = str(token.attrs.sync);
      return `<div class="choices" data-toc-skip${sync ? ` data-sync="${h.escapeHtml(sync.trim().toLowerCase())}"` : ''}>` +
        `<div class="choices-tabs" role="tablist">${tabs.join('')}</div>\n${panels.join('\n')}\n</div>`;
    },
  });

  if (typeof document === 'undefined') return;

  if (MDView.addStylesheet && document.currentScript) {
    MDView.addStylesheet('choices.css', document.currentScript.src);
  }

  // ------------------------------------------------------------------ behaviour

  const tabsOf = (set) => [...set.querySelectorAll(':scope > .choices-tabs > .choices-tab')];

  // Show one tab of a set.
  function show(set, tab) {
    for (const t of tabsOf(set)) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    }
  }

  // Show the tab with `key` in every set synced under `sync`.
  function showEverywhere(sync, key) {
    for (const set of document.querySelectorAll('.choices[data-sync]')) {
      if (set.dataset.sync !== sync) continue;
      const tab = tabsOf(set).find((t) => t.dataset.key === key);
      if (tab) show(set, tab);
    }
  }

  function choose(tab) {
    const set = tab.closest('.choices');
    if (!set) return;
    const sync = set.dataset.sync;
    if (!sync) { show(set, tab); return; }
    // Synced sets elsewhere on the page can change height; keep the clicked tab still.
    const before = tab.getBoundingClientRect().top;
    showEverywhere(sync, tab.dataset.key);
    const shift = tab.getBoundingClientRect().top - before;
    if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
    try { localStorage.setItem(STORE + sync, tab.dataset.key); } catch { /* not remembered */ }
  }

  document.addEventListener('click', (e) => {
    const tab = e.target.closest && e.target.closest('.choices-tab');
    if (tab) choose(tab);
  });

  document.addEventListener('keydown', (e) => {
    const tab = e.target.closest && e.target.closest('.choices-tab');
    if (!tab) return;
    const tabs = tabsOf(tab.closest('.choices'));
    const k = tabs.indexOf(tab);
    const next = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    target.focus();
    choose(target);
  });

  // A new document: bring back the reader's remembered picks.
  document.addEventListener('mdview:documentchange', () => {
    const done = new Set();
    for (const set of document.querySelectorAll('.choices[data-sync]')) {
      const sync = set.dataset.sync;
      if (done.has(sync)) continue;
      done.add(sync);
      let key = null;
      try { key = localStorage.getItem(STORE + sync); } catch { /* none */ }
      if (key) showEverywhere(sync, key);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
