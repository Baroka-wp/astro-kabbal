// Compose la lecture d'un arbre. Une sphère fermée ne sort jamais avec son texte.
import { SPHERES, MAITRE, COLONNE, SIGNES, longitude, norm, ecart } from './ciel.js';
import { SIGNS, HOUSES, POINTS, ASPECTS, SPHERES as FOND, DIGNITIES, ANGES, ROUND_TEXT, PASSAGE_TEXT } from './textes.js';
import { ETAPES } from './anges-jour.js';
import { SPHERE, PLANETE_SUR, ASCENDANT, COLONNES } from './textes-arbre.js';
import { VIE } from './textes-vie.js';

export const liste = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} et ${a[a.length - 1]}`);
export const de = (s) => (/^[aeiouyéèêâîôûhAEIOUYÉÈÊÂÎÔÛH]/.test(s) ? `d’${s}` : `de ${s}`);
export const art = (p) => ({ Soleil: 'le Soleil', Lune: 'la Lune' }[p] || p);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const manieres = Object.fromEntries(SIGNS);
const DOMICILE = { Soleil: ['Lion'], Lune: ['Cancer'], Mercure: ['Gémeaux', 'Vierge'], Vénus: ['Taureau', 'Balance'], Mars: ['Bélier', 'Scorpion'], Jupiter: ['Sagittaire', 'Poissons'], Saturne: ['Capricorne', 'Verseau'] };
const EXALT = { Soleil: 'Bélier', Lune: 'Taureau', Mercure: 'Vierge', Vénus: 'Poissons', Mars: 'Capricorne', Jupiter: 'Cancer', Saturne: 'Balance' };
const oppose = (s) => SIGNES[(SIGNES.indexOf(s) + 6) % 12];
export function dignite(p, signe) {
  if (!DOMICILE[p]) return null;
  if (DOMICILE[p].includes(signe)) return 'domicile';
  if (EXALT[p] === signe) return 'exaltation';
  if (DOMICILE[p].includes(oppose(signe))) return 'exil';
  return EXALT[p] === oppose(signe) ? 'chute' : null;
}
export const ange = (n) => { const a = ANGES[n - 1]; return { n, nom: a.name.replace(' II', ''), he: a.heb, verset: a.verse, theme: a.theme, don: a.gift, question: a.question, message: a.sense, geste: a.work, signe: a.sign }; };
export const angeDuDegre = (lon) => ange(Math.floor(norm(lon) / 5) + 1);

export function occupants(t) {
  const o = Object.fromEntries(SPHERES.map((s) => [s, []]));
  for (const p of t.planetes) o[p.sphere].push(p);
  return o;
}
const DURS = new Set(['Soleil', 'Lune', 'Mercure', 'Vénus', 'Mars', 'Jupiter', 'Saturne']);
// La sphère à travailler : là où sa planète gouvernante est la plus éprouvée, et où les planètes posées sont en tension.
export function principale(t) {
  const o = occupants(t);
  const note = (s) => {
    const m = t.planetes.find((p) => p.nom === MAITRE[s]), d = dignite(m.nom, m.signe);
    const durs = (n) => t.aspects.filter((a) => a.a === n || a.b === n).length;
    let x = { exil: 3, chute: 2.5, domicile: -1.5, exaltation: -1 }[d] || 0;
    x += durs(m.nom) * 0.8;
    for (const p of o[s]) x += DURS.has(p.nom) ? 0.6 + durs(p.nom) * 0.35 : durs(p.nom) * 0.15;
    return x;
  };
  return Object.keys(MAITRE).map((s) => [s, note(s)]).sort((a, b) => b[1] - a[1])[0][0];
}
export function colonnes(t) {
  const n = { Rigueur: 0, Équilibre: 0, Miséricorde: 0 };
  for (const p of t.planetes) n[COLONNE[p.sphere]]++;
  const tri = Object.entries(n).sort((a, b) => b[1] - a[1]);
  const [titre, texte] = COLONNES[tri[0][1] === tri[1][1] ? 'partage' : tri[0][0]];
  return { compte: n, forte: tri[0][0], titre, texte };
}
const etat = (id, n) => (['Keter', 'Chokmah'].includes(id) ? 'Source' : id === 'Malkuth' ? 'Votre porte d’entrée' : n > 2 ? 'Très habitée' : n ? 'Habitée' : 'Au repos');

export function sphere(t, id, ouverte) {
  const o = occupants(t)[id], s = SPHERE[id], f = FOND[id], m = MAITRE[id] && t.planetes.find((p) => p.nom === MAITRE[id]);
  const ou = (p) => `en ${p.signe}${p.maison ? `, maison ${p.maison}` : ''}`;
  const base = {
    id, he: s.he, titre: s.titre, domaine: s.domaine, colonne: COLONNE[id], etat: etat(id, o.length), niveau: o.length > 2 ? 2 : o.length || id === 'Malkuth' ? 1 : 0, ouverte: !!ouverte,
    planetes: o.map((p) => ({ nom: p.nom, signe: p.signe, maison: p.maison })),
    habitee: id === 'Malkuth' ? (t.ascendant ? `Ascendant ${t.ascendant}` : 'Ascendant à préciser') : id === 'Keter' ? 'Aucune planète, pour personne' : id === 'Chokmah' ? `Sa planète, Uranus, est sur ${t.planetes[7].sphere}` : o.length ? `Habitée par ${liste(o.map((p) => art(p.nom)))}` : `Sa planète, ${art(m.nom)}, est sur ${m.sphere}`,
    phrase: id === 'Malkuth' ? (t.ascendant ? ASCENDANT[t.ascendant] : 'Ajoutez votre heure de naissance pour connaître votre porte d’entrée dans le monde.') : s.source || (o.length ? s.plein.replace('Beaucoup de votre ciel se pose ici : ', '') : s.repos),
  };
  base.phrase = cap(base.phrase);
  if (!ouverte) return base;
  const chezVous = id === 'Malkuth' ? base.phrase : s.source ? `${s.source} ${f.free}` : o.length > 2 ? s.plein : o.length ? `Cette sphère est vivante chez vous. Elle ${f.want}, et vos planètes lui donnent un visage précis.` : s.repos;
  const d = m && dignite(m.nom, m.signe);
  return {
    ...base, essence: f.essence, chezVous,
    habitants: o.map((p) => ({ nom: p.nom, ou: ou(p), texte: PLANETE_SUR[p.nom][id], detail: `${cap(art(p.nom))} porte ${POINTS[p.nom][2]}. Ici, cela s’exprime ${manieres[p.signe]}.${p.maison ? ` Le terrain : ${HOUSES[p.maison - 1]}.` : ''}` })),
    maitre: m ? { nom: m.nom, ou: ou(m), sphere: m.sphere, texte: m.sphere === id ? `${cap(art(m.nom))} est chez ${m.nom === 'Lune' ? 'elle' : 'lui'} : cette sphère s’appuie sur sa propre force.` : `${s.besoin} passe ${SPHERE[m.sphere].voie}.`, dignite: d ? DIGNITIES[d] : null }
      : id === 'Chokmah' ? (() => { const u = t.planetes[7]; return { nom: 'Uranus', ou: ou(u), sphere: u.sphere, texte: `Vos idées neuves passent ${SPHERE[u.sphere].voie}.`, dignite: null }; })() : null,
    vie: ['Travail et argent', 'Relations', 'Énergie'].map((titre, i) => ({ titre, texte: (VIE[id].r && !o.length ? VIE[id].r : VIE[id].h)[i] })),
    signes: f.signs, reparer: { titre: f.repair[0], texte: f.repair[1] }, pratique: { texte: f.act, jours: f.days, etapes: ETAPES[id].map(([jour, texte]) => ({ jour, texte })) }, meditation: f.meditation, psaume: { ref: f.psalm[0], sens: f.psalm[1] },
  };
}
export function tensions(t, max = 6) {
  const rang = (n) => ['Soleil', 'Lune', 'Mercure', 'Vénus', 'Mars', 'Jupiter', 'Saturne', 'Uranus', 'Neptune', 'Pluton'].indexOf(n);
  return t.aspects.filter((x) => rang(x.a) < 5).sort((x, y) => rang(x.a) - rang(y.a) || rang(x.b) - rang(y.b)).slice(0, max).map((x, i) => {
    const b = t.planetes.find((p) => p.nom === x.b), a = t.planetes.find((p) => p.nom === x.a), v = ASPECTS[x.nom].variants;
    return { a: x.a, b: x.b, nom: ASPECTS[x.nom].name, spheres: [a.sphere, b.sphere], titre: `${cap(art(x.a))} face à ${art(x.b)}`, texte: `D’un côté, ${POINTS[x.a][2]}. De l’autre, ${POINTS[x.b][2]}. ${v[i % v.length]}`, ange: angeDuDegre(b.lon) };
  });
}
// tout : un membre lit l'analyse entière. Avant l'inscription, seule la sphère à travailler est lisible.
export function lecture(t, tout) {
  const p = principale(t), c = colonnes(t);
  return {
    principale: { id: p, accroche: SPHERE[p].accroche, annonce: SPHERE[p].annonce },
    spheres: SPHERES.map((id) => sphere(t, id, tout || id === p)),
    colonnes: tout ? c : { compte: c.compte, forte: c.forte, titre: c.titre },
    tensions: tout ? tensions(t) : [], nbTensions: tensions(t).length, sansHeure: t.sansHeure, ascendant: t.ascendant,
    ciel: { asc: t.asc, planetes: t.planetes.map((x) => ({ nom: x.nom, lon: Math.round(x.lon * 100) / 100, signe: x.signe, sphere: x.sphere, maison: x.maison })) },
  };
}

// ---------- L'ange du jour ----------
// Le cycle part de l'anniversaire : un ange par jour, cinq tours de 72 jours, puis quelques jours de passage.
const J = 864e5, ms = (iso) => Date.parse(`${iso}T00:00:00Z`), iso = (t) => new Date(t).toISOString().slice(0, 10);
export function anniversaire(naissance, annee) {
  const [, m, d] = naissance.split('-').map(Number), bis = new Date(Date.UTC(annee, 1, 29)).getUTCMonth() === 1;
  return iso(Date.UTC(annee, m - 1, m === 2 && d === 29 && !bis ? 28 : d));
}
export function angeDuJour(naissance, date) {
  const y = Number(date.slice(0, 4)), debut = anniversaire(naissance, y) <= date ? anniversaire(naissance, y) : anniversaire(naissance, y - 1);
  const i = Math.round((ms(date) - ms(debut)) / J), tour = i < 360 ? ['Feu', 'Eau', 'Air', 'Terre', 'Quintessence'][Math.floor(i / 72)] : null;
  return { date, jour: i + 1, tour, tourTexte: tour ? ROUND_TEXT[tour] : PASSAGE_TEXT, ...ange((i % 72) + 1) };
}
export const plusJours = (date, n) => iso(ms(date) + n * J);
export { longitude, ecart };
