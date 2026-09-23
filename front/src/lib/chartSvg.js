/**
 * Carte du ciel Kerykeion : traduction des libellés en français et retrait des
 * pourcentages d'éléments et de modes, pour ne garder qu'une seule méthode
 * (la répartition pondérée affichée dans « L'essentiel »).
 */

const LABELS = {
  'Location:': 'Lieu :',
  'Latitude:': 'Latitude :',
  'Longitude:': 'Longitude :',
  'Day of Week:': 'Jour :',
  'Zodiac: Tropical': 'Zodiaque : tropical',
  'Domification: Placidus': 'Maisons : Placidus',
  'Lunation Day:': 'Jour lunaire :',
  'Lunar phase:': 'Phase lunaire :',
  'Perspective: Apparent Geocentric': 'Perspective : géocentrique apparente',
  Monday: 'lundi',
  Tuesday: 'mardi',
  Wednesday: 'mercredi',
  Thursday: 'jeudi',
  Friday: 'vendredi',
  Saturday: 'samedi',
  Sunday: 'dimanche',
  'New Moon': 'nouvelle lune',
  'Waxing Crescent': 'premier croissant',
  'First Quarter': 'premier quartier',
  'Waxing Gibbous': 'gibbeuse croissante',
  'Full Moon': 'pleine lune',
  'Waning Gibbous': 'gibbeuse décroissante',
  'Last Quarter': 'dernier quartier',
  'Waning Crescent': 'dernier croissant',
  Sun: 'Soleil',
  Moon: 'Lune',
  Mercury: 'Mercure',
  Venus: 'Vénus',
  Mars: 'Mars',
  Jupiter: 'Jupiter',
  Saturn: 'Saturne',
  Uranus: 'Uranus',
  Neptune: 'Neptune',
  Pluto: 'Pluton',
  Chiron: 'Chiron',
  'Mean Lilith': 'Lilith',
  'N. Node (T)': 'Nœud N.',
  'S. Node (T)': 'Nœud S.',
  'N. Node': 'Nœud N.',
  'S. Node': 'Nœud S.',
  North: 'Nord',
  South: 'Sud',
  East: 'Est',
  West: 'Ouest',
  Cusp: 'Pointe',
  Asc: 'AC',
  Dsc: 'DC',
  Mc: 'MC',
  Ic: 'FC',
};

/** Libellés supprimés : deuxième méthode de calcul des éléments et des modes. */
const DROPPED = /^\s*(Elements:|Qualities:|(Fire|Earth|Air|Water|Cardinal|Fixed|Mutable)\s+\d+%)\s*$/;

/** Mots traduits où qu'ils apparaissent dans un libellé composé. */
const WORDS = Object.entries(LABELS).filter(([en]) => /^[A-Z][A-Za-z. ()]+$/.test(en));

const translate = (raw) => {
  const text = raw.trim();
  if (DROPPED.test(text)) return '';
  if (LABELS[text]) return LABELS[text];
  let out = raw;
  Object.entries(LABELS).forEach(([en, fr]) => {
    if (text.startsWith(en)) out = out.replace(en, fr);
  });
  WORDS.forEach(([en, fr]) => {
    out = out.replace(new RegExp(`\\b${en.replace(/[.()]/g, '\\$&')}\\b`, 'g'), fr);
  });
  return out;
};

export function localizeChartSvg(svg, { title } = {}) {
  if (!svg) return svg;
  let out = svg.replace(/>([^<>]+)<\/text>/g, (match, content) => `>${translate(content)}</text>`);
  if (title) out = out.replace(/>[^<>]*Birth Chart[^<>]*</g, `>${title}<`);
  return out;
}
