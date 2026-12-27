/*
 * tags/kit.js: the <kit> tag, skills as running text in which the weight of a word says how
 * long somebody has carried it.
 *
 *   <kit>
 *   - Python: 14
 *   - PostgreSQL: 11
 *   - Kubernetes: 6
 *   </kit>
 *
 * Each list item is a skill, a colon, and the years. The years stand beside each word as a
 * small figure too, so nothing depends on telling weights apart.
 *
 * Attributes
 *   unit   what the figures count, for screen readers and the tooltip (default: years)
 *   max    the figure with the heaviest weight (default: the largest one in the list)
 *
 * It reads best with a typeface that has many weights (front matter heading-font:
 * a variable font; js/fonts.js). Renders ul.kit > li (--heavy: 0 to 1). Styled by tags/kit.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;

  MDView.markdown.blockTag({
    name: 'kit',
    render(token, h) {
      const unit = h.escapeHtml(typeof token.attrs.unit === 'string' ? token.attrs.unit : 'years');
      const skills = [];
      // "Name: years" at the end of each list item, whatever Markdown is in the name
      const html = h.renderBlocks(token.children);
      const rest = html.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/g, (_, inner) => {
        const m = /^([\s\S]*?)\s*:\s*(\d+(?:\.\d+)?)\s*$/.exec(inner.replace(/<\/?p>/g, '').trim());
        skills.push(m ? { name: m[1], years: Number(m[2]) } : { name: inner, years: null });
        return '';
      }).replace(/<ul\b[^>]*>\s*<\/ul>/g, '').trim();
      const most = Number(token.attrs.max) || Math.max(1, ...skills.map((s) => s.years || 0));
      const items = skills.map(({ name, years }) => {
        const heavy = Math.min(1, (years || 0) / most);
        const figure = years == null ? '' : `<span class="kit-years" title="${years} ${unit}">${years}<span class="kit-unit"> ${unit}</span></span>`;
        return `<li style="--heavy:${heavy.toFixed(3)}"><span class="kit-name">${name}</span>${figure}</li>`;
      });
      return `<ul class="kit">${items.join(' ')}</ul>${rest}`;
    },
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('kit.css', document.currentScript.src);
})(typeof window !== 'undefined' ? window : globalThis);
