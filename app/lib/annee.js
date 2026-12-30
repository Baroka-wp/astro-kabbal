// L'année posée sur l'arbre de naissance : les planètes de l'année, les maisons qu'elles traversent, les points qu'elles touchent.
import { SIGNES, SPHERES, SPHERE_DU_SIGNE, MAITRE, longitude, sphereDe, maisonDe, norm, ecart } from './ciel.js';
import { anniversaire, plusJours, art, liste, occupants, colonnes } from './lecture.js';
import { DOMAINES, CARTES, TEMPS, MOIS_SPHERE, MOIS_MAISON } from './textes-annee.js';
const LENTES = ['Jupiter', 'Saturne', 'Uranus', 'Neptune', 'Pluton'];
const cache = new Map();
function ciel(annee) {
  if (cache.has(annee)) return cache.get(annee);
  const jours = [];
  for (let t = Date.UTC(annee, 0, 1, 12); new Date(t).getUTCFullYear() === annee; t += 864e5) {
    const d = new Date(t), l = { date: d.toISOString().slice(0, 10) };
    for (const p of [...LENTES, 'Mars', 'Soleil']) l[p] = longitude(p, d);
    jours.push(l);
  }
  if (cache.size > 4) cache.delete(cache.keys().next().value);
  cache.set(annee, jours); return jours;
}
const jm = (iso) => { const s = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)); return s.replace(/^1 /, '1er '); };
const maitreDe = (lon) => MAITRE[SPHERE_DU_SIGNE[Math.floor(norm(lon) / 30)]];
const CFG = { identite: { m: [1], p: [] }, argent: { m: [2, 8], p: [] }, relations: { m: [7], p: ['Vénus'] }, profession: { m: [10], p: [] }, sante: { m: [6], p: [] }, energie: { m: [5], p: ['Soleil'] } };
const VERBES = { conjonction: ['rejoint', 3], carré: ['bouscule', 2.4], opposition: ['fait face à', 2.4], trigone: ['soutient', 1.5], sextile: ['aide', 1.1] };
const ANGLES = [[0, 'conjonction'], [60, 'sextile'], [90, 'carré'], [120, 'trigone'], [180, 'opposition']];

