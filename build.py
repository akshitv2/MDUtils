#!/usr/bin/env python3
"""
build.py: packs the Markdown viewer into one minified file, dist/index.html.

Everything the viewer needs (its scripts, the themes, the custom tags and their styles)
goes inside that one page, minified. Copy it next to your Markdown files and open it,
or serve the folder; nothing else is needed. Only Python 3.8+ is required, no packages.

    python build.py                         the viewer; opens the website index.yaml next
                                            to it (README.md when there is no index.yaml)
    python build.py --site docs/index.yaml  ... opens the website described by docs/index.yaml
    python build.py --file notes.md         ... opens notes.md (no website)
    python build.py --embed docs --site docs/index.yaml
                                            ... with docs/ inside the page too: one file
                                            holds the viewer and the whole website, and
                                            works even opened straight from disk
    python build.py --demo                  the viewer with its sample website inside

Options
    --out DIR        where to write (default: dist)
    --name FILE      the page's file name (default: index.html)
    --site PATH      the website index the page opens by default (data-site; default
                     index.yaml)
    --file PATH      the document it opens when there is no website (data-file; default
                     README.md). Given without --site, the page opens this document only.
    --theme NAME     the default theme (data-theme); --accent NAME, the default accent
    --embed PATH     a file or folder to carry inside the page (repeat for more). Paths
                     inside the project keep their place (samples/x.md stays samples/x.md);
                     a folder outside it is carried under its own name.
    --icons-url URL  a folder of Lucide icons (<name>.svg) instead of the CDN (data-icons-url)
    --mermaid-url URL  Mermaid's mermaid.esm.min.mjs instead of the CDN (data-mermaid-url)
    --demo           --embed samples, opening the sample website (as index.html does)
    --gzip           also write index.html.gz, for servers that send precompressed files
    --no-minify      keep the code readable (for debugging the build)
    --no-check       skip the checks of the minified code (see below)

How it works
    The <script src> tags of index.html are replaced by the scripts' code, in the same
    order (deferred ones at the end of <body>, where deferring would have run them).
    Stylesheets and embedded files go into a table inside the page; a small loader
    (RUNTIME below) gives the stylesheets' text to js/theme.js, which puts it in <style>
    elements, hands out data: URLs for pictures, and answers fetch() for the files, so
    the viewer's code loads "files" as before. No blob: URLs are used, since a
    Content-Security-Policy often forbids them.
    Lucide icons and Mermaid still come from the jsDelivr CDN, so they need a connection,
    unless --icons-url / --mermaid-url point at copies (see AI-GUIDE.md, "Offline").

    Minifying removes comments and the whitespace that is not needed; line breaks that
    could matter to JavaScript are kept, and strings, template literals and regular
    expressions are left exactly as written. Each minified script is checked: its tokens
    must match the original's, and `node --check` must accept it when Node is installed.
    The build stops, writing nothing, if a check fails.
"""

import argparse
import base64
import gzip
import json
import mimetypes
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.abspath(__file__))

# files carried by --embed, by extension; anything else is skipped
TEXT_TYPES = {
    '.md': 'text/markdown', '.markdown': 'text/markdown', '.mdown': 'text/markdown',
    '.txt': 'text/plain', '.yaml': 'text/yaml', '.yml': 'text/yaml', '.json': 'application/json',
    '.csv': 'text/csv', '.svg': 'image/svg+xml', '.css': 'text/css', '.html': 'text/html',
}
BINARY_TYPES = {
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
    '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.pdf': 'application/pdf',
    '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf',
}


# ====================================================================== JavaScript

WS = ' \t\n\r\x0b\x0c\u00a0\ufeff\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u202f\u205f\u3000\u2028\u2029'
NL = '\n\r\u2028\u2029'
# words after which a "/" starts a regular expression, not a division
REGEX_AFTER_WORDS = {'return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw',
                     'case', 'do', 'else', 'yield', 'await'}
OPERATORS = sorted([
    '>>>=', '...', '===', '!==', '**=', '<<=', '>>=', '>>>', '&&=', '||=', '??=', '=>', '==', '!=',
    '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=',
    '**', '<<', '>>',
], key=len, reverse=True)
NUMBER = re.compile(r'0[xXoObB][0-9a-fA-F_]+n?|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?n?')
# after these a line break can go: the statement cannot end there
JOIN_AFTER = set(OPERATORS + list('{([,;:?=+-*/%&|^!~<>.')) - {'++', '--'}
# before these a line break can go: no statement starts with them
JOIN_BEFORE = {')', ']', '}', ',', ';', ':', '?', '.', '?.'}


