/**
 * Modèle de lecture astro-kabbalistique, dédupliqué.
 *
 * Une seule fonction assemble ce que la page « Mon thème » et le PDF affichent,
 * pour que chaque texte n'apparaisse qu'une fois :
 *  - les textes « aller / retour » identiques ne sont gardés qu'une fois ;
 *  - le blocage d'une sphère vient d'une seule source (la liste « Quand X est bloqué ») ;
 *  - chaque aspect est lu dans le chapitre de la sphère qu'il touche, jamais en double.
 */
import sephirothData from '../data/sephirothData.json';
import pathsData from '../data/pathsData.json';
import {
  getRichSephirahData,
  getRichAspectInterpretation,
} from './kabbalisticInterpreter';
import { getAngelRemedeEntry } from './angelRemedes';
import { genie } from './shemHaMephorash';
import { qliphahOf } from './tikkoun';
import {
  angelOfQuinary,
  angelOfDegree,
  computeDominants,
  findPlanet,
  levelOf,
  planetLabel,
  DIGNITY_LABELS,
  PLANET_THEMES,
  ASPECT_NATURES,
  aspectOf,
  signOf,
} from './astroFormat';

export const stripCitations = (text) =>
  text ? String(text).replace(/\s*\[citation:[^\]]+\]/g, '').trim() : '';

/** Texte directionnel → { main, alt } ; alt n'existe que s'il diffère réellement. */
export const pickDirectionalOnce = (value) => {
  if (!value) return { main: '', alt: '' };
  if (typeof value === 'string') return { main: stripCitations(value), alt: '' };
  const desc = stripCitations(value.descending || '');
  const asc = stripCitations(value.ascending || '');
  if (!desc) return { main: asc, alt: '' };
  return { main: desc, alt: asc && asc !== desc ? asc : '' };
};

/** Sépare « essence » (1er paragraphe) et la liste « Quand X est bloqué ». */
export const splitSignification = (text) => {
  if (!text) return { essence: '', blockedSigns: [] };
  const [head, ...rest] = String(text).split(/\n\s*Quand [^\n]*bloqu[ée]e?\s*:?\s*\n/i);
  const tail = rest.join('\n');
  const blockedSigns = tail
    .split('\n')
    .map((line) => line.replace(/^\s*-\s*/, '').trim())
    .filter(Boolean);
  return { essence: head.trim(), blockedSigns };
};

const HOUSE_NOTES = {
  6: 'maison 6, celle du labeur et de la santé',
  8: 'maison 8, celle des crises et des mues',
  12: 'maison 12, celle de l’épreuve cachée',
};

const describeFactors = (planet) => {
  if (!planet?.factors) return [];
  const out = [];
  const count = (planet.hard_aspect_links || []).length;
  if (planet.factors.aspect_hard?.active && count) {
    out.push(`${count} aspect${count > 1 ? 's' : ''} difficile${count > 1 ? 's' : ''}`);
  }
  if (planet.factors.weak_dignity?.active) {
    out.push(`dignité affaiblie (${DIGNITY_LABELS[planet.dignity_status] || planet.dignity_status})`);
  }
  if (planet.factors.difficult_house?.active) {
    out.push(HOUSE_NOTES[planet.house] || `maison ${planet.house}`);
  }
  return out;
};

const angelKey = (name) =>
  String(name || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z]/g, '')
    .replace(/h/g, '');

/**
 * Génie réparateur d'un aspect (règle Kabaleb) : le génie du Shem ha-Mephorash qui régit
 * les 5° où se trouve la planète en aspect. Le psaume et le rituel répertoriés ne sont
 * repris que si ce génie est bien celui de la fiche de correspondance.
 */
const repairGenie = (otherPlanet, dataAngel) => {
  const q = otherPlanet ? angelOfQuinary(otherPlanet) : null;
  if (!q) return dataAngel || null;
  const same = dataAngel && angelKey(dataAngel.nom) === angelKey(q.name);
  return {
    nom: q.name,
    number: q.number,
    hebrew: genie(q.number)?.hebrew || '',
    degres: q.range,
    psaume: same ? dataAngel.psaume : null,
    sentier: same ? dataAngel.sentier : null,
    rituel: same ? dataAngel.rituel : null,
  };
};

