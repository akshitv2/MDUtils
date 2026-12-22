/*
 * tags/faq.js: the <faq> tag, questions that open to show their answers.
 *
 *   <faq>
 *   ### How do I add a page?
 *   List it in `index.yaml`, under `nav:`.
 *
 *   ### Can I use my own theme?
 *   Yes: copy a file in `themes/` and change its colours.
 *   </faq>
 *
 * Each heading inside (any level) is a question, and what follows it, up to the next
 * heading, is its answer: any Markdown, other tags included. Text before the first
 * question is shown above the list. <question q="…">answer</question> also works.
 *
 * Attributes
 *   open      first (opens the first answer), all, or none (default)
 *   single    opening one answer closes the others
 *   toggle    the "Expand all" button: shown for 4 questions or more; toggle=false hides it
 *   filter    a box that narrows the list as the reader types (default: for 8 or more)
 *   numbered  numbers the questions
 *
 * Each question gets an id from its text (faq-how-do-i-add-a-page), so a link to
 * #faq-how-do-i-add-a-page opens it. The questions are not in "On this page". Renders
 * .faq > details.faq-item > summary.faq-q + .faq-a, styled by tags/faq.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const on = (v) => v === true || /^(true|yes|on|1)$/i.test(String(v));
  const off = (v) => v === false || /^(false|no|off|0|none)$/i.test(String(v));
  const CHEVRON = '<svg class="faq-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  let group = 0;
  // its own ids (not the page's slugger, so headings elsewhere keep theirs)
  const slug = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

  MDView.markdown.blockTag({ name: 'question', render: (token, h) => faqHtml([{ q: h.renderInline(String(token.attrs.q || token.attrs.question || token.attrs.title || '')), raw: String(token.attrs.q || token.attrs.question || token.attrs.title || ''), body: h.renderBlocks(token.children) }], '', {}, h) });

  function faqHtml(items, intro, a, h) {
    const n = items.length;
    const openMode = String(a.open || 'none').toLowerCase();
    const single = on(a.single || a.accordion);
    const name = single ? ` name="faq-${++group}"` : '';
    const toggle = a.toggle != null ? !off(a.toggle) : n >= 4;
    const filter = a.filter != null || a.search != null ? on(a.filter != null ? a.filter : a.search) : n >= 8;
    const used = new Set();
    const rows = items.map((it, i) => {
      let id = `faq-${slug(it.raw) || i + 1}`;
      while (used.has(id)) id += '-1';
      used.add(id);
      const open = openMode === 'all' || (openMode === 'first' && i === 0);
      return `<details class="faq-item" id="${esc(id)}"${name}${open ? ' open' : ''}>` +
        `<summary class="faq-q">${on(a.numbered) ? `<span class="faq-num">${i + 1}</span>` : ''}<span class="faq-q-text">${it.q}</span>${CHEVRON}</summary>` +
        `<div class="faq-a">${it.body}</div></details>`;
    });
    const tools = toggle || filter
      ? '<div class="faq-tools">' +
        (filter ? '<label class="faq-filter"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Filter questions" aria-label="Filter questions"></label>' : '') +
        (toggle && !single ? '<button type="button" class="faq-toggle" aria-pressed="false">Expand all</button>' : '') +
        '</div>'
      : '';
    return `<div class="faq${on(a.numbered) ? ' faq-numbered' : ''}">${intro ? `<div class="faq-intro">${intro}</div>` : ''}${tools}` +
      `<div class="faq-list">${rows.join('')}</div><p class="faq-empty" hidden>No questions match.</p></div>`;
  }

  MDView.markdown.blockTag({
    name: 'faq',
    render(token, h) {
      const items = [];
      const intro = [];
      let cur = null;
      for (const t of token.children) {
        if (t.type === 'heading') {
          cur = { q: h.renderInline(t.text), raw: t.text.replace(/[*_`[\]()<>]/g, ''), blocks: [] };
          items.push(cur);
        } else if (t.type === 'question') {
          const q = String(t.attrs.q || t.attrs.question || t.attrs.title || '');
          items.push({ q: h.renderInline(q), raw: q, blocks: t.children });
          cur = null;
        } else if (cur) cur.blocks.push(t);
        else intro.push(t);
      }
      for (const it of items) it.body = h.renderBlocks(it.blocks);
      return faqHtml(items, intro.length ? h.renderBlocks(intro) : '', token.attrs, h);
    },
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('faq.css', document.currentScript.src);

  // ------------------------------------------------------------------ behaviour

  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function syncToggle(faq) {
    const button = faq.querySelector('.faq-toggle');
    if (!button) return;
    const items = [...faq.querySelectorAll('.faq-item:not([hidden])')];
    const all = items.length && items.every((d) => d.open);
    button.textContent = all ? 'Collapse all' : 'Expand all';
    button.setAttribute('aria-pressed', String(all));
  }

  document.addEventListener('click', (e) => {
    const button = e.target.closest && e.target.closest('.faq-toggle');
    if (!button) return;
    const faq = button.closest('.faq');
    const items = [...faq.querySelectorAll('.faq-item:not([hidden])')];
    const openAll = !items.every((d) => d.open);
    for (const d of items) d.open = openAll;
    syncToggle(faq);
  });
  document.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d.classList && d.classList.contains('faq-item')) syncToggle(d.closest('.faq'));
  }, true);
  document.addEventListener('input', (e) => {
    const input = e.target;
    if (!input.closest || !input.closest('.faq-filter')) return;
    const faq = input.closest('.faq');
    const terms = norm(input.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const d of faq.querySelectorAll('.faq-item')) {
      const text = norm(d.textContent);
      const hit = terms.every((t) => text.includes(t));
      d.hidden = !hit;
      if (hit) shown++;
      // a match only in the answer: open it so the reader sees why
      if (terms.length && hit) d.open = !terms.every((t) => norm(d.querySelector('.faq-q').textContent).includes(t));
      else if (!terms.length) d.open = false;
    }
    faq.querySelector('.faq-empty').hidden = shown > 0;
    syncToggle(faq);
  });

  // a link to a question (#faq-…) opens it
  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const d = document.getElementById(id);
    if (d && d.classList.contains('faq-item')) d.open = true;
  }
  window.addEventListener('hashchange', openFromHash);
  document.addEventListener('mdview:documentchange', openFromHash);
})(typeof window !== 'undefined' ? window : globalThis);