class JSError(Exception):
    pass


def is_word_char(c):
    return c.isalnum() or c in '_$\\' or ord(c) > 127


class JSLexer:
    """Splits JavaScript into tokens: (kind, text), kind one of ws (' ' or '\\n'),
    comment, str, template, regex, num, word, punct. Strings, templates and regular
    expressions are single tokens, kept exactly as written."""

    def __init__(self, src):
        self.s = src

    def tokens(self):
        toks, _ = self._lex(0, nested=False)
        return toks

    def _lex(self, i, nested):
        s, n = self.s, len(self.s)
        toks = []
        last = None          # the last token that is not whitespace or a comment
        depth = 0            # braces, inside a template's ${...}
        while i < n:
            c = s[i]
            if c in WS:
                j = i
                while j < n and s[j] in WS:
                    j += 1
                toks.append(('ws', '\n' if any(ch in NL for ch in s[i:j]) else ' '))
                i = j
                continue
            if s.startswith('//', i):
                j = i
                while j < n and s[j] not in NL:
                    j += 1
                toks.append(('comment', s[i:j]))
                i = j
                continue
            if s.startswith('/*', i):
                j = s.find('*/', i + 2)
                if j < 0:
                    raise JSError('unclosed /* comment')
                text = s[i:j + 2]
                toks.append(('ws', '\n' if any(ch in NL for ch in text) else ' '))
                i = j + 2
                continue
            if c in '"\'':
                j = self._string(i)
                tok = ('str', s[i:j])
            elif c == '`':
                j = self._template(i)
                tok = ('template', s[i:j])
            elif c == '/' and self._regex_allowed(last):
                j = self._regex(i)
                tok = ('regex', s[i:j])
            elif c.isdigit() or (c == '.' and i + 1 < n and s[i + 1].isdigit()):
                m = NUMBER.match(s, i)
                j = m.end()
                tok = ('num', s[i:j])
            elif is_word_char(c) or (c == '#' and i + 1 < n and is_word_char(s[i + 1])):
                j = i + 1
                while j < n and is_word_char(s[j]):
                    if s[j] == '\\':
                        j += 1
                    j += 1
                tok = ('word', s[i:j])
            else:
                op = next((o for o in OPERATORS if s.startswith(o, i)), c)
                j = i + len(op)
                tok = ('punct', op)
                if nested:
                    if op == '{':
                        depth += 1
                    elif op == '}':
                        if depth == 0:
                            return toks, i + 1      # the end of a template's ${...}
                        depth -= 1
            toks.append(tok)
            last = tok
            i = j
        if nested:
            raise JSError('unclosed ${ in a template literal')
        return toks, i

    @staticmethod
    def _regex_allowed(last):
        if last is None:
            return True
        kind, text = last
        if kind == 'punct':
            return text not in (')', ']')
        if kind == 'word':
            return text in REGEX_AFTER_WORDS
        return False

    def _string(self, i):
        s, q = self.s, self.s[i]
        j = i + 1
        while j < len(s):
            if s[j] == '\\':
                j += 2
                continue
            if s[j] == q:
                return j + 1
            if s[j] in '\n\r':
                break
            j += 1
        raise JSError(f'unclosed string at {self._where(i)}')

    def _template(self, i):
        s = self.s
        j = i + 1
        while j < len(s):
            if s[j] == '\\':
                j += 2
                continue
            if s[j] == '`':
                return j + 1
            if s.startswith('${', j):
                _, j = self._lex(j + 2, nested=True)
                continue
            j += 1
        raise JSError(f'unclosed template literal at {self._where(i)}')

    def _regex(self, i):
        s = self.s
        j = i + 1
        in_class = False
        while j < len(s):
            c = s[j]
            if c == '\\':
                j += 2
                continue
            if c in NL:
                break
            if in_class:
                if c == ']':
                    in_class = False
            elif c == '[':
                in_class = True
            elif c == '/':
                j += 1
                while j < len(s) and is_word_char(s[j]):
                    j += 1
                return j
            j += 1
        raise JSError(f'unclosed regular expression at {self._where(i)}')

    def _where(self, i):
        line = self.s.count('\n', 0, i) + 1
        return f'line {line}'


