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
    // a mountain map on a winter morning; goes with `scenery: snow` (themes/alpine.css)
    alpine: {
      label: 'Alpine',
      accent: 'signal',
      accents: {
        signal: 'Signal red',
        glacier: 'Glacier',
        lichen: 'Lichen',
        larch: 'Larch',
        heather: 'Heather',
      },
    },
    // frosted glass panes over a mesh of colour (themes/glass.css)
    glass: {
      label: 'Glass',
      accent: 'violet',
      accents: {
        violet: 'Violet',
        ocean: 'Ocean',
        sunset: 'Sunset',
        mint: 'Mint',
        rose: 'Rose',
        graphite: 'Graphite',
      },
    },
    // glass taken further: barely-there panes over a vivid, drifting mesh (themes/superglass.css)
    superglass: {
      label: 'SuperGlass',
      accent: 'aurora',
      accents: {
        aurora: 'Aurora',
        lagoon: 'Lagoon',
        candy: 'Candy',
        citrus: 'Citrus',
        neon: 'Neon',
        ice: 'Ice',
      },
    },
    // soft UI: everything moulded from one material by light and shade (themes/neumorphic.css)
    neumorphic: {
      label: 'Neumorphic',
      accent: 'cloud',
      accents: {
        cloud: 'Cloud',
        lavender: 'Lavender',
        peach: 'Peach',
        sage: 'Sage',
        sand: 'Sand',
        graphite: 'Graphite',
      },
    },
    // ink outlines, hard shadows, flat colours side by side; each accent a palette of five
    // (themes/neobrutalist.css)
    neobrutalist: {
      label: 'Neobrutalist',
      accent: 'pop',
      accents: {
        pop: 'Pop',
        primary: 'Primary',
        candy: 'Candy',
        acid: 'Acid',
        tropic: 'Tropic',
        earth: 'Earth',
      },
    },
    // vaporwave and Y2K: bevelled windows over a synthwave sunset (themes/retro.css)
    retro: {
      label: 'Retro',
      accent: 'vapor',
      accents: {
        vapor: 'Vapor',
        outrun: 'Outrun',
        y2k: 'Y2K',
        arcade: 'Arcade',
        bubblegum: 'Bubblegum',
        miami: 'Miami',
      },
    },
    // a magazine, after the Swiss style: rules, type and one spot colour (themes/editorial.css)
    editorial: {
      label: 'Editorial',
      accent: 'red',
      accents: {
        red: 'Swiss red',
        cobalt: 'Cobalt',
        forest: 'Forest',
        ochre: 'Ochre',
        magenta: 'Magenta',
        ink: 'Ink',
      },
    },
    // a team wiki page, styled after Confluence, for plain reports (themes/report.css)
    report: {
      label: 'Report',
      accent: 'blue',
      accents: {
        blue: 'Blue',
        teal: 'Teal',
        purple: 'Purple',
        green: 'Green',
        orange: 'Orange',
        slate: 'Slate',
      },
    },
    // a book page on a writing desk: grained paper, book type, inks (themes/paper.css)
    paper: {
      label: 'Paper',
      accent: 'terracotta',
      accents: {
        terracotta: 'Terracotta',
        ink: 'Ink',
        forest: 'Forest',
        plum: 'Plum',
        ochre: 'Ochre',
        graphite: 'Graphite',
      },
    },
    // a typeset paper, after LaTeX's article class, in a PDF reader (themes/research.css)
    research: {
      label: 'Research',
      accent: 'blue',
      accents: {
        blue: 'Blue',
        crimson: 'Crimson',
        green: 'Green',
        purple: 'Purple',
        teal: 'Teal',
        black: 'Black',
      },
    },
    // a guitar amplifier: brushed panel, black vinyl, grille cloth, knobs; the accents are
    // guitar finishes (themes/backline.css)
    backline: {
      label: 'Backline',
      accent: 'sonic',
      accents: {
        sonic: 'Sonic blue',
        surf: 'Surf green',
        fiesta: 'Fiesta red',
        butterscotch: 'Butterscotch',
        shell: 'Shell pink',
        burgundy: 'Burgundy',
      },
    },
    // a tabbed notebook for a site about many things: each top-level entry of the index has
    // a colour, which its pages take (themes/sundry.css)
    sundry: {
      label: 'Sundry',
      accent: 'indigo',
      accents: {
        indigo: 'Indigo',
        teal: 'Teal',
        tomato: 'Tomato',
        marigold: 'Marigold',
        plum: 'Plum',
        slate: 'Slate',
      },
    },
  });
})();
