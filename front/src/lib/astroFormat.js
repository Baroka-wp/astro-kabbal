/**
 * Référentiel astro partagé (signes, planètes, dignités, anges, dominantes).
 * Source unique pour la lecture web et le PDF.
 */

export const SIGNS = {
  Ari: { name: 'Bélier', glyph: '♈', base: 0, element: 'Feu', mode: 'Cardinal', keywords: 'élan, courage, initiative' },
  Tau: { name: 'Taureau', glyph: '♉', base: 30, element: 'Terre', mode: 'Fixe', keywords: 'stabilité, sensualité, persévérance' },
  Gem: { name: 'Gémeaux', glyph: '♊', base: 60, element: 'Air', mode: 'Mutable', keywords: 'curiosité, échange, mobilité' },
  Can: { name: 'Cancer', glyph: '♋', base: 90, element: 'Eau', mode: 'Cardinal', keywords: 'sensibilité, mémoire, protection' },
  Leo: { name: 'Lion', glyph: '♌', base: 120, element: 'Feu', mode: 'Fixe', keywords: 'rayonnement, cœur, création' },
  Vir: { name: 'Vierge', glyph: '♍', base: 150, element: 'Terre', mode: 'Mutable', keywords: 'discernement, service, précision' },
  Lib: { name: 'Balance', glyph: '♎', base: 180, element: 'Air', mode: 'Cardinal', keywords: 'harmonie, relation, justesse' },
  Sco: { name: 'Scorpion', glyph: '♏', base: 210, element: 'Eau', mode: 'Fixe', keywords: 'intensité, mue, profondeur' },
  Sag: { name: 'Sagittaire', glyph: '♐', base: 240, element: 'Feu', mode: 'Mutable', keywords: 'quête, foi, horizon' },
  Cap: { name: 'Capricorne', glyph: '♑', base: 270, element: 'Terre', mode: 'Cardinal', keywords: 'structure, patience, accomplissement' },
  Aqu: { name: 'Verseau', glyph: '♒', base: 300, element: 'Air', mode: 'Fixe', keywords: 'liberté, vision, fraternité' },
  Pis: { name: 'Poissons', glyph: '♓', base: 330, element: 'Eau', mode: 'Mutable', keywords: 'compassion, rêve, dissolution' },
};

export const SIGN_ORDER = ['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'];

export const PLANET_GLYPHS = {
  Soleil: '☉',
  Lune: '☽',
  Mercure: '☿',
  Venus: '♀',
  Mars: '♂',
  Jupiter: '♃',
  Saturne: '♄',
  Uranus: '♅',
  Neptune: '♆',
  Pluton: '♇',
  Terre: '⊕',
  Ascendant: 'AC',
  Mean_Lilith: '⚸',
  Lilith_True: '⚸',
  Chiron: '⚷',
};

const PLANET_LABELS = {
  Venus: 'Vénus',
  Mean_Lilith: 'Lilith',
  Lilith_True: 'Lilith',
  True_North_Lunar_Node: 'Nœud Nord',
  True_South_Lunar_Node: 'Nœud Sud',
  Medium_Coeli: 'Milieu du Ciel',
  Imum_Coeli: 'Fond du Ciel',
  Part_Fortune: 'Part de Fortune',
};

export const planetLabel = (name) => PLANET_LABELS[name] || String(name || '').replace(/_/g, ' ');

export const DIGNITY_LABELS = {
  rulership: 'Domicile',
  exaltation: 'Exaltation',
  detriment: 'Exil',
  exile: 'Exil',
  fall: 'Chute',
  neutral: '—',
};

/** Niveaux de charge renvoyés par l'API → vocabulaire de lecture. */
export const LEVELS = {
  faible: { label: 'Fluide', tone: 'low' },
  modere: { label: 'En tension', tone: 'mid' },
  eleve: { label: 'Nœud marqué', tone: 'high' },
};

export const levelOf = (level) => LEVELS[level] || { label: level || '—', tone: 'low' };

export const ASPECTS = {
  square: { label: 'Carré', glyph: '□', angle: '90°', tone: 'square' },
  opposition: { label: 'Opposition', glyph: '☍', angle: '180°', tone: 'opposition' },
  quincunx: { label: 'Quinconce', glyph: '⚻', angle: '150°', tone: 'quincunx' },
  inconjunct: { label: 'Quinconce', glyph: '⚻', angle: '150°', tone: 'quincunx' },
};

export const aspectOf = (aspect) => ASPECTS[aspect] || { label: aspect, glyph: '·', angle: '', tone: 'square' };

export const signOf = (code) => SIGNS[code] || { name: code || '—', glyph: '', element: null, mode: null, keywords: '' };

const toFinite = (value) => {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
};

/** 24.4162 → « 24°24′ » */
export const formatDegree = (value) => {
  const n = toFinite(value);
  if (n === null) return '—';
  let deg = Math.floor(n);
  let min = Math.round((n - deg) * 60);
  if (min === 60) {
    deg += 1;
    min = 0;
  }
  return `${deg}°${String(min).padStart(2, '0')}′`;
};

export const absoluteDegreeOf = (planet) => {
  const abs = toFinite(planet?.absolute_degree);
  if (abs !== null) return ((abs % 360) + 360) % 360;
  const base = SIGNS[planet?.sign]?.base;
  const inSign = toFinite(planet?.position);
  if (base === undefined || inSign === null) return null;
  return (((base + inSign) % 360) + 360) % 360;
};

