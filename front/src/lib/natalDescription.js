/**
 * Description du thème astral, adressée directement à la personne (« vous ») :
 * portrait (Soleil, Lune, Ascendant, planètes personnelles) et aspects majeurs expliqués.
 */
import { SIGN_ORDER, findPlanet, formatDegree, planetLabel, signOf } from './astroFormat';

export const HOUSE_MEANINGS = {
  1: 'votre identité et votre manière de vous présenter',
  2: 'vos ressources, vos valeurs et votre sécurité matérielle',
  3: 'la parole, les apprentissages et vos proches',
  4: 'le foyer, la famille et vos racines',
  5: 'la créativité, le plaisir, les amours et les enfants',
  6: 'le travail quotidien, le service et la santé',
  7: 'le couple, les associations et les relations engagées',
  8: 'les crises, les transformations et ce qui se partage',
  9: 'les voyages, les études supérieures et la quête de sens',
  10: 'la vocation, la carrière et votre place dans le monde',
  11: 'les amitiés, les projets collectifs et vos aspirations',
  12: 'la vie intérieure, la solitude et ce qui reste caché',
};

/** Ce que chaque point représente pour vous. */
const FUNCTIONS = {
  Soleil: 'votre volonté et votre identité profonde',
  Lune: 'vos émotions et votre besoin de sécurité',
  Mercure: 'votre pensée et votre façon de communiquer',
  Venus: 'votre manière d’aimer et ce qui vous fait plaisir',
  Mars: 'votre énergie d’action et votre combativité',
  Jupiter: 'votre confiance et votre élan d’expansion',
  Saturne: 'votre sens des limites et des responsabilités',
  Uranus: 'votre besoin de liberté et de renouveau',
  Neptune: 'votre sensibilité, votre imaginaire et votre idéal',
  Pluton: 'votre force de transformation',
  Ascendant: 'votre manière d’aborder le monde',
  Medium_Coeli: 'votre vocation et votre image publique',
  Chiron: 'votre blessure intime et votre capacité à guérir',
  True_North_Lunar_Node: 'la direction dans laquelle vous êtes appelé·e à grandir',
  Mean_Lilith: 'la part de vous que vous avez appris à refuser',
};

const WEIGHTS = {
  Soleil: 3,
  Lune: 3,
  Ascendant: 3,
  Mercure: 2,
  Venus: 2,
  Mars: 2,
  Medium_Coeli: 2,
  Jupiter: 1.5,
  Saturne: 1.5,
  Chiron: 1,
  True_North_Lunar_Node: 1,
  Mean_Lilith: 1,
  Uranus: 1,
  Neptune: 1,
  Pluton: 1,
};
const SLOW = new Set(['Jupiter', 'Saturne', 'Uranus', 'Neptune', 'Pluton', 'Chiron']);
const EXCLUDED = new Set(['Descendant', 'Imum_Coeli', 'True_South_Lunar_Node', 'True_North_Lunar_Node', 'Mean_Lilith']);
/** Angles et nœuds : un aspect entre deux d'entre eux dépend du système de maisons, pas du ciel. */
const ANGLES = new Set([
  'Ascendant',
  'Descendant',
  'Medium_Coeli',
  'Imum_Coeli',
  'True_North_Lunar_Node',
  'True_South_Lunar_Node',
]);

/** Écart de signes attendu pour chaque aspect. */
const EXPECTED_SIGN_GAP = { conjunction: 0, sextile: 2, square: 3, trine: 4, opposition: 6, quincunx: 5 };

/** Aspect dissocié : l'angle est juste, mais l'écart de signes ne correspond pas. */
const isDissociated = (aspect, p1, p2) => {
  const i1 = SIGN_ORDER.indexOf(p1?.sign);
  const i2 = SIGN_ORDER.indexOf(p2?.sign);
  if (i1 < 0 || i2 < 0) return false;
  const diff = Math.abs(i1 - i2);
  const gap = Math.min(diff, 12 - diff);
  return gap !== EXPECTED_SIGN_GAP[aspect];
};

