/*
 * markdown.js: a small Markdown-to-HTML renderer with no dependencies.
 *
 * Supported syntax
 *   Blocks:  ATX (#) and setext (===, ---) headings, paragraphs, fenced (``` / ~~~)
 *            and indented code blocks, blockquotes, ordered / unordered / task lists
 *            (nested), GFM tables with alignment, horizontal rules, link reference
 *            definitions. A leading YAML front-matter block (--- ... ---) is not
 *            rendered; renderDocument returns its top-level "key: value" pairs.
 *   Inline:  *em*, **strong**, ***both***, ~~strike~~, `code`, [links](url "title"),
 *            [reference][links], ![images](src), <autolinks>, bare https:// URLs,
 *            hard line breaks (two trailing spaces or a trailing backslash),
 *            backslash escapes and HTML entities.
 *   Raw HTML is NOT passed through: it is escaped and shown as text.
 *
 * Usage
 *   const html = MDView.markdown.render(source, {
 *     resolveUrl(url, kind) { return url; },        // optional
 *     highlight(code, lang) { return null; },       // optional: HTML for code blocks
 *     renderSlide(slide, helpers) { return ''; },   // optional: split at "---" (see render)
 *   });
 *   const { html, meta } = MDView.markdown.renderDocument(source, options);
 *   // meta: the front matter, e.g. { title: 'Notes', icon: 'rocket' }
 *
 * Extension API (the base for the future custom tags in /tags)
 *   MDView.markdown.use({
 *     block: [{
 *       name: 'note',
 *       // Try to read a block that starts at lines[i]. Return null if it isn't one.
 *       tokenize(lines, i, helpers) { return { token: { type: 'note', ... }, end: nextLineIndex }; },
 *       // Optional: return true if `line` may interrupt a running paragraph.
 *       interrupts(line) { return false; },
 *       render(token, helpers) { return '<div>...</div>'; }
 *     }],
 *     inline: [{
 *       name: 'mention',
 *       start: '@',                       // optional: characters that can start this syntax
 *       tokenize(src, pos, helpers) { return { html: '...', end: newPos }; } // or null
 *     }]
 *   });
 *
 *   helpers: { parseBlocks(lines), renderBlocks(tokens), renderInline(text),
 *              escapeHtml(text), slug(text), readBlockTag(lines, i, name),
 *              parseAttrs(text), resolveUrl(url, 'link' | 'image') }
 *
 * Block tags (the shape most custom tags take) have a shortcut:
 *   MDView.markdown.blockTag({
 *     name: 'card',      // <card title="A">...Markdown, other tags too...</card>
 *     render(token, helpers) { // token: { type, attrs, children }
 *       return `<div class="card">${helpers.renderBlocks(token.children)}</div>`;
 *     }
 *   });
 */
