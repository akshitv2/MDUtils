/*
 * tags/steps.js: the <steps> and <step> tags, a numbered sequence with bold numbers.
 *
 *   <steps>
 *   <step title="Open the viewer">
 *   Open `index.html`, or serve the folder with any static web server.
 *   </step>
 *   <step title="Choose a document">Use **Open file**.</step>
 *   </steps>
 *
 * <steps> attributes
 *   start   the first number (default 1), to continue a sequence after other content
 * <step> attributes
 *   title   the step's title (`label` works too); Markdown inline syntax allowed
 *
 * A step holds any Markdown, other tags included. It renders as an ordered list, so
 * screen readers announce the numbers too. Content inside <steps> that is not a <step>
 * sits between the steps, unnumbered. A <step> on its own is a one-step list.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  const str = (v) => (typeof v === 'string' && v.trim() ? v : null);

  function stepItem(token, h) {
    const a = token.attrs;
    const title = str(a.title) || str(a.label);
    const body = h.renderBlocks(token.children);
    return '<li class="step">' +
      (title ? `<div class="step-title">${h.renderInline(title)}</div>` : '') +
      (body.trim() ? `<div class="step-body">\n${body}\n</div>` : '') +
      '</li>';
  }

  // The list markup. `start` sets the ol's own numbering (read by screen readers) and the
  // CSS counter that draws the visible numbers.
  const list = (start, items) => {
    const attrs = start !== 1 ? ` start="${start}" style="counter-reset: step ${start - 1}"` : '';
    return `<ol class="steps" role="list"${attrs}>\n${items}\n</ol>`;
  };

  MDView.markdown.blockTag({
    name: 'step',
    render: (token, h) => list(1, stepItem(token, h)),
  });

  MDView.markdown.blockTag({
    name: 'steps',
    render(token, h) {
      const start = parseInt(token.attrs.start, 10);
      const items = token.children.map((child) =>
        child.type === 'step'
          ? stepItem(child, h)
          : `<li class="steps-note">${h.renderBlocks([child])}</li>`);
      return list(Number.isFinite(start) ? start : 1, items.join('\n'));
    },
  });

  if (MDView.addStylesheet && typeof document !== 'undefined' && document.currentScript) {
    MDView.addStylesheet('steps.css', document.currentScript.src);
  }
})(typeof window !== 'undefined' ? window : globalThis);
