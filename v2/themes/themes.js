/*
 * themes/themes.js: the list of themes, read by js/theme.js and the header's theme menu.
 *
 * One entry per theme, keyed by its name (the file name: themes/<name>.css, and
 * themes/<name>-dark.css for dark mode):
 *   label     the name shown in the theme menu
 *   accents   the theme's accent colours, in menu order: { name: 'Label', ... }
 *   accent    the accent used until one is picked (else the first one)
 *
 * The theme's stylesheets give each accent its colours with a rule for
 * [data-accent="<name>"] (see the end of themes/default.css). The page sets data-accent
 * on <html>; the theme menu sets it on each swatch, so a swatch shows its own colour.
 *
 * A theme file that is not listed here still works with ?theme=<name>; it just has no
 * accents and is not in the menu.
 */
(function () {
  'use strict';
  const api = window.MDView || (window.MDView = {});

  api.themes = Object.assign(api.themes || {}, {
    default: {
      label: 'Default',
      accent: 'sky',
      accents: {
        sky: 'Sky',
        blue: 'Blue',
        indigo: 'Indigo',
        violet: 'Violet',
        pink: 'Pink',
        red: 'Red',
        orange: 'Orange',
        amber: 'Amber',
        green: 'Green',
        teal: 'Teal',
        slate: 'Slate',
      },
    },
    // soft, rounded and tonal, after Material You (themes/material.css)
    material: {
      label: 'Material',
      accent: 'indigo',
      accents: {
        indigo: 'Indigo',
        violet: 'Violet',
        blue: 'Blue',
        teal: 'Teal',
        green: 'Green',
        rose: 'Rose',
        orange: 'Orange',
      },
    },
    // a placeholder theme, to try switching themes; to be replaced
    paper: {
      label: 'Paper',
      accent: 'terracotta',
      accents: {
        terracotta: 'Terracotta',
        forest: 'Forest',
        ink: 'Ink',
        plum: 'Plum',
      },
    },
  });
})();