def needs_space(a, b):
    """Whether tokens a and b, once side by side, would run together."""
    x, y = a[1][-1], b[1][0]
    if is_word_char(x) and is_word_char(y):
        return True
    if x in '+-' and y == x:                 # a + +b, a - -b
        return True
    if x == '/' and y in '/*':               # a / /re/
        return True
    if a[0] == 'num' and y == '.':           # 1 .toString()
        return True
    if (x == '<' and y == '!') or (x == '-' and y == '>'):   # <!--, -->
        return True
    return False


def minify_js(src):
    toks = JSLexer(src).tokens()
    out = []
    prev = None
    gap = None                               # None, ' ' or '\n': whitespace before the next token
    for kind, text in toks:
        if kind == 'comment':
            continue
        if kind == 'ws':
            gap = '\n' if '\n' in (text, gap) else ' '
            continue
        tok = (kind, text)
        if prev is not None and gap:
            joinable = (prev[0] == 'punct' and prev[1] in JOIN_AFTER) or (kind == 'punct' and text in JOIN_BEFORE)
            if gap == '\n' and not joinable:
                out.append('\n')
            elif needs_space(prev, tok):
                out.append(' ')
        out.append(text)
        prev, gap = tok, None
    return ''.join(out)


def significant(src):
    return [t for t in JSLexer(src).tokens() if t[0] not in ('ws', 'comment')]


def safe_inline_js(code):
    # inside <script>, "</script" would end it and "<!--" can change how it is read;
    # \x3C is "<" in strings, templates and regular expressions alike
    code = re.sub(r'</(script)', r'\\x3C/\1', code, flags=re.I)
    return code.replace('<!--', '\\x3C!--')


# ====================================================================== CSS

def minify_css(src):
    out = []
    i, n = 0, len(src)
    code = []

    def flush():
        text = ''.join(code)
        text = re.sub(r'\s+', ' ', text)
        text = re.sub(r'\s*([{};,])\s*', r'\1', text)
        text = re.sub(r':\s+', ':', text)
        text = re.sub(r'\s+!important', '!important', text)
        out.append(text)
        code.clear()

    while i < n:
        c = src[i]
        if src.startswith('/*', i):
            j = src.find('*/', i + 2)
            if j < 0:
                raise ValueError('unclosed /* comment in CSS')
            before = src[i - 1] if i else ' '
            after = src[j + 2] if j + 2 < n else ' '
            code.append(' ' if before.isalnum() and after.isalnum() else '')
            i = j + 2
            continue
        if c in '"\'':
            j = i + 1
            while j < n and src[j] != c:
                j += 2 if src[j] == '\\' else 1
            flush()
            out.append(src[i:j + 1])
            i = j + 1
            continue
        code.append(c)
        i += 1
    flush()
    css = ''.join(out).strip()
    return css.replace(';}', '}')


# ====================================================================== HTML

def minify_html(html):
    html = re.sub(r'<!--(?!\[).*?-->', '', html, flags=re.S)
    html = re.sub(r'\s+', ' ', html)
    html = re.sub(r'>\s+<', '> <', html)
    return html.strip()


# ====================================================================== the loader

