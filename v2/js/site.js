/*
 * site.js: a website of Markdown pages, described by an index file (YAML).
 *
 *   site_name: Personal notes
 *   nav:
 *     Home: index.md                    # a page: title: path
 *     Cooking:                          # a section: title, then its pages, indented
 *       Learning progression: cooking/progression.md
 *       Recipes:                        # sections nest
 *         Scrambled eggs: cooking/recipes/eggs.md
 *     "Chop Suey!": tabs/chop-suey.md   # quote titles with special characters
 *
 * Paths are relative to the index file.
 *
 * The index is also the site's home page: its name, an optional `description:`, then
 * every page, by section (toMarkdown below).
 *
 * Other top-level keys are front matter for every page (a page's own front matter wins,
 * and ?theme= / ?accent= in the URL win over both):
 *   theme: paper
 *   accent: ink
 *   toc: right
 *   icon: book-open
 * They can also be grouped under `defaults:` (or `front_matter:`), indented.
 *
 * The MkDocs list form works too:
 *   nav:
 *     - Home: index.md
 *     - Cooking:
 *         - Recipes: cooking/recipes.md
 *     - other.md                        # a page without a title: named from its file
 *
 * A section holding just one page of the same name ("Habits:" with only
 * "Habits: habits.md" under it) is shown as that page. Links to other sites (https://...) are listed as they are.
 *
 * Only this YAML subset is read: "key: value" lines nested by indentation, "- " list
 * items, quoted keys and values, and # comments. Flow style ([a, b], {a: b}) and
 * multi-line values are not.
 *
 * MDView.site:
 *   parse(text, indexUrl)        -> { name, description, pages: [page], nav: [item], meta,
 *                                     defaults, base, indexUrl }
 *                                   item: { title, url } (page) or { title, items } (section)
 *                                   defaults: the front matter for every page
 *   toMarkdown(site)             -> the home page: the index as Markdown
 *   renderNav(container, site, href)   builds the page tree; href(page) gives each link's href
 *   setActive(container, url)    highlights the page whose url is url (absolute, no #),
 *                                opens the sections around it and scrolls it into view
 */
