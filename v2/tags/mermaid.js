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
 * Markup: figure.mermaid-diagram (.is-loading, .is-error, .show-source)
 *           > .mermaid-toolbar > button.mermaid-toggle
 *           > .mermaid-view (the SVG)  > .mermaid-error  > .code-block (the source)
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
    mermaid.initialize(config());
    for (const figure of figures) {
      if (!figure.isConnected) continue;
      const id = `mermaid-svg-${++uid}`;
      try {
        const { svg, bindFunctions } = await mermaid.render(id, figure.dataset.source);
        if (seq !== renderSeq) return;
        const view = figure.querySelector('.mermaid-view');
        view.innerHTML = svg;
        if (bindFunctions) bindFunctions(view);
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

  document.addEventListener('mdview:documentchange', () => {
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
