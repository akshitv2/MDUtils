/*
 * tags/tooltip.js: the <tooltip> tag, a word or phrase that explains itself on hover.
 *
 *   The build is <tooltip tip="Continuous integration: every push is built and tested">CI</tooltip>.
 *   <tooltip tip="See **Settings › Access**">admin rights</tooltip>
 *
 * The term is underlined with dots; pointing at it, focusing it (Tab) or tapping it shows
 * the explanation in a small bubble above it (below it near the top of the window). The
 * tip may hold inline Markdown: **bold**, `code`, links. Also accepted: text= or title=
 * for tip=. Like <pill>, the tag stays on one line.
 *
 * The bubble also serves any element with a data-tip attribute (plain text; a line break
 * starts a new line), which other tags use: chart bars and slices show their values this
 * way. Custom code can call MDView.tooltip.show(element, html) and MDView.tooltip.hide().
 *
 * Renders <span class="tooltip" tabindex="0"> term <span class="tooltip-text"
 * role="tooltip"> tip </span></span>: the tip text stays in the page for screen readers
 * and search. The bubble is .tooltip-bubble, one for the page, styled by
 * tags/tooltip.css through the --tip-* variables a theme can set.
 *
 * This file also lets a few plain inline HTML tags through, which the Markdown renderer
 * otherwise shows as text: <kbd>Ctrl</kbd> (a key), <sub>, <sup>, <mark>, <ins>, <del>,
 * <s>, <u>, <small> and <abbr title="…">. Their content is Markdown; nothing else (no
 * attributes but abbr's title) is passed through.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  // <tooltip attrs>term</tooltip>: attribute values in quotes may hold anything but their
  // quote; the term may not hold "<" or a line break
  const TAG = /<tooltip(\s+(?:"[^"\n]*"|'[^'\n]*'|[^<>"'\n])*)>([^<\n]+?)<\/tooltip\s*>/iy;
  let counter = 0;
  const SIMPLE = /<(kbd|sub|sup|mark|ins|del|s|u|small|abbr)(\s+title=(?:"[^"\n]*"|'[^'\n]*'))?\s*>([^\n]*?)<\/\1\s*>/iy;

  MDView.markdown.use({
    inline: [{
      name: 'tooltip',
      start: '<',
      tokenize(src, pos, h) {
        TAG.lastIndex = pos;
        const m = TAG.exec(src);
        if (!m) return null;
        const a = h.parseAttrs(m[1]);
        const tip = [a.tip, a.text, a.title].find((v) => typeof v === 'string' && v.trim());
        const term = m[2].trim();
        if (!tip || !term) return null;
        const id = `tip-${++counter}`;
        return {
          html: `<span class="tooltip" tabindex="0" aria-describedby="${id}">${h.renderInline(term)}` +
            `<span class="tooltip-text" id="${id}" role="tooltip">${h.renderInline(tip)}</span></span>`,
          end: TAG.lastIndex,
        };
      },
    }, {
      // <kbd>, <sub>, <sup>, <mark>, <ins>, <del>, <s>, <u>, <small>, <abbr title>: on one line
      name: 'inline-html',
      start: '<',
      tokenize(src, pos, h) {
        SIMPLE.lastIndex = pos;
        const m = SIMPLE.exec(src);
        if (!m) return null;
        const tag = m[1].toLowerCase();
        const title = tag === 'abbr' && m[2] ? h.parseAttrs(m[2]).title : null;
        const attr = typeof title === 'string' ? ` title="${h.escapeHtml(title)}"` : '';
        return { html: `<${tag}${attr}>${h.renderInline(m[3])}</${tag}>`, end: SIMPLE.lastIndex };
      },
    }],
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('tooltip.css', document.currentScript.src);

  // ------------------------------------------------------------------ the bubble

  let bubble = null;
  let owner = null;          // the element the bubble belongs to
  let hideTimer = 0;

  function ensureBubble() {
    if (bubble) return bubble;
    bubble = document.createElement('div');
    bubble.className = 'tooltip-bubble';
    bubble.setAttribute('aria-hidden', 'true');   // the text is already the owner's description
    bubble.addEventListener('pointerenter', () => clearTimeout(hideTimer));
    bubble.addEventListener('pointerleave', () => hideSoon());
    document.body.append(bubble);
    return bubble;
  }

  function place(el) {
    const b = bubble;
    const r = el.getBoundingClientRect();
    const gap = 8, edge = 8;
    b.style.left = '0px';
    b.style.top = '0px';
    const bw = b.offsetWidth, bh = b.offsetHeight;
    const vw = document.documentElement.clientWidth;
    let left = r.left + r.width / 2 - bw / 2;
    left = Math.max(edge, Math.min(left, vw - bw - edge));
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 56;
    let top = r.top - bh - gap;
    let below = false;
    if (top < header + edge) { top = r.bottom + gap; below = true; }
    b.classList.toggle('is-below', below);
    // the arrow points at the middle of the element, wherever the bubble was pushed to
    b.style.setProperty('--tip-arrow-x', `${Math.max(12, Math.min(bw - 12, r.left + r.width / 2 - left))}px`);
    b.style.left = `${Math.round(left + window.scrollX)}px`;
    b.style.top = `${Math.round(top + window.scrollY)}px`;
  }

  function show(el, html) {
    clearTimeout(hideTimer);
    const b = ensureBubble();
    if (html == null) {
      const inner = el.querySelector(':scope > .tooltip-text');
      html = inner ? inner.innerHTML : null;
    }
    if (html == null) {
      const text = el.getAttribute('data-tip') || '';
      b.textContent = text;
    } else {
      b.innerHTML = html;
    }
    owner = el;
    el.classList.add('is-tipped');
    b.classList.add('is-open');
    place(el);
  }

  function hide() {
    clearTimeout(hideTimer);
    if (owner) owner.classList.remove('is-tipped');
    owner = null;
    if (bubble) bubble.classList.remove('is-open');
  }
  function hideSoon() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 140);
  }

  const target = (node) => node && node.closest && node.closest('.tooltip, [data-tip]');

  document.addEventListener('pointerover', (e) => {
    const el = target(e.target);
    if (el && el !== owner) show(el);
    else if (el) clearTimeout(hideTimer);
  });
  document.addEventListener('pointerout', (e) => {
    const el = target(e.target);
    if (el && el === owner && !(e.relatedTarget && (el.contains(e.relatedTarget) || (bubble && bubble.contains(e.relatedTarget))))) hideSoon();
  });
  document.addEventListener('focusin', (e) => { const el = target(e.target); if (el) show(el); });
  document.addEventListener('focusout', (e) => { if (target(e.target) === owner) hideSoon(); });
  // a tap elsewhere (touch screens have no pointer leaving), Escape, scrolling
  document.addEventListener('pointerdown', (e) => {
    if (owner && !target(e.target) && !(bubble && bubble.contains(e.target))) hide();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && owner) hide(); });
  window.addEventListener('scroll', () => { if (owner) place(owner); }, { passive: true });
  window.addEventListener('resize', () => { if (owner) hide(); });
  document.addEventListener('mdview:documentchange', hide);

  MDView.tooltip = { show, hide };
})(typeof window !== 'undefined' ? window : globalThis);
