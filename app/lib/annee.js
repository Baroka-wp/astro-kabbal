// L'année posée sur l'arbre de naissance : les planètes de l'année, les maisons qu'elles traversent, les points qu'elles touchent.
import { SIGNES, SPHERES, SPHERE_DU_SIGNE, MAITRE, longitude, sphereDe, maisonDe, norm, ecart, lunaisons } from './ciel.js';
import { anniversaire, plusJours, art, liste, occupants, colonnes, angeDuDegre } from './lecture.js';
import { DOMAINES, CARTES, TEMPS, MOIS_SPHERE, MOIS_MAISON } from './textes-annee.js';
import { TERRAIN, SCENES, TOUCHE, MAISONS_ANNEE, MOIS_VIE, POSTURE, LUNES, ELEMENTS, LETTRES, PLAN, COTE, CROISE, CROISE_TEMPS, CROISE_ARBRE, QUESTIONS } from './textes-annee2.js';
import { POINTS } from './textes.js';
import { SPHERE } from './textes-arbre.js';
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
  jours.lunes = lunaisons(annee); cache.set(annee, jours); return jours;
}
const jm = (iso) => { const s = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)); return s.replace(/^1 /, '1er '); };
const maitreDe = (lon) => MAITRE[SPHERE_DU_SIGNE[Math.floor(norm(lon) / 30)]];
const CFG = { identite: { m: [1], p: [] }, argent: { m: [2, 8], p: [] }, relations: { m: [7], p: ['Vénus'] }, profession: { m: [10], p: [] }, sante: { m: [6], p: [] }, energie: { m: [5], p: ['Soleil'] } };
// Les planètes de naissance qui portent aussi chaque domaine, en plus de celle qui en garde la porte.
const APPUIS = { identite: 'Soleil', argent: 'Jupiter', relations: 'Lune', profession: 'Saturne', sante: 'Mars', energie: 'Vénus' };
const porteuse = (p, aspect) => aspect === 'trigone' || aspect === 'sextile' || (aspect === 'conjonction' && p === 'Jupiter');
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
function mouvement(t, jours, cfg, points, sources) {
  // Chaque influence est aussi rangée par sphère et par planète : on sait d'où elle vient, et quel mois.
  const ajoute = (c, k, j, p, v) => { c[k] += v; const l = ((sources[k][`${sphereDe(j[p])}>${p}`]) ||= Array(12).fill(0)); l[Number(j.date.slice(5, 7)) - 1] += v; };
  const m = Array.from({ length: 12 }, () => ({ porte: 0, effort: 0, n: 0 })), natal = [...points].map((n) => t.planetes.find((x) => x.nom === n).lon);
  for (const j of jours) {
    const c = m[Number(j.date.slice(5, 7)) - 1]; c.n++;
    for (const p of [...LENTES, 'Mars', 'Soleil']) { const h = cfg.m.indexOf(maisonDe(j[p], t.pointes)); if (h >= 0) ajoute(c, p === 'Jupiter' || p === 'Soleil' ? 'porte' : 'effort', j, p, ({ Jupiter: 2.4, Saturne: 1.6, Mars: 1.3, Soleil: 1.3 }[p] || 0.6) / (h + 1)); }
    for (const p of LENTES) for (const lon of natal) for (const [a, nom] of ANGLES) { const o = Math.abs(Math.abs(ecart(j[p], lon)) - a); if (o < 3) ajoute(c, porteuse(p, nom) ? 'porte' : 'effort', j, p, VERBES[nom][1] * (1 - o / 3)); }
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
  // Chaque rencontre de l'année, une seule fois, avec toutes ses dates (une planète lente repasse souvent deux ou trois fois).
  const large = new Set([...points, APPUIS[id]]), evenements = [];
  for (const p of LENTES) for (const n of large) {
    const par = {}; for (const e of exacts(jours, p, t.planetes.find((x) => x.nom === n).lon)) (par[e.aspect] ||= []).push(e.date);
    for (const [aspect, dates] of Object.entries(par)) { const porte = porteuse(p, aspect), [verbe, w] = VERBES[aspect]; evenements.push({ cle: `${p}-${aspect}-${n}`, planete: p, point: n, porte, dates, quand: dates.length === 1 ? `Vers le ${jm(dates[0])}` : `${['', '', 'Deux', 'Trois', 'Quatre'][dates.length] || dates.length} passages : ${liste(dates.map(jm))}`, titre: `${p} ${verbe} votre ${n}`, sens: POINTS[n][2], texte: TOUCHE[`${p}>${n}`][porte ? 0 : 1], ici: COTE[`${p}>${id}`][porte ? 0 : 1], w: w * dates.length }); }
  }
  evenements.sort((a, b) => a.dates[0].localeCompare(b.dates[0]));
  { const dits = new Set(); for (const e of evenements) if (dits.has(e.ici)) delete e.ici; else dits.add(e.ici); } // un conseil n'est dit qu'une fois par domaine
  const vus = new Set(), [x] = moments.length < 2 ? sejours(jours, 'Soleil', t.pointes, cfg.m) : [];
  if (x) moments.push({ date: x.debut, quand: `Du ${jm(x.debut)} au ${jm(x.fin)}`, texte: `Le Soleil éclaire ${MOIS_MAISON[x.maison - 1]} : le bon moment pour agir.`, f: 1 });
  const choix = moments.sort((a, b) => b.f - a.f).filter((m) => !vus.has(m.texte) && vus.add(m.texte)).slice(0, 4).sort((a, b) => a.date.localeCompare(b.date)).map(({ quand, texte }) => ({ quand, texte }));
  const signifiant = [...points][0];
  const sources = { porte: {}, effort: {} };
  return { id, poids, mois: mouvement(t, jours, cfg, large, sources), sources, evenements, moments: choix, signifiant, sphere: t.planetes.find((x) => x.nom === signifiant).sphere };
}
const MOIS = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat('fr-FR', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, i, 15))));
const enMois = (i) => (/^[ao]/.test(MOIS[i]) ? `d’${MOIS[i]}` : `de ${MOIS[i]}`);
const NB = ['', 'une planète', 'deux planètes', 'trois planètes', 'quatre planètes', 'cinq planètes', 'six planètes', 'sept planètes', 'huit planètes', 'neuf planètes', 'dix planètes'];
// Le terrain de naissance : le signe à l'entrée de la maison, les planètes qui y vivent, l'ange du degré.
function terrain(t, id, signifiant) {
  const h = CFG[id].m[0], lon = t.pointes[h], sphere = sphereDe(lon), la = t.sansHeure ? [] : t.planetes.filter((p) => maisonDe(p.lon, t.pointes) === h), g = angeDuDegre(t.planetes.find((x) => x.nom === signifiant).lon);
  return { signe: SIGNES[Math.floor(norm(lon) / 30)], sphere, force: TERRAIN[`${id}>${sphere}`][0], piege: TERRAIN[`${id}>${sphere}`][1], planetes: la.map((p) => ({ nom: p.nom, sens: POINTS[p.nom][2] })), ange: { nom: g.nom, he: g.he, theme: g.theme, don: g.don, question: g.question, planete: signifiant } };
}
const aide = (x) => x.porte - x.effort / 2;
// Le mois le plus exigeant et le mois le plus porteur : les mêmes dans les réponses et dans le plan.
const extremes = (mois) => { const dur = mois.reduce((m, x, i) => (x.effort > mois[m].effort ? i : m), 0); let bon = -1; mois.forEach((x, i) => { if (i !== dur && (bon < 0 || aide(x) > aide(mois[bon]))) bon = i; }); return [dur, bon]; };
// Les réponses du domaine : ses mois hauts et bas, et les sphères d'où viennent la force et l'effort, avec leurs mois.
function reponses(mois, sources) {
  const [dur, bon] = extremes(mois), max = mois[dur].effort, tri = (l) => l.sort((a, b) => a - b);
  const bas = max < 0.15 ? [] : tri([dur, ...mois.map((x, i) => [i, x.effort]).filter(([i, e]) => i !== dur && i !== bon && e >= Math.max(0.3, max * 0.6)).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0])]);
  const haut = tri([bon, ...mois.map((x, i) => [i, aide(x)]).filter(([i, v]) => i !== bon && !bas.includes(i) && v >= Math.max(0.3, aide(mois[bon]) * 0.5)).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0])]);
  const cause = (k, i) => { const [c, v] = Object.entries(sources[k]).map(([c, l]) => [c, l[i]]).sort((a, b) => b[1] - a[1])[0] || ['', 0]; return v / 30 >= 0.1 ? { sphere: c.split('>')[0], planete: c.split('>')[1] } : null; };
  const lieux = (k) => { const s = {}; for (const [c, l] of Object.entries(sources[k])) { const [id, p] = c.split('>'), x = (s[id] ||= { sphere: id, l: Array(12).fill(0), p: [] }); l.forEach((v, i) => { x.l[i] += v / 30; }); x.p.push([p, l.reduce((a, b) => a + b, 0)]); }
    const tous = Object.values(s).map((x) => ({ ...x, total: x.l.reduce((a, b) => a + b, 0) })).filter((x) => x.total >= 0.3).sort((a, b) => b.total - a.total);
    return tous.filter((x) => x.total >= tous[0].total * 0.3).slice(0, 3).map((x) => { const m = Math.max(...x.l), pt = Math.max(...x.p.map((y) => y[1])); return { sphere: x.sphere, planetes: x.p.filter((y) => y[1] >= pt * 0.3).sort((a, b) => b[1] - a[1]).map((y) => y[0]), mois: x.l.map((v, i) => [i, v]).filter(([, v]) => v >= m * 0.4).map((y) => y[0]) }; }); };
  return { haut, bas, causes: mois.map((_, i) => ({ porte: cause('porte', i), effort: cause('effort', i) })), forces: lieux('porte'), freins: lieux('effort') };
}
// Quatre pas datés, calés sur le mois le plus porteur et le mois le plus exigeant du domaine.
function planDe(id, mois, c) {
  const [dur, bon] = extremes(mois);
  const debut = Math.min(dur, bon), garde = { mois: dur, quand: `Au mois ${enMois(dur)}`, titre: 'Tenir', texte: mois[dur].effort < 0.15 ? 'Aucune forte pression cette année sur ce domaine. Profitez-en pour consolider.' : `C’est le mois où ce domaine vous demande le plus. À éviter : ${c.evite[0].toLowerCase()}${c.evite.slice(1)}` }, agir = { mois: bon, quand: `Au mois ${enMois(bon)}`, titre: 'Avancer', texte: `${mois[bon].porte > mois[bon].effort ? 'Le ciel vous porte ici.' : 'C’est votre fenêtre la plus légère.'} ${c.geste}` };
  return [{ mois: Math.max(0, debut - 1), quand: debut ? `Avant le mois ${enMois(debut)}` : 'Dès maintenant', titre: 'Préparer', texte: PLAN[id][0] }, ...[garde, agir].sort((a, b) => a.mois - b.mois), { mois: 11, quand: 'En décembre', titre: 'Mesurer', texte: PLAN[id][1] }];
}
// Où l'année s'ouvre (Jupiter) et où elle construit (Saturne), maison par maison.
function fil(t, jours) {
  const dernier = jours[jours.length - 1].date, un = (p, k) => { const par = {}; for (const s of sejours(jours, p, t.pointes, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])) (par[s.maison] ||= []).push(s); return Object.entries(par).map(([h, l]) => ({ planete: p, maison: +h, lieu: MOIS_MAISON[h - 1], debut: l[0].debut, jours: l.reduce((n, s) => n + s.jours, 0), quand: l.length === 1 && l[0].debut === jours[0].date && l[0].fin === dernier ? 'Toute l’année' : liste(l.map((s) => (s.debut === jours[0].date ? `jusqu’au ${jm(s.fin)}` : s.fin === dernier ? `dès le ${jm(s.debut)}` : `du ${jm(s.debut)} au ${jm(s.fin)}`))), texte: MAISONS_ANNEE[h][k] })).filter((x) => x.jours > 25).sort((a, b) => a.debut.localeCompare(b.debut)); };
  return { chance: un('Jupiter', 0), chantier: un('Saturne', 1) };
}
// Ce que chaque sphère vit cette année : ses visiteurs, vos planètes qui y habitent, et leur rencontre.
function spheresAnnee(t, o, jours) {
  const natal = occupants(t);
  return Object.fromEntries(SPHERES.map((s) => {
    const v = o[s], n = natal[s].map((p) => p.nom), d = (p) => { const l = jours.filter((j) => sphereDe(j[p]) === s); return l.length > jours.length - 8 ? `${p}, toute l’année` : `${p}, de ${MOIS[+l[0].date.slice(5, 7) - 1]} à ${MOIS[+l[l.length - 1].date.slice(5, 7) - 1]}`; };
    const texte = SPHERE[s].source && !v.length ? SPHERE[s].source : v.length && n.length ? `${liste(v)} ${v.length > 1 ? 'viennent' : 'vient'} chez ${n.length > 1 ? 'vos planètes' : 'votre planète'} de naissance : ${liste(n.map((x) => (x === 'Soleil' || x === 'Lune' ? art(x) : x)))}. Ce que vous connaissez déjà de vous-même prend ici de l’ampleur.` : v.length ? `Vous n’avez aucune planète de naissance sur ${s}. ${liste(v)} ${v.length > 1 ? 'y réveillent' : 'y réveille'} une force que vous utilisez peu.` : n.length ? `Aucun visiteur lent cette année. ${liste(n.map((x) => { const y = art(x); return y[0].toUpperCase() + y.slice(1); }))} y ${n.length > 1 ? 'restent' : 'reste'} votre appui stable : comptez dessus.` : 'Cette sphère se repose cette année. Laissez-la tranquille, elle reviendra.';
    return [s, { titre: SPHERE[s].titre, he: SPHERE[s].he, domaine: SPHERE[s].domaine, visiteurs: v.map(d), texte }];
  }));
}
function tempsRiches(t, naissance, annee, domaines) {
  const E = ['Feu', 'Eau', 'Air', 'Terre'], IDX = { Feu: 0, Terre: 1, Air: 2, Eau: 3 };
  return quatreTemps(naissance, annee).map((x, i) => {
    const mien = t.planetes.filter((p) => Math.floor(norm(p.lon) / 30) % 4 === IDX[E[i]]).map((p) => p.nom), n = mien.length, [he, sens, gestes, question] = LETTRES[i];
    const m = MOIS.map((_, k) => k).filter((k) => { const j = `${annee}-${String(k + 1).padStart(2, '0')}-15`; return j >= x.debut && j <= x.fin; });
    const fort = m.length ? domaines.map((d) => [d, m.reduce((s, k) => s + d.mois[k].porte + d.mois[k].effort, 0)]).sort((a, b) => b[1] - a[1])[0][0] : null;
    return { ...x, he, sens, element: E[i], natal: ELEMENTS[E[i]][n > 2 ? 2 : n ? 1 : 0].replace('{n}', `${NB[n]} de naissance (${liste(mien)})`), gestes, question, fort: fort && { id: fort.id, nom: fort.nom } };
  });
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
  const soleil = Array.from({ length: 12 }, (_, i) => maisonDe(jours.filter((j) => Number(j.date.slice(5, 7)) === i + 1)[14].Soleil, t.pointes));
  // Le domaine croisé avec chaque mois : la maison que le Soleil éclaire, les rencontres du mois et les lunes qui tombent dans ce domaine.
  const vers = (e, garder) => ({ quand: liste(e.dates.filter(garder).map(jm)), titre: e.titre, texte: e.texte, ...(e.ici ? { ici: e.ici } : {}), porte: e.porte });
  // Croisé avec les quatre temps. Un temps qui déborde sur l'année suivante n'est mesuré que sur ses mois de l'année lue.
  const croiserTemps = (d) => quatreTemps(naissance, annee).map((x, i) => {
    const [texte, geste] = CROISE_TEMPS[`${d.id}>${i}`], dedans = (j) => j >= x.debut && j <= x.fin, m = d.mois.filter((_, k) => dedans(`${annee}-${String(k + 1).padStart(2, '0')}-15`));
    return { texte, geste, ...(m.length ? { ton: m.reduce((s, y) => ({ porte: s.porte + y.porte / m.length, effort: s.effort + y.effort / m.length }), { porte: 0, effort: 0 }) } : {}), rencontres: d.evenements.filter((e) => e.dates.some(dedans)).map((e) => vers(e, dedans)) };
  });
  const croiser = (d) => soleil.map((h, i) => {
    const k = `${annee}-${String(i + 1).padStart(2, '0')}`, [texte, geste] = CROISE[`${d.id}>${h}`];
    return { texte, geste, rencontres: d.evenements.filter((e) => e.dates.some((x) => x.startsWith(k))).map((e) => vers(e, (x) => x.startsWith(k))),
      lunes: jours.lunes.filter((l) => l.date.startsWith(k) && CFG[d.id].m.includes(maisonDe(l.lon, t.pointes))).map((l) => `${l.pleine ? 'Pleine lune' : 'Nouvelle lune'} du ${jm(l.date)} dans ce domaine : ${LUNES[maisonDe(l.lon, t.pointes)][l.pleine ? 1 : 0]}.`) };
  });
  const domaines = brut.map((d) => {
    const [p] = Object.entries(d.poids).map(([k, v]) => [k, v * (0.55 ** (pris[k] || 0))]).sort((a, b) => b[1] - a[1])[0];
    pris[p] = (pris[p] || 0) + 1;
    const [nom, sous] = DOMAINES[d.id], c = CARTES[p][d.id], lieu = jours.map((j) => sphereDe(j[p]))[Math.floor(jours.length / 2)];
    const base = { id: d.id, nom, sous, sphere: d.sphere, titre: c.titre, complet: !!complet };
    return complet ? { ...base, planete: p, planeteSphere: lieu, texte: c.texte, geste: c.geste, evite: c.evite, moments: d.moments, mois: d.mois, evenements: d.evenements, questions: QUESTIONS[d.id], reponses: reponses(d.mois, d.sources), croise: croiser(d), croiseTemps: croiserTemps(d), croiseArbre: Object.fromEntries(SPHERES.map((s) => [s, CROISE_ARBRE[`${d.id}>${s}`][0]])), terrain: terrain(t, d.id, d.signifiant), scenes: SCENES[`${p}>${d.id}`][0].split(';'), question: SCENES[`${p}>${d.id}`][1], plan: planDe(d.id, d.mois, c) } : { id: d.id, nom, sous, sphere: d.sphere };
  });
  const reveil = SPHERES.filter((s) => o[s].length && !natal[s].length && MAITRE[s]), charge = SPHERES.filter((s) => o[s].length && natal[s].length > 1);
  const titre = reveil.length > 1 ? 'Des sphères au repos s’allument' : reveil.length ? `${reveil[0]} s’allume` : charge.length ? `${charge[0]} est au centre de l’année` : 'Votre arbre change de rythme';
  const resume = reveil.length ? `${liste(reveil.map((s) => `${liste(o[s])} sur ${s}`))} : l’année réveille ce qui dormait chez vous.` : charge.length ? `${liste(o[charge[0]])} s’ajoute${o[charge[0]].length > 1 ? 'nt' : ''} à vos planètes sur ${charge[0]} : avancez une chose à la fois.` : 'Les planètes lentes touchent des sphères déjà vivantes chez vous.';
  const base = { annee, complet: !!complet, titre, resume, arbre: o, domaines, sansHeure: t.sansHeure };
  if (!complet) return base;
  return {
    ...base, fil: fil(t, jours), spheres: spheresAnnee(t, o, jours), temps: tempsRiches(t, naissance, annee, domaines),
    mois: Array.from({ length: 12 }, (_, i) => {
      const du = jours.filter((j) => Number(j.date.slice(5, 7)) === i + 1), mid = du[14], s = sphereDe(mid.Soleil), h = maisonDe(mid.Soleil, t.pointes);
      const passages = [];
      for (const p of [...LENTES, 'Mars']) if (Math.floor(du[0][p] / 30) !== Math.floor(du[du.length - 1][p] / 30)) passages.push(`${p} entre en ${SIGNES[Math.floor(du[du.length - 1][p] / 30)]}, sur ${sphereDe(du[du.length - 1][p])}`);
      const v = MOIS_VIE[h], vu = new Set(), k = `${annee}-${String(i + 1).padStart(2, '0')}`;
      const rencontres = domaines.flatMap((d) => d.evenements.filter((e) => !vu.has(e.cle) && e.dates.some((x) => x.startsWith(k)) && vu.add(e.cle)).map((e) => ({ quand: liste(e.dates.filter((x) => x.startsWith(k)).map(jm)), date: e.dates.find((x) => x.startsWith(k)), titre: e.titre, texte: e.texte, ...(e.ici ? { ici: e.ici } : {}), porte: e.porte, id: d.id }))).sort((a, b) => a.date.localeCompare(b.date));
      const lunes = jours.lunes.filter((l) => l.date.startsWith(k)).map((l) => { const lh = maisonDe(l.lon, t.pointes); return { pleine: l.pleine, quand: jm(l.date), signe: SIGNES[Math.floor(norm(l.lon) / 30)], texte: `${l.pleine ? 'Elle éclaire' : 'Elle s’ouvre sur'} ${MOIS_MAISON[lh - 1]} : ${LUNES[lh][l.pleine ? 1 : 0]}.` }; });
      return { nom: MOIS[i], sphere: s, posture: POSTURE[s], scene: v[0], action: v[1], signe: v[2], rencontres, lunes, conseil: MOIS_SPHERE[s], terrain: MOIS_MAISON[h - 1], passages };
    }),
  };
}
export { art, colonnes };
