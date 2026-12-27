/*
 * slideshow.js: shows a document one slide at a time.
 *
 *   ---
 *   slideshow: true
 *   fit: true            (optional: the default for every slide)
 *   align: top           (optional: the default for every slide)
 *   transition: slide    (optional: the default for every slide)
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
 *               middle-flip, cube-turn, unreveal, bounce, dissolve, datamosh or none
 *               (js/slide-transitions.js).
 *               Readers who ask for reduced motion get none
 *
 * Moving: the arrow keys, Space, Page Up / Down, Home / End, a swipe, or the bar's
 * buttons; F for full screen. On a slide that scrolls, the keys that go down scroll it
 * first. The keys are left alone while typing and while a tab, menu, dialog or full-screen
 * diagram has them.
 *
 * Sizes: the slide fills the window, and its content grows with it, so it reads the same on
 * a laptop and on a projector. Content is laid out at its normal size on a page of the
 * width that leaves, then scaled as a whole (a CSS transform), so charts and diagrams
 * measure themselves as on any page. Slides not on show stay laid out, beside the stage.
 *
 * On the page: #doc > .slides > section.slide(.is-current | .is-past) > .slide-backdrop? +
 * .slide-view > .slide-frame > .slide-body.markdown-body, and nav.slide-bar after #doc.
 * html has .slideshow, and .slides-full in full screen. Styled by js/slideshow.css.
 *
 * For js/app.js, which owns the URL and the headings:
 *   MDView.slideshow.isOn(meta)            does the front matter ask for slides?
 *   MDView.slideshow.renderer(meta)        the renderSlide option of js/markdown.js
 *   MDView.slideshow.start(doc, onChange)  shows the rendered slides in doc; returns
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
  const PRINT = { width: 1280 - 2 * 64, height: 720 - 2 * 48, minShrink: 0.2 };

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

      const classes = ['slide', `slide-${align}`];
      if (!html.trim()) classes.push('slide-bare');   // only a background
      let data = ` data-transition="${transitions.read(attrs.transition) || transitionAll}"`;
      if (!fit) data += ' data-fit="off"';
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
    if (!color && !image && !picture) return;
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

  let deck = null;   // { stage, slides, index, onChange, dirty: Set of slides to fit, printing }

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
      if (!deck || deck.printing || endMove) return;   // while slides move: settle asks again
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
  });
  window.addEventListener('afterprint', () => {
    if (!deck) return;
    deck.printing = false;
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
  back.addEventListener('click', () => show(deck.index - 1));
  next.addEventListener('click', () => show(deck.index + 1));
  fullButton.addEventListener('click', () => toggleFull());

  function updateBar() {
    counter.textContent = `${deck.index + 1} / ${deck.slides.length}`;
    back.disabled = deck.index === 0;
    next.disabled = deck.index === deck.slides.length - 1;
  }

  // ------------------------------------------------------------------ moving

  let endMove = null;   // while one slide gives way to another: ends that at once
  function settle() {
    if (endMove) endMove();
  }

  // Shows slide i (from 0). target: an element on it to scroll to, if the slide scrolls.
  function show(i, { animate = true, target = null } = {}) {
    const { slides } = deck;
    i = clamp(i, 0, slides.length - 1);
    const from = slides[deck.index];
    const to = slides[i];

    if (to !== from) {
      settle();
      if (deck.dirty.has(to)) fit(to);
      viewOf(to).scrollTop = 0;
      from.querySelectorAll('video, audio').forEach((m) => m.pause());
      const forward = i > deck.index;
      const late = forward ? to : from;
      const name = animate && !reduced() ? late.dataset.transition : 'none';
      if (name !== 'none') {
        endMove = transitions.play(name, {
          stage: deck.stage, from, to, forward, paperOf,
          done() { endMove = null; fitNeighbours(); },
        });
      }
      deck.index = i;
      place();
      fitNeighbours();
    }
    if (target) {
      const view = viewOf(to);
      view.scrollTop += target.getBoundingClientRect().top - view.getBoundingClientRect().top - parseFloat(getComputedStyle(view).paddingTop);
    }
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
      show(deck.index + dir);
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
      const step = e.key.startsWith('Arrow') ? 80 : view.clientHeight * 0.85;
      view.scrollBy({ top: dir * step, behavior: reduced() ? 'instant' : 'smooth' });
    } else {
      show(deck.index + dir);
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
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    const start = touch;
    touch = null;
    if (!deck || !start || e.touches.length || e.timeStamp - start.time > 800) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(t.clientY - start.y) * 1.5) return;
    if (dx > 0 ? start.back : start.on) return;   // it scrolled a wide table or code block
    show(deck.index + (dx > 0 ? -1 : 1));
  }, { passive: true });
  document.addEventListener('touchcancel', () => { touch = null; }, { passive: true });

  // ------------------------------------------------------------------ start and stop

  function leave() {
    resized.disconnect();
    settle();
    deck = null;
  }

  // doc holds the slides rendered with renderer(); onChange(i) is called for each one shown
  function start(doc, onChange) {
    if (deck) leave();
    const stage = document.createElement('div');
    stage.className = 'slides';
    stage.append(...doc.childNodes);
    doc.replaceChildren(stage);
    doc.after(bar);
    root.classList.add('slideshow');

    const slides = [...stage.querySelectorAll(':scope > .slide')];
    deck = { stage, slides, index: 0, onChange, dirty: new Set(slides), printing: false };
    transitions.prepare(slides.map((s) => s.dataset.transition));
    sizeStage();
    place();
    updateBar();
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
