/*
 * scenery-snow.js: the scene "snow" for js/scenery.js: ranges of cut-paper mountains, a
 * snowfield, falling snow, and the light of the hour.
 *
 *   scenery: snow              the landscape
 *   scenery: snow, python      ... and a python that travels along it with the reader. It
 *                              threads through the letters of a <monument> on its way, leaves
 *                              its track in the snow, and coils into an @ on the last slide
 *   scenery: snow, heavy       more snow
 *
 * <slide landmark="..."> puts something on the snow, beside the slide's content:
 *   cairn, containers, flags, lighthouse, pump, ropeteam, tent, turbines
 *
 * Each slide's mountains stand opposite its content: a <slide side="left"> has them at the
 * right; without a side they stay low. Snow settles on the letters of a <monument>
 * (tags/monument.js). The python and the flags take the theme's accent.
 *
 * Distances: a layer's depth is how far it moves for each slide, 1 being the ground, which
 * goes along with the slides themselves (the "parallax" transition moves a slide's first
 * element at just that speed, so a monument stays in its snow).
 */
(function () {
  'use strict';

  const MDView = window.MDView;
  if (!MDView || !MDView.scenery) return;

  const { PI, sin, cos, min, max, floor, ceil, abs, hypot } = Math;
  const TAU = PI * 2;
  const clamp = (n, a, b) => min(b, max(a, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const during = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  // 0 to 1, the same for the same n every time
  const noise = (n) => { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - floor(x); };

  // ------------------------------------------------------------------ colours

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const css = (c, alpha = 1) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${alpha.toFixed(3)})`;
  const WHITE = [255, 255, 255];

  // The light at an hour: the sky from top to horizon, each range's sunny and shaded side,
  // trees, snow and its shadows, the sun or moon. A sky is light or dark, never between, so
  // that text can be read on it: the change from one to the other is quick (17.6 to 18.4),
  // and no slide rests inside it.
  const LIGHT = [
    { hour: 5.4, light: 1, top: '#d9b6cc', mid: '#f1c5bf', low: '#ffdcb8', far: ['#e4b0b4', '#c79dbb'], hill: ['#f2c6bd', '#a68fbd'], near: ['#ffe3d2', '#7d78b4'], tree: '#34407c', snow: '#fff1e8', dune: '#bfbfe3', sun: '#ff5f3c', stars: 0, aurora: 0 },
    { hour: 7.6, light: 1, top: '#c5d5ea', mid: '#e9dfe4', low: '#ffe9cb', far: ['#e2cfd9', '#b9b6d6'], hill: ['#f7e3dc', '#97a0d0'], near: ['#fff6ee', '#6f86c4'], tree: '#29447c', snow: '#fffaf4', dune: '#c6d2ec', sun: '#ffb35c', stars: 0, aurora: 0 },
    { hour: 10, light: 1, top: '#a9d3ee', mid: '#cfe7f5', low: '#f7f3e6', far: ['#dbe9f4', '#aecbe5'], hill: ['#eef5fb', '#84addb'], near: ['#ffffff', '#5a8bc9'], tree: '#1d3f74', snow: '#ffffff', dune: '#c8dcf1', sun: '#fff0c4', stars: 0, aurora: 0 },
    { hour: 13, light: 1, top: '#92caec', mid: '#c4e3f4', low: '#f0f7f8', far: ['#d5e8f5', '#a0c5e4'], hill: ['#ecf5fb', '#739fd3'], near: ['#ffffff', '#4b7fc2'], tree: '#193a6c', snow: '#ffffff', dune: '#c3daf1', sun: '#fff8de', stars: 0, aurora: 0 },
    { hour: 15.6, light: 1, top: '#b4d3e6', mid: '#ecdfc6', low: '#ffe9bb', far: ['#eed8c0', '#c3b2c4'], hill: ['#faead0', '#9d94c0'], near: ['#fff6e2', '#7c80b8'], tree: '#2c3f74', snow: '#fffaf0', dune: '#d2d3e8', sun: '#ffc45a', stars: 0, aurora: 0 },
    { hour: 17.6, light: 1, top: '#f0c08e', mid: '#f9d09a', low: '#ffe0a3', far: ['#eebb93', '#c795a0'], hill: ['#f8d0a2', '#a87fa3'], near: ['#ffe7bd', '#80699f'], tree: '#3f366d', snow: '#fff0d6', dune: '#d9c3d6', sun: '#ff7a35', stars: 0, aurora: 0 },
    { hour: 18.4, light: 0, top: '#262a63', mid: '#5a3d80', low: '#d8637c', far: ['#8a4f8a', '#573f7e'], hill: ['#ac7aa9', '#443a7c'], near: ['#c9a9cf', '#363473'], tree: '#1b1d4c', snow: '#dccbe6', dune: '#9088c2', sun: '#ff6a50', stars: 0.15, aurora: 0 },
    { hour: 20.4, light: 0, top: '#111a47', mid: '#28336f', low: '#6a5c9e', far: ['#4d5492', '#313d78'], hill: ['#7884ba', '#27346f'], near: ['#a3b0da', '#202c63'], tree: '#10183f', snow: '#c6cfec', dune: '#7583bb', sun: '#f4ecd2', stars: 0.7, aurora: 0.15 },
    { hour: 24, light: 0, top: '#080f2f', mid: '#122453', low: '#2c5084', far: ['#30508a', '#1d3368'], hill: ['#5b80b5', '#182c5e'], near: ['#8fb0da', '#142652'], tree: '#0a1433', snow: '#bdd2ee', dune: '#6385b8', sun: '#f4f1de', stars: 1, aurora: 0.9 },
    { hour: 28.6, light: 0, top: '#101c4c', mid: '#28437f', low: '#7f86b8', far: ['#5a74a8', '#38508a'], hill: ['#86a3cf', '#2b437d'], near: ['#b3c7e6', '#24396f'], tree: '#111d46', snow: '#d0ddf2', dune: '#829bca', sun: '#f4ecd2', stars: 0.5, aurora: 0.35 },
    { hour: 29.4, light: 1, top: '#d9b6cc', mid: '#f1c5bf', low: '#ffdcb8', far: ['#e4b0b4', '#c79dbb'], hill: ['#f2c6bd', '#a68fbd'], near: ['#ffe3d2', '#7d78b4'], tree: '#34407c', snow: '#fff1e8', dune: '#bfbfe3', sun: '#ff5f3c', stars: 0, aurora: 0 },
  ].map((p) => {
    for (const key of ['top', 'mid', 'low', 'tree', 'snow', 'dune', 'sun']) p[key] = rgb(p[key]);
    for (const key of ['far', 'hill', 'near']) p[key] = p[key].map(rgb);
    return p;
  });
  const BETWEEN = [[17.6, 18.4], [28.6, 29.4]];

  function lightAt(hour) {
    let t = hour % 24;
    if (t < 5.4) t += 24;
    const k = max(1, LIGHT.findIndex((p) => p.hour >= t));
    const [a, b] = [LIGHT[k - 1], LIGHT[k]];
    const f = during(t, a.hour, b.hour);
    const out = { hour: t };
    for (const key of Object.keys(a)) {
      if (key === 'hour') continue;
      const [x, y] = [a[key], b[key]];
      out[key] = typeof x === 'number' ? mix(x, y, f) : Array.isArray(x[0]) ? [blend(x[0], y[0], f), blend(x[1], y[1], f)] : blend(x, y, f);
    }
    return out;
  }

  // ------------------------------------------------------------------ shapes

  function poly(c, points, fill) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  function line(c, points, stroke, width) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = 'round';
    c.stroke();
  }
  function disc(c, x, y, r, fill) {
    c.beginPath();
    c.arc(x, y, max(0, r), 0, TAU);
    c.fillStyle = fill;
    c.fill();
  }
  // snow lying on a flat top from x0 to x1
  function cap(c, x0, x1, y, thick, p) {
    const w = x1 - x0;
    c.beginPath();
    c.moveTo(x0 - thick * 0.3, y + thick * 0.35);
    c.bezierCurveTo(x0 - thick * 0.2, y - thick * 1.1, x0 + w * 0.3, y - thick, x0 + w * 0.5, y - thick * 0.9);
    c.bezierCurveTo(x0 + w * 0.75, y - thick * 0.85, x1 + thick * 0.2, y - thick * 0.9, x1 + thick * 0.3, y + thick * 0.35);
    c.bezierCurveTo(x1 - w * 0.12, y + thick * 0.1, x1 - w * 0.2, y + thick * 0.75, x1 - w * 0.34, y + thick * 0.2);
    c.bezierCurveTo(x0 + w * 0.45, y - thick * 0.1, x0 + w * 0.3, y + thick * 0.6, x0 - thick * 0.3, y + thick * 0.35);
    c.fillStyle = css(p.snow);
    c.fill();
  }

  // snow blown against the foot of something, from x0 to x1: hides where it meets the ground
  function drift(c, x0, x1, y, high, p) {
    const w = x1 - x0;
    c.beginPath();
    c.moveTo(x0, y + high * 0.9);
    c.bezierCurveTo(x0 + w * 0.12, y + high * 0.7, x0 + w * 0.16, y - high * 0.5, x0 + w * 0.32, y - high * 0.35);
    c.bezierCurveTo(x0 + w * 0.5, y - high * 0.1, x0 + w * 0.6, y - high * 0.75, x0 + w * 0.76, y - high * 0.4);
    c.bezierCurveTo(x0 + w * 0.88, y - high * 0.1, x0 + w * 0.92, y + high * 0.7, x1, y + high * 0.9);
    c.closePath();
    const g = c.createLinearGradient(0, y - high * 0.6, 0, y + high * 0.9);
    g.addColorStop(0, css(p.snow));
    g.addColorStop(0.45, css(blend(p.snow, p.dune, 0.14)));
    g.addColorStop(1, css(blend(p.snow, p.dune, 0.24), 0));
    c.fillStyle = g;
    c.fill();
  }

  // One mountain, folded from paper along its spine: a sunny side, a shaded side, and a few
  // folds in each. sun: -1 light from the left, 1 from the right.
  function mountain(c, x, base, h, half, seed, [lit, shade], sun) {
    const top = [x, base - h];
    const slope = (dir) => {
      const points = [];
      for (let i = 1; i <= 7; i++) {
        const t = i / 7;
        const jag = i < 7 ? (noise(seed + i * 3.7 + dir * 11) - 0.5) * 0.11 * Math.sqrt(t) : 0;
        points.push([x + dir * half * (t + jag), base - h * (1 - t ** 0.9) + (i < 7 ? h * jag * 0.7 : 0)]);
      }
      return points;
    };
    const left = slope(-1);
    const right = slope(1);
    const lean = (noise(seed + 5) - 0.5) * 0.55 + sun * 0.12;
    const spine = [top];
    for (let i = 1; i <= 5; i++) {
      const t = i / 5;
      spine.push([x + half * (lean * t + (i % 2 ? 0.055 : -0.045) * (0.5 + noise(seed + i))), base - h * (1 - t)]);
    }
    const west = blend(shade, lit, (1 - sun) / 2);
    const east = blend(shade, lit, (1 + sun) / 2);
    poly(c, [top, ...right, ...[...left].reverse()], css(east));
    poly(c, [...spine, ...[...left].reverse()], css(west));
    const foot = spine[5][0];
    for (const [side, tone, other, end] of [[-1, west, east, left[6][0]], [1, east, west, right[6][0]]]) {
      for (let k = 0; k < 2; k++) {
        const from = spine[1 + k * 2];
        const a = mix(foot, end, 0.12 + 0.3 * k + 0.12 * noise(seed + k + side * 4));
        const b = mix(foot, end, 0.34 + 0.34 * k + 0.12 * noise(seed + k + side * 9));
        const knee = [mix(from[0], (a + b) / 2, 0.5) + side * half * 0.06, mix(from[1], base, 0.42)];
        poly(c, [from, knee, [b, base], [a, base]], css(blend(tone, other, 0.3 + 0.18 * k)));
      }
    }
  }

  function tree(c, x, y, h, p, sun) {
    const dark = blend(p.tree, p.near[1], 0.12);
    const lit = blend(p.tree, p.snow, 0.32);
    line(c, [[x, y], [x, y - h * 0.2]], css(p.tree), h * 0.07);
    for (let k = 0; k < 3; k++) {
      const top = y - h * (0.5 + k * 0.25);
      const foot = y - h * (0.12 + k * 0.24);
      const w = h * (0.27 - k * 0.065);
      poly(c, [[x, top], [x + w, foot], [x - w, foot]], css(dark));
      poly(c, [[x, top], [x + (sun < 0 ? -w : w), foot], [x, foot - h * 0.05]], css(lit));
    }
  }

  // ------------------------------------------------------------------ landmarks

  // Each stands at 0,0 with its foot in the snow, about 200 high. still: drawn with the land;
  // live: what moves on it, t in seconds.
  const LANDMARKS = {
    // a street pump without its handle, which lies in the snow (London, 1854)
    pump: {
      still(c, p, accent) {
        const body = css(blend(p.tree, p.near[1], 0.2));
        const lit = css(blend(p.tree, p.snow, 0.4));
        poly(c, [[-46, 6], [-40, -12], [40, -12], [46, 6]], css(p.tree));
        poly(c, [[-17, -12], [-13, -150], [13, -150], [17, -12]], body);
        poly(c, [[-13, -12], [-10, -150], [-4, -150], [-5, -12]], lit);
        for (const [y, w] of [[-26, 23], [-92, 20], [-150, 22]]) poly(c, [[-w, y], [-w, y - 9], [w, y - 9], [w, y]], css(p.tree));
        // the spout
        c.beginPath();
        c.moveTo(-10, -112);
        c.bezierCurveTo(-46, -116, -64, -108, -66, -78);
        c.lineTo(-50, -78);
        c.bezierCurveTo(-49, -94, -38, -98, -10, -94);
        c.closePath();
        c.fillStyle = body;
        c.fill();
        poly(c, [[-62, -78], [-58, -50], [-55, -78]], css(p.snow, 0.95));      // its icicle
        // the dome, and the empty bracket the handle came out of
        c.beginPath();
        c.moveTo(-20, -159);
        c.bezierCurveTo(-20, -190, 20, -190, 20, -159);
        c.closePath();
        c.fillStyle = body;
        c.fill();
        disc(c, 0, -190, 6, css(p.tree));
        poly(c, [[12, -140], [34, -146], [34, -132], [12, -126]], css(p.tree));
        disc(c, 35, -139, 11, css(p.tree));
        disc(c, 35, -139, 5, css(accent));
        cap(c, -21, 21, -170, 13, p);
        cap(c, -56, -14, -110, 7, p);
        // the handle
        c.beginPath();
        c.moveTo(74, 6);
        c.bezierCurveTo(108, -26, 150, -20, 190, 2);
        c.strokeStyle = css(p.tree);
        c.lineWidth = 10;
        c.lineCap = 'round';
        c.stroke();
        disc(c, 76, 4, 10, css(p.tree));
        disc(c, 76, 4, 4, css(accent));
      },
    },

    containers: {
      still(c, p, accent) {
        const box = (x, y, color, turn = 0) => {
          c.save();
          c.translate(x, y);
          c.rotate(turn);
          poly(c, [[0, 0], [168, 0], [168, -66], [0, -66]], css(color));
          for (let k = 0; k < 13; k++) poly(c, [[10 + k * 12, -6], [15 + k * 12, -6], [15 + k * 12, -60], [10 + k * 12, -60]], css(p.tree, 0.2));
          poly(c, [[0, 0], [168, 0], [168, -5], [0, -5]], css(p.tree, 0.45));
          cap(c, 0, 168, -66, 13, p);
          c.restore();
        };
        // the crane behind them
        const steel = css(blend(p.tree, p.near[1], 0.3));
        for (const x of [-20, 70]) line(c, [[x, 0], [25 + (x - 25) * 0.45, -290]], steel, 9);
        for (let k = 0; k < 4; k++) line(c, [[-12 + k * 6, -55 - k * 62], [62 - k * 6, -105 - k * 62]], steel, 4);
        line(c, [[-90, -286], [300, -298]], steel, 11);
        line(c, [[25, -340], [-90, -286]], steel, 4);
        line(c, [[25, -340], [290, -298]], steel, 4);
        line(c, [[25, -340], [25, -288]], steel, 8);
        line(c, [[232, -296], [232, -196]], steel, 3);
        line(c, [[178, -154], [232, -196], [286, -154]], steel, 3);
        box(148, -92, blend(rgb('#f0b429'), p.tree, 0.14 + p.stars * 0.3), 0.02);
        box(-34, 4, blend(accent, p.tree, 0.22 + p.stars * 0.25), -0.02);
        box(146, 12, blend(rgb('#2f7fb8'), p.tree, 0.18 + p.stars * 0.3), 0.03);
      },
    },

    lighthouse: {
      still(c, p, accent) {
        poly(c, [[-120, 14], [-84, -26], [-40, -40], [34, -44], [84, -22], [126, 14]], css(p.near[1]));
        poly(c, [[-120, 14], [-84, -26], [-40, -40], [-14, -6], [-40, 14]], css(blend(p.near[1], p.near[0], 0.5)));
        const w = (y) => mix(31, 19, (-y - 36) / 190);
        const band = (y0, y1, color) => {
          poly(c, [[-w(y0), y0], [w(y0), y0], [w(y1), y1], [-w(y1), y1]], css(color));
          poly(c, [[w(y0) * 0.25, y0], [w(y0), y0], [w(y1), y1], [w(y1) * 0.25, y1]], css(p.tree, 0.24));
        };
        const red = blend(accent, p.tree, 0.1 + p.stars * 0.2);
        for (let k = 0; k < 5; k++) band(-36 - k * 38, -74 - k * 38, k % 2 ? blend(p.snow, p.near[1], 0.08) : red);
        poly(c, [[-30, -226], [30, -226], [26, -236], [-26, -236]], css(p.tree));
        poly(c, [[-15, -236], [15, -236], [15, -264], [-15, -264]], css(rgb('#ffe08a')));
        for (const x of [-15, 0, 15]) line(c, [[x, -236], [x, -264]], css(p.tree), 3);
        poly(c, [[-21, -264], [0, -288], [21, -264]], css(p.tree));
        cap(c, -17, 17, -272, 8, p);
        cap(c, -78, -30, -34, 9, p);
        cap(c, 36, 82, -34, 9, p);
        drift(c, -190, 200, 10, 26, p);
      },
      live(c, p, accent, t) {
        const strong = 0.2 + 0.4 * p.stars + 0.15 * (1 - p.light);
        for (const turn of [0, PI]) {
          const a = t * 0.55 + turn;
          const reach = cos(a) * 520;
          const wide = 34 + 26 * abs(cos(a));
          const beam = c.createLinearGradient(0, 0, reach, 0);
          beam.addColorStop(0, `rgb(255 232 160 / ${strong})`);
          beam.addColorStop(1, 'rgb(255 232 160 / 0)');
          poly(c, [[0, -254], [reach, -250 - wide], [reach, -250 + wide], [0, -246]], beam);
        }
        disc(c, 0, -250, 9 + 3 * max(0, sin(t * 0.55)), 'rgb(255 246 214 / .95)');
      },
    },

    turbines: {
      spots: [[-120, 6, 0.62, 0.5], [230, 4, 0.72, 2.1], [40, 8, 1.18, 0]],
      color: (p) => (p.light > 0.5 ? blend(p.near[1], p.tree, 0.4) : blend(p.snow, p.near[1], 0.25)),
      still(c, p) {
        for (const [x, y, s] of this.spots) {
          c.save();
          c.translate(x, y);
          c.scale(s, s);
          poly(c, [[-7, 0], [-3.4, -262], [3.4, -262], [7, 0]], css(this.color(p)));
          poly(c, [[1, 0], [0.6, -262], [3.4, -262], [7, 0]], css(p.tree, 0.35));
          c.restore();
        }
      },
      live(c, p, accent, t) {
        for (const [x, y, s, start] of this.spots) {
          c.save();
          c.translate(x, y);
          c.scale(s, s);
          c.translate(0, -264);
          c.rotate(start + t * 0.75 / s);
          for (let k = 0; k < 3; k++) {
            c.rotate(TAU / 3);
            c.beginPath();
            c.moveTo(-3, 0);
            c.bezierCurveTo(-13, -34, -7, -94, 0, -138);
            c.bezierCurveTo(3, -90, 5, -40, 4, 0);
            c.closePath();
            c.fillStyle = css(this.color(p));
            c.fill();
          }
          disc(c, 0, 0, 7, css(p.near[1]));
          c.restore();
        }
      },
    },

    cairn: {
      still(c, p) {
        const stones = [[0, 0, 96, 44], [-14, -40, 76, 38], [12, -74, 66, 36], [-4, -106, 52, 32], [6, -134, 42, 28], [0, -158, 30, 24], [2, -178, 19, 18]];
        stones.forEach(([x, y, w, h], k) => {
          const tone = blend(p.tree, p.near[1], 0.25 + 0.5 * noise(k + 3));
          const shape = [];
          for (let j = 0; j < 9; j++) {
            const a = PI + j / 9 * TAU;
            const r = 0.88 + 0.2 * noise(k * 13 + j);
            shape.push([x + cos(a) * w * r, y - h * 0.45 + sin(a) * h * 0.62 * r]);
          }
          poly(c, shape, css(tone));
          poly(c, [shape[1], shape[2], shape[3], [x + w * 0.1, y - h * 0.5]], css(blend(tone, p.snow, 0.28)));
          if (k === 6 || noise(k + 20) > 0.35) cap(c, x - w * 0.62, x + w * 0.55, y - h * 0.86, h * 0.26, p);
        });
        line(c, [[2, -186], [6, -262]], css(p.tree), 4);
        drift(c, -170, 180, 8, 22, p);
      },
      live(c, p, accent, t) { flag(c, 6, -260, 58, 30, blend(accent, p.tree, p.stars * 0.2), t, 0); },
    },

    // four climbers on one rope, going up the slope
    ropeteam: {
      still(c, p, accent) {
        poly(c, [[-330, 20], [-190, -34], [-40, -96], [110, -176], [196, -232], [238, -206], [262, -92], [288, 20]], css(p.near[1]));
        poly(c, [[-330, 20], [-190, -34], [-40, -96], [110, -176], [196, -232], [176, -150], [206, -80], [170, 20]], css(p.snow));
        poly(c, [[-120, 20], [0, -60], [60, -50], [30, 20]], css(p.dune, 0.7));
        const packs = [accent, rgb('#f0b429'), rgb('#3f8fc9'), accent];
        const spots = [[-206, -28], [-92, -75], [24, -130], [128, -188]];
        c.beginPath();
        spots.forEach(([x, y], k) => {
          if (!k) { c.moveTo(x, y - 24); return; }
          const [a, b] = spots[k - 1];
          c.quadraticCurveTo((a + x) / 2, (b + y) / 2 - 6, x, y - 24);
        });
        c.strokeStyle = css(rgb('#f0b429'));
        c.lineWidth = 2.6;
        c.stroke();
        spots.forEach(([x, y], k) => {
          const ink = css(p.tree);
          line(c, [[x - 7, y + 2], [x - 1, y - 18]], ink, 6);
          line(c, [[x + 9, y - 2], [x + 1, y - 18]], ink, 6);
          line(c, [[x, y - 18], [x + 5, y - 36]], ink, 11);
          line(c, [[x + 4, y - 32], [x + 17, y - 22]], ink, 4.5);
          line(c, [[x + 17, y - 27], [x + 21, y]], ink, 2);
          disc(c, x + 8, y - 47, 6.5, ink);
          poly(c, [[x - 9, y - 22], [x - 11, y - 40], [x - 1, y - 43], [x + 1, y - 22]], css(blend(packs[k], p.tree, 0.08 + p.stars * 0.2)));
        });
        drift(c, -400, 330, 16, 30, p);
      },
    },

    flags: {
      poles: [[-190, 6, 210], [40, 8, 250], [250, 4, 196]],
      still(c, p) {
        for (const [x, y, h] of this.poles) {
          line(c, [[x, y], [x + 3, y - h]], css(p.tree), 6);
          cap(c, x - 20, x + 22, y - 2, 12, p);
        }
      },
      live(c, p, accent, t) {
        const colors = [accent, rgb('#f0b429'), rgb('#fbf7ee'), rgb('#3f8fc9'), rgb('#4aa287')];
        for (let k = 0; k < 2; k++) {
          const [[ax, ay, ah], [bx, by, bh]] = [this.poles[k], this.poles[k + 1]];
          const at = (f) => [mix(ax, bx, f), mix(ay - ah + 6, by - bh + 6, f) + sin(f * PI) * 46 + sin(t * 1.4 + f * 5) * 3];
          line(c, Array.from({ length: 15 }, (_, i) => at(i / 14)), css(p.tree), 2);
          for (let i = 0; i < 8; i++) {
            const [x, y] = at((i + 0.7) / 8.6);
            const blow = 7 + 5 * sin(t * 3.1 + i * 1.3 + k);
            poly(c, [[x - 9, y], [x + 9, y + 1], [x + 9 + blow * 0.8, y + 25], [x - 8 + blow, y + 27]], css(blend(colors[(i + k * 3) % 5], p.tree, 0.05 + p.stars * 0.22)));
          }
        }
      },
    },

    tent: {
      still(c, p, accent) {
        for (const x of [-190, 176]) line(c, [[x, 8], [x < 0 ? -60 : 50, -104]], css(p.tree, 0.7), 2);
        poly(c, [[-140, 10], [-22, -132], [20, -138], [138, 10]], css(blend(accent, p.tree, 0.16 + 0.12 * p.stars)));
        poly(c, [[-140, 10], [-22, -132], [-8, 10]], css(blend(accent, [255, 190, 110], 0.42)));
        poly(c, [[-22, -132], [20, -138], [30, -128], [-12, -122]], css(p.tree, 0.5));
        cap(c, -26, 34, -128, 9, p);
        cap(c, -152, -100, 8, 12, p);
        cap(c, 96, 150, 8, 12, p);
      },
      live(c, p, accent, t) {
        const warm = (0.55 + 0.45 * (1 - p.light)) * (0.94 + 0.06 * sin(t * 7) * sin(t * 2.3));
        const glow = c.createRadialGradient(-62, -32, 4, -62, -32, 250);
        glow.addColorStop(0, `rgb(255 206 120 / ${(0.75 * warm).toFixed(3)})`);
        glow.addColorStop(0.35, `rgb(255 170 90 / ${(0.24 * warm).toFixed(3)})`);
        glow.addColorStop(1, 'rgb(255 160 80 / 0)');
        c.fillStyle = glow;
        c.fillRect(-312, -282, 500, 500);
        poly(c, [[-96, 8], [-52, -92], [-30, 8]], `rgb(255 226 150 / ${(0.9 * warm).toFixed(3)})`);
        disc(c, -62, -26, 6, 'rgb(255 250 226 / .95)');
      },
    },
  };

  function flag(c, x, y, w, h, color, t, phase) {
    const wave = (f) => sin(f * 4.4 - t * 4.2 + phase) * 6 * f;
    const points = [];
    for (let i = 0; i <= 8; i++) points.push([x + w * i / 8, y + wave(i / 8)]);
    for (let i = 8; i >= 0; i--) points.push([x + w * i / 8 * 0.96, y + h * (1 - 0.18 * i / 8) + wave(i / 8)]);
    poly(c, points, css(color));
  }

  // ------------------------------------------------------------------ letters

  // The letters of a <monument>, where they show when their slide is at rest:
  // { slide, size, lines: [[{ ch, x, base, width, cx, cy, round }]] }. x is from the slide's left edge.
  const ROUND = 'O0QDoQ';
  const ruler = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  function readLetters(slides) {
    const slide = slides.findIndex((s) => s.querySelector('.monument-letter'));
    if (slide < 0) return null;
    const monument = slides[slide].querySelector('.monument');
    for (let el = monument; el && el !== slides[slide]; el = el.parentElement) if (el.style.translate) return undefined;   // on its way: later
    const from = slides[slide].getBoundingClientRect();
    let size = 0;
    const lines = [...monument.querySelectorAll('.monument-line')].map((row) => [...row.querySelectorAll('.monument-letter')].map((el) => {
      const ch = getComputedStyle(el).textTransform === 'uppercase' ? el.textContent.toUpperCase() : el.textContent;
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      const scale = r.width / (el.offsetWidth || 1);
      size = parseFloat(style.fontSize) * scale;
      const font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
      ruler.font = font;
      const m = ruler.measureText(ch);
      const [up, down] = [m.fontBoundingBoxAscent, m.fontBoundingBoxDescent];
      const base = r.top - from.top + (r.height - up - down) / 2 + up;   // the letter sits in the middle of its line
      return {
        ch, font, x: r.left - from.left, base, width: r.width,
        cx: r.left - from.left + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2,
        cy: base - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
        round: ROUND.includes(ch),
      };
    }));
    return size && lines.length && lines[0].length ? { slide, size, lines } : null;
  }

  // Where snow can lie on them: runs of [x, y], the edges that face the sky and are not too
  // steep, found by drawing the letters and looking down on them.
  const GRID = 2;
  function readLedges({ size, lines }) {
    const ledges = [];
    for (const row of lines) {
      const x0 = floor(row[0].x - size * 0.4);
      const y0 = floor(row[0].base - size * 1.05);
      const w = ceil(row[row.length - 1].x + row[row.length - 1].width + size * 0.2 - x0);
      const h = ceil(size * 1.4);
      ruler.canvas.width = w;
      ruler.canvas.height = h;
      ruler.fillStyle = '#000';
      for (const l of row) { ruler.font = l.font; ruler.fillText(l.ch, l.x - x0, l.base - y0); }
      const { data } = ruler.getImageData(0, 0, w, h);
      const solid = (x, y) => data[(y * w + x) * 4 + 3] > 120;
      let open = [];      // runs still going on at this column
      for (let x = 0; x < w; x += GRID) {
        const next = [];
        let clear = size;   // the empty room above
        for (let y = 0; y < h; y++) {
          if (!solid(x, y)) { clear++; continue; }
          if (clear > size * 0.14) {
            const run = open.find((r) => abs(r[r.length - 1][1] - (y + y0)) < GRID * 2.1 && !next.includes(r));
            if (run) { run.push([x + x0, y + y0]); next.push(run); } else next.push([[x + x0, y + y0]]);
          }
          clear = 0;
        }
        for (const r of open) if (!next.includes(r)) ledges.push(r);
        open = next;
      }
      ledges.push(...open);
    }
    return ledges.filter((r) => r.length * GRID > size * 0.07);
  }

  // Lays snow on a ledge: how deep at each of its points, for a full load.
  function layDepth(run, size) {
    const n = run.length;
    const raw = run.map(([x], i) => {
      const [a, b] = [run[max(0, i - 3)], run[min(n - 1, i + 3)]];
      const steep = abs((b[1] - a[1]) / max(1, b[0] - a[0]));
      return size * 0.082 * clamp(1.15 - steep * 0.95, 0, 1) * (0.82 + 0.36 * noise(floor(x / (size * 0.09))));
    });
    const reach = max(2, floor(size * 0.03 / GRID));
    return raw.map((_, i) => {
      let sum = 0;
      for (let k = -reach; k <= reach; k++) sum += raw[clamp(i + k, 0, n - 1)];
      return sum / (2 * reach + 1) * Math.sqrt(clamp(min(i + 0.6, n - i - 0.4) * GRID / (size * 0.05), 0, 1));
    });
  }

  // ------------------------------------------------------------------ the python's way

  // points: [x, y, front?]. A smooth line through them, then a point every STEP along it.
  const STEP = 5;
  function wayThrough(points) {
    const fine = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [p0, p1, p2, p3] = [points[max(0, i - 1)], points[i], points[i + 1], points[min(points.length - 1, i + 2)]];
      // centripetal Catmull-Rom: no loops or kinks where points are close together
      const d = [[p0, p1], [p1, p2], [p2, p3]].map(([a, b]) => max(1e-3, Math.sqrt(hypot(b[0] - a[0], b[1] - a[1]))));
      const [t0, t1] = [0, d[0]];
      const t2 = t1 + d[1];
      const t3 = t2 + d[2];
      for (let k = 0; k < 24; k++) {
        const t = mix(t1, t2, k / 24);
        const at = (j) => {
          const a1 = mix(p0[j], p1[j], (t - t0) / (t1 - t0));
          const a2 = mix(p1[j], p2[j], (t - t1) / (t2 - t1));
          const a3 = mix(p2[j], p3[j], (t - t2) / (t3 - t2));
          const b1 = mix(a1, a2, (t - t0) / (t2 - t0));
          const b2 = mix(a2, a3, (t - t1) / (t3 - t1));
          return mix(b1, b2, (t - t1) / (t2 - t1));
        };
        fine.push([at(0), at(1), p1[2]]);
      }
    }
    fine.push(points[points.length - 1]);
    const way = [];
    let left = 0;
    for (let i = 1; i < fine.length; i++) {
      const [a, b] = [fine[i - 1], fine[i]];
      const length = hypot(b[0] - a[0], b[1] - a[1]);
      for (; left < length; left += STEP) way.push([mix(a[0], b[0], left / length), mix(a[1], b[1], left / length), a[2]]);
      left -= length;
    }
    return way;
  }

  // ------------------------------------------------------------------ the scene

  const MARGIN = 1.6;    // how far past the edges things are drawn, in their own widths

  MDView.scenery.add('snow', ({ slides, words, hours }) => {
    const n = slides.length;
    const last = max(1, n - 1);
    const withPython = words.has('python');
    let accent = rgb('#f0452b');
    let plan = null;       // what layout() has worked out
    let dark = false;

    const marks = slides.map((slide) => {
      const [name, ...rest] = (slide.dataset.landmark || '').toLowerCase().split(/\s+/);
      if (name && !LANDMARKS[name]) console.warn(`[mdview] scenery: landmark "${name}" is not one of ${Object.keys(LANDMARKS).join(', ')}; ignoring it.`);
      const side = slide.classList.contains('slide-side-left') ? 'left' : slide.classList.contains('slide-side-right') ? 'right' : '';
      const at = parseFloat(rest.join(''));
      return { landmark: LANDMARKS[name], side, at: at >= 0 && at <= 100 ? at / 100 : null };
    });

    // the hour on slide i: along the day in light mode, along one night in dark mode
    function hourOf(i) {
      const f = clamp(i / last, 0, 1);
      let hour = mix(hours.from, hours.to, n > 1 ? f : 0);
      if (dark) hour = hours.from === hours.to ? 24 : mix(20.2, 28.4, f);
      let t = hour % 24;
      if (t < 5.4) t += 24;
      for (const [a, b] of BETWEEN) if (t > a && t < b) hour += (t - a < b - t ? a : b) - t;
      return hour;
    }
    function lightNow(pos) {
      const i = clamp(floor(pos), 0, n - 1);
      return lightAt(mix(hourOf(i), hourOf(min(n - 1, i + 1)), pos - i));
    }

    // the light comes from the left in the morning, from the right in the evening
    const sunSide = (p) => -cos(during(p.hour % 24, 6, 18.4) * PI) * 0.92;

    // ---------------------------------------------------------- layout

    let seen = '';       // the letters as last measured

    const lettersKey = (letters) => (letters ? letters.lines.flat().map((l) => `${l.ch}${l.x | 0},${l.base | 0}`).join() + (letters.size | 0) : '');

    function changed(v) {
      if (v.paper || v.pos !== floor(v.pos)) return false;
      const letters = readLetters(slides);
      return letters !== undefined && lettersKey(letters) !== seen;
    }

    function layout(v) {
      dark = v.dark;
      const color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      ruler.canvas.width = ruler.canvas.height = 1;
      ruler.fillStyle = '#f0452b';
      ruler.fillStyle = color;
      ruler.fillRect(0, 0, 1, 1);
      accent = [...ruler.getImageData(0, 0, 1, 1).data.slice(0, 3)];

      const tall = v.w < v.h * 0.8;
      const u = v.h / 800 * (tall ? 0.72 : 1);
      const letters = v.paper ? null : readLetters(slides);
      if (letters !== undefined && !v.paper) seen = lettersKey(letters);
      const keep = plan && letters === undefined ? plan.letters : letters;
      plan = { u, tall, ground: v.h * (tall ? 0.8 : 0.765), letters: keep, ledges: [], fell: plan ? plan.fell : 0 };
      if (keep) plan.ledges = readLedges(keep).map((run) => ({ run, depth: layDepth(run, keep.size) }));
      plan.thick = min(clamp(v.h * 0.042, 16, 46) * (tall ? 0.72 : 1), keep ? keep.size * 0.19 : Infinity);   // it must fit through the letters
      if (withPython) plan.python = pythonWay(v);
      if (!flakes.length || v.w * v.h !== flakes.area) makeSnow(v);
    }

    const ground = (x) => plan.ground + plan.u * (9 * sin(x / (plan.u * 310)) + 5 * sin(x / (plan.u * 133) + 1.3));

    // The way it goes, in the ground's own coordinates (slide i begins at i * w), and where
    // its head is on each slide.
    function pythonWay(v) {
      const { u, letters, thick, tall } = plan;
      const lane = (x) => v.h * (tall ? 0.885 : 0.862) + v.h * 0.026 * sin(x / (v.w * (tall ? 0.24 : 0.075)));
      const points = [];
      let x = -v.w * 0.75;
      const along = (to) => { for (; x < to; x += v.w * (tall ? 0.2 : 0.06)) points.push([x, lane(x), 1]); };

      const holes = letters && letters.slide === 0 ? letters.lines.map((row) => row.find((l) => l.round)).filter(Boolean) : [];
      const length = clamp(v.h * 1.75, 520, 1900) * (tall ? 0.62 : 1);
      if (holes.length) {
        const f = letters.size;
        const [a, b] = [holes[0], holes[holes.length - 1]];
        const edge = letters.lines[letters.lines.length - 1][0].x;
        along(edge - f * 0.75);
        points.push([edge - f * 0.32, lane(edge) - f * 0.06, 1]);
        if (holes.length > 1) {
          // up in front of the first letters, in at one O, behind the others, out at the next
          points.push(
            [edge + f * 0.06, b.cy + f * 0.24, 1], [edge - f * 0.12, mix(a.cy, b.cy, 0.62), 1],
            [a.cx - f * 0.56, a.cy + f * 0.26, 1], [a.cx - f * 0.4, a.cy - f * 0.1, 1], [a.cx - f * 0.02, a.cy - f * 0.04, 0],
            [a.cx + f * 0.36, a.cy + f * 0.3, 0], [mix(a.cx, b.cx, 0.62), mix(a.cy, b.cy, 0.5), 0], [b.cx - f * 0.24, b.cy - f * 0.3, 0],
            [b.cx + f * 0.02, b.cy + f * 0.02, 1],
          );
        } else points.push([b.cx - f * 0.5, b.cy + f * 0.2, 1], [b.cx - f * 0.02, b.cy, 0]);
        points.push([b.cx + f * 0.34, b.cy + f * 0.2, 1], [b.cx + f * 0.62, b.cy + f * 0.42, 1]);
        x = b.cx + f * 0.98;
        points.push([x, lane(x) - f * 0.02, 1]);
        x += v.w * 0.06;
      }

      // the end: it comes along the snow, turns back over itself and winds up into an @
      const r = tall ? v.w * 0.13 : min(v.h * 0.165, v.w * 0.11);
      const cx = (n - 1) * v.w + v.w * (tall ? 0.8 : 0.76);
      const cy = tall ? v.h * 0.66 : v.h * 0.37;
      const coils = n > 1;
      along(coils ? cx - r * 0.7 : v.w * 1.5);
      if (coils) {
        const y = lane(cx);
        points.push([cx + r * 0.35, y, 1], [cx + r * 1.15, mix(y, cy + r, 0.12), 1], [cx + r * 1.52, mix(y, cy + r * 0.9, 0.62), 1], [cx + r * 1.22, cy + r * 0.98, 1]);
        for (let a = 58; a <= 366; a += 28) points.push([cx + r * cos(a * PI / 180), cy + r * sin(a * PI / 180), 1]);
        points.push([cx + r * 0.95, cy + r * 0.34, 1], [cx + r * 0.72, cy + r * 0.5, 1], [cx + r * 0.52, cy + r * 0.3, 1], [cx + r * 0.46, cy - r * 0.02, 1]);
        for (let a = -42; a >= -318; a -= 34) points.push([cx + r * 0.42 * cos(a * PI / 180), cy + r * 0.42 * sin(a * PI / 180), 1]);
      }

      const way = wayThrough(points);
      const reaches = (to) => { const i = way.findIndex((p) => p[0] >= to && p[1] > plan.ground); return i < 0 ? way.length - 1 : i; };
      const heads = slides.map((_, i) => {
        if (coils && i === n - 1) return way.length - 1;
        return reaches((i + (i ? 0.6 : tall ? 0.86 : 0.8)) * v.w + (i || !holes.length ? 0 : 0));
      });
      return { way, heads, count: floor(length / STEP), thick: thick * (coils ? 1 : 1) };
    }

    // ---------------------------------------------------------- sky

    const stars = Array.from({ length: 150 }, (_, i) => ({ x: noise(i + 0.3), y: noise(i + 70.1) ** 1.3 * 0.62, r: 0.5 + noise(i + 9) ** 3 * 1.5, beat: noise(i + 33) * TAU }));
    const veil = [[[90, 255, 190], [90, 150, 255]], [[120, 255, 214], [178, 116, 255]], [[70, 230, 200], [110, 130, 255]]].map(([foot, head]) => {
      const strip = document.createElement('canvas');
      strip.width = 1;
      strip.height = 128;
      const s = strip.getContext('2d');
      const g = s.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, css(head, 0));
      g.addColorStop(0.45, css(head, 0.3));
      g.addColorStop(0.86, css(foot, 0.85));
      g.addColorStop(1, css(foot, 0));
      s.fillStyle = g;
      s.fillRect(0, 0, 1, 128);
      return strip;
    });

    function sky(c, v) {
      const p = lightNow(v.pos);
      const g = c.createLinearGradient(0, 0, 0, plan.ground);
      g.addColorStop(0, css(p.top));
      g.addColorStop(0.55, css(p.mid));
      g.addColorStop(1, css(p.low));
      c.fillStyle = g;
      c.fillRect(0, 0, v.w, v.h);

      if (p.stars > 0.02) {
        for (const s of stars) {
          const x = (((s.x - v.pos * 0.02) % 1) + 1) % 1 * v.w;
          disc(c, x, s.y * v.h, s.r, css(WHITE, p.stars * (0.55 + 0.45 * sin(v.time * 1.1 + s.beat))));
        }
      }
      if (p.aurora > 0.02) aurora(c, v, p.aurora);
      heaven(c, v, p);
    }

    // Where the sun or moon stands across the sky on slide i: never behind its text.
    function besideText(i) {
      const { side } = marks[i];
      if (plan.tall) return withPython && n > 1 && i === n - 1 ? 0.24 : 0.8;
      if (plan.letters && plan.letters.slide === i) return 0.6;
      if (withPython && n > 1 && i === n - 1) return 0.94;       // the @ has the place
      return side === 'right' ? 0.3 : side === 'left' ? 0.66 + 0.14 * i / last : 0.93;
    }

    // On a narrow screen the text has the whole sky, so it stands low, over the peaks; where
    // there is only text, it has set.
    function lowOver(i) {
      return (marks[i].landmark || (plan.letters && plan.letters.slide === i) || i === n - 1 ? 0.6 : 0.9) * plan.ground / 0.8;
    }

    // the sun by day, the moon by night
    function heaven(c, v, p) {
      const size = min(v.w, v.h);
      const i = clamp(floor(v.pos), 0, n - 1);
      const x = v.w * mix(besideText(i), besideText(min(n - 1, i + 1)), smooth(v.pos - i));
      const low = plan.tall && mix(lowOver(i), lowOver(min(n - 1, i + 1)), smooth(v.pos - i));
      if (!p.light || p.light < 0.5) {
        const night = during(p.hour, 18.4, 29);
        const setting = 1 - during(p.hour, 18.4, 19.6);
        if (setting > 0) glowDisc(c, x, plan.ground - v.h * 0.12 * setting + v.h * 0.1 * (1 - setting), size * 0.11, p.sun, setting * 0.5);
        const y = low || v.h * (0.25 - 0.1 * sin(night * PI));
        const r = size * 0.042;
        const up = during(p.hour, 19, 20.2);
        if (up <= 0) return;
        c.globalAlpha = up;
        glowDisc(c, x, y, r, [244, 241, 222], 0.3);
        for (const [dx, dy, dr] of [[-0.3, -0.2, 0.2], [0.25, 0.3, 0.26], [0.3, -0.35, 0.13]]) disc(c, x + dx * r, y + dy * r, dr * r, 'rgb(190 190 200 / .4)');
        c.globalAlpha = 1;
        return;
      }
      const day = p.hour % 24;
      const y = low ? (marks[i].landmark ? low : min(low, v.h * mix(0.4, 0.6, v.pos - i))) : day < 12 ? mix(v.h * 0.4, v.h * 0.2, smooth(during(day, 6, 12))) : mix(v.h * 0.2, v.h * 0.5, smooth(during(day, 12, 17.6)));
      glowDisc(c, x, y, size * mix(0.175, 0.075, smooth(during(day, 6, 10))) + size * 0.05 * during(day, 14, 17.6), p.sun, 0.34);
    }
    function glowDisc(c, x, y, r, color, glow) {
      const halo = c.createRadialGradient(x, y, r * 0.8, x, y, r * 3.4);
      halo.addColorStop(0, css(blend(color, WHITE, 0.3), glow));
      halo.addColorStop(1, css(blend(color, WHITE, 0.3), 0));
      c.fillStyle = halo;
      c.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
      disc(c, x, y, r, css(color));
    }

    function aurora(c, v, strength) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      const t = v.time * 0.16;
      const wide = max(8, v.w / 130);
      veil.forEach((strip, k) => {
        for (let x = -wide; x < v.w + wide; x += wide) {
          const f = x / v.w + v.pos * 0.12;
          const fold = sin(f * 5.1 + t * 1.3 + k * 2.1) + 0.5 * sin(f * 11.7 - t * 1.9 + k);
          const foot = v.h * (0.3 + k * 0.085 + 0.05 * fold);
          const high = v.h * (0.24 + 0.09 * sin(f * 7.3 + t + k * 1.7));
          const ray = 0.55 + 0.45 * sin(f * 47 + t * 5 + k * 3) * sin(f * 19 - t * 3);
          c.globalAlpha = clamp(strength * ray * (0.36 - k * 0.07) * (0.6 + 0.4 * sin(f * 3.1 - t + k)), 0, 1);
          c.drawImage(strip, x, foot - high, wide + 1, high);
        }
      });
      c.restore();
    }

    const skyMoves = (v) => lightNow(v.pos).stars > 0.02;

    // ---------------------------------------------------------- land

    function range(c, v, { depth, base, height, gap, seed, tones, sun }) {
      const { u } = plan;
      const step = gap * u;
      const off = v.pos * v.w * depth;
      const from = floor(off / step - MARGIN);
      const to = ceil((off + v.w) / step + MARGIN);
      for (const odd of [1, 0]) {
        for (let j = from; j <= to; j++) {
          if ((((j % 2) + 2) % 2) !== odd) continue;
          const h = height * u * (0.6 + 0.55 * noise(seed + j)) * (odd ? 1 : 0.78);
          mountain(c, (j + 0.5 + (noise(seed + j + 40) - 0.5) * 0.5) * step - off, base, h, h * (1.05 + 0.5 * noise(seed + j + 80)), seed + j * 7, tones, sun);
        }
      }
    }
    // the air in front of a range: thicker towards its foot
    function haze(c, v, p, high, strength) {
      const g = c.createLinearGradient(0, plan.ground - high, 0, plan.ground);
      g.addColorStop(0, css(p.low, 0));
      g.addColorStop(1, css(p.low, strength));
      c.fillStyle = g;
      c.fillRect(0, plan.ground - high, v.w, high + 20);
    }

    function land(c, v) {
      const p = lightNow(v.pos);
      const { u, tall } = plan;
      const sun = sunSide(p);
      const base = plan.ground + 14 * u;

      range(c, v, { depth: 0.16, base, height: 215, gap: 250, seed: 11, tones: p.far, sun });
      haze(c, v, p, 210 * u, 0.62);
      range(c, v, { depth: 0.38, base, height: 135, gap: 205, seed: 53, tones: p.hill, sun });
      haze(c, v, p, 120 * u, 0.5);

      // each slide's own massif, opposite its content
      const depth = 0.9;
      for (let i = max(0, floor(v.pos) - 1); i <= min(n - 1, ceil(v.pos) + 1); i++) {
        const { side } = marks[i];
        const tallest = plan.letters && plan.letters.slide === i ? 330 : side && !tall ? 370 : 120;
        const at = plan.letters && plan.letters.slide === i ? 0.74 : side === 'left' ? 0.77 : side === 'right' ? 0.23 : 0.5;
        const x = (i + at) * v.w - (i * (1 - depth) + v.pos * depth) * v.w;
        const spread = side && !tall ? 1 : 1.9;
        mountain(c, x - 210 * u * spread, base, tallest * u * 0.55, 200 * u, i * 31 + 4, p.near, sun);
        mountain(c, x + 215 * u * spread, base, tallest * u * 0.66, 230 * u, i * 31 + 9, p.near, sun);
        mountain(c, x, base, tallest * u * (0.88 + 0.2 * noise(i + 2)), max(200, tallest * 0.86) * u, i * 31 + 1, p.near, sun);
      }
      haze(c, v, p, 90 * u, 0.42);

      woods(c, v, p, sun);
      snowfield(c, v, p);
      if (plan.python) track(c, v, p);
      eachLandmark(v, (mark, x, y, s) => {
        if (!mark.still) return;
        c.save();
        c.translate(x, y);
        // its shadow, away from the sun
        c.save();
        c.transform(1, 0, 0.9 * -sun, 0.16, 0, 0);
        c.fillStyle = css(p.dune, 0.75);
        c.beginPath();
        c.ellipse(0, -90 * s, 60 * s, 110 * s, 0, 0, TAU);
        c.fill();
        c.restore();
        c.scale(s, s);
        mark.still(c, p, accent);
        c.restore();
      });
    }

    function woods(c, v, p, sun) {
      const { u } = plan;
      const off = v.pos * v.w * 0.97;
      const step = 17 * u;
      for (let j = floor(off / step) - 3; j < (off + v.w) / step + 3; j++) {
        const thick = noise(floor(j / 15) + 7) * 0.9 - 0.18 + 0.25 * sin(j * 0.21);
        if (noise(j + 0.7) > thick) continue;
        const x = j * step + noise(j) * step - off;
        tree(c, x, ground(x + v.pos * v.w) + 9 * u, u * (22 + 34 * noise(j + 3)), p, sun);
      }
    }

    // the snow's colour down the screen: lit at the top, bluer towards the reader
    function snowFill(c, v, p) {
      const g = c.createLinearGradient(0, plan.ground - 10, 0, v.h);
      g.addColorStop(0, css(p.snow));
      g.addColorStop(0.4, css(blend(p.snow, p.dune, 0.2)));
      g.addColorStop(1, css(blend(p.snow, p.dune, 0.85)));
      return g;
    }
    function snowfield(c, v, p) {
      const { u } = plan;
      const off = v.pos * v.w;
      c.beginPath();
      c.moveTo(0, v.h);
      for (let x = 0; x <= v.w + 8; x += 8) c.lineTo(x, ground(x + off));
      c.lineTo(v.w + 8, v.h);
      c.closePath();
      c.fillStyle = snowFill(c, v, p);
      c.fill();
      // drifts: a crisp crest, soft below
      const step = 300 * u;
      for (let j = floor(off / step) - 2; j < (off + v.w) / step + 1; j++) {
        const x = (j + 0.6 * noise(j + 2)) * step - off;
        const y = plan.ground + u * (24 + 118 * noise(j + 17));
        const w = u * (220 + 260 * noise(j + 5));
        const h = u * (18 + 20 * noise(j + 8));
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(x + w * 0.28, y - h * 1.1, x + w * 0.62, y - h * 0.7, x + w, y + h * 0.35);
        c.bezierCurveTo(x + w * 0.72, y + h * 1.7, x + w * 0.3, y + h * 1.6, x, y);
        const g = c.createLinearGradient(0, y - h, 0, y + h * 1.5);
        g.addColorStop(0, css(p.dune, 0.85));
        g.addColorStop(1, css(p.dune, 0));
        c.fillStyle = g;
        c.fill();
      }
    }

    function eachLandmark(v, draw) {
      const { u, tall } = plan;
      for (let i = max(0, floor(v.pos) - 1); i <= min(n - 1, ceil(v.pos) + 1); i++) {
        const { landmark, side, at } = marks[i];
        if (!landmark) continue;
        const f = at != null ? at : side === 'right' ? 0.22 : 0.77;
        const x = (i - v.pos + (tall ? 0.62 : f)) * v.w;
        if (x < -500 * u || x > v.w + 500 * u) continue;
        draw(landmark, x, ground(x + v.pos * v.w) + 26 * u, u * (tall ? 0.6 : 1.12));
      }
    }

    // ---------------------------------------------------------- the python

    // where along its way the head is
    function headAt(v) {
      const { heads } = plan.python;
      const i = clamp(floor(v.pos), 0, n - 1);
      return mix(heads[i], heads[min(n - 1, i + 1)], v.pos - i);
    }

    // the groove it leaves in the snow
    function track(c, v, p) {
      const { way, count, thick } = plan.python;
      const to = floor(headAt(v) - count * 0.7);
      const off = v.pos * v.w;
      for (const [dy, tone, wide] of [[0, blend(p.dune, p.near[1], 0.28), 0.62], [thick * 0.2, p.snow, 0.3]]) {
        c.beginPath();
        let pen = false;
        for (let i = 0; i < to; i += 3) {
          const [x, y] = way[i];
          const show = x > off - 60 && x < off + v.w + 60 && y > plan.ground + 4;
          if (show && pen) c.lineTo(x - off, y + dy);
          else if (show) c.moveTo(x - off, y + dy);
          pen = show;
        }
        c.strokeStyle = css(tone, 0.55);
        c.lineWidth = thick * wide;
        c.lineCap = c.lineJoin = 'round';
        c.stroke();
      }
    }

    // draws the parts of it that lie in front of the letters (front: 1) or behind them (0)
    function python(c, v, front) {
      const p = lightNow(v.pos);
      const { way, count, thick } = plan.python;
      const off = v.pos * v.w;
      const creep = v.still ? 0 : sin(v.time * 0.8) * thick * 0.1 / STEP;
      const head = clamp(headAt(v) + creep, 8, way.length - 1.01);
      const night = 1 - p.light;
      const skin = blend(accent, p.tree, night * 0.14);
      const deep = blend(skin, [58, 10, 34], 0.58);
      const pale = blend([255, 236, 214], p.dune, night * 0.35);

      // the middle of the body d steps behind the head: [x, y, front?, nx, ny]
      const spot = (d) => {
        const s = clamp(head - d, 0, way.length - 1.01);
        const i = floor(s);
        const [a, b] = [way[i], way[i + 1]];
        const [q, r] = [way[max(0, i - 2)], way[min(way.length - 1, i + 3)]];
        const len = hypot(r[0] - q[0], r[1] - q[1]) || 1;
        return [mix(a[0], b[0], s - i) - off, mix(a[1], b[1], s - i), a[2], -(r[1] - q[1]) / len, (r[0] - q[0]) / len];
      };
      const radius = (d) => {
        const f = d / count;
        const body = f < 0.12 ? mix(0.34, 0.5, smooth(f / 0.12)) : 0.5;
        return thick * (f > 0.62 ? body * (1 - ((f - 0.62) / 0.38) ** 1.7) + 0.02 : body);
      };

      // stretches of it on this side of the letters
      const runs = [];
      let run = null;
      for (let d = 0; d <= count; d += 1.5) {
        const at = spot(d);
        const visible = at[2] === front && at[0] > -thick * 2 && at[0] < v.w + thick * 2;
        if (visible) {
          if (!run) { run = []; runs.push(run); if (d) run.push([d - 1.5, spot(d - 1.5)]); }
          run.push([d, at]);
        } else if (run) { run.push([d, at]); run = null; }
      }

      for (const r of runs) {
        if (r.length < 2) continue;
        const edge = (side, grow = 1, dx = 0, dy = 0) => r.map(([d, [x, y, , nx, ny]]) => [x + nx * radius(d) * side * grow + dx, y + ny * radius(d) * side * grow + dy]);
        const shape = (dx, dy) => [...edge(1, 1, dx, dy), ...edge(-1, 1, dx, dy).reverse()];
        poly(c, shape(thick * 0.06, thick * 0.26), css(blend(p.tree, p.dune, 0.25), 0.26));
        poly(c, shape(0, 0), css(skin));
        // the side away from the light, and a gleam along its back
        const under = r.map(([d, [x, y, , nx, ny]]) => { const s = ny >= 0 ? 1 : -1; return [[x + nx * radius(d) * s, y + ny * radius(d) * s], [x + nx * radius(d) * 0.35 * s, y + ny * radius(d) * 0.35 * s]]; });
        poly(c, [...under.map((q) => q[0]), ...under.map((q) => q[1]).reverse()], css(deep, 0.34));
        // its pattern: a chain of diamonds, rimmed in cream
        const gap = thick * 1.55 / STEP;
        for (let k = ceil((r[0][0] - gap) / gap); k * gap <= r[r.length - 1][0] + gap; k++) {
          const mid = (k + 0.9) * gap;
          if (mid > count * 0.93 || mid < r[0][0] || mid > r[r.length - 1][0]) continue;
          const half = gap * 0.42;
          const diamond = (size) => {
            const points = [];
            for (const [along, out] of [[-1, 0], [-0.45, 0.62], [0.45, 0.62], [1, 0], [0.45, -0.62], [-0.45, -0.62]]) {
              const [x, y, , nx, ny] = spot(mid + along * half * size);
              points.push([x + nx * radius(mid) * out * size, y + ny * radius(mid) * out * size]);
            }
            return points;
          };
          poly(c, diamond(1.16), css(pale, 0.92));
          poly(c, diamond(0.92), css(deep));
          const [x, y, , nx, ny] = spot(mid + gap * 0.5);
          for (const side of [1, -1]) disc(c, x + nx * radius(mid) * 0.62 * side, y + ny * radius(mid) * 0.62 * side, thick * 0.055, css(pale, 0.8));
        }
      }

      const tip = spot(0);
      if (tip[2] === front && tip[0] > -thick * 4 && tip[0] < v.w + thick * 4) drawHead(c, v, p, tip, { skin, deep, pale, thick });
    }

    function drawHead(c, v, p, [x, y, , nx, ny], { skin, deep, pale, thick }) {
      c.save();
      c.translate(x, y);
      // nx, ny is a quarter turn from the way it goes
      c.rotate(Math.atan2(-nx, ny) + (v.still ? 0 : sin(v.time * 0.9) * 0.08));
      c.scale(thick, thick);
      // the tongue, twice, every few seconds
      const beat = v.still ? 0.3 : v.time % 4.6;
      const out = beat < 0.9 ? abs(sin(beat / 0.9 * TAU)) : 0;
      if (out > 0.05) {
        const wag = sin(v.time * 26) * 0.05;
        line(c, [[0.98, 0], [1.02 + 0.42 * out, wag]], css([74, 14, 40]), 0.055);
        line(c, [[1.22 + 0.42 * out, wag - 0.12], [1.02 + 0.42 * out, wag], [1.22 + 0.42 * out, wag + 0.12]], css([74, 14, 40]), 0.045);
      }
      const shape = (grow) => {
        c.beginPath();
        c.moveTo(-0.5, -0.34 * grow);
        c.bezierCurveTo(-0.2, -0.38 * grow, -0.02, -0.66 * grow, 0.26, -0.6 * grow);
        c.bezierCurveTo(0.62, -0.54 * grow, 0.86, -0.36 * grow, 1, -0.17 * grow);
        c.bezierCurveTo(1.07, -0.06, 1.07, 0.06, 1, 0.17 * grow);
        c.bezierCurveTo(0.86, 0.36 * grow, 0.62, 0.54 * grow, 0.26, 0.6 * grow);
        c.bezierCurveTo(-0.02, 0.66 * grow, -0.2, 0.38 * grow, -0.5, 0.34 * grow);
        c.closePath();
      };
      shape(1);
      c.fillStyle = css(skin);
      c.fill();
      // an arrowhead on its crown
      poly(c, [[0.72, 0], [0.16, -0.3], [-0.42, -0.14], [-0.2, 0], [-0.42, 0.14], [0.16, 0.3]], css(deep));
      for (const side of [-1, 1]) {
        line(c, [[-0.1, 0.44 * side], [0.42, 0.42 * side], [0.88, 0.2 * side]], css(pale, 0.9), 0.055);
        disc(c, 0.46, 0.4 * side, 0.115, css([255, 214, 92]));
        c.beginPath();
        c.ellipse(0.47, 0.4 * side, 0.08, 0.035, 0, 0, TAU);
        c.fillStyle = css([20, 10, 30]);
        c.fill();
        disc(c, 0.93, 0.08 * side, 0.022, css(deep));
      }
      c.restore();
    }

    // ---------------------------------------------------------- what moves by itself

    const flakes = [];
    function makeSnow(v) {
      const heavy = words.has('heavy') ? 2.4 : 1;
      const count = clamp(v.w * v.h / 8200, 50, 200) * heavy;
      flakes.length = 0;
      flakes.area = v.w * v.h;
      for (let i = 0; i < count; i++) {
        const z = 0.35 + noise(i + 0.11) ** 2 * 1.35;
        flakes.push({ x: noise(i + 4.4), y: noise(i + 8.8), z, sway: noise(i + 2.2) * TAU, front: z > 1.25 });
      }
    }
    // moves the flakes on; the deck's own speed blows them back
    function blow(v) {
      if (v.still) return;
      for (const f of flakes) {
        f.y += v.dt * (0.035 + 0.055 * f.z);
        f.x -= v.dt * (0.012 * f.z + v.speed * f.z * 0.9 + 0.01 * sin(v.time * 0.7 + f.sway));
        if (f.y > 1.02) f.y -= 1.05;
        f.x = ((f.x % 1.04) + 1.04) % 1.04;
      }
    }
    function snowfall(c, v, p, front) {
      const wind = clamp(v.speed * 16, -46, 46);
      c.lineCap = 'round';
      for (const f of flakes) {
        if (f.front !== front) continue;
        const x = (f.x - 0.02) * v.w + sin(v.time * 0.9 + f.sway) * 9 * f.z;
        const y = f.y * v.h;
        const r = f.z * 1.75 * clamp(plan.u, 0.7, 1.4);
        const alpha = (front ? 0.85 : 0.9) * (0.55 + 0.45 * min(1, f.z));
        if (abs(wind) > 2) line(c, [[x, y], [x + wind * f.z, y - abs(wind) * 0.06]], css(WHITE, alpha * 0.8), r * 1.5);
        else disc(c, x, y, r, css(WHITE, alpha));
      }
    }

    function live(c, v) {
      const p = lightNow(v.pos);
      eachLandmark(v, (mark, x, y, s) => {
        if (!mark.live) return;
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        mark.live(c, p, accent, v.still ? 1.2 : v.time);
        c.restore();
      });
      if (plan.python) python(c, v, 0);
      if (!v.paper) blow(v);
      snowfall(c, v, p, false);
    }

    function front(c, v) {
      const p = lightNow(v.pos);
      const { letters } = plan;
      const off = letters ? (v.pos - letters.slide) * v.w : 0;
      if (letters && abs(off) < v.w) {
        c.save();
        c.translate(-off, 0);
        mound(c, v, p, letters);
        c.restore();
        if (plan.python) python(c, v, 1);
        c.save();
        c.translate(-off, 0);
        plan.fell = v.still ? 1 : min(1, plan.fell + v.dt / 16);
        settled(c, p, letters.size, 0.3 + 0.7 * smooth(plan.fell));
        c.restore();
      } else if (plan.python) python(c, v, 1);
      snowfall(c, v, p, true);
    }

    // the snow the letters stand in
    function mound(c, v, p, { size, lines }) {
      const row = lines[lines.length - 1];
      const end = row[row.length - 1];
      const [x0, x1] = [row[0].x - size * 0.5, end.x + end.width + size * 0.45];
      const base = row[0].base;
      const top = (x) => {
        const f = during(x, x0, x1);
        const rise = min(1, during(f, 0, 0.14), during(1 - f, 0, 0.14));
        return base + size * mix(0.1, -0.035, smooth(rise)) + size * 0.022 * sin(x / (size * 0.19)) * rise;
      };
      c.beginPath();
      c.moveTo(x0, base + size * 0.16);
      for (let x = x0; x <= x1; x += 6) c.lineTo(x, top(x));
      c.lineTo(x1, base + size * 0.16);
      c.closePath();
      const g = c.createLinearGradient(0, base - size * 0.06, 0, base + size * 0.16);
      g.addColorStop(0, css(p.snow));
      g.addColorStop(0.5, css(blend(p.snow, p.dune, 0.12)));
      g.addColorStop(1, css(blend(p.snow, p.dune, 0.2), 0));
      c.fillStyle = g;
      c.fill();
    }

    function settled(c, p, size, load) {
      for (const { run, depth } of plan.ledges) {
        c.beginPath();
        run.forEach(([x, y], i) => (i ? c.lineTo(x, y - depth[i] * load) : c.moveTo(x, y + 1)));
        for (let i = run.length - 1; i >= 0; i--) {
          const drip = max(0, sin(run[i][0] / (size * 0.034)) * noise(floor(run[i][0] / (size * 0.1)) + 3));
          c.lineTo(run[i][0], run[i][1] + 1 + min(depth[i], size * 0.05) * load * (0.12 + 0.62 * drip));
        }
        c.closePath();
        c.fillStyle = css(p.snow);
        c.fill();
      }
    }

    return { layout, changed, isLight: (i) => lightAt(hourOf(i)).light > 0.5, skyMoves, sky, land, live, front };
  });
})();
