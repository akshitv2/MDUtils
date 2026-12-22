/*
 * tags/progress.js: the <progress> tag, a progress bar or ring.
 *
 *   <progress value="72" label="Migration" />
 *   <progress value="3" max="8" show="value">Tickets closed</progress>
 *   <progress value="64" type="ring" label="Coverage" color="auto" />
 *   <progress segments="Done: 12: green, In review: 5: blue, To do: 8" label="Sprint 14" />
 *
 * Attributes
 *   value      how far along (default 0); max: the whole (default 100)
 *   label      the text above the bar (or under the ring); the body works too
 *   type       bar (default) or ring
 *   color      accent (default), green, red, yellow, orange, blue, purple, teal, grey,
 *              or auto: red below a third, yellow below two thirds, green above
 *   show       percent (default), value ("3 / 8"), none; or text="…" for your own words
 *   size       small, medium (default) or large
 *   segments   several parts in one bar: "label: value[: colour], …"; the parts are shown
 *              in order, with a key below. max defaults to their total
 *
 * Rings placed one after another sit side by side. The bar fills (or the ring closes)
 * when it scrolls into view. The fill is drawn with SVG attributes, so a strict
 * Content-Security-Policy does not stop it. Renders .progress.progress-bar /
 * .progress-ring with role="progressbar", styled by tags/progress.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const COLORS = ['accent', 'green', 'red', 'yellow', 'orange', 'blue', 'purple', 'teal', 'grey', 'pink'];
  const ALIAS = { gray: 'grey', success: 'green', danger: 'red', error: 'red', warning: 'yellow', info: 'blue' };
  const SEGMENT_ORDER = ['accent', 'teal', 'purple', 'orange', 'pink', 'blue', 'green', 'yellow'];
  const num = (v, d) => { const n = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return Number.isFinite(n) ? n : d; };
  const colorName = (c) => { const k = String(c || '').trim().toLowerCase(); const v = ALIAS[k] || k; return COLORS.includes(v) ? v : null; };
  const round = (n) => (Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1));

  function render(token, h) {
    const a = token.attrs;
    const bodyText = token.children && token.children.length
      ? h.renderBlocks(token.children).replace(/^\s*<p>([\s\S]*)<\/p>\s*$/, '$1').trim() : '';
    const label = typeof a.label === 'string' && a.label.trim() ? h.renderInline(a.label) : bodyText;
    const plainLabel = (typeof a.label === 'string' ? a.label : bodyText.replace(/<[^>]+>/g, '')).trim();
    const ring = /^(ring|circle|radial|donut)$/i.test(String(a.type || a.style || ''));
    const size = /^(small|sm|thin)$/i.test(String(a.size || '')) ? 'sm' : /^(large|lg|big|thick)$/i.test(String(a.size || '')) ? 'lg' : 'md';
    const show = String(a.show || 'percent').toLowerCase();

    // segments: "Done: 12: green, In review: 5"
    let segments = null;
    if (typeof a.segments === 'string' && a.segments.trim()) {
      segments = a.segments.split(',').map((part, i) => {
        const bits = part.split(':').map((s) => s.trim());
        return { label: bits[0], value: Math.max(0, num(bits[1], 0)), color: colorName(bits[2]) || SEGMENT_ORDER[i % SEGMENT_ORDER.length] };
      }).filter((s) => s.label || s.value);
    }
    const total = segments ? segments.reduce((t, s) => t + s.value, 0) : 0;
    const max = Math.max(1e-9, num(a.max, segments ? total || 1 : 100));
    const value = segments ? (segments.length ? segments[0].value : 0) : Math.max(0, num(a.value, 0));
    const pct = Math.max(0, Math.min(100, (value / max) * 100));

    let color = colorName(a.color || a.colour) || 'accent';
    if (/^auto$/i.test(String(a.color || a.colour || ''))) color = pct < 100 / 3 ? 'red' : pct < 200 / 3 ? 'yellow' : 'green';

    let text;
    if (typeof a.text === 'string') text = esc(a.text);
    else if (show === 'none' || show === 'false') text = '';
    else if (show === 'value' || show === 'values' || show === 'count') text = `${esc(round(value))} / ${esc(round(max))}`;
    else text = `${round(pct)}%`;

    const aria = `role="progressbar" aria-valuemin="0" aria-valuemax="${esc(round(max))}" aria-valuenow="${esc(round(value))}"` +
      (plainLabel ? ` aria-label="${esc(plainLabel)}"` : '');

    if (ring && !segments) {
      return `<div class="progress progress-ring progress-${color} progress-${size}" ${aria}>` +
        '<div class="progress-ring-box"><svg class="progress-ring-svg" viewBox="0 0 120 120" aria-hidden="true">' +
        '<circle class="progress-ring-track" cx="60" cy="60" r="50"/>' +
        `<circle class="progress-ring-fill" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${pct.toFixed(2)} 100" transform="rotate(-90 60 60)"/></svg>` +
        (text ? `<span class="progress-ring-value">${text}</span>` : '') + '</div>' +
        (label ? `<span class="progress-label">${label}</span>` : '') + '</div>';
    }

    let fill, key = '';
    if (segments) {
      let x = 0;
      fill = segments.map((s) => {
        const w = (s.value / max) * 100;
        const r = `<rect class="progress-fill progress-seg seg-${s.color}" x="${x.toFixed(3)}%" y="0" width="${Math.max(0, w).toFixed(3)}%" height="100%" data-tip="${esc(`${s.label}: ${round(s.value)} (${round((s.value / (total || 1)) * 100)}%)`)}"/>`;
        x += w;
        return r;
      }).join('');
      key = '<div class="progress-key">' + segments.map((s) =>
        `<span class="progress-key-item"><span class="progress-swatch seg-${s.color}"></span>${esc(s.label)} <b>${esc(round(s.value))}</b></span>`).join('') + '</div>';
      if (typeof a.text !== 'string' && show !== 'none') text = `${esc(round(total))}${a.max != null ? ` / ${esc(round(max))}` : ''}`;
    } else {
      fill = `<rect class="progress-fill" x="0" y="0" width="${pct.toFixed(3)}%" height="100%"/>`;
    }
    const head = label || text
      ? `<div class="progress-head"><span class="progress-label">${label}</span>${text ? `<span class="progress-value">${text}</span>` : ''}</div>` : '';
    return `<div class="progress progress-bar progress-${color} progress-${size}${segments ? ' progress-segmented' : ''}" ${aria}>${head}` +
      `<div class="progress-track"><svg class="progress-svg" aria-hidden="true">${fill}</svg></div>${key}</div>`;
  }

  MDView.markdown.blockTag({ name: 'progress', render });
  MDView.markdown.blockTag({ name: 'progress-bar', render });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('progress.css', document.currentScript.src);

  // the fill grows once the bar scrolls into view
  const seen = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      seen.unobserve(e.target);
      e.target.classList.remove('progress-wait');
      e.target.classList.add('progress-in');
    }
  }, { threshold: 0.4 }) : null;
  document.addEventListener('mdview:documentchange', () => {
    if (!seen || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    seen.disconnect();
    for (const el of document.querySelectorAll('.markdown-body .progress')) {
      el.classList.add('progress-wait');
      seen.observe(el);
    }
  });
  window.addEventListener('beforeprint', () => {
    for (const el of document.querySelectorAll('.progress-wait')) el.classList.remove('progress-wait');
  });
})(typeof window !== 'undefined' ? window : globalThis);
