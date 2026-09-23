/**
 * Les 72 génies du Shem ha-Mephorash répartis sur l'Arbre de Vie
 * (astrologie kabbalistique, école Kabaleb) :
 * chaque Sephirah, de Kether à Yesod, gouverne un chœur de huit génies ;
 * chaque génie régit 5° du zodiaque à partir de 0° Bélier.
 * Malkuth n'a pas de chœur : elle reçoit l'influx des neuf autres.
 */
import shem72 from '../data/shem72.json';
import { angelOfQuinary } from './astroFormat';

/** Source vérifiée : data/shem72.json (noms tirés d'Exode 14:19-21). */
export const SHEM_72 = shem72.genies;

export const CHOIRS = {
  1: { choir: 'Séraphins', first: 1 },
  2: { choir: 'Chérubins', first: 9 },
  3: { choir: 'Trônes', first: 17 },
  4: { choir: 'Dominations', first: 25 },
  5: { choir: 'Puissances', first: 33 },
  6: { choir: 'Vertus', first: 41 },
  7: { choir: 'Principautés', first: 49 },
  8: { choir: 'Archanges', first: 57 },
  9: { choir: 'Anges', first: 65 },
};

/** Tranche zodiacale régie par le génie n (1 à 72). */
export const genieRange = (n) => {
  const z = SHEM_72[n - 1]?.zodiaque;
  return z ? `${z.de}°–${z.a}° ${z.signe}` : '';
};

export const genie = (n) => {
  const g = SHEM_72[n - 1];
  if (!g) return null;
  const psalm = g.tradition?.psaume;
  return {
    number: n,
    name: g.nom,
    hebrew: g.nom_hebreu,
    range: genieRange(n),
    psalm: psalm?.statut === 'verifie' || psalm?.statut === 'source_unique' ? psalm.reference : null,
    psalmStatus: psalm?.statut || null,
    virtues: g.tradition?.attributs || null,
  };
};

/** Les six génies qui régissent un signe (30° = 6 × 5°). */
export const geniesOfSign = (signName) =>
  SHEM_72.filter((g) => g.zodiaque.signe === signName).map((g) => genie(g.numero));

/** Numéro de Sephirah (1 à 9) dont le chœur contient le génie n. */
export const sephirahOfGenie = (n) => Math.min(9, Math.floor((n - 1) / 8) + 1);

/** Les huit génies du chœur d'une Sephirah ; tableau vide pour Malkuth. */
export const choirGenies = (sephirahId) => {
  const c = CHOIRS[sephirahId];
  if (!c) return [];
  return Array.from({ length: 8 }, (_, i) => genie(c.first + i));
};

/**
 * Génies du chœur activés par les planètes du thème :
 * une planète active le génie qui régit son degré.
 */
export const activatedGenies = (sephirahId, planets = []) => {
  const c = CHOIRS[sephirahId];
  if (!c) return {};
  const out = {};
  planets.forEach((planet) => {
    const q = angelOfQuinary(planet);
    if (q && q.number >= c.first && q.number < c.first + 8) {
      (out[q.number] = out[q.number] || []).push(planet.name);
    }
  });
  return out;
};
