/*
 * scenery.js: a landscape behind the slides of a slideshow, one long picture that the deck
 * travels along.
 *
 *   ---
 *   slideshow: true
 *   scenery: snow, python        the scene, then what else it should have
 *   scenery-time: dawn to night  the time of day, from the first slide to the last (or one
 *                                time for all of them)
 *   ---
 *
 *   <slide landmark="lighthouse" side="left" />
 *
 * A scene is drawn on canvases that lie under the slides, and one over them for what passes
 * in front of the text. Slides without a background of their own show it. Dark mode has the
 * same landscape by night. The scenes, with their words and landmarks, are in files of their
 * own: js/scenery-snow.js.
 *
 * It costs little: the land is drawn again only while the deck moves, and what always moves
 * (snow, a flag) at half the screen's rate while the deck is still. With reduced motion,
 * nothing moves by itself. Printing gives each slide its own part of the picture.
 *
 *   MDView.scenery.add(name, make)
 *       make({ slides, stage, words, hours }) returns the scene:
 *         layout(view)      measures and plans; again after a change of size
 *         changed(view)     has something it stands on moved since? (then layout again)
 *         isLight(i)        is the sky at slide i light enough for dark text?
 *         skyMoves(view)    does the sky need drawing although the deck is still?
 *         sky, land, live, front (c, view)   draw a layer, from far to near
 *       hours: { from, to } on the clock, to may be past 24
 *       view: { w, h, pos (in slides, 2.3), speed (slides a second), time (seconds), dt,
 *         dark, still (nothing may move by itself), paper (being printed) }
 *   MDView.scenery.start(doc, stage, slides, meta)   for js/slideshow.js; null if meta asks
 *       for no scenery, else { at(pos), isLight(i), resize(), print(size | null), stop() }
 *
 * On the page: #doc > .scenery (its canvases) + .slides + canvas.scenery-front. html has
 * .has-scenery, and data-sky="light|dark" for what lies on the sky, such as the header.
 * Styled by js/scenery.css.
 */
