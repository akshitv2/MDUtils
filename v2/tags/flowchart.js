/*
 * tags/flowchart.js: the <flowchart> tag, card-like nodes joined by arrows.
 *
 *   <flowchart direction="vertical">
 *   <node-1 title="Scope Definition" icon="target" color="blue">
 *   <pill blue>Phase 1</pill>
 *
 *   Establish project boundaries and align stakeholders on goals.
 *
 *   - Stakeholder interviews
 *   - Business requirements
 *
 *   ---
 *
 *   Duration: 1-2 weeks
 *   </node-1>
 *   <node-2 title="User Research" icon="users" color="purple">...</node-2>
 *   <node-3 title="Documentation" icon="book" color="teal" outline>...</node-3>
 *
 *   <arrows>
 *   1 -> 2
 *   2 ..> 3 : review
 *   </arrows>
 *   </flowchart>
 *
 * <flowchart> attributes
 *   direction   vertical (default: the flow runs down) or horizontal (left to right)
 *   arrows      square (default: right-angle bends) or curved (S-bends, wide corners)
 *   spacing     default or compact (smaller nodes, closer together)
 *   title       a name for the chart, read out by screen readers
 *
 * Every chart has a full-screen button at its bottom right; full screen is a pan-and-zoom
 * view with no edges: drag to move, scroll (or pinch) to zoom. See "full screen" below.
 *
 * Nodes: <node-ID> ... </node-ID>, where ID is a number or a name (node-1, node-start).
 * A node holds any Markdown, other tags included, and has:
 *   title       its title (`label` works too); Markdown inline syntax allowed
 *   icon        a Lucide icon name (https://lucide.dev/icons), shown in a coloured square
 *   color       grey (default), red, orange, yellow, lime, green, teal, blue, indigo,
 *               purple, pink, brown; a bare colour name works too: <node-1 blue>
 *   outline     a white node with a coloured border, instead of a tinted one
 *   badge       a small round badge (a count, a score) in the footer or header
 *   footer      footer text; or end the node with a line `---` (after a blank line)
 *               and put the footer below it
 *   level/lane  place the node by hand: level is its step along the flow (1 = first),
 *               lane its position across it (1 = first). Both are optional.
 * Pills at the very start of a node sit above its title.
 *
 * Arrows: an <arrows> block inside the flowchart, one or more per line:
 *   1 -> 2            solid arrow from node 1 to node 2 (--> works too)
 *   1 ..> 2           dashed arrow (-.-> works too)
 *   1 -> 2 -> 3       a chain
 *   1 -> 2, 3         to several nodes (or from several: 2, 3 -> 4)
 *   1 -> 2 : yes      a label on the arrow (on the last arrow of a chain)
 *   # comment         lines starting with # or // are ignored
 * A node may have no arrows, only incoming ones or only outgoing ones.
 *
 * Layout: nodes are placed automatically. Each node's level along the flow follows its
 * arrows (cycles are allowed); nodes without arrows come last. Within a level, nodes are
 * ordered to keep arrows short and centred under the nodes they come from. Arrows are
 * drawn by the page after layout, with right-angle bends that keep to the gaps between
 * nodes, in the colour of the node they leave; an arrow between nodes that line up is
 * straight, and an arrow back up the flow leaves by the node's side and loops round
 * through a clear gap, avoiding the other arrows where it can. Labels go where they
 * cover no node. Arrows redraw when a node changes size.
 * A chart wider than the page scrolls sideways.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;
  const md = MDView.markdown;

  const COLORS = ['grey', 'red', 'orange', 'yellow', 'lime', 'green', 'teal', 'blue', 'indigo', 'purple', 'pink', 'brown'];
  const ALIASES = {
    gray: 'grey', neutral: 'grey', default: 'grey', slate: 'grey',
    success: 'green', info: 'blue', warning: 'yellow', danger: 'red', error: 'red',
    amber: 'yellow', emerald: 'green', cyan: 'teal', sky: 'blue', violet: 'purple', rose: 'pink',
  };
  const colorName = (v) => {
    const s = typeof v === 'string' ? v.trim().toLowerCase() : '';
    return COLORS.includes(s) ? s : ALIASES[s] || null;
  };

  const warn = (msg) => { if (typeof console !== 'undefined') console.warn(`[mdview] flowchart: ${msg}`); };
  const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);

  // ================================================================== parsing

  const NODE_START = /^ {0,3}<node-([A-Za-z0-9_]+)(?=[\s>/])/i;
  const ARROWS_START = /^ {0,3}<arrows(?=[\s>/])/i;

  md.use({
    block: [
      {
        name: 'fc-node',
        interrupts: (line) => NODE_START.test(line),
        tokenize(lines, i, h) {
          const m = NODE_START.exec(lines[i]);
          if (!m) return null;
          const tag = h.readBlockTag(lines, i, `node-${m[1]}`);
          if (!tag) return null;
          return { token: { type: 'fc-node', id: m[1].toLowerCase(), attrs: tag.attrs, children: h.parseBlocks(tag.body) }, end: tag.end };
        },
        // A node outside a flowchart shows as a single node.
        render: (t, h) => `<div class="fc-alone">${renderNode(t, h, '')}</div>`,
      },
      {
        name: 'fc-arrows',
        interrupts: (line) => ARROWS_START.test(line),
        tokenize(lines, i, h) {
          if (!ARROWS_START.test(lines[i])) return null;
          const tag = h.readBlockTag(lines, i, 'arrows');
          if (!tag) return null;
          return { token: { type: 'fc-arrows', lines: tag.body }, end: tag.end };
        },
        // Arrows outside a flowchart have nothing to join: show them as written.
        render: (t, h) => `<pre><code>${h.escapeHtml(t.lines.join('\n'))}</code></pre>`,
      },
    ],
  });

  /** Arrow lines -> [{ from, to, dashed, label }] with node indexes; bad lines warn. */
  function parseArrows(lines, index) {
    const edges = [];
    const seen = new Set();
    const ids = (s) => s.split(',').map((x) => x.trim().toLowerCase().replace(/^node-/, '')).filter(Boolean);
    for (const raw of lines) {
      let line = raw.trim();
      if (!line || line.startsWith('#') || line.startsWith('//')) continue;
      let label = '';
      const colon = line.indexOf(':');
      if (colon >= 0) { label = line.slice(colon + 1).trim(); line = line.slice(0, colon).trim(); }
      const parts = line.split(/\s*(-\.->|\.\.>|-->|->)\s*/);
      if (parts.length < 3 || parts.length % 2 === 0) { warn(`"${raw.trim()}" is not an arrow (write 1 -> 2)`); continue; }
      for (let k = 0; k + 2 < parts.length; k += 2) {
        const dashed = parts[k + 1] === '..>' || parts[k + 1] === '-.->';
        const last = k + 2 === parts.length - 1;
        for (const a of ids(parts[k])) {
          for (const b of ids(parts[k + 2])) {
            const from = index.get(a);
            const to = index.get(b);
            if (from === undefined || to === undefined) { warn(`"${raw.trim()}": there is no node-${from === undefined ? a : b}`); continue; }
            if (from === to) { warn(`"${raw.trim()}": a node cannot point to itself`); continue; }
            const key = `${from}>${to}`;
            if (seen.has(key)) continue;
            seen.add(key);
            edges.push({ from, to, dashed, label: last ? label : '' });
          }
        }
      }
    }
    return edges;
  }

  // ================================================================== layout

  /**
   * Place the nodes: rank = step along the flow, pos = position across it, in half
   * slots (a node is two slots wide, so it can sit centred between two others).
   * Returns { rank[], pos[], ranks, lanes } (lanes: the number of half slots).
   */
  function layout(nodes, edges) {
    const N = nodes.length;
    const out = nodes.map(() => []);
    const inc = nodes.map(() => []);
    for (const e of edges) { out[e.from].push(e.to); inc[e.to].push(e.from); }

    // Cycles: a depth-first walk in document order finds the arrows that point back;
    // they are turned around for ranking only.
    const state = new Uint8Array(N);
    const back = new Set();
    for (let s = 0; s < N; s++) {
      if (state[s]) continue;
      state[s] = 1;
      const stack = [[s, 0]];
      while (stack.length) {
        const top = stack[stack.length - 1];
        const v = top[0];
        if (top[1] < out[v].length) {
          const w = out[v][top[1]++];
          if (state[w] === 1) back.add(v * N + w);
          else if (!state[w]) { state[w] = 1; stack.push([w, 0]); }
        } else { state[v] = 2; stack.pop(); }
      }
    }
    const dagIn = nodes.map(() => []);
    const dagOut = nodes.map(() => []);
    for (const e of edges) {
      const [a, b] = back.has(e.from * N + e.to) ? [e.to, e.from] : [e.from, e.to];
      dagOut[a].push(b); dagIn[b].push(a);
    }

    // Rank: one more than the furthest node pointing in (longest path), unless fixed by
    // `level`. Nodes without arrows go after everything else.
    const fixed = nodes.map((n) => { const l = parseInt(n.attrs.level, 10); return l >= 1 ? l - 1 : null; });
    const linked = nodes.map((_, i) => out[i].length + inc[i].length > 0);
    const indeg = dagIn.map((a) => a.length);
    const queue = [];
    for (let v = 0; v < N; v++) if (!indeg[v]) queue.push(v);
    let rank = new Array(N).fill(0);
    for (let q = 0; q < queue.length; q++) {
      const v = queue[q];
      rank[v] = fixed[v] !== null ? fixed[v] : dagIn[v].reduce((m, u) => Math.max(m, rank[u] + 1), 0);
      for (const w of dagOut[v]) if (--indeg[w] === 0) queue.push(w);
    }
    let maxRank = -1;
    for (let v = 0; v < N; v++) if (linked[v] || fixed[v] !== null) maxRank = Math.max(maxRank, rank[v]);
    for (let v = 0; v < N; v++) if (!linked[v] && fixed[v] === null) rank[v] = maxRank + 1;
    // close any gaps left by `level`
    const used = [...new Set(rank)].sort((a, b) => a - b);
    const renumber = new Map(used.map((r, i) => [r, i]));
    rank = rank.map((r) => renumber.get(r));
    const R = used.length;

    // Positions across the flow, in half slots. A pass from the first level down centres
    // each node under the nodes it is joined to above; a pass back up centres nodes that
    // start a flow over the nodes they lead to; a last pass down settles the rest.
    const layers = Array.from({ length: R }, () => []);
    for (let v = 0; v < N; v++) layers[rank[v]].push(v);
    const lane = nodes.map((n) => { const l = parseInt(n.attrs.lane, 10); return l >= 1 ? Math.min(l, 24) : null; });
    const W = Math.max(...layers.map((l) => l.length), ...lane.map((l) => l || 1));
    const maxPos = 2 * (W - 1);
    const hint = lane.map((l) => (l ? 2 * (l - 1) : null));
    const near = nodes.map((_, i) => [...out[i], ...inc[i]]);
    const pos = new Array(N).fill(0);
    const avg = (list) => list.reduce((s, u) => s + pos[u], 0) / list.length;

    const place = (layer, desired) => {
      const order = layer.map((v, i) => ({ v, d: desired[i] })).sort((a, b) => a.d - b.d);
      const p = order.map((o) => Math.max(0, Math.min(maxPos, Math.round(o.d))));
      for (let i = 1; i < p.length; i++) p[i] = Math.max(p[i], p[i - 1] + 2);
      p[p.length - 1] = Math.min(p[p.length - 1], maxPos);
      for (let i = p.length - 2; i >= 0; i--) p[i] = Math.min(p[i], p[i + 1] - 2);
      order.forEach((o, i) => { pos[o.v] = p[i]; });
      layer.splice(0, layer.length, ...order.map((o) => o.v));
    };
    const centred = (layer, i) => W - layer.length + 2 * i;

    for (let r = 0; r < R; r++) {           // down
      const L = layers[r];
      place(L, L.map((v, i) => {
        if (hint[v] !== null) return hint[v];
        const above = near[v].filter((u) => rank[u] < r);
        return above.length ? avg(above) : centred(L, i);
      }));
    }
    for (let r = R - 2; r >= 0; r--) {      // up
      const L = layers[r];
      place(L, L.map((v) => {
        if (hint[v] !== null) return hint[v];
        const above = near[v].filter((u) => rank[u] < r);
        const below = near[v].filter((u) => rank[u] > r);
        return !above.length && below.length ? avg(below) : pos[v];
      }));
    }
    for (let r = 1; r < R; r++) {           // down again
      const L = layers[r];
      place(L, L.map((v) => {
        if (hint[v] !== null) return hint[v];
        const above = near[v].filter((u) => rank[u] < r);
        return above.length ? avg(above) : pos[v];
      }));
    }
    return { rank, pos, ranks: R, lanes: 2 * W };
  }

  // ================================================================== rendering

  const LEADING_PILLS = /^<p>((?:\s*<span class="pill [^"]*"[^>]*>[^<]*<\/span>)+)\s*<\/p>\n?/;
  const plain = (html) => html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

  function nodeColor(attrs) {
    if (attrs.color !== undefined || attrs.colour !== undefined) {
      const c = colorName(attrs.color !== undefined ? attrs.color : attrs.colour);
      if (c) return c;
      warn(`unknown colour "${attrs.color || attrs.colour}", using grey. Colours: ${COLORS.join(', ')}.`);
      return 'grey';
    }
    for (const k of Object.keys(attrs)) if (attrs[k] === true && colorName(k)) return colorName(k);
    return 'grey';
  }

  function renderNode(t, h, placement) {
    const a = t.attrs;
    const color = nodeColor(a);

    // the footer: whatever follows a --- line, or the footer attribute
    const cut = t.children.findIndex((c) => c.type === 'hr');
    const bodyTokens = cut < 0 ? t.children : t.children.slice(0, cut);
    let foot = cut < 0 ? '' : h.renderBlocks(t.children.slice(cut + 1));
    if (!foot.trim() && str(a.footer)) foot = `<p>${h.renderInline(str(a.footer))}</p>`;

    let body = h.renderBlocks(bodyTokens);
    let labels = '';
    const m = LEADING_PILLS.exec(body);
    if (m) { labels = `<div class="fc-labels">${m[1].trim()}</div>`; body = body.slice(m[0].length); }

    const titleHtml = str(a.title) || str(a.label) ? h.renderInline(str(a.title) || str(a.label)) : '';
    const icon = str(a.icon);
    const badgeText = typeof a.badge === 'string' && a.badge.trim() ? a.badge.trim() : null;
    const badge = badgeText ? `<span class="fc-badge">${h.escapeHtml(badgeText)}</span>` : '';
    const initial = (plain(titleHtml).trim()[0] || t.id[0] || '').toUpperCase();

    const head = icon || titleHtml || labels || (badge && !foot.trim())
      ? '<div class="fc-head">' +
        (icon ? `<span class="fc-icon" data-icon="${h.escapeHtml(icon)}" aria-hidden="true">${h.escapeHtml(initial)}</span>` : '') +
        `<div class="fc-heading">${labels}${titleHtml ? `<div class="fc-title">${titleHtml}</div>` : ''}</div>` +
        (badge && !foot.trim() ? badge : '') +
        '</div>'
      : '';
    return `<div class="fc-node fc-${color}${a.outline ? ' fc-outline' : ''}" data-node="${h.escapeHtml(t.id)}"${placement}>` +
      head +
      (body.trim() ? `<div class="fc-body">\n${body}\n</div>` : '') +
      (foot.trim() ? `<div class="fc-foot"><div class="fc-foot-text">\n${foot}\n</div>${badge}</div>` : '') +
      '</div>';
  }

  // arrows="square" (default: right-angle bends) or arrows="curved"
  function arrowStyle(attrs) {
    const v = String(attrs.arrows || attrs.lines || attrs.edges || '').trim().toLowerCase();
    if (['curved', 'curve', 'curvy', 'smooth', 'round', 'rounded', 'bezier'].includes(v) || attrs.curved === true) return 'curved';
    if (v && !['square', 'rectangular', 'orthogonal', 'angular', 'right-angle', 'straight', 'default'].includes(v)) {
      warn(`arrows="${v}" is not a style; use square or curved`);
    }
    return 'square';
  }

  // spacing="default" or spacing="compact"
  function spacing(attrs) {
    const v = String(attrs.spacing || attrs.density || '').trim().toLowerCase();
    if (['compact', 'dense', 'tight', 'small'].includes(v) || attrs.compact === true) return 'compact';
    if (v && !['default', 'normal', 'comfortable', 'regular'].includes(v)) {
      warn(`spacing="${v}" is not a spacing; use default or compact`);
    }
    return 'default';
  }

  // Lucide's maximize, minimize, minus and plus icons (ISC licence), drawn inline so the
  // buttons work offline.
  const SVG_OPEN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const ICON_EXPAND = `${SVG_OPEN} class="fc-icon-expand"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>`;
  const ICON_MINUS = `${SVG_OPEN}><path d="M5 12h14"/></svg>`;
  const ICON_PLUS = `${SVG_OPEN}><path d="M5 12h14"/><path d="M12 5v14"/></svg>`;
  const ICON_SHRINK =`${SVG_OPEN} class="fc-icon-shrink"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>`;

  function direction(attrs) {
    const v = String(attrs.direction || attrs.dir || attrs.orientation || '').toLowerCase();
    const horizontal = ['horizontal', 'h', 'lr', 'left-right', 'right', 'row'];
    if (horizontal.includes(v) || attrs.horizontal === true || attrs.lr === true) return 'horizontal';
    return 'vertical';
  }

  md.blockTag({
    name: 'flowchart',
    render(t, h) {
      const nodes = [];
      const index = new Map();
      const arrowLines = [];
      const other = [];
      for (const c of t.children) {
        if (c.type === 'fc-node') {
          if (index.has(c.id)) { warn(`node-${c.id} is defined twice; the second one is ignored`); continue; }
          index.set(c.id, nodes.length);
          nodes.push(c);
        } else if (c.type === 'fc-arrows') arrowLines.push(...c.lines);
        else other.push(c);
      }
      const intro = other.length ? `<div class="fc-intro">\n${h.renderBlocks(other)}\n</div>` : '';
      if (!nodes.length) return intro;

      const dir = direction(t.attrs);
      const edges = parseArrows(arrowLines, index);
      const L = layout(nodes, edges);
      const horizontal = dir === 'horizontal';

      const items = nodes.map((n, i) => {
        const along = L.rank[i] + 1;
        const across = L.pos[i] + 1;
        const style = horizontal
          ? `grid-column: ${along}; grid-row: ${across} / span 2`
          : `grid-row: ${along}; grid-column: ${across} / span 2`;
        return renderNode(n, h, ` data-rank="${L.rank[i]}" style="${style}"`);
      });

      // The arrows, for the page script that draws them, and as text for screen readers.
      const data = edges.map((e) => ({ from: nodes[e.from].id, to: nodes[e.to].id, dashed: e.dashed, label: e.label }));
      const name = (n) => plain(h.renderInline(str(n.attrs.title) || str(n.attrs.label) || `Node ${n.id}`));
      const described = edges.map((e) =>
        `<li>${h.escapeHtml(name(nodes[e.from]))} to ${h.escapeHtml(name(nodes[e.to]))}${e.label ? ` (${h.escapeHtml(e.label)})` : ''}</li>`);
      const title = str(t.attrs.title);
      const classes = ['flowchart', `fc-${dir}`];
      if (arrowStyle(t.attrs) === 'curved') classes.push('fc-curved');
      if (spacing(t.attrs) === 'compact') classes.push('fc-compact');

      return `<div class="${classes.join(' ')}" data-toc-skip role="group" aria-label="${h.escapeHtml(title || 'Flowchart')}">` +
        intro +
        '<div class="fc-frame">' +
        '<div class="fc-scroll">' +
        `<div class="fc-canvas" style="--fc-ranks: ${L.ranks}; --fc-lanes: ${L.lanes}" data-edges="${h.escapeHtml(JSON.stringify(data))}">` +
        '<svg class="fc-edges" aria-hidden="true"></svg>\n' +
        items.join('\n') +
        '\n</div></div>' +
        '<span class="fc-full-hint" aria-hidden="true">Drag to move · Scroll to zoom · Esc to close</span>' +
        '<div class="fc-zoom" role="group" aria-label="Zoom">' +
        `<button type="button" class="fc-zoom-out" aria-label="Zoom out" title="Zoom out (−)">${ICON_MINUS}</button>` +
        '<button type="button" class="fc-zoom-level" aria-label="Zoom to 100%" title="Actual size">100%</button>' +
        `<button type="button" class="fc-zoom-in" aria-label="Zoom in" title="Zoom in (+)">${ICON_PLUS}</button>` +
        '<button type="button" class="fc-zoom-fit" aria-label="Fit to screen" title="Fit to screen (0)">Fit</button>' +
        '</div>' +
        `<button type="button" class="fc-full-toggle" aria-label="Show the flowchart full screen" title="Full screen">${ICON_EXPAND}${ICON_SHRINK}</button>` +
        '</div>' +
        (described.length ? `<ul class="fc-sr">${described.join('')}</ul>` : '') +
        '</div>';
    },
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = { layout, parseArrows, COLORS };
  if (typeof document === 'undefined') return;

  if (MDView.addStylesheet && document.currentScript) {
    MDView.addStylesheet('flowchart.css', document.currentScript.src);
  }

  // ================================================================== drawing (page)

  /*
   * Routing works in "flow space": the flow runs down, ranks are rows. A horizontal
   * chart is drawn by swapping x and y on the way in and out.
   */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const RADIUS = 8;       // rounded corners
  const CURVE_RADIUS = 26; // rounded corners of curved arrows
  const HEAD = 8;         // arrowhead length
  const LANE = 7;         // spacing between arrows sharing a gap
  const PORT_INSET = 18;  // arrows meet a node at least this far from its corners
  const PORT_GAP = 16;    // and at least this far from each other

  function rowBands(nodes) {
    const rows = new Map();
    for (const n of nodes) {
      const r = rows.get(n.rank) || { t: Infinity, b: -Infinity };
      r.t = Math.min(r.t, n.t); r.b = Math.max(r.b, n.b);
      rows.set(n.rank, r);
    }
    return { rows, order: [...rows.keys()].sort((a, b) => a - b) };
  }

  function route(edges, byId, size, gap) {
    const nodes = [...byId.values()];
    const { rows, order } = rowBands(nodes);
    const below = (rank) => {
      const r = rows.get(rank);
      const next = rows.get(order[order.indexOf(rank) + 1]);
      return next ? (r.b + next.t) / 2 : r.b + Math.max(12, (size.h - r.b) / 2);
    };
    const above = (rank) => {
      const r = rows.get(rank);
      const prev = rows.get(order[order.indexOf(rank) - 1]);
      return prev ? (prev.b + r.t) / 2 : r.t - Math.max(12, r.t / 2);
    };
    const minL = Math.min(...nodes.map((n) => n.l));
    const maxR = Math.max(...nodes.map((n) => n.r));
    const channels = [minL / 2, (maxR + size.w) / 2];
    for (const n of nodes) channels.push(n.l - gap.cross / 2, n.r + gap.cross / 2);

    // is the vertical line x clear of nodes between y1 and y2?
    const clearV = (x, y1, y2, skip) => {
      const lo = Math.min(y1, y2), hi = Math.max(y1, y2);
      return !nodes.some((n) => !skip.includes(n) && x > n.l - 4 && x < n.r + 4 && n.t < hi && n.b > lo);
    };
    // is the horizontal line y clear of nodes between x1 and x2?
    const clearH = (y, x1, x2) => {
      const lo = Math.min(x1, x2), hi = Math.max(x1, x2);
      return !nodes.some((n) => y > n.t - 4 && y < n.b + 4 && n.l < hi - 1 && n.r > lo + 1);
    };
    // An arrow back up the flow leaves its node by the side (across the flow), runs up a
    // clear gap and comes into the other node's side, as a loop beside the chart.
    // Returns the gap and the sides, or null when no gap is clear all the way.
    // Forward arrows, roughly: the steps they span and how far across they reach. A loop
    // whose gap lies inside one of these would cross it, so such gaps cost more.
    const forward = [];
    for (const e of edges) {
      const S = byId.get(e.from), T = byId.get(e.to);
      if (!S || !T || T.rank <= S.rank) continue;
      const a = (S.l + S.r) / 2, b = (T.l + T.r) / 2;
      forward.push({ r0: S.rank, r1: T.rank, lo: Math.min(a, b) - 1, hi: Math.max(a, b) + 1 });
    }
    const crossings = (x, S, T) => forward.filter((f) => f.r0 < S.rank && f.r1 > T.rank && x > f.lo && x < f.hi).length;

    const backRoute = (S, T) => {
      const ys = (S.t + S.b) / 2, yt = (T.t + T.b) / 2;
      let best = null;
      for (const x of channels) {
        if (x < 0 || x > size.w) continue;
        const sSide = x < S.l ? 'l' : x > S.r ? 'r' : null;
        const tSide = x < T.l ? 'l' : x > T.r ? 'r' : null;
        if (!sSide || !tSide) continue;
        const sx = sSide === 'l' ? S.l : S.r, tx = tSide === 'l' ? T.l : T.r;
        if (!clearH(ys, sx, x) || !clearV(x, ys, yt, []) || !clearH(yt, x, tx)) continue;
        const cost = Math.abs(x - sx) + Math.abs(x - tx) + 400 * crossings(x, S, T);
        if (!best || cost < best.cost) best = { xc: x, exit: sSide, entry: tSide, cost };
      }
      return best;
    };
    // nothing else in the row between two nodes of the same rank?
    const sameRowClear = (S, T) => {
      const [A, B] = S.l < T.l ? [S, T] : [T, S];
      return !nodes.some((n) => n !== A && n !== B && n.rank === S.rank && n.l < B.l && n.r > A.r);
    };

    // 1. what kind of path each arrow takes, and which sides it leaves and enters by
    const plans = [];
    for (const e of edges) {
      const S = byId.get(e.from), T = byId.get(e.to);
      if (!S || !T) continue;
      let kind;
      if (T.rank > S.rank) kind = 'down';
      else if (T.rank < S.rank) kind = 'up';
      else {
        const overlap = Math.min(S.b, T.b) - Math.max(S.t, T.t);
        kind = overlap > 16 && sameRowClear(S, T) ? 'side' : 'around';
      }
      if (kind === 'up') {
        const b = backRoute(S, T);
        if (b) { plans.push({ e, S, T, kind: 'back', exit: b.exit, entry: b.entry, xc: b.xc }); continue; }
      }
      const exit = kind === 'up' ? 't' : 'b';
      const entry = kind === 'down' ? 't' : 'b';
      plans.push({ e, S, T, kind, exit, entry });
    }

    // 2. where each arrow meets its nodes. An end aims at the node at the other end: the
    //    middle of the part the two nodes share across the flow, so an arrow between
    //    nodes that line up is straight; else as near the other node as the side allows.
    //    Ends sharing a side are then kept apart, in the same order.
    const sides = new Map();
    const use = (node, side, plan, end) => {
      if (!sides.has(node)) sides.set(node, { t: [], b: [], l: [], r: [] });
      sides.get(node)[side].push({ plan, end });
    };
    for (const p of plans) {
      if (p.kind === 'side') continue;
      use(p.S, p.exit, p, 'start');
      use(p.T, p.entry, p, 'end');
    }
    for (const [node, s] of sides) {
      for (const side of ['t', 'b']) {
        const list = s[side];
        if (!list.length) continue;
        const inset = Math.min(PORT_INSET, (node.r - node.l) / 2);
        const lo = node.l + inset, hi = node.r - inset;
        for (const u of list) {
          const o = u.end === 'start' ? u.plan.T : u.plan.S;
          const shareL = Math.max(node.l, o.l) + inset, shareR = Math.min(node.r, o.r) - inset;
          u.want = shareL <= shareR ? (shareL + shareR) / 2 : Math.max(lo, Math.min(hi, (o.l + o.r) / 2));
        }
        list.sort((a, b) => a.want - b.want);
        const step = list.length > 1 ? Math.min(PORT_GAP, (hi - lo) / (list.length - 1)) : 0;
        const xs = list.map((u) => u.want);
        for (let i = 1; i < xs.length; i++) xs[i] = Math.max(xs[i], xs[i - 1] + step);
        if (xs[xs.length - 1] > hi) {
          xs[xs.length - 1] = hi;
          for (let i = xs.length - 2; i >= 0; i--) xs[i] = Math.min(xs[i], xs[i + 1] - step);
        }
        list.forEach((u, i) => { u.plan[u.end === 'start' ? 'sx' : 'tx'] = Math.max(lo, xs[i]); });
      }
      // the sides across the flow (loops back): around the middle, in the order of the
      // other ends along the flow
      for (const side of ['l', 'r']) {
        const list = s[side];
        if (!list.length) continue;
        const other = (u) => (u.end === 'start' ? u.plan.T : u.plan.S);
        list.sort((a, b) => (other(a).t + other(a).b) - (other(b).t + other(b).b));
        const step = Math.min(PORT_GAP, (node.b - node.t - 2 * PORT_INSET) / Math.max(1, list.length - 1));
        const mid = (node.t + node.b) / 2;
        list.forEach((u, i) => { u.plan[u.end === 'start' ? 'sy' : 'ty'] = mid + (i - (list.length - 1) / 2) * step; });
      }
    }

    // 3. the paths
    for (const p of plans) {
      const { S, T } = p;
      if (p.kind === 'side') {
        const y = (Math.max(S.t, T.t) + Math.min(S.b, T.b)) / 2;
        const right = S.l < T.l;
        p.points = [{ x: right ? S.r : S.l, y }, { x: right ? T.l : T.r, y }];
        p.channels = [];
        continue;
      }
      if (p.kind === 'back') {
        const sx = p.exit === 'l' ? S.l : S.r, tx = p.entry === 'l' ? T.l : T.r;
        p.points = [{ x: sx, y: p.sy }, { x: p.xc, y: p.sy }, { x: p.xc, y: p.ty }, { x: tx, y: p.ty }];
        p.channels = [{ i: 1, axis: 'v' }];
        continue;
      }
      const y0 = p.exit === 'b' ? S.b : S.t;
      const yEnd = p.entry === 't' ? T.t : T.b;
      const y1 = p.exit === 'b' ? below(S.rank) : above(S.rank);
      const y2 = p.entry === 't' ? above(T.rank) : below(T.rank);
      const { sx, tx } = p;
      if (Math.abs(y1 - y2) < 0.5) {
        p.points = [{ x: sx, y: y0 }, { x: sx, y: y1 }, { x: tx, y: y1 }, { x: tx, y: yEnd }];
        p.channels = [{ i: 1, axis: 'h' }];
        continue;
      }
      // A longer way: along the gap next to the start row, down (or up) a clear gap
      // between nodes, then along the gap next to the end row.
      let best = null;
      for (const x of [sx, tx, ...channels]) {
        if (x < 0 || x > size.w) continue;
        if (!clearV(x, y1, y2, [])) continue;
        const cost = Math.abs(x - sx) + Math.abs(x - tx) + (x === sx || x === tx ? 0 : 6);
        if (!best || cost < best.cost) best = { x, cost };
      }
      const xc = best ? best.x : channels[1];
      p.points = [{ x: sx, y: y0 }, { x: sx, y: y1 }, { x: xc, y: y1 }, { x: xc, y: y2 }, { x: tx, y: y2 }, { x: tx, y: yEnd }];
      p.channels = [{ i: 1, axis: 'h' }, { i: 2, axis: 'v' }, { i: 3, axis: 'h' }];
    }

    // 4. arrows sharing a gap and overlapping get their own lanes in it. Parts of arrows
    //    within a few pixels of each other count as sharing, and are first lined up.
    const all = [];
    for (const p of plans) {
      for (const c of p.channels) {
        const a = p.points[c.i], b = p.points[c.i + 1];
        const coord = c.axis === 'h' ? a.y : a.x;
        const lo = c.axis === 'h' ? Math.min(a.x, b.x) : Math.min(a.y, b.y);
        const hi = c.axis === 'h' ? Math.max(a.x, b.x) : Math.max(a.y, b.y);
        if (hi - lo < 1) continue;
        all.push({ p, i: c.i, axis: c.axis, coord, lo, hi });
      }
    }
    all.sort((a, b) => (a.axis === b.axis ? a.coord - b.coord : a.axis < b.axis ? -1 : 1));
    const groups = [];
    for (const s of all) {
      const g = groups[groups.length - 1];
      if (g && g[0].axis === s.axis && s.coord - g[g.length - 1].coord < 4) g.push(s);
      else groups.push([s]);
    }
    for (const segs of groups) {
      if (segs.length < 2) continue;
      const base = segs[0].coord;
      for (const s of segs) {
        const d = base - s.coord;
        const a = s.p.points[s.i], b = s.p.points[s.i + 1];
        if (s.axis === 'h') { a.y += d; b.y += d; } else { a.x += d; b.x += d; }
        s.coord = base;
      }
    }
    for (const segs of groups) {
      if (segs.length < 2) continue;
      segs.sort((a, b) => a.lo - b.lo);
      const lanes = [];
      for (const s of segs) {
        let k = lanes.findIndex((end) => end < s.lo - 2);
        if (k < 0) { k = lanes.length; lanes.push(s.hi); } else lanes[k] = s.hi;
        s.lane = k;
      }
      if (lanes.length < 2) continue;
      // The clear space on each side of the gap, up to the nearest node beside the
      // arrows or the edge of the chart. The lanes are spread across it, around the gap
      // where there is room, else moved towards the side with more room (the margin
      // round the chart, rather than a node's edge).
      const c = segs[0].coord, v = segs[0].axis === 'v';
      const lo = Math.min(...segs.map((s) => s.lo)), hi = Math.max(...segs.map((s) => s.hi));
      let below = c, above = (v ? size.w : size.h) - c;
      for (const n of nodes) {
        const [a0, a1, c0, c1] = v ? [n.t, n.b, n.l, n.r] : [n.l, n.r, n.t, n.b];
        if (a0 >= hi || a1 <= lo) continue;
        if (c1 <= c) below = Math.min(below, c - c1);
        else if (c0 >= c) above = Math.min(above, c0 - c);
      }
      const free0 = c - below + 4, free1 = c + above - 4;
      const step = Math.max(0, Math.min(LANE, (free1 - free0) / (lanes.length - 1)));
      const span = step * (lanes.length - 1);
      const mid = Math.max(free0 + span / 2, Math.min(free1 - span / 2, c));
      for (const s of segs) {
        const off = mid - c + (s.lane - (lanes.length - 1) / 2) * step;
        const a = s.p.points[s.i], b = s.p.points[s.i + 1];
        if (s.axis === 'h') { a.y += off; b.y += off; } else { a.x += off; b.x += off; }
      }
    }

    // 5. drop repeated and straight-through points
    for (const p of plans) {
      const pts = [];
      for (const q of p.points) {
        const last = pts[pts.length - 1];
        if (last && Math.abs(last.x - q.x) < 0.5 && Math.abs(last.y - q.y) < 0.5) continue;
        pts.push({ x: q.x, y: q.y });
        if (pts.length >= 3) {
          const [a, b, c] = pts.slice(-3);
          if ((Math.abs(a.x - b.x) < 0.5 && Math.abs(b.x - c.x) < 0.5) || (Math.abs(a.y - b.y) < 0.5 && Math.abs(b.y - c.y) < 0.5)) pts.splice(-2, 1);
        }
      }
      p.points = pts;
    }

    // 6. curved arrows: a path that leaves and arrives going the same way, with one jog
    //    between (four points), can be one smooth S-bend, as long as the box it bends
    //    within holds no other node
    for (const p of plans) {
      p.smooth = false;
      if (p.points.length !== 4) continue;
      const [a, b, c, d] = p.points;
      const sameWay = Math.sign(b.x - a.x) === Math.sign(d.x - c.x) && Math.sign(b.y - a.y) === Math.sign(d.y - c.y);
      if (!sameWay) continue;
      const box = { l: Math.min(a.x, d.x), r: Math.max(a.x, d.x), t: Math.min(a.y, d.y), b: Math.max(a.y, d.y) };
      // (a node only touching the box, such as a neighbour of the target, is fine)
      p.smooth = !nodes.some((n) => n !== p.S && n !== p.T && n.l < box.r - 2 && n.r > box.l + 2 && n.t < box.b - 2 && n.b > box.t + 2);
    }
    return plans;
  }

  const f = (n) => Math.round(n * 10) / 10;

  /*
   * An arrow's path, ending HEAD short of the last point, and its arrowhead.
   * Square: right angles with slightly rounded corners. Curved: an S-bend where the
   * route allows one (smooth), else wide rounded corners.
   */
  function pathData(pts, curved, smooth) {
    // a point that repeats the one before adds a corner of no length (0 / 0 below): drop it
    const P = pts.filter((q, i) => i === 0 || Math.hypot(q.x - pts[i - 1].x, q.y - pts[i - 1].y) > 0.01).map((q) => ({ ...q }));
    if (P.length < 2) P.push({ ...pts[pts.length - 1] });
    const n = P.length;
    const end = P[n - 1], prev = P[n - 2];
    const len = Math.hypot(end.x - prev.x, end.y - prev.y) || 1;
    const ux = (end.x - prev.x) / len, uy = (end.y - prev.y) / len;
    const tip = { x: end.x, y: end.y };
    P[n - 1] = { x: end.x - ux * (HEAD - 1), y: end.y - uy * (HEAD - 1) };

    const bx = tip.x - ux * HEAD, by = tip.y - uy * HEAD;
    const head = `M${f(tip.x)} ${f(tip.y)} L${f(bx - uy * 4.5)} ${f(by + ux * 4.5)} L${f(bx + uy * 4.5)} ${f(by - ux * 4.5)} Z`;

    if (curved && smooth && n === 4) {
      // the two corners are the control points: it leaves and arrives straight on
      return { d: `M${f(P[0].x)} ${f(P[0].y)} C${f(P[1].x)} ${f(P[1].y)} ${f(P[2].x)} ${f(P[2].y)} ${f(P[3].x)} ${f(P[3].y)}`, head };
    }

    let d = `M${f(P[0].x)} ${f(P[0].y)}`;
    for (let i = 1; i < n - 1; i++) {
      const a = P[i - 1], b = P[i], c = P[i + 1];
      const l1 = Math.hypot(b.x - a.x, b.y - a.y), l2 = Math.hypot(c.x - b.x, c.y - b.y);
      // a leg of no length (the last one, shortened for the arrowhead): no corner to round
      if (l1 < 0.01 || l2 < 0.01) { d += ` L${f(b.x)} ${f(b.y)}`; continue; }
      const r =Math.min(curved ? CURVE_RADIUS : RADIUS, l1 / 2, l2 / 2);
      const p1 = { x: b.x - (b.x - a.x) / l1 * r, y: b.y - (b.y - a.y) / l1 * r };
      const p2 = { x: b.x + (c.x - b.x) / l2 * r, y: b.y + (c.y - b.y) / l2 * r };
      d += ` L${f(p1.x)} ${f(p1.y)} Q${f(b.x)} ${f(b.y)} ${f(p2.x)} ${f(p2.y)}`;
    }
    d += ` L${f(P[n - 1].x)} ${f(P[n - 1].y)}`;
    return { d, head };
  }

  function draw(fc) {
    const canvas = fc.querySelector('.fc-canvas');
    if (!canvas) return;
    const svg = canvas.querySelector(':scope > .fc-edges');
    canvas.querySelectorAll(':scope > .fc-label').forEach((x) => x.remove());
    if (!canvas.offsetWidth) { svg.replaceChildren(); return; }   // hidden (a closed reveal, another tab)

    let edges = [];
    try { edges = JSON.parse(canvas.dataset.edges || '[]'); } catch { /* none */ }
    const horizontal = fc.classList.contains('fc-horizontal');
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    const cs = getComputedStyle(canvas);
    const rowGap = parseFloat(cs.rowGap) || 24, colGap = parseFloat(cs.columnGap) || 24;
    // flow: the gap between steps of the flow; cross: between nodes side by side
    const gap = horizontal ? { flow: colGap, cross: rowGap } : { flow: rowGap, cross: colGap };

    const byId = new Map();
    for (const el of canvas.querySelectorAll(':scope > .fc-node')) {
      let r = { l: el.offsetLeft, t: el.offsetTop, r: el.offsetLeft + el.offsetWidth, b: el.offsetTop + el.offsetHeight };
      if (horizontal) r = { l: r.t, t: r.l, r: r.b, b: r.r };
      const color = [...el.classList].find((c) => COLORS.includes(c.slice(3)) && c.startsWith('fc-')) || 'fc-grey';
      byId.set(el.dataset.node, { ...r, rank: Number(el.dataset.rank), color, el });
    }
    const size = horizontal ? { w: H, h: W } : { w: W, h: H };
    const plans = route(edges, byId, size, gap);

    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const curved = fc.classList.contains('fc-curved');
    const frag = document.createDocumentFragment();
    const drawn = [];
    for (const p of plans) {
      if (p.points.length < 2) continue;
      const pts = horizontal ? p.points.map((q) => ({ x: q.y, y: q.x })) : p.points;
      const { d, head } = pathData(pts, curved, p.smooth);
      const line = document.createElementNS(SVG_NS, 'path');
      line.setAttribute('class', `fc-edge ${p.S.color}${p.e.dashed ? ' fc-dashed' : ''}`);
      line.setAttribute('d', d);
      const tip = document.createElementNS(SVG_NS, 'path');
      tip.setAttribute('class', `fc-arrowhead ${p.S.color}`);
      tip.setAttribute('d', head);
      frag.append(line, tip);
      drawn.push({ p, pts, line });
    }
    svg.replaceChildren(frag);

    // The arrows as straight parts, for placing labels: the route's own parts, or for
    // curved arrows short parts following the drawn curve.
    const parts = new Map(drawn.map(({ p, pts, line }) => [p, curved ? sampled(line) : pts]));
    const lines = [];
    for (const [p, pts] of parts) for (let i = 0; i + 1 < pts.length; i++) lines.push({ a: pts[i], b: pts[i + 1], own: p });
    const labels = drawn.filter(({ p }) => p.e.label).map(({ p }) => ({ pts: parts.get(p), text: p.e.label, color: p.S.color, own: p, curved }));
    placeLabels(canvas, labels, [...byId.values()].map((n) => n.el), lines);

    // keep the full-screen button above the scroll bar, when there is one
    const scroll = fc.querySelector('.fc-scroll');
    const frameEl = fc.querySelector('.fc-frame');
    if (scroll && frameEl) frameEl.style.setProperty('--fc-scrollbar', `${scroll.offsetHeight - scroll.clientHeight}px`);
  }

  // points every 6px along a drawn path
  function sampled(path) {
    const len = path.getTotalLength();
    const out = [];
    for (let s = 0; s < len; s += 6) { const q = path.getPointAtLength(s); out.push({ x: q.x, y: q.y }); }
    const q = path.getPointAtLength(len);
    out.push({ x: q.x, y: q.y });
    return out;
  }

  // A label goes on a straight part of its arrow, where it covers no node, no other label
  // and no other arrow: the middle of the longest part if that is clear, else the next
  // best spot. Failing that, a spot clear of nodes and labels; failing that, the spot
  // where it covers least.
  function placeLabels(canvas, labels, nodeEls, lines) {
    const taken = nodeEls.map((el) => ({ l: el.offsetLeft, t: el.offsetTop, r: el.offsetLeft + el.offsetWidth, b: el.offsetTop + el.offsetHeight }));
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    // overlap with nodes and placed labels, plus any part outside the chart
    const covered = (box) => taken.reduce((sum, o) =>
      sum + Math.max(0, Math.min(box.r, o.r + 2) - Math.max(box.l, o.l - 2)) * Math.max(0, Math.min(box.b, o.b + 2) - Math.max(box.t, o.t - 2)),
    (box.r - box.l) * (Math.max(0, 1 - box.t) + Math.max(0, box.b - (H - 1))) + (box.b - box.t) * (Math.max(0, 1 - box.l) + Math.max(0, box.r - (W - 1))));
    const hits = (box) => covered(box) > 0;
    const crosses = (box, own) => lines.some(({ a, b, own: o }) => o !== own &&
      Math.min(a.x, b.x) < box.r + 2 && Math.max(a.x, b.x) > box.l - 2 &&
      Math.min(a.y, b.y) < box.b + 2 && Math.max(a.y, b.y) > box.t - 2);
    for (const { pts, text, color, own, curved } of labels) {
      const label = document.createElement('span');
      label.className = `fc-label ${color}`;
      label.textContent = text;
      canvas.append(label);
      const w = label.offsetWidth, h = label.offsetHeight;
      const spots = [];
      if (curved) {
        // along the curve; nearest the middle scores best
        pts.forEach((q, i) => spots.push({ x: q.x, y: q.y, score: 1 - Math.abs(i / (pts.length - 1) - 0.5) }));
      } else {
        for (let i = 0; i + 1 < pts.length; i++) {
          const a = pts[i], b = pts[i + 1];
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          // every 4px along the part; the middle of a long part scores best
          const steps = Math.max(2, Math.floor(len / 4));
          for (let k = 0; k <= steps; k++) {
            const t = k / steps;
            spots.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, score: len * (1 - Math.abs(t - 0.5)) });
          }
        }
      }
      spots.sort((a, b) => b.score - a.score);
      const box = (q) => ({ l: q.x - w / 2, t: q.y - h / 2, r: q.x + w / 2, b: q.y + h / 2 });
      const at = spots.find((q) => !hits(box(q)) && !crosses(box(q), own)) ||
        spots.find((q) => !hits(box(q))) ||
        spots.reduce((best, q) => (covered(box(q)) < covered(box(best)) ? q : best), spots[0]);
      label.style.left = `${f(at.x)}px`;
      label.style.top = `${f(at.y)}px`;
      taken.push(box(at));
    }
  }

  // Redraw a chart when it, or any node in it, changes size (fonts, icons, a reveal
  // opening inside a node, the window narrowing); several changes draw once per frame.
  const pending = new Set();
  let frame = 0;
  const schedule = (fc) => {
    if (!fc) return;
    pending.add(fc);
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; for (const x of pending) draw(x); pending.clear(); });
  };
  const resized = new ResizeObserver((entries) => {
    for (const e of entries) schedule(e.target.closest('.flowchart'));
  });

  function loadIcons(root) {
    const icons = MDView.icons;
    for (const el of root.querySelectorAll('.fc-icon[data-icon]')) {
      const name = icons && icons.normalize(el.dataset.icon);
      if (!name) { el.classList.add('is-missing'); warn(`"${el.dataset.icon}" is not an icon name; see https://lucide.dev/icons`); continue; }
      icons.load(name).then((ok) => {
        if (ok) { el.style.setProperty('--fc-icon', `url("${icons.url(name)}")`); el.classList.add('is-loaded'); }
        else { el.classList.add('is-missing'); warn(`could not load the icon "${name}" (unknown name, or offline)`); }
      });
    }
  }

  document.addEventListener('mdview:documentchange', () => {
    resized.disconnect();
    for (const fc of document.querySelectorAll('.flowchart')) {
      const canvas = fc.querySelector('.fc-canvas');
      if (!canvas) continue;
      resized.observe(canvas);
      for (const n of canvas.querySelectorAll(':scope > .fc-node')) resized.observe(n);
    }
    loadIcons(document);
  });

  // ================================================================== full screen

  /*
   * The button at the bottom right shows the chart full screen (the browser's own full
   * screen where it allows an element to go full screen; else the chart covers the
   * window). Full screen is a pan-and-zoom view, like a design tool's canvas: the chart
   * starts fitted to the screen and can be moved anywhere, with no edges:
   *   move    drag (mouse, pen or one finger), or the arrow keys (Shift: further)
   *   zoom    the scroll wheel or a trackpad pinch, around the pointer; two fingers on a
   *           touch screen; + and - keys; the toolbar's − and + buttons
   *   reset   0 or the toolbar's Fit button: fit to the screen; the percentage: 100%
   * Esc or the button again closes it.
   */
  let fallbackFrame = null;   // the frame covering the window, where full screen is refused

  const isFull = (frame) => frame.classList.contains('is-full');

  const MIN_ZOOM = 0.1, MAX_ZOOM = 4;
  const views = new WeakMap();  // frame -> { x, y, s }: the chart's offset and scale
  const clampZoom = (s) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, s));
  const partsOf = (frame) => ({ scroll: frame.querySelector('.fc-scroll'), canvas: frame.querySelector('.fc-canvas') });

  function applyView(frame) {
    const v = views.get(frame);
    if (!v) return;
    const { scroll, canvas } = partsOf(frame);
    canvas.style.transform = `translate(${f(v.x)}px, ${f(v.y)}px) scale(${Math.round(v.s * 1000) / 1000})`;
    // the dotted background moves and scales with the chart: an endless canvas
    const dot = 18 * v.s;
    scroll.style.backgroundSize = `${f(dot)}px ${f(dot)}px`;
    scroll.style.backgroundPosition = `${f(v.x + dot / 2)}px ${f(v.y + dot / 2)}px`;
    const level = frame.querySelector('.fc-zoom-level');
    if (level) level.textContent = `${Math.round(v.s * 100)}%`;
  }

  // the whole chart on screen (never enlarged), centred, clear of the toolbar
  function fitView(frame) {
    const { scroll, canvas } = partsOf(frame);
    const vw = scroll.clientWidth, vh = scroll.clientHeight;
    const cw = canvas.offsetWidth || 1, ch = canvas.offsetHeight || 1;
    const s = clampZoom(Math.min(1, (vw - 32) / cw, (vh - 112) / ch));
    views.set(frame, { s, x: (vw - cw * s) / 2, y: (vh - ch * s) / 2 });
    applyView(frame);
  }

  // zoom by a factor, keeping the point (px, py) of the screen where it is
  function zoomAt(frame, factor, px, py) {
    const v = views.get(frame);
    if (!v) return;
    const s = clampZoom(v.s * factor);
    v.x = px - (px - v.x) * (s / v.s);
    v.y = py - (py - v.y) * (s / v.s);
    v.s = s;
    applyView(frame);
  }
  const zoomCentre = (frame, factor) => {
    const { scroll } = partsOf(frame);
    zoomAt(frame, factor, scroll.clientWidth / 2, scroll.clientHeight / 2);
  };
  function panBy(frame, dx, dy) {
    const v = views.get(frame);
    if (!v) return;
    v.x += dx;
    v.y += dy;
    applyView(frame);
  }

  function setFull(frame, on) {
    frame.classList.toggle('is-full', on);
    const button = frame.querySelector('.fc-full-toggle');
    if (button) {
      button.setAttribute('aria-label', on ? 'Close full screen' : 'Show the flowchart full screen');
      button.title = on ? 'Close full screen (Esc)' : 'Full screen';
    }
    const { scroll, canvas } = partsOf(frame);
    if (on) {
      scroll.tabIndex = -1;            // focused, so the keys work
      scroll.focus({ preventScroll: true });
      fitView(frame);
    } else {
      views.delete(frame);
      scroll.removeAttribute('tabindex');
      canvas.style.removeProperty('transform');
      scroll.style.removeProperty('background-size');
      scroll.style.removeProperty('background-position');
    }
  }

  function openFull(frame) {
    const request = frame.requestFullscreen || frame.webkitRequestFullscreen;
    const cover = () => {
      fallbackFrame = frame;
      frame.classList.add('is-covering');
      document.documentElement.classList.add('fc-covered');
      setFull(frame, true);
    };
    if (!request) { cover(); return; }
    try {
      const result = request.call(frame);
      if (result && result.catch) result.catch(cover);
    } catch { cover(); }
  }

  function closeFull(frame) {
    if (frame === fallbackFrame) {
      fallbackFrame = null;
      frame.classList.remove('is-covering');
      document.documentElement.classList.remove('fc-covered');
      setFull(frame, false);
      frame.querySelector('.fc-full-toggle')?.focus({ preventScroll: true });
      return;
    }
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit) exit.call(document);
  }

  const fullElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
  let lastFull = null;
  const onFullChange = () => {
    const el = fullElement();
    if (lastFull && lastFull !== el) {
      setFull(lastFull, false);
      lastFull.querySelector('.fc-full-toggle')?.focus({ preventScroll: true });
    }
    lastFull = el && el.classList.contains('fc-frame') ? el : null;
    if (lastFull) setFull(lastFull, true);
  };
  document.addEventListener('fullscreenchange', onFullChange);
  document.addEventListener('webkitfullscreenchange', onFullChange);

  document.addEventListener('click', (e) => {
    const button = e.target.closest && e.target.closest('.fc-full-toggle, .fc-zoom button');
    if (!button) return;
    const frame = button.closest('.fc-frame');
    if (button.classList.contains('fc-full-toggle')) { if (isFull(frame)) closeFull(frame); else openFull(frame); return; }
    if (!isFull(frame)) return;
    if (button.classList.contains('fc-zoom-in')) zoomCentre(frame, 1.25);
    else if (button.classList.contains('fc-zoom-out')) zoomCentre(frame, 1 / 1.25);
    else if (button.classList.contains('fc-zoom-fit')) fitView(frame);
    else if (button.classList.contains('fc-zoom-level')) zoomCentre(frame, 1 / views.get(frame).s);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fallbackFrame) { closeFull(fallbackFrame); return; }
    const frame = document.activeElement && document.activeElement.closest && document.activeElement.closest('.fc-frame.is-full');
    if (!frame || e.ctrlKey || e.metaKey || e.altKey) return;
    const step = e.shiftKey ? 200 : 50;
    const moves = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[e.key]) panBy(frame, ...moves[e.key]);
    else if (e.key === '+' || e.key === '=') zoomCentre(frame, 1.25);
    else if (e.key === '-' || e.key === '_') zoomCentre(frame, 1 / 1.25);
    else if (e.key === '0') fitView(frame);
    else return;
    e.preventDefault();
  });

  // The scroll wheel zooms around the pointer. A trackpad pinch arrives as a wheel event
  // with Ctrl held and small steps, so it zooms faster per step.
  document.addEventListener('wheel', (e) => {
    const scroll = e.target.closest && e.target.closest('.fc-frame.is-full .fc-scroll');
    if (!scroll) return;
    e.preventDefault();
    const r = scroll.getBoundingClientRect();
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * r.height : e.deltaY;
    const factor = Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0015));
    zoomAt(scroll.closest('.fc-frame'), factor, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  // a new document closes a chart covering the window
  document.addEventListener('mdview:documentchange', () => {
    if (fallbackFrame) { document.documentElement.classList.remove('fc-covered'); fallbackFrame = null; }
  });

  // Dragging moves the chart (mouse, pen or one finger); two fingers pinch to zoom and
  // move it together. A drag starts after a few pixels, so clicks on links and buttons
  // in nodes still work.
  let gesture = null;   // { frame, scroll, pointers: Map(id -> {x, y}), start, moved }
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const scroll = e.target.closest('.fc-frame.is-full .fc-scroll');
    if (!scroll) return;
    if (e.pointerType !== 'touch' && e.target.closest('a, button, input, select, textarea, summary, label, [contenteditable]')) return;
    if (!gesture || gesture.scroll !== scroll) {
      gesture = { frame: scroll.closest('.fc-frame'), scroll, pointers: new Map(), start: { x: e.clientX, y: e.clientY }, moved: false };
    }
    gesture.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (gesture.pointers.size > 1) startMoving(e.pointerId);
  });

  function startMoving(id) {
    if (!gesture.moved) {
      gesture.moved = true;
      gesture.scroll.classList.add('is-panning');
      const sel = window.getSelection();
      if (sel) sel.removeAllRanges();
    }
    try { gesture.scroll.setPointerCapture(id); } catch { /* released already */ }
  }

  document.addEventListener('pointermove', (e) => {
    if (!gesture || !gesture.pointers.has(e.pointerId)) return;
    const pts = gesture.pointers;
    const now = { x: e.clientX, y: e.clientY };
    if (pts.size === 1) {
      if (!gesture.moved) {
        if (Math.hypot(now.x - gesture.start.x, now.y - gesture.start.y) < 4) return;
        startMoving(e.pointerId);
      }
      const last = pts.get(e.pointerId);
      panBy(gesture.frame, now.x - last.x, now.y - last.y);
      pts.set(e.pointerId, now);
    } else {
      // two fingers: move with their midpoint, zoom with their spread
      const [a, b] = [...pts.entries()].slice(0, 2);
      if (e.pointerId !== a[0] && e.pointerId !== b[0]) return;
      const before = { a: a[1], b: b[1] };
      pts.set(e.pointerId, now);
      const after = { a: pts.get(a[0]), b: pts.get(b[0]) };
      const mid = (p) => ({ x: (p.a.x + p.b.x) / 2, y: (p.a.y + p.b.y) / 2 });
      const spread = (p) => Math.hypot(p.a.x - p.b.x, p.a.y - p.b.y) || 1;
      const m0 = mid(before), m1 = mid(after);
      const r = gesture.scroll.getBoundingClientRect();
      panBy(gesture.frame, m1.x - m0.x, m1.y - m0.y);
      zoomAt(gesture.frame, spread(after) / spread(before), m1.x - r.left, m1.y - r.top);
    }
    e.preventDefault();
  });

  const endPointer = (e) => {
    if (!gesture || !gesture.pointers.has(e.pointerId)) return;
    gesture.pointers.delete(e.pointerId);
    if (gesture.pointers.size) return;   // a finger is still down: keep going
    if (gesture.moved) {
      gesture.scroll.classList.remove('is-panning');
      // the click that ends a drag (it follows straight away, if at all) is not a click
      const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', eat, true);
      setTimeout(() => window.removeEventListener('click', eat, true), 0);
    }
    gesture = null;
  };
  document.addEventListener('pointerup', endPointer);
  document.addEventListener('pointercancel', endPointer);

  MDView.flowchart = { redraw: () => document.querySelectorAll('.flowchart').forEach(draw) };
})(typeof window !== 'undefined' ? window : globalThis);