const ASPECT_TEXT = {
  conjunction: {
    label: 'Conjonction',
    glyph: '☌',
    tone: 'neutral',
    verb: 'est uni à',
    effect: 'agissent ensemble, comme une seule force',
    advice: 'Selon les planètes en jeu, cette union est une force ou un point sensible : apprenez à en doser l’intensité.',
  },
  trine: {
    label: 'Trigone',
    glyph: '△',
    tone: 'soft',
    verb: 'est en trigone avec',
    effect: 'coopèrent naturellement : c’est un talent qui s’exprime sans effort',
    advice: 'Vous pouvez vous appuyer sur cette ressource, en veillant à ne pas la laisser en friche.',
  },
  sextile: {
    label: 'Sextile',
    glyph: '⚹',
    tone: 'soft',
    verb: 'est en sextile avec',
    effect: 's’ouvrent l’un à l’autre : une facilité qui se cultive',
    advice: 'Cette facilité demande un petit effort conscient pour porter ses fruits.',
  },
  square: {
    label: 'Carré',
    glyph: '□',
    tone: 'hard',
    verb: 'est en carré avec',
    effect: 'se heurtent : une tension qui vous pousse à agir et à vous transformer',
    advice: 'Vous gagnez à transformer cette friction en action concrète plutôt qu’à la subir.',
  },
  opposition: {
    label: 'Opposition',
    glyph: '☍',
    tone: 'hard',
    verb: 'est en opposition avec',
    effect: 'se font face : deux besoins à concilier, souvent révélés par les autres',
    advice: 'Vous gagnez à ne sacrifier aucun des deux pôles et à chercher le point d’équilibre.',
  },
  quincunx: {
    label: 'Quinconce',
    glyph: '⚻',
    tone: 'hard',
    verb: 'est en quinconce avec',
    effect: 'ne se comprennent pas d’emblée : un réglage patient est nécessaire',
    advice: 'Vous gagnez à procéder par petits ajustements, sans chercher de solution définitive.',
  },
};
const MAX_ORB = { conjunction: 10, opposition: 10, trine: 8, sextile: 6, square: 5, quincunx: 3 };

const DIGNITY_NOTES = {
  rulership: 'en domicile : cette fonction s’exprime chez vous avec aisance et naturel',
  exaltation: 'en exaltation : cette fonction donne chez vous le meilleur d’elle-même',
  exile: 'en exil : cette fonction s’exprime moins naturellement et demande un travail conscient',
  exil: 'en exil : cette fonction s’exprime moins naturellement et demande un travail conscient',
  detriment: 'en exil : cette fonction s’exprime moins naturellement et demande un travail conscient',
  fall: 'en chute : cette fonction a besoin d’être consciemment soutenue',
};

const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** Nom précédé de son article (« le Soleil », « la Lune », « Vénus »…). */
const ARTICLED = {
  Soleil: 'le Soleil',
  Lune: 'la Lune',
  Ascendant: 'l’Ascendant',
  Medium_Coeli: 'le Milieu du Ciel',
};
const articled = (name) => ARTICLED[name] || planetLabel(name);

const orbLabel = (orb) => (Number.isFinite(orb) ? formatDegree(orb) : '');

const planetSentence = (planet, intro) => {
  const sign = signOf(planet.sign);
  const house = HOUSE_MEANINGS[planet.house];
  const note = DIGNITY_NOTES[planet.dignity_status];
  const retro = planet.retrograde
    ? ` ${capitalize(articled(planet.name))} est rétrograde : cette fonction se tourne d’abord vers l’intérieur avant de s’exprimer au-dehors.`
    : '';
  return `${intro} ${house ? ` Cette énergie se vit surtout dans le domaine de la maison ${planet.house} : ${house}.` : ''}${
    note ? ` ${capitalize(articled(planet.name))} est ${note}.` : ''
  }${retro}`.replace(/\s+/g, ' ').trim();
};

/** Portrait : Soleil, Lune, Ascendant puis Mercure, Vénus, Mars. */
export function buildPortrait(planets = []) {
  const out = [];
  const sun = findPlanet(planets, 'Soleil');
  const moon = findPlanet(planets, 'Lune');
  const asc = findPlanet(planets, 'Ascendant');
  if (sun) {
    const s = signOf(sun.sign);
    out.push({
      key: 'Soleil',
      title: `Votre Soleil en ${s.name}`,
      text: planetSentence(
        sun,
        `Le Soleil décrit ${FUNCTIONS.Soleil}. En ${s.name}, vous vous construisez à travers ${s.keywords}.`
      ),
    });
  }
  if (moon) {
    const s = signOf(moon.sign);
    out.push({
      key: 'Lune',
      title: `Votre Lune en ${s.name}`,
      text: planetSentence(
        moon,
        `La Lune dit ce dont vous avez besoin pour vous sentir en sécurité. En ${s.name}, vous vous nourrissez de ${s.keywords}.`
      ),
    });
  }
  if (asc) {
    const s = signOf(asc.sign);
    out.push({
      key: 'Ascendant',
      title: `Votre Ascendant ${s.name}`,
      text: `L’Ascendant colore votre premier contact avec le monde et la manière dont les autres vous perçoivent. En ${s.name}, vous abordez la vie avec ${s.keywords}.`,
    });
  }
  ['Mercure', 'Venus', 'Mars'].forEach((name) => {
    const p = findPlanet(planets, name);
    if (!p) return;
    const s = signOf(p.sign);
    out.push({
      key: name,
      title: `${planetLabel(name)} en ${s.name}`,
      text: planetSentence(p, `${capitalize(planetLabel(name))} représente ${FUNCTIONS[name]}. En ${s.name}, cela passe par ${s.keywords}.`),
    });
  });
  return out;
}

