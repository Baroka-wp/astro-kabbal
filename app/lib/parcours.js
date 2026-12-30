// L'analyse complète, découpée en étapes que l'on suit comme une formation.
import { SPHERES } from './ciel.js';
import { art, liste } from './lecture.js';
import { SPHERE } from './textes-arbre.js';
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const MONTEE = SPHERES.slice().reverse(); // on monte l'arbre, de la terre vers la couronne
const QUESTION = {
  Malkuth: 'Quelle première impression donnez-vous, et laquelle aimeriez-vous donner ?', Yesod: 'Qu’avez-vous ressenti cette semaine sans le dire à personne ?', Hod: 'Quelle pensée tourne en rond chez vous en ce moment ?', Netzach: 'Quel plaisir remettez-vous toujours à plus tard ?', Tiferet: 'Où montrez-vous le moins qui vous êtes vraiment ?',
  Geburah: 'À quoi auriez-vous dû dire non ce mois-ci ?', Chesed: 'Qu’avez-vous du mal à recevoir des autres ?', Binah: 'Quelle charge pourriez-vous déposer ?', Chokmah: 'Quelle idée revient souvent, sans que vous l’écoutiez ?', Keter: 'Pour quoi aimeriez-vous vivre, si rien ne vous retenait ?',
};
const mots = (o) => (typeof o === 'string' ? o.split(/\s+/).length : o && typeof o === 'object' ? Object.values(o).reduce((n, v) => n + mots(v), 0) : 0);

// Le plan des quatre semaines, bâti sur la sphère à travailler et sur le meilleur appui.
export function plan(l) {
  const P = l.spheres.find((s) => s.id === l.principale.id);
  const appui = l.spheres.filter((s) => s.id !== P.id && s.planetes.length).sort((a, b) => b.planetes.length - a.planetes.length)[0];
  const force = appui ? `${cap(liste(appui.planetes.map((p) => art(p.nom))))} ${appui.planetes.length > 1 ? 's’y posent' : 's’y pose'}. C’est votre point d’appui quand le travail devient difficile.` : 'Votre porte d’entrée dans le monde est votre meilleur appui.';
  return {
    travail: { id: P.id, titre: cap(l.principale.accroche), texte: l.principale.annonce }, appui: { id: appui?.id || 'Malkuth', titre: SPHERE[appui?.id || 'Malkuth'].domaine, texte: force },
    semaines: [
      ['Observez', `Guettez un seul signe : « ${P.signes[0].replace(/\.$/, '')} ». Notez chaque fois qu’il apparaît, sans rien corriger.`], ['Commencez', P.pratique.texte],
      ['Appuyez-vous', appui ? `Continuez votre pratique. Quand elle vous coûte, passez ${SPHERE[appui.id].voie} : c’est votre force, ${appui.id}.` : 'Continuez votre pratique, à la même heure chaque jour.'], ['Faites le point', 'Relisez vos notes. Gardez ce qui a changé quelque chose, et choisissez votre prochaine sphère.'],
    ].map(([titre, texte], i) => ({ n: i + 1, titre, texte })),
  };
}
export function parcours(l) {
  const P = l.principale.id, S = Object.fromEntries(l.spheres.map((s) => [s.id, s])), e = [];
  const mettre = (module, id, titre, sous, question, contenu) => e.push({ module, id, titre, sous, question, minutes: Math.max(1, Math.round(mots(contenu) / 150)) });
  mettre('Comprendre', 'essentiel', 'L’essentiel sur vous', 'Votre fil conducteur en une page', 'Dans ce portrait, quelle phrase vous parle le plus ?', [l.principale, l.colonnes.texte, S.Malkuth.phrase]);
  mettre('Comprendre', 'ciel', 'Votre carte sur l’arbre', 'Où se pose chacune de vos planètes', 'Quelle planète voudriez-vous mieux comprendre ?', [l.ciel, l.ciel]);
  mettre('Comprendre', 'colonnes', 'Vos trois colonnes', l.colonnes.titre, 'De quel côté penchez-vous quand vous êtes sous pression ?', [l.colonnes, l.colonnes]);
  for (const id of MONTEE) mettre('Monter votre arbre', id, id, `${S[id].titre}, ${S[id].domaine[0].toLowerCase()}${S[id].domaine.slice(1)}`, QUESTION[id], [S[id].essence, S[id].chezVous, S[id].habitants, S[id].maitre, S[id].vie, S[id].meditation, S[id].signes, S[id].reparer, S[id].pratique]);
  if (l.tensions.length) mettre('Passer à l’action', 'tensions', 'Vos tensions et leurs anges', 'Ce qui tire en vous, et qui vous aide', 'Laquelle de ces tensions vivez-vous le plus souvent ?', l.tensions);
  mettre('Passer à l’action', 'plan', 'Votre plan de quatre semaines', 'Quoi faire, et dans quel ordre', 'Quel sera votre tout premier geste ?', plan(l));
  return e.map((x, i) => ({ ...x, n: i + 1, travail: x.id === P }));
}
