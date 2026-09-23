/**
 * Feuille de style injectée dans le SVG de l'Arbre de Vie avant export PNG.
 * Le rendu à l'écran s'appuie sur TreeOfLife.css ; sans ceci, l'image n'a ni traits,
 * ni flèches, ni texte lisible (cercles noirs seulement).
 * Ne pas modifier les sélecteurs sans vérifier TreeOfLife.jsx + TreeOfLife.css.
 */
export const TREE_SVG_EXPORT_INLINE_CSS = `
.tree-svg { font-family: "DM Sans", system-ui, -apple-system, "Segoe UI", "Helvetica Neue", Arial, "Noto Sans", "Apple Color Emoji", "Segoe UI Symbol", sans-serif; }
.path-hitbox { fill: none; stroke: transparent; stroke-width: 14; pointer-events: none; }
.path-edge { fill: none; stroke-linecap: round; stroke-width: 16; stroke-linejoin: round; pointer-events: none; stroke: #fbf9fa; }
.path-edge-outline { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke: #dfcdd8; stroke-width: 18; pointer-events: none; opacity: 1; }
.tree-path-group .path-edge { opacity: 0.62; }
.path-edge.hovered-edge, .path-edge.selected-edge { stroke-width: 20; opacity: 1; }
.path-edge.selected-path { stroke: #f0d5e6; opacity: 1; }
.path-edge.path-edge-aspect-square { stroke: #c46fa5; opacity: 0.95; stroke-linecap: butt; stroke-dasharray: 16 12; }
.path-edge.path-edge-aspect-opposition { stroke: #c14e97; opacity: 0.95; stroke-linecap: butt; stroke-dasharray: 16 12; }
.path-edge.path-edge-aspect-quincunx { stroke: #a39ab2; opacity: 0.95; stroke-linecap: butt; stroke-dasharray: 16 12; }
.astro-flow { fill: none; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; opacity: 0.9; pointer-events: none; }
.astro-flow-hitbox { fill: none; stroke: transparent; stroke-width: 18; pointer-events: none; }
.astro-flow-square { stroke: #c46fa5; stroke-dasharray: 9 6; }
.astro-flow-opposition { stroke: #c14e97; stroke-dasharray: 2 8; }
.astro-flow-quincunx { stroke: #a39ab2; stroke-dasharray: 12 4 2 4; }
.astro-flow-badge { fill: #ffffff; stroke-width: 1.6; pointer-events: none; }
.astro-flow-badge-square { stroke: #c46fa5; }
.astro-flow-badge-opposition { stroke: #c14e97; }
.astro-flow-badge-quincunx { stroke: #a39ab2; }
.astro-flow-symbol, .path-tag .path-tag-aspect-symbol { font-family: 'Noto Sans Symbols', 'Apple Symbols', 'Segoe UI Symbol', sans-serif; }
.astro-flow-symbol { font-size: 13px; font-weight: 800; pointer-events: none; }
.astro-flow-symbol-square { fill: #c46fa5; }
.astro-flow-symbol-opposition { fill: #c14e97; }
.astro-flow-symbol-quincunx { fill: #a39ab2; }
.sephirah-node { cursor: default; }
.sephirah-node circle { fill: #ffffff; stroke: #e7dae2; stroke-width: 2; }
.sephirah-node.is-hovered circle { stroke: #bd4390; stroke-width: 3; fill: #faf0f6; }
.sephirah-node.is-selected circle { stroke: #bd4390; stroke-width: 4; fill: #f0d5e6; }
.sephirah-name { fill: #1e1a1f; font-size: 11px; font-weight: 700; }
.sephirah-number { fill: #8b647d; font-size: 10px; font-weight: 600; }
.sephirah-node.is-selected .sephirah-name, .sephirah-node.is-selected .sephirah-number { fill: #64234c; }
.sephirah-node.astro-low circle { stroke: #556b4e; }
.sephirah-node.astro-medium circle { stroke: #bd4390; fill: #faf2f7; }
.sephirah-node.astro-high circle { stroke: #b64c8f; fill: #fbf5f9; }
.sephirah-node.astro-blocked circle { stroke: #b64c8f; stroke-width: 4; fill: #f6eaf2; }
.astro-planet-badge { font-size: 18px; font-weight: 800; fill: #1e1a1f; paint-order: stroke fill; stroke: #ffffff; stroke-width: 2.8; }
.path-tag rect { fill: #ffffff; opacity: 0.96; stroke: #dbd1d7; stroke-width: 1; }
.path-tag text { fill: #1d1a1e; font-size: 18px; font-weight: 800; }
.path-tag .path-tag-aspect-symbol { font-size: 11px; font-weight: 900; }
.path-tag.path-tag-aspect-square rect { stroke: #c46fa5; }
.path-tag.path-tag-aspect-opposition rect { stroke: #c14e97; }
.path-tag.path-tag-aspect-quincunx rect { stroke: #a39ab2; }
.path-tag.path-tag-aspect-square .path-tag-aspect-symbol { fill: #c46fa5; }
.path-tag.path-tag-aspect-opposition .path-tag-aspect-symbol { fill: #c14e97; }
.path-tag.path-tag-aspect-quincunx .path-tag-aspect-symbol { fill: #a39ab2; }
`;