// Les séjours d'une planète dans les maisons données : [{maison, debut, fin, jours}]
function sejours(jours, p, pointes, maisons) {
  const out = []; let cur = null;
  jours.forEach((j) => {
    const h = maisonDe(j[p], pointes);
    if (cur && cur.maison === h) { cur.fin = j.date; cur.jours++; } else { cur = { planete: p, maison: h, debut: j.date, fin: j.date, jours: 1 }; out.push(cur); }
  });
  return out.filter((s) => maisons.includes(s.maison) && s.jours > 6);
}
function exacts(jours, p, lon) {
  const out = [];
  for (const [a, nom] of ANGLES) for (const s of a % 180 ? [a, -a] : [a]) for (let i = 1; i < jours.length; i++) {
    const x = ecart(jours[i - 1][p], lon + s), y = ecart(jours[i][p], lon + s);
    if (x * y <= 0 && Math.abs(x) < 10) out.push({ planete: p, aspect: nom, date: jours[i].date });
  }
  return out;
}
// Le mouvement d'un domaine, mois par mois. Une influence vous porte (Jupiter, Soleil, trigone, sextile) ou demande un effort (les autres).
// Uranus, Neptune et Pluton restent des années dans une maison : leur présence compte peu, leurs aspects à moins de trois degrés comptent pleinement. La seconde maison d'un domaine compte pour moitié.
function mouvement(t, jours, cfg, points) {
  const m = Array.from({ length: 12 }, () => ({ porte: 0, effort: 0, n: 0 })), natal = [...points].map((n) => t.planetes.find((x) => x.nom === n).lon);
  for (const j of jours) {
    const c = m[Number(j.date.slice(5, 7)) - 1]; c.n++;
    for (const p of [...LENTES, 'Mars', 'Soleil']) { const h = cfg.m.indexOf(maisonDe(j[p], t.pointes)); if (h >= 0) c[p === 'Jupiter' || p === 'Soleil' ? 'porte' : 'effort'] += ({ Jupiter: 2.4, Saturne: 1.6, Mars: 1.3, Soleil: 1.3 }[p] || 0.6) / (h + 1); }
    for (const p of LENTES) for (const lon of natal) for (const [a, nom] of ANGLES) { const o = Math.abs(Math.abs(ecart(j[p], lon)) - a); if (o < 3) c[nom === 'trigone' || nom === 'sextile' || (nom === 'conjonction' && p === 'Jupiter') ? 'porte' : 'effort'] += VERBES[nom][1] * (1 - o / 3); }
  }
  return m.map(({ porte, effort, n }) => ({ porte: Math.round((porte / n) * 100) / 100, effort: Math.round((effort / n) * 100) / 100 }));
}
export function domaine(t, annee, id) {
  const jours = ciel(annee), cfg = CFG[id], points = new Set(cfg.p), dernier = jours[jours.length - 1].date;
  points.add(maitreDe(t.pointes[cfg.m[0]]));
  const poids = Object.fromEntries(LENTES.map((p) => [p, 0])), moments = [];
  for (const p of LENTES) {
    for (const s of sejours(jours, p, t.pointes, cfg.m)) {
      poids[p] += (p === 'Jupiter' || p === 'Saturne' ? 3.2 : 2.4) * Math.min(1, s.jours / 150);
      const tout = s.debut === jours[0].date && s.fin === dernier;
      moments.push({ date: s.debut, quand: tout ? 'Toute l’année' : s.debut === jours[0].date ? `Jusqu’au ${jm(s.fin)}` : s.fin === dernier ? `Dès le ${jm(s.debut)}` : `Du ${jm(s.debut)} au ${jm(s.fin)}`, texte: `${p} traverse ${MOIS_MAISON[s.maison - 1]}.`, f: 3 });
    }
    for (const n of points) for (const e of exacts(jours, p, t.planetes.find((x) => x.nom === n).lon)) {
      const [verbe, w] = VERBES[e.aspect]; poids[p] += w * 0.6;
      const cible = `votre ${n} de naissance`;
      moments.push({ date: e.date, quand: `Vers le ${jm(e.date)}`, texte: `${p} ${verbe} ${cible}.`, f: w });
    }
  }
  for (const s of sejours(jours, 'Mars', t.pointes, cfg.m).slice(0, 1)) if (s.jours < 200) moments.push({ date: s.debut, quand: `Du ${jm(s.debut)} au ${jm(s.fin)}`, texte: 'Mars passe : l’énergie monte, les tensions aussi.', f: 1.3 });
  const vus = new Set(), [x] = moments.length < 2 ? sejours(jours, 'Soleil', t.pointes, cfg.m) : [];
  if (x) moments.push({ date: x.debut, quand: `Du ${jm(x.debut)} au ${jm(x.fin)}`, texte: `Le Soleil éclaire ${MOIS_MAISON[x.maison - 1]} : le bon moment pour agir.`, f: 1 });
  const choix = moments.sort((a, b) => b.f - a.f).filter((m) => !vus.has(m.texte) && vus.add(m.texte)).slice(0, 4).sort((a, b) => a.date.localeCompare(b.date)).map(({ quand, texte }) => ({ quand, texte }));
  const signifiant = [...points][0];
  return { id, poids, mois: mouvement(t, jours, cfg, points), moments: choix, signifiant, sphere: t.planetes.find((x) => x.nom === signifiant).sphere };
}
export const quatreTemps = (naissance, annee) => {
  const a = anniversaire(naissance, annee), b = anniversaire(naissance, annee + 1), n = Math.round((Date.parse(b) - Date.parse(a)) / 864e5), q = [0, 1, 2, 3, 4].map((i) => plusJours(a, Math.round((n * i) / 4)));
  return TEMPS.map(([nom, lettre, court, long], i) => ({ nom, lettre, debut: q[i], fin: plusJours(q[i + 1], -1), dates: `${jm(q[i])} au ${jm(plusJours(q[i + 1], -1))}${i === 3 ? ` ${annee + 1}` : ''}`, court, long }));
};
// Les sphères touchées par les planètes lentes, mois par mois confondus.
export function arbreAnnee(annee) {
  const jours = ciel(annee), o = Object.fromEntries(SPHERES.map((s) => [s, []]));
  for (const p of LENTES) for (const s of new Set(jours.map((j) => sphereDe(j[p])))) if (jours.filter((j) => sphereDe(j[p]) === s).length > 20) o[s].push(p);
  return o;
}
export function anneeDe(t, naissance, annee, complet) {
  const o = arbreAnnee(annee), natal = occupants(t), jours = ciel(annee);
  const ids = Object.keys(DOMAINES), brut = ids.map((id) => domaine(t, annee, id)), pris = {};
  const domaines = brut.map((d) => {
    const [p] = Object.entries(d.poids).map(([k, v]) => [k, v * (0.55 ** (pris[k] || 0))]).sort((a, b) => b[1] - a[1])[0];
    pris[p] = (pris[p] || 0) + 1;
    const [nom, sous] = DOMAINES[d.id], c = CARTES[p][d.id], lieu = jours.map((j) => sphereDe(j[p]))[Math.floor(jours.length / 2)];
    const base = { id: d.id, nom, sous, sphere: d.sphere, titre: c.titre, complet: !!complet };
    return complet ? { ...base, planete: p, planeteSphere: lieu, texte: c.texte, geste: c.geste, evite: c.evite, moments: d.moments, mois: d.mois } : { id: d.id, nom, sous, sphere: d.sphere };
  });
  const reveil = SPHERES.filter((s) => o[s].length && !natal[s].length && MAITRE[s]), charge = SPHERES.filter((s) => o[s].length && natal[s].length > 1);
  const titre = reveil.length > 1 ? 'Des sphères au repos s’allument' : reveil.length ? `${reveil[0]} s’allume` : charge.length ? `${charge[0]} est au centre de l’année` : 'Votre arbre change de rythme';
  const resume = reveil.length ? `${liste(reveil.map((s) => `${liste(o[s])} sur ${s}`))} : l’année réveille ce qui dormait chez vous.` : charge.length ? `${liste(o[charge[0]])} s’ajoute${o[charge[0]].length > 1 ? 'nt' : ''} à vos planètes sur ${charge[0]} : avancez une chose à la fois.` : 'Les planètes lentes touchent des sphères déjà vivantes chez vous.';
  const base = { annee, complet: !!complet, titre, resume, arbre: o, domaines, sansHeure: t.sansHeure };
  if (!complet) return base;
  return {
    ...base, temps: quatreTemps(naissance, annee),
    mois: Array.from({ length: 12 }, (_, i) => {
      const du = jours.filter((j) => Number(j.date.slice(5, 7)) === i + 1), mid = du[14], s = sphereDe(mid.Soleil), h = maisonDe(mid.Soleil, t.pointes);
      const passages = [];
      for (const p of [...LENTES, 'Mars']) if (Math.floor(du[0][p] / 30) !== Math.floor(du[du.length - 1][p] / 30)) passages.push(`${p} entre en ${SIGNES[Math.floor(du[du.length - 1][p] / 30)]}, sur ${sphereDe(du[du.length - 1][p])}`);
      return { nom: new Intl.DateTimeFormat('fr-FR', { month: 'long', timeZone: 'UTC' }).format(new Date(`${mid.date}T00:00:00Z`)), sphere: s, conseil: MOIS_SPHERE[s], terrain: MOIS_MAISON[h - 1], passages };
    }),
  };
}
export { art, colonnes };
