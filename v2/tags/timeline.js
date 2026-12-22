/*
 * tags/timeline.js: the <timeline> tag, dated events along a line: a project's history,
 * a roadmap, release notes.
 *
 *   <timeline>
 *   <event date="Jan 2026" title="Kick-off" status="done">
 *   Scope agreed with **three teams**.
 *   </event>
 *   <event date="Mar 2026" title="Beta" status="current" />
 *   <event date="Jun 2026" title="Launch" status="planned" icon="rocket" />
 *   </timeline>
 *
 * <timeline> attributes
 *   layout   vertical (default), alternate (events on both sides of the line; one side
 *            on narrow screens) or horizontal (a row that scrolls sideways)
 *   compact  tighter spacing
 *   cards    each event in a box (also: style="cards")
 *
 * <event> attributes (also <milestone>)
 *   date     when (any text: "Q3", "2026-04-01", "Week 12"); also: when, time
 *   title    what happened; the body (Markdown) says more
 *   status   done, current (also: active, now, in progress), planned (also: next, todo,
 *            upcoming), blocked (also: late, missed), or none
 *   icon     a Lucide icon name (https://lucide.dev/icons) for the marker
 *   color    the marker's colour: accent (default), green, red, orange, blue, purple, teal
 *
 * A done event's marker has a tick, the current one pulses, planned ones are hollow,
 * and the line is drawn solid up to the last event that is done or current. Renders
 * ol.timeline > li.tl-event.tl-<status> (.tl-marker, .tl-content: .tl-date, .tl-title,
 * .tl-body), styled by tags/timeline.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const str = (...v) => v.find((x) => typeof x === 'string' && x.trim() !== '');
  const STATUS = {
    done: 'done', complete: 'done', completed: 'done', shipped: 'done', finished: 'done', past: 'done',
    current: 'current', active: 'current', now: 'current', 'in progress': 'current', 'in-progress': 'current', ongoing: 'current',
    planned: 'planned', next: 'planned', todo: 'planned', upcoming: 'planned', future: 'planned', later: 'planned',
    blocked: 'blocked', late: 'blocked', missed: 'blocked', delayed: 'blocked', cancelled: 'blocked', canceled: 'blocked',
  };
  const COLORS = ['accent', 'green', 'red', 'orange', 'blue', 'purple', 'teal', 'yellow', 'pink', 'grey'];
  const TICK = '<svg class="tl-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.4l2.6 2.6L12 5.4"/></svg>';
  const CROSS = '<svg class="tl-tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 5l6 6M11 5l-6 6"/></svg>';
  const LABEL = { done: 'Done', current: 'In progress', planned: 'Planned', blocked: 'Blocked' };

  function eventHtml(token, h, reached) {
    const a = token.attrs;
    const statusWord = String(a.status || a.state || '').trim().toLowerCase();
    const status = STATUS[statusWord] || (statusWord ? 'none' : 'none');
    const date = str(a.date, a.when, a.time, a.year);
    const title = str(a.title, a.name, a.label);
    const icon = str(a.icon);
    const color = String(a.color || a.colour || '').toLowerCase();
    const body = token.children && token.children.length ? h.renderBlocks(token.children) : '';
    const mark = icon ? `<span class="tl-icon" data-icon="${esc(icon)}"></span>`
      : status === 'done' ? TICK : status === 'blocked' ? CROSS : '';
    const classes = `tl-event tl-${status}${COLORS.includes(color) ? ` tl-color-${color}` : ''}${reached ? ' tl-reached' : ''}${icon ? ' tl-has-icon' : ''}`;
    return `<li class="${classes}">` +
      `<div class="tl-marker" aria-hidden="true"><span class="tl-dot">${mark}</span></div>` +
      '<div class="tl-content">' +
      (date ? `<time class="tl-date">${h.renderInline(date)}</time>` : '') +
      (title ? `<div class="tl-title">${h.renderInline(title)}${LABEL[status] ? `<span class="tl-status">${LABEL[status]}</span>` : ''}</div>` : (LABEL[status] ? `<span class="tl-status">${LABEL[status]}</span>` : '')) +
      (body ? `<div class="tl-body">${body}</div>` : '') +
      '</div></li>';
  }

  // <event> and <milestone> outside a timeline: a one-event timeline
  const single = (token, h) => `<ol class="timeline tl-vertical">${eventHtml(token, h, false)}</ol>`;
  MDView.markdown.blockTag({ name: 'event', render: single });
  MDView.markdown.blockTag({ name: 'milestone', render: single });

  MDView.markdown.blockTag({
    name: 'timeline',
    render(token, h) {
      const a = token.attrs;
      const events = token.children.filter((t) => t.type === 'event' || t.type === 'milestone');
      // the line is solid up to the last event that is done or under way
      const statusOf = (t) => STATUS[String(t.attrs.status || t.attrs.state || '').trim().toLowerCase()];
      let last = -1;
      events.forEach((t, i) => { const s = statusOf(t); if (s === 'done' || s === 'current') last = i; });
      const layout = String(a.layout || a.direction || 'vertical').toLowerCase();
      const kind = /^(horizontal|row|across)$/.test(layout) ? 'horizontal' : /^(alternate|alternating|both|zigzag|centre|center)$/.test(layout) ? 'alternate' : 'vertical';
      const compact = a.compact === true || /^(true|yes|1)$/i.test(String(a.compact || '')) ? ' tl-compact' : '';
      const items = events.map((t, i) => eventHtml(t, h, i < last));
      const cards = a.cards === true || /^(true|yes|1)$/i.test(String(a.cards || '')) || /^cards?$/i.test(String(a.style || '')) ? ' tl-cards' : '';
      const html = `<ol class="timeline tl-${kind}${compact}${cards}">${items.join('')}</ol>`;
      return kind === 'horizontal' ? `<div class="tl-scroll" tabindex="0" role="region" aria-label="Timeline">${html}</div>` : html;
    },
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('timeline.css', document.currentScript.src);

  // icons on markers
  document.addEventListener('mdview:documentchange', () => {
    const icons = MDView.icons;
    if (!icons) return;
    for (const el of document.querySelectorAll('.tl-icon[data-icon]')) {
      const name = icons.normalize(el.dataset.icon);
      if (!name) { el.closest('.tl-event').classList.remove('tl-has-icon'); el.remove(); continue; }
      icons.load(name).then((ok) => {
        if (ok) { el.style.setProperty('--tl-icon', `url("${icons.url(name)}")`); el.classList.add('is-loaded'); }
        else { el.closest('.tl-event')?.classList.remove('tl-has-icon'); el.remove(); }
      });
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
