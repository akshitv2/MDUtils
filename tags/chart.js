/*
 * tags/chart.js: the <chart> tag, a bar, line, area, pie or donut chart drawn from a
 * small table in the page, in the theme's colours.
 *
 *   <chart type="bar" title="Visitors by quarter" suffix="k">
 *   | Quarter | 2025 | 2026 |
 *   |---------|------|------|
 *   | Q1      | 120  | 150  |
 *   | Q2      | 135  | 182  |
 *   </chart>
 *
 * The data can be written three ways:
 *   a Markdown table   the first column labels the points, each other column is a series
 *   CSV                the same, comma- (or tab- or semicolon-) separated; a first row of
 *                      names is the header
 *   label: value       one per line, for a single series (handy for pies)
 * Numbers may carry a currency sign, thousands separators, a % or k / M / B ("1.2k").
 * A sign or % in the data is shown on the chart unless prefix / suffix say otherwise.
 * An empty cell (or "-") is a gap.
 *
 * Attributes
 *   type       bar (default, vertical columns), hbar (horizontal bars), line, area,
 *              pie, donut, spark (a small line with no axes)
 *   title      shown above the chart; caption: shown below it
 *   stacked    stack the series (bar, hbar, area)
 *   prefix / suffix / unit   put before / after each value ($, %, " ms"); unit = suffix
 *   decimals   digits after the point (default: as needed)
 *   min / max  the value axis' range (default: from the data, including 0 for bars)
 *   goal       a dashed target line at that value; goal-label names it (default "Goal")
 *   values     true / false: write each value on its bar or slice (default: when it fits)
 *   legend     true / false (default: with more than one series, and for pies)
 *   colors     the series' colours in order: CSS colours or accent (default: the theme's)
 *   x-title / y-title   axis titles
 *   height     the plot's height in pixels (default 280; hbar: from the number of bars)
 *   curve      smooth (default) or straight, for line and area
 *   dots       true / false: points on the line (default: up to 24 points)
 *   center     the text in a donut's middle (default: the total)
 *
 * Pointing at a bar, slice or point shows its values (through tags/tooltip.js). Clicking
 * a series in the legend hides or shows it. A hidden data table (.chart-table) holds the
 * numbers for screen readers and search. The chart is drawn in the browser at its real
 * width, and again when that changes; shapes and colours use SVG attributes and classes
 * (.cs-1 … .cs-8 take --chart-1 … --chart-8), so a strict Content-Security-Policy does not
 * stop them. Styled by tags/chart.css; a theme sets the palette with --chart-1 … --chart-8.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const TYPES = {
    bar: 'bar', bars: 'bar', column: 'bar', columns: 'bar', vbar: 'bar',
    hbar: 'hbar', horizontal: 'hbar', row: 'hbar', rows: 'hbar',
    line: 'line', lines: 'line', area: 'area', pie: 'pie',
    donut: 'donut', doughnut: 'donut', ring: 'donut', spark: 'spark', sparkline: 'spark',
  };
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const on = (v) => v === true || /^(true|yes|on|1)$/i.test(String(v));
  const off = (v) => v === false || /^(false|no|off|0|none)$/i.test(String(v));
  const FENCE = /^\s*(`{3,}|~{3,})/;
  const warn = (msg) => console.warn(`[mdview] <chart>: ${msg}`);

  // ------------------------------------------------------------------ data

  // "1,234.5" "$1.2k" "45%" "(12)" "−3" -> number;  "" "-" "n/a" -> null
  const MULT = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 };
  function parseNum(cell) {
    let s = String(cell == null ? '' : cell).trim().replace(/\u2212/g, '-');
    if (!s || /^[-–—]$/.test(s)) return null;
    const accounting = /^\(.*\)$/.test(s);
    s = s.replace(/[,\s'_]/g, '');
    const m = /^[^\d+\-.]*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)([kmbt](?![a-z]))?/i.exec(s);
    if (!m) return null;
    let v = parseFloat(m[1]) * (m[2] ? MULT[m[2].toLowerCase()] : 1);
    if (accounting) v = -Math.abs(v);
    return Number.isFinite(v) ? v : null;
  }

  function splitDelimited(line, sep) {
    const cells = [];
    let cur = '', quoted = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (quoted) {
        if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (c === '"') quoted = false;
        else cur += c;
      } else if (c === '"' && !cur.trim()) { quoted = true; cur = ''; }
      else if (c === sep) { cells.push(cur.trim()); cur = ''; }
      else cur += c;
    }
    cells.push(cur.trim());
    return cells;
  }
  const splitPipes = (line) => splitDelimited(line.trim().replace(/^\|/, '').replace(/\|$/, ''), '|');
  const isDelimRow = (line) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);

  // rows of cells -> { labels, series: [{ name, values }], prefix, suffix }
  function parseData(rawLines, a) {
    let lines = rawLines.slice();
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    if (lines.length >= 2 && FENCE.test(lines[0]) && FENCE.test(lines[lines.length - 1])) lines = lines.slice(1, -1);
    lines = lines.filter((l) => l.trim());
    if (!lines.length) return { error: 'no data: write a table, CSV or "label: value" lines between <chart> and </chart>' };

    let rows, header = null;
    if (lines.length >= 2 && lines[0].includes('|') && isDelimRow(lines[1])) {
      header = splitPipes(lines[0]);
      rows = lines.slice(2).map(splitPipes);
    } else if (lines.every((l) => /^[^,;\t|]+?:\s*\S/.test(l) && !/[,\t;]/.test(l.replace(/^[^:]*:/, '').replace(/(\d),(\d{3})/g, '$1$2')))) {
      rows = lines.map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
      header = ['', typeof a.series === 'string' ? a.series : 'Value'];
    } else {
      const sample = lines[0];
      const sep = sample.includes('\t') ? '\t' : (sample.split(';').length > sample.split(',').length ? ';' : ',');
      rows = lines.map((l) => splitDelimited(l, sep));
      // a first row whose cells (after the first) are not numbers is the header
      // a first row whose cells (after the first) are not numbers is the header; so is one of
      // years ("Quarter, 2025, 2026") over rows that are not years
      const yearish = (c) => /^\s*(1[89]|20|21)\d\d\s*$/.test(c || '');
      const rest = rows[0].slice(1);
      if (rest.some((c) => c && parseNum(c) == null) ||
          (rows.length > 1 && rest.length && rest.every(yearish) && rows.slice(1).some((r) => r.slice(1).some((c) => c && !yearish(c))))) header = rows.shift();
    }
    if (!rows.length) return { error: 'the table has a header but no rows' };
    const width = Math.max(...rows.map((r) => r.length), header ? header.length : 0);
    if (width < 2) return { error: 'each row needs a label and at least one value' };
    header = header || [''].concat(Array.from({ length: width - 1 }, (_, i) => (width > 2 ? `Series ${i + 1}` : 'Value')));

    // a currency sign or % in the data, shown unless the attributes say otherwise
    let prefix = '', suffix = '';
    const firstValue = rows.map((r) => r[1]).find((c) => c && parseNum(c) != null) || '';
    const pm = /^\s*([$€£¥₹₩₽])/.exec(firstValue);
    if (pm) prefix = pm[1];
    if (/%\s*$/.test(firstValue)) suffix = '%';

    const series = [];
    for (let c = 1; c < width; c++) {
      series.push({ name: (header[c] || `Series ${c}`).trim(), values: rows.map((r) => parseNum(r[c])) });
    }
    const labels = rows.map((r) => (r[0] || '').trim());
    if (series.every((s) => s.values.every((v) => v == null))) return { error: 'no numbers found in the data' };
    return { labels, series, prefix, suffix };
  }

  // ------------------------------------------------------------------ the tag

  function num(v) { const n = parseFloat(v); return Number.isFinite(n) ? n : null; }
  function render(token, h) {
    const a = token.attrs;
    const typeWord = String(a.type || 'bar').toLowerCase();
    let type = TYPES[typeWord];
    if (!type) { warn(`type="${a.type}" is not a chart type; drawing bars. Types: bar, hbar, line, area, pie, donut, spark.`); type = 'bar'; }
    const data = parseData(token.lines, a);
    const title = typeof a.title === 'string' && a.title.trim() ? a.title : '';
    if (data.error) {
      warn(data.error);
      return `<figure class="chart chart-error"><p><strong>Chart:</strong> ${esc(data.error)}</p></figure>`;
    }
    const pick = (...keys) => { for (const k of keys) if (typeof a[k] === 'string') return a[k]; return null; };
    const cfg = {
      type,
      labels: data.labels,
      series: data.series,
      stacked: on(a.stacked || a.stack),
      prefix: pick('prefix') != null ? pick('prefix') : data.prefix,
      suffix: pick('suffix', 'unit') != null ? pick('suffix', 'unit') : data.suffix,
      decimals: num(a.decimals),
      min: num(a.min),
      max: num(a.max),
      goal: num(a.goal != null ? a.goal : a.target),
      goalLabel: pick('goal-label', 'goal_label', 'target-label') || (a.target != null && a.goal == null ? 'Target' : 'Goal'),
      values: a.values == null && a.labels == null ? null : on(a.values != null ? a.values : a.labels),
      legend: a.legend == null ? null : !off(a.legend),
      colors: pick('colors', 'colours', 'color', 'colour'),
      xTitle: pick('x-title', 'x_title', 'xtitle', 'x-label'),
      yTitle: pick('y-title', 'y_title', 'ytitle', 'y-label'),
      height: num(a.height),
      straight: /^(straight|linear|none)$/i.test(String(a.curve || '')) || off(a.smooth == null ? true : a.smooth),
      dots: a.dots == null ? null : on(a.dots),
      center: pick('center', 'centre'),
      title,
    };

    // the numbers, for screen readers and search
    const fmtPlain = (v) => (v == null ? '' : `${cfg.prefix}${v}${cfg.suffix}`);
    const table = `<table class="chart-table"><thead><tr><th>${esc(cfg.xTitle || '')}</th>${cfg.series.map((s) => `<th>${esc(s.name)}</th>`).join('')}</tr></thead><tbody>` +
      cfg.labels.map((l, i) => `<tr><th>${esc(l)}</th>${cfg.series.map((s) => `<td>${esc(fmtPlain(s.values[i]))}</td>`).join('')}</tr>`).join('') +
      '</tbody></table>';
    const caption = pick('caption');
    return `<figure class="chart chart-${type}" data-chart="${esc(JSON.stringify(cfg))}">` +
      (title ? `<div class="chart-title">${h.renderInline(title)}</div>` : '') +
      `<div class="chart-body"><div class="chart-plot" role="img" aria-label="${esc(title || `${type} chart`)}"></div><div class="chart-legend"></div></div>` +
      table +
      (caption ? `<figcaption class="chart-caption">${h.renderInline(caption)}</figcaption>` : '') +
      '</figure>';
  }

  const start = /^ {0,3}<chart(?=[\s>/])/i;
  MDView.markdown.use({
    block: [{
      name: 'chart',
      interrupts: (line) => start.test(line),
      tokenize(lines, i, helpers) {
        if (!start.test(lines[i])) return null;
        const tag = helpers.readBlockTag(lines, i, 'chart');
        if (!tag) return null;
        return { token: { type: 'chart', attrs: tag.attrs, lines: tag.body }, end: tag.end };
      },
      render,
    }],
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('chart.css', document.currentScript.src);

  // ------------------------------------------------------------------ drawing helpers

  const f = (n) => Math.round(n * 10) / 10;
  let measureCtx = null;
  function measurer(el) {
    if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
    const cs = getComputedStyle(el);
    const font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return (text) => { measureCtx.font = font; return measureCtx.measureText(String(text)).width; };
  }

  function makeFormat(cfg) {
    const cache = new Map();
    const nf = (opts) => {
      const k = JSON.stringify(opts);
      if (!cache.has(k)) cache.set(k, new Intl.NumberFormat(undefined, opts));
      return cache.get(k);
    };
    return (v, compact) => {
      if (v == null) return '–';
      const abs = Math.abs(v);
      let s;
      if (compact && abs >= 10000) s = nf({ notation: 'compact', maximumFractionDigits: 1 }).format(abs);
      else if (cfg.decimals != null) s = nf({ minimumFractionDigits: cfg.decimals, maximumFractionDigits: cfg.decimals }).format(abs);
      else s = nf({ maximumFractionDigits: abs >= 100 ? 0 : abs >= 10 ? 1 : 2 }).format(abs);
      return `${v < 0 ? '−' : ''}${cfg.prefix || ''}${s}${cfg.suffix || ''}`;
    };
  }

  function niceTicks(lo, hi, count) {
    if (lo === hi) { if (lo === 0) hi = 1; else if (lo > 0) lo = 0; else hi = 0; }
    const raw = (hi - lo) / Math.max(1, count);
    const mag = 10 ** Math.floor(Math.log10(raw));
    const e = raw / mag;
    const step = (e >= 7.5 ? 10 : e >= 3.5 ? 5 : e >= 1.5 ? 2 : 1) * mag;
    const a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step;
    const ticks = [];
    for (let v = a; v <= b + step / 2; v += step) ticks.push(Math.abs(v) < step / 1e6 ? 0 : +v.toPrecision(12));
    return ticks;
  }

  // a bar from (x, y) w × h, its far end rounded (dir: up, down, right, left)
  function barPath(x, y, w, h, r, dir) {
    r = Math.max(0, Math.min(r, w / 2, h / 2, dir === 'up' || dir === 'down' ? h : w));
    if (r < 0.5) return `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
    const X = x + w, Y = y + h;
    switch (dir) {
      case 'up': return `M${f(x)} ${f(Y)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}H${f(X - r)}Q${f(X)} ${f(y)} ${f(X)} ${f(y + r)}V${f(Y)}Z`;
      case 'down': return `M${f(x)} ${f(y)}V${f(Y - r)}Q${f(x)} ${f(Y)} ${f(x + r)} ${f(Y)}H${f(X - r)}Q${f(X)} ${f(Y)} ${f(X)} ${f(Y - r)}V${f(y)}Z`;
      case 'right': return `M${f(x)} ${f(y)}H${f(X - r)}Q${f(X)} ${f(y)} ${f(X)} ${f(y + r)}V${f(Y - r)}Q${f(X)} ${f(Y)} ${f(X - r)} ${f(Y)}H${f(x)}Z`;
      default: return `M${f(X)} ${f(y)}H${f(x + r)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + r)}V${f(Y - r)}Q${f(x)} ${f(Y)} ${f(x + r)} ${f(Y)}H${f(X)}Z`;
    }
  }

  // a smooth line through points that never overshoots them (monotone cubic)
  function linePath(pts, straight) {
    if (pts.length === 1) return `M${f(pts[0][0])} ${f(pts[0][1])}`;
    if (straight || pts.length === 2) return pts.map((p, i) => `${i ? 'L' : 'M'}${f(p[0])} ${f(p[1])}`).join('');
    const n = pts.length, dx = [], dy = [], m = [], t = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; dy[i] = pts[i + 1][1] - pts[i][1]; m[i] = dy[i] / dx[i]; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < n - 1; i++) {
      const h3 = dx[i] / 3;
      d += `C${f(pts[i][0] + h3)} ${f(pts[i][1] + t[i] * h3)} ${f(pts[i + 1][0] - h3)} ${f(pts[i + 1][1] - t[i + 1] * h3)} ${f(pts[i + 1][0])} ${f(pts[i + 1][1])}`;
    }
    return d;
  }

  // labels too wide for their slot are shortened with "…"
  function fit(text, width, measure) {
    if (measure(text) <= width) return text;
    let s = String(text);
    while (s.length > 1 && measure(`${s}…`) > width) s = s.slice(0, -1);
    return `${s.trimEnd()}…`;
  }

  const colorClass = (i) => `cs-${(i % 8) + 1}`;
  let uid = 0;

  // ------------------------------------------------------------------ cartesian charts

  function drawCartesian(fig, cfg, W, measure, fmt) {
    const type = cfg.type;
    const horizontal = type === 'hbar';
    const spark = type === 'spark';
    const shown = cfg.series.map((s, i) => ({ ...s, index: i })).filter((s) => !(cfg.hidden || []).includes(s.index));
    const n = cfg.labels.length;
    const stacked = cfg.stacked && (type === 'bar' || type === 'hbar' || type === 'area') && shown.length > 1;

    // the value range
    let lo = Infinity, hi = -Infinity;
    if (stacked) {
      for (let i = 0; i < n; i++) {
        let pos = 0, neg = 0;
        for (const s of shown) { const v = s.values[i]; if (v == null) continue; if (v >= 0) pos += v; else neg += v; }
        hi = Math.max(hi, pos); lo = Math.min(lo, neg);
      }
    } else {
      for (const s of shown) for (const v of s.values) if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    }
    if (!Number.isFinite(lo)) { lo = 0; hi = 1; }
    if (cfg.goal != null) { lo = Math.min(lo, cfg.goal); hi = Math.max(hi, cfg.goal); }
    const zeroBased = type !== 'line' && type !== 'spark' || (lo >= 0 && lo < hi * 0.5);
    if (zeroBased) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
    if (cfg.min != null) lo = cfg.min;
    if (cfg.max != null) hi = cfg.max;

    const ys = {};
    const showValues = (fits) => (cfg.values == null ? fits : cfg.values);

    // ----- sizes
    const rowH = horizontal ? (stacked || shown.length === 1 ? 34 : Math.max(34, shown.length * 14 + 12)) : 0;
    const H = cfg.height || (spark ? 56 : horizontal ? n * rowH + 34 + (cfg.xTitle ? 20 : 0) : W < 480 ? 220 : 280);
    const top = spark ? 6 : type === 'bar' ? 22 : 14;
    const bottom = spark ? 6 : 26 + (cfg.xTitle ? 20 : 0);
    const innerH0 = H - top - bottom;
    const tickCount = horizontal ? Math.max(2, Math.round((W * 0.6) / 90)) : Math.max(2, Math.round(innerH0 / 52));
    const ticks = niceTicks(lo, hi, tickCount);
    if (cfg.min == null) lo = Math.min(lo, ticks[0]);
    if (cfg.max == null) hi = Math.max(hi, ticks[ticks.length - 1]);
    const tickLabels = ticks.map((t) => fmt(t, true));
    const yTitleW = cfg.yTitle && !spark ? 20 : 0;

    let left, right = spark ? 6 : 14;
    if (spark) left = 6;
    else if (horizontal) {
      const maxLabel = Math.max(0, ...cfg.labels.map(measure));
      left = Math.min(maxLabel, W * 0.34) + 12 + yTitleW;
      right = Math.max(right, measure(tickLabels[tickLabels.length - 1]) / 2 + 4);
      if (showValues(!stacked && shown.length === 1)) right = Math.max(right, Math.max(0, ...shown.flatMap((s) => s.values.map((v) => measure(fmt(v))))) + 10);
    } else left = Math.max(...tickLabels.map(measure)) + 12 + yTitleW;
    const innerW = Math.max(20, W - left - right);
    const innerH = innerH0;

    const span = hi - lo || 1;
    const vScale = horizontal
      ? (v) => left + ((v - lo) / span) * innerW
      : (v) => top + innerH - ((v - lo) / span) * innerH;
    const zero = vScale(Math.max(lo, Math.min(hi, 0)));

    const out = [];
    const id = `chart-${++uid}`;
    // the bars' corner radius: the theme's --chart-radius (default 6px)
    const radius = (() => { const v = parseFloat(getComputedStyle(fig).getPropertyValue('--chart-radius')); return Number.isFinite(v) ? v : 6; })();

    // ----- grid and value axis
    if (!spark) {
      out.push('<g class="chart-grid">');
      ticks.forEach((t, i) => {
        if (t < lo - 1e-9 || t > hi + 1e-9) return;
        const p = f(vScale(t));
        if (horizontal) {
          out.push(`<line x1="${p}" x2="${p}" y1="${top}" y2="${f(top + innerH)}"${t === 0 ? ' class="chart-zero"' : ''}/>`);
          out.push(`<text class="chart-tick" x="${p}" y="${f(top + innerH + 17)}" text-anchor="middle">${esc(tickLabels[i])}</text>`);
        } else {
          out.push(`<line x1="${f(left)}" x2="${f(left + innerW)}" y1="${p}" y2="${p}"${t === 0 ? ' class="chart-zero"' : ''}/>`);
          out.push(`<text class="chart-tick" x="${f(left - 8)}" y="${p}" dy=".34em" text-anchor="end">${esc(tickLabels[i])}</text>`);
        }
      });
      out.push('</g>');
    }

    // ----- category axis
    const band = (horizontal ? innerH : innerW) / Math.max(1, n);
    const catPos = (i) => (type === 'line' || type === 'area' || spark)
      ? left + (n === 1 ? innerW / 2 : (innerW * i) / (n - 1))
      : (horizontal ? top : left) + band * (i + 0.5);
    if (!spark) {
      out.push('<g class="chart-cats">');
      if (horizontal) {
        cfg.labels.forEach((l, i) => {
          const text = fit(l, left - 12 - yTitleW, measure);
          out.push(`<text class="chart-cat" x="${f(left - 10)}" y="${f(catPos(i))}" dy=".34em" text-anchor="end">${esc(text)}${text !== l ? `<title>${esc(l)}</title>` : ''}</text>`);
        });
      } else {
        const slot = type === 'bar' ? band : (n > 1 ? innerW / (n - 1) : innerW);
        const widest = Math.max(0, ...cfg.labels.map(measure));
        const truncate = type === 'bar' && widest > slot - 4 && slot >= 36;
        const every = truncate ? 1 : Math.max(1, Math.ceil((widest + 10) / Math.max(1, slot)));
        cfg.labels.forEach((l, i) => {
          if (i % every !== 0 && i !== n - 1) return;
          if (every > 1 && i === n - 1 && (n - 1) % every !== 0 && (n - 1) % every < every * 0.6) return;
          const text = truncate ? fit(l, slot - 4, measure) : l;
          const x = catPos(i);
          let anchor = 'middle';
          if (type !== 'bar' && n > 1) {
            const w = measure(text);
            if (x - w / 2 < 2) anchor = 'start';
            else if (x + w / 2 > W - 2) anchor = 'end';
          }
          out.push(`<text class="chart-cat" x="${f(x)}" y="${f(top + innerH + 18)}" text-anchor="${anchor}">${esc(text)}${text !== l ? `<title>${esc(l)}</title>` : ''}</text>`);
        });
      }
      out.push('</g>');
    }

    const tipFor = (i) => {
      const lines = [cfg.labels[i] || ''];
      for (const s of shown) lines.push(shown.length > 1 || cfg.series.length > 1 ? `${s.name}: ${fmt(s.values[i])}` : fmt(s.values[i]));
      return shown.length > 1 || cfg.series.length > 1 ? lines.join('\n') : `${lines[0]}: ${lines[1]}`;
    };

    // ----- bars
    if (type === 'bar' || type === 'hbar') {
      const k = stacked ? 1 : shown.length;
      const pad = Math.min(band * 0.22, 18);
      const groupW = band - pad * 2;
      const gap = k > 1 ? Math.min(4, groupW * 0.08) : 0;
      let barW = (groupW - gap * (k - 1)) / k;
      const maxBar = horizontal ? 26 : 64;
      if (barW > maxBar) barW = maxBar;
      const used = barW * k + gap * (k - 1);
      const valueFits = !stacked && shown.length === 1 && (horizontal ? true : barW >= Math.max(...shown[0].values.map((v) => measure(fmt(v)))) - 2);
      const writeValues = showValues(valueFits);
      out.push('<g class="chart-bars">');
      for (let i = 0; i < n; i++) {
        const groupStart = (horizontal ? top : left) + band * i + (band - used) / 2;
        let pos = 0, neg = 0;
        // the outermost piece of a stack gets the rounded end
        const lastPos = stacked ? [...shown].reverse().find((s) => (s.values[i] || 0) > 0) : null;
        const lastNeg = stacked ? [...shown].reverse().find((s) => (s.values[i] || 0) < 0) : null;
        shown.forEach((s, j) => {
          const v = s.values[i];
          if (v == null) return;
          let a, b;
          if (stacked) { if (v >= 0) { a = pos; b = pos + v; pos = b; } else { a = neg; b = neg + v; neg = b; } }
          else { a = 0; b = v; }
          const p1 = vScale(Math.max(lo, Math.min(hi, a))), p2 = vScale(Math.max(lo, Math.min(hi, b)));
          const offset = stacked ? 0 : j * (barW + gap);
          const rounded = !stacked || s === lastPos || s === lastNeg;
          const r = rounded ? Math.min(radius, barW / 3) : 0;
          let d;
          if (horizontal) {
            const y = groupStart + offset;
            d = barPath(Math.min(p1, p2), y, Math.abs(p2 - p1), barW, r, v >= 0 ? 'right' : 'left');
          } else {
            const x = groupStart + offset;
            d = barPath(x, Math.min(p1, p2), barW, Math.abs(p2 - p1), r, v >= 0 ? 'up' : 'down');
          }
          out.push(`<path class="chart-bar ${colorClass(s.index)}${v < 0 ? ' chart-neg' : ''}" d="${d}" data-tip="${esc(stacked || shown.length > 1 ? `${cfg.labels[i]}\n${s.name}: ${fmt(v)}` : `${cfg.labels[i]}: ${fmt(v)}`)}"/>`);
          if (writeValues && !stacked) {
            const label = esc(fmt(v));
            if (horizontal) {
              const x = v >= 0 ? Math.max(p1, p2) + 6 : Math.min(p1, p2) - 6;
              out.push(`<text class="chart-value" x="${f(x)}" y="${f(groupStart + offset + barW / 2)}" dy=".34em" text-anchor="${v >= 0 ? 'start' : 'end'}">${label}</text>`);
            } else {
              const y = v >= 0 ? Math.min(p1, p2) - 6 : Math.max(p1, p2) + 14;
              out.push(`<text class="chart-value" x="${f(groupStart + offset + barW / 2)}" y="${f(y)}" text-anchor="middle">${label}</text>`);
            }
          }
        });
      }
      out.push('</g>');
    }

    // ----- lines and areas
    if (type === 'line' || type === 'area' || spark) {
      const dots = cfg.dots != null ? cfg.dots : (type === 'line' && n <= 24);
      const base = stacked ? new Array(n).fill(0) : null;
      const defs = [], areas = [], lines = [], points = [];
      shown.forEach((s) => {
        const cls = colorClass(s.index);
        // a gap (empty value) breaks the line
        const segments = [];
        let seg = [];
        for (let i = 0; i < n; i++) {
          let v = s.values[i];
          if (v == null) { if (seg.length) segments.push(seg); seg = []; continue; }
          const b0 = stacked ? base[i] : 0;
          if (stacked) { v = base[i] + v; base[i] = v; }
          seg.push({ x: catPos(i), y: vScale(Math.max(lo, Math.min(hi, v))), b: vScale(Math.max(lo, Math.min(hi, stacked ? b0 : Math.max(lo, Math.min(hi, 0))))), i, raw: s.values[i] });
        }
        if (seg.length) segments.push(seg);
        if (type === 'area' || spark) {
          const gid = `${id}-g${s.index}`;
          defs.push(`<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="chart-stop ${cls}" stop-opacity="${spark ? '.28' : '.38'}"/><stop offset="1" class="chart-stop ${cls}" stop-opacity="0"/></linearGradient>`);
          for (const sg of segments) {
            const top = linePath(sg.map((p) => [p.x, p.y]), cfg.straight);
            const back = stacked
              ? linePath(sg.slice().reverse().map((p) => [p.x, p.b]), cfg.straight).replace(/^M/, 'L')
              : `L${f(sg[sg.length - 1].x)} ${f(zero)}L${f(sg[0].x)} ${f(zero)}`;
            areas.push(`<path class="chart-area" fill="url(#${gid})" d="${top}${back}Z"/>`);
          }
        }
        for (const sg of segments) lines.push(`<path class="chart-line ${cls}" pathLength="1" d="${linePath(sg.map((p) => [p.x, p.y]), cfg.straight)}"/>`);
        if (dots) for (const sg of segments) for (const p of sg) points.push(`<circle class="chart-dot ${cls}" cx="${f(p.x)}" cy="${f(p.y)}" r="3.5"/>`);
        if (spark && segments.length) { const p = segments[segments.length - 1].slice(-1)[0]; points.push(`<circle class="chart-dot chart-end ${cls}" cx="${f(p.x)}" cy="${f(p.y)}" r="3"/>`); }
      });
      if (defs.length) out.push(`<defs>${defs.join('')}</defs>`);
      out.push(`<g class="chart-areas">${areas.join('')}</g><g class="chart-lines">${lines.join('')}</g><g class="chart-dots">${points.join('')}</g>`);
      // a strip per point, for the values on hover
      const strips = [];
      for (let i = 0; i < n; i++) {
        const x0 = i === 0 ? left : (catPos(i - 1) + catPos(i)) / 2;
        const x1 = i === n - 1 ? left + innerW : (catPos(i) + catPos(i + 1)) / 2;
        strips.push(`<rect class="chart-hit" x="${f(x0)}" y="${top}" width="${f(Math.max(1, x1 - x0))}" height="${f(innerH)}" data-tip="${esc(tipFor(i))}"/>`);
      }
      out.push(`<g class="chart-hits">${strips.join('')}</g>`);
    }

    // ----- goal line
    if (cfg.goal != null && cfg.goal >= lo && cfg.goal <= hi && !spark) {
      const p = f(vScale(cfg.goal));
      const label = esc(`${cfg.goalLabel} ${fmt(cfg.goal)}`);
      if (horizontal) {
        out.push(`<g class="chart-goal"><line x1="${p}" x2="${p}" y1="${top - 4}" y2="${f(top + innerH)}"/><text x="${p}" y="${top - 4}" dy="-.2em" text-anchor="middle">${label}</text></g>`);
      } else {
        out.push(`<g class="chart-goal"><line x1="${f(left)}" x2="${f(left + innerW)}" y1="${p}" y2="${p}"/><text x="${f(left + innerW)}" y="${p}" dy="-.45em" text-anchor="end">${label}</text></g>`);
      }
    }

    // ----- axis titles
    if (cfg.yTitle && !spark) {
      const cx = 8, cy = top + innerH / 2;
      out.push(`<text class="chart-axis-title" x="${cx}" y="${f(cy)}" text-anchor="middle" transform="rotate(-90 ${cx} ${f(cy)})" dy=".35em">${esc(cfg.yTitle)}</text>`);
    }
    if (cfg.xTitle && !spark) out.push(`<text class="chart-axis-title" x="${f(left + innerW / 2)}" y="${f(H - 4)}" text-anchor="middle">${esc(cfg.xTitle)}</text>`);

    return { svg: `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out.join('')}</svg>`, H };
  }

  // ------------------------------------------------------------------ pies

  function drawPie(fig, cfg, W, measure, fmt) {
    const s = cfg.series[0];
    const items = cfg.labels.map((label, i) => ({ label, v: s.values[i], i })).filter((x) => x.v != null && x.v > 0 && !(cfg.hidden || []).includes(x.i));
    const total = items.reduce((t, x) => t + x.v, 0) || 1;
    const S = Math.min(cfg.height || 220, Math.max(140, W - 8));
    const R = S / 2 - 6, cx = S / 2, cy = S / 2;
    const inner = cfg.type === 'donut' ? R * 0.6 : 0;
    const out = [`<g transform="translate(${f(cx)} ${f(cy)})">`];
    let angle = -Math.PI / 2;
    const pt = (r, a) => `${f(r * Math.cos(a))} ${f(r * Math.sin(a))}`;
    const writeValues = cfg.values == null ? cfg.type === 'pie' : cfg.values;
    const labels = [];
    for (const x of items) {
      const sweep = (x.v / total) * Math.PI * 2;
      const a0 = angle, a1 = angle + sweep, mid = angle + sweep / 2;
      angle = a1;
      const large = sweep > Math.PI ? 1 : 0;
      let d;
      if (items.length === 1) {
        d = inner
          ? `M${R} 0A${R} ${R} 0 1 1 ${-R} 0A${R} ${R} 0 1 1 ${R} 0ZM${f(inner)} 0A${f(inner)} ${f(inner)} 0 1 0 ${f(-inner)} 0A${f(inner)} ${f(inner)} 0 1 0 ${f(inner)} 0Z`
          : `M${R} 0A${R} ${R} 0 1 1 ${-R} 0A${R} ${R} 0 1 1 ${R} 0Z`;
      } else if (inner) {
        d = `M${pt(R, a0)}A${f(R)} ${f(R)} 0 ${large} 1 ${pt(R, a1)}L${pt(inner, a1)}A${f(inner)} ${f(inner)} 0 ${large} 0 ${pt(inner, a0)}Z`;
      } else {
        d = `M0 0L${pt(R, a0)}A${f(R)} ${f(R)} 0 ${large} 1 ${pt(R, a1)}Z`;
      }
      const pct = (x.v / total) * 100;
      out.push(`<path class="chart-slice ${colorClass(x.i)}" fill-rule="evenodd" d="${d}" data-mid="${mid.toFixed(3)}" data-tip="${esc(`${x.label}: ${fmt(x.v)} (${pct.toFixed(pct < 10 ? 1 : 0)}%)`)}"/>`);
      if (writeValues && sweep > 0.38) {
        const rr = inner ? (R + inner) / 2 : R * 0.64;
        labels.push(`<text class="chart-slice-label" x="${f(rr * Math.cos(mid))}" y="${f(rr * Math.sin(mid))}" dy=".35em" text-anchor="middle">${Math.round(pct)}%</text>`);
      }
    }
    out.push(labels.join(''));
    if (inner) {
      const center = cfg.center != null ? cfg.center : fmt(items.reduce((t, x) => t + x.v, 0), true);
      out.push(`<text class="chart-center" y="${cfg.center != null ? 0 : -4}" dy=".35em" text-anchor="middle">${esc(center)}</text>`);
      if (cfg.center == null) out.push(`<text class="chart-center-label" y="16" dy=".35em" text-anchor="middle">Total</text>`);
    }
    out.push('</g>');
    return { svg: `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" aria-hidden="true">${out.join('')}</svg>`, total, items };
  }

  // ------------------------------------------------------------------ legend, colours

  function legend(fig, cfg, fmt, pieTotal) {
    const box = fig.querySelector('.chart-legend');
    const pie = cfg.type === 'pie' || cfg.type === 'donut';
    const want = cfg.legend != null ? cfg.legend : (pie || cfg.series.length > 1);
    if (!want || cfg.type === 'spark') { box.replaceChildren(); box.hidden = true; return; }
    box.hidden = false;
    const hidden = cfg.hidden || [];
    const entries = pie
      ? cfg.labels.map((l, i) => ({ i, name: l, v: cfg.series[0].values[i] })).filter((e) => e.v != null && e.v > 0)
      : cfg.series.map((s, i) => ({ i, name: s.name }));
    const total = pie ? entries.filter((e) => !hidden.includes(e.i)).reduce((t, e) => t + e.v, 0) || 1 : 0;
    box.innerHTML = entries.map((e) => {
      const off = hidden.includes(e.i);
      const extra = pie ? `<span class="chart-legend-value">${esc(fmt(e.v))}${off ? '' : ` · ${((e.v / total) * 100).toFixed(0)}%`}</span>` : '';
      return `<button type="button" class="chart-legend-item${off ? ' is-off' : ''}" data-series="${e.i}" aria-pressed="${!off}"><span class="chart-swatch ${colorClass(e.i)}"></span><span class="chart-legend-name">${esc(e.name)}</span>${extra}</button>`;
    }).join('');
  }

  // colors="#e11d48, accent, teal": set on the figure as --chart-1 …
  function applyColors(fig, cfg) {
    if (!cfg.colors) return;
    cfg.colors.split(/\s*,\s*|\s+(?![^(]*\))/).filter(Boolean).slice(0, 8).forEach((c, i) => {
      const value = /^accent$/i.test(c) ? 'var(--accent)' : c;
      if (CSS.supports('color', value) || value.startsWith('var(')) fig.style.setProperty(`--chart-${i + 1}`, value);
      else warn(`colors: "${c}" is not a colour`);
    });
  }

  // ------------------------------------------------------------------ drawing

  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw(fig) {
    const plot = fig.querySelector('.chart-plot');
    if (!plot) return;
    let cfg = fig._chart;
    if (!cfg) {
      try { cfg = fig._chart = JSON.parse(fig.dataset.chart); } catch { return; }
      cfg.hidden = [];
      applyColors(fig, cfg);
    }
    const W = Math.floor(fig.querySelector('.chart-body').clientWidth);
    if (!W) return;   // hidden (a closed reveal, another tab): drawn when it shows
    if (fig._drawnAt === W && !fig._dirty) return;
    fig._drawnAt = W;
    fig._dirty = false;
    const measure = measurer(plot);
    const fmt = makeFormat(cfg);
    const pie = cfg.type === 'pie' || cfg.type === 'donut';
    const first = !fig._drawn;
    if (first && !reduced()) fig.classList.add('chart-enter');
    if (pie) {
      const r = drawPie(fig, cfg, W, measure, fmt);
      plot.innerHTML = r.svg;
      for (const p of plot.querySelectorAll('.chart-slice')) {
        const mid = parseFloat(p.dataset.mid);
        p.style.setProperty('--pop-x', `${f(Math.cos(mid) * 6)}px`);
        p.style.setProperty('--pop-y', `${f(Math.sin(mid) * 6)}px`);
      }
    } else {
      plot.innerHTML = drawCartesian(fig, cfg, W, measure, fmt).svg;
    }
    legend(fig, cfg, fmt);
    if (first) {
      fig._drawn = true;
      plot.querySelectorAll('.chart-bar, .chart-slice').forEach((el, i) => el.style.setProperty('--i', String(i)));
      if (fig.classList.contains('chart-enter')) seen.observe(fig);
    }
  }

  // the entrance plays once the chart scrolls into view
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      seen.unobserve(e.target);
      const fig = e.target;
      requestAnimationFrame(() => {
        fig.classList.add('chart-in');
        setTimeout(() => fig.classList.remove('chart-enter', 'chart-in'), 1600);
      });
    }
  }, { threshold: 0.25 });

  let frame = 0;
  const pending = new Set();
  const schedule = (fig) => {
    pending.add(fig);
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; for (const x of pending) draw(x); pending.clear(); });
  };
  const resized = new ResizeObserver((entries) => {
    for (const e of entries) { const fig = e.target.closest('.chart'); if (fig) schedule(fig); }
  });

  // the legend: a click hides or shows that series (or slice)
  document.addEventListener('click', (e) => {
    const item = e.target.closest && e.target.closest('.chart-legend-item');
    if (!item) return;
    const fig = item.closest('.chart');
    const cfg = fig && fig._chart;
    if (!cfg) return;
    const i = Number(item.dataset.series);
    const pie = cfg.type === 'pie' || cfg.type === 'donut';
    const count = pie ? cfg.labels.length : cfg.series.length;
    const hidden = new Set(cfg.hidden);
    if (hidden.has(i)) hidden.delete(i);
    else if (hidden.size < count - 1) hidden.add(i);   // one always stays
    cfg.hidden = [...hidden];
    fig._dirty = true;
    draw(fig);
    const again = fig.querySelector(`.chart-legend-item[data-series="${i}"]`);
    if (again) again.focus();
  });

  function setup(root) {
    for (const fig of root.querySelectorAll('.chart[data-chart]')) {
      resized.observe(fig.querySelector('.chart-body') || fig);
      draw(fig);
    }
  }

  document.addEventListener('mdview:documentchange', (e) => {
    resized.disconnect();
    setup(e.detail && e.detail.element ? e.detail.element.ownerDocument : document);
  });
  // a theme or light/dark change can change the font, so the labels' widths
  document.addEventListener('mdview:colorschemechange', () => {
    for (const fig of document.querySelectorAll('.chart[data-chart]')) { fig._dirty = true; schedule(fig); }
  });
  document.addEventListener('mdview:themechange', () => {
    const redraw = () => { for (const fig of document.querySelectorAll('.chart[data-chart]')) { fig._dirty = true; schedule(fig); } };
    redraw();
    if (MDView.themeReady) Promise.resolve(MDView.themeReady()).then(redraw);
  });

  MDView.chart = { parseData, parseNum, draw };
})(typeof window !== 'undefined' ? window : globalThis);
