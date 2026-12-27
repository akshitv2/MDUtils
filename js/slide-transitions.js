/*
 * slide-transitions.js: how one slide gives way to the next (js/slideshow.js).
 *
 *   slide       the next slide pushes in from the side (the default)
 *   fade        one slide fades into the other
 *   wipe        a soft edge moves across, with the next slide behind it
 *   page-turn   the page folds over from its lower corner, like a book's
 *   flip        the page swings up round its top edge, like a wall calendar's
 *   dissolve    fine grains of the next slide come through, at random
 *   datamosh    a video that lost its keyframe: blocks of the old picture are dragged along
 *               and smeared, the new one breaks through, then it snaps clean
 *   none        the next slide is simply there
 *
 * The transition belongs to the later one of the two slides: going back plays the same one
 * the other way round. Nothing here needs a picture of a slide: both are on the page, and
 * each shows only in its own part of the stage (clip-path, mask), so the theme's page
 * behind them never moves and slides without a background work like the others.
 *
 *   MDView.slideTransitions.read(value)       the name a document gives, or undefined
 *   MDView.slideTransitions.prepare(names)    loads what those need, ahead of time
 *   MDView.slideTransitions.play(name, { stage, from, to, forward, paper, done })
 *       starts it; paper is the colour of the page's back. Returns a function that ends it
 *       at once. done() is called when it is over, either way.
 *
 * To add one: an entry in TYPES, whose make(scene) returns { frame(t), end() }. t goes from
 * 0 to 1; frame draws that moment, and end removes every style it has set. scene has stage,
 * from, to, forward, paper, width and height, and early and late: the same two slides in
 * the document's order. Styled by js/slideshow.css (.is-moving, .is-changing).
 */