# The first script of the built page: the table of files, their text for <style>
# elements, data: URLs for pictures, and fetch() answered from it. Paths are relative to
# the page. No blob: URLs: a Content-Security-Policy often forbids them (blocked:csp).
RUNTIME = r"""
(function () {
  'use strict';
  var files = __FILES__;        // path: [type, content, base64?]
  var urls = Object.create(null);
  var has = function (k) { return Object.prototype.hasOwnProperty.call(files, k); };
  var dir = function () { return new URL('.', location.href); };

  // the file a URL points at, as a path relative to the page, if the page has it
  function key(url) {
    var abs;
    try { abs = new URL(url, location.href); } catch (e) { return null; }
    var dir = new URL('.', location.href).href;
    var href = abs.href.replace(/[?#].*$/, '');
    if (href.indexOf(dir) !== 0) return null;
    var k;
    try { k = decodeURIComponent(href.slice(dir.length)); } catch (e) { return null; }
    return has(k) ? k : null;
  }

  function content(k) {
    var f = files[k];
    if (f[2]) {
      var bin = atob(f[1]), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes;
    }
    return f[1];
  }

  // A stylesheet's text, with @import of the page's other stylesheets written in place
  // (each once), so it needs no URL at all.
  function css(k, seen) {
    seen[k] = true;
    var here = new URL(k, dir()).href;
    return files[k][1].replace(/@import\s+url\(\s*["']?([^"')]+)["']?\s*\)\s*;?/g, function (m, p) {
      var j = key(new URL(p, here).href);
      if (j === null || files[j][0] !== 'text/css') return m;
      return seen[j] ? '' : css(j, seen);
    });
  }

  window.MDViewBundle = {
    files: Object.keys(files),
    has: function (url) { return key(url) !== null; },
    // a stylesheet's text, for a <style> element (null if the page has no such stylesheet)
    css: function (url) {
      var k = key(url);
      return k !== null && files[k][0] === 'text/css' ? css(k, Object.create(null)) : null;
    },
    // a data: URL for a file (pictures; stylesheets where inline styles are not allowed)
    url: function (url) {
      var k = key(url);
      if (k === null) return null;
      if (!urls[k]) {
        var f = files[k];
        urls[k] = f[2] ? 'data:' + f[0] + ';base64,' + f[1]
          : 'data:' + f[0] + ';charset=utf-8,' + encodeURIComponent(f[0] === 'text/css' ? css(k, Object.create(null)) : f[1]);
      }
      return urls[k];
    },
  };

  var realFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof Request !== 'undefined' && input instanceof Request ? input.url : String(input);   // a string or a URL
    var k = key(url);
    if (k === null) return realFetch.apply(this, arguments);
    return Promise.resolve(new Response(content(k), {
      status: 200, statusText: 'OK', headers: { 'Content-Type': files[k][0] },
    }));
  };
})();
"""


# ====================================================================== the build

def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read().replace('\r\n', '\n')


def rel(path):
    return os.path.relpath(path, ROOT).replace(os.sep, '/')


def js_literal(obj):
    """obj as JavaScript, safe inside <script>."""
    return safe_inline_js(json.dumps(obj, ensure_ascii=False, separators=(',', ':')))


def embed_files(paths, out_dir):
    """{path: [type, content, base64?]} for --embed, keyed by where the page finds them."""
    found = {}
    skipped = 0
    out_dir = os.path.abspath(out_dir)
    for given in paths:
        full = os.path.abspath(os.path.join(ROOT, given) if not os.path.isabs(given) else given)
        if not os.path.exists(full):
            sys.exit(f'build.py: --embed {given}: no such file or folder')
        inside = os.path.commonpath([full, ROOT]) == ROOT
        base = ROOT if inside else os.path.dirname(full)
        walk = [(os.path.dirname(full), [], [os.path.basename(full)])] if os.path.isfile(full) else os.walk(full)
        for folder, dirs, names in walk:
            dirs[:] = [d for d in dirs if not d.startswith('.') and os.path.abspath(os.path.join(folder, d)) != out_dir]
            for name in sorted(names):
                if name.startswith('.'):
                    continue
                path = os.path.join(folder, name)
                ext = os.path.splitext(name)[1].lower()
                key = os.path.relpath(path, base).replace(os.sep, '/')
                if ext in TEXT_TYPES:
                    found[key] = [TEXT_TYPES[ext], read(path), 0]
                elif ext in BINARY_TYPES:
                    with open(path, 'rb') as f:
                        found[key] = [BINARY_TYPES[ext], base64.b64encode(f.read()).decode('ascii'), 1]
                else:
                    skipped += 1
    return found, skipped


def node_check(chunks):
    """Runs `node --check` on each (name, code); returns the failures."""
    node = shutil.which('node')
    if not node:
        return None
    failures = []
    with tempfile.TemporaryDirectory() as tmp:
        for name, code in chunks:
            path = os.path.join(tmp, re.sub(r'[^\w.-]', '_', name) + '.js')
            with open(path, 'w', encoding='utf-8') as f:
                f.write(code)
            run = subprocess.run([node, '--check', path], capture_output=True, text=True)
            if run.returncode != 0:
                failures.append(f'{name}:\n{run.stderr.strip()}')
    return failures


