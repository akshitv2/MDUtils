/*
 * tags/jira.js: the <jira> tag, a small card for a Jira ticket: its type icon, key,
 * status, title and (optionally) description, priority, assignee and story points.
 * The card carries Jira's blue bar on its left edge (themes where it would clash leave
 * it out).
 *
 *   <jira key="WEB-142" type="story" status="In progress" title="Add a dark mode" />
 *
 *   <jira key="WEB-97" type="bug" status="blocked" priority="high" assignee="Sam Lee" title="Menu closes on scroll">
 *   On iOS the theme menu **closes** as soon as the page moves.
 *   </jira>
 *
 * The opening tag stays on one line.
 *
 * Attributes
 *   key       the ticket number, e.g. WEB-142 (also: id, ticket)
 *   title     the summary (also: summary)
 *   type      story (default), bug, task, epic, subtask, improvement, feature, spike
 *             (also: user story, sub-task, new feature, defect, research)
 *   status    any text, shown as a lozenge. Its colour follows the words: to do / open /
 *             backlog grey; in progress / review / testing blue; done / closed / resolved
 *             green; blocked / rejected red; on hold / waiting yellow. `status-color`
 *             (grey, blue, green, red, yellow, purple) sets it.
 *   priority  highest, high, medium, low, lowest (also: blocker, critical, major, minor,
 *             trivial)
 *   assignee  a name, shown with its initials
 *   points    story points
 *   url       makes the key a link (also: href, link)
 *
 * The body, if any, is the description: any Markdown. Styled by tags/jira.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);
  const pick = (a, ...names) => names.map((n) => str(a[n])).find(Boolean) || null;

  const TYPES = {
    story: ['Story', '<path d="M5 3.5h6v9l-3-2.2-3 2.2z" fill="#fff"/>'],
    bug: ['Bug', '<circle cx="8" cy="8" r="3.2" fill="#fff"/>'],
    task: ['Task', '<path d="M4.5 8.2l2.3 2.3 4.7-4.8" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'],
    epic: ['Epic', '<path d="M9.3 2.6 4.6 9h3.1l-1 4.4L11.4 7H8.3z" fill="#fff"/>'],
    subtask: ['Sub-task', '<rect x="3.6" y="3.6" width="5" height="5" rx=".6" fill="none" stroke="#fff" stroke-width="1.4"/><rect x="7.4" y="7.4" width="5" height="5" rx=".6" fill="#fff"/>'],
    improvement: ['Improvement', '<path d="M8 3.4 12.4 8H9.6v4.6H6.4V8H3.6z" fill="#fff"/>'],
    feature: ['New feature', '<path d="M6.9 3.8h2.2v3.1h3.1v2.2H9.1v3.1H6.9V9.1H3.8V6.9h3.1z" fill="#fff"/>'],
    spike: ['Spike', '<circle cx="7.2" cy="7.2" r="2.9" fill="none" stroke="#fff" stroke-width="1.7"/><path d="m9.3 9.3 2.9 2.9" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>'],
  };
  const TYPE_ALIASES = {
    'user story': 'story', userstory: 'story', 'sub-task': 'subtask', 'sub task': 'subtask',
    'new feature': 'feature', newfeature: 'feature', defect: 'bug', research: 'spike', chore: 'task',
  };

  const PRIORITIES = {
    highest: ['Highest', '<path d="M3.5 8.5 8 4l4.5 4.5M3.5 12.5 8 8l4.5 4.5"/>'],
    high: ['High', '<path d="M3.5 10.5 8 6l4.5 4.5"/>'],
    medium: ['Medium', '<path d="M3.5 6.2h9M3.5 9.8h9"/>'],
    low: ['Low', '<path d="M3.5 5.5 8 10l4.5-4.5"/>'],
    lowest: ['Lowest', '<path d="M3.5 3.5 8 8l4.5-4.5M3.5 7.5 8 12l4.5-4.5"/>'],
  };
  const PRIORITY_ALIASES = { blocker: 'highest', critical: 'highest', major: 'high', normal: 'medium', minor: 'low', trivial: 'lowest' };

  const STATUS_COLORS = ['grey', 'blue', 'green', 'red', 'yellow', 'purple'];
  function statusColor(status, asked) {
    const c = str(asked) && asked.trim().toLowerCase().replace('gray', 'grey');
    if (c && STATUS_COLORS.includes(c)) return c;
    const s = (status || '').toLowerCase();
    if (/block|reject|fail|cancel|won.?t/.test(s)) return 'red';
    if (/hold|wait|paused|pending/.test(s)) return 'yellow';
    if (/done|closed|resolved|complete|released|shipped|merged|fixed/.test(s)) return 'green';
    if (/progress|review|test|qa|doing|develop|active|started|deploy/.test(s)) return 'blue';
    return 'grey';
  }

  const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  // a stable colour for a person: one of eight, from their name
  const hue = (name) => [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 8;

  MDView.markdown.blockTag({
    name: 'jira',
    render(token, h) {
      const a = token.attrs;
      const e = h.escapeHtml;
      const key = pick(a, 'key', 'id', 'ticket', 'issue');
      const title = pick(a, 'title', 'summary');
      const typeName = (pick(a, 'type', 'issuetype', 'kind') || 'story').toLowerCase();
      const type = TYPES[typeName] ? typeName : TYPE_ALIASES[typeName] || 'story';
      if (!TYPES[typeName] && !TYPE_ALIASES[typeName]) console.warn(`[mdview] <jira>: unknown type "${typeName}"; showing a story.`);
      const status = pick(a, 'status', 'state');
      const prioName = (pick(a, 'priority') || '').toLowerCase();
      const priority = PRIORITIES[prioName] ? prioName : PRIORITY_ALIASES[prioName] || null;
      const assignee = pick(a, 'assignee', 'owner');
      const points = pick(a, 'points', 'estimate', 'sp');
      const url = pick(a, 'url', 'href', 'link');
      const body = h.renderBlocks(token.children);

      const [typeLabel, glyph] = TYPES[type];
      const icon = `<svg class="jira-type" viewBox="0 0 16 16" role="img" aria-label="${typeLabel}"><title>${typeLabel}</title><rect width="16" height="16" rx="3"/>${glyph}</svg>`;
      const keyHtml = key
        ? (url ? `<a class="jira-key" href="${e(h.resolveUrl(url))}">${e(key)}</a>` : `<span class="jira-key">${e(key)}</span>`)
        : '';
      const statusHtml = status
        ? `<span class="jira-status jira-status-${statusColor(status, a['status-color'] || a.statuscolor)}">${e(status)}</span>`
        : '';

      const foot = [];
      if (priority) {
        const [label, path] = PRIORITIES[priority];
        foot.push(`<span class="jira-priority jira-priority-${priority}" title="Priority: ${label}"><svg viewBox="0 0 16 16" aria-hidden="true">${path}</svg>${label}</span>`);
      }
      if (points) foot.push(`<span class="jira-points" title="Story points">${e(points)}</span>`);
      if (assignee) foot.push(`<span class="jira-assignee" title="Assignee: ${e(assignee)}"><span class="jira-avatar jira-avatar-${hue(assignee)}" aria-hidden="true">${e(initials(assignee))}</span>${e(assignee)}</span>`);

      return `<article class="jira jira-${type}">` +
        `<div class="jira-head">${icon}${keyHtml}${statusHtml}</div>` +
        (title ? `<div class="jira-title">${h.renderInline(title)}</div>` : '') +
        (body.trim() ? `<div class="jira-desc">\n${body}\n</div>` : '') +
        (foot.length ? `<div class="jira-foot">${foot.join('')}</div>` : '') +
        '</article>';
    },
  });

  if (MDView.addStylesheet && typeof document !== 'undefined' && document.currentScript) {
    MDView.addStylesheet('jira.css', document.currentScript.src);
  }
})(typeof window !== 'undefined' ? window : globalThis);
