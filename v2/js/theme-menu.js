/*
 * theme-menu.js: the header's palette button and its menu, to pick the theme and the
 * accent colour. The menu lists the themes in themes/themes.js and the current theme's
 * accents; a pick is applied at once and remembered (see js/theme.js).
 *
 * The menu is a popover (opened by the button's popovertarget, closed by Esc or a click
 * outside); this script fills it and places it under the button. Where a browser has no
 * popovers, the button toggles it instead.
 */
(function () {
  'use strict';

  const MDView = window.MDView;
  const button = document.getElementById('theme-button');
  const menu = document.getElementById('theme-menu');
  if (!MDView || !button || !menu) return;

  const themeList = menu.querySelector('.theme-options');
  const accentList = menu.querySelector('.accent-options');
  const accentSection = menu.querySelector('[data-accent-section]');
  const accentValue = menu.querySelector('.menu-value');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  let shownTheme = null;   // the theme whose accents are listed

  function render() {
    const themes = MDView.getThemes();
    const theme = MDView.getTheme();
    const accent = MDView.getAccent();
    const focusedGroup = menu.contains(document.activeElement) ? document.activeElement.name : null;

    // themes (one not in the list, opened with ?theme=, is shown by its name)
    const names = Object.keys(themes);
    if (!names.includes(theme)) names.push(theme);
    themeList.innerHTML = names.map((name) =>
      `<label class="theme-option"><input type="radio" name="mdview-theme" value="${esc(name)}"${name === theme ? ' checked' : ''}>` +
      `<span>${esc((themes[name] || {}).label || name)}</span></label>`).join('');

    // the theme's accents, as swatches; data-accent gives each its own colour
    const accents = (themes[theme] || {}).accents || {};
    accentSection.hidden = !Object.keys(accents).length;
    accentList.innerHTML = Object.entries(accents).map(([name, label]) =>
      `<label class="accent-option" data-accent="${esc(name)}" title="${esc(label)}">` +
      `<input type="radio" name="mdview-accent" value="${esc(name)}" aria-label="${esc(label)}"${name === accent ? ' checked' : ''}></label>`).join('');
    accentValue.textContent = accents[accent] || '';
    shownTheme = theme;

    // keep the keyboard where it was
    if (focusedGroup) menu.querySelector(`input[name="${focusedGroup}"]:checked`)?.focus();
  }

  function syncAccent() {
    const accent = MDView.getAccent();
    for (const input of accentList.querySelectorAll('input')) input.checked = input.value === accent;
    accentValue.textContent = ((MDView.getThemes()[MDView.getTheme()] || {}).accents || {})[accent] || '';
  }

  menu.addEventListener('change', (e) => {
    const input = e.target;
    if (input.name === 'mdview-theme') MDView.setTheme(input.value);
    else if (input.name === 'mdview-accent') MDView.setAccent(input.value);
  });
  document.addEventListener('mdview:themechange', () => {
    if (MDView.getTheme() !== shownTheme) render(); else syncAccent();
  });

  // under the button, its right edge lined up with the button's, kept on screen
  function place() {
    const r = button.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    menu.style.top = `${Math.round(r.bottom + 8)}px`;
    menu.style.right = `${Math.max(8, Math.round(width - r.right))}px`;
    menu.style.left = 'auto';
  }

  const supportsPopover = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;
  if (supportsPopover) {
    menu.addEventListener('beforetoggle', (e) => {
      if (e.newState === 'open') { render(); place(); }
      button.setAttribute('aria-expanded', String(e.newState === 'open'));
    });
  } else {
    // no popovers: the button shows and hides the menu; Esc and a click outside close it
    menu.hidden = true;
    menu.removeAttribute('popover');
    const setOpen = (open) => {
      if (open) { render(); place(); }
      menu.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    };
    button.addEventListener('click', () => setOpen(menu.hidden));
    document.addEventListener('click', (e) => {
      if (!menu.hidden && !menu.contains(e.target) && !button.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { setOpen(false); button.focus(); }
    });
  }
  button.setAttribute('aria-expanded', 'false');
  const isOpen = () => (supportsPopover ? menu.matches(':popover-open') : !menu.hidden);
  window.addEventListener('resize', () => { if (isOpen()) place(); });
})();