(function () {
  'use strict';

  const MDView = window.MDView = window.MDView || {};

  const TYPES = {
    slide: { ms: 350 },                                   // slideshow.css: .slide.is-moving
    fade: { ms: 450, make: fade },
    wipe: { ms: 600, make: wipe },
    'page-turn': { ms: 850, make: pageTurn },
    flip: { ms: 750, make: flip },
    dissolve: { ms: 700, make: dissolve },
    datamosh: { ms: 1150, make: datamosh },
    none: { ms: 0 },
  };

  const SLOWEST = 50;   // ms: a frame that takes longer counts as this

  // "page turn", "Page-Turn" and "pageturn" are all page-turn
  const plain = (s) => String(s).toLowerCase().replace(/[\s_-]+/g, '');
  const NAMES = new Map(Object.keys(TYPES).map((name) => [plain(name), name]));

  function read(value) {
    if (value == null || !String(value).trim()) return undefined;
    const name = NAMES.get(plain(value));
    if (!name) console.warn(`[mdview] slideshow: transition "${value}" is not one of ${Object.keys(TYPES).join(', ')}; ignoring it.`);
    return name;
  }

  function prepare(names) {
    if (names.includes('dissolve')) grain();
  }

  function play(name, { stage, from, to, forward, paper, done }) {
    const type = TYPES[name];
    const css = type.make ? 'is-changing' : 'is-moving';
    let request = 0;
    let first = 0;
    let last = 0;
    let spent = 0;
    let act = null;

    const end = () => {
      cancelAnimationFrame(request);
      if (act) act.end();
      from.classList.remove(css);
      to.classList.remove(css);
      delete stage.dataset.moving;
      done();
    };

    to.getBoundingClientRect();   // where it starts from, before a CSS transition is on
    stage.dataset.moving = name;
    from.classList.add(css);
    to.classList.add(css);
    if (type.make) {
      const [early, late] = forward ? [from, to] : [to, from];
      act = type.make({ stage, from, to, early, late, forward, paper, ms: type.ms, width: stage.clientWidth, height: stage.clientHeight });
      act.frame(0);
    }
    // The clock starts with the first frame and waits for slow ones (the first time a slide
    // is drawn takes longer), so nothing is skipped. On a computer too slow for it, it is
    // over after twice its time all the same.
    const tick = (now) => {
      if (last) spent += Math.min(now - last, SLOWEST);
      else first = now;
      last = now;
      if (spent >= type.ms || now - first > 2 * type.ms) { end(); return; }
      if (act) act.frame(spent / type.ms);
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return end;
  }

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  // t's way from a to b, as 0 to 1
  const during = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

  // ------------------------------------------------------------------ fade

  function fade({ from, to, ms }) {
    const run = (el, a, b) => el.animate([{ opacity: a }, { opacity: b }], { duration: ms, easing: 'ease-in-out', fill: 'both' });
    const runs = [run(from, 1, 0), run(to, 0, 1)];
    return { frame() {}, end() { runs.forEach((r) => r.cancel()); } };
  }

  // ------------------------------------------------------------------ wipe

  // Forward the edge goes from right to left, as the slides do. The two masks add up to one
  // at every point of it.
  function wipe({ early, late, forward, width }) {
    const soft = clamp(width * 0.09, 30, 140);
    return {
      frame(t) {
        const x = mix(width + soft, -soft, smooth(forward ? t : 1 - t));
        const mask = (left, right) => `linear-gradient(90deg, ${left} ${(x - soft / 2).toFixed(1)}px, ${right} ${(x + soft / 2).toFixed(1)}px)`;
        early.style.webkitMaskImage = mask('#000', 'transparent');
        late.style.webkitMaskImage = mask('transparent', '#000');
      },
      end() {
        early.style.webkitMaskImage = '';
        late.style.webkitMaskImage = '';
      },
    };
  }

  // ------------------------------------------------------------------ dissolve

  // The grains are dealt at random over LAYERS pictures of one tile. A slide is masked with
  // those of its grains that show; the other slide with the rest.
  const CELL = 6;       // px, or as near as whole pixels of the screen allow
  const ACROSS = 40;    // grains to a side of the tile
  const LAYERS = 14;
  let grains = null;    // { density, tile: its size, pictures }

  function grain() {
    const density = window.devicePixelRatio || 1;
    if (grains && grains.density === density) return grains;
    const cell = Math.max(1, Math.round(CELL * density));
    const cells = Array.from({ length: ACROSS * ACROSS }, (_, i) => i);
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = ACROSS * cell;
    const g = canvas.getContext('2d');
    const pictures = Array.from({ length: LAYERS }, (_, k) => {
      g.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = k; i < cells.length; i += LAYERS) {
        g.fillRect((cells[i] % ACROSS) * cell, Math.floor(cells[i] / ACROSS) * cell, cell, cell);
      }
      const picture = new Image();   // kept, so it is loaded when a mask first uses it
      picture.src = canvas.toDataURL();
      return picture;
    });
    grains = { density, tile: `${ACROSS * cell / density}px ${ACROSS * cell / density}px`, pictures };
    return grains;
  }

  function dissolve({ from, to }) {
    const { tile, pictures } = grain();
    const images = pictures.map((p) => `url("${p.src}")`).join(', ');
    for (const el of [from, to]) el.style.webkitMaskImage = images;
    let shown = -1;
    return {
      frame(t) {
        const n = Math.round(t * LAYERS);
        if (n === shown) return;
        shown = n;
        const sizes = (on) => pictures.map((_, k) => (on(k) ? tile : '0 0')).join(', ');
        to.style.webkitMaskSize = sizes((k) => k < n);
        from.style.webkitMaskSize = sizes((k) => k >= n);
      },
      end() {
        for (const el of [from, to]) { el.style.webkitMaskImage = ''; el.style.webkitMaskSize = ''; }
      },
    };
  }

  // ------------------------------------------------------------------ page turn

  // The page is folded along a straight line that moves from the lower right corner to the
  // left edge, where the book is bound. n is the direction across the line; the points of
  // the page with n·p > c are the ones turned over. The later slide shows there, the
  // earlier one on the other side, and the turned part, mirrored in the line, lies on it.
  const TILT = 0.42;    // the fold's lean at the start, in radians

  // the part of a polygon on one side of the line (side: 1 where n·p > c, -1 the other)
  function cut(points, n, c, side) {
    const far = (p) => side * (p[0] * n[0] + p[1] * n[1] - c);
    const out = [];
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      const a = far(p);
      const b = far(q);
      if (a >= 0) out.push(p);
      if ((a > 0 && b < 0) || (a < 0 && b > 0)) out.push([mix(p[0], q[0], a / (a - b)), mix(p[1], q[1], a / (a - b))]);
    });
    return out;
  }
  const polygon = (points) => (points.length > 2
    ? `polygon(${points.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(', ')})`
    : 'polygon(0 0, 0 0, 0 0)');

  function pageTurn({ stage, early, late, forward, paper, width, height }) {
    const fold = document.createElement('div');
    fold.className = 'slide-fold';
    fold.innerHTML = '<i class="slide-fold-shade"></i><div class="slide-fold-lift"><i class="slide-fold-back"></i></div>';
    const shade = fold.firstChild;
    const backOfPage = fold.querySelector('.slide-fold-back');
    backOfPage.style.backgroundColor = paper;
    stage.append(fold);
    const [r, g, b] = (paper.match(/[\d.]+/g) || [255, 255, 255]).map(Number);
    const shine = r + g + b > 380 ? 0.34 : 0.13;   // dark paper gleams less
    const page = [[0, 0], [width, 0], [width, height], [0, height]];

    // A gradient whose stops are given in px from the fold, going in direction d.
    const gradient = (d, c, sign, stops) => {
      const length = Math.abs(width * d[0]) + Math.abs(height * d[1]);
      const at = sign * c - (d[0] * width + d[1] * height) / 2 + length / 2;
      return `linear-gradient(${Math.atan2(d[0], -d[1])}rad, ${stops.map(([color, px]) => `${color} ${(at + px).toFixed(1)}px`).join(', ')})`;
    };

    return {
      frame(t) {
        const p = smooth(forward ? t : 1 - t);
        const tilt = TILT * (1 - p) ** 1.4;
        const n = [Math.cos(tilt), Math.sin(tilt)];
        const c = (width * n[0] + height * n[1]) * (1 - p);
        const turned = cut(page, n, c, 1);
        const lifted = turned.map((q) => {
          const over = 2 * (q[0] * n[0] + q[1] * n[1] - c);
          return [q[0] - over * n[0], q[1] - over * n[1]];
        });
        early.style.clipPath = polygon(cut(page, n, c, -1));
        late.style.clipPath = polygon(turned);

        const wide = Math.max(1, width * n[0] + height * n[1] - c);   // of the turned part
        const curl = Math.min(150, wide * 0.55);
        const fades = Math.min(1, wide / 60) * Math.min(1, (1 - p) * 6);
        shade.style.clipPath = late.style.clipPath;
        shade.style.opacity = fades;
        shade.style.backgroundImage = gradient(n, c, 1, [['rgb(0 0 0 / .34)', 0], ['rgb(0 0 0 / .1)', curl * 0.45], ['rgb(0 0 0 / 0)', curl * 1.2]]);
        backOfPage.style.clipPath = polygon(lifted);
        backOfPage.style.backgroundImage = gradient([-n[0], -n[1]], c, -1, [
          ['rgb(0 0 0 / .3)', 0], ['rgb(0 0 0 / .06)', curl * 0.3], [`rgb(255 255 255 / ${shine})`, curl * 0.55],
          [`rgb(255 255 255 / ${shine / 6})`, curl], ['rgb(0 0 0 / .05)', curl * 1.7], ['rgb(0 0 0 / .1)', Math.max(wide, curl * 1.8)],
        ]);
      },
      end() {
        early.style.clipPath = '';
        late.style.clipPath = '';
        fold.remove();
      },
    };
  }

  // ------------------------------------------------------------------ flip

  // The earlier slide turns round the stage's top edge, its lower edge towards the reader,
  // until that has passed the top. Seen from in front of the stage's middle, that lower
  // edge is a level line at y; the later slide shows below it.
  const EYE = 2.2;                       // the reader's distance, in heights of the stage
  const GONE = Math.atan(2 * EYE);       // the angle at which y is 0

  function flip({ stage, early, late, forward, width, height }) {
    const fold = document.createElement('div');
    fold.className = 'slide-fold';
    fold.innerHTML = '<i class="slide-fold-shade"></i><i class="slide-fold-shade"></i>';
    const [onPage, below] = fold.children;
    stage.append(fold);
    early.style.transformOrigin = '0 0';
    const eye = EYE * height;

    return {
      frame(t) {
        const p = forward ? t : 1 - t;
        const angle = GONE * mix(Math.sin(p * Math.PI / 2), smooth(p), 0.35);   // a flick, then slower
        const up = Math.sin(angle);
        const y = clamp(height / 2 + (height * Math.cos(angle) - height / 2) * eye / (eye - height * up), 0, height);
        early.style.transform = `translate(${width / 2}px, ${height / 2}px) perspective(${eye}px) ` +
          `translate(${-width / 2}px, ${-height / 2}px) rotateX(${angle}rad)`;
        late.style.clipPath = `inset(${y.toFixed(1)}px 0 0 0)`;
        // the page darkens as it turns from the light, down to its edge, which catches some;
        // its shadow lies on the next one
        onPage.style.clipPath = `inset(0 0 ${(height - y).toFixed(1)}px 0)`;
        onPage.style.backgroundImage = `linear-gradient(rgb(0 0 0 / ${(0.12 * up).toFixed(3)}), rgb(0 0 0 / ${(0.36 * up).toFixed(3)}) ${(y - 1.5).toFixed(1)}px, ` +
          `rgb(255 255 255 / ${(0.3 * up).toFixed(3)}) ${(y - 1.5).toFixed(1)}px)`;
        below.style.clipPath = late.style.clipPath;
        const dark = Math.min(1, y / (height * 0.3));
        below.style.backgroundImage = `linear-gradient(rgb(0 0 0 / ${(0.42 * dark).toFixed(3)}) ${y.toFixed(1)}px, ` +
          `rgb(0 0 0 / ${(0.16 * dark).toFixed(3)}) ${(y + height * 0.07).toFixed(1)}px, rgb(0 0 0 / ${(0.05 * dark).toFixed(3)}) ${(y + height * 0.3).toFixed(1)}px)`;
      },
      end() {
        early.style.transform = '';
        early.style.transformOrigin = '';
        late.style.clipPath = '';
        fold.remove();
      },
    };
  }

  // ------------------------------------------------------------------ datamosh

  // Video is stored as a few whole pictures (keyframes) and, between them, blocks with
  // directions to move in. Lose a keyframe, and the new directions move the old picture's
  // blocks. Here: a map of such directions (an SVG displacement filter) moves both slides'
  // blocks, further and further on the old one, less and less on the new one; block by block
  // the new one takes over; near the end "the keyframe arrives" and all is in its place.
  const KEYFRAME = 0.9;       // when it does
  const STEPS = 34;           // a video's frame rate, not the screen's

  // smooth random values, 0 to 1, that change over about size blocks
  function field(size) {
    const seeds = new Map();
    const at = (x, y) => {
      const key = `${x},${y}`;
      if (!seeds.has(key)) seeds.set(key, Math.random());
      return seeds.get(key);
    };
    return (x, y) => {
      const [i, j] = [Math.floor(x / size), Math.floor(y / size)];
      const [u, v] = [smooth(x / size - i), smooth(y / size - j)];
      return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
    };
  }

  // The map: red is how far to look sideways for a pixel, green how far up or down; mid-grey
  // is not at all. Runs of blocks that all look towards one spot smear it into a streak. None
  // looks further than the nearest edge: there is nothing to see beyond it. A block of
  // mid-grey goes all round, so the map's own edge stays off the slide.
  function motionMap(cols, rows, block, reach) {
    const canvas = document.createElement('canvas');
    const half = block / 2;   // half the size is enough
    canvas.width = (cols + 2) * half;
    canvas.height = (rows + 2) * half;
    const g = canvas.getContext('2d');
    g.fillStyle = 'rgb(128 128 128)';
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.translate(half, half);
    const push = field(7);
    const drift = field(5);
    // v of the reach, for block i of count
    const byte = (v, i, count) => {
      const room = Math.max(0, Math.min(i, count - 2 - i)) * block / reach;
      return Math.round(128 + 127 * clamp(clamp(v, -room, room), -1, 1));
    };
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols;) {
        const run = Math.max(1, Math.min(cols - 1 - x, Math.random() < 0.34 ? 3 + Math.floor(Math.random() * 7) : 1));
        const sideways = push(x, y) ** 1.5;
        const down = byte((drift(x, y) - 0.5) * 0.5, y, rows);
        if (run > 1) {
          const streak = g.createLinearGradient(x * half, 0, (x + run) * half, 0);
          streak.addColorStop(0, `rgb(${byte(run * block / reach, x, cols)} ${down} 128)`);
          streak.addColorStop(1, `rgb(128 ${down} 128)`);
          g.fillStyle = streak;
        } else {
          g.fillStyle = `rgb(${byte(sideways * 0.8, x, cols)} ${down} 128)`;
        }
        g.fillRect(x * half, y * half, run * half, half);
        x += run;
      }
    }
    return canvas.toDataURL();
  }

  function datamosh({ stage, from, to, forward, width, height }) {
    const block = clamp(Math.round(Math.sqrt(width * height) / 36 / 8) * 8, 16, 64);
    const cols = Math.ceil(width / block);
    const rows = Math.ceil(height / block);
    const reach = Math.max(9 * block, width * 0.26);   // the furthest a pixel is moved
    const map = motionMap(cols, rows, block, reach);

    // when each block changes over: in patches, sooner on the side the new slide comes from
    const patches = field(4);
    const turn = Array.from({ length: cols * rows }, (_, i) => {
      const x = i % cols;
      const y = Math.floor(i / cols);
      if (patches(x + 90, y + 90) > 0.8) return KEYFRAME;   // stays until the keyframe
      const side = forward ? 1 - x / cols : x / cols;
      return 0.12 + 0.66 * (0.5 * patches(x, y) + 0.32 * side + 0.18 * Math.random());
    });
    const blocks = (on) => {
      let d = '';
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (!on(turn[y * cols + x])) continue;
          const start = x;
          while (x + 1 < cols && on(turn[y * cols + x + 1])) x++;
          d += `M${start * block} ${y * block}h${(x + 1 - start) * block}v${block}h${(start - x - 1) * block}z`;
        }
      }
      return `path("${d || 'M0 0z'}")`;
    };

    const svg = document.createElement('div');
    svg.className = 'slide-mosh';
    // Mid-grey is 127.5, which a picture cannot hold: at 128, blocks that should be still look
    // a pixel too far, past the slide's edge. So its outermost pixels lie, unmoved, under it.
    const rim = [[0, 0, 2, height], [width - 2, 0, 2, height], [0, 0, width, 2], [0, height - 2, width, 2]]
      .map(([x, y, w, h], i) => `<feOffset in="SourceGraphic" x="${x}" y="${y}" width="${w}" height="${h}" result="rim${i}"/>`).join('');
    const filter = (id) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}" color-interpolation-filters="sRGB">` +
      `<feImage href="${map}" x="${-block}" y="${-block}" width="${(cols + 2) * block}" height="${(rows + 2) * block}" preserveAspectRatio="none" result="map"/>` +
      '<feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" result="moved"/>' + rim +
      '<feMerge><feMergeNode in="rim0"/><feMergeNode in="rim1"/><feMergeNode in="rim2"/><feMergeNode in="rim3"/><feMergeNode in="moved"/></feMerge></filter>';
    svg.innerHTML = `<svg width="0" height="0" aria-hidden="true">${filter('slide-mosh-from')}${filter('slide-mosh-to')}</svg>`;
    stage.append(svg);
    const [moveFrom, moveTo] = svg.querySelectorAll('feDisplacementMap');
    const way = forward ? 1 : -1;   // everything drifts the way the slides go

    let step = -1;
    return {
      frame(t) {
        const now = Math.floor(t * STEPS);
        if (now === step) return;
        step = now;
        t = now / STEPS;
        const clean = t >= KEYFRAME;
        const drag = during(t, 0, 0.75) ** 1.25;
        const late = clean ? 0 : mix(1, 0.07, smooth(during(t, 0.15, 0.8)));
        moveFrom.setAttribute('scale', (way * 2 * reach * drag).toFixed(1));
        moveTo.setAttribute('scale', (-way * 2 * reach * late * 0.7).toFixed(1));
        from.style.filter = `url(#slide-mosh-from) saturate(${(1 + drag).toFixed(2)})`;
        to.style.filter = clean ? '' : `url(#slide-mosh-to) saturate(${(1 + late).toFixed(2)})`;
        from.style.clipPath = clean ? 'polygon(0 0, 0 0, 0 0)' : blocks((at) => at > t);
        to.style.clipPath = clean ? '' : blocks((at) => at <= t);
      },
      end() {
        for (const el of [from, to]) { el.style.filter = ''; el.style.clipPath = ''; }
        svg.remove();
      },
    };
  }

  MDView.slideTransitions = { names: Object.keys(TYPES), read, prepare, play };
})();
