/*
 * tags/embed.js: the <embed> tag, a video, map, design file, slide deck or any web page
 * shown inside the page.
 *
 *   <embed src="https://www.youtube.com/watch?v=aqz-KE-bpKQ" title="Big Buck Bunny" />
 *   <embed src="https://www.figma.com/design/abc123/Onboarding" title="Onboarding flow" />
 *   <embed src="map:Eiffel Tower, Paris" />
 *   <embed src="media/demo.mp4" caption="The editor in action" />
 *
 * Known sources are turned into their player or embed address: YouTube (also Shorts, and
 * youtu.be links; played from youtube-nocookie.com), Vimeo, Loom, Figma, CodePen, Google
 * Docs / Sheets / Slides / Drive files (opened with /preview), Google Maps, Spotify and
 * "map:<a place>". A video or audio file (.mp4 .webm .mov .mp3 .wav .ogg .m4a) gets the
 * browser's own player; a PDF its viewer; any other address is shown as it is. A Markdown
 * file on your own site is shown through this viewer (as a page of the website when it is
 * one), so another page can be previewed inside this one.
 *
 * Privacy: a page from another site is not loaded until the reader clicks it, so opening
 * your page does not contact YouTube, Figma or the like. load="auto" loads it straight
 * away (lazily, as it scrolls near). The site's own files always load straight away.
 *
 * Attributes
 *   src       the address (also: url, href)
 *   title     names it, on the placeholder and for screen readers
 *   caption   text under it
 *   ratio     16:9 (default), 4:3, 1:1, 9:16, 21:9, 3:2, A4 …; or height="480" in pixels
 *   load      click (default for other sites) or auto
 *   start     where a YouTube or Vimeo video starts: seconds, or 1m30s
 *   poster    a picture for the placeholder
 *   autoplay  start playing when loaded (videos)
 *
 * Renders figure.embed.embed-<kind> > .embed-frame (a button.embed-load placeholder,
 * then an iframe, video or audio) + .embed-bar (the source's name, an "open" link) +
 * figcaption, styled by tags/embed.css. A Content-Security-Policy with frame-src limits
 * which sites can be shown; the "open" link always works.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const str = (...v) => v.find((x) => typeof x === 'string' && x.trim() !== '');
  const on = (v) => v === true || /^(true|yes|on|1)$/i.test(String(v));

  const RATIOS = { '16:9': '16x9', '4:3': '4x3', '1:1': '1x1', '9:16': '9x16', '21:9': '21x9', '3:2': '3x2', '2:3': '2x3', '3:4': '3x4', a4: 'a4' };
  const VIDEO = /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i;
  const AUDIO = /\.(mp3|wav|m4a|aac|flac|oga|ogg|opus)(\?|#|$)/i;
  const PDF = /\.pdf(\?|#|$)/i;

  const seconds = (v) => {
    if (v == null) return 0;
    const s = String(v).trim();
    if (/^\d+$/.test(s)) return +s;
    const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i.exec(s);
    return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
  };

  // an address -> { kind, provider, src (to embed), ratio?, open (to visit) }
  function identify(raw, a) {
    const s = raw.trim();
    const start = seconds(a.start || a.t);
    let m;
    if ((m = /^map:\s*(.+)$/i.exec(s))) {
      const q = encodeURIComponent(m[1].trim());
      return { kind: 'map', provider: 'Google Maps', src: `https://maps.google.com/maps?q=${q}&output=embed`, open: `https://www.google.com/maps/search/?api=1&query=${q}`, ratio: '4x3' };
    }
    let u;
    try { u = new URL(s, location.href); } catch { return null; }
    const host = u.hostname.replace(/^www\./, '').replace(/^m\./, '');
    if (host === 'youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
      const id = host === 'youtu.be' ? u.pathname.slice(1).split('/')[0]
        : u.searchParams.get('v') || ((m = /^\/(?:embed|shorts|live|v)\/([\w-]{6,})/.exec(u.pathname)) && m[1]);
      if (id) {
        const t = start || seconds(u.searchParams.get('t'));
        return {
          kind: 'video', provider: 'YouTube', ratio: /\/shorts\//.test(u.pathname) ? '9x16' : null,
          src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0${t ? `&start=${t}` : ''}`,
          open: `https://www.youtube.com/watch?v=${encodeURIComponent(id)}${t ? `&t=${t}s` : ''}`, autoplayParam: 'autoplay=1',
        };
      }
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = (m = /\/(\d{5,})/.exec(u.pathname)) && m[1];
      if (id) return { kind: 'video', provider: 'Vimeo', src: `https://player.vimeo.com/video/${id}?dnt=1${start ? `#t=${start}s` : ''}`, open: `https://vimeo.com/${id}`, autoplayParam: 'autoplay=1' };
    }
    if (host === 'loom.com') {
      const id = (m = /\/(?:share|embed)\/([\da-f]{16,})/i.exec(u.pathname)) && m[1];
      if (id) return { kind: 'video', provider: 'Loom', src: `https://www.loom.com/embed/${id}`, open: `https://www.loom.com/share/${id}`, autoplayParam: 'autoplay=1' };
    }
    if (host === 'figma.com' && /^\/(file|design|proto|board|slides|deck)\//.test(u.pathname)) {
      return { kind: 'design', provider: 'Figma', src: `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(u.href)}`, open: u.href };
    }
    if (host === 'codepen.io' && (m = /^\/([^/]+)\/(?:pen|full|details|embed)\/([^/?#]+)/.exec(u.pathname))) {
      return { kind: 'code', provider: 'CodePen', src: `https://codepen.io/${m[1]}/embed/${m[2]}?default-tab=result`, open: `https://codepen.io/${m[1]}/pen/${m[2]}`, ratio: '4x3' };
    }
    if (host === 'docs.google.com' || host === 'drive.google.com') {
      const what = /\/presentation\//.test(u.pathname) ? 'Google Slides' : /\/spreadsheets\//.test(u.pathname) ? 'Google Sheets'
        : /\/document\//.test(u.pathname) ? 'Google Docs' : /\/forms\//.test(u.pathname) ? 'Google Forms' : 'Google Drive';
      const path = u.pathname.replace(/\/(edit|view|viewform|pubhtml|pub|htmlview|preview)$/, '').replace(/\/$/, '');
      const src = what === 'Google Forms' ? `${u.origin}${path}/viewform?embedded=true` : `${u.origin}${path}/preview`;
      return { kind: 'doc', provider: what, src, open: u.href, ratio: what === 'Google Slides' ? '16x9' : '3x4' };
    }
    if ((host === 'google.com' || /^maps\.google\./.test(host)) && /^\/maps/.test(u.pathname) || host === 'maps.app.goo.gl') {
      if (/\/maps\/embed/.test(u.pathname) || u.searchParams.get('output') === 'embed') return { kind: 'map', provider: 'Google Maps', src: u.href, open: u.href, ratio: '4x3' };
      const place = (m = /\/maps\/(?:place|search)\/([^/@]+)/.exec(u.pathname)) ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : u.searchParams.get('q');
      if (place) return { kind: 'map', provider: 'Google Maps', src: `https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`, open: u.href, ratio: '4x3' };
    }
    if (host === 'open.spotify.com' && (m = /^\/(?:embed\/)?(track|album|playlist|episode|show|artist)\/([\w]+)/.exec(u.pathname))) {
      return { kind: 'audio-embed', provider: 'Spotify', src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, open: `https://open.spotify.com/${m[1]}/${m[2]}`, height: m[1] === 'track' || m[1] === 'episode' ? 152 : 352 };
    }
    if (VIDEO.test(u.pathname)) return { kind: 'file-video', provider: null, src: u.href, open: u.href };
    if (AUDIO.test(u.pathname)) return { kind: 'file-audio', provider: null, src: u.href, open: u.href };
    if (PDF.test(u.pathname)) return { kind: 'pdf', provider: 'PDF', src: u.href, open: u.href, ratio: 'a4' };
    return { kind: 'page', provider: host || 'Page', src: u.href, open: u.href };
  }

  // a Markdown file on this site: shown through this viewer (as a website page when it is
  // one, else with ?file=)
  function markdownPage(resolved) {
    let u;
    try { u = new URL(resolved, location.href); } catch { return null; }
    if (u.origin !== location.origin || !/\.(md|markdown)$/i.test(u.pathname)) return null;
    const bare = u.href.split('#')[0];
    const site = MDView.getSite && MDView.getSite();
    let href = site && site.pages.some((p) => p.url === bare) ? MDView.pageHref(bare) : null;
    if (!href) {
      const q = new URLSearchParams();
      q.set('file', decodeURI(u.pathname));
      href = `${location.pathname}?${q.toString().replace(/%2F/gi, '/')}`;
    }
    return { kind: 'page', provider: 'This site', src: href + u.hash, open: href + u.hash };
  }

  const ICONS = {
    video: '<path d="M8 5.5v13l11-6.5Z"/>',
    map: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
    design: '<path d="M8.5 3h7a3 3 0 0 1 0 6h-7a3 3 0 0 1 0-6ZM8.5 9h3.5v6H8.5a3 3 0 0 1 0-6ZM12 9h3.5a3 3 0 1 1 0 6H12ZM8.5 15H12v3a3 3 0 1 1-3.5-3Z"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>',
    doc: '<path d="M6 2.5h8l4 4v15H6Z"/><path d="M14 2.5v4h4M9 12h6M9 15.5h6"/>',
    'audio-embed': '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    pdf: '<path d="M6 2.5h8l4 4v15H6Z"/><path d="M14 2.5v4h4"/>',
    page: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
  };
  const icon = (kind) => `<svg class="embed-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[kind] || ICONS.page}</svg>`;

  function render(token, h) {
    const a = token.attrs;
    const raw = str(a.src, a.url, a.href);
    if (!raw) return '<figure class="embed embed-error"><p><strong>Embed:</strong> no src="…" given.</p></figure>';
    const isMap = /^map:/i.test(raw.trim());
    const resolved = isMap ? raw.trim() : h.resolveUrl(raw, /\.(mp4|webm|mov|m4v|ogv|mp3|wav|m4a|aac|flac|oga|ogg|opus)(\?|#|$)/i.test(raw) ? 'image' : 'link');
    if (!isMap && (resolved === '#' || /^(javascript|data|vbscript):/i.test(resolved))) {
      return `<figure class="embed embed-error"><p><strong>Embed:</strong> "${esc(raw)}" cannot be shown.</p></figure>`;
    }
    const info = markdownPage(resolved) || identify(resolved, a);
    if (!info) return `<figure class="embed embed-error"><p><strong>Embed:</strong> "${esc(raw)}" is not an address.</p></figure>`;

    const title = str(a.title, a.name) || (info.provider ? `${info.provider}` : 'Embedded page');
    const ratioWord = String(a.ratio || a.aspect || '').toLowerCase().replace(/\s|\//g, (c) => (c === '/' ? ':' : ''));
    const height = parseInt(a.height, 10) || info.height || null;
    const ratio = height ? null : (RATIOS[ratioWord] || info.ratio || '16x9');
    const sameSite = !/^https?:/i.test(info.src) || new URL(info.src, location.href).origin === location.origin;
    const lazy = /^(auto|eager|lazy|immediate|true)$/i.test(String(a.load || '')) || sameSite;
    if (sameSite && info.kind === 'page') info.provider = 'This site';
    const caption = str(a.caption);
    const frameClass = `embed-frame${ratio ? ` embed-${ratio}` : ''}`;
    const sizeAttr = height ? ` data-height="${height}"` : '';

    let inner;
    if (info.kind === 'file-video') {
      inner = `<video class="embed-media" controls preload="metadata" playsinline src="${esc(info.src)}"${str(a.poster) ? ` poster="${esc(h.resolveUrl(a.poster, 'image'))}"` : ''}${on(a.autoplay) ? ' autoplay muted' : ''} aria-label="${esc(title)}"></video>`;
    } else if (info.kind === 'file-audio') {
      return `<figure class="embed embed-audio"><audio class="embed-media" controls preload="metadata" src="${esc(info.src)}" aria-label="${esc(title)}"></audio>` +
        (caption || str(a.title) ? `<figcaption class="embed-caption">${h.renderInline(caption || a.title)}</figcaption>` : '') + '</figure>';
    } else if (lazy) {
      inner = frame(info, title, on(a.autoplay), 'lazy');
    } else {
      let host = '';
      try { host = new URL(info.open).hostname.replace(/^www\./, ''); } catch { /* map: */ }
      inner = `<button type="button" class="embed-load"${str(a.poster) ? ' data-poster' : ''}>` +
        (str(a.poster) ? `<img class="embed-poster" src="${esc(h.resolveUrl(a.poster, 'image'))}" alt="">` : '') +
        `<span class="embed-play">${icon(info.kind)}</span>` +
        `<span class="embed-load-title">${esc(title)}</span>` +
        `<span class="embed-load-note">Click to load from ${esc(host || info.provider || 'the web')}</span></button>`;
    }
    let openHost = '';
    try { openHost = new URL(info.open, location.href).hostname.replace(/^www\./, ''); } catch { /* none */ }
    const bar = `<div class="embed-bar">${icon(info.kind)}<span class="embed-provider">${esc(info.provider || openHost || 'Video')}</span>` +
      `<a class="embed-open" href="${esc(info.open)}" target="_blank" rel="noopener noreferrer">Open${openHost && !sameSite ? ` on ${esc(openHost)}` : ''} ↗</a></div>`;
    return `<figure class="embed embed-${info.kind}" data-src="${esc(info.src)}" data-title="${esc(title)}"${info.autoplayParam ? ` data-autoplay="${esc(info.autoplayParam)}"` : ''}${sizeAttr}>` +
      `<div class="${frameClass}">${inner}</div>${bar}` +
      (caption ? `<figcaption class="embed-caption">${h.renderInline(caption)}</figcaption>` : '') + '</figure>';
  }

  function frame(info, title, autoplay, loading) {
    const src = autoplay && info.autoplayParam ? `${info.src}${info.src.includes('?') ? '&' : '?'}${info.autoplayParam}` : info.src;
    return `<iframe class="embed-media" src="${esc(src)}" title="${esc(title)}" loading="${loading}" ` +
      'allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share" allowfullscreen ' +
      'referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  }

  MDView.markdown.blockTag({ name: 'embed', render });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('embed.css', document.currentScript.src);

  // the placeholder: a click loads the page (playing it, for videos)
  document.addEventListener('click', (e) => {
    const button = e.target.closest && e.target.closest('.embed-load');
    if (!button) return;
    const fig = button.closest('.embed');
    const iframe = document.createElement('iframe');
    let src = fig.dataset.src;
    if (fig.dataset.autoplay) src += (src.includes('?') ? '&' : '?') + fig.dataset.autoplay;
    iframe.className = 'embed-media';
    iframe.src = src;
    iframe.title = fig.dataset.title || '';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    button.replaceWith(iframe);
    fig.classList.add('is-loaded');
    iframe.focus();
  });

  // a fixed height="…": set through the CSS object model, which a strict policy allows
  document.addEventListener('mdview:documentchange', () => {
    for (const fig of document.querySelectorAll('.embed[data-height]')) {
      fig.querySelector('.embed-frame').style.height = `${parseInt(fig.dataset.height, 10)}px`;
    }
  });

  MDView.embed = { identify };
})(typeof window !== 'undefined' ? window : globalThis);