/** Les aspects les plus marquants, expliqués. */
export function buildMajorAspects(aspects = [], sephirahNameByPlanet = {}, points = [], limit = 7) {
  const seen = new Set();
  return aspects
    .filter((a) => ASPECT_TEXT[a.aspect] && !EXCLUDED.has(a.p1) && !EXCLUDED.has(a.p2))
    .filter((a) => FUNCTIONS[a.p1] && FUNCTIONS[a.p2])
    .filter((a) => !(SLOW.has(a.p1) && SLOW.has(a.p2)))
    .filter((a) => !(ANGLES.has(a.p1) && ANGLES.has(a.p2)))
    .map((a) => {
      const tight = Number.isFinite(a.orb) ? Math.max(0, 1 - a.orb / (MAX_ORB[a.aspect] || 8)) : 0.3;
      const weight = (WEIGHTS[a.p1] || 1) + (WEIGHTS[a.p2] || 1);
      return { ...a, importance: weight * (0.4 + tight) };
    })
    .sort((x, y) => y.importance - x.importance)
    .filter((a) => {
      const key = [a.p1, a.p2].sort().join('-');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .reduce(
      (acc, a, _i, all) => {
        // Au moins trois aspects de tension quand le thème en compte.
        if (acc.length >= limit) return acc;
        const hardInAll = all.filter((x) => ASPECT_TEXT[x.aspect].tone === 'hard').length;
        const hardTaken = acc.filter((x) => ASPECT_TEXT[x.aspect].tone === 'hard').length;
        const hardNeeded = Math.min(3, hardInAll) - hardTaken;
        const slotsLeft = limit - acc.length;
        if (ASPECT_TEXT[a.aspect].tone !== 'hard' && hardNeeded >= slotsLeft) return acc;
        return [...acc, a];
      },
      []
    )
    .map((a) => {
      const t = ASPECT_TEXT[a.aspect];
      const dissociated = isDissociated(a.aspect, findPlanet(points, a.p1), findPlanet(points, a.p2));
      const s1 = sephirahNameByPlanet[a.p1];
      const s2 = sephirahNameByPlanet[a.p2];
      return {
        key: `${a.p1}-${a.p2}-${a.aspect}`,
        p1: a.p1,
        p2: a.p2,
        aspect: a.aspect,
        label: t.label,
        glyph: t.glyph,
        tone: t.tone,
        orb: orbLabel(a.orb),
        title: `${planetLabel(a.p1)} ${t.label.toLowerCase()} ${planetLabel(a.p2)}`,
        text: `${capitalize(articled(a.p1))} (${FUNCTIONS[a.p1]}) et ${articled(a.p2)} (${FUNCTIONS[a.p2]}) ${t.effect}.`,
        advice: t.advice,
        dissociated,
        dissociatedNote: dissociated
          ? 'Aspect dissocié : l’angle est juste, mais les deux signes ne se correspondent pas. Sa couleur est plus discrète.'
          : '',
        tree: s1 && s2 && s1 !== s2 ? `Sur l’Arbre de Vie, cet aspect relie ${s1} et ${s2}.` : '',
      };
    });
}

export function buildNatalDescription(analysis, reading) {
  if (!analysis) return null;
  const nameById = Object.fromEntries((reading?.chapters || []).map((c) => [c.id, c.name]));
  const sephirahNameByPlanet = Object.fromEntries(
    Object.entries(reading?.sephirahIdByPlanet || {}).map(([planet, id]) => [planet, nameById[id]])
  );
  return {
    portrait: buildPortrait(analysis.planets || []),
    aspects: buildMajorAspects(analysis.aspects || [], sephirahNameByPlanet, [
      ...(analysis.planets || []),
      ...(analysis.points || []),
    ]),
    hasAspectData: Array.isArray(analysis.aspects) && analysis.aspects.length > 0,
  };
}
