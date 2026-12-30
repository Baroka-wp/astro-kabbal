// La relation entre deux arbres. Tout se lit gratuitement ; seul le livre PDF se paie.
import { ecart, norm, SIGNES, longitude } from './ciel.js';
import { occupants, colonnes, principale, art, liste, angeDuDegre } from './lecture.js';
import { ACCORD, COMMUN, APPORT, TRAVAIL, TYPE, RENCONTRE, LIENS, PARLER, MOMENT, ALERTE } from './textes-lien.js';
import { INVITER, BOUCLE_MOI, BOUCLE_LUI, NOEUD, LUNE, COLERE, DISPUTE, TROC } from './textes-geste.js';
const PERSO = ['Soleil', 'Lune', 'Vénus', 'Mars', 'Mercure'], S7 = ['Yesod', 'Netzach', 'Geburah', 'Tiferet', 'Hod', 'Chesed', 'Binah'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
function rencontres(a, b) {
  const doux = [], durs = [];
  for (const p of a.planetes) for (const q of b.planetes) {
    if (!PERSO.includes(p.nom) || !PERSO.includes(q.nom)) continue;
    const d = Math.abs(ecart(p.lon, q.lon)), k = [p.nom, q.nom].sort((x, y) => x.localeCompare(y, 'fr')).join('-'), poids = PERSO.indexOf(p.nom) + PERSO.indexOf(q.nom);
    const e = Math.min(d, Math.abs(d - 60), Math.abs(d - 120)), f = Math.min(Math.abs(d - 90), Math.abs(d - 180));
    if (e <= 4) doux.push({ p: p.nom, q: q.nom, k, rang: poids + e }); else if (f <= 4) durs.push({ p: p.nom, q: q.nom, k, rang: poids + f });
  }
  const tri = (l) => l.sort((x, y) => x.rang - y.rang).filter((x, i, t) => t.findIndex((y) => y.k === x.k) === i);
  return { doux: tri(doux), durs: tri(durs) };
}
// Le jour où le Soleil passe sur un degré : presque la même date chaque année.
function jourDuDegre(lon) {
  let d = Date.UTC(2027, 0, 1, 12);
  for (let i = 0; i < 366 && Math.abs(ecart(longitude('Soleil', new Date(d)), lon)) > 0.51; i++) d += 864e5;
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ');
}
const element = (signe) => ['Feu', 'Terre', 'Air', 'Eau'][SIGNES.indexOf(signe) % 4];
// Des exercices calculés sur les deux cartes. Chacun garde sa clé : une case cochée le reste.
function exercices(moi, lui, { pa, pb, oa, ob, dur }) {
  const de = (t, n) => t.planetes.find((p) => p.nom === n), g = [];
  g.push({ cle: 'boucle', titre: 'Cassez la boucle qui vous piège', source: pa === pb ? `Vous travaillez ${pa} tous les deux` : `Vous travaillez ${pa}, {X} travaille ${pb}`,
    pourquoi: `Sous tension, ${BOUCLE_MOI[pa][0]}. ${BOUCLE_LUI[pb][0]}. Chacun croit répondre à l’autre, et la boucle recommence.`, faire: [BOUCLE_MOI[pa][1], BOUCLE_LUI[pb][1]], signe: BOUCLE_LUI[pb][2] });
  if (dur) g.push({ cle: 'noeud', titre: 'Desserrez votre nœud principal', source: `${cap(art(dur.p))} chez vous, face ${dur.q === 'Soleil' ? 'au Soleil' : `à ${art(dur.q)}`} chez {X}`, pourquoi: RENCONTRE[dur.k][1], faire: [NOEUD[`${dur.p}>${dur.q}`][0]], signe: NOEUD[`${dur.p}>${dur.q}`][1] });
  const la = de(moi, 'Lune').signe, lb = de(lui, 'Lune').signe;
  g.push({ cle: 'lune', titre: 'Donnez ce qui apaise vraiment {X}', source: `Sa Lune en ${lb}, la vôtre en ${la}`, pourquoi: la === lb ? `Vous vous calmez de la même façon : ${LUNE[lb][0]}. Ce qui marche pour vous marche pour {X}. Le risque : attendre tous les deux que l’autre commence.` : `Ce qui apaise {X} : ${LUNE[lb][0]}. Vous, c’est autre chose : ${LUNE[la][0]}. Vous lui offrez donc souvent ce qui vous calmerait, vous.`, faire: [LUNE[lb][1]], signe: LUNE[lb][2] });
  const ma = element(de(moi, 'Mars').signe), mb = element(de(lui, 'Mars').signe), dis = DISPUTE[`${ma}-${mb}`] || DISPUTE[`${mb}-${ma}`];
  g.push({ cle: 'dispute', titre: 'Fixez votre règle de dispute', source: `Votre Mars en ${de(moi, 'Mars').signe}, le sien en ${de(lui, 'Mars').signe}`, pourquoi: ma === mb ? `Vos deux colères se ressemblent : chacune ${COLERE[ma]}.` : `Votre colère ${COLERE[ma]}. Celle de {X} ${COLERE[mb]}. ${ma === 'Feu' ? 'Le Feu' : ma === 'Air' ? 'L’Air' : ma === 'Eau' ? 'L’Eau' : 'La Terre'}, c’est vous. ${mb === 'Feu' ? 'Le Feu' : mb === 'Air' ? 'L’Air' : mb === 'Eau' ? 'L’Eau' : 'La Terre'}, c’est {X}.`, faire: [dis[0]], signe: dis[1] });
  const seul = (a, b) => S7.filter((s) => a[s].length && !b[s].length).sort((x, y) => a[y].length - a[x].length)[0], donne = seul(oa, ob), recoit = seul(ob, oa), pl = (l) => liste(l.map((p) => art(p.nom)));
  if (donne || recoit) g.push({ cle: 'troc', titre: donne && recoit ? 'Faites un troc de forces' : donne ? 'Prêtez votre force' : 'Empruntez sa force', source: donne && recoit ? `Votre ${donne}, face à ${recoit} chez {X}` : donne ? `Votre ${donne}, au repos chez {X}` : `${recoit} chez {X}, au repos chez vous`,
    pourquoi: [donne && `En ${donne}, vous avez ${pl(oa[donne])}. {X} n’y a aucune planète.`, recoit && `En ${recoit}, {X} a ${pl(ob[recoit])}. Vous n’y avez aucune planète.`, 'Ce qui est facile pour l’un demande un effort à l’autre.'].filter(Boolean).join(' '), faire: [donne && TROC[donne][0], recoit && TROC[recoit][1]].filter(Boolean), signe: 'Vous recommencez sans l’avoir prévu.' });
  const sa = de(moi, 'Soleil').lon, m = norm(sa + ecart(de(lui, 'Soleil').lon, sa) / 2), an = angeDuDegre(m), jour = jourDuDegre(m);
  g.push({ cle: 'ange', titre: `Rencontrez l’ange de votre lien, ${an.nom}`, source: `Le milieu entre vos deux Soleils, à ${Math.floor(m % 30)}° ${/^[AEIOU]/.test(SIGNES[Math.floor(m / 30)]) ? 'd’' : 'de '}${SIGNES[Math.floor(m / 30)]}`.replace(/de (Bélier|Taureau|Lion|Scorpion|Sagittaire|Capricorne|Verseau|Cancer)$/, 'du $1').replace(/de (Balance|Vierge)$/, 'de la $1').replace(/de (Gémeaux|Poissons)$/, 'des $1'),
    pourquoi: `Ce point n’appartient ni à vous ni à {X} : il est à vous deux. ${an.nom} garde ce degré. Son thème : ${an.theme.toLowerCase()}.`, faire: [`Écrivez chacun votre réponse à sa question : « ${an.question} » Gardez-la fermée.`, `Lisez-vous vos réponses vers le ${jour}. Chaque année, le Soleil repasse alors sur ce point. C’est la date de votre lien.`], signe: 'Une des deux réponses vous surprend.' });
  return g;
}
export function lien(moi, lui, nom, type, semaine = 0) {
  const X = (s) => s.replace(/de \{X\}/g, /^[aeiouyhéèêâîôû]/i.test(nom) ? `d’${nom}` : `de ${nom}`).replace(/que \{X\}/g, /^[aeiouyhéèêâîôû]/i.test(nom) ? `qu’${nom}` : `que ${nom}`).replace(/\{X\}/g, nom);
  const ty = TYPE[type] || TYPE.autre, oa = occupants(moi), ob = occupants(lui), ca = colonnes(moi).forte, cb = colonnes(lui).forte, pa = principale(moi), pb = principale(lui);
  const [titre, resume] = ACCORD[`${ca}-${cb}`], r = rencontres(moi, lui), carte = (t, x) => ({ titre: X(t), texte: X(x) });
  const duo = (x, i) => carte(x.p === x.q ? `Vos deux ${x.p === 'Lune' ? 'Lunes' : x.p === 'Soleil' ? 'Soleils' : x.p}` : `${cap(art(x.p))} chez vous, ${art(x.q)} chez {X}`, RENCONTRE[x.k][i]);
  const affinites = [
    ...S7.filter((s) => oa[s].length && ob[s].length).slice(0, 3).map((s) => carte(...COMMUN[s])),
    ...r.doux.slice(0, 3).map((x) => duo(x, 0)),
    ...S7.filter((s) => !oa[s].length && ob[s].length > 1).slice(0, 1).map((s) => carte(`${s}, son appui`, APPORT[s][0])),
    ...S7.filter((s) => oa[s].length > 1 && !ob[s].length).slice(0, 1).map((s) => carte(`${s}, votre appui`, APPORT[s][1])),
  ];
  if (!affinites.length) affinites.push(carte('Deux arbres différents', 'Vos appuis ne sont pas les mêmes. C’est une chance : chacun couvre un terrain que l’autre connaît peu.'));
  const frictions = [carte(...TRAVAIL[pb].choc), carte(...ty.choc), ...r.durs.slice(0, 3).map((x) => duo(x, 1))];
  const [maniere, phrase] = PARLER[lui.planetes.find((p) => p.nom === 'Mercure').signe], [signal, reponse] = ALERTE[pb], t = LIENS[type] ? type : 'autre';
  const gestes = exercices(moi, lui, { pa, pb, oa, ob, dur: r.durs[0] }).map((g) => ({ ...g, titre: X(g.titre), source: X(g.source), pourquoi: X(g.pourquoi), faire: g.faire.map(X), signe: X(g.signe) }));
  return {
    type: t, lien: LIENS[t], titre: X(titre), resume: X(resume), cadre: X(ty.cadre), mesSphere: pa, saSphere: pb, affinites, frictions,
    parler: { maniere: X(maniere), phrase, moment: MOMENT[cb] }, aider: X(TRAVAIL[pb].aide), recevoir: X(TRAVAIL[pb].recoit), alerte: { signal: X(signal), reponse: X(reponse) },
    eviter: [...TRAVAIL[pb].evite, ty.evite].map(X), inviter: X(INVITER[t]), gestes, semaine: gestes[semaine % gestes.length].cle,
    table: S7.slice().reverse().filter((s) => oa[s].length || ob[s].length).map((s) => ({ sphere: s, moi: oa[s].map((p) => p.nom), lui: ob[s].map((p) => p.nom) })),
  };
}
