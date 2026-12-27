/*
 * slideshow.js: shows a document one slide at a time.
 *
 *   ---
 *   slideshow: true
 *   fit: true            (optional: the default for every slide)
 *   align: top           (optional: the default for every slide)
 *   transition: slide    (optional: the default for every slide)
 *   scroll: true         (optional: the deck scrolls sideways; see Scrolling)
 *   trail: true          (optional: a map of the slides instead of "3 / 12")
 *   scenery: snow        (optional: a landscape behind all the slides; js/scenery.js)
 *   ---
 *
 *   # First slide
 *
 *   ---
 *
 *   <slide fit="false" align="center" background="#0f172a" />
 *
 *   ## Second slide
 *
 * "---", with a blank line above it, starts the next slide ("***" still draws a line; the
 * splitting itself is in js/markdown.js). <slide ... />, as the slide's first line, sets
 * that slide only:
 *
 *   fit         true (default): content too tall for the slide is made smaller until it
 *               fits, never below half its size; past that the slide scrolls.
 *               false: it keeps its size, and the slide scrolls
 *   align       top (default), or center: in the middle, with headings and text centred
 *   background  a colour (any CSS colour, or accent), a CSS gradient, or a picture's path
 *   text        light or dark: the text's colour on that background. Without it, the
 *               background's own brightness decides
 *   transition  how the slide comes in, and leaves again on the way back: slide (default),
 *               fade, wipe, vertical-wipe, clean-wipe, page-turn, vertical-page-turn, flip,
 *               middle-flip, cube-turn, unreveal, bounce, parallax, whiteout, dissolve,
 *               datamosh or none (js/slide-transitions.js).
 *               Readers who ask for reduced motion get none
 *   side        left or right: the content keeps to that side, on screens with the room
 *   name        what the trail calls the slide (default: its first heading)
 *   landmark    what stands on it in the scenery (js/scenery.js)
 *
 * Moving: the arrow keys, Space, Page Up / Down, Home / End, a swipe, or the bar's
 * buttons; F for full screen. On a slide that scrolls, the keys that go down scroll it
 * first. The keys are left alone while typing and while a tab, menu, dialog or full-screen
 * diagram has them.
 *
 * Scrolling (`scroll: true`): the wheel, a trackpad, a drag on an empty part of the slide or
 * a finger moves along the deck, and every transition follows the hand, either way. Let go,
 * and the deck comes to rest on a slide. The keys and buttons go one slide on, at the same
 * easy pace. With reduced motion, each turn of the wheel shows the next slide.
 *
 * The trail (`trail: true`): a winding line along the bottom with a stop for each slide,
 * named and clickable; the part already travelled is coloured.
 *
 * Sizes: the slide fills the window, and its content grows with it, so it reads the same on
 * a laptop and on a projector. Content is laid out at its normal size on a page of the
 * width that leaves, then scaled as a whole (a CSS transform), so charts and diagrams
 * measure themselves as on any page. Slides not on show stay laid out, beside the stage.
 *
 * On the page: #doc > .slides > section.slide(.is-current | .is-past) > .slide-backdrop? +
 * .slide-view > .slide-frame > .slide-body.markdown-body, and nav.slide-bar after #doc
 * (.has-trail: with .slide-trail in it).
 * html has .slideshow, and .slides-full in full screen. Styled by js/slideshow.css.
 *
 * For js/app.js, which owns the URL and the headings:
 *   MDView.slideshow.isOn(meta)            does the front matter ask for slides?
 *   MDView.slideshow.renderer(meta)        the renderSlide option of js/markdown.js
 *   MDView.slideshow.start(doc, onChange, meta)  shows the rendered slides in doc; returns
 *       { length, show(i, { animate, target }), indexOf(element) }
 *   MDView.slideshow.stop()                back to an ordinary page
 */
