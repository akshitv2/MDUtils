/*
 * highlight.js: a small syntax highlighter for code blocks, with no dependencies.
 *
 * It turns code into HTML where each token is a <span class="tok-TYPE">; the theme picks
 * the colors. Token types: comment, string, number, literal, keyword, type, builtin,
 * function, property, variable, attr, tag, meta, regex, operator, punctuation,
 * heading, inserted, deleted.
 *
 * Built-in languages (aliases in brackets):
 *   javascript [js mjs cjs jsx], typescript [ts tsx], json [jsonc json5], html [htm xhtml
 *   vue svelte], xml [svg xsl plist], css [scss less], python [py], bash [sh shell zsh
 *   console], powershell [ps1 pwsh ps], sql, yaml [yml], markdown [md], diff [patch],
 *   c [h], cpp [c++ cc hpp], csharp [cs c#], java, go [golang], rust [rs]
 *
 * Usage
 *   MDView.highlight.highlight(code, 'js')   // HTML string, or null for unknown languages
 *   MDView.highlight.label('js')             // "JavaScript"
 *
 * Adding a language
 *   MDView.highlight.register('lua', {
 *     label: 'Lua',
 *     aliases: ['luau'],
 *     rules: [                                   // tried in order at each position
 *       { type: 'comment', re: /--.*$/m },
 *       { type: 'string',  re: /"(?:\\.|[^"\\\n])*"?/ },
 *     ],
 *     keywords: 'and break do else end for function if local nil not or return then while',
 *     literals: 'true false nil',
 *   });
 *   A rule can also have when(code, pos) to limit where it applies, and
 *   render(match, helpers) to produce its own HTML. Words that no rule takes are looked
 *   up in keywords / literals / types / builtins; a word followed by "(" is a function.
 */
