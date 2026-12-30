// La relation entre deux arbres. Tout se lit gratuitement ; seul le livre PDF se paie.
import { ecart } from './ciel.js';
import { occupants, colonnes, principale, art } from './lecture.js';
import { ACCORD, COMMUN, APPORT, TRAVAIL, TYPE, RENCONTRE, LIENS, PARLER, MOMENT, ALERTE, GESTE_LIEN, RENFORCER } from './textes-lien.js';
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
  // Chaque geste garde sa clé : une case cochée le reste, même si l'ordre change.
  const gestes = [...ty.faire.map((x, i) => [`${t}-s${i}`, x]), [`g-${pb}`, GESTE_LIEN[pb]], ...RENFORCER[t].map((x, i) => [`${t}-r${i}`, x])].map(([cle, x]) => ({ cle, texte: X(x) }));
  return {
    type: t, lien: LIENS[t], titre: X(titre), resume: X(resume), cadre: X(ty.cadre), mesSphere: pa, saSphere: pb, affinites, frictions,
    parler: { maniere: X(maniere), phrase, moment: MOMENT[cb] }, aider: X(TRAVAIL[pb].aide), recevoir: X(TRAVAIL[pb].recoit), alerte: { signal: X(signal), reponse: X(reponse) },
    eviter: [...TRAVAIL[pb].evite, ty.evite].map(X), gestes, semaine: gestes[semaine % ty.faire.length].cle,
    table: S7.slice().reverse().filter((s) => oa[s].length || ob[s].length).map((s) => ({ sphere: s, moi: oa[s].map((p) => p.nom), lui: ob[s].map((p) => p.nom) })),
  };
}