(function () {
  'use strict';

  const MDView = window.MDView = window.MDView || {};
  const root = document.documentElement;
  const warn = (message) => console.warn(`[mdview] scenery: ${message}`);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  const scenes = new Map();
  const add = (name, make) => scenes.set(name, make);

  const TIMES = { night: 0, dawn: 6, sunrise: 6, morning: 9, noon: 12, day: 12, afternoon: 15.5, evening: 17.4, dusk: 19, sunset: 19 };

  // "dawn to night" -> { from: 6, to: 24 }
  function readHours(value) {
    const words = String(value || 'dawn to night').toLowerCase().split(/\s*(?:\bto\b|-|–|,)\s*/).filter(Boolean);
    const hours = words.map((w) => TIMES[w]);
    if (!hours.length || hours.length > 2 || hours.includes(undefined)) {
      warn(`scenery-time: "${value}" should be one or two of ${Object.keys(TIMES).join(', ')}; ignoring it.`);
      return { from: 6, to: 24 };
    }
    const [from, to = from] = hours;
    return { from, to: to < from ? to + 24 : to };
  }

  function readScene(meta) {
    const [name, ...words] = String(meta.scenery || '').toLowerCase().split(/[\s,]+/).filter(Boolean);
    if (!name || ['none', 'false', 'off', 'no'].includes(name)) return null;
    if (!scenes.has(name)) { warn(`"${name}" is not a scene; there is ${[...scenes.keys()].join(', ')}.`); return null; }
    return { make: scenes.get(name), words: new Set(words) };
  }

  const MOST_PIXELS = 5e6;     // a canvas larger than this is drawn a little coarser

  function start(doc, stage, slides, meta) {
    const asked = readScene(meta);
    if (!asked) return null;
    const scene = asked.make({ slides, stage, words: asked.words, hours: readHours(meta['scenery-time']) });

    const box = document.createElement('div');
    box.className = 'scenery';
    box.setAttribute('aria-hidden', 'true');
    const layers = ['sky', 'land', 'live', 'front'].map((name) => {
      const canvas = document.createElement('canvas');
      canvas.className = `scenery-${name}`;
      if (name !== 'front') box.append(canvas);
      return { name, canvas, c: canvas.getContext('2d'), scale: 1 };
    });
    const front = layers[3].canvas;
    front.setAttribute('aria-hidden', 'true');
    stage.before(box);
    stage.after(front);
    root.classList.add('has-scenery');

    const view = { w: 0, h: 0, pos: 0, speed: 0, time: 0, dt: 0, dark: false, still: still.matches, paper: false };
    let request = 0;
    let last = 0;
    let odd = false;
    let drawn = NaN;        // the pos the land was last drawn at
    let checked = 0;

    function resize() {
      const w = doc.clientWidth;
      const h = doc.clientHeight;
      if (!w || !h) return;
      const fine = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MOST_PIXELS / (w * h)));
      for (const layer of layers) {
        layer.scale = layer.name === 'sky' ? Math.min(1, fine) : fine;
        const [cw, ch] = [Math.round(w * layer.scale), Math.round(h * layer.scale)];
        if (layer.canvas.width !== cw || layer.canvas.height !== ch) { layer.canvas.width = cw; layer.canvas.height = ch; }
      }
      view.w = w;
      view.h = h;
      plan();
    }

    function plan() {
      view.dark = root.dataset.colorScheme === 'dark';
      scene.layout(view);
      drawn = NaN;
      wake();
    }

    function draw(layer) {
      layer.c.setTransform(1, 0, 0, 1, 0, 0);
      layer.c.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
      layer.c.scale(layer.scale, layer.scale);
      scene[layer.name](layer.c, view);
    }

    function frame(now) {
      request = 0;
      if (!view.w) return;
      const moved = view.pos !== drawn;
      odd = !odd;
      if (moved || odd || view.still) {
        view.dt = last ? Math.min(0.06, (now - last) / 1000) : 0.016;
        last = now;
        view.time += view.dt;
        const speed = Number.isNaN(drawn) ? 0 : (view.pos - drawn) / view.dt;
        view.speed += (speed - view.speed) * Math.min(1, view.dt * 9);
        if (now - checked > 400) {
          checked = now;
          if (scene.changed(view)) scene.layout(view);
        }
        if (moved || (!view.still && scene.skyMoves(view))) draw(layers[0]);
        if (moved) draw(layers[1]);
        draw(layers[2]);
        draw(layers[3]);
        drawn = view.pos;
      }
      if (!view.still) wake();
    }
    function wake() {
      if (!request) request = requestAnimationFrame(frame);
    }

    function at(pos) {
      if (pos === view.pos && !Number.isNaN(drawn)) return;
      view.pos = pos;
      root.dataset.sky = scene.isLight(Math.round(pos)) ? 'light' : 'dark';
      wake();
    }

    // Printed, each slide carries its own part of the picture. size: null once it is over.
    function print(size) {
      for (const el of stage.querySelectorAll('.scenery-paper')) el.remove();
      if (!size) { resize(); return; }
      const paper = { ...view, w: size.width, h: size.height, speed: 0, still: true, paper: true };
      scene.layout(paper);
      slides.forEach((slide, i) => {
        const canvas = document.createElement('canvas');
        canvas.className = 'scenery-paper';
        canvas.width = size.width;
        canvas.height = size.height;
        const c = canvas.getContext('2d');
        paper.pos = i;
        for (const name of ['sky', 'land', 'live', 'front']) scene[name](c, paper);
        slide.prepend(canvas);
      });
    }

    const onStill = () => { view.still = still.matches; plan(); };
    const onLook = () => { Promise.resolve(MDView.themeReady && MDView.themeReady()).then(() => { if (box.isConnected) { plan(); at(view.pos); setSky(); } }); };
    const setSky = () => { root.dataset.sky = scene.isLight(Math.round(view.pos)) ? 'light' : 'dark'; };
    still.addEventListener('change', onStill);
    document.addEventListener('mdview:colorschemechange', onLook);
    document.addEventListener('mdview:themechange', onLook);
    if (document.fonts) document.fonts.addEventListener('loadingdone', plan);
    resize();
    setSky();

    return {
      at,
      print,
      resize,
      isLight(i) {
        if (view.dark !== (root.dataset.colorScheme === 'dark')) plan();   // the scheme has just changed
        return scene.isLight(i);
      },
      stop() {
        cancelAnimationFrame(request);
        still.removeEventListener('change', onStill);
        document.removeEventListener('mdview:colorschemechange', onLook);
        document.removeEventListener('mdview:themechange', onLook);
        if (document.fonts) document.fonts.removeEventListener('loadingdone', plan);
        box.remove();
        front.remove();
        root.classList.remove('has-scenery');
        delete root.dataset.sky;
      },
    };
  }

  MDView.scenery = { add, start };

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('scenery.css', document.currentScript.src);
})();
