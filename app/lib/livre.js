// Le livre personnel (A5) : grande police simple, une idée par page.
import PDFDocument from 'pdfkit';
import { fileURLToPath } from 'node:url';
import { SPHERES, norm } from './ciel.js';
import { plan } from './parcours.js';
import { lecture, occupants, angeDuJour, plusJours, art, liste } from './lecture.js';
// Polices libres (licence OFL), au format TTF : pdfkit ne sait pas découper les woff2.
const f = (n) => fileURLToPath(new URL(`../fonts/${n}.ttf`, import.meta.url));
const FONTS = { r: f('texte'), b: f('texte-gras'), t: f('titre'), h: f('hebreu'), g: f('signes'), g2: f('soleil') };
const C = { ink: '#21152B', body: '#463A50', mute: '#6B5F75', line: '#E5DCE9', tint: '#F3ECF5', plum: '#8B2F6F', night: '#24122F', soft: '#CDBBD6', moon: '#F4B860', rose: '#F0DCE9' };
const W = 419.53, H = 595.28, M = 42, IW = W - 2 * M, BAS = H - 62;
export const POS = { Keter: [150, 32], Chokmah: [246, 84], Binah: [54, 84], Chesed: [246, 176], Geburah: [54, 176], Tiferet: [150, 222], Netzach: [246, 290], Hod: [54, 290], Yesod: [150, 330], Malkuth: [150, 400] };
const LIENS = 'Keter-Chokmah Keter-Binah Keter-Tiferet Chokmah-Binah Chokmah-Tiferet Chokmah-Chesed Binah-Tiferet Binah-Geburah Chesed-Geburah Chesed-Tiferet Chesed-Netzach Geburah-Tiferet Geburah-Hod Tiferet-Netzach Tiferet-Yesod Tiferet-Hod Netzach-Hod Netzach-Yesod Netzach-Malkuth Hod-Yesod Hod-Malkuth Yesod-Malkuth'.split(' ').map((x) => x.split('-'));
const GLYPHE = { Soleil: '☉', Lune: '☽', Mercure: '☿', Vénus: '♀', Mars: '♂', Jupiter: '♃', Saturne: '♄', Uranus: '♅', Neptune: '♆', Pluton: '♇' }, ZOD = '♈♉♊♋♌♍♎♏♐♑♒♓';
const de = (n) => (/^[aeiouyhéèêâîôû]/i.test(n) ? `d’${n}` : `de ${n}`);
const jourLong = (iso, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat('fr-FR', { ...o, timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`)).replace(/^1 /, '1er ');

function atelier(titre) {
  const doc = new PDFDocument({ size: [W, H], margin: 0, autoFirstPage: false, bufferPages: true, info: { Title: titre, Author: 'Shem', Subject: 'Votre carte du ciel posée sur l’Arbre de Vie' }, lang: 'fr-FR' });
  for (const [k, v] of Object.entries(FONTS)) doc.registerFont(k, v);
  let y = 0; const plein = new Set();
  const page = (fond) => { doc.addPage(); if (fond) { doc.rect(0, 0, W, H).fill(fond); plein.add(doc.bufferedPageRange().count - 1); } y = 52; };
  const place = (h) => { if (y + h > BAS) page(); };
  const texte = (s, { font = 'r', size = 12.5, color = C.body, gap = 11, lead = 4.6, w = IW, x = M, align = 'left', garde = true } = {}) => {
    s = String(s).replace(/ ([:?!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    doc.font(font).fontSize(size); const h = doc.heightOfString(s, { width: w, lineGap: lead, align });
    if (garde) place(Math.min(h, BAS - 60)); doc.fillColor(color).text(s, x, y, { width: w, lineGap: lead, align }); y += h + gap;
  };
  const glyphe = (p, x, yy, size, color) => { doc.font(p === 'Soleil' ? 'g2' : 'g').fontSize(size).fillColor(color); const s = GLYPHE[p] || p, w = doc.widthOfString(s); doc.text(s, x - w / 2, yy - size * (p === 'Soleil' ? 0.72 : 0.94), { lineBreak: false }); };
  const o = {
    doc, page, place, texte, glyphe, get y() { return y; }, set y(v) { y = v; },
    h1: (s, c = C.ink) => texte(s, { font: 't', size: 25, color: c, lead: 1, gap: 14 }),
    h2: (s) => { place(96); y += 5; texte(s, { font: 't', size: 16, color: C.ink, lead: 1, gap: 7 }); },
    puce: (s) => { doc.font('r').fontSize(12.5); place(doc.heightOfString(s, { width: IW - 18, lineGap: 4 })); doc.circle(M + 4, y + 8, 2.4).fill(C.plum); texte(s, { x: M + 18, w: IW - 18, gap: 6, lead: 4 }); },
    encart: (t, s) => { doc.font('r').fontSize(12.5); const h = doc.heightOfString(s, { width: IW - 36, lineGap: 4.4 }) + 58; place(h); doc.roundedRect(M, y, IW, h, 14).fill(C.tint); const y0 = y; y += 17; texte(t, { font: 't', size: 15, color: C.ink, x: M + 18, w: IW - 36, gap: 6, lead: 1, garde: false }); texte(s, { x: M + 18, w: IW - 36, color: C.ink, lead: 4.4, garde: false }); y = y0 + h + 14; },
    citation: (s) => { doc.font('t').fontSize(17); place(doc.heightOfString(s, { width: IW, lineGap: 3 }) + 10); y += 6; texte(s, { font: 't', size: 17, color: C.plum, lead: 3 }); },
    arbre(ox, oy, w, occ, { sombre = false, noms = true, actif = null } = {}) {
      const k = w / 300, X = (v) => ox + v * k, Y = (v) => oy + v * k;
      for (const [a, b] of LIENS) doc.moveTo(X(POS[a][0]), Y(POS[a][1])).lineTo(X(POS[b][0]), Y(POS[b][1])).lineWidth(2 * k).strokeColor(sombre ? '#5B3F6B' : '#D9CCDF').stroke();
      for (const id of SPHERES) {
        const [cx, cy] = [X(POS[id][0]), Y(POS[id][1])], l = occ[id] || [], on = id === actif, n = l.length > 2 ? 2 : l.length ? 1 : 0;
        const fond = on ? C.moon : sombre ? [C.night, '#5B3F6B', C.plum][n] : ['#FFFFFF', '#E9C6DD', C.plum][n], enc = on ? C.night : sombre || n === 2 ? '#FFFFFF' : C.ink;
        doc.circle(cx, cy, 28 * k).lineWidth(1.5 * k).fillAndStroke(fond, sombre ? '#A98CB8' : C.plum);
        if (noms) { doc.font('b').fontSize(10.5 * k).fillColor(enc); const lw = doc.widthOfString(id); doc.text(id, cx - lw / 2, cy - (l.length ? 14 : 6) * k, { lineBreak: false }); }
        const pas = l.length > 3 ? 11 : 15; l.forEach((p, i) => { const gx = cx + (i - (l.length - 1) / 2) * pas * k, gy = cy + (noms ? 9 : 0) * k; if (p === 'AC') { doc.font('b').fontSize(10 * k).fillColor(enc); doc.text('AC', gx - doc.widthOfString('AC') / 2, gy - 6 * k, { lineBreak: false }); } else glyphe(p, gx, gy, (l.length > 3 ? 13 : 15) * k, enc); });
      }
    },
    fin(pied) { const r = doc.bufferedPageRange(); for (let i = 1; i < r.count; i++) { if (plein.has(i)) continue; doc.switchToPage(i); doc.font('r').fontSize(9.5).fillColor(C.mute).text(pied, M, H - 38, { lineBreak: false }); const n = String(i + 1); doc.text(n, W - M - doc.widthOfString(n), H - 38, { lineBreak: false }); } doc.end(); return doc; },
    numero: () => doc.bufferedPageRange().count,
  };
  return o;
}
function couverture(a, l1, nom, sous, occ) {
  a.page(C.night); const { doc } = a;
  doc.font('t').fontSize(18).fillColor('#FFFFFF').text('Shem', M, 44, { lineBreak: false });
  a.arbre(W / 2 - 100, 100, 200, occ, { sombre: true, noms: false });
  const t = `${l1}\n${nom}`; let size = 40; do { size -= 2; doc.font('t').fontSize(size); } while (size > 20 && (doc.widthOfString(nom) > IW || doc.widthOfString(l1) > IW));
  doc.fillColor('#FFFFFF').text(t, M, 425, { width: IW, lineGap: -2 });
  const h = doc.heightOfString(t, { width: IW, lineGap: -2 });
  doc.font('r').fontSize(13).fillColor(C.soft).text(sous, M, 425 + h + 10, { width: IW, lineGap: 3 });
}
function sommaire(a, titre, notes, lignes) {
  const { doc } = a, i = a.numero(); a.page(); return () => {
    doc.switchToPage(i); a.y = 52; a.h1(titre); a.y += 4;
    for (const [t, p] of lignes) { const y = a.y; doc.font('b').fontSize(14).fillColor(C.ink).text(t, M, y, { lineBreak: false }); doc.font('r').fontSize(13).fillColor(C.mute); const s = String(p); doc.text(s, W - M - doc.widthOfString(s), y, { lineBreak: false }); doc.moveTo(M, y + 27).lineTo(W - M, y + 27).lineWidth(0.7).strokeColor(C.line).stroke(); a.y = y + 40; }
    a.y += 6; for (const n of notes) a.texte(n, { garde: false });
  };
}
export const occDe = (t) => { const o = Object.fromEntries(Object.entries(occupants(t)).map(([k, v]) => [k, v.map((p) => p.nom)])); if (!t.sansHeure) o.Malkuth = [...o.Malkuth, 'AC']; return o; };
const neLe = (n) => `${jourLong(n.date)}${n.sansHeure ? '' : ` à ${n.heure}`}, ${n.place.split(',')[0]}`;

// relation : l'analyse croisée, ajoutée en tête du livre d'un proche. moi : le prénom de la personne qui l'a demandé.
export function livreArbre({ nom, naissance, theme: t, date, relation: r = null, moi = '', occMoi = null }) {
  const a = atelier(`L’Arbre de Vie ${de(nom)}`), { doc } = a, l = lecture(t, true), occ = occDe(t), S = Object.fromEntries(l.spheres.map((s) => [s.id, s])), P = S[l.principale.id], pages = [];
  couverture(a, 'L’Arbre de Vie', de(nom), r ? `${neLe(naissance)}\nAvec votre analyse croisée, ${moi} et ${nom}` : neLe(naissance), occ);
  const ecrireSommaire = sommaire(a, 'Dans ce livre', [r ? `La première partie s’adresse à ${moi}. La suite s’adresse à ${nom} : vous pouvez la lire ensemble.` : 'Lisez une sphère à la fois. Faites sa pratique avant de passer à la suivante.'], pages);
  const chap = (t2) => pages.push([t2, a.numero()]);
  if (r) croisee(a, { r, nom, moi, chap, occ, occMoi });

  a.page(); chap('L’essentiel sur vous'); a.h1('L’essentiel sur vous');
  a.texte(`Votre sphère à travailler est ${P.id} : ${l.principale.accroche}.`, { font: 'b', color: C.ink, size: 14 }); a.texte(l.principale.annonce);
  a.h2(l.colonnes.titre); a.texte(l.colonnes.texte);
  a.h2('Votre porte d’entrée'); a.texte(S.Malkuth.phrase);
  a.page(); a.h1('Se servir de ce livre');
  a.texte('Ce livre pose votre carte du ciel sur l’Arbre de Vie. Chaque planète se place sur la sphère qui gouverne son signe : c’est la règle enseignée par Kabaleb.');
  a.puce('Chaque jour, lisez l’ange du jour et faites son geste.'); a.puce('Chaque semaine, avancez dans une seule pratique.'); a.puce('À la fin d’une pratique, relisez les signes et voyez ce qui a changé.'); a.y += 6;
  a.encart('Ce que ce livre n’est pas', 'Il ne prédit rien et ne remplace ni un médecin, ni un psychologue, ni votre propre jugement. Gardez ce qui vous éclaire, laissez le reste.');

  a.page(); chap('Votre ciel posé sur l’Arbre'); a.h1('Votre carte du ciel'); roue(a, l.ciel, t, W / 2, a.y + 130, 126); a.y += 274;
  a.texte(t.sansHeure ? 'Sans l’heure de naissance, la carte n’a ni Ascendant ni maisons, et la Lune est approchée.' : `Au centre, vos planètes. Autour, les douze signes. L’Ascendant, ${t.ascendant}, est à gauche.`);
  a.page(); a.h1('Où se pose chaque planète'); a.y += 2;
  for (const p of l.ciel.planetes) { const y = a.y; a.glyphe(p.nom, M + 9, y + 8, 16, C.plum); doc.font('b').fontSize(13).fillColor(C.ink).text(p.nom, M + 30, y, { lineBreak: false }); doc.font('r').fillColor(C.body).text(`${p.signe}${p.maison ? `, maison ${p.maison}` : ''}`, M + 100, y, { lineBreak: false }); doc.font('b').fillColor(C.plum); doc.text(p.sphere, W - M - doc.widthOfString(p.sphere), y, { lineBreak: false }); doc.moveTo(M, y + 25).lineTo(W - M, y + 25).lineWidth(0.7).strokeColor(C.line).stroke(); a.y = y + 35; }
  a.page(); a.h1('Votre arbre en une page'); a.arbre(W / 2 - 145, a.y + 2, 290, occ); a.y += 436;

  a.page(); chap('Vos trois colonnes'); a.h1('Vos trois colonnes'); a.texte('L’arbre a trois piliers. Compter vos planètes sur chacun montre de quel côté vous penchez.');
  for (const c of ['Rigueur', 'Équilibre', 'Miséricorde']) { const n = l.colonnes.compte[c], y = a.y; doc.font('b').fontSize(13.5).fillColor(C.ink).text(c, M, y, { lineBreak: false }); const s = `${n} planète${n > 1 ? 's' : ''}`; doc.font('r'); doc.text(s, W - M - doc.widthOfString(s), y, { lineBreak: false }); doc.roundedRect(M, y + 23, IW, 9, 4.5).fill(C.tint); if (n) doc.roundedRect(M, y + 23, (IW * n) / 10, 9, 4.5).fill(C.plum); a.y = y + 50; }
  a.h2(l.colonnes.titre); a.texte(l.colonnes.texte);

  const habitees = l.spheres.filter((s) => s.planetes.length || s.id === 'Malkuth'), repos = l.spheres.filter((s) => !s.planetes.length && s.id !== 'Malkuth');
  const ordre = (x) => x.sort((p, q) => (q.id === P.id) - (p.id === P.id));
  [[ordre(habitees), 'Vos sphères habitées'], [ordre(repos), 'Vos sphères sans planète']].forEach(([list2, titre]) => list2.forEach((s, i) => { if (!i) pages.push([titre, a.numero() + 1]); chapitre(a, s, s.id === P.id ? l.principale.accroche : s.titre.toLowerCase()); }));

  if (l.tensions.length) { a.page(); chap('Vos tensions et leurs anges'); a.h1('Vos tensions et leurs anges'); a.texte('Deux planètes qui se heurtent demandent un travail. L’ange qui garde le degré de la seconde vous aide à les accorder.'); for (const x of l.tensions) { const h = 178; a.place(h); a.h2(x.titre); a.texte(x.texte); a.texte(`${x.ange.nom}, ${x.ange.theme.toLowerCase()}. ${x.ange.geste}`, { font: 'b', color: C.plum, gap: 16 }); } }

  a.page(); chap('Votre année avec les anges'); a.h1('Votre année avec les anges'); a.texte('Votre cycle commence à votre anniversaire. Un ange garde chaque jour, et les 72 anges passent cinq fois dans l’année.');
  const j0 = angeDuJour(naissance.date, date); a.texte(j0.tourTexte, { font: 'b', color: C.ink }); a.y += 2;
  for (let i = 0; i < 72; i++) { const x = angeDuJour(naissance.date, plusJours(date, i)); a.place(27); const y = a.y; doc.font('r').fontSize(11).fillColor(C.mute).text(jourLong(x.date, { day: 'numeric', month: 'short' }), M, y + 1, { lineBreak: false }); doc.font('h').fontSize(15).fillColor(C.plum).text(x.he, M + 62, y - 3, { width: 34, align: 'center', lineBreak: false }); doc.font('b').fontSize(12).fillColor(C.ink).text(x.nom, M + 108, y, { lineBreak: false }); doc.font('r').fillColor(C.body).text(x.theme, M + 196, y, { lineBreak: false }); doc.moveTo(M, y + 19).lineTo(W - M, y + 19).lineWidth(0.5).strokeColor(C.line).stroke(); a.y = y + 27; }
  const pl = plan(l); a.page(); chap('Votre plan de quatre semaines'); a.h1('Votre plan de quatre semaines');
  a.texte(`Votre travail : ${pl.travail.id}, ${pl.travail.titre.toLowerCase()}.`, { font: 'b', color: C.ink, gap: 5 }); a.texte(`Votre appui : ${pl.appui.id}. ${pl.appui.texte}`);
  for (const x of pl.semaines) a.encart(`Semaine ${x.n} : ${x.titre.toLowerCase()}`, x.texte);
  ecrireSommaire(); return a.fin(`L’Arbre de Vie ${de(nom)}`);
}
// L'analyse croisée : ce qui rapproche, ce qui frotte, comment parler, quoi faire.
function croisee(a, { r, nom, moi, chap, occ, occMoi }) {
  const { doc } = a, suite = (l) => { for (const x of l) { a.h2(x.titre); a.texte(x.texte); } };
  a.page('#6F2358'); chap('Votre analyse croisée');
  a.arbre(M, 96, 158, occMoi, { sombre: true, noms: false }); a.arbre(W - M - 158, 96, 158, occ, { sombre: true, noms: false });
  doc.font('b').fontSize(13).fillColor(C.rose); doc.text(moi, M, 322, { width: 158, align: 'center' }); doc.text(nom, W - M - 158, 322, { width: 158, align: 'center' });
  let z = 38; do { z -= 2; doc.font('t').fontSize(z); } while (z > 20 && Math.max(doc.widthOfString(`${moi} et`), doc.widthOfString(nom)) > IW); doc.fillColor('#FFFFFF').text(`${moi} et\n${nom}`, M, 372, { width: IW, lineGap: -2 });
  doc.font('r').fontSize(15).fillColor(C.rose).text(`${r.titre} ${r.resume}`, M, doc.y + 10, { width: IW, lineGap: 3 });
  a.page(); a.h1('Vos affinités'); a.texte(r.cadre); suite(r.affinites);
  a.page(); a.h1('Là où ça peut coincer'); suite(r.frictions);
  a.page(); a.h1(`Comment parler à ${nom}`); a.texte(r.parler.maniere); a.citation(r.parler.phrase); a.texte(r.parler.moment); a.h2('Ce qui l’aide'); a.texte(r.aider); a.h2('Ce que vous recevez'); a.texte(r.recevoir);
  a.page(); a.h1('Son signal d’alerte'); a.texte(r.alerte.signal, { font: 'b', color: C.ink }); a.encart('Que faire', r.alerte.reponse); a.h2('À éviter'); r.eviter.forEach(a.puce);
  a.page(); a.h1('Renforcer votre lien'); a.texte('Ces exercices viennent de vos deux cartes. Ils changent avec chaque proche.'); a.texte(r.inviter);
  a.h2(r.gestes.length === 6 ? 'Vos six exercices' : `Vos ${r.gestes.length === 5 ? 'cinq' : 'quatre'} exercices`); r.gestes.forEach((g) => a.puce(g.titre));
  for (const g of r.gestes) {
    a.page(); a.h1(g.titre); a.texte(g.source, { font: 'b', color: C.plum }); a.texte(g.pourquoi); a.h2('À faire'); g.faire.forEach(a.puce); a.y += 10; a.encart('Le signe que cela marche', g.signe);
    if (a.y < 420) { a.h2('Ce que nous avons remarqué'); for (let i = 0; i < 6 && a.y < 520; i++) { a.y += 26; doc.moveTo(M, a.y).lineTo(W - M, a.y).lineWidth(0.7).strokeColor(C.line).stroke(); } }
  }
  a.page(); a.h1('Vos deux arbres'); const c2 = M + 88, c3 = M + 212, L = 118; doc.font('b').fontSize(12).fillColor(C.plum); let y = a.y; doc.text(moi, c2, y, { width: L, ellipsis: true, height: 16 }); doc.text(nom, c3, y, { width: L, ellipsis: true, height: 16 }); a.y = y + 26;
  for (const x of r.table) { doc.font('r').fontSize(12); const m = x.moi.join(', ') || 'Au repos', n = x.lui.join(', ') || 'Au repos', h = Math.max(doc.heightOfString(m, { width: L }), doc.heightOfString(n, { width: L })) + 18; a.place(h); y = a.y; doc.moveTo(M, y).lineTo(W - M, y).lineWidth(0.7).strokeColor(C.line).stroke(); doc.font('b').fillColor(C.ink).text(x.sphere, M, y + 9, { lineBreak: false }); doc.font('r').fillColor(C.body).text(m, c2, y + 9, { width: L }); doc.text(n, c3, y + 9, { width: L }); a.y = y + h; }
}
function chapitre(a, s, sous) {
  const { doc } = a; a.page('#6F2358');
  doc.font('h').fontSize(108).fillColor(C.moon).text(s.he, M, 92, { lineBreak: false });
  doc.font('t').fontSize(52).fillColor('#FFFFFF').text(s.id, M, 390, { lineBreak: false });
  doc.font('r').fontSize(18).fillColor(C.rose).text(sous[0].toUpperCase() + sous.slice(1), M, 458, { width: IW });
  doc.fontSize(13).text(s.habitee, M, doc.y + 8, { width: IW, lineGap: 3 });
  a.page(); a.h1('Ce qui se joue chez vous'); a.texte(s.essence); if (s.chezVous !== s.essence) a.texte(s.chezVous);
  for (const h of s.habitants) { a.h2(`${h.nom} ${h.ou}`); a.texte(h.texte, { color: C.ink }); a.texte(h.detail); }
  if (s.maitre) { a.h2(s.maitre.sphere === s.id ? 'Sa planète est chez elle' : 'Où est partie sa planète'); a.texte(`${s.maitre.nom} ${s.maitre.ou}, sur ${s.maitre.sphere}. ${s.maitre.texte}`); if (s.maitre.dignite) a.texte(s.maitre.dignite); }
  a.page(); a.h1('Dans votre vie'); for (const x of s.vie) { a.h2(x.titre); a.texte(x.texte); }
  a.h2('Vous le reconnaissez à'); s.signes.forEach(a.puce); a.y += 4;
  a.page(); a.h1(s.reparer.titre); a.texte(s.reparer.texte); a.encart(`Votre pratique, ${s.pratique.jours} jours`, s.pratique.texte);
  a.h2('Ce que vous devriez remarquer'); for (const e of s.pratique.etapes) a.texte(`Jour ${e.jour} : ${e.texte}`, { gap: 7 });
  a.page(); a.h1('Pour vous poser'); a.texte(s.meditation); a.citation(`${s.psaume.ref} : ${s.psaume.sens}.`);
  a.h2('Vos sept premiers jours'); a.texte('Une ligne par jour suffit.', { gap: 0 }); a.y -= 8;
  for (let i = 1; i <= 7; i++) { doc.font('r').fontSize(12).fillColor(C.mute).text(`Jour ${i}`, M, a.y + 16, { lineBreak: false }); doc.moveTo(M, a.y + 34).lineTo(W - M, a.y + 34).lineWidth(1).strokeColor('#B9A9C2').stroke(); a.y += 35; }
}
function roue(a, ciel, t, cx, cy, R) {
  const { doc } = a, asc = t.sansHeure ? 0 : ciel.asc, P = (l, r) => { const x = ((180 + l - asc) * Math.PI) / 180; return [cx + r * Math.cos(x), cy - r * Math.sin(x)]; };
  doc.circle(cx, cy, R).lineWidth(1.2).strokeColor(C.plum).stroke(); doc.circle(cx, cy, R * 0.77).lineWidth(0.8).strokeColor('#CDBBD6').stroke();
  for (let i = 0; i < 12; i++) { doc.moveTo(...P(i * 30, R * 0.77)).lineTo(...P(i * 30, R)).lineWidth(0.8).strokeColor('#CDBBD6').stroke(); const [x, y] = P(i * 30 + 15, R * 0.885); doc.font('g').fontSize(15).fillColor(C.plum); doc.text(ZOD[i], x - doc.widthOfString(ZOD[i]) / 2, y - 13.5, { lineBreak: false }); }
  if (!t.sansHeure) { doc.moveTo(...P(asc, R * 0.77)).lineTo(...P(asc + 180, R * 0.77)).lineWidth(0.8).strokeColor(C.mute).stroke(); doc.moveTo(...P(t.mc, R * 0.77)).lineTo(...P(t.mc + 180, R * 0.77)).stroke(); doc.font('b').fontSize(9).fillColor(C.ink).text('AC', cx - R - 17, cy - 5, { lineBreak: false }); }
  const pl = [], RAY = [0.64, 0.49, 0.34, 0.2]; for (const p of [...ciel.planetes].sort((x, y) => x.lon - y.lon)) { let k = 0; while (k < 3 && pl.some((q) => q.k === k && Math.min(norm(q.lon - p.lon), norm(p.lon - q.lon)) < [13, 18, 26, 40][k])) k++; pl.push({ ...p, k }); }
  for (const p of pl) { const [x, y] = P(p.lon, R * RAY[p.k]), [u, v] = P(p.lon, R * 0.77), [u2, v2] = P(p.lon, R * 0.73); doc.moveTo(u, v).lineTo(u2, v2).lineWidth(1).strokeColor(C.plum).stroke(); doc.circle(x, y, 9.5).fill('#FFFFFF'); a.glyphe(p.nom, x, y, 17, C.ink); }
}
export function livreAnnee({ nom, naissance, theme: t, annee: an }) {
  const a = atelier(`L’année ${an.annee} ${de(nom)}`), { doc } = a, pages = [], occ = an.arbre;
  couverture(a, `L’année ${an.annee}`, de(nom), 'Argent, relations, profession, santé, identité, énergie', occ);
  const ecrire = sommaire(a, 'Votre année, mois après mois', ['Lisez d’abord le fil de l’année et les quatre temps. Ouvrez ensuite le mois en cours, et un domaine quand une question se pose.'], pages);
  a.page(); pages.push(['L’année sur votre arbre', a.numero()]); a.h1(an.titre); a.texte(an.resume); a.arbre(W / 2 - 122, a.y + 2, 244, occ); a.y += 366;
  a.page(); a.h1('Comment lire cette année'); a.texte(`Les planètes lentes de ${an.annee} se posent sur les mêmes sphères que votre ciel de naissance. Elles traversent vos maisons et touchent vos planètes : ce sont vos moments.`); a.texte('Une date indique un temps fort, pas un événement certain. Préparez-vous, puis décidez librement.');
  a.encart('Santé et argent', 'Cette lecture ne remplace ni un médecin, ni un conseiller financier. Elle vous aide à poser les bonnes questions.'); if (an.sansHeure) a.encart('Votre heure de naissance', 'Elle n’est pas connue. Les domaines sont lus à partir de votre signe solaire : c’est une approche plus large.');
  const lignes = (n = 99) => { while (n-- > 0 && a.y + 34 < BAS) { doc.moveTo(M, a.y + 26).lineTo(W - M, a.y + 26).lineWidth(1).strokeColor('#B9A9C2').stroke(); a.y += 34; } }, fort = (s, gap = 3) => a.texte(s, { font: 'b', color: C.ink, gap });
  const he = (s, x, yy, size, color) => { doc.font('h').fontSize(size).fillColor(color); doc.text(s, x - doc.widthOfString(s), yy, { lineBreak: false }); };
  const cases = (l) => { for (const s of l) { doc.font('r').fontSize(12.5); a.place(doc.heightOfString(s, { width: IW - 28, lineGap: 4 })); doc.roundedRect(M, a.y + 1, 14, 14, 3).lineWidth(1.2).strokeColor(C.plum).stroke(); a.texte(s, { x: M + 28, w: IW - 28, gap: 9, lead: 4 }); } };
  const rencontre = (e, lie) => { doc.font('r').fontSize(12.5); a.place(Math.min(300, 52 + doc.heightOfString(e.texte + lie + (e.ici || ''), { width: IW - 18, lineGap: 4.6 }) + 24)); doc.circle(M + 4, a.y + 9, 4).fill(e.porte ? C.moon : '#B0579A'); a.texte(e.titre, { font: 'b', color: C.ink, x: M + 18, w: IW - 18, gap: 1 }); a.texte(`${e.quand}, ${e.porte ? 'vous porte' : 'demande un effort'}`, { size: 11.5, color: C.mute, x: M + 18, w: IW - 18, gap: 3 }); a.texte(e.ici ? `${e.texte} ${lie} ${e.ici[0].toLowerCase()}${e.ici.slice(1)}` : e.texte, { x: M + 18, w: IW - 18, gap: 13 }); };
  a.page(); pages.push(['Le fil de l’année', a.numero()]); a.h1('Le fil de l’année'); a.texte('Deux planètes donnent le rythme. Jupiter montre où l’on vous ouvre la porte, Saturne montre ce que vous construisez.');
  for (const [t, l] of [['Votre chance, avec Jupiter', an.fil.chance], ['Votre chantier, avec Saturne', an.fil.chantier]]) { a.h2(t); for (const x of l) { fort(x.quand[0].toUpperCase() + x.quand.slice(1), 2); a.texte(x.texte); } }
  a.page(); pages.push(['Yod Hé Vav Hé (Les quatre temps)', a.numero()]); a.h1('Yod Hé Vav Hé (Les quatre temps)'); a.texte('Les quatre lettres du Nom rythment votre année, d’un anniversaire à l’autre. Chaque lettre a son élément, son travail et sa question.'); a.y += 4;
  for (const x of an.temps) { he(x.he, M + 44, a.y - 6, 40, C.plum); a.texte(`${x.lettre}, ${x.nom.toLowerCase()}`, { font: 't', size: 16, color: C.ink, x: M + 66, w: IW - 66, gap: 2, lead: 1 }); a.texte(x.dates, { color: C.mute, x: M + 66, w: IW - 66, gap: 2 }); a.texte(x.court, { x: M + 66, w: IW - 66, gap: 24 }); }
  an.temps.forEach((x) => {
    a.page();
    he(x.he, W - M, a.y - 4, 44, C.plum); a.texte(`${x.lettre}, ${x.nom.toLowerCase()}`, { font: 't', size: 21, color: C.ink, w: IW - 70, gap: 2, lead: 1 }); a.texte(x.dates, { color: C.mute, w: IW - 70, gap: 12 });
    fort(x.court, 6); a.texte(x.sens); a.texte(x.long); a.texte(x.natal); if (x.fort) a.texte(`Le domaine le plus touché pendant ce temps : ${x.fort.nom}. Placez-y votre effort principal.`); a.page(); a.h1(`Trois gestes pour ${x.nom.toLowerCase()}`); cases(x.gestes); a.y += 6; a.encart('La question de la lettre', x.question); a.h2('Ma réponse'); lignes();
  });
  an.domaines.forEach((d, i) => {
    const t2 = d.terrain;
    a.page('#6F2358'); if (!i) pages.push(['Vos six domaines', a.numero()]);
    doc.font('t').fontSize(90).fillColor(C.moon).text(String(i + 1), M, 80, { lineBreak: false }); let z = 44; do { z -= 2; doc.font('t').fontSize(z); } while (doc.widthOfString(d.nom) > IW && z > 24); doc.fillColor('#FFFFFF').text(d.nom, M, 390, { width: IW }); doc.font('r').fontSize(16).fillColor(C.rose).text(d.sous, M, doc.y + 6, { width: IW, lineGap: 3 });
    a.page(); a.h1(d.titre); a.texte(`${art(d.planete)[0].toUpperCase()}${art(d.planete).slice(1)} mène ce domaine. Votre appui : ${d.sphere}.`, { font: 'b', color: C.plum }); a.texte(d.texte); a.h2('À quoi vous le reconnaîtrez'); for (const s of d.scenes) a.puce(s); a.y += 6; a.encart('Votre geste', `${d.geste} À éviter : ${d.evite[0].toLowerCase()}${d.evite.slice(1)}`);
    a.page(); a.h1('Chez vous, depuis toujours'); a.texte(`Votre porte d’entrée est en ${t2.signe}, sur ${t2.sphere}. ${t2.force}`); for (const p of t2.planetes) a.puce(`${p.nom} y vit : ${p.sens}.`); a.h2('Ce qui vous coûte'); a.texte(t2.piege); a.h2(`${t2.ange.nom}, ange de ce domaine`); a.texte(t2.ange.don); a.encart('À lui confier', `${t2.ange.question} Il garde le degré de votre ${t2.ange.planete}.`);
    a.page(); a.h1('Vos rencontres'); if (!d.evenements.length) a.texte('Aucune planète lente ne touche une planète clé de ce domaine. L’année y est libre : c’est votre choix qui compte.'); for (const e of d.evenements) rencontre(e, 'Dans ce domaine :');
    const [qMois, plus, moins, qArbre, qGerer] = d.questions, r = d.reponses, nm = (l) => liste(l.map((k) => an.mois[k].nom));
    a.page(); a.h1(qMois); a.texte(`${plus} : ${nm(r.haut)}.`, { font: 'b', color: C.ink, gap: 3 }); if (r.bas.length) a.texte(`${moins} : ${nm(r.bas)}.`, { font: 'b', color: C.ink }); a.y += 6; d.croise.forEach((c, k) => { doc.font('r').fontSize(12.5); a.place(doc.heightOfString(c.texte, { width: IW, lineGap: 4.6 }) + doc.heightOfString(`À faire : ${c.geste}`, { width: IW, lineGap: 4.6 }) + 28 + (r.haut.includes(k) || r.bas.includes(k) ? 34 : 0)); { const h = r.haut.includes(k), b = r.bas.includes(k), x = h ? r.causes[k].porte : b ? r.causes[k].effort : null; fort(`${an.mois[k].nom[0].toUpperCase()}${an.mois[k].nom.slice(1)}${h ? ', mois fort' : b ? ', mois exigeant' : ''}`, 3); if (x) a.texte(`${x.planete === 'Soleil' ? 'Le Soleil' : x.planete} ${h ? 'vous porte' : 'demande un effort'} depuis ${x.sphere}. Au quotidien :`, { gap: 3 }); } a.texte(c.texte, { gap: 3 }); a.texte(`À faire : ${c.geste[0].toLowerCase()}${c.geste.slice(1)}`, { color: C.plum, gap: 15 }); });
    a.page(); a.h1('Semer et récolter'); d.croiseTemps.forEach((c, k) => { const x = an.temps[k]; a.place(100); fort(`${x.lettre}, ${x.nom.toLowerCase()} : ${x.dates}`, 3); a.texte(c.texte, { gap: 3 }); a.texte(`À faire : ${c.geste[0].toLowerCase()}${c.geste.slice(1)}`, { color: C.plum, gap: 9 }); });
    a.y += 12; a.place(290); a.h1(qArbre); a.arbre(W / 2 - 55, a.y, 110, occ, { actif: r.forces[0]?.sphere || t2.sphere }); a.y += 176; for (const [x, l] of [['vous porte', r.forces], ['demande un effort', r.freins]]) for (const s of l) { a.place(70); fort(`${s.sphere} ${x} : ${s.mois.length === 12 ? 'toute l’année' : nm(s.mois)}`, 3); if (!(x !== 'vous porte' && r.forces.some((y) => y.sphere === s.sphere))) a.texte(d.croiseArbre[s.sphere]); }
    a.page(); a.h1(qGerer); cases(d.plan.map((p) => `${p.titre}. ${p.quand}. ${p.texte}`)); a.h2('Ma note, de 1 à 5'); a.texte('En janvier : ........      En juin : ........      En décembre : ........'); a.h2(d.question); lignes();
  });
  an.mois.forEach((m, i) => {
    a.page(); if (!i) pages.push(['Mois par mois', a.numero()]); a.h1(`${m.nom[0].toUpperCase()}${m.nom.slice(1)} ${an.annee}`); a.texte(m.conseil, { font: 'b', color: C.plum }); a.texte(m.posture); a.texte(`Le Soleil éclaire ${m.terrain}. ${m.scene}`);
    if (m.rencontres.length) { a.h2('Les rencontres du mois'); for (const e of m.rencontres) a.puce(`${e.quand} : ${e.titre}. ${e.ici || e.texte}`); }
    a.h2('Les lunes du mois'); for (const l of m.lunes) a.puce(`${l.pleine ? 'Pleine lune' : 'Nouvelle lune'} en ${l.signe}, le ${l.quand}. ${l.texte}`); a.y += 6;
    a.encart('L’action du mois', `${m.action} Le signe que cela marche : ${m.signe[0].toLowerCase()}${m.signe.slice(1)}`); if (a.y + 130 < BAS) { a.h2('Ce que je retiens'); lignes(4); }
  });
  a.page(); a.h1('Mon intention pour l’année'); a.texte('Écrivez une seule phrase. Relisez-la à chaque changement de temps.'); for (let i = 0; i < 8; i++) { doc.moveTo(M, a.y + 40).lineTo(W - M, a.y + 40).lineWidth(1).strokeColor('#B9A9C2').stroke(); a.y += 44; }
  ecrire(); return a.fin(`L’année ${an.annee} ${de(nom)}`);
}