(function (global) {
  'use strict';

  // ------------------------------------------------------------------ the YAML subset

  const unquote = (s) => {
    const m = /^"((?:[^"\\]|\\.)*)"$/.exec(s);
    if (m) return m[1].replace(/\\(["\\/])/g, '$1').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
    const q = /^'((?:[^']|'')*)'$/.exec(s);
    if (q) return q[1].replace(/''/g, "'");
    return s;
  };

  // a value: quoted (maybe with a comment after), or plain up to a " #" comment
  function scalar(raw) {
    const s = raw.trim();
    const quoted = /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*')(?:\s+#.*)?$/.exec(s);
    if (quoted) return unquote(quoted[1]);
    const plain = s.replace(/(^|\s)#.*$/, '').trim();
    return plain === '' || plain === '~' || plain === 'null' ? null : plain;
  }

  // "key: value", "key:", or a bare value; the key may be quoted
  const KEY = /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\s"'#-][^#]*?|-[^\s#][^#]*?)\s*:(?:\s+(.*))?$/;

  /**
   * Parse the subset into a tree of entries, in file order:
   *   { key: string|null, value: string|null, children: [entry], line }
   * (key null: a bare list item; value null and children: a mapping or list under it).
   */
  function parseYaml(text) {
    const root = { key: null, value: null, children: [], indent: -1 };
    const stack = [root];
    const lines = String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
    lines.forEach((raw, i) => {
      if (/^\s*(#.*)?$/.test(raw) || /^(---|\.\.\.)\s*$/.test(raw)) return;
      const expanded = raw.replace(/\t/g, '  ');
      let indent = /^ */.exec(expanded)[0].length;
      let rest = expanded.slice(indent);
      let item = false;
      const dash = /^-(?:\s+|$)/.exec(rest);
      if (dash) { item = true; indent += dash[0].length; rest = rest.slice(dash[0].length); }
      if (rest.trim() === '') { if (!item) return; rest = '~'; }

      const kv = KEY.exec(rest);
      const entry = kv
        ? { key: unquote(kv[1].trim()), value: kv[2] === undefined ? null : scalar(kv[2]), children: [], indent, line: i + 1 }
        : { key: null, value: scalar(rest), children: [], indent, line: i + 1 };

      while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
      stack[stack.length - 1].children.push(entry);
      if (kv && entry.value === null) stack.push(entry);   // its children follow, indented
    });
    return root;
  }

  // ------------------------------------------------------------------ the site

  const isExternal = (path) => /^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('//');

  // "guitar/ChordsIndex.md" -> "Chords Index"
  function titleFromPath(path) {
    const name = decodeURIComponent(path.split(/[?#]/)[0].split('/').filter(Boolean).pop() || path)
      .replace(/\.(md|markdown)$/i, '');
    return name.replace(/[-_]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^\w/, (c) => c.toUpperCase());
  }

  // keys of the index that describe the site itself, not its pages
  const SITE_KEYS = ['site_name', 'name', 'title', 'description', 'nav', 'pages'];
  const DEFAULTS_KEYS = ['defaults', 'front_matter', 'frontmatter'];

  function parse(text, indexUrl) {
    const tree = parseYaml(text);
    const base = new URL('.', indexUrl).href;
    const meta = Object.create(null);
    const defaults = Object.create(null);   // front matter for every page
    let navEntries = null;
    for (const e of tree.children) {
      if (e.key == null) continue;
      const key = e.key.toLowerCase();
      if (key === 'nav' || key === 'pages') navEntries = e.children;
      else if (DEFAULTS_KEYS.includes(key)) {
        for (const d of e.children) if (d.key != null && d.value != null) defaults[d.key.toLowerCase()] = d.value;
      } else if (e.value != null) {
        meta[key] = e.value;
        if (!SITE_KEYS.includes(key)) defaults[key] = e.value;
      }
    }
    if (!navEntries) throw new Error('the index has no "nav:" list of pages');

    const pages = [];
    const warn = (e, why) => console.warn(`[mdview] site index, line ${e.line}: ${why}`);
    const toItems = (entries) => {
      const items = [];
      for (const e of entries) {
        if (e.value != null) {
          const url = new URL(e.value, base).href;
          const page = { title: e.key || titleFromPath(e.value), path: e.value, url, external: isExternal(e.value) && !url.startsWith(base) };
          if (!page.external) pages.push(page);
          items.push(page);
        } else if (e.children.length) {
          if (e.key == null) { items.push(...toItems(e.children)); continue; }   // "- " holding a mapping
          const section = { title: e.key, items: toItems(e.children) };
          const only = section.items.length === 1 && section.items[0];
          if (only && only.url && only.title.toLowerCase() === section.title.toLowerCase()) items.push(only);
          else if (section.items.length) items.push(section);
        } else {
          warn(e, `"${e.key}" has no page and nothing under it`);
        }
      }
      return items;
    };
    const nav = toItems(navEntries);
    if (!pages.length) throw new Error('the index lists no pages');
    return {
      name: meta.site_name || meta.name || meta.title || null,
      description: meta.description || null,
      pages, nav, meta, defaults, base, indexUrl: new URL(indexUrl).href,
    };
  }

  // ------------------------------------------------------------------ the index as a page

  /**
   * The index as a Markdown page, the site's home: its name, its description, then every
   * page as a link, each top-level section under a heading of its own (so the headings
   * column lists the sections). Links are relative to the index file.
   */
  function toMarkdown(site) {
    const esc = (s) => String(s).replace(/([\\`*_[\]<>#|~])/g, '\\$1');
    const dest = (p) => p.replace(/ /g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29');
    const link = (page) => `[${esc(page.title)}](${dest(page.path)})`;
    const list = (items, indent) => items.flatMap((item) => (item.items
      ? [`${indent}- **${esc(item.title)}**`, ...list(item.items, `${indent}  `)]
      : [`${indent}- ${link(item)}`]));

    const out = [`# ${esc(site.name || 'Contents')}`, ''];
    if (site.description) out.push(esc(site.description), '');
    let loose = [];   // top-level pages between sections, listed together
    const flush = () => { if (loose.length) out.push(...list(loose, ''), ''); loose = []; };
    for (const item of site.nav) {
      if (!item.items) { loose.push(item); continue; }
      flush();
      out.push(`## ${esc(item.title)}`, '', ...list(item.items, ''), '');
    }
    flush();
    return out.join('\n');
  }

  // ------------------------------------------------------------------ the page tree

  function renderNav(container, site, href) {
    const doc = container.ownerDocument;
    const build = (items, depth) => {
      const ul = doc.createElement('ul');
      ul.className = 'nav-list';
      for (const item of items) {
        const li = doc.createElement('li');
        if (item.items) {
          li.className = 'nav-item nav-section-item';
          const details = doc.createElement('details');
          details.className = 'nav-section';
          details.dataset.depth = String(depth);
          const summary = doc.createElement('summary');
          summary.className = 'nav-section-title';
          summary.textContent = item.title;
          details.append(summary, build(item.items, depth + 1));
          li.append(details);
        } else {
          li.className = 'nav-item';
          const a = doc.createElement('a');
          a.className = 'nav-link';
          a.textContent = item.title;
          if (item.external) {
            a.href = item.url;
            a.classList.add('nav-external');
            a.rel = 'noopener';
          } else {
            a.href = href(item);
            a.dataset.page = item.url.split('#')[0];
          }
          li.append(a);
        }
        ul.append(li);
      }
      return ul;
    };
    container.replaceChildren(build(site.nav, 0));
  }

  // the nearest ancestor that scrolls (the panel, or the drawer on small screens)
  function scroller(el) {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) return p;
      if (p === p.ownerDocument.body) break;
    }
    return null;
  }

  function setActive(container, url) {
    const target = url ? url.split('#')[0] : null;
    let active = null;
    for (const a of container.querySelectorAll('.nav-link[data-page]')) {
      const on = !active && a.dataset.page === target;
      a.classList.toggle('active', on);
      if (on) { a.setAttribute('aria-current', 'page'); active = a; } else a.removeAttribute('aria-current');
    }
    if (!active) return null;
    for (let d = active.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    // into view within the panel only (never scroll the page itself)
    const box = scroller(active);
    if (box) {
      const a = active.getBoundingClientRect(), b = box.getBoundingClientRect();
      if (a.top < b.top + 8 || a.bottom > b.bottom - 8) box.scrollTop += a.top - b.top - b.height / 3;
    }
    return active;
  }

  const api = { parse, parseYaml, renderNav, setActive, titleFromPath, toMarkdown };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (global.MDView) global.MDView.site = api;
})(typeof window !== 'undefined' ? window : globalThis);