export const buildAspectReading = (sephirahName, link, planets = []) => {
  const rich = getRichAspectInterpretation({
    sephirahName,
    aspect: link.aspect,
    otherPlanet: link.target_planet,
  });
  const angelEntry = getAngelRemedeEntry({
    sephirahName,
    aspect: link.aspect,
    otherPlanet: link.target_planet,
  });
  const asp = aspectOf(link.aspect);
  const theme = PLANET_THEMES[link.target_planet];
  const fallbackText = rich
    ? ''
    : `${sephirahName} reçoit un${asp.label === 'Opposition' ? 'e' : ''} ${asp.label.toLowerCase()} de ${planetLabel(
        link.target_planet
      )}${theme ? ` (${theme})` : ''} : ${ASPECT_NATURES[link.aspect] || 'une tension'}. Les signes de blocage de la sphère s’en trouvent réveillés, colorés par cette planète.`;
  return {
    key: `${link.aspect}-${link.target_planet}`,
    aspect: link.aspect,
    other: link.target_planet,
    otherLabel: planetLabel(link.target_planet),
    otherMeaning: theme || '',
    rich,
    fallbackText,
    angel: repairGenie(findPlanet(planets, link.target_planet), angelEntry?.ange_remede),
  };
};

const uniqueLinks = (links = []) => {
  const seen = new Set();
  return links.filter((link) => {
    const key = `${link.aspect}-${link.target_planet}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const connectedPathsOf = (sephirahId) =>
  (pathsData?.paths || []).filter(
    (p) => p?.connections?.from_number === sephirahId || p?.connections?.to_number === sephirahId
  );

export const buildChapter = (sephirah, score, planets) => {
  const planet = score ? findPlanet(planets, score.primary_planet) : null;
  const isTense = Boolean(
    score && (score.has_hard_aspects || score.weak_dignity || ['modere', 'eleve'].includes(score.level))
  );
  const baseLevel = levelOf(score?.level);
  const level = isTense && baseLevel.tone === 'low' ? { label: 'Tension légère', tone: 'mid' } : baseLevel;
  const { essence, blockedSigns } = splitSignification(getRichSephirahData(sephirah.name)?.signification);

  return {
    id: sephirah.id,
    name: sephirah.name,
    hebrew: sephirah.hebrew,
    meaning: sephirah.meaning,
    pillar: sephirah.pillar,
    keywords: sephirah.keywords || [],
    title: sephirah?.titles?.sefer_yetzirah || '',
    angel: sephirah.angel || null,
    direction: {
      descending: stripCitations(sephirah?.direction_experience?.descending),
      ascending: stripCitations(sephirah?.direction_experience?.ascending),
    },
    score: score?.score ?? null,
    levelKey: score?.level || null,
    level,
    isTense,
    planet,
    planetName: score?.primary_planet || null,
    planetSymbol: score?.planet_symbol || '',
    secondaryPlanet: score?.secondary_planet || null,
    factors: describeFactors(planet),
    essence,
    blockedSigns,
    aspects: uniqueLinks(planet?.hard_aspect_links).map((link) => buildAspectReading(sephirah.name, link, planets)),
    practice: {
      meditation: pickDirectionalOnce(sephirah.meditation),
      message: pickDirectionalOnce(sephirah.angel_message),
      integration: pickDirectionalOnce(sephirah.integration),
    },
    shadow: (() => {
      const q = qliphahOf(sephirah.id);
      return {
        demon: q?.name || '',
        meaning: q?.translation || '',
        shadow: q?.mechanism || '',
        source: q?.source || '',
      };
    })(),
    paths: connectedPathsOf(sephirah.id),
  };
};

/** Aspects difficiles entre deux sphères, une seule entrée par paire. */
export function buildAspectFlows(analysis) {
  if (!analysis) return [];
  const planets = analysis?.planets || [];
  const scores = analysis?.sephiroth_scores || [];
  const sephirahByPlanet = Object.fromEntries(scores.map((s) => [s.primary_planet, s.sephirah_id]));
  const nameById = Object.fromEntries(scores.map((s) => [s.sephirah_id, s.sephirah_name]));

  const seen = new Set();
  const flows = [];
  planets.forEach((planet) => {
    const fromId = sephirahByPlanet[planet.name];
    if (!fromId) return;
    (planet.hard_aspect_links || []).forEach((link) => {
      const toId = sephirahByPlanet[link.target_planet];
      if (!toId || toId === fromId) return;
      const key = `${[fromId, toId].sort((a, b) => a - b).join('-')}-${link.aspect}`;
      if (seen.has(key)) return;
      seen.add(key);
      flows.push({
        key,
        fromId,
        toId,
        aspect: link.aspect,
        fromPlanet: planet.name,
        toPlanet: link.target_planet,
        fromSephirahName: nameById[fromId] || '',
        toSephirahName: nameById[toId] || '',
      });
    });
  });
  return flows;
}

export function buildReading(analysis) {
  if (!analysis) return null;
  const planets = analysis.planets || [];
  const scores = analysis.sephiroth_scores || [];
  const scoreById = Object.fromEntries(scores.map((s) => [s.sephirah_id, s]));
  const sephirahIdByPlanet = Object.fromEntries(scores.map((s) => [s.primary_planet, s.sephirah_id]));
  const sephiroth = sephirothData?.sephiroth || [];

  const chapters = sephiroth.map((s) => buildChapter(s, scoreById[s.id], planets));
  const byCharge = [...chapters].sort((a, b) => (b.score || 0) - (a.score || 0) || a.id - b.id);

  const chapterById = Object.fromEntries(chapters.map((c) => [c.id, c]));
  const bigThree = ['Soleil', 'Lune', 'Ascendant'].map((name) => {
    const planet = findPlanet(planets, name);
    const sephirahId = sephirahIdByPlanet[name];
    return { name, planet, sephirah: sephirahId ? chapterById[sephirahId] : null };
  });

  const angels = planets.map((planet) => ({
    planet,
    quinary: angelOfQuinary(planet),
    degree: angelOfDegree(planet),
    sephirah: sephirahIdByPlanet[planet.name] ? chapterById[sephirahIdByPlanet[planet.name]] : null,
  }));

  return {
    profile: analysis.profile || {},
    planets,
    bigThree,
    dominants: computeDominants(planets),
    chapters,
    tense: byCharge.filter((c) => c.isTense),
    supports: byCharge.filter((c) => !c.isTense),
    flows: buildAspectFlows(analysis),
    angels,
    sephirahIdByPlanet,
  };
}

const joinFr = (items) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`;

/** Synthèse en 2 ou 3 paragraphes (gras en **markdown**), partagée par la page et le PDF. */
export function buildSynthesis(reading) {
  if (!reading) return [];
  const [sun, moon, asc] = reading.bigThree;
  const signName = (p) => signOf(p?.sign).name;
  const { topElement, topMode } = reading.dominants;
  const out = [];
  out.push(
    `Votre Soleil en ${signName(sun.planet)}, votre Lune en ${signName(moon.planet)}${
      asc.planet ? ` et votre Ascendant ${signName(asc.planet)}` : ''
    } dessinent un tempérament à dominante **${topElement}**, de mode **${(topMode || '').toLowerCase()}**.`
  );
  const n = reading.tense.length;
  if (n > 0) {
    const top = reading.tense[0];
    const topSign = top.planet ? ` en ${signName(top.planet)}` : '';
    out.push(
      `Sur l’Arbre de Vie, **${n} sphère${n > 1 ? 's' : ''} sur dix** demande${n > 1 ? 'nt' : ''} une attention particulière. La plus sollicitée est **${top.name}, ${top.meaning.toLowerCase()}**${
        top.planetName ? `, portée par ${planetLabel(top.planetName)}${topSign}` : ''
      }.`
    );
  } else {
    out.push('Votre Arbre se lit comme un ensemble fluide : aucune sphère ne concentre de tension marquée.');
  }
  if (reading.supports.length > 0) {
    out.push(
      `Vos appuis : ${joinFr(reading.supports.map((c) => c.name))}. Ce sont les passages où l’énergie circule librement, sur lesquels vous pouvez vous reposer.`
    );
  }
  return out;
}
