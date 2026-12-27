/*
 * tags/waypoint.js: the <waypoint> tag, one stop on somebody's way: a job, a project, a
 * period of study. For a CV or a portfolio.
 *
 *   <waypoint name="Halyard Freight" role="Backend developer" from="2012" to="2015" place="Rotterdam">
 *   Port software with a Python heart. What I did there, in a few lines.
 *   </waypoint>
 *
 * Attributes
 *   name       the company or project (also: company, title); a level-2 heading, or level="3"
 *   role       what they were there
 *   from, to   when (any text; with only from: "since 2022" is for you to write)
 *   place      where
 * The body (Markdown) says more; everything but the name is optional.
 *
 * Renders article.waypoint: a painted trail blaze (.waypoint-blaze), .waypoint-line (role,
 * place, dates), the heading and .waypoint-body. Styled by tags/waypoint.css.
 */
(function (global) {
  'use strict';

  const MDView = global.MDView;
  if (!MDView || !MDView.markdown) return;
  const str = (...v) => v.find((x) => typeof x === 'string' && x.trim() !== '');

  MDView.markdown.blockTag({
    name: 'waypoint',
    render(token, h) {
      const a = token.attrs;
      const name = str(a.name, a.company, a.title) || '';
      const level = /^[1-6]$/.test(a.level) ? a.level : 2;
      const dates = [a.from, a.to].filter((x) => typeof x === 'string' && x.trim()).map((x) => `<span class="waypoint-date">${h.renderInline(x)}</span>`).join('<span class="waypoint-dash">–</span>');
      const line = [str(a.role) && `<strong>${h.renderInline(a.role)}</strong>`, str(a.place) && h.renderInline(a.place)].filter(Boolean).join(', ');
      return '<article class="waypoint">' +
        (name ? `<h${level} class="waypoint-name" id="${h.slug(name)}">${h.renderInline(name)}</h${level}>` : '') +
        (line || dates ? `<p class="waypoint-line"><span class="waypoint-blaze" aria-hidden="true"></span>${dates ? `<span class="waypoint-dates">${dates}</span>` : ''}${line ? `<span>${line}</span>` : ''}</p>` : '') +
        (token.children.length ? `<div class="waypoint-body">${h.renderBlocks(token.children)}</div>` : '') +
        '</article>';
    },
  });

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('waypoint.css', document.currentScript.src);
})(typeof window !== 'undefined' ? window : globalThis);