(function () {
  'use strict';

  const MDView = window.MDView;
  if (!MDView || !MDView.markdown || !MDView.slideTransitions) return;
  const transitions = MDView.slideTransitions;

  const root = document.documentElement;
  const warn = (message) => console.warn(`[mdview] slideshow: ${message}`);
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the room a slide's content has when it shows at its normal size; more room, larger content
  const NORMAL = { width: 960, height: 540 };
  const MAX_GROW = 3;
  const MAX_LINE = 1120;       // the widest the content is laid out before it is scaled
  const MIN_SHRINK = 0.5;      // how far fit goes, of the size the content has on this screen
  const MIN_SCALE = 0.7;       // ... and of its normal size, so a phone's text stays readable
  // a printed slide: 16:9, as in slideshow.css (@page slide)
  const PAPER = { width: 1280, height: 720 };
  const PRINT = { width: PAPER.width - 2 * 64, height: PAPER.height - 2 * 48, minShrink: 0.2 };

  // ------------------------------------------------------------------ settings

  // true or false, as front matter or an attribute; undefined when not given
  function flag(value, name) {
    if (value == null || value === true) return value == null ? undefined : true;
    const v = String(value).trim().toLowerCase();
    if (!v) return undefined;
    if (['true', 'yes', 'on', '1'].includes(v)) return true;
    if (['false', 'no', 'off', '0'].includes(v)) return false;
    warn(`${name}: "${value}" is not true or false; ignoring it.`);
    return undefined;
  }

  function alignment(value) {
    if (value == null || !String(value).trim()) return undefined;
    const v = String(value).trim().toLowerCase();
    if (v === 'top') return 'top';
    if (['center', 'centre', 'middle'].includes(v)) return 'center';
    warn(`align: "${value}" is not top or center; ignoring it.`);
    return undefined;
  }

  function sideOf(value) {
    const v = value == null ? '' : String(value).trim().toLowerCase();
    if (!v || v === 'left' || v === 'right') return v;
    warn(`side: "${value}" is not left or right; ignoring it.`);
    return '';
  }

  const isOn = (meta) => flag(meta.slideshow, 'slideshow') === true;

  // what background="..." names: { color }, { image: a CSS gradient }, { picture: a path }
  function readBackground(value) {
    const v = typeof value === 'string' ? value.trim() : '';
    if (!v || /^(none|transparent)$/i.test(v)) return null;
    if (/^accent$/i.test(v)) return { color: 'var(--accent)' };
    if (/^[a-z-]+-gradient\(/i.test(v)) {
      if (CSS.supports('background-image', v)) return { image: v };
      warn(`background="${v}" is not a gradient the browser knows.`);
      return null;
    }
    if (CSS.supports('color', v)) return { color: v };
    if (/^#|^(rgb|hsl)a?\(/i.test(v)) { warn(`background="${v}" is not a colour.`); return null; }
    return { picture: v };
  }

  // ------------------------------------------------------------------ the slides' HTML

  // The tag itself shows nothing: in a slideshow js/markdown.js takes its attributes, and
  // on an ordinary page (slideshow: false) it only disappears.
  MDView.markdown.blockTag({ name: 'slide', render: (token, h) => h.renderBlocks(token.children) });

  function renderer(meta) {
    const fitAll = flag(meta.fit, 'fit') ?? true;
    const alignAll = alignment(meta.align) || 'top';
    const transitionAll = transitions.read(meta.transition) || 'slide';

    return ({ attrs, html, index, count }, h) => {
      const fit = flag(attrs.fit, 'fit') ?? fitAll;
      const align = alignment(attrs.align) || alignAll;
      const back = readBackground(attrs.background);
      const text = /^(light|dark)$/i.test(attrs.text || '') ? attrs.text.toLowerCase() : '';
      if (attrs.text && !text) warn(`text="${attrs.text}" is not light or dark; ignoring it.`);

      const side = sideOf(attrs.side);
      const classes = ['slide', `slide-${align}`];
      if (side) classes.push(`slide-side-${side}`);
      if (!html.trim()) classes.push('slide-bare');   // only a background
      let data = ` data-transition="${transitions.read(attrs.transition) || transitionAll}"`;
      if (!fit) data += ' data-fit="off"';
      for (const key of ['name', 'landmark']) {
        if (typeof attrs[key] === 'string' && attrs[key].trim()) data += ` data-${key}="${h.escapeHtml(attrs[key].trim())}"`;
      }
      let backdrop = '';
      if (back) {
        if (text) data += ` data-text="${text}"`;
        if (back.color) data += ` data-color="${h.escapeHtml(back.color)}"`;
        if (back.image) data += ` data-image="${h.escapeHtml(back.image)}"`;
        if (back.picture) {
          classes.push('slide-picture');
          backdrop = `<div class="slide-backdrop"><img src="${h.escapeHtml(h.resolveUrl(back.picture, 'image'))}" alt=""></div>`;
        }
      }
      return `<section class="${classes.join(' ')}" role="group" aria-roledescription="slide" aria-label="Slide ${index + 1} of ${count}"${data}>` +
        `${backdrop}<div class="slide-view"><div class="slide-frame"><div class="slide-body markdown-body">\n${html}\n</div></div></div></section>`;
    };
  }

  // ------------------------------------------------------------------ backgrounds

  // Light text or dark on each slide with a background: as its text="..." says, else
  // whichever reads better on it.
  const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

  // one CSS colour painted over another: [r, g, b, a], each 0 to 255
  function paint(color, under = null) {
    pixel.clearRect(0, 0, 1, 1);
    for (const c of [under, color]) {
      if (!c) continue;
      pixel.fillStyle = 'transparent';
      pixel.fillStyle = c;
      pixel.fillRect(0, 0, 1, 1);
    }
    return pixel.getImageData(0, 0, 1, 1).data;
  }

  // relative luminance (WCAG) of a CSS colour, 0 to 1; null for one mostly see-through
  function luminance(color, under = null) {
    const [r, g, b, a] = paint(color, under);
    if (a < 128) return null;
    const linear = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  }

  const colorsIn = (image) => image.match(/(?:rgba?|color|oklch|oklab|lab|lch)\([^()]*\)/g) || [];

  function setTone(slide, onLight) {
    slide.classList.remove('slide-on-light', 'slide-on-dark');
    clearBoxes(slide);
    if (onLight == null) return;
    slide.classList.add('is-measured');   // no colour half-way through a transition
    markBoxes(slide);
    slide.classList.add(onLight ? 'slide-on-light' : 'slide-on-dark');
    keepLegible(slide, onLight);
    slide.classList.remove('is-measured');
  }

  // The new text colour is for text that lies on the slide's background itself. A card, a
  // table, code: whatever paints a background of its own, in this theme, keeps the theme's
  // colours, made to go together (.slide-box; slideshow.css). One that lets the page show
  // through (glass) gets the colour it has on the theme's own page. So do code and diagrams,
  // whose many colours are all chosen for that page.
  const BOX = 'slide-box';
  const DRAWN = '.code-block, .fc-frame, .mermaid-diagram';
  const PARTS = [[null, ''], ['::before', '-before'], ['::after', '-after']];

  function clearBoxes(slide) {
    for (const el of slide.querySelectorAll(`.${BOX}, .${BOX}-before, .${BOX}-after`)) {
      el.classList.remove(BOX, `${BOX}-before`, `${BOX}-after`);
      if (el._slideFill) { el.style.removeProperty('background-color'); el._slideFill = false; }
    }
    for (const el of slide.querySelectorAll('[data-slide-ink]')) {
      el.style.removeProperty('color');
      delete el.dataset.slideInk;
    }
  }

  function markBoxes(slide) {
    const page = getComputedStyle(root).getPropertyValue('--bg') || '#fff';
    const found = [];
    const walk = (el) => {
      for (const [pseudo, suffix] of PARTS) {
        const cs = getComputedStyle(el, pseudo);
        if (pseudo && (cs.content === 'none' || cs.content === 'normal')) continue;
        const alpha = paint(cs.backgroundColor)[3] / 255;
        const drawn = !pseudo && el.matches(DRAWN);
        const image = filledByImage(cs);
        // (a see-through ::before cannot be filled in: its text goes with the slide's)
        if (alpha < (pseudo ? 0.6 : 0.12) && !image && !drawn) continue;
        found.push([el, suffix, !pseudo && !image && alpha < 0.98 ? paint(cs.backgroundColor, page) : null]);
        if (!pseudo) return;              // what is inside it goes with it
      }
      for (const child of el.children) if (!(child instanceof SVGElement)) walk(child);
    };
    for (const el of bodyOf(slide).children) walk(el);
    for (const [el, suffix, fill] of found) {
      el.classList.add(BOX + suffix);
      if (fill && !el.style.backgroundColor) {
        el.style.backgroundColor = `rgb(${fill[0]} ${fill[1]} ${fill[2]})`;
        el._slideFill = true;
      }
    }
  }

  // Some text has a colour of its own (a warning's orange title, a label in the accent). It
  // keeps it only while it can be read where it now lies, on the slide or on a small box.
  function keepLegible(slide, onLight) {
    const own = getComputedStyle(slide).backgroundColor;
    const ground = luminance(own) == null ? (onLight ? '#e8edf5' : '#1a2036') : own;   // a picture or gradient: about this
    const walk = (el, under) => {
      const cs = getComputedStyle(el);
      if (filledByImage(cs)) return;
      const fill = paint(cs.backgroundColor, under);
      const here = `rgb(${fill[0]} ${fill[1]} ${fill[2]})`;
      const says = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.data.trim());
      if (says && !el.style.color && paint(cs.color)[3] > 128) {
        const [a, b] = [luminance(cs.color, here), luminance(here)].sort((x, y) => y - x);
        if ((a + 0.05) / (b + 0.05) < (parseFloat(cs.fontSize) >= 24 ? 3 : 4.5)) {   // WCAG AA
          el.style.color = 'var(--text)';
          el.dataset.slideInk = '';
        }
      }
      for (const child of el.children) if (!(child instanceof SVGElement) && !child.matches(DRAWN)) walk(child, here);
    };
    for (const el of bodyOf(slide).children) if (!el.matches(DRAWN)) walk(el, ground);
  }

  // a gradient over the whole element, not an underline drawn with one or a gradient text
  function filledByImage(cs) {
    if (!cs.backgroundImage.includes('gradient(') || /text/.test(cs.webkitBackgroundClip || cs.backgroundClip)) return false;
    if (!/^(auto|cover|100% 100%)(,|$)/.test(cs.backgroundSize)) return false;
    const alphas = colorsIn(cs.backgroundImage).map((c) => paint(c)[3]);
    return alphas.length > 0 && Math.min(...alphas) > 128;
  }

  function applyBackground(slide) {
    const { color, image, text } = slide.dataset;
    const picture = slide.querySelector(':scope > .slide-backdrop > img');
    if (!color && !image && !picture) {
      // straight on the scenery: the text goes by how light the sky is there
      if (deck && deck.scenery) setTone(slide, text ? text === 'dark' : deck.scenery.isLight(deck.slides.indexOf(slide)));
      return;
    }
    if (color) slide.style.backgroundColor = color;
    if (image) slide.style.backgroundImage = image;
    if (text) { setTone(slide, text === 'dark'); return; }

    if (picture) {
      // light text on a dark shade, unless the picture turns out to be a light one (one
      // from a site that does not let it be measured keeps the light text)
      const measure = () => {
        const left = !slide.classList.contains('slide-center');
        const b = MDView.pictureBrightness ? MDView.pictureBrightness(picture, left) : null;
        return b != null && b > 0.58;
      };
      const ready = picture.complete && picture.naturalWidth > 0;
      setTone(slide, ready && measure());
      if (!ready) picture.addEventListener('load', () => { if (measure()) setTone(slide, true); }, { once: true });
      return;
    }
    // the computed values have every colour as rgb() or the like, var(--accent) included
    const cs = getComputedStyle(slide);
    const values = (image ? colorsIn(cs.backgroundImage) : [cs.backgroundColor]).map((c) => luminance(c)).filter((l) => l != null);
    // 0.18: where black and white text have the same contrast
    setTone(slide, values.length ? values.reduce((a, b) => a + b, 0) / values.length > 0.18 : null);
  }

  // The colour of a slide's page, for its back or when it turns: the slide's own, else that
  // of the theme's page behind it (--slides-paper, where the theme draws that some other way
  // than with a background colour).
  function paperOf(slide) {
    const own = getComputedStyle(slide).backgroundColor;
    if (paint(own)[3] > 250) return own;
    const drawn = getComputedStyle(root).getPropertyValue('--slides-paper').trim();
    if (drawn) {
      const [r, g, b] = paint(drawn);
      return `rgb(${r} ${g} ${b})`;
    }
    const behind = [];
    for (let el = slide.parentElement; el; el = el.parentElement) behind.unshift(getComputedStyle(el).backgroundColor);
    return behind.reduce((under, color) => {
      const [r, g, b] = paint(color, under);
      return `rgb(${r} ${g} ${b})`;
    }, getComputedStyle(root).getPropertyValue('--bg').trim() || '#fff');
  }

  // ------------------------------------------------------------------ sizes

  let deck = null;   // { stage, slides, index, onChange, dirty: Set of slides to fit, printing, scrolls, scenery }

  const bodyOf = (slide) => slide.querySelector(':scope > .slide-view > .slide-frame > .slide-body');
  const viewOf = (slide) => slide.querySelector(':scope > .slide-view');

  // the room inside a slide's padding, and how much larger than normal its content shows
  function room() {
    let width, height;
    if (deck.printing) ({ width, height } = PRINT);
    else {
      const cs = getComputedStyle(viewOf(deck.slides[0]));
      width = deck.stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      height = deck.stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    }
    width = Math.max(200, width);
    height = Math.max(120, height);
    return { width, height, grow: clamp(Math.min(width / NORMAL.width, height / NORMAL.height), 1, MAX_GROW) };
  }

  const px = (n) => `${Math.round(n * 100) / 100}px`;

  // Every slide's size until it is fitted, so charts and diagrams on slides not on show yet
  // are drawn at about the size they will have.
  function sizeStage() {
    const r = room();
    for (const slide of deck.slides) slide._width = 0;
    deck.stage.style.setProperty('--slide-w', px(Math.min(r.width / r.grow, MAX_LINE)));
    deck.stage.style.setProperty('--slide-h', px(r.height / r.grow));
    deck.stage.style.setProperty('--slide-scale', r.grow.toFixed(4));
  }

  // Sizes one slide's content. Too tall, it is made smaller, and laid out wider to match so
  // it still fills the slide: text then takes fewer lines. What grows with the width (a
  // video, say) gains nothing from that, so a range of widths is tried, and the one that
  // keeps the content largest wins. A chart then redraws itself for that width, a little
  // taller or shorter: the slide stays as wide as it is unless another width is clearly
  // better, or the two would take turns.
  const CLEARLY = 1.05;
  function fit(slide) {
    deck.dirty.delete(slide);
    const body = bodyOf(slide);
    const r = room();
    const heightAt = (w) => {
      slide.style.setProperty('--slide-w', px(w));
      return body.offsetHeight;
    };

    const scaleAt = (w) => Math.min(r.grow, r.width / w, (r.height + 1) / heightAt(w));

    let width = Math.min(r.width / r.grow, MAX_LINE);
    let scale = r.grow;
    if (deck.printing || slide.dataset.fit !== 'off') {
      const min = deck.printing ? PRINT.minShrink : Math.min(r.grow, Math.max(r.grow * MIN_SHRINK, MIN_SCALE));
      const widest = r.width / min;
      let best = { width, scale: scaleAt(width) };
      if (best.scale < r.grow) {
        for (let w = width * 1.08; w < widest; w *= 1.08) {
          const s = scaleAt(w);
          if (s > best.scale + 0.002) best = { width: w, scale: s };
        }
      }
      if (slide._width && slide._width !== best.width) {
        const s = scaleAt(slide._width);
        if (best.scale < s * CLEARLY) best = { width: slide._width, scale: s };
      }
      ({ width, scale } = best.scale < min ? { width: widest, scale: min } : best);
      slide._width = width;
    }
    const height = heightAt(width);

    const shown = height * scale;
    slide.style.setProperty('--slide-scale', scale.toFixed(4));
    slide.style.setProperty('--slide-shown', px(shown));
    slide.classList.toggle('is-scrolling', shown > r.height + 2 && !deck.printing);
    slide._fitted = { width: body.offsetWidth, height };
  }

  // Charts, diagrams, pictures and opened answers change a slide's height after it is
  // shown: it is then fitted again. A chart redraws itself for its new width, so this can
  // echo; after a few rounds in a row it waits for things to settle.
  let frame = 0;
  let later = 0;
  let rounds = 0;
  let roundsSince = 0;

  function schedule() {
    if (frame || !deck) return;
    const now = performance.now();
    if (now - roundsSince > 1000) { roundsSince = now; rounds = 0; }
    if (++rounds > 12) {
      clearTimeout(later);
      later = setTimeout(schedule, 1000);
      return;
    }
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!deck || deck.printing) return;
      const current = deck.slides[deck.index];
      if (deck.dirty.has(current)) fit(current);
      fitNeighbours();
    });
  }

  // the slides next to this one, ahead of time: they are then ready when they slide in
  let ahead = 0;
  function fitNeighbours() {
    clearTimeout(ahead);
    ahead = setTimeout(() => {
      if (!deck || deck.printing || endMove || travel.frame) return;   // while slides move: settle asks again
      for (const slide of [deck.slides[deck.index + 1], deck.slides[deck.index - 1]]) {
        if (slide && deck.dirty.has(slide)) fit(slide);
      }
    }, 50);
  }

  function fitAll() {
    if (!deck || deck.printing) return;
    settle();
    sizeStage();
    deck.dirty = new Set(deck.slides);
    schedule();
    if (deck.scenery) deck.scenery.resize();
  }

  const resized = new ResizeObserver((entries) => {
    if (!deck || deck.printing) return;
    for (const { target } of entries) {
      if (target === deck.stage) { fitAll(); continue; }
      const slide = target.closest('.slide');
      const was = slide._fitted;
      if (was && was.width === target.offsetWidth && was.height === target.offsetHeight) continue;   // fit's own doing
      deck.dirty.add(slide);
      if (slide === deck.slides[deck.index]) schedule();
    }
  });

  // Another theme, or light and dark, can change every size and colour.
  const restyle = () => {
    Promise.resolve(MDView.themeReady && MDView.themeReady()).then(() => {
      if (!deck) return;
      deck.slides.forEach(applyBackground);
      fitAll();
    });
  };
  document.addEventListener('mdview:themechange', restyle);
  // (the tags have drawn their part by then: they load before this file)
  document.addEventListener('mdview:documentchange', () => { if (deck) deck.slides.forEach(applyBackground); });
  document.addEventListener('mdview:colorschemechange', restyle);

  // On paper every slide shows, one to a page (slideshow.css), each fitted to that page.
  window.addEventListener('beforeprint', () => {
    if (!deck) return;
    settle();
    deck.printing = true;
    sizeStage();
    deck.slides.forEach(fit);
    if (deck.scenery) deck.scenery.print(PAPER);
  });
  window.addEventListener('afterprint', () => {
    if (!deck) return;
    deck.printing = false;
    if (deck.scenery) deck.scenery.print(null);
    fitAll();
  });

  // ------------------------------------------------------------------ the bar

  const icon = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const ENTER_FULL = icon('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
  const EXIT_FULL = icon('M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5');

  const bar = document.createElement('nav');
  bar.className = 'slide-bar';
  bar.setAttribute('aria-label', 'Slides');
  bar.innerHTML =
    `<button class="slide-button" type="button" data-slide-go="-1" aria-label="Previous slide" title="Previous slide (←)">${icon('M15 5l-7 7 7 7')}</button>` +
    '<span class="slide-count" aria-live="polite"></span>' +
    `<button class="slide-button" type="button" data-slide-go="1" aria-label="Next slide" title="Next slide (→)">${icon('M9 5l7 7-7 7')}</button>` +
    '<button class="slide-button slide-full" type="button" aria-keyshortcuts="F"></button>';
  const [back, next, fullButton] = bar.querySelectorAll('button');
  const counter = bar.querySelector('.slide-count');
  back.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  fullButton.addEventListener('click', () => toggleFull());

  function updateBar() {
    counter.textContent = `${deck.index + 1} / ${deck.slides.length}`;
    back.disabled = deck.index === 0;
    next.disabled = deck.index === deck.slides.length - 1;
    if (trail) trail.mark(deck.index);
  }

  // ------------------------------------------------------------------ the trail

  let trail = null;   // { at(pos), mark(i), remove() }, with `trail: true`

  const bend = (x) => 50 + 34 * Math.sin(x * 0.62 + 0.4) * Math.cos(x * 0.23);   // height at slide x, in %

  function nameOf(slide, i) {
    if (slide.dataset.name) return slide.dataset.name;
    const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
    return (heading && (heading.getAttribute('aria-label') || heading.textContent).trim()) || `Slide ${i + 1}`;
  }

  function buildTrail(slides) {
    const last = Math.max(1, slides.length - 1);
    let d = '';
    for (let k = 0; k <= last * 12; k++) d += `${k ? 'L' : 'M'}${(k / last / 12 * 100).toFixed(2)} ${bend(k / 12).toFixed(2)}`;
    const line = (name) => `<svg class="slide-trail-line ${name}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" vector-effect="non-scaling-stroke"/></svg>`;
    const el = document.createElement('div');
    el.className = 'slide-trail';
    el.innerHTML = `${line('is-ahead')}${line('is-behind')}<i class="slide-trail-head" aria-hidden="true"></i>`;
    const [, behind, head] = el.children;
    const stops = slides.map((slide, i) => {
      const stop = document.createElement('button');
      stop.type = 'button';
      stop.className = 'slide-stop';
      stop.style.left = `${i / last * 100}%`;
      stop.style.top = `${bend(i)}%`;
      const name = document.createElement('span');
      name.className = 'slide-stop-name';
      name.textContent = nameOf(slide, i);
      stop.append(name);
      stop.addEventListener('click', () => show(i));
      el.append(stop);
      return stop;
    });
    bar.classList.add('has-trail');
    next.before(el);
    return {
      at(pos) {
        const part = pos / last * 100;
        behind.style.clipPath = `inset(-20% ${(100 - part).toFixed(2)}% -20% -1%)`;
        head.style.left = `${part.toFixed(2)}%`;
        head.style.top = `${bend(pos).toFixed(2)}%`;
      },
      mark(i) {
        stops.forEach((stop, k) => {
          stop.classList.toggle('is-past', k < i);
          if (k === i) stop.setAttribute('aria-current', 'step'); else stop.removeAttribute('aria-current');
        });
      },
      remove() { bar.classList.remove('has-trail'); el.remove(); },
    };
  }

  // ------------------------------------------------------------------ moving

  let endMove = null;   // while one slide gives way to another: ends that at once
  function settle() {
    if (endMove) endMove();
    if (deck && deck.scrolls) rest(Math.round(travel.goal));
  }

  // what follows the deck's position between slides: 2.3 is on the way from the third to the fourth
  function follow(pos) {
    if (deck.scenery) deck.scenery.at(pos);
    if (trail) trail.at(pos);
  }

  const step = (dir) => show((deck.scrolls ? Math.round(travel.goal) : deck.index) + dir);

  // Shows slide i (from 0). target: an element on it to scroll to, if the slide scrolls.
  function show(i, { animate = true, target = null } = {}) {
    const { slides } = deck;
    i = clamp(i, 0, slides.length - 1);
    const from = slides[deck.index];
    const to = slides[i];

    if (deck.scrolls) {
      if (i !== deck.index) viewOf(to).scrollTop = 0;
      if (animate && !reduced()) go(i);
      else rest(i);
    } else if (to !== from) {
      settle();
      if (deck.dirty.has(to)) fit(to);
      viewOf(to).scrollTop = 0;
      from.querySelectorAll('video, audio').forEach((m) => m.pause());
      const forward = i > deck.index;
      const late = forward ? to : from;
      const name = animate && !reduced() ? late.dataset.transition : 'none';
      if (name !== 'none') {
        const start = deck.index;
        endMove = transitions.play(name, {
          stage: deck.stage, from, to, forward, paperOf,
          onFrame: (t) => follow(start + (i - start) * (name === 'parallax' ? t : t * t * (3 - 2 * t))),
          done() { endMove = null; follow(i); fitNeighbours(); },
        });
      } else follow(i);
      deck.index = i;
      place();
      fitNeighbours();
    }
    if (target) {
      const view = viewOf(to);
      view.scrollTop += target.getBoundingClientRect().top - view.getBoundingClientRect().top - parseFloat(getComputedStyle(view).paddingTop);
    }
    if (deck.scrolls && i !== deck.index) return;   // told when it gets there
    updateBar();
    deck.onChange(i);
  }

  // earlier slides to the left of the stage, later ones to the right; none of them can be
  // reached with Tab
  function place() {
    deck.slides.forEach((s, k) => {
      s.classList.toggle('is-past', k < deck.index);
      s.classList.toggle('is-current', k === deck.index);
      s.inert = k !== deck.index;
    });
  }

  // ------------------------------------------------------------------ scrolling

  // With `scroll: true` the deck has a position, pos, that follows its goal like something
  // with weight: the wheel and the keys move the goal, a finger holds pos itself. Between
  // two slides the later one's transition is drawn at that point of its way.
  const travel = { pos: 0, goal: 0, speed: 0, ease: 0.2, held: false, frame: 0, last: 0, pair: -1, act: null };
  const WHEEL = 1.6;       // how far the deck goes for the wheel's own distance
  const COMMIT = 0.06;     // this much of a slide is enough to go on to the next

  function endPair() {
    if (travel.act) travel.act.end();
    travel.act = null;
    travel.pair = -1;
  }

  // draws the deck at travel.pos
  function drawTravel() {
    const { slides } = deck;
    const { pos } = travel;
    const i = Math.min(Math.floor(pos), slides.length - 2);
    if (Number.isInteger(pos)) endPair();
    else {
      if (travel.pair !== i) {
        endPair();
        const [early, late] = [slides[i], slides[i + 1]];
        for (const s of [early, late]) if (deck.dirty.has(s)) fit(s);
        travel.act = transitions.scrub(late.dataset.transition, { stage: deck.stage, early, late, paperOf });
        travel.pair = i;
      }
      travel.act.frame(pos - i);
    }
    const index = Math.round(pos);
    if (index !== deck.index) {
      slides[deck.index].querySelectorAll('video, audio').forEach((m) => m.pause());
      deck.index = index;
      place();
      updateBar();
      deck.onChange(index);
    }
    root.style.setProperty('--scroll-progress', (slides.length > 1 ? pos / (slides.length - 1) : 1).toFixed(4));
    follow(pos);
  }

  function runTravel(now) {
    travel.frame = 0;
    if (!deck || !deck.scrolls) return;
    const dt = clamp((now - travel.last) / 1000, 0.001, 0.05);
    travel.last = now;
    if (travel.held) { travel.pos = travel.goal; travel.speed = 0; } else {
      // a critically damped spring: it starts and ends softly and never overshoots
      const k = 2 / travel.ease;
      const x = k * dt;
      const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
      const gap = travel.pos - travel.goal;
      const pull = (travel.speed + k * gap) * dt;
      travel.speed = (travel.speed - k * pull) * decay;
      travel.pos = clamp(travel.goal + (gap + pull) * decay, 0, deck.slides.length - 1);
      if (Math.abs(travel.pos - travel.goal) < 0.0006 && Math.abs(travel.speed) < 0.01) { travel.pos = travel.goal; travel.speed = 0; }
    }
    drawTravel();
    if (travel.pos !== travel.goal) wake();
    else if (Number.isInteger(travel.pos)) fitNeighbours();
  }
  function wake() {
    if (travel.frame) return;
    if (!travel.speed) travel.last = performance.now();
    travel.frame = requestAnimationFrame(runTravel);
  }

  // to slide i, on the way through those between
  function go(i) {
    clearTimeout(travel.wait);
    travel.goal = i;
    travel.ease = 0.24 + 0.045 * Math.min(8, Math.abs(i - travel.pos));
    wake();
  }
  // at slide i, at once
  function rest(i) {
    clearTimeout(travel.wait);
    cancelAnimationFrame(travel.frame);
    travel.frame = 0;
    travel.pos = travel.goal = clamp(i, 0, deck.slides.length - 1);
    travel.speed = 0;
    if (deck.dirty.has(deck.slides[travel.pos])) fit(deck.slides[travel.pos]);
    drawTravel();
    fitNeighbours();
  }
  // The hand is off: on to the next slide in the direction it was going, or back if it has
  // hardly moved. After a long way, to the nearest one but for a small part.
  function letGo(dir, far) {
    const enough = far > 1 ? 0.3 : COMMIT;
    const i = dir > 0 ? Math.ceil(travel.goal - enough) : Math.floor(travel.goal + enough);
    go(clamp(i, 0, deck.slides.length - 1));
  }

  // can something under the pointer still scroll that way by itself?
  function insideScrollerY(el, dir) {
    for (; el && el !== deck.stage && el !== document.body; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1 || !SCROLLS.test(getComputedStyle(el).overflowY)) continue;
      if (dir < 0 ? el.scrollTop > 1 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
    }
    return false;
  }

  let wheelFrom = 0;    // where this turn of the wheel began
  let wheelAt = 0;
  document.addEventListener('wheel', (e) => {
    if (!deck || !deck.scrolls || e.defaultPrevented || e.ctrlKey || covered()) return;
    if (!(e.target instanceof Element) || !e.target.closest('#content')) return;
    const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    const by = (sideways ? e.deltaX : e.deltaY) * [1, 18, window.innerHeight][e.deltaMode];
    const dir = Math.sign(by);
    if (!dir || (sideways ? insideScrollerX(e.target, dir) : insideScrollerY(e.target, dir))) return;
    e.preventDefault();
    const now = performance.now();
    if (reduced()) {
      if (now - wheelAt > 350) step(dir);
      wheelAt = now;
      return;
    }
    if (now - wheelAt > 250) wheelFrom = travel.goal;
    wheelAt = now;
    travel.goal = clamp(travel.goal + by * WHEEL / deck.stage.clientWidth, 0, deck.slides.length - 1);
    travel.ease = 0.14;
    wake();
    clearTimeout(travel.wait);
    travel.wait = setTimeout(() => { if (deck && deck.scrolls && !travel.held) letGo(dir, Math.abs(travel.goal - wheelFrom)); }, 130);
  }, { passive: false });

  // A drag holds the deck: { x, y, pos, on: moving it yet?, trace: the last few points }
  let drag = null;
  const GROUND = '.slides, .slide, .slide-view, .slide-frame, .slide-body';   // nothing on it to select or press

  function dragStart(x, y, time) {
    drag = { x, y, pos: travel.pos, on: false, trace: [[x, time]] };
  }
  function dragMove(x, y, time) {
    const dx = x - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(y - drag.y) * 1.2) return;
      drag.on = true;
      travel.held = true;
      clearTimeout(travel.wait);
      root.classList.add('slides-held');
    }
    drag.trace.push([x, time]);
    if (drag.trace.length > 6) drag.trace.shift();
    travel.goal = clamp(drag.pos - dx * 1.15 / deck.stage.clientWidth, 0, deck.slides.length - 1);
    wake();
  }
  function dragEnd(time) {
    const was = drag;
    drag = null;
    travel.held = false;
    root.classList.remove('slides-held');
    if (!was || !was.on || !deck || !deck.scrolls) return;
    const [x0, t0] = was.trace[0];
    const [x1, t1] = was.trace[was.trace.length - 1];
    const speed = time - t1 > 90 ? 0 : (x0 - x1) / Math.max(16, t1 - t0);   // px a ms
    const moved = travel.goal - was.pos;
    if (Math.abs(speed) > 0.25) letGo(Math.sign(speed), 0);
    else go(Math.round(Math.abs(moved) > 0.18 ? travel.goal + Math.sign(moved) * 0.3 : was.pos));
  }

  document.addEventListener('pointerdown', (e) => {
    if (!deck || !deck.scrolls || e.pointerType !== 'mouse' || e.button !== 0 || reduced() || covered()) return;
    if (!(e.target instanceof Element) || !e.target.matches(GROUND)) return;
    dragStart(e.clientX, e.clientY, e.timeStamp);
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerType !== 'mouse') return;
    if (!(e.buttons & 1)) { dragEnd(e.timeStamp); return; }
    dragMove(e.clientX, e.clientY, e.timeStamp);
  });
  document.addEventListener('pointerup', (e) => { if (drag && e.pointerType === 'mouse') dragEnd(e.timeStamp); });

  // ------------------------------------------------------------------ full screen

  // The whole page goes full screen, so menus, search and notes still show; the header and
  // the page panel hide. Where the browser has no full screen for pages (iPhones), they
  // hide all the same, and the slide fills the window.
  let full = false;
  let filled = false;   // full without the browser's help

  function setFull(on, byUs = false) {
    full = on;
    filled = on && byUs;
    root.classList.toggle('slides-full', on);
    fullButton.innerHTML = on ? EXIT_FULL : ENTER_FULL;
    fullButton.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen');
    fullButton.title = on ? 'Leave full screen (F)' : 'Full screen (F)';
  }
  setFull(false);

  const fullElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;

  function toggleFull() {
    if (filled) { setFull(false); return; }
    if (full) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const request = root.requestFullscreen || root.webkitRequestFullscreen;
    const fill = () => { if (deck) setFull(true, true); };
    if (!request) { fill(); return; }
    try {
      const result = request.call(root);
      if (result && result.catch) result.catch(fill);
    } catch { fill(); }
  }

  const onFullChange = () => {
    const el = fullElement();
    if (el && el !== root) return;   // a diagram or video over the slide: as before
    if (deck && !filled) setFull(el === root);
  };
  document.addEventListener('fullscreenchange', onFullChange);
  document.addEventListener('webkitfullscreenchange', onFullChange);

  // ------------------------------------------------------------------ keys

  const SCROLLS = /auto|scroll/;

  // can el still scroll that way? (dir: -1 back, 1 on)
  function scrollsX(el, dir) {
    if (el.scrollWidth <= el.clientWidth + 1 || !SCROLLS.test(getComputedStyle(el).overflowX)) return false;
    return dir < 0 ? el.scrollLeft > 1 : el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
  }
  function insideScrollerX(el, dir) {
    for (; el && el !== deck.stage && el !== document.body; el = el.parentElement) if (scrollsX(el, dir)) return true;
    return false;
  }

  // something lies over the slide and has the keys: a dialog, a menu, the drawer, or a
  // diagram or video in full screen
  function covered() {
    const el = fullElement();
    if ((el && el !== root) || root.classList.contains('fc-covered') || root.classList.contains('toc-open')) return true;
    if (document.querySelector('dialog[open]')) return true;
    try { return !!document.querySelector(':popover-open'); } catch { return false; }
  }

  const OWN_KEYS = 'input, textarea, select, video, audio, iframe, [contenteditable]:not([contenteditable="false"]), ' +
    '[role="tab"], [role="radio"], [role="slider"], [role="menuitem"], [role="option"]';
  const PRESSED = 'button, summary, [role="button"]';

  document.addEventListener('keydown', (e) => {
    if (!deck || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || covered()) return;
    const at = e.target instanceof Element ? e.target : document.body;
    if (at.closest(OWN_KEYS)) return;

    if (e.key === 'Escape') { if (filled) setFull(false); return; }
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFull(); return; }
    if (e.shiftKey && e.key !== ' ') return;

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const dir = e.key === 'ArrowLeft' ? -1 : 1;
      if (insideScrollerX(at, dir)) return;   // a wide table or code block with the focus
      e.preventDefault();
      step(dir);
      return;
    }

    if (at.closest('#sidebar')) return;       // the page panel scrolls with these
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      show(e.key === 'Home' ? 0 : deck.slides.length - 1);
      return;
    }
    if (e.key === ' ' && at.closest(PRESSED)) return;
    const dir = { ArrowUp: -1, PageUp: -1, ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const view = viewOf(deck.slides[deck.index]);
    const left = dir < 0 ? view.scrollTop : view.scrollHeight - view.clientHeight - view.scrollTop;
    if (deck.slides[deck.index].classList.contains('is-scrolling') && left > 2) {
      const far = e.key.startsWith('Arrow') ? 80 : view.clientHeight * 0.85;
      view.scrollBy({ top: dir * far, behavior: reduced() ? 'instant' : 'smooth' });
    } else {
      step(dir);
    }
  });

  // ------------------------------------------------------------------ swipes

  let touch = null;   // { x, y, time } of a one-finger touch that may become a swipe
  document.addEventListener('touchstart', (e) => {
    touch = null;
    if (!deck || e.touches.length !== 1 || !deck.stage.contains(e.target) || covered()) return;
    if (e.target.closest(OWN_KEYS) || (window.visualViewport && window.visualViewport.scale > 1.05)) return;
    const t = e.touches[0];
    touch = { x: t.clientX, y: t.clientY, time: e.timeStamp, back: insideScrollerX(e.target, -1), on: insideScrollerX(e.target, 1) };
    if (deck.scrolls && !reduced() && !touch.back && !touch.on) dragStart(t.clientX, t.clientY, e.timeStamp);
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!drag || !touch) return;
    if (e.touches.length !== 1) { touch = null; dragEnd(e.timeStamp); return; }
    dragMove(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp);
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    const start = touch;
    touch = null;
    if (drag) { dragEnd(e.timeStamp); return; }   // a scrolling deck: it came along already
    if (!deck || !start || e.touches.length || e.timeStamp - start.time > 800) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(t.clientY - start.y) * 1.5) return;
    if (dx > 0 ? start.back : start.on) return;   // it scrolled a wide table or code block
    step(dx > 0 ? -1 : 1);
  }, { passive: true });
  document.addEventListener('touchcancel', (e) => { touch = null; if (drag) dragEnd(e.timeStamp); }, { passive: true });

  // ------------------------------------------------------------------ start and stop

  function leave() {
    resized.disconnect();
    settle();
    clearTimeout(travel.wait);
    cancelAnimationFrame(travel.frame);
    travel.frame = 0;
    drag = null;
    travel.held = false;
    if (deck.scenery) deck.scenery.stop();
    if (trail) trail.remove();
    trail = null;
    root.classList.remove('slides-scroll', 'slides-held');
    deck = null;
  }

  // doc holds the slides rendered with renderer(); onChange(i) is called for each one shown;
  // meta: the front matter
  function start(doc, onChange, meta = {}) {
    if (deck) leave();
    const stage = document.createElement('div');
    stage.className = 'slides';
    stage.append(...doc.childNodes);
    doc.replaceChildren(stage);
    doc.after(bar);
    root.classList.add('slideshow');

    const slides = [...stage.querySelectorAll(':scope > .slide')];
    deck = { stage, slides, index: 0, onChange, dirty: new Set(slides), printing: false, scrolls: flag(meta.scroll, 'scroll') === true, scenery: null };
    Object.assign(travel, { pos: 0, goal: 0, speed: 0, held: false, pair: -1, act: null });
    root.classList.toggle('slides-scroll', deck.scrolls);
    transitions.prepare(slides.map((s) => s.dataset.transition));
    if (flag(meta.trail, 'trail') === true) trail = buildTrail(slides);
    if (MDView.scenery) deck.scenery = MDView.scenery.start(doc, stage, slides, meta);   // null: none asked for
    sizeStage();
    place();
    updateBar();
    follow(0);
    fit(slides[0]);
    resized.observe(stage);
    for (const slide of slides) resized.observe(bodyOf(slide));

    return { length: slides.length, show, indexOf: (el) => slides.findIndex((s) => s.contains(el)) };
  }

  function stop() {
    if (!deck) return;
    leave();
    bar.remove();
    root.classList.remove('slideshow');
    if (full && !filled && fullElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    setFull(false);
  }

  MDView.slideshow = { isOn, renderer, start, stop };

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('slideshow.css', document.currentScript.src);
})();