/** Les 72 génies du Shem ha-Mephorash, dans l'ordre zodiacal (tranches de 5°). */
export const ANGELS_72 = [
  'Vehuiah', 'Yeliel', 'Sitael', 'Elemiah', 'Mahasiah', 'Lelahel', 'Achaiah', 'Cahethel', 'Haziel',
  'Aladiah', 'Lauviah', 'Hahaiah', 'Yezalel', 'Mebahel', 'Hariel', 'Hakamiah', 'Lauviah II', 'Caliel',
  'Leuviah', 'Pahaliah', 'Nelchael', 'Yeiayel', 'Melahel', 'Haheuiah', 'Nith-Haiah', 'Haaiah', 'Yerathel',
  'Seheiah', 'Reiyel', 'Omael', 'Lecabel', 'Vasariah', 'Yehuiah', 'Lehahiah', 'Chavakhiah', 'Menadel',
  'Aniel', 'Haamiah', 'Rehael', 'Ieiazel', 'Hahahel', 'Mikael', 'Veuliah', 'Yelahiah', 'Sealiah', 'Ariel',
  'Asaliah', 'Mihael', 'Vehuel', 'Daniel', 'Hahasiah', 'Imamiah', 'Nanael', 'Nithael', 'Mebahiah', 'Poyel',
  'Nemamiah', 'Yeialel', 'Harahel', 'Mitzrael', 'Umabel', 'Iah-Hel', 'Anauel', 'Mehiel', 'Damabiah',
  'Manakel', 'Eyael', 'Habuhiah', 'Rochel', 'Jabamiah', 'Haiyael', 'Mumiah',
];

/** Ange du quinaire (tranche de 5°) où se trouve le point. */
export const angelOfQuinary = (planet) => {
  const abs = absoluteDegreeOf(planet);
  if (abs === null) return null;
  const number = Math.floor(abs / 5) + 1;
  const signCode = SIGN_ORDER[Math.floor(abs / 30)];
  const start = Math.floor((abs % 30) / 5) * 5;
  return {
    number,
    name: ANGELS_72[number - 1],
    range: `${start}°–${start + 5}° ${SIGNS[signCode]?.name || ''}`.trim(),
  };
};

/** Ange du degré (cycle de 72 sur le degré absolu) — utilisé par le biorythme. */
export const angelOfDegree = (planet) => {
  const abs = absoluteDegreeOf(planet);
  if (abs === null) return null;
  const number = Math.floor(abs % 72) + 1;
  return { number, name: ANGELS_72[number - 1] };
};

/**
 * Répartition élémentaire et modale. Soleil, Lune et Ascendant comptent double,
 * comme dans la plupart des méthodes de dominantes.
 */
export const computeDominants = (planets = []) => {
  const weights = { Soleil: 2, Lune: 2, Ascendant: 2 };
  const elements = { Feu: 0, Terre: 0, Air: 0, Eau: 0 };
  const modes = { Cardinal: 0, Fixe: 0, Mutable: 0 };
  let total = 0;
  planets.forEach((planet) => {
    const sign = SIGNS[planet?.sign];
    if (!sign) return;
    const w = weights[planet.name] || 1;
    elements[sign.element] += w;
    modes[sign.mode] += w;
    total += w;
  });
  const toList = (obj) =>
    Object.entries(obj).map(([name, value]) => ({
      name,
      value,
      pct: total ? Math.round((value / total) * 100) : 0,
    }));
  const elementList = toList(elements);
  const modeList = toList(modes);
  const top = (list) => [...list].sort((a, b) => b.value - a.value)[0]?.name || null;
  return { elements: elementList, modes: modeList, topElement: top(elementList), topMode: top(modeList) };
};

export const findPlanet = (planets, name) => (planets || []).find((p) => p?.name === name) || null;

/** « 1990-05-15 » → « 15 mai 1990 » */
export const formatBirthDate = (iso) => {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '—';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
};

export const formatBirthPlace = (profile) =>
  [profile?.city, profile?.country].filter(Boolean).join(', ') || '—';

/** Thème de chaque corps céleste, en clair (les données sources sont en snake_case sans accents). */
export const PLANET_THEMES = {
  Soleil: 'volonté, essence',
  Lune: 'émotions, instinct',
  Mercure: 'mental, communication',
  Venus: 'harmonie, désir',
  Mars: 'action, conflit',
  Jupiter: 'expansion, protection',
  Saturne: 'structure, limite',
  Uranus: 'rupture, libération',
  Neptune: 'dissolution, illusion',
  Pluton: 'transformation, pouvoir',
  Chiron: 'blessure, guidance',
  Lilith_True: 'ombre rejetée',
  Mean_Lilith: 'ombre rejetée',
  Ascendant: 'masque, incarnation',
  Medium_Coeli: 'destinée, autorité',
  Imum_Coeli: 'racines, enfance',
  Descendant: 'miroir, relation',
  True_North_Lunar_Node: 'direction évolutive',
  True_South_Lunar_Node: 'karma acquis',
  Part_Fortune: 'joie, fluidité',
  Vertex: 'rendez-vous du destin',
};

export const ASPECT_NATURES = {
  square: 'tension entre action et blocage',
  opposition: 'polarisation entre conscient et inconscient',
  quincunx: 'désajustement oblique',
  inconjunct: 'désajustement oblique',
};
