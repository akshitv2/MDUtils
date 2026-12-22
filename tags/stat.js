/*
 * tags/stat.js: the <stat> tag, a headline number (a KPI) with its label and change, and
 * <stats>, a row of them.
 *
 *   <stats>
 *   <stat value="$1.24M" label="Revenue" change="+12.4%" note="vs last quarter" />
 *   <stat value="98.2%" label="Uptime" change="-0.3%" spark="99.1, 98.9, 99.4, 98.2" />
 *   <stat value="214 ms" label="p95 latency" change="-18%" good="down" icon="gauge" />
 *   </stats>
 *
 * <stat> attributes
 *   value     the number, as it should read ("1,204", "$4.2M", "98%")
 *   label     what it measures (also: title)
 *   change    the change, such as +12% or -3 (also: delta, diff); its sign gives the
 *             arrow, unless trend= says up, down or flat
 *   good      up (default) or down: which way is good news. With good="down" a fall is
 *             green and a rise red (costs, latency, errors). good="none": always neutral
 *   note      small text after the change ("vs last week"); the body, if any, is the note
 *   spark     a few numbers, comma-separated: a small line of the recent trend
 *   icon      a Lucide icon name (https://lucide.dev/icons), shown by the label
 *   color     the stat's colour: accent (default), green, red, blue, orange, purple, teal
 *   href      makes the whole stat a link
 *
 * <stats> attributes
 *   columns   2, 3, 4 … (default: as many as fit, about 13rem each)
 *   style     cards (default), plain (no boxes, divided by lines), or tinted
 *
 * Numbers count up from zero the first time they scroll into view (not with reduced
 * motion). Renders .stats > .stat (.stat-head, .stat-value, .stat-foot with .stat-change
 * .is-good / .is-bad / .is-flat, .stat-spark), styled by tags/stat.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const str = (...vals) => vals.find((v) => typeof v === 'string' && v.trim() !== '');
  const COLORS = ['accent', 'green', 'red', 'blue', 'orange', 'purple', 'teal', 'yellow', 'pink', 'grey'];

  const ARROW = {
    up: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2.5 10 8H2Z"/></svg>',
    down: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 9.5 2 4h8Z"/></svg>',
    flat: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 5h8v2H2Z"/></svg>',
  };

  function trendOf(change, trend) {
    const t = String(trend || '').toLowerCase();
    if (['up', 'down', 'flat'].includes(t)) return t;
    const s = String(change || '').trim().replace(/\u2212/g, '-');
    if (/^-/.test(s) || /^▼|^↓/.test(s)) return 'down';
    if (/^\+/.test(s) || /^▲|^↑/.test(s)) return 'up';
    const n = parseFloat(s.replace(/[^\d.\-]/g, ''));
    if (!Number.isFinite(n) || n === 0) return 'flat';
    return n > 0 ? 'up' : 'down';
  }

  // "1, 4, 3, 6" -> an SVG line, stretched to the stat's width
  function spark(values) {
    const v = String(values).split(/[\s,;]+/).map(Number).filter(Number.isFinite);
    if (v.length < 2) return '';
    const lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1;
    const pts = v.map((y, i) => [(i / (v.length - 1)) * 100, 27 - ((y - lo) / span) * 24]);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('');
    return `<svg class="stat-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">` +
      `<path class="stat-spark-area" d="${line}L100 30L0 30Z"/><path class="stat-spark-line" d="${line}" vector-effect="non-scaling-stroke"/></svg>`;
  }

  function stat(token, h) {
    const a = token.attrs;
    const value = str(a.value, a.number, a.kpi) || '—';
    const label = str(a.label, a.title, a.name) || '';
    const change = str(a.change, a.delta, a.diff);
    const trend = trendOf(change, a.trend);
    const good = String(a.good || a.better || 'up').toLowerCase();
    const mood = trend === 'flat' || good === 'none' || good === 'neutral' ? 'is-flat'
      : (trend === good ? 'is-good' : 'is-bad');
    const note = token.children && token.children.length
      ? h.renderBlocks(token.children).replace(/^\s*<p>([\s\S]*)<\/p>\s*$/, '$1')
      : (str(a.note, a.caption, a.period) ? h.renderInline(str(a.note, a.caption, a.period)) : '');
    const color = String(a.color || a.colour || 'accent').toLowerCase();
    const icon = str(a.icon);
    const href = str(a.href, a.link, a.url);
    const tag = href ? 'a' : 'div';
    const hrefAttr = href ? ` href="${esc(h.resolveUrl(href))}"` : '';
    const head = `<div class="stat-head"><span class="stat-label">${h.renderInline(label)}</span>` +
      (icon ? `<span class="stat-icon" data-icon="${esc(icon)}" aria-hidden="true"></span>` : '') + '</div>';
    const foot = change || note
      ? `<div class="stat-foot">${change ? `<span class="stat-change ${mood}">${ARROW[trend]}${esc(change.replace(/^[+\-\u2212]/, (s) => (trend === 'flat' ? s : '')))}</span>` : ''}` +
        `${note ? `<span class="stat-note">${note}</span>` : ''}</div>`
      : '';
    return `<${tag} class="stat stat-${COLORS.includes(color) ? color : 'accent'}"${hrefAttr}>${head}` +
      `<div class="stat-value" data-value="${esc(value)}">${esc(value)}</div>${foot}` +
      `${a.spark ? spark(a.spark) : ''}</${tag}>`;
  }

  MDView.markdown.blockTag({ name: 'stat', render: (token, h) => `<div class="stats stats-single">${stat(token, h)}</div>` });
  MDView.markdown.blockTag({
    name: 'stats',
    render(token, h) {
      const a = token.attrs;
      const items = token.children.filter((t) => t.type === 'stat').map((t) => stat(t, h));
      // columns: as asked, else balanced for the count (4 -> 4, or 2 x 2 when narrow; 6 -> 3 x 2)
      let cols = parseInt(a.columns || a.cols, 10);
      if (!(cols >= 1 && cols <= 6)) cols = items.length <= 4 ? Math.max(1, items.length) : items.length <= 6 ? 3 : 0;
      const style = ['plain', 'tinted', 'cards'].includes(String(a.style || a.variant).toLowerCase()) ? String(a.style || a.variant).toLowerCase() : 'cards';
      const colClass = cols ? ` stats-cols-${cols}` : '';
      return `<div class="stats-wrap"><div class="stats stats-${style}${colClass}">${items.join('')}</div></div>`;
    },
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('stat.css', document.currentScript.src);

  // ------------------------------------------------------------------ icons, counting up

  function loadIcons(root) {
    const icons = MDView.icons;
    if (!icons) return;
    for (const el of root.querySelectorAll('.stat-icon[data-icon]')) {
      const name = icons.normalize(el.dataset.icon);
      if (!name) { el.remove(); continue; }
      icons.load(name).then((ok) => {
        if (ok) { el.style.setProperty('--stat-icon', `url("${icons.url(name)}")`); el.classList.add('is-loaded'); }
        else el.remove();
      });
    }
  }

  // "$1,204.5k" -> { before: "$", n: 1204.5, after: "k", decimals: 1, grouped: true }
  function split(text) {
    const m = /^([^\d\-]*)(-?\d[\d,]*(?:\.\d+)?)(.*)$/.exec(text);
    if (!m) return null;
    const digits = m[2];
    return {
      before: m[1], after: m[3], n: parseFloat(digits.replace(/,/g, '')),
      decimals: (digits.split('.')[1] || '').length, grouped: digits.includes(','),
    };
  }
  function show(el, p, n) {
    const fixed = n.toFixed(p.decimals);
    el.textContent = p.before + (p.grouped ? Number(fixed).toLocaleString('en-US', { minimumFractionDigits: p.decimals, maximumFractionDigits: p.decimals }) : fixed) + p.after;
  }

  const counter = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      counter.unobserve(e.target);
      const el = e.target;
      const final = el.dataset.value;
      const p = split(final);
      if (!p || !Number.isFinite(p.n)) continue;
      const t0 = performance.now(), dur = 900;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - k, 3);
        if (k < 1) { show(el, p, p.n * eased); requestAnimationFrame(step); }
        else el.textContent = final;
      };
      show(el, p, 0);
      requestAnimationFrame(step);
    }
  }, { threshold: 0.6 }) : null;

  document.addEventListener('mdview:documentchange', () => {
    loadIcons(document);
    if (!counter || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    counter.disconnect();
    for (const el of document.querySelectorAll('.stat-value[data-value]')) {
      const p = split(el.dataset.value);
      if (!p || !Number.isFinite(p.n)) continue;
      show(el, p, 0);          // starts at zero, counts up when seen
      counter.observe(el);
    }
  });
  // printing (or anything else that never scrolls them into view) shows the real numbers
  window.addEventListener('beforeprint', () => {
    for (const el of document.querySelectorAll('.stat-value[data-value]')) el.textContent = el.dataset.value;
  });
})(typeof window !== 'undefined' ? window : globalThis);