(function (global) {
  'use strict';

  // ------------------------------------------------------------------ utilities

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

  // Like escapeHtml, but valid entity references (&copy; &#169; &#xA9;) are kept as they are.
  const escapeText = (s) =>
    String(s).replace(/&(?!#\d{1,7};|#x[0-9a-f]{1,6};|[a-z][a-z0-9]{1,31};)|[<>"']/gi, (c) => ESC[c]);

  const ESCAPABLE = /[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/;
  const unescapeMd = (s) => s.replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g, '$1');

  const isSpace = (c) => c === undefined || /\s/.test(c);
  const isWordChar = (c) => c !== undefined && /[\p{L}\p{N}_]/u.test(c);

  const runLength = (s, i, ch) => {
    let j = i;
    while (s[j] === ch) j++;
    return j - i;
  };

  const leadingSpaces = (line) => line.length - line.replace(/^ +/, '').length;

  // Expand tabs in the leading whitespace only (tab stops of 4).
  const expandTabs = (line) => {
    const m = /^[ \t]+/.exec(line);
    if (!m || m[0].indexOf('\t') === -1) return line;
    let col = 0;
    for (const c of m[0]) col = c === '\t' ? col + 4 - (col % 4) : col + 1;
    return ' '.repeat(col) + line.slice(m[0].length);
  };

  const stripIndent = (line, n) => line.slice(Math.min(n, leadingSpaces(line)));

  const normalizeLabel = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase();

  const stripTags = (html) =>
    html
      .replace(/<[^>]*>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'").replace(/&amp;/g, '&');

  // Remove scripting / data URLs. Data URLs stay allowed for images.
  const safeUrl = (url, kind) => {
    const compact = url.replace(/[\u0000-\u0020]/g, '');
    const m = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
    if (!m) return url;
    const scheme = m[1].toLowerCase();
    if (scheme === 'javascript' || scheme === 'vbscript') return '#';
    if (scheme === 'data' && !(kind === 'image' && /^data:image\/(png|gif|jpe?g|webp|svg\+xml)[;,]/i.test(compact))) return '#';
    return url;
  };

  class Slugger {
    constructor() { this.seen = new Set(); }
    slug(text) {
      const base = stripTags(text)
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}\s_-]/gu, '')
        .replace(/\s+/g, '-') || 'section';
      let slug = base;
      for (let n = 1; this.seen.has(slug); n++) slug = `${base}-${n}`;
      this.seen.add(slug);
      return slug;
    }
  }

  // ------------------------------------------------------------------ block grammar

  const RE = {
    blank: /^[ \t]*$/,
    fence: /^( {0,3})(`{3,}|~{3,})[ \t]*([^`]*?)[ \t]*$/,
    atx: /^ {0,3}(#{1,6})(?=[ \t]|$)(.*)$/,
    setext: /^ {0,3}(=+|-+)[ \t]*$/,
    hr: /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,
    quote: /^ {0,3}>/,
    list: /^( {0,3})([*+-]|\d{1,9}[.)])(?:([ \t]+)(.*)|[ \t]*$)/,
    indentCode: /^ {4}/,
    tableDelim: /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/,
    linkDef: /^ {0,3}\[((?:[^\]\\]|\\.)+)\]:[ \t]*(?:<([^>\n]*)>|(\S+))(?:[ \t]+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?[ \t]*$/,
  };

  const splitRow = (line) => {
    let s = line.trim();
    if (s.startsWith('|')) s = s.slice(1);
    if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
    const cells = [];
    let cur = '';
    for (let k = 0; k < s.length; k++) {
      if (s[k] === '\\' && s[k + 1] === '|') { cur += '|'; k++; continue; }
      if (s[k] === '|') { cells.push(cur.trim()); cur = ''; continue; }
      cur += s[k];
    }
    cells.push(cur.trim());
    return cells;
  };

  const isTableStart = (lines, i) =>
    i + 1 < lines.length &&
    lines[i].indexOf('|') !== -1 &&
    RE.tableDelim.test(lines[i + 1]) &&
    splitRow(lines[i]).length === splitRow(lines[i + 1]).length;

  // ------------------------------------------------------------------ renderer class

  // ------------------------------------------------------------------ block tags

  /**
   * Attributes of a custom tag: `columns="3" title='A b' open k=v` ->
   * { columns: '3', title: 'A b', open: true, k: 'v' }. Names are lower-cased.
   */
  function parseAttrs(str) {
    const attrs = Object.create(null);
    const re = /([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let m;
    while ((m = re.exec(String(str || '')))) {
      const value = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4];
      attrs[m[1].toLowerCase()] = value === undefined ? true : value;
    }
    return attrs;
  }

  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const FENCE_LINE = /^\s*(`{3,}|~{3,})/;

  /**
   * Read a block tag that starts at lines[i]:
   *
   *   <name attrs>          up to 3 spaces before it
   *   ...Markdown...
   *   </name>
   *
   * The body may also begin on the opening line and end on the closing one, so a short
   * tag fits on one line (`<card title="A">Text</card>`). Tags of the same name nest;
   * fenced code in the body is skipped, so a "</name>" shown in a code block does not
   * close the tag. The body loses its common indentation, so contents can be indented
   * for readability. An unclosed tag is not a tag (null): it then shows as text.
   *
   * Returns { attrs, body: [lines], end } (end: the line after the closing tag) or null.
   */
  function readBlockTag(lines, i, name) {
    const n = escapeRe(name);
    const open = new RegExp(`^ {0,3}<${n}(?=[\\s>/])((?:"[^"]*"|'[^']*'|[^'">])*)>(.*)$`, 'i');
    const openAnywhere = new RegExp(`^\\s*<${n}(?=[\\s>/])(?:"[^"]*"|'[^']*'|[^'">])*>`, 'i');
    const closeAtEnd = new RegExp(`^(.*?)</${n}\\s*>[ \\t]*$`, 'i');

    const m = open.exec(lines[i]);
    if (!m) return null;
    let attrText = m[1];
    const rest = m[2];

    // <name ... />: no body
    if (/\/\s*$/.test(attrText) && rest.trim() === '') {
      return { attrs: parseAttrs(attrText.replace(/\/\s*$/, '')), body: [], end: i + 1 };
    }
    const attrs = parseAttrs(attrText);

    // the whole tag on one line
    const single = closeAtEnd.exec(rest);
    if (single && !openAnywhere.test(rest)) return { attrs, body: [single[1]], end: i + 1 };

    const body = rest.trim() ? [rest] : [];
    let depth = 1;
    let fence = null;
    for (let j = i + 1; j < lines.length; j++) {
      const line = lines[j];
      const f = FENCE_LINE.exec(line);
      if (fence) {
        if (f && f[1][0] === fence[0] && f[1].length >= fence.length && line.trim() === f[1]) fence = null;
        body.push(line);
        continue;
      }
      if (f) { fence = f[1]; body.push(line); continue; }

      const opens = openAnywhere.test(line);
      const close = closeAtEnd.exec(line);
      if (opens && !close) depth++;
      else if (close && !opens) {
        depth--;
        if (depth === 0) {
          if (close[1].trim()) body.push(close[1]);
          return { attrs, body: dedent(body), end: j + 1 };
        }
      }
      body.push(line);
    }
    return null;
  }

  // Remove the indentation all non-blank lines share.
  function dedent(lines) {
    const indents = lines.filter((l) => l.trim()).map(leadingSpaces);
    const min = indents.length ? Math.min(...indents) : 0;
    return min ? lines.map((l) => l.slice(Math.min(min, leadingSpaces(l)))) : lines;
  }

  // ------------------------------------------------------------------ front matter

  const normalize = (src) =>
    String(src).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\u0000/g, '\uFFFD');

  // A leading YAML block: "---", lines, then "---" or "...". It only counts when its
  // first line looks like "key: value", so a document that opens with a horizontal
  // rule is left alone.
  const FRONT_MATTER = /^---[ \t]*\n(?=[\w-]+[ \t]*:)([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/;

  /**
   * Split the source into its front matter and the Markdown after it.
   * Returns { meta, body }. meta holds the top-level "key: value" pairs as strings, with
   * surrounding quotes removed; that covers simple settings such as `icon: rocket`.
   * Nested values (indented lines, lists) are skipped rather than misread. Keys are
   * lower-cased.
   */
  function splitFrontMatter(src) {
    const text = normalize(src);
    const m = FRONT_MATTER.exec(text);
    const meta = Object.create(null);
    if (!m) return { meta, body: text };

    for (const line of m[1].split('\n')) {
      const kv = /^([\w-]+)[ \t]*:(?:[ \t]+(.*))?$/.exec(line);
      if (!kv || kv[2] === undefined) continue;   // indented, comment, list item or "key:" alone
      let value = kv[2].trim();
      const quoted = /^(["'])(.*?)\1(?:[ \t]+#.*)?$/.exec(value);   // "value", maybe a comment after
      if (quoted) value = quoted[2];
      else value = value.replace(/[ \t]+#.*$/, '');  // trailing YAML comment
      meta[kv[1].toLowerCase()] = value;
    }
    return { meta, body: text.slice(m[0].length) };
  }

  class Markdown {
    constructor() {
      this.blockExtensions = [];
      this.inlineExtensions = [];
    }

    /** Register block and/or inline extensions. Returns `this` so calls can be chained. */
    use(ext) {
      if (ext && ext.block) this.blockExtensions.push(...[].concat(ext.block));
      if (ext && ext.inline) this.inlineExtensions.push(...[].concat(ext.inline));
      return this;
    }

    /**
     * Register an HTML-style block tag, <name attrs>...Markdown...</name> (see
     * readBlockTag for the exact syntax). Its body is parsed as Markdown, so it can hold
     * any blocks, other tags included. spec.render(token, helpers) returns the HTML;
     * the token is { type: name, attrs, children }, where children are block tokens:
     * helpers.renderBlocks(token.children) renders them.
     */
    blockTag(spec) {
      const name = spec.name;
      const start = new RegExp(`^ {0,3}<${escapeRe(name)}(?=[\\s>/])`, 'i');
      return this.use({
        block: [{
          name,
          interrupts: (line) => start.test(line),
          tokenize: (lines, i, helpers) => {
            if (!start.test(lines[i])) return null;
            const tag = readBlockTag(lines, i, name);
            if (!tag) return null;
            return { token: { type: name, attrs: tag.attrs, children: helpers.parseBlocks(tag.body) }, end: tag.end };
          },
          render: (token, helpers) => spec.render(token, helpers),
        }],
      });
    }

    /**
     * Render Markdown source to an HTML string.
     * options.resolveUrl(url, kind): optional, rewrites link ('link') / image ('image') URLs.
     * options.highlight(code, lang):  optional, returns the HTML for a fenced code block's
     *                                 content, or null to show it as plain (escaped) text.
     * options.renderSlide(slide, helpers): optional, splits the document into slides at each
     *                                 "---" (see _slides) and returns the HTML of one:
     *                                 slide is { attrs, html, index, count }, attrs being
     *                                 those of its <slide ... /> tag (js/slideshow.js).
     */
    render(src, options = {}) {
      const ctx = {
        md: this,
        defs: Object.create(null),
        slugger: new Slugger(),
        resolveUrl: options.resolveUrl || ((u) => u),
        highlight: options.highlight || null,
      };
      ctx.helpers = {
        parseBlocks: (lines) => this._parseBlocks(lines, ctx),
        renderBlocks: (tokens) => this._renderBlocks(tokens, ctx, false),
        renderInline: (text) => this._inline(text, ctx, false),
        escapeHtml,
        slug: (text) => ctx.slugger.slug(text),
        // a URL from the document, resolved like a link or image in it and made safe
        // (javascript: and the like become "#"); not HTML-escaped
        resolveUrl: (url, kind = 'link') => safeUrl(ctx.resolveUrl(String(url).trim(), kind), kind),
        readBlockTag,
        parseAttrs,
      };

      const { body } = splitFrontMatter(src);
      const lines = body.split('\n').map(expandTabs);

      const tokens = this._parseBlocks(lines, ctx);
      if (!options.renderSlide) return this._renderBlocks(tokens, ctx, false);
      return this._slides(tokens)
        .map((s, index, all) => options.renderSlide(
          { attrs: s.attrs, html: this._renderBlocks(s.tokens, ctx, false), index, count: all.length }, ctx.helpers))
        .join('\n');
    }

    /**
     * The document's blocks as slides: [{ attrs, tokens }]. A rule of dashes starts the next
     * one; a rule of * or _ stays a rule, and so does one inside a quote, a list or a tag. A
     * <slide ... /> tag sets the slide's attributes and shows nothing itself (what is written
     * inside it, if anything, is shown as usual). Slides with nothing in them are dropped.
     */
    _slides(tokens) {
      const slides = [{ attrs: Object.create(null), tokens: [], marked: false }];
      for (const t of tokens) {
        const slide = slides[slides.length - 1];
        if (t.type === 'hr' && t.marker === '-') {
          slides.push({ attrs: Object.create(null), tokens: [], marked: false });
        } else if (t.type === 'slide') {
          Object.assign(slide.attrs, t.attrs);
          slide.tokens.push(...t.children);
          slide.marked = true;
        } else {
          slide.tokens.push(t);
        }
      }
      const kept = slides.filter((s) => s.marked || s.tokens.length);
      return kept.length ? kept : slides.slice(0, 1);
    }

    /**
     * Like render, but also returns the document's front matter:
     * { html, meta }, where meta holds the front matter's top-level "key: value" pairs
     * (an empty object when there is none).
     */
    renderDocument(src, options = {}) {
      return { html: this.render(src, options), meta: splitFrontMatter(src).meta };
    }

    // ================================================================ block parsing

    _interrupts(lines, i) {
      const line = lines[i];
      if (RE.atx.test(line) || RE.fence.test(line) || RE.hr.test(line) || RE.quote.test(line)) return true;
      const m = RE.list.exec(line);
      if (m && m[4] && m[4].trim() !== '' && (!/\d/.test(m[2]) || parseInt(m[2], 10) === 1)) return true;
      if (isTableStart(lines, i)) return true;
      return this.blockExtensions.some((ext) => ext.interrupts && ext.interrupts(line));
    }

    _parseBlocks(lines, ctx) {
      const tokens = [];
      const n = lines.length;
      let i = 0;
      let blankBefore = false;

      const push = (token, next) => {
        token.blankBefore = blankBefore && tokens.length > 0;
        tokens.push(token);
        blankBefore = false;
        i = next;
      };

      outer: while (i < n) {
        const line = lines[i];

        if (RE.blank.test(line)) { blankBefore = true; i++; continue; }

        // extensions get the first chance (this is how custom tags will work)
        for (const ext of this.blockExtensions) {
          const r = ext.tokenize(lines, i, ctx.helpers);
          if (r) { push(r.token, r.end); continue outer; }
        }

        let m;

        // fenced code
        if ((m = RE.fence.exec(line))) {
          const indent = m[1].length;
          const fence = m[2];
          const info = m[3];
          const close = new RegExp(`^ {0,3}${fence[0] === '`' ? '`' : '~'}{${fence.length},}[ \\t]*$`);
          const body = [];
          let j = i + 1;
          while (j < n && !close.test(lines[j])) body.push(stripIndent(lines[j], indent)), j++;
          push({ type: 'code', lang: info.split(/\s+/)[0] || '', text: body.join('\n') }, j + 1);
          continue;
        }

        // ATX heading
        if ((m = RE.atx.exec(line))) {
          const text = m[2].replace(/(?:^|[ \t]+)#+[ \t]*$/, '').trim();
          push({ type: 'heading', level: m[1].length, text }, i + 1);
          continue;
        }

        // horizontal rule (before lists: "* * *" is a rule, not a list)
        if ((m = RE.hr.exec(line))) { push({ type: 'hr', marker: m[1] }, i + 1); continue; }

        // blockquote
        if (RE.quote.test(line)) {
          const inner = [];
          let j = i;
          while (j < n) {
            const l = lines[j];
            if (RE.quote.test(l)) { inner.push(l.replace(/^ {0,3}> ?/, '')); j++; continue; }
            if (RE.blank.test(l)) break;
            // lazy continuation of a paragraph inside the quote
            const prev = inner[inner.length - 1];
            if (prev !== undefined && !RE.blank.test(prev) && !this._interrupts(lines, j)) { inner.push(l); j++; continue; }
            break;
          }
          push({ type: 'blockquote', children: this._parseBlocks(inner, ctx) }, j);
          continue;
        }

        // list
        if (RE.list.test(line)) {
          const r = this._parseList(lines, i, ctx);
          push(r.token, r.end);
          continue;
        }

        // indented code
        if (RE.indentCode.test(line)) {
          const body = [];
          let j = i;
          while (j < n && (RE.indentCode.test(lines[j]) || RE.blank.test(lines[j]))) body.push(lines[j].slice(4)), j++;
          while (body.length && RE.blank.test(body[body.length - 1])) body.pop(), j--;
          push({ type: 'code', lang: '', text: body.join('\n') }, j);
          continue;
        }

        // table
        if (isTableStart(lines, i)) {
          const header = splitRow(line);
          const align = splitRow(lines[i + 1]).map((c) => {
            const left = c.startsWith(':');
            const right = c.endsWith(':');
            return left && right ? 'center' : right ? 'right' : left ? 'left' : null;
          });
          const rows = [];
          let j = i + 2;
          while (j < n && !RE.blank.test(lines[j]) && !this._interrupts(lines, j)) {
            const cells = splitRow(lines[j]);
            rows.push(header.map((_, k) => cells[k] || ''));
            j++;
          }
          push({ type: 'table', header, align, rows }, j);
          continue;
        }

        // link reference definition
        if ((m = RE.linkDef.exec(line))) {
          const label = normalizeLabel(m[1]);
          if (!(label in ctx.defs)) {
            ctx.defs[label] = { href: unescapeMd(m[2] !== undefined ? m[2] : m[3]), title: m[4] ?? m[5] ?? m[6] ?? null };
          }
          i++;
          continue;
        }

        // paragraph (may turn out to be a setext heading)
        const para = [line];
        let j = i + 1;
        while (j < n) {
          const l = lines[j];
          if (RE.blank.test(l)) break;
          if ((m = RE.setext.exec(l))) {
            push({ type: 'heading', level: m[1][0] === '=' ? 1 : 2, text: para.map((p) => p.trim()).join('\n') }, j + 1);
            continue outer;
          }
          if (this._interrupts(lines, j)) break;
          para.push(l);
          j++;
        }
        const text = para.map((p) => p.replace(/^[ \t]+/, '')).join('\n').replace(/[ \t]+$/, '');
        push({ type: 'paragraph', text }, j);
      }

      return tokens;
    }

    _parseList(lines, i, ctx) {
      const n = lines.length;
      const first = RE.list.exec(lines[i]);
      const ordered = /\d/.test(first[2]);
      const marker = ordered ? first[2].slice(-1) : first[2]; // '.' / ')' or the bullet character
      const token = { type: 'list', ordered, start: ordered ? parseInt(first[2], 10) : 1, loose: false, items: [] };

      while (i < n) {
        if (RE.hr.test(lines[i])) break;
        const m = RE.list.exec(lines[i]);
        if (!m) break;
        const isOrdered = /\d/.test(m[2]);
        if (isOrdered !== ordered || (ordered ? m[2].slice(-1) : m[2]) !== marker) break;

        const markerEnd = m[1].length + m[2].length;
        let content = m[4] || '';
        let contentIndent;
        if (!m[3] || content.trim() === '') {
          contentIndent = markerEnd + 1;
          content = '';
        } else if (m[3].length > 4) {
          // content is an indented code block: only one space belongs to the marker
          contentIndent = markerEnd + 1;
          content = ' '.repeat(m[3].length - 1) + content;
        } else {
          contentIndent = markerEnd + m[3].length;
        }

        const itemLines = [content];
        let j = i + 1;
        let sawBlank = false;
        while (j < n) {
          const l = lines[j];
          if (RE.blank.test(l)) { itemLines.push(''); sawBlank = true; j++; continue; }
          if (leadingSpaces(l) >= contentIndent) { itemLines.push(l.slice(contentIndent)); sawBlank = false; j++; continue; }
          if (sawBlank || RE.list.test(l) || this._interrupts(lines, j)) break;
          itemLines.push(l); // lazy paragraph continuation
          j++;
        }
        let trailingBlank = 0;
        while (itemLines.length > 1 && itemLines[itemLines.length - 1] === '') itemLines.pop(), trailingBlank++;

        // task list item: "- [ ] todo" / "- [x] done"
        let task = null;
        const t = /^\[([ xX])\](?:[ \t]+|$)/.exec(itemLines[0]);
        if (t) {
          task = t[1] !== ' ';
          itemLines[0] = itemLines[0].slice(t[0].length);
        }

        const children = this._parseBlocks(itemLines, ctx);
        if (children.some((c) => c.blankBefore)) token.loose = true;
        token.items.push({ task, children });

        i = j;
        if (trailingBlank && i < n) {
          const next = RE.list.exec(lines[i]);
          if (next && /\d/.test(next[2]) === ordered && (ordered ? next[2].slice(-1) : next[2]) === marker && !RE.hr.test(lines[i])) {
            token.loose = true;
          }
        }
      }
      return { token, end: i };
    }

    // ================================================================ block rendering

    _renderBlocks(tokens, ctx, tight) {
      return tokens.map((t) => this._renderBlock(t, ctx, tight)).join('\n');
    }

    _renderBlock(t, ctx, tight) {
      switch (t.type) {
        case 'heading': {
          const inner = this._inline(t.text, ctx, false);
          // labels a tag marks data-toc-keep (a status pill) are left out of the id, so
          // a heading keeps its link when its status changes
          const id = ctx.slugger.slug(inner.replace(/<(\w+)\b[^>]*\sdata-toc-keep\b[^>]*>[\s\S]*?<\/\1>/g, ''));
          return `<h${t.level} id="${escapeHtml(id)}">${inner}</h${t.level}>`;
        }
        case 'paragraph': {
          const inner = this._inline(t.text, ctx, false);
          return tight ? inner : `<p>${inner}</p>`;
        }
        case 'code': {
          const cls = t.lang ? ` class="language-${escapeHtml(t.lang)}"` : '';
          const highlighted = t.lang && ctx.highlight ? ctx.highlight(t.text, t.lang) : null;
          return `<pre><code${cls}>${highlighted != null ? highlighted : escapeHtml(t.text)}</code></pre>`;
        }
        case 'hr':
          return '<hr>';
        case 'blockquote':
          return `<blockquote>\n${this._renderBlocks(t.children, ctx, false)}\n</blockquote>`;
        case 'list': {
          const tag = t.ordered ? 'ol' : 'ul';
          const start = t.ordered && t.start !== 1 ? ` start="${t.start}"` : '';
          const hasTasks = t.items.some((it) => it.task !== null);
          const cls = hasTasks ? ' class="contains-task-list"' : '';
          const items = t.items.map((it) => {
            const box = it.task === null ? '' : `<input type="checkbox" disabled${it.task ? ' checked' : ''}> `;
            const liCls = it.task === null ? '' : ' class="task-list-item"';
            return `<li${liCls}>${box}${this._renderBlocks(it.children, ctx, !t.loose)}</li>`;
          });
          return `<${tag}${start}${cls}>\n${items.join('\n')}\n</${tag}>`;
        }
        case 'table': {
          const cell = (tag, text, k) => {
            const a = t.align[k] ? ` style="text-align:${t.align[k]}"` : '';
            return `<${tag}${a}>${this._inline(text, ctx, false)}</${tag}>`;
          };
          const head = `<thead>\n<tr>${t.header.map((c, k) => cell('th', c, k)).join('')}</tr>\n</thead>`;
          const body = t.rows.length
            ? `\n<tbody>\n${t.rows.map((r) => `<tr>${r.map((c, k) => cell('td', c, k)).join('')}</tr>`).join('\n')}\n</tbody>`
            : '';
          return `<div class="table-wrapper"><table>\n${head}${body}\n</table></div>`;
        }
        default: {
          const ext = this.blockExtensions.find((e) => e.name === t.type);
          return ext && ext.render ? ext.render(t, ctx.helpers) : '';
        }
      }
    }

    // ================================================================ inline parsing

    _inline(src, ctx, noLinks) {
      let out = '';
      let text = '';
      const flush = () => { if (text) { out += escapeText(text); text = ''; } };
      const n = src.length;
      let i = 0;

      outer: while (i < n) {
        const c = src[i];

        for (const ext of this.inlineExtensions) {
          if (ext.start && ext.start.indexOf(c) === -1) continue;
          const r = ext.tokenize(src, i, ctx.helpers);
          if (r) { flush(); out += r.html; i = r.end; continue outer; }
        }

        switch (c) {
          case '\\': {
            if (src[i + 1] === '\n') { flush(); out += '<br>\n'; i += 2; continue; }
            if (i + 1 < n && ESCAPABLE.test(src[i + 1])) { flush(); out += escapeHtml(src[i + 1]); i += 2; continue; }
            break;
          }
          case '`': {
            const r = this._codeSpan(src, i);
            const len = r ? 0 : runLength(src, i, '`');
            if (r) { flush(); out += r.html; i = r.end; } else { text += src.substr(i, len); i += len; }
            continue;
          }
          case '!': {
            if (src[i + 1] !== '[') break;
            const r = this._link(src, i + 1, ctx, true);
            if (r) { flush(); out += r.html; i = r.end; continue; }
            break;
          }
          case '[': {
            if (noLinks) break;
            const r = this._link(src, i, ctx, false);
            if (r) { flush(); out += r.html; i = r.end; continue; }
            break;
          }
          case '<': {
            if (noLinks) break;
            const r = this._autolink(src, i, ctx);
            if (r) { flush(); out += r.html; i = r.end; continue; }
            break;
          }
          case '*':
          case '_':
          case '~': {
            const r = this._emphasis(src, i, ctx, noLinks);
            if (r) { flush(); out += r.html; i = r.end; continue; }
            const len = runLength(src, i, c);
            text += src.substr(i, len);
            i += len;
            continue;
          }
          case '\n': {
            const hard = / {2,}$/.test(text);
            text = text.replace(/ +$/, '');
            if (hard) { flush(); out += '<br>\n'; } else text += '\n';
            i++;
            while (src[i] === ' ') i++;
            continue;
          }
          case 'h':
          case 'w': {
            if (noLinks || !(i === 0 || /[\s(*_~]/.test(src[i - 1]))) break;
            const r = this._bareUrl(src, i, ctx);
            if (r) { flush(); out += r.html; i = r.end; continue; }
            break;
          }
        }
        text += c;
        i++;
      }
      flush();
      return out;
    }

    _codeSpan(src, i) {
      const run = runLength(src, i, '`');
      let j = i + run;
      while ((j = src.indexOf('`', j)) !== -1) {
        const r = runLength(src, j, '`');
        if (r === run) {
          let code = src.slice(i + run, j).replace(/\n/g, ' ');
          if (code.length > 2 && code[0] === ' ' && code[code.length - 1] === ' ' && /[^ ]/.test(code)) code = code.slice(1, -1);
          return { html: `<code>${escapeHtml(code)}</code>`, end: j + r };
        }
        j += r;
      }
      return null;
    }

    // Find the index where emphasis that started before `from` closes, or -1.
    _findCloser(src, from, ch, len) {
      let j = from;
      while (j < src.length) {
        const c = src[j];
        if (c === '\\') { j += 2; continue; }
        if (c === '`') {
          const cs = this._codeSpan(src, j);
          j = cs ? cs.end : j + runLength(src, j, '`');
          continue;
        }
        if (c === ch) {
          const r = runLength(src, j, ch);
          if (j > from && !isSpace(src[j - 1])) {
            const closeAt = r === len ? j : r === 3 ? j + 3 - len : -1;
            if (closeAt !== -1 && (ch !== '_' || !isWordChar(src[closeAt + len]))) return closeAt;
          }
          j += r;
          continue;
        }
        j++;
      }
      return -1;
    }

    _emphasis(src, i, ctx, noLinks) {
      const ch = src[i];
      const run = runLength(src, i, ch);
      if (ch === '_' && isWordChar(src[i - 1])) return null; // no intraword _emphasis_

      const attempts = ch === '~' ? (run === 2 ? [2] : []) : run >= 3 ? [3, 2, 1] : run === 2 ? [2, 1] : [1];
      for (const len of attempts) {
        const open = len === 3 ? i : i + run - len; // extra delimiter chars before the opener stay literal
        const contentStart = open + len;
        if (isSpace(src[contentStart])) continue;
        const close = this._findCloser(src, contentStart, ch, len);
        if (close === -1 || close === contentStart) continue;
        const inner = this._inline(src.slice(contentStart, close), ctx, noLinks);
        const wrapped =
          ch === '~' ? `<del>${inner}</del>` :
          len === 3 ? `<strong><em>${inner}</em></strong>` :
          len === 2 ? `<strong>${inner}</strong>` : `<em>${inner}</em>`;
        return { html: escapeText(src.slice(i, open)) + wrapped, end: close + len };
      }
      return null;
    }

    _findBracketClose(src, i) {
      let depth = 0;
      for (let j = i; j < src.length; j++) {
        const c = src[j];
        if (c === '\\') { j++; continue; }
        if (c === '`') {
          const cs = this._codeSpan(src, j);
          if (cs) { j = cs.end - 1; continue; }
          j += runLength(src, j, '`') - 1;
          continue;
        }
        if (c === '[') depth++;
        else if (c === ']' && --depth === 0) return j;
      }
      return -1;
    }

    _parseDestination(src, j) {
      const skipWs = () => { while (j < src.length && /[ \t\n]/.test(src[j])) j++; };
      skipWs();
      let href;
      if (src[j] === '<') {
        const e = src.indexOf('>', j);
        if (e === -1 || src.slice(j, e).indexOf('\n') !== -1) return null;
        href = src.slice(j + 1, e);
        j = e + 1;
      } else {
        const s = j;
        let depth = 0;
        while (j < src.length) {
          const c = src[j];
          if (c === '\\' && j + 1 < src.length) { j += 2; continue; }
          if (/\s/.test(c)) break;
          if (c === '(') depth++;
          else if (c === ')') { if (depth === 0) break; depth--; }
          j++;
        }
        href = src.slice(s, j);
      }
      skipWs();
      let title = null;
      const q = src[j];
      if (q === '"' || q === "'" || q === '(') {
        const qc = q === '(' ? ')' : q;
        let e = j + 1;
        while (e < src.length && src[e] !== qc) e += src[e] === '\\' ? 2 : 1;
        if (e >= src.length) return null;
        title = src.slice(j + 1, e);
        j = e + 1;
        skipWs();
      }
      if (src[j] !== ')') return null;
      return { href: unescapeMd(href), title: title === null ? null : unescapeMd(title), end: j + 1 };
    }

    // `i` points at '['. For images the '!' is at i - 1.
    _link(src, i, ctx, isImage) {
      const close = this._findBracketClose(src, i);
      if (close === -1) return null;
      const label = src.slice(i + 1, close);
      let href;
      let title = null;
      let end;

      if (src[close + 1] === '(') {
        const d = this._parseDestination(src, close + 2);
        if (d) ({ href, title, end } = d);
      }
      if (href === undefined) {
        let ref = label;
        end = close + 1;
        if (src[close + 1] === '[') {
          const c2 = src.indexOf(']', close + 2);
          if (c2 !== -1) {
            ref = src.slice(close + 2, c2) || label;
            end = c2 + 1;
          }
        }
        const def = ctx.defs[normalizeLabel(ref)];
        if (!def) return null;
        ({ href, title } = def);
      }

      const kind = isImage ? 'image' : 'link';
      const url = escapeHtml(safeUrl(ctx.resolveUrl(href.trim(), kind), kind).replace(/ /g, '%20'));
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
      if (isImage) {
        const alt = escapeHtml(stripTags(this._inline(label, ctx, true)));
        return { html: `<img src="${url}" alt="${alt}"${titleAttr}>`, end };
      }
      return { html: `<a href="${url}"${titleAttr}>${this._inline(label, ctx, true)}</a>`, end };
    }

    _anchor(href, text, ctx) {
      const url = escapeHtml(safeUrl(ctx.resolveUrl(href, 'link'), 'link'));
      return `<a href="${url}">${escapeHtml(text)}</a>`;
    }

    _autolink(src, i, ctx) {
      const rest = src.slice(i);
      let m = /^<([a-z][a-z0-9+.-]{1,31}:[^\s<>]*)>/i.exec(rest);
      if (m) return { html: this._anchor(m[1], m[1], ctx), end: i + m[0].length };
      m = /^<([a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)>/i.exec(rest);
      if (m) return { html: this._anchor('mailto:' + m[1], m[1], ctx), end: i + m[0].length };
      return null;
    }

    _bareUrl(src, i, ctx) {
      const m = /^(?:https?:\/\/|www\.)[^\s<]+/i.exec(src.slice(i));
      if (!m) return null;
      let url = m[0].replace(/[?!.,:;*_~'"]+$/, '');
      // drop unbalanced closing parentheses at the end, e.g. "(see https://x.y/z)"
      while (url.endsWith(')') && (url.match(/\)/g) || []).length > (url.match(/\(/g) || []).length) {
        url = url.slice(0, -1);
      }
      if (/^www\.$/i.test(url) || /:\/\/$/.test(url)) return null;
      const href = /^www\./i.test(url) ? 'https://' + url : url;
      return { html: this._anchor(href, url, ctx), end: i + url.length };
    }
  }

  // ------------------------------------------------------------------ exports

  const api = global.MDView || (global.MDView = {});
  api.Markdown = Markdown;
  api.markdown = new Markdown(); // shared instance: extensions (custom tags) register on this one
  api.escapeHtml = escapeHtml;
  api.splitFrontMatter = splitFrontMatter;
  api.parseAttrs = parseAttrs;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Markdown, escapeHtml, splitFrontMatter, parseAttrs, readBlockTag };
  }
})(typeof window !== 'undefined' ? window : globalThis);
