/**
 * Polices embarquées dans le PDF (via @fontsource), identiques au site :
 * DM Sans pour tout le texte, Noto Sans Hebrew pour l'hébreu.
 * Doit être importé avant tout rendu @react-pdf.
 */
import { Font } from '@react-pdf/renderer';

/* WOFF (pas WOFF2) : le moteur de polices du PDF côté navigateur lit le WOFF de façon plus fiable. */
import sans400 from '@fontsource/dm-sans/files/dm-sans-latin-400-normal.woff?url';
import sans400Italic from '@fontsource/dm-sans/files/dm-sans-latin-400-italic.woff?url';
import sans500 from '@fontsource/dm-sans/files/dm-sans-latin-500-normal.woff?url';
import sans600 from '@fontsource/dm-sans/files/dm-sans-latin-600-normal.woff?url';

import notoSymbols400 from '@fontsource/noto-sans-symbols/files/noto-sans-symbols-symbols-400-normal.woff?url';
import hebrew400 from '@fontsource/noto-sans-hebrew/files/noto-sans-hebrew-hebrew-400-normal.woff?url';

Font.register({
  family: 'DM Sans',
  fonts: [
    { src: sans400, fontWeight: 400, fontStyle: 'normal' },
    { src: sans400Italic, fontWeight: 400, fontStyle: 'italic' },
    { src: sans500, fontWeight: 500, fontStyle: 'normal' },
    { src: sans600, fontWeight: 600, fontStyle: 'normal' },
  ],
});

Font.register({
  family: 'Noto Sans Symbols',
  fonts: [{ src: notoSymbols400, fontWeight: 400, fontStyle: 'normal' }],
});

Font.register({
  family: 'Noto Sans Hebrew',
  fonts: [{ src: hebrew400, fontWeight: 400, fontStyle: 'normal' }],
});

/* Pas de césure automatique : les mots français ne sont jamais coupés. */
Font.registerHyphenationCallback((word) => [word]);
