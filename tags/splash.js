/*
 * tags/splash.js: the <splash> tag, a showcase block at the very start of a page, for
 * an intro page or a website's home: a large title, a tagline, buttons and a picture
 * on a decorated background, to set the page apart from the rest of the documentation.
 *
 * At the start of the page it is shown across the whole window, above the page and its
 * headings column ("On this page"); js/app.js moves it there. Anywhere else it is shown
 * in place, as a banner.
 *
 *   <splash flavor="aurora" height="half">
 *   ![Logo](logo.svg)
 *
 *   <pill blue>v2.0 is out</pill>
 *
 *   # Notebook
 *
 *   > Write it down once, find it forever.
 *
 *   Plain Markdown files, a fast viewer and no build step.
 *
 *   - Works offline
 *   - Themes and dark mode
 *
 *   [Get started](#install) [GitHub](https://github.com/)
 *   </splash>
 *
 * Its parts are recognised by what they are, so the body is ordinary Markdown:
 *   an image alone in a paragraph     the logo (in the split flavor: the picture beside
 *                                     the text)
 *   ![background](url or #hex)        the background: an image, or a colour (the text
 *                                     turns light on a dark one)
 *   pills alone in a paragraph        a badge above the title
 *   the first heading (any level)     the title, large
 *   a blockquote                      the tagline, under the title
 *   a bulleted list                   the features: a row of ticked chips
 *   a paragraph of nothing but links  buttons: the first filled, the others outlined
 *   <cards>                           feature cards, in a row under the rest
 *   anything else (text, code...)     as written
 *
 * Attributes (each value of flavor, height and align also works as a bare word:
 * <splash split full>)
 *   flavor   aurora     soft glows in the accent colour (default)
 *            split      the text beside a picture (a logo, a drawing) in a soft glow
 *            photo      a tall picture filling one half, edge to edge; the text on the other
 *            cover      a calm picture across the whole splash, shaded behind the text only;
 *                       the text is light or dark to suit the picture (see text=)
 *            poster     a busy picture across the whole splash and a huge title (a word or
 *                       two) that inverts the colours under it, so it reads on anything
 *            solid      a solid colour (the accent, or ![background](#hex)); the picture
 *                       large in the middle, the text under it
 *            glass      a pane of frosted glass holding the text, over floating orbs of the
 *                       accent colours, or over a picture (image="..." or ![background](url))
 *            fluted     reeded glass over drifting colour (or over a picture), light text
 *            prism      the text beside a stack of floating glass cards (or a picture on one)
 *            soft       moulded from the page's own colour: the picture in a raised disc
 *            controls   the text beside a soft control panel: a dial, a switch, a slider
 *            brutal     a flat, loud colour, ink outlines, stickers and a marquee of stars
 *            bento      every part in its own tile of the palette, outlined in ink
 *            vapor      a synthwave sunset: a striped sun, a moving neon grid, chrome type
 *            window     the text in an old desktop window, among other windows
 *            arcade     a pixel title screen: stars, a skyline, a menu of the features
 *            magazine   a magazine cover: a masthead, cover lines, the picture beside them
 *            swiss      a Swiss poster: huge grotesk type, a red disc, bars and an arrow
 *            broadsheet a newspaper's front page: a masthead, a headline, columns
 *            backline   a guitar amplifier: the text on its grille cloth, a knob for each feature
 *            sundry     an open notebook: the features are its index tabs, the picture taped in
 *            circuitry  the text on a chip, wired into a circuit board; pulses run along the
 *                       traces
 *            pipes      glossy pipes that build themselves around the text, with ball joints,
 *                       a valve and a gauge
 *            waves      layers of water rolling along the bottom, under a pale sun
 *            contours   a topographic map: height lines around a summit, a trail up to it
 *            mosaic     the text beside a wall of geometric tiles, some of them turning
 *            workbench  for a library or framework: the text beside a code editor holding the
 *                       first code block; a one-line code block is a command to copy
 *            launchpad  for a documentation home: a centred title, a command to copy, and the
 *                       cards joined into one index
 *            blueprint  for an architecture or a design: a technical drawing with one layer for
 *                       each feature, numbered to match the list
 *            spotlight  dark, with a beam of light and a grid
 *            minimal    the page's own colours over a fine dot grid
 *            image      a picture behind a dark veil
 *            (`style` and `variant` work too)
 *   height   half (default: at least half the window), full (the whole window, with an
 *            arrow down to the page), auto (as tall as its content)
 *   align    center or left. Default: left for split, photo, cover, prism, controls,
 *            brutal, bento, magazine, swiss, backline, sundry, contours, mosaic,
 *            workbench and blueprint; else center
 *   side     right (default) or left: where the picture goes in split and photo, the editor
 *            in workbench and the tiles in mosaic
 *   text     cover only: auto (default: measured from the picture), light or dark
 *   color    an accent for this splash only: red, orange, yellow, lime, green, teal,
 *            blue, indigo, purple, pink, brown, grey, or a #hex colour
 *   image    the picture: the background (image, cover, poster) or the one beside the
 *            text (split, photo); with no flavor named, image="..." means image
 * The pictures of image, cover, poster, glass and fluted come from image="..." or
 * ![background](url); those of split, photo, prism, brutal, bento, magazine and swiss go
 * beside the text.
 *
 * The flavors made for the themes (fluted ... sundry) are styled in their own sheets:
 * tags/splash-superglass.css, splash-neumorphic.css, splash-neobrutalist.css,
 * splash-retro.css, splash-editorial.css, splash-backline.css and splash-sundry.css. circuitry, pipes,
 * waves, contours and mosaic are in splash-scenes.css; workbench, launchpad and blueprint in
 * splash-software.css. Those that CSS alone cannot draw have an inline SVG (ART, below), coloured by the stylesheet.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const FLAVORS = ['aurora', 'split', 'photo', 'cover', 'poster', 'solid', 'glass', 'spotlight', 'minimal', 'image',
    'fluted', 'prism', 'soft', 'controls', 'brutal', 'bento', 'vapor', 'window', 'arcade', 'magazine', 'swiss', 'broadsheet',
    'backline', 'sundry', 'circuitry', 'pipes', 'waves', 'contours', 'mosaic', 'workbench', 'launchpad', 'blueprint'];
  const HEIGHTS = ['half', 'full', 'auto'];
  const ALIGNS = ['center', 'left'];
  const SIDES = ['right', 'left'];
  const TEXTS = ['auto', 'light', 'dark'];
  const BESIDE = ['split', 'photo', 'prism', 'brutal', 'bento', 'magazine', 'swiss'];   // the picture beside the text
  const BEHIND = ['image', 'cover', 'poster', 'glass', 'fluted'];   // the picture behind everything
  const TEXT_OPEN = '<div class="splash-text">';
  const OPTIONAL = ['glass', 'fluted'];                  // ... which may also do without one
  const ALWAYS_DARK = ['spotlight', 'image', 'poster', 'fluted', 'vapor', 'arcade', 'circuitry', 'blueprint'];   // light text
  const LEFT_ALIGNED = ['split', 'photo', 'cover', 'prism', 'controls', 'brutal', 'bento', 'magazine', 'swiss',
    'backline', 'sundry', 'contours', 'mosaic', 'workbench', 'blueprint'];
  const COMMANDS = ['workbench', 'launchpad', 'blueprint'];   // a one-line code block is a command to copy
  // each family of flavors has a stylesheet of its own
  const SHEETS = ['splash-superglass.css', 'splash-neumorphic.css', 'splash-neobrutalist.css', 'splash-retro.css', 'splash-editorial.css',
    'splash-backline.css', 'splash-sundry.css', 'splash-scenes.css', 'splash-software.css'];
  const COLORS = {
    red: '#ef4444', orange: '#f97316', yellow: '#eab308', lime: '#84cc16', green: '#22c55e',
    teal: '#14b8a6', blue: '#3b82f6', indigo: '#6366f1', purple: '#a855f7', violet: '#8b5cf6',
    pink: '#ec4899', brown: '#a16207', grey: '#64748b', gray: '#64748b',
  };
  const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

  const IMAGE_ONLY = /^\s*!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)\s*$/;
  const BACKGROUND_ALT = /^(background|bg|color|colour)$/i;
  const PILLS_ONLY = /^\s*((?:<span class="pill [^"]*"[^>]*>[^<]*<\/span>\s*)+)$/;

  const warn = (msg) => { if (global.console) console.warn(`[mdview] <splash>: ${msg}`); };

  // relative luminance of a #hex colour, 0 (black) to 1 (white)
  function luminance(hex) {
    let h = hex.slice(1);
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const [r, g, b] = [0, 2, 4].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // one setting from the attributes: name="value", or (when bare) a bare word that is a
  // known value
  function pick(attrs, names, values, fallback, bare = true) {
    for (const n of names) {
      if (typeof attrs[n] !== 'string') continue;
      const v = attrs[n].trim().toLowerCase();
      if (values.includes(v)) return v;
      warn(`${n}="${attrs[n]}" is not one of ${values.join(', ')}; using ${fallback}.`);
      return fallback;
    }
    return (bare && values.find((v) => attrs[v] === true)) || fallback;
  }

  // a paragraph of nothing but links (spaces, · and | between them): the buttons
  function asButtons(html) {
    const inner = /^<p>([\s\S]*)<\/p>\s*$/.exec(html.trim());
    if (!inner) return null;
    const links = inner[1].match(/<a [^>]*>[\s\S]*?<\/a>/g);
    if (!links || inner[1].replace(/<a [^>]*>[\s\S]*?<\/a>/g, '').replace(/[\s·|•]|&middot;|<br>/g, '') !== '') return null;
    return links.map((a, i) => a.replace(/^<a /, `<a class="splash-button ${i === 0 ? 'splash-button-primary' : 'splash-button-secondary'}" `)).join('');
  }

  // ------------------------------------------------------------------ drawings

  // Inline SVG for the flavors that CSS alone cannot draw. Only shapes and classes: the
  // colours and the movement are in the stylesheets. pathLength lets one dash rule fit
  // paths of every length.
  const num = (v) => String(Math.round(v * 10) / 10);
  const line = (points) => 'M' + points.map(([x, y]) => `${num(x)} ${num(y)}`).join('L');
  const drawing = (box, body, fit = 'xMidYMid slice') =>
    `<svg class="splash-art" viewBox="${box}" preserveAspectRatio="${fit}" aria-hidden="true" focusable="false">${body}</svg>`;
  let drawn = 0;   // makes the ids inside a drawing unique on the page

  // a line through points on a grid, its corners rounded
  function bent(points, r) {
    let d = `M${points[0].join(' ')}`;
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i];
      const towards = ([px, py]) => {
        const len = Math.hypot(px - x, py - y), k = Math.min(r, len / 2) / len;
        return `${num(x + (px - x) * k)} ${num(y + (py - y) * k)}`;
      };
      d += `L${towards(points[i - 1])}Q${x} ${y} ${towards(points[i + 1])}`;
    }
    return d + `L${points[points.length - 1].join(' ')}`;
  }

  // The board around the chip, drawn from the chip's middle at its true size: the traces
  // leave at the pitch of its pins (24px, see splash-scenes.css), then fan out.
  function drawCircuitry() {
    const traces = [], vias = [];
    const trace = (points, via) => { traces.push(line(points)); if (via) vias.push(points[points.length - 1]); };
    const SIDE_ENDS = [0, 575, 0, 660, 0, 705];             // 0: runs on, off the board
    const TOP_ENDS = [0, 352, 0, 385, 0, 0, 430, 0, 470, 0];
    for (const side of [-1, 1]) {
      for (const half of [-1, 1]) {
        SIDE_ENDS.forEach((end, k) => {
          const y = 12 + 24 * k, far = y * 2.4;
          const points = [[0, y], [430, y], [430 + far - y, far]];
          if (end) points.push([end, far]);
          else points.push([1200, far]);
          trace(points.map(([px, py]) => [px * side, py * half]), end);
        });
        TOP_ENDS.forEach((end, k) => {
          const x = 12 + 24 * k, far = x * 1.9, turned = 290 + far - x;
          trace([[x, 0], [x, 290], [far, turned], [far, end ? Math.max(end, turned + 12) : 700]]
            .map(([px, py]) => [px * side, py * half]), end);
        });
      }
    }
    const parts = [];
    for (const [x, y] of [[560, -378], [612, -378], [664, -378], [-664, 378], [-612, 378], [-560, 378], [-600, -372], [600, 372]]) {
      parts.push(`<g transform="translate(${x} ${y})"><path class="ci-pad" d="M-17-8h9v16h-9zM8-8h9v16H8z"/><path class="ci-part" d="M-10-9h20V9h-20z"/></g>`);
    }
    for (const x of [-960, 960]) {
      let pins = '';
      for (let y = -168; y <= 168; y += 24) pins += `M${x - 78} ${y - 3}h156v6h-156z`;
      parts.push(`<path class="ci-pad" d="${pins}"/><rect class="ci-part" x="${x - 66}" y="-190" width="132" height="380" rx="8"/><circle class="ci-mark" cx="${x - 44}" cy="-168" r="6"/>`);
    }
    return drawing('-1200 -700 2400 1400',
      `<path class="ci-trace" d="${traces.join('')}"/>` +
      traces.filter((_, i) => i % 2 === 0).map((d) => `<path class="ci-pulse" pathLength="100" d="${d}"/>`).join('') +
      vias.map(([x, y]) => `<circle class="ci-via" cx="${num(x)}" cy="${num(y)}" r="6"/>`).join('') + parts.join(''));
  }

  // Pipes: each is one line stroked several times, from its dark edge to a thin gloss, so
  // it looks round. A mask along the same line uncovers it from one end to the other.
  function drawPipes() {
    const id = `splash-pipes-${++drawn}`;
    const PIPES = [   // colour, width, ball joints?, points
      [4, 26, false, [[-40, 640], [230, 640], [230, 250], [370, 250], [370, -40]]],
      [4, 26, false, [[1270, 940], [1270, 560], [1410, 560], [1410, 300], [1640, 300]]],
      [3, 32, true, [[440, -40], [440, 60], [900, 60], [900, 128], [1070, 128], [1070, -40]]],
      [2, 40, false, [[1640, 200], [1480, 200], [1480, 80], [1190, 80], [1190, -40]]],
      [1, 44, true, [[-40, 140], [150, 140], [150, 440], [70, 440], [70, 770], [300, 770], [300, 940]]],
      [3, 32, false, [[420, 940], [420, 842], [1040, 842], [1040, 790], [1190, 790], [1190, 940]]],
      [1, 44, true, [[1640, 470], [1520, 470], [1520, 390], [1330, 390], [1330, 690], [1540, 690], [1540, 940]]],
      [2, 40, true, [[-40, 330], [60, 330], [60, 60], [270, 60], [270, 170], [370, 170]]],
    ];
    let masks = '', body = '';
    PIPES.forEach(([colour, w, balls, points], i) => {
      const d = bent(points, balls ? 4 : w * .9);
      const stroke = (name, width, shift) => `<path class="${name}" stroke-width="${num(width)}" d="${d}"${shift ? ` transform="translate(${num(shift)} ${num(shift)})"` : ''}/>`;
      masks += `<mask id="${id}-${i}" maskUnits="userSpaceOnUse" x="-80" y="-80" width="1760" height="1060"><path class="pi-reveal pi-n${i % 4}" pathLength="1" stroke-width="${w * 2}" d="${d}"/></mask>`;
      let joints = '';
      points.slice(1).forEach(([x, y], j) => {
        const last = j === points.length - 2;
        if (last ? x > 0 && x < 1600 && y > 0 && y < 900 : balls) {
          const r = w * .76;
          joints += `<circle class="pi-edge-fill" cx="${x}" cy="${y}" r="${num(r)}"/><circle class="pi-body-fill" cx="${num(x - r * .07)}" cy="${num(y - r * .07)}" r="${num(r * .88)}"/>` +
            `<circle class="pi-light-fill" cx="${num(x - r * .22)}" cy="${num(y - r * .22)}" r="${num(r * .52)}"/><circle class="pi-gloss-fill" cx="${num(x - r * .36)}" cy="${num(y - r * .36)}" r="${num(r * .17)}"/>`;
        }
      });
      body += `<g class="pi-pipe pi-c${colour}"><g mask="url(#${id}-${i})">` + stroke('pi-shadow', w, 9) +
        stroke('pi-edge', w) + stroke('pi-body', w * .8, -w * .05) + stroke('pi-light', w * .4, -w * .14) + stroke('pi-gloss', w * .1, -w * .24) + joints + '</g>' +
        `<path class="pi-glint pi-n${i % 4}" pathLength="100" stroke-width="${num(w * .3)}" d="${d}"/></g>`;
    });
    let spokes = '';
    for (let a = 0; a < 360; a += 60) spokes += `<path d="M0 0V-34" transform="rotate(${a})"/>`;
    const valve = `<g class="pi-fitted" transform="translate(1330 545)"><g class="pi-valve"><circle r="36"/>${spokes}<circle class="pi-hub" r="9"/></g></g>`;
    const gauge = '<g class="pi-fitted pi-gauge" transform="translate(70 600)"><circle class="pi-rim" r="44"/><circle class="pi-face" r="35"/>' +
      '<path class="pi-ticks" pathLength="100" d="M-19.8 19.8A28 28 0 1 1 19.8 19.8"/><path class="pi-needle" d="M0 6V-24"/><circle class="pi-pin" r="4.5"/></g>';
    return drawing('0 0 1600 900', `<defs>${masks}</defs>${body}${valve}${gauge}`);
  }

  // Four swells, each twice as wide as the drawing and repeating, so it can roll for ever.
  function drawWaves() {
    const WAVES = [[70, 34, 1, .4, 2], [140, 30, 2, 2.1, 1], [205, 26, 1, 3.6, 3], [280, 20, 2, 5.2, 1]];
    return drawing('0 0 1600 400', WAVES.map(([y, height, n, phase, m], i) => {
      let d = 'M0 420';
      for (let x = 0; x <= 3200; x += 40) {
        const t = x / 1600 * Math.PI * 2;
        d += `L${x} ${num(y + height * Math.sin(n * t + phase) + height * .4 * Math.sin((n + m) * t + phase * 2))}`;
      }
      return `<path class="wa-wave wa-${i + 1}" d="${d}L3200 420Z"/>`;
    }).join(''), 'none');
  }

  // Rings around a summit, each bent a little more than the one inside it but never far
  // enough to touch; every fifth is an index line, as on a map.
  function drawContours() {
    const cx = 1130, cy = 400;
    const ring = (k) => {
      const r = 46 * k + 10 * Math.sin(k * .9), points = [];
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2;
        const bend = 1 + .16 * Math.sin(2 * a + .6) + .09 * Math.sin(3 * a + 1.7 + k * .07) + .05 * Math.sin(5 * a + k * .16);
        points.push([cx + r * bend * Math.cos(a) * 1.15, cy + r * bend * Math.sin(a) * .9]);
      }
      const middle = (p, q) => `${num((p[0] + q[0]) / 2)} ${num((p[1] + q[1]) / 2)}`;
      return `M${middle(points[47], points[0])}` +
        points.map((p, i) => `Q${num(p[0])} ${num(p[1])} ${middle(p, points[(i + 1) % 48])}`).join('') + 'Z';
    };
    let rings = '';
    for (let k = 26; k >= 1; k--) rings += `<path class="co-ring${k % 5 === 0 ? ' co-index' : ''}" d="${ring(k)}"/>`;
    return drawing('0 0 1600 900', rings +
      '<path class="co-trail" d="M790 940C800 850 930 850 940 760S1080 690 1050 600S1240 560 1210 480S1150 440 1130 402"/>' +
      '<circle class="co-stop" cx="940" cy="760" r="8"/><circle class="co-stop" cx="1050" cy="600" r="8"/>' +
      `<path class="co-summit" d="M${cx} ${cy - 24}l22 38h-44z"/>`);
  }

  // A wall of square tiles. The order comes from a fixed seed, so it is the same each time.
  function drawMosaic() {
    const SHAPES = [
      '<path class="mo-b" d="M0 0H100A100 100 0 0 1 0 100Z"/>',
      '<path class="mo-b" d="M0 0A50 50 0 0 0 100 0Z"/><path class="mo-c" d="M0 100A50 50 0 0 1 100 100Z"/>',
      '<path class="mo-b" d="M0 0H50A50 50 0 0 1 100 50V100H50A50 50 0 0 1 0 50Z"/>',
      '<path class="mo-b" d="M0 0H100A100 100 0 0 1 0 100Z"/><path class="mo-c" d="M0 0H66A66 66 0 0 1 0 66Z"/><path class="mo-a" d="M0 0H33A33 33 0 0 1 0 33Z"/>',
      '<circle class="mo-b" cx="50" cy="50" r="50"/><circle class="mo-c" cx="50" cy="50" r="20"/>',
      '<path class="mo-b" d="M0 0L100 100H0Z"/>',
      '<path class="mo-b" d="M0 0H100V25H0ZM0 50H100V75H0Z"/>',
      '<path class="mo-b" d="M0 0A50 50 0 0 1 0 100ZM50 0A50 50 0 0 1 50 100Z"/>',
    ];
    let seed = 11, tiles = '';
    const next = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 8; x++) {
        tiles += `<g transform="translate(${x * 100} ${y * 100}) rotate(${next(4) * 90} 50 50)"><g class="mo-tile mo-p${next(5)}"><rect class="mo-a" width="100.5" height="100.5"/>${SHAPES[next(SHAPES.length)]}</g></g>`;
      }
    }
    return drawing('0 0 800 900', tiles);
  }

  // Slabs in isometric view, pulled apart: one for each feature (2 to 5), numbered from the
  // top, with dimension lines.
  function drawBlueprint(features) {
    const n = features ? Math.min(5, Math.max(2, features)) : 3;
    const step = n > 3 ? 370 / (n - 1) : 135, half = 180, thick = 24;
    const top = 320 - step * (n - 1) / 2 - thick / 2, cx = 290;
    const rhombus = (x, y, w) => `M${num(x)} ${num(y - w / 2)}L${num(x + w)} ${num(y)}L${num(x)} ${num(y + w / 2)}L${num(x - w)} ${num(y)}Z`;
    const block = (x, y, w, h) => `<path class="bl-solid" d="M${x - w} ${num(y - h)}L${x} ${num(y - h - w / 2)}L${x + w} ${num(y - h)}V${num(y)}L${x} ${num(y + w / 2)}L${x - w} ${num(y)}Z"/>` +
      `<path class="bl-line" d="M${x - w} ${num(y - h)}L${x} ${num(y - h + w / 2)}L${x + w} ${num(y - h)}M${x} ${num(y - h + w / 2)}V${num(y + w / 2)}"/>`;
    let slabs = '', labels = '';
    for (let i = n - 1; i >= 0; i--) {
      const y = top + step * i;
      if (i < n - 1) slabs += `<path class="bl-dash" d="M${cx - half} ${num(y + thick)}v${num(step - thick)}M${cx + half} ${num(y + thick)}v${num(step - thick)}M${cx} ${num(y + thick + half / 2)}v${num(step - thick)}"/>`;
      let detail = '';
      if (i === 0) detail = block(cx - 62, y + 4, 40, 26) + block(cx + 58, y - 2, 46, 40) + block(cx, y + 46, 30, 14);
      else if (i % 3 === 1) detail = `<path class="bl-line" d="${rhombus(cx, y, half * .72)}${rhombus(cx, y, half * .4)}"/>`;
      else if (i % 3 === 2) detail = `<path class="bl-line" d="M${cx - 90} ${num(y - 45)}L${cx + 90} ${num(y + 45)}M${cx + 90} ${num(y - 45)}L${cx - 90} ${num(y + 45)}"/>`;
      else detail = `<path class="bl-line" d="${rhombus(cx - 75, y, 55)}${rhombus(cx + 75, y, 55)}"/>`;
      slabs += `<g class="bl-slab bl-s${i}"><path class="bl-solid" d="M${cx - half} ${num(y)}L${cx} ${num(y - half / 2)}L${cx + half} ${num(y)}v${thick}L${cx} ${num(y + half / 2 + thick)}L${cx - half} ${num(y + thick)}Z"/>` +
        `<path class="bl-line" d="M${cx - half} ${num(y)}L${cx} ${num(y + half / 2)}L${cx + half} ${num(y)}M${cx} ${num(y + half / 2)}v${thick}"/>${detail}</g>`;
      labels += `<path class="bl-thin" d="M${cx + half - 4} ${num(y + thick / 2)}h66"/><circle class="bl-dot" cx="${cx + half - 4}" cy="${num(y + thick / 2)}" r="3.5"/>` +
        `<circle class="bl-ring" cx="${cx + half + 80}" cy="${num(y + thick / 2)}" r="17"/><text x="${cx + half + 80}" y="${num(y + thick / 2 + 5.5)}">${i + 1}</text>`;
    }
    const bottom = top + step * (n - 1) + thick;
    const height = `<path class="bl-thin" d="M${cx - half - 12} ${num(top)}h-44M${cx - half - 12} ${num(bottom)}h-44M${cx - half - 44} ${num(top)}V${num(bottom)}"/>` +
      `<path class="bl-arrow" d="M${cx - half - 44} ${num(top)}l-5 13h10zM${cx - half - 44} ${num(bottom)}l-5-13h10z"/>`;
    return drawing('0 0 600 640', slabs + labels + height, 'xMidYMid meet');
  }

  const ART = { circuitry: drawCircuitry, pipes: drawPipes, waves: drawWaves, contours: drawContours, mosaic: drawMosaic, blueprint: drawBlueprint };

  MDView.markdown.blockTag({
    name: 'splash',
    render(token, h) {
      const a = token.attrs;
      // image="..." without a flavor means the image flavor
      const named = ['flavor', 'flavour', 'style', 'variant'].some((n) => typeof a[n] === 'string') || FLAVORS.some((f) => a[f] === true);
      const flavor = !named && typeof a.image === 'string' ? 'image' : pick(a, ['flavor', 'flavour', 'style', 'variant'], FLAVORS, 'aurora');
      const height = pick(a, ['height', 'size'], HEIGHTS, 'half');
      const align = pick(a, ['align'], ALIGNS, LEFT_ALIGNED.includes(flavor) ? 'left' : 'center');
      // named only: bare "left" is the align, bare "auto" the height
      const side = pick(a, ['side'], SIDES, 'right', false);
      const text = pick(a, ['text', 'tone'], TEXTS, 'auto', false);

      const style = [];
      const classes = ['splash', `splash-${flavor}`, `splash-${height}`, `splash-${align}`, `splash-side-${side}`];

      // its own accent
      if (typeof a.color === 'string' || typeof a.colour === 'string') {
        const raw = String(a.color || a.colour).trim().toLowerCase();
        const hex = COLORS[raw] || (HEX.test(raw) ? raw : null);
        if (hex) {
          style.push(`--splash-accent: ${hex}`, `--splash-on-accent: ${luminance(hex) > 0.45 ? '#111827' : '#ffffff'}`);
          classes.push('splash-colored');
        } else {
          warn(`color="${raw}" is not a colour name (${Object.keys(COLORS).join(', ')}) or a #hex colour.`);
        }
      }

      let picture = typeof a.image === 'string' && a.image.trim() ? h.resolveUrl(a.image, 'image') : null;
      let background = null;
      const main = [];
      let visual = '';
      let extra = '';
      let title = false;
      let features = 0;

      for (const t of token.children) {
        if (t.type === 'paragraph') {
          const img = IMAGE_ONLY.exec(t.text);
          if (img && BACKGROUND_ALT.test(img[1].trim())) {   // ![background](...)
            background = img[2];
            continue;
          }
          if (img) {                                         // the logo / picture
            const html = `<div class="splash-media">${h.renderInline(t.text.trim())}</div>`;
            if (BESIDE.includes(flavor) && !visual) visual = html;
            else main.push(html);
            continue;
          }
          const rendered = h.renderBlocks([t]);
          const buttons = asButtons(rendered);
          if (buttons) { main.push(`<div class="splash-actions">${buttons}</div>`); continue; }
          const inline = h.renderInline(t.text);
          if (!title && PILLS_ONLY.test(inline)) { main.push(`<div class="splash-badge">${inline.trim()}</div>`); continue; }
          // paragraphs in a row share one block (the broadsheet sets it in columns)
          const last = main.length - 1;
          if (last >= 0 && main[last].startsWith(TEXT_OPEN)) main[last] = main[last].slice(0, -'</div>'.length) + rendered + '</div>';
          else main.push(`${TEXT_OPEN}${rendered}</div>`);
        } else if (t.type === 'heading' && !title) {
          title = true;
          main.push(h.renderBlocks([t]).replace(/^<h([1-6])/, '<h$1 class="splash-title"'));
        } else if (t.type === 'blockquote') {
          main.push(`<div class="splash-tagline">${h.renderBlocks(t.children)}</div>`);
        } else if (t.type === 'list' && !t.ordered) {
          if (!features) features = t.items.length;
          main.push(h.renderBlocks([t]).replace(/^<ul/, '<ul class="splash-features"'));
        } else if (t.type === 'cards' || t.type === 'card') {
          extra += h.renderBlocks([t]);
        } else if (t.type === 'code' && COMMANDS.includes(flavor) && !t.text.trim().includes('\n')) {
          main.push(`<div class="splash-command">${h.renderBlocks([t])}</div>`);
        } else if (t.type === 'code' && flavor === 'workbench' && !visual) {
          visual = `<div class="splash-editor">${h.renderBlocks([t])}</div>`;
        } else {
          main.push(h.renderBlocks([t]));
        }
      }

      // the background: a colour, or a picture (which makes the image flavor's veil)
      if (background && HEX.test(background)) {
        style.push(`--splash-bg: ${background}`);
        classes.push('splash-custom-bg');
        if (luminance(background) < 0.2) classes.push('splash-dark');
      } else if (background) {
        picture = h.resolveUrl(background, 'image');
        if (!BEHIND.includes(flavor)) classes.push('splash-has-image');
      }
      // a picture behind everything: a real <img> (no inline CSS, which a strict
      // Content-Security-Policy refuses), filling the splash
      let backdrop = '';
      if (picture && (BEHIND.includes(flavor) || classes.includes('splash-has-image'))) {
        backdrop = `<div class="splash-backdrop" aria-hidden="true"><img src="${h.escapeHtml(picture)}" alt="" decoding="async"></div>`;
      } else if (picture && BESIDE.includes(flavor) && !visual) {
        visual = `<div class="splash-media"><img src="${h.escapeHtml(picture)}" alt=""></div>`;
      }

      // light text on dark backgrounds; a cover's is measured from its picture (below)
      if (flavor === 'cover') {
        if (text === 'dark') classes.push('splash-on-light');
        else classes.push('splash-dark');
      }
      if (ALWAYS_DARK.includes(flavor) || classes.includes('splash-has-image')) classes.push('splash-dark');
      if (OPTIONAL.includes(flavor) && backdrop) classes.push(`splash-${flavor}-photo`);   // over a picture: no orbs, no colour
      if (BEHIND.includes(flavor) && !OPTIONAL.includes(flavor) && !picture) warn(`the ${flavor} flavor needs a picture: image="..." or ![background](...).`);
      if (flavor === 'photo' && !visual) warn('the photo flavor needs a picture: one alone in a paragraph, or image="...".');
      if (!title) warn('it has no heading, so it has no title.');
      if (visual) classes.push('splash-with-visual');
      const auto = flavor === 'cover' && text === 'auto' && backdrop ? ' data-splash-text="auto"' : '';

      const scroll = height === 'full'
        ? '<button class="splash-scroll" type="button" aria-label="Scroll to the page" title="Scroll to the page">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>'
        : '';

      // the board is drawn from the middle of the chip, which is the text's box
      const art = ART[flavor] ? ART[flavor](features) : '';
      const onChip = flavor === 'circuitry';

      // data-toc-skip: its title is a showcase, not a section of the page
      return `<section class="${[...new Set(classes)].join(' ')}" data-splash data-toc-skip${auto}${style.length ? ` style="${h.escapeHtml(style.join('; '))}"` : ''}>` +
        backdrop +
        '<div class="splash-decor" aria-hidden="true">' + '<span></span>'.repeat(6) + (onChip ? '' : art) + '</div>' +
        '<div class="splash-inner">' +
        `<div class="splash-main">\n${main.join('\n')}\n${onChip ? art : ''}</div>` +
        (visual ? `<div class="splash-visual">${visual}</div>` : '') +
        (extra ? `<div class="splash-extra">\n${extra}\n</div>` : '') +
        '</div>' + scroll + '</section>';
    },
  });

  // ------------------------------------------------------------------ page behaviour

  if (typeof document === 'undefined') return;

  // The arrow of a full-height splash: down to where the page begins, under the header.
  document.addEventListener('click', (e) => {
    const button = e.target.closest && e.target.closest('.splash-scroll');
    if (!button) return;
    const splash = button.closest('.splash');
    const header = document.querySelector('.topbar');
    const top = splash.getBoundingClientRect().bottom + window.scrollY - (header ? header.offsetHeight : 0);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  });

  // A cover with text="auto": the picture's brightness, where the text sits, picks the
  // text's colour. A light picture gets dark text (on a pale shade), a dark one light
  // text. A picture from another site that does not allow it cannot be measured: it
  // keeps light text on a dark shade, which reads on most pictures.
  // MDView.pictureBrightness: also for a slide's background (js/slideshow.js).
  MDView.pictureBrightness = brightness;
  function brightness(img, left) {
    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    // as drawn: object-fit cover, centred, so measure the same crop
    const w = img.naturalWidth, h = img.naturalHeight, box = img.getBoundingClientRect();
    if (!w || !h) return null;
    const bw = box.width || w, bh = box.height || h;   // not laid out: the whole picture
    const scale = Math.max(bw / w, bh / h);
    const sw = Math.min(w, bw / scale), sh = Math.min(h, bh / scale);
    ctx.drawImage(img, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, size, size);
    let data;
    try { data = ctx.getImageData(0, 0, size, size).data; } catch { return null; }
    // the text's part of the picture: its left 60% (left-aligned) or the middle
    const [x0, x1] = left ? [0, Math.round(size * .6)] : [Math.round(size * .2), Math.round(size * .8)];
    let sum = 0, n = 0;
    for (let y = Math.round(size * .15); y < Math.round(size * .85); y++) {
      for (let x = x0; x < x1; x++) {
        const i = (y * size + x) * 4;
        sum += (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
        n++;
      }
    }
    return n ? sum / n : null;
  }

  function measureCovers() {
    for (const splash of document.querySelectorAll('.splash[data-splash-text="auto"]')) {
      const img = splash.querySelector('.splash-backdrop img');
      if (!img) continue;
      const apply = () => {
        const b = brightness(img, splash.classList.contains('splash-left'));
        if (b == null) return;
        const light = b > 0.58;
        splash.classList.toggle('splash-on-light', light);
        splash.classList.toggle('splash-dark', !light);
      };
      if (img.complete && img.naturalWidth) apply();
      else img.addEventListener('load', apply, { once: true });
    }
  }
  document.addEventListener('mdview:documentchange', measureCovers);

  if (MDView.addStylesheet && document.currentScript) {
    MDView.addStylesheet('splash.css', document.currentScript.src);
    for (const sheet of SHEETS) MDView.addStylesheet(sheet, document.currentScript.src);
  }
})(typeof window !== 'undefined' ? window : globalThis);
