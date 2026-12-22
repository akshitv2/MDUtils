/*
 * tags/mermaid.js: Mermaid diagrams (https://mermaid.js.org), from fenced code blocks.
 *
 *   ```mermaid
 *   flowchart LR
 *     A[Write] --> B{Review} -->|ok| C[Publish]
 *   ```
 *
 * Every diagram type Mermaid knows works: flowchart, sequenceDiagram, classDiagram,
 * stateDiagram-v2, erDiagram, gantt, pie, journey, gitGraph, mindmap, timeline, ...
 *
 * The Mermaid library is big, so it is loaded from the jsDelivr CDN only when a page has a
 * diagram, once, and needs a connection (like the Lucide icons). Diagrams take the
 * theme's colours and font, and are drawn again when the theme, the accent or light/dark
 * mode changes. Each has a "Source" button that shows its code (with the usual copy
 * button). A diagram with a mistake, or one that cannot be drawn because Mermaid could
 * not be loaded, shows its code with the reason above it.
 *
 * Front matter `beautiful-mermaid: true` (on the page, or in a website's index for every
 * page) draws the page's diagrams in a polished style, after the <flowchart> tag: boxes
 * as tinted cards with rounded corners and soft shadows, coloured by their shape
 * (steps in the accent, decisions amber, start and end green, data stores violet,
 * input/output teal), quieter arrows, labels in pills, dashed frames round subgraphs,
 * donut pies and a theme palette for pies, mindmaps, timelines and gantt charts. Each
 * theme sets the look through CSS variables (--mmd-*, see mermaid.css), and two more:
 *   --mermaid-look   classic, or handDrawn (Mermaid's sketched style; the Paper theme)
 *   --mermaid-curve  the arrows' curve: basis (smooth, default), linear, step, ...
 * A node with its own `style` or `classDef` colours keeps them.
 *
 * Markup: figure.mermaid-diagram (.is-loading, .is-error, .show-source, .is-beautiful,
 *                                  .is-hand-drawn)
 *           > .mermaid-toolbar > button.mermaid-toggle
 *           > .mermaid-view (the SVG; svg#mmdb-<n> when beautiful)
 *           > .mermaid-error  > .code-block (the source)
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || typeof document === 'undefined') return;

  // <html data-mermaid-url="vendor/mermaid/dist/mermaid.esm.min.mjs"> loads Mermaid from
  // elsewhere (relative to the page): the ES module build, with its chunks/ folder beside it.
  const custom = document.documentElement.dataset.mermaidUrl;
  const MERMAID_URL = custom ? new URL(custom, document.baseURI).href
    : 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
  let library = null;          // the import(), once
  let renderSeq = 0;           // a newer drawing pass makes older ones stop
  let uid = 0;
  let beautiful = false;       // the page's front matter asks for beautiful diagrams

  const BEAUTY_KEYS = ['beautiful-mermaid', 'beautiful_mermaid', 'beautifulmermaid', 'beautifulMermaid'];
  function wantsBeauty(meta) {
    const key = meta && BEAUTY_KEYS.find((k) => meta[k] != null);
    if (!key) return false;
    const value = String(meta[key]).trim().toLowerCase();
    if (/^(true|yes|on|1)$/.test(value)) return true;
    if (!/^(false|no|off|0|)$/.test(value)) warn(`front matter: ${key}: "${meta[key]}" is not true or false; diagrams stay plain.`);
    return false;
  }

  const warn = (msg) => console.warn(`[mdview] mermaid: ${msg}`);

  function load() {
    if (!library) {
      library = import(MERMAID_URL).then((m) => m.default || m).catch((err) => {
        library = null;   // try again on the next page
        throw err;
      });
    }
    return library;
  }

  // ------------------------------------------------------------------ the theme's colours

  // Mermaid reads plain colours only, so each theme colour (which may be a color-mix())
  // is painted onto a 1x1 canvas and read back as rgb().
  let canvas = null;
  function solid(css, fallback) {
    canvas = canvas || document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const probe = document.createElement('span');
    probe.style.color = css;
    probe.style.display = 'none';
    document.body.append(probe);
    const computed = getComputedStyle(probe).color;
    probe.remove();
    if (!computed) return fallback;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000';
    ctx.fillStyle = computed;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return a === 0 ? fallback : `rgb(${r}, ${g}, ${b})`;
  }

  function config() {
    const dark = document.documentElement.dataset.colorScheme === 'dark';
    const v = (name, fallback) => solid(`var(${name}, ${fallback})`, fallback);
    const font = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
    const surface = v('--surface', dark ? '#151b23' : '#ffffff');
    const text = v('--text', dark ? '#d5dde7' : '#1f2937');
    const accent = v('--accent', '#0ea5e9');
    const soft = solid(`color-mix(in srgb, var(--accent) ${dark ? 22 : 14}%, var(--surface))`, surface);
    const border = v('--border', dark ? '#2a3441' : '#e1e6ec');
    const muted = v('--muted', '#64748b');
    const hover = v('--hover', dark ? '#1e2630' : '#eceff3');
    return {
      startOnLoad: false,
      securityLevel: 'strict',
      suppressErrorRendering: true,
      theme: 'base',
      fontFamily: font,
      themeVariables: {
        darkMode: dark,
        fontFamily: font,
        fontSize: '15px',
        background: surface,
        primaryColor: soft,
        primaryTextColor: v('--heading', text),
        primaryBorderColor: accent,
        secondaryColor: hover,
        secondaryTextColor: text,
        secondaryBorderColor: border,
        tertiaryColor: surface,
        tertiaryTextColor: text,
        tertiaryBorderColor: border,
        lineColor: muted,
        textColor: text,
        mainBkg: soft,
        nodeBorder: accent,
        clusterBkg: hover,
        clusterBorder: border,
        titleColor: v('--heading', text),
        edgeLabelBackground: surface,
        noteBkgColor: solid('color-mix(in srgb, #facc15 18%, var(--surface))', surface),
        noteTextColor: text,
        noteBorderColor: solid('color-mix(in srgb, #facc15 60%, var(--surface))', border),
        actorBkg: soft,
        actorBorder: accent,
        actorTextColor: text,
        signalColor: text,
        signalTextColor: text,
        labelBoxBkgColor: soft,
        labelBoxBorderColor: accent,
        labelTextColor: text,
        loopTextColor: text,
        activationBkgColor: hover,
        activationBorderColor: accent,
        sequenceNumberColor: v('--on-accent', '#ffffff'),
      },
    };
  }

  // the theme's settings for beautiful diagrams (CSS custom properties on <html>)
  const themeProp = (name, fallback) =>
    (getComputedStyle(document.documentElement).getPropertyValue(name) || '').trim() || fallback;
  const LOOKS = ['classic', 'handDrawn'];
  const CURVES = ['basis', 'bumpX', 'bumpY', 'cardinal', 'catmullRom', 'linear', 'monotoneX', 'monotoneY', 'natural', 'step', 'stepAfter', 'stepBefore'];

  // Beautiful: the plain settings, plus roomier layouts, the theme's look, curve and
  // palette (--mmd-c1 ... --mmd-c8), and colours for the chart types the CSS cannot reach.
  function beautyConfig() {
    const c = config();
    const t = c.themeVariables;
    const dark = t.darkMode;
    const look = themeProp('--mermaid-look', 'classic');
    const curve = themeProp('--mermaid-curve', 'basis');
    const surface = t.background;
    const palette = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => solid(`var(--mmd-c${i}, var(--accent))`, t.primaryBorderColor));
    const tints = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => solid(`color-mix(in srgb, var(--mmd-c${i}, var(--accent)) ${dark ? 26 : 16}%, var(--surface))`, surface));
    const onAccent = solid('var(--on-accent, #fff)', '#ffffff');
    const edge = solid('var(--mmd-edge, var(--muted))', t.lineColor);

    c.look = LOOKS.includes(look) ? look : 'classic';
    c.handDrawnSeed = 7;   // the same sketch every time
    Object.assign(t, {
      fontSize: '14px',
      lineColor: edge,
      // pie: the palette, slices parted by the page's colour
      pieStrokeColor: solid('var(--mmd-canvas, var(--surface))', surface),   // slices parted by the canvas
      pieStrokeWidth: '2px',
      pieOuterStrokeWidth: '0px',
      pieOpacity: '1',
      pieSectionTextColor: onAccent,
      pieSectionTextSize: '13px',
      pieTitleTextSize: '17px',
      pieTitleTextColor: t.titleColor,
      pieLegendTextColor: t.textColor,
      pieLegendTextSize: '13px',
      // gantt: bars in the accent, done ones quieter, sections in bands
      taskBkgColor: palette[0],
      taskBorderColor: palette[0],
      taskTextColor: onAccent,
      taskTextLightColor: onAccent,
      taskTextOutsideColor: t.textColor,
      taskTextDarkColor: t.titleColor,
      // sequence: numbered steps in accent discs
      signalColor: t.primaryBorderColor,
      sequenceNumberColor: onAccent,
      activeTaskBkgColor: tints[0],
      activeTaskBorderColor: palette[0],
      doneTaskBkgColor: solid('color-mix(in srgb, var(--muted) 35%, var(--surface))', t.secondaryColor),
      doneTaskBorderColor: solid('color-mix(in srgb, var(--muted) 35%, var(--surface))', t.secondaryColor),
      critBkgColor: solid('var(--mmd-crit, #ef4444)', '#ef4444'),
      critBorderColor: solid('var(--mmd-crit, #ef4444)', '#ef4444'),
      sectionBkgColor: solid('color-mix(in srgb, var(--muted) 7%, var(--surface))', surface),
      sectionBkgColor2: solid('color-mix(in srgb, var(--muted) 7%, var(--surface))', surface),
      altSectionBkgColor: surface,
      gridColor: t.secondaryBorderColor,
      todayLineColor: solid('var(--mmd-crit, #ef4444)', '#ef4444'),
    });
    palette.forEach((col, i) => {
      t[`pie${i + 1}`] = col;
      t[`git${i}`] = col;
      // mindmap and timeline sections: soft tints with dark text; their lines in the colour
      t[`cScale${i}`] = tints[i];
      t[`cScaleLabel${i}`] = t.titleColor;
      t[`cScalePeer${i}`] = col;
    });
    c.flowchart = { curve: CURVES.includes(curve) ? curve : 'basis', padding: 18, nodeSpacing: 46, rankSpacing: 58, diagramPadding: 12, htmlLabels: true };
    c.state = { padding: 14, nodeSpacing: 46, rankSpacing: 56 };
    c.class = { padding: 14, nodeSpacing: 46, rankSpacing: 56 };
    c.er = { diagramPadding: 16, entityPadding: 18, minEntityWidth: 110, minEntityHeight: 70 };
    c.sequence = { mirrorActors: false, actorMargin: 64, boxMargin: 12, boxTextMargin: 6, noteMargin: 14, messageMargin: 42, diagramMarginX: 16, diagramMarginY: 14, height: 46, width: 140 };
    c.gantt = { barHeight: 26, barGap: 8, topPadding: 56, fontSize: 12, sectionFontSize: 13, gridLineStartPadding: 40, leftPadding: 96 };
    c.pie = { textPosition: 0.74 };
    c.mindmap = { padding: 14 };
    return c;
  }

  // ------------------------------------------------------------------ beautiful: after drawing

  // A flowchart node's shape, from its definition in the source: A{x} is a decision,
  // A([x]) and A((x)) start or end, A[(x)] a data store, A[/x/] A[[x]] A>x] input/output.
  const OPENERS = /(?:^|[\s;&>|-])([A-Za-z0-9_][\w-]*)(\(\(\(|\(\(|\(\[|\[\(|\[\[|\{\{|\{|\[\/|\[\\|>|\(|\[)/g;
  const TONE_OF = {
    '(((': 'terminal', '((': 'terminal', '([': 'terminal', '[(': 'data', '[[': 'io',
    '{{': 'decision', '{': 'decision', '[/': 'io', '[\\': 'io', '>': 'io', '(': 'step', '[': 'step',
  };
  function flowShapes(source) {
    const tones = new Map();
    for (const line of source.split('\n')) {
      const code = line.replace(/%%.*$/, '');
      let m;
      OPENERS.lastIndex = 0;
      while ((m = OPENERS.exec(code))) if (!tones.has(m[1])) tones.set(m[1], TONE_OF[m[2]]);
    }
    return tones;
  }

  // Marks each node with its tone (mmd-step, mmd-decision, mmd-terminal, mmd-data,
  // mmd-io) for the theme's CSS, and turns a pie into a donut.
  function beautify(svg, source) {
    const kind = svg.getAttribute('aria-roledescription') || '';
    const tones = /flowchart/.test(kind) ? flowShapes(source) : null;
    const prefix = `${svg.id}-flowchart-`;
    for (const node of svg.querySelectorAll('g.node, g.rough-node')) {
      let tone = null;
      if (tones && node.id.startsWith(prefix)) tone = tones.get(node.id.slice(prefix.length).replace(/-\d+$/, ''));
      if (!tone) {
        if (node.querySelector(':scope > polygon')) tone = 'decision';
        else if (node.querySelector(':scope > circle.label-container, :scope > circle.basic')) tone = 'terminal';
      }
      node.classList.add(`mmd-${tone || 'step'}`);
    }
    // the hole goes over the slices and under their percentages
    const outer = svg.querySelector('circle.pieOuterCircle');
    const slices = svg.querySelectorAll('path.pieCircle');
    if (outer && slices.length) {
      const hole = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      hole.setAttribute('class', 'mmd-donut-hole');
      hole.setAttribute('r', String(parseFloat(outer.getAttribute('r')) * 0.52));
      ['cx', 'cy', 'transform'].forEach((a) => outer.hasAttribute(a) && hole.setAttribute(a, outer.getAttribute(a)));
      slices[slices.length - 1].after(hole);
    }
  }

  // ------------------------------------------------------------------ the diagrams

  const SOURCE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/></svg>';
  const DIAGRAM_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M6.5 10v4a2 2 0 0 0 2 2H14"/></svg>';

  // Turns each ```mermaid code block (already given its header by js/app.js) into a figure.
  function wrap(block) {
    const code = block.querySelector('pre code, pre');
    const figure = document.createElement('figure');
    figure.className = 'mermaid-diagram is-loading';
    figure.dataset.source = code ? code.textContent : '';
    figure.innerHTML =
      '<div class="mermaid-toolbar"><button class="mermaid-toggle" type="button" aria-pressed="false">' +
      `${SOURCE_ICON}<span>Source</span></button></div>` +
      '<div class="mermaid-view" role="img" aria-label="Diagram"></div>' +
      '<p class="mermaid-error" role="alert"></p>';
    block.replaceWith(figure);
    figure.append(block);
    return figure;
  }

  function fail(figure, message) {
    figure.classList.remove('is-loading');
    figure.classList.add('is-error');
    figure.querySelector('.mermaid-error').textContent = message;
    figure.querySelector('.mermaid-view').replaceChildren();
  }

  async function draw(figures) {
    if (!figures.length) return;
    const seq = ++renderSeq;
    let mermaid;
    try {
      mermaid = await load();
    } catch (err) {
      warn(`could not load the library (offline?): ${err.message || err}`);
      for (const f of figures) fail(f, 'The diagram could not be drawn: Mermaid could not be loaded (offline?). Its source:');
      return;
    }
    if (seq !== renderSeq) return;
    if (MDView.themeReady) await MDView.themeReady();   // the new theme's colours, not the old
    if (seq !== renderSeq) return;
    const beauty = beautiful;
    const settings = beauty ? beautyConfig() : config();
    if (beauty) {
      // gantt charts are drawn at a set width and then scaled to fit: draw them at the
      // page's width, so their text keeps its size
      const view = figures.find((f) => f.isConnected)?.querySelector('.mermaid-view');
      if (view && view.clientWidth) settings.gantt.useWidth = Math.max(420, view.clientWidth - 48);
    }
    mermaid.initialize(settings);
    for (const figure of figures) {
      if (!figure.isConnected) continue;
      figure.classList.toggle('is-beautiful', beauty);
      figure.classList.toggle('is-hand-drawn', beauty && settings.look === 'handDrawn');
      // beautiful diagrams are styled by their id (mermaid.css), also while Mermaid
      // measures their labels, so the boxes fit the styled text
      const id = beauty ? `mmdb-${++uid}` : `mermaid-svg-${++uid}`;
      try {
        const { svg, bindFunctions } = await mermaid.render(id, figure.dataset.source);
        if (seq !== renderSeq) return;
        const view = figure.querySelector('.mermaid-view');
        view.innerHTML = svg;
        if (bindFunctions) bindFunctions(view);
        if (beauty && view.firstElementChild) beautify(view.firstElementChild, figure.dataset.source);
        const title = view.querySelector('svg title, svg [aria-roledescription]');
        view.setAttribute('aria-label', (title && (title.textContent || title.getAttribute('aria-roledescription'))) || 'Diagram');
        figure.classList.remove('is-loading', 'is-error');
      } catch (err) {
        document.getElementById(id)?.remove();
        document.getElementById(`d${id}`)?.remove();
        // "Parse error on line 3:\n<code>\n----^\nExpecting 'X', got 'Y'" -> its first and last lines
        const lines = String((err && (err.message || err.str)) || err).split('\n').map((l) => l.trim()).filter(Boolean);
        const reason = lines.length > 2 ? `${lines[0]} ${lines[lines.length - 1]}` : lines.join(' ');
        warn(reason);
        fail(figure, `This diagram has a mistake: ${reason}`);
      }
    }
  }

  const figuresOnPage = () => [...document.querySelectorAll('.mermaid-diagram')];

  document.addEventListener('mdview:documentchange', (e) => {
    beautiful = wantsBeauty((e.detail && e.detail.meta) || MDView.meta);
    const blocks = document.querySelectorAll('.code-block[data-lang="mermaid"]');
    draw([...blocks].filter((b) => !b.closest('.mermaid-diagram')).map(wrap));
  });

  // new colours: draw everything again
  let redraw = null;
  const again = () => {
    clearTimeout(redraw);
    redraw = setTimeout(() => draw(figuresOnPage().filter((f) => !f.classList.contains('is-error') || f.querySelector('.mermaid-view').childElementCount)), 60);
  };
  document.addEventListener('mdview:themechange', again);
  document.addEventListener('mdview:colorschemechange', again);

  // Source <-> Diagram
  document.addEventListener('click', (e) => {
    const button = e.target.closest && e.target.closest('.mermaid-toggle');
    if (!button) return;
    const figure = button.closest('.mermaid-diagram');
    const on = figure.classList.toggle('show-source');
    button.setAttribute('aria-pressed', String(on));
    button.innerHTML = `${on ? DIAGRAM_ICON : SOURCE_ICON}<span>${on ? 'Diagram' : 'Source'}</span>`;
  });

  MDView.mermaid = { redraw: () => draw(figuresOnPage()), url: MERMAID_URL };

  if (MDView.addStylesheet && document.currentScript) {
    MDView.addStylesheet('mermaid.css', document.currentScript.src);
  }
})(typeof window !== 'undefined' ? window : globalThis);