def set_attr(tag, name, value):
    """The <html ...> start tag with one attribute set (or removed, when value is None)."""
    tag = re.sub(r'\s' + re.escape(name) + r'="[^"]*"', '', tag)
    if value is None:
        return tag
    return tag[:-1] + f' {name}="{value}">'


def size(n):
    return f'{n / 1024:,.1f} KB' if n >= 1024 else f'{n} B'


def main():
    ap = argparse.ArgumentParser(description='Pack the Markdown viewer into one minified file.')
    ap.add_argument('--out', default='dist')
    ap.add_argument('--name', default='index.html')
    ap.add_argument('--site')
    ap.add_argument('--file')
    ap.add_argument('--theme')
    ap.add_argument('--accent')
    ap.add_argument('--icons-url')
    ap.add_argument('--mermaid-url')
    ap.add_argument('--embed', action='append', default=[])
    ap.add_argument('--demo', action='store_true')
    ap.add_argument('--gzip', action='store_true')
    ap.add_argument('--no-minify', action='store_true')
    ap.add_argument('--no-check', action='store_true')
    args = ap.parse_args()

    minify = not args.no_minify
    out_dir = os.path.join(ROOT, args.out) if not os.path.isabs(args.out) else args.out
    html = read(os.path.join(ROOT, 'index.html'))
    version = (re.search(r"VERSION = '([^']+)'", read(os.path.join(ROOT, 'js', 'app.js'))) or [None, '?'])[1]

    # ---- the scripts, in page order
    scripts = []           # (src, defer)
    def take(m):
        scripts.append((m.group(1), bool(m.group(2))))
        return f'\x00SCRIPT{len(scripts) - 1}\x00'
    html = re.sub(r'<script\s+src="([^"]+)"(\s+defer)?\s*>\s*</script>', take, html)

    checks = []            # (name, original, minified) for the checks
    code = {}
    for src, _ in scripts:
        text = read(os.path.join(ROOT, src))
        small = minify_js(text) if minify else text
        checks.append((src, text, small))
        code[src] = safe_inline_js(small)

    # ---- stylesheets: the themes', the tags' and the slideshow's, loaded on demand from the table
    files = {}
    css_in = css_out = 0
    for folder in ('themes', 'tags', 'js'):
        for name in sorted(os.listdir(os.path.join(ROOT, folder))):
            if name.endswith('.css'):
                text = read(os.path.join(ROOT, folder, name))
                small = minify_css(text) if minify else text
                css_in += len(text.encode())
                css_out += len(small.encode())
                files[f'{folder}/{name}'] = ['text/css', small, 0]

    # ---- the website's own files, when asked for
    embeds = list(args.embed) + (['samples'] if args.demo else [])
    embedded, skipped = embed_files(embeds, out_dir) if embeds else ({}, 0)
    clash = sorted(set(embedded) & set(files))
    if clash:
        sys.exit(f'build.py: embedded files would replace the viewer\'s own: {", ".join(clash)}')
    files.update(embedded)

    # __FILES__ is a plain name to the minifier and to node --check; the table goes in after
    runtime = minify_js(RUNTIME) if minify else RUNTIME
    checks.append(('loader', RUNTIME, runtime))

    # ---- checks: same tokens as the original, and Node accepts the code
    if minify and not args.no_check:
        for name, original, small in checks:
            if significant(original) != significant(small):
                sys.exit(f'build.py: minifying {name} changed its code; nothing was written. '
                         'Run with --no-minify, and report the file.')
        failures = node_check([(name, small) for name, _, small in checks])
        if failures:
            sys.exit('build.py: node --check rejected the minified code; nothing was written.\n' + '\n'.join(failures))
        node_note = 'node --check passed' if failures is not None else 'Node not found: node --check skipped'
    else:
        node_note = 'checks skipped'

    # ---- the page
    m = re.search(r'<html[^>]*>', html)
    tag = m.group(0)
    if args.demo:
        site, file = args.site or 'samples/index.yaml', args.file or 'samples/guide/writing-markdown.md'
    elif args.file and not args.site:
        site, file = None, args.file             # one document only
    else:
        # the website index.yaml beside the page; README.md when there is none
        site, file = args.site or 'index.yaml', args.file or 'README.md'
    tag = set_attr(tag, 'data-site', site)
    tag = set_attr(tag, 'data-file', file)
    if args.theme:
        tag = set_attr(tag, 'data-theme', args.theme)
    if args.accent:
        tag = set_attr(tag, 'data-accent', args.accent)
    if args.icons_url:
        tag = set_attr(tag, 'data-icons-url', args.icons_url)
    if args.mermaid_url:
        tag = set_attr(tag, 'data-mermaid-url', args.mermaid_url)
    html = html[:m.start()] + tag + html[m.end():]
    if minify:
        html = minify_html(html)

    if runtime.count('__FILES__') != 1:
        sys.exit('build.py: the loader lost its __FILES__ placeholder')
    loader = '<script>' + runtime.replace('__FILES__', js_literal(files)) + '</script>'
    # Every change to the page's structure happens on placeholders first, and the code and
    # the files (which may hold any text, "</body>" included) go in last, in one pass.
    banner = f'<!-- Markdown Viewer {version}, one-file build (build.py). Source: index.html, js/, themes/, tags/ -->'
    html = html.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n' + banner + '\n', 1)
    sync = [i for i, (_, defer) in enumerate(scripts) if not defer]
    if sync:
        html = html.replace(f'\x00SCRIPT{sync[0]}\x00', f'\x00LOADER\x00\x00SCRIPT{sync[0]}\x00', 1)
    else:                                       # no script in <head>: the loader goes first anyway
        html = html.replace('<head>', '<head>\x00LOADER\x00', 1)
    for i, (_, defer) in enumerate(scripts):
        if defer:                               # deferred: at the end of <body>, in order
            html = html.replace(f'\x00SCRIPT{i}\x00', '', 1)
    end = html.rfind('</body>')
    html = html[:end] + ''.join(f'\x00SCRIPT{i}\x00' for i, (_, d) in enumerate(scripts) if d) + html[end:]
    if minify:
        html = re.sub(r'\s+(?=\x00)', '', html)

    def put(m):
        if m.group(1) == 'LOADER':
            return loader
        src = scripts[int(m.group(2))][0]
        return f'<script data-src="{src}">{code[src]}</script>'
    html = re.sub(r'\x00(?:(LOADER)|SCRIPT(\d+))\x00', put, html)

    # ---- write
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, args.name)
    data = html.encode('utf-8')
    with open(out_path, 'wb') as f:
        f.write(data)
    packed = gzip.compress(data, compresslevel=9, mtime=0)
    if args.gzip:
        with open(out_path + '.gz', 'wb') as f:
            f.write(packed)
    # the guide for AI agents (and people) travels with the page
    guide = os.path.join(ROOT, 'AI-GUIDE.md')
    if os.path.isfile(guide):
        shutil.copyfile(guide, os.path.join(out_dir, 'AI-GUIDE.md'))

    js_in = sum(len(o.encode()) for n, o, _ in checks if n != 'loader')
    js_out = sum(len(s.encode()) for n, _, s in checks if n != 'loader')
    shown = os.path.relpath(out_path)
    print(f'Markdown Viewer {version}: {out_path if shown.startswith("..") else shown}')
    print(f'  scripts      {len(scripts):3} files  {size(js_in):>10} -> {size(js_out)}')
    print(f'  stylesheets  {sum(1 for k in files if k not in embedded):3} files  {size(css_in):>10} -> {size(css_out)}')
    if embedded:
        print(f'  embedded     {len(embedded):3} files  {size(sum(len(v[1].encode()) for v in embedded.values())):>10}'
              + (f'  ({skipped} other files skipped)' if skipped else ''))
    print(f'  page         {size(len(data)):>21}   gzip: {size(len(packed))}' + ('  (written)' if args.gzip else ''))
    print(f'  {node_note}')
    opens = f'the website {site} ({file} when it is missing)' if site else f'{file}'
    print(f'Opens {opens} by default; ?site=, ?file=, ?page=, ?theme= and ?accent= work as before.')
    if not embedded:
        print('Put it next to your Markdown files and serve the folder (python -m http.server), or open it with ?site=https://...')


if __name__ == '__main__':
    main()
