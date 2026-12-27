/*
 * menu.js: a website's pages in the header instead of the panel at the left.
 *
 *   menu: top      (front matter of a page, or the index's, for every page; default: left)
 *
 * On wide screens the page tree (js/site.js) moves into the header: pages become links in a
 * row, sections small menus that open below. The panel goes, and with it what the menu
 * replaces: the Home button (the site's name leads home), the file's name and the version.
 * On narrow screens nothing changes: the menu button opens the drawer.
 *
 * html has .menu-top while it is asked for. Styled by js/menu.css.
 */
(function () {
  'use strict';

  const MDView = window.MDView;
  const nav = document.getElementById('site-nav');
  if (!MDView || !nav) return;
  const root = document.documentElement;
  const panel = nav.parentElement;
  const before = nav.nextSibling;
  const wide = window.matchMedia('(min-width: 1100.02px)');

  const sections = () => [...nav.querySelectorAll('details')];
  const inHeader = () => nav.parentElement !== panel;
  const shut = (but) => { for (const d of sections()) if (!but || !(d === but || d.contains(but))) d.open = false; };

  function place() {
    const top = root.classList.contains('menu-top') && wide.matches;
    if (top && !inHeader()) document.querySelector('.topbar-actions').before(nav);
    else if (!top && inHeader()) panel.insertBefore(nav, before);
    if (top) shut();
  }

  document.addEventListener('mdview:documentchange', ({ detail: { meta } }) => {
    const value = String(meta.menu || 'left').trim().toLowerCase();
    if (!['left', 'top'].includes(value)) console.warn(`[mdview] front matter: menu: "${meta.menu}" is not left or top; using left.`);
    root.classList.toggle('menu-top', value === 'top' && !!(MDView.getSite && MDView.getSite()));
    place();
  });
  wide.addEventListener('change', place);

  // one menu open at a time; a click elsewhere, a choice or Escape closes it
  nav.addEventListener('toggle', (e) => { if (inHeader() && e.target.open) shut(e.target); }, true);
  document.addEventListener('click', (e) => {
    if (inHeader() && (!nav.contains(e.target) || e.target.closest('.nav-link'))) shut();
  });
  document.addEventListener('keydown', (e) => {
    const open = e.key === 'Escape' && inHeader() && sections().find((d) => d.open);
    if (!open) return;
    e.stopPropagation();
    shut();
    open.querySelector('summary').focus();
  }, true);

  if (MDView.addStylesheet && document.currentScript) MDView.addStylesheet('menu.css', document.currentScript.src);
})();