(function (global) {
  'use strict';

  const api = global.MDView || (global.MDView = {});

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const span = (type, text) => (type ? `<span class="tok-${type}">${escapeHtml(text)}</span>` : escapeHtml(text));
  const sticky = (re) => new RegExp(re.source, re.flags.replace(/[gy]/g, '') + 'y');
  const wordSet = (words, ci) =>
    new Set((Array.isArray(words) ? words : String(words || '').split(/\s+/)).filter(Boolean).map((w) => (ci ? w.toLowerCase() : w)));

  const languages = new Map(); // name -> compiled definition
  const aliases = new Map();   // alias (lower case) -> name
  const PLAIN = new Set(['', 'text', 'txt', 'plain', 'plaintext']);

  // ------------------------------------------------------------------ core

  function register(name, def) {
    const ci = !!def.caseInsensitive;
    const lang = {
      name,
      label: def.label || name,
      rules: (def.rules || []).map((r) => ({ ...r, re: sticky(r.re) })),
      keywords: wordSet(def.keywords, ci),
      literals: wordSet(def.literals, ci),
      types: wordSet(def.types, ci),
      builtins: wordSet(def.builtins, ci),
      word: sticky(def.word || /[A-Za-z_$][\w$]*/),
      caseInsensitive: ci,
      capitalTypes: !!def.capitalTypes, // Capitalized words are types (class names)
      functions: def.functions !== false,
      classify: def.classify || null,   // (word, code, start, end) => type | null | undefined
    };
    languages.set(name, lang);
    for (const a of [name, ...(def.aliases || [])]) aliases.set(a.toLowerCase(), name);
    return api.highlight;
  }

  const find = (name) => {
    const key = aliases.get(String(name || '').trim().toLowerCase());
    return key ? languages.get(key) : null;
  };

  const callParen = /[ \t]*\(/y;

  function classifyWord(lang, word, code, start, end) {
    if (lang.classify) {
      const t = lang.classify(word, code, start, end);
      if (t !== undefined) return t;
    }
    const key = lang.caseInsensitive ? word.toLowerCase() : word;
    if (lang.keywords.has(key)) return 'keyword';
    if (lang.literals.has(key)) return 'literal';
    if (lang.types.has(key)) return 'type';
    if (lang.builtins.has(key)) return 'builtin';
    if (lang.functions) {
      callParen.lastIndex = end;
      if (callParen.test(code)) return 'function';
    }
    // Capitalized words are class / type names; ALL_CAPS words are constants, not types.
    if (lang.capitalTypes && /^[A-Z]/.test(word) && (word.length === 1 || /[a-z]/.test(word))) return 'type';
    return null;
  }

  function run(code, lang) {
    const n = code.length;
    let out = '';
    let plain = '';
    let pos = 0;
    const flush = () => { if (plain) { out += escapeHtml(plain); plain = ''; } };

    outer: while (pos < n) {
      for (const rule of lang.rules) {
        if (rule.when && !rule.when(code, pos)) continue;
        rule.re.lastIndex = pos;
        const m = rule.re.exec(code);
        if (!m || !m[0]) continue;
        flush();
        out += rule.render ? rule.render(m, helpers) : span(rule.type, m[0]);
        pos += m[0].length;
        continue outer;
      }
      lang.word.lastIndex = pos;
      const w = lang.word.exec(code);
      if (w && w[0]) {
        const type = classifyWord(lang, w[0], code, pos, pos + w[0].length);
        if (type) { flush(); out += span(type, w[0]); } else plain += w[0];
        pos += w[0].length;
        continue;
      }
      plain += code[pos++];
    }
    flush();
    return out;
  }

  const helpers = {
    span,
    escapeHtml,
    /** Highlight a piece of code in another language (for embedded code). */
    highlight: (code, name) => {
      const lang = find(name);
      return lang ? run(code, lang) : escapeHtml(code);
    },
  };

  // ------------------------------------------------------------------ shared pieces

  const prevNonSpace = (code, pos) => {
    let k = pos - 1;
    while (k >= 0 && (code[k] === ' ' || code[k] === '\t')) k--;
    return k;
  };
  const afterSpace = (code, pos) => pos === 0 || /\s/.test(code[pos - 1]);

  const C = {
    blockComment: { type: 'comment', re: /\/\*[\s\S]*?(?:\*\/|$)/ },
    lineComment: { type: 'comment', re: /\/\/.*/ },
    hashComment: { type: 'comment', re: /#.*/ },
    dqString: { type: 'string', re: /"(?:\\[\s\S]|[^"\\\n])*"?/ },
    sqString: { type: 'string', re: /'(?:\\[\s\S]|[^'\\\n])*'?/ },
    number: { type: 'number', re: /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.\d[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d+)?)[a-zA-Z]*/ },
    operator: { type: 'operator', re: /[+\-*/%=&|^~!<>?:]+/ },
    punctuation: { type: 'punctuation', re: /[{}[\]();,.]/ },
  };

  // ------------------------------------------------------------------ JavaScript / TypeScript

  // A "/" starts a regex literal only where a value is expected.
  const regexAllowed = (code, pos) => {
    const k = prevNonSpace(code, pos);
    if (k < 0 || code[k] === '\n') return true;
    const c = code[k];
    if (/[(,=:[!&|?{};~+\-*%<>^]/.test(c)) return true;
    if (/[\w$]/.test(c)) {
      let s = k;
      while (s > 0 && /[\w$]/.test(code[s - 1])) s--;
      return /^(?:return|typeof|case|do|else|in|of|new|delete|void|throw|yield|await)$/.test(code.slice(s, k + 1));
    }
    return false;
  };

  const jsRules = [
    C.blockComment,
    C.lineComment,
    { type: 'string', re: /`(?:\\[\s\S]|[^`\\])*`?/ },
    C.dqString,
    C.sqString,
    { type: 'regex', re: /\/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\/[dgimsuvy]*/, when: regexAllowed },
    { type: 'meta', re: /@[A-Za-z_$][\w$.]*/ },
    C.number,
    { type: 'operator', re: /=>|[+\-*/%=&|^~!<>?:]+/ },
    C.punctuation,
  ];
  const jsKeywords =
    'async await break case catch class const continue debugger default delete do else export extends ' +
    'finally for from function get if import in instanceof let new of return set static super switch ' +
    'this throw try typeof var void while with yield as';
  const jsBuiltins =
    'console window document globalThis Math JSON Object Array String Number Boolean Promise Symbol ' +
    'Map Set WeakMap WeakSet Date RegExp Error require module exports process';

  register('javascript', {
    label: 'JavaScript',
    aliases: ['js', 'mjs', 'cjs', 'jsx', 'node'],
    rules: jsRules,
    keywords: jsKeywords,
    literals: 'true false null undefined NaN Infinity',
    builtins: jsBuiltins,
    capitalTypes: true,
  });

  register('typescript', {
    label: 'TypeScript',
    aliases: ['ts', 'tsx', 'mts', 'cts'],
    rules: jsRules,
    keywords: jsKeywords + ' interface type enum implements private public protected readonly abstract ' +
      'declare namespace module keyof infer is asserts satisfies override unique',
    types: 'string number boolean any unknown never object bigint symbol',
    literals: 'true false null undefined NaN Infinity',
    builtins: jsBuiltins,
    capitalTypes: true,
  });

  // ------------------------------------------------------------------ JSON

  register('json', {
    label: 'JSON',
    aliases: ['jsonc', 'json5', 'geojson', 'webmanifest'],
    rules: [
      C.blockComment,
      C.lineComment,
      { type: 'property', re: /"(?:\\.|[^"\\\n])*"(?=\s*:)/ },
      C.dqString,
      { type: 'number', re: /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/ },
      { type: 'punctuation', re: /[{}[\],:]/ },
    ],
    literals: 'true false null',
    functions: false,
  });

  // ------------------------------------------------------------------ HTML / XML

  function renderTag(src) {
    const open = /^<\/?/.exec(src)[0];
    const name = /^[^\s>/]+/.exec(src.slice(open.length));
    if (!name) return escapeHtml(src);
    let out = span('punctuation', open) + span('tag', name[0]);
    const rest = src.slice(open.length + name[0].length);
    const part = /(\s+)|(=)|("[^"]*"|'[^']*')|(\/?>)|([^\s"'>/=]+)|([\s\S])/y;
    let afterEq = false;
    let m;
    while ((m = part.exec(rest))) {
      if (m[1]) { out += m[1]; continue; }
      if (m[2]) { out += span('punctuation', '='); afterEq = true; continue; }
      if (m[3]) out += span('string', m[3]);
      else if (m[4]) out += span('punctuation', m[4]);
      else if (m[5]) out += span(afterEq ? 'string' : 'attr', m[5]);
      else out += escapeHtml(m[6]);
      afterEq = false;
    }
    return out;
  }

  // <script> content is JavaScript unless its type says otherwise.
  const scriptLanguage = (openTag) => {
    const t = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(openTag);
    if (!t || /javascript|ecmascript|module|babel|jsx/i.test(t[1])) return 'javascript';
    return /json/i.test(t[1]) ? 'json' : 'text';
  };

  const tagPattern =/<\/?[A-Za-z][\w:.-]*(?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>/;
  const markupRules = (embedded) => [
    { type: 'comment', re: /<!--[\s\S]*?(?:-->|$)/ },
    { type: 'meta', re: /<!\[CDATA\[[\s\S]*?(?:\]\]>|$)/ },
    { type: 'meta', re: /<[!?][\s\S]*?>/ },
    ...(embedded
      ? [
          { re: /(<script\b[^>]*>)([\s\S]*?)(<\/script\s*>)/i,
            render: (m, h) => renderTag(m[1]) + h.highlight(m[2], scriptLanguage(m[1])) + renderTag(m[3]) },
          { re: /(<style\b[^>]*>)([\s\S]*?)(<\/style\s*>)/i,
            render: (m, h) => renderTag(m[1]) + h.highlight(m[2], 'css') + renderTag(m[3]) },
        ]
      : []),
    { re: tagPattern, render: (m) => renderTag(m[0]) },
    { type: 'literal', re: /&(?:#\d+|#x[\da-fA-F]+|[A-Za-z][\w]*);/ },
  ];

  register('html', {
    label: 'HTML',
    aliases: ['htm', 'xhtml', 'vue', 'svelte'],
    rules: markupRules(true),
    functions: false,
  });

  register('xml', {
    label: 'XML',
    aliases: ['svg', 'xsl', 'xslt', 'plist', 'rss', 'atom', 'xaml', 'csproj'],
    rules: markupRules(false),
    functions: false,
  });

  // ------------------------------------------------------------------ CSS

  register('css', {
    label: 'CSS',
    aliases: ['scss', 'less', 'sass', 'postcss'],
    word: /-?[A-Za-z_][\w-]*/,
    rules: [
      C.blockComment,
      { type: 'comment', re: /\/\/.*/, when: (code, pos) => pos === 0 || /\s/.test(code[pos - 1]) },
      C.dqString,
      C.sqString,
      { type: 'keyword', re: /@[\w-]+/ },
      { type: 'keyword', re: /!important\b/ },
      { type: 'variable', re: /--[\w-]+|\$[\w-]+/ },
      { type: 'property', re: /-?[A-Za-z][\w-]*(?=\s*:[^:{};]*[;}])/ },
      { type: 'number', re: /#[\da-fA-F]{3,8}(?![\w-])/ },
      { type: 'number', re: /(?:\d+\.?\d*|\.\d+)(?:[a-zA-Z]+|%)?/ },
      { type: 'type', re: /[.#][A-Za-z_-][\w-]*/ },
      { type: 'attr', re: /::?[A-Za-z-]+/ },
      { type: 'operator', re: /[>+~*=|^$]/ },
      { type: 'punctuation', re: /[{}()[\];:,]/ },
    ],
  });

  // ------------------------------------------------------------------ Python

  register('python', {
    label: 'Python',
    aliases: ['py', 'py3', 'python3', 'gyp'],
    rules: [
      C.hashComment,
      { type: 'string', re: /[rRbBuUfF]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?)/ },
      { type: 'meta', re: /@[\w.]+/ },
      C.number,
      { type: 'operator', re: /->|[+\-*/%=&|^~!<>@:]+/ },
      C.punctuation,
    ],
    keywords: 'and as assert async await break class continue def del elif else except finally for from ' +
      'global if import in is lambda nonlocal not or pass raise return try while with yield match case',
    literals: 'True False None',
    builtins: 'print len range int str float list dict set tuple bool open type isinstance enumerate zip ' +
      'map filter sorted sum min max abs any all super object self cls',
    capitalTypes: true,
  });

  // ------------------------------------------------------------------ shell

  // A word is a command when it starts the line or follows | ; & ( or a "$ " prompt.
  const commandPosition = (code, start) => {
    const k = prevNonSpace(code, start);
    if (k < 0 || code[k] === '\n') return true;
    if (/[|;&({]/.test(code[k])) return true;
    if (code[k] === '$') { const j = prevNonSpace(code, k); return j < 0 || code[j] === '\n'; }
    let s = k;
    while (s > 0 && /[\w-]/.test(code[s - 1])) s--;
    return /^(?:then|do|else|sudo|time|exec|xargs)$/.test(code.slice(s, k + 1));
  };
  const lineStart = (code, pos) => { const k = prevNonSpace(code, pos); return k < 0 || code[k] === '\n'; };
  const shKeywords = wordSet('if then else elif fi for while until do done case esac in function select return break continue local export readonly declare unset shift');

  register('bash', {
    label: 'Shell',
    aliases: ['sh', 'shell', 'zsh', 'console', 'terminal', 'shell-session', 'ksh'],
    word: /[A-Za-z_][\w.-]*/,
    rules: [
      { type: 'meta', re: /\$(?=[ \t])/, when: lineStart },
      { type: 'comment', re: /#.*/, when: afterSpace },
      { type: 'string', re: /'[^']*'?/ },
      { type: 'string', re: /"(?:\\[\s\S]|[^"\\])*"?/ },
      { type: 'variable', re: /\$(?:\{[^}\n]*\}|\(\(?|[A-Za-z_]\w*|[0-9@#?$!*-])/ },
      { type: 'attr', re: /--?[\w-]+(?:=)?/, when: afterSpace },
      { type: 'number', re: /\d+(?:\.\d+)*(?![\w-])/ },
      { type: 'operator', re: /&&|\|\||[|&;<>]+|=/ },
      { type: 'punctuation', re: /[{}[\]()]/ },
    ],
    functions: false,
    classify: (word, code, start) => {
      if (shKeywords.has(word)) return 'keyword';
      return commandPosition(code, start) ? 'function' : null;
    },
  });

  register('powershell', {
    label: 'PowerShell',
    aliases: ['ps1', 'pwsh', 'ps', 'psm1'],
    caseInsensitive: true,
    word: /[A-Za-z_][\w-]*/,
    rules: [
      { type: 'comment', re: /<#[\s\S]*?(?:#>|$)/ },
      C.hashComment,
      { type: 'string', re: /@"[\s\S]*?(?:\n"@|$)|@'[\s\S]*?(?:\n'@|$)/ },
      { type: 'string', re: /"(?:`[\s\S]|[^"`])*"?/ },
      { type: 'string', re: /'(?:''|[^'])*'?/ },
      { type: 'variable', re: /\$(?:\{[^}]*\}|[\w:]+)/ },
      { type: 'type', re: /\[[A-Za-z][\w.]*(?:\[\])?\]/ },
      { type: 'attr', re: /-[A-Za-z]\w*/, when: afterSpace },
      C.number,
      { type: 'operator', re: /[+*/%=!<>|]+/ },
      { type: 'punctuation', re: /[{}[\]();,.]/ },
    ],
    keywords: 'begin break catch class continue data do dynamicparam else elseif end exit filter finally for ' +
      'foreach from function if in param process return switch throw trap try until using var while workflow',
    classify: (word) => (/^[a-z]+-[a-z]\w*$/i.test(word) ? 'function' : undefined),
  });

  // ------------------------------------------------------------------ SQL

  register('sql', {
    label: 'SQL',
    aliases: ['mysql', 'postgres', 'postgresql', 'pgsql', 'sqlite', 'plsql', 'tsql'],
    caseInsensitive: true,
    rules: [
      { type: 'comment', re: /--.*/ },
      C.blockComment,
      { type: 'string', re: /'(?:''|[^'])*'?/ },
      { type: 'property', re: /"(?:""|[^"])*"|`[^`]*`|\[[^\]\n]*\]/ },
      C.number,
      { type: 'variable', re: /[@:$][\w]+/ },
      { type: 'operator', re: /[+\-*/%=<>!|]+/ },
      C.punctuation,
    ],
    keywords: 'select from where and or not in is like between exists insert into values update set delete ' +
      'create table view index drop alter add column primary key foreign references constraint unique ' +
      'default join inner left right full outer cross on as group by order having limit offset union all ' +
      'distinct case when then else end asc desc with returning begin commit rollback transaction if ' +
      'replace trigger function procedure return returns declare grant revoke cascade',
    literals: 'true false null',
    types: 'int integer smallint bigint serial varchar char text date time timestamp timestamptz interval ' +
      'boolean bool decimal numeric float real double uuid json jsonb blob bytea',
    builtins: 'count sum avg min max coalesce nullif now lower upper length substring trim cast round abs concat',
  });

  // ------------------------------------------------------------------ YAML

  const yamlKeyPosition = (code, pos) => {
    let k = pos - 1;
    while (k >= 0 && (code[k] === ' ' || code[k] === '\t' || code[k] === '-')) k--;
    return k < 0 || code[k] === '\n';
  };

  register('yaml', {
    label: 'YAML',
    aliases: ['yml'],
    word: /[A-Za-z_][\w.-]*/,
    rules: [
      { type: 'comment', re: /#.*/, when: afterSpace },
      { type: 'meta', re: /^(?:---|\.\.\.)(?=\s|$)/m },
      { type: 'property', re: /[^\s#:'"\-[\]{},][^#:\n]*?(?=[ \t]*:(?:\s|$))/, when: yamlKeyPosition },
      { type: 'property', re: /"(?:\\.|[^"\\\n])*"(?=[ \t]*:(?:\s|$))|'(?:''|[^'\n])*'(?=[ \t]*:(?:\s|$))/, when: yamlKeyPosition },
      C.dqString,
      { type: 'string', re: /'(?:''|[^'\n])*'?/ },
      { type: 'meta', re: /[&*][\w-]+|!!?[\w-]+/ },
      { type: 'number', re: /[-+]?(?:\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\.inf|\.nan)(?![\w-])/ },
      { type: 'punctuation', re: /[-?:,[\]{}|>]/ },
    ],
    literals: 'true false null yes no on off True False Null TRUE FALSE NULL',
    functions: false,
  });

  // ------------------------------------------------------------------ Markdown, diff

  register('markdown', {
    label: 'Markdown',
    aliases: ['md', 'mkd', 'mdown'],
    rules: [
      { type: 'heading', re: /^#{1,6}[ \t].*$/m },
      { type: 'meta', re: /^[ \t]*(?:```|~~~).*$/m },
      { type: 'punctuation', re: /^[ \t]*(?:[-*+]|\d+[.)])(?=[ \t])|^[ \t]*>+/m },
      { type: 'string', re: /`[^`\n]+`/ },
      { type: 'keyword', re: /\*\*[^*\n]+\*\*|__[^_\n]+__/ },
      { type: 'function', re: /!?\[[^\]\n]*\]\([^)\n]*\)/ },
    ],
    functions: false,
  });

  register('diff', {
    label: 'Diff',
    aliases: ['patch'],
    rules: [
      { type: 'meta', re: /^(?:diff |index |\+\+\+ |--- |@@).*$/m },
      { type: 'inserted', re: /^[+>].*$/m },
      { type: 'deleted', re: /^[-<].*$/m },
    ],
    functions: false,
  });

  // ------------------------------------------------------------------ C family

  const clike = (extra = []) => [C.blockComment, C.lineComment, ...extra, C.dqString, C.sqString, C.number, C.operator, C.punctuation];
  const preprocessor = { type: 'meta', re: /^[ \t]*#[ \t]*[A-Za-z]+.*$/m };
  const annotation = { type: 'meta', re: /@[A-Za-z_][\w.]*/ };
  const cKeywords = 'auto break case const continue default do else enum extern for goto if inline register ' +
    'restrict return sizeof static struct switch typedef union volatile while';
  const cTypes = 'void char short int long float double signed unsigned bool size_t ssize_t int8_t int16_t ' +
    'int32_t int64_t uint8_t uint16_t uint32_t uint64_t FILE';

  register('c', {
    label: 'C', aliases: ['h'],
    rules: clike([preprocessor]),
    keywords: cKeywords, types: cTypes, literals: 'NULL true false',
  });

  register('cpp', {
    label: 'C++', aliases: ['c++', 'cc', 'cxx', 'hpp', 'hh', 'hxx'],
    rules: clike([preprocessor]),
    keywords: cKeywords + ' class namespace template typename public private protected virtual override final ' +
      'new delete this using try catch throw operator friend constexpr consteval noexcept decltype explicit ' +
      'mutable static_cast dynamic_cast reinterpret_cast const_cast co_await co_return co_yield concept requires',
    types: cTypes + ' std string vector map unordered_map set array unique_ptr shared_ptr',
    literals: 'nullptr NULL true false',
    capitalTypes: true,
  });

  register('csharp', {
    label: 'C#', aliases: ['cs', 'c#', 'dotnet'],
    rules: clike([preprocessor, { type: 'string', re: /[$@]{1,2}"(?:""|\\[\s\S]|[^"\\])*"?/ }]),
    keywords: 'abstract as async await base break case catch checked class const continue default delegate do ' +
      'else enum event explicit extern finally fixed for foreach get goto if implicit in init interface internal ' +
      'is lock namespace new operator out override params private protected public readonly record ref return ' +
      'sealed set sizeof stackalloc static struct switch this throw try typeof unchecked unsafe using value var ' +
      'virtual void volatile when where while yield',
    types: 'bool byte char decimal double float int long object sbyte short string uint ulong ushort dynamic nint nuint',
    literals: 'true false null',
    capitalTypes: true,
  });

  register('java', {
    label: 'Java', aliases: ['jsp'],
    rules: clike([annotation, { type: 'string', re: /"""[\s\S]*?(?:"""|$)/ }]),
    keywords: 'abstract assert break case catch class continue default do else enum extends final finally for ' +
      'if implements import instanceof interface native new package private protected public return static ' +
      'super switch synchronized this throw throws transient try volatile while var record yield sealed permits',
    types: 'boolean byte char double float int long short void',
    literals: 'true false null',
    capitalTypes: true,
  });

  register('go', {
    label: 'Go', aliases: ['golang'],
    rules: clike([{ type: 'string', re: /`[^`]*`?/ }]),
    keywords: 'break case chan const continue default defer else fallthrough for func go goto if import ' +
      'interface map package range return select struct switch type var',
    types: 'bool byte complex64 complex128 error float32 float64 int int8 int16 int32 int64 rune string uint ' +
      'uint8 uint16 uint32 uint64 uintptr any',
    literals: 'true false nil iota',
    builtins: 'append cap clear close copy delete len make max min new panic print println recover',
  });

  register('rust', {
    label: 'Rust', aliases: ['rs'],
    rules: [
      C.blockComment,
      C.lineComment,
      { type: 'meta', re: /#!?\[[^\]\n]*\]/ },
      { type: 'string', re: /b?r(#*)"[\s\S]*?(?:"\1|$)/ },
      C.dqString,
      { type: 'string', re: /b?'(?:\\.|[^'\\\n])'/ },
      { type: 'meta', re: /'[A-Za-z_]\w*/ },
      C.number,
      C.operator,
      C.punctuation,
    ],
    keywords: 'as async await break const continue crate dyn else enum extern fn for if impl in let loop match ' +
      'mod move mut pub ref return self Self static struct super trait type unsafe use where while',
    types: 'i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str',
    literals: 'true false None Some Ok Err',
    capitalTypes: true,
    classify: (word, code, start, end) => (code[end] === '!' && code[end + 1] !== '=' ? 'function' : undefined),
  });

  // ------------------------------------------------------------------ public API

  api.highlight = {
    register,
    /** HTML for `code` in language `name`, or null when the language is unknown. */
    highlight(code, name) {
      const lang = find(name);
      return lang ? run(String(code), lang) : null;
    },
    /** Display name of a language: "JavaScript" for "js", "Text" for none. */
    label(name) {
      const raw = String(name || '').trim();
      if (PLAIN.has(raw.toLowerCase())) return 'Text';
      const lang = find(raw);
      return lang ? lang.label : raw;
    },
    has: (name) => !!find(name),
    languages: () => [...languages.keys()],
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api.highlight;
})(typeof window !== 'undefined' ? window : globalThis);
