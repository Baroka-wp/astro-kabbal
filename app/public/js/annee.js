// Mon année tient sur un écran : un graphique à la fois. Chaque lecture s'ouvre dans une fenêtre, découpée en onglets courts.
import { $, $$, esc, cap, api, avis, arbre } from './commun.js';
const COURT = { identite: 'Identité', argent: 'Argent', relations: 'Relations', profession: 'Profession', sante: 'Santé', energie: 'Énergie' };
const total = (m) => m.porte + m.effort, somme = (d) => d.mois.reduce((s, m) => s + total(m), 0);
const ton = ({ porte, effort }) => { const t = porte + effort; return t < 0.15 ? 'Calme' : porte / t >= 0.55 ? 'Vous porte' : porte / t <= 0.35 ? 'Demande un effort' : 'Un peu des deux'; };
const niveau = (x) => (x >= 0.7 ? 'Très présent' : x >= 0.4 ? 'Présent' : 'Discret');
const X = 180, Y = 160, R0 = 24, R1 = 112, pt = (r, a) => `${(X + r * Math.cos(a)).toFixed(1)} ${(Y + r * Math.sin(a)).toFixed(1)}`;
const part = (i, r) => { const a = ((i * 60 - 118.5) * Math.PI) / 180, b = a + (57 * Math.PI) / 180; return `M${pt(R0, a)}L${pt(r, a)}A${r} ${r} 0 0 1 ${pt(r, b)}L${pt(R0, b)}A${R0} ${R0} 0 0 0 ${pt(R0, a)}Z`; };
const colonnes = (l, max, h, attr) => l.map((m, i) => `<button type="button" ${attr}="${i}" aria-label="${m.nom} : ${ton(m).toLowerCase()}"><span class="tour" style="height:${h}px">${m.porte > 0.02 ? `<i class="porte" style="height:${Math.max(3, (m.porte / max) * (h - 4)).toFixed(1)}px"></i>` : ''}${m.effort > 0.02 ? `<i class="effort" style="height:${Math.max(3, (m.effort / max) * (h - 4)).toFixed(1)}px"></i>` : ''}</span><small>${m.nom[0].toUpperCase()}</small></button>`).join('');
const legende = '<p class="cle"><span><i class="porte"></i>Vous porte</span><span><i class="effort"></i>Demande un effort</span></p>';
const passage = (e, lie) => `<details name="rencontre"><summary><span><i class="point ${e.porte ? 'porte' : 'effort'}"></i>${esc(e.titre)}<small class="petit" style="display:block">${esc(e.quand)}, ${e.porte ? 'vous porte' : 'demande un effort'}</small></span></summary><div>${e.sens ? `<p>Ce qui est touché : ${esc(e.sens)}.</p>` : ''}<p>${esc(e.texte)}</p>${e.ici ? `<p><b>${lie}</b> ${esc(e.ici)}</p>` : ''}</div></details>`;

// Espace insécable avant les signes doubles : jamais de « : » seul en début de ligne.
const net = (h) => h.replace(/ ([:?!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const croix = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

export function dessinerAnnee(zone, a) {
  let suivi = a.suivi || {}, f = null; // f : la fenêtre ouverte { type, i, onglet }
  const forts = a.domaines.map(somme), top = Math.max(...forts), n = a.mois.map((m) => m.nom), S = Object.keys(a.spheres);
  const mois = n.map((nom, i) => a.domaines.reduce((s, d) => ({ nom, porte: s.porte + d.mois[i].porte, effort: s.effort + d.mois[i].effort }), { porte: 0, effort: 0 }));
  const pas = a.domaines.flatMap((d) => d.plan.map((p, i) => ({ ...p, i, d, cle: `pas:${d.id}:${i}` }))), faits = () => pas.filter((p) => suivi[p.cle]).length;
  const coche = (cle, texte) => `<label class="coche"><input type="checkbox" data-coche="${cle}" ${suivi[cle] ? 'checked' : ''}><span>${texte}</span></label>`;
  // Un pas du plan : on coche sans ouvrir, on touche le titre pour lire.
  const etape = (cle, titre, quand, texte) => `<details name="pas"><summary><span class="pas"><input type="checkbox" data-coche="${cle}" aria-label="${esc(titre)} : fait" ${suivi[cle] ? 'checked' : ''}><span>${titre}<small class="petit">${quand}</small></span></span></summary><div><p>${esc(texte)}</p></div></details>`;
  const note = (cle, question) => `<label class="champ">${esc(question)}<textarea data-note="${cle}" rows="4" maxlength="1000" placeholder="Écrivez ici. C’est privé, et c’est gardé.">${esc(suivi[cle] || '')}</textarea></label>`;
  const roue = `<svg viewBox="0 20 360 284" role="group" aria-label="Vos six domaines">${a.domaines.map((d, i) => { const r = Math.sqrt(R0 ** 2 + (forts[i] / top) * (R1 ** 2 - R0 ** 2)), w = ((i * 60 - 90) * Math.PI) / 180, c = Math.cos(w), x = X + 122 * c, y = Y + 124 * Math.sin(w) + (i === 0 ? -2 : i === 3 ? 14 : 5); return `<g role="button" tabindex="0" data-d="${i}" aria-haspopup="dialog" aria-label="${esc(d.nom)} : ${niveau(forts[i] / top).toLowerCase()}"><path class="fond" d="${part(i, R1)}"/><path class="plein" d="${part(i, r.toFixed(1))}"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${Math.abs(c) < 0.1 ? 'middle' : c > 0 ? 'start' : 'end'}">${COURT[d.id]}</text></g>`; }).join('')}</svg>`;
  const vues = {
    domaines: ['Domaines', 'Touchez un domaine pour l’ouvrir.', `<div class="nuitee">${roue}</div>`],
    mois: ['Mois', 'Touchez un mois pour l’ouvrir.', `<div class="nuitee"><div class="mois12">${colonnes(mois, Math.max(...mois.map(total)), 210, 'data-m')}</div>${legende}</div>`],
    temps: ['Temps', 'Yod Hé Vav Hé (Les quatre temps)', `<div class="nuitee"><div class="lettres" dir="rtl">${a.temps.map((t, i) => `<button type="button" data-t="${i}" aria-haspopup="dialog"><span class="he" lang="he">${t.he}</span><small dir="ltr">${t.nom}</small></button>`).join('')}</div></div>`],
    arbre: ['Arbre', `Touchez une sphère pour l’ouvrir.`, `<div class="arbre-an">${arbre(a.arbre, { clic: true, titre: `Les planètes de ${a.annee} sur l’arbre` })}</div>`],
  };
  zone.innerHTML = `<div class="duo"><section class="bloc graphe"><div class="onglets" role="tablist" aria-label="Choisir une vue">${Object.entries(vues).map(([k, v]) => `<button type="button" role="tab" data-panneau="${k}">${v[0]}</button>`).join('')}</div>${Object.entries(vues).map(([k, v]) => `<div class="vue-an" role="tabpanel" data-de="${k}"><p>${v[1]}</p>${v[2]}</div>`).join('')}</section>
  <div class="tuiles"><button type="button" class="tuile" data-ouvre="fil"><b>Le fil de l’année</b><span>Votre chance et votre chantier</span></button><button type="button" class="tuile" data-ouvre="plan"><b>Mon plan</b><span data-faits></span><span class="barre"><i></i></span></button></div></div>
  <dialog class="modale lecture" aria-labelledby="lecture-t"></dialog>`;
  const D = $('dialog', zone), sur = (s, r, fn) => $$(s, r).forEach((b) => b.addEventListener('click', (e) => fn(b, e)));
  const avancer = () => { $('[data-faits]', zone).textContent = `${faits()} pas sur ${pas.length}`; $('.tuile .barre i', zone).style.width = `${(faits() / pas.length) * 100}%`; };
  // Reporté tout de suite à l'écran, puis enregistré : changer d'onglet pendant l'envoi ne perd rien.
  const garder = async (cle, v) => { const avant = suivi; suivi = { ...suivi, [cle]: v }; avancer(); try { suivi = (await api('/api/annee/suivi', { cle, v }, 'PUT')).suivi; avancer(); return true; } catch (e) { suivi = avant; avancer(); avis(e.message); return false; } };
  const montrer = (k) => { $$('[data-panneau]', zone).forEach((b) => b.setAttribute('aria-selected', b.dataset.panneau === k)); $$('[data-de]', zone).forEach((p) => { p.hidden = p.dataset.de !== k; }); };

  // Chaque fenêtre : { titre, etat, onglets: [[nom, contenu]], suite: [précédent, suivant] }
  const F = {
    domaine(i) {
      const d = a.domaines[i], t = d.terrain, score = suivi[`score:${d.id}`], depart = suivi[`depart:${d.id}`], lie = `Côté ${COURT[d.id].toLowerCase()} :`;
      return { titre: d.nom, etat: niveau(forts[i] / top), noms: a.domaines.map((x) => COURT[x.id]), onglets: [
        ['Lire', () => `<h3>${esc(d.titre)}</h3><p>${esc(d.texte)}</p><b>À quoi vous le reconnaîtrez</b><ul class="puces">${d.scenes.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`],
        ['Moi', () => `<p>Votre porte d’entrée est en ${t.signe}, sur ${t.sphere}. ${esc(t.force)}</p>${t.planetes.length ? `<ul class="puces">${t.planetes.map((p) => `<li><b>${p.nom}</b> y vit : ${esc(p.sens)}.</li>`).join('')}</ul>` : ''}<p><b>Ce qui vous coûte.</b> ${esc(t.piege)}</p><details><summary><span>${esc(t.ange.nom)}, mon ange ici <span lang="he" dir="rtl" aria-hidden="true" style="color:var(--plum)">${t.ange.he}</span></span></summary><div><p>${esc(t.ange.don)}</p><p>À lui confier : ${esc(t.ange.question)}</p></div></details>`],
        ['Dates', () => `<div class="mini12">${colonnes(d.mois.map((x, k) => ({ ...x, nom: n[k] })), Math.max(...d.mois.map(total)), 56, 'data-vers')}</div>${legende}${d.evenements.length ? `<div>${d.evenements.map((e) => passage(e, lie)).join('')}</div>` : '<p>Aucune planète lente ne touche une planète clé de ce domaine. L’année y est libre : c’est votre choix qui compte.</p>'}`],
        ['Agir', () => `<div class="encart court"><b>Votre geste</b><p>${esc(d.geste)}</p></div><div>${d.plan.map((p, k) => etape(`pas:${d.id}:${k}`, p.titre, p.quand, p.texte)).join('')}</div>`],
        ['Noter', () => `<b>Où en êtes-vous aujourd’hui ?</b><div class="note5" role="group" aria-label="Votre note de 1 à 5">${[1, 2, 3, 4, 5].map((v) => `<button type="button" class="puce" data-score="${v}" aria-pressed="${String(v) === score}">${v}</button>`).join('')}</div><p class="petit">${score ? `Départ : ${depart} sur 5. Aujourd’hui : ${score} sur 5.${score > depart ? ' Vous avancez.' : ''}` : '1, c’est difficile. 5, c’est solide. Revenez chaque mois.'}</p>${note(`note:${d.id}`, d.question)}`]] };
    },
    mois(i) {
      const m = a.mois[i], actifs = a.domaines.map((x, k) => [k, total(x.mois[i])]).filter((x) => x[1] >= 0.4).sort((x, y) => y[1] - x[1]).slice(0, 3), la = pas.filter((p) => p.mois === i && p.titre !== 'Mesurer');
      return { titre: `${cap(m.nom)} ${a.annee}`, etat: ton(mois[i]), noms: n.map(cap), onglets: [
        ['Lire', () => `<h3>${esc(m.conseil)}</h3><p>${esc(m.posture)}</p><p>Le Soleil éclaire ${esc(m.terrain)}. ${esc(m.scene)}</p>${actifs.length ? `<b>Les domaines qui bougent</b><div class="heures">${actifs.map(([k]) => `<button type="button" class="puce" data-dom="${k}">${COURT[a.domaines[k].id]}</button>`).join('')}</div>` : ''}`],
        ['Dates', () => `${m.lunes.map((l) => `<div class="lune-m"><i class="${l.pleine ? 'pleine' : ''}"></i><p><b>${l.pleine ? 'Pleine lune' : 'Nouvelle lune'} en ${l.signe}, le ${l.quand}.</b> ${esc(l.texte)}</p></div>`).join('')}${m.rencontres.length ? `<div>${m.rencontres.map((e) => passage(e, `Côté ${COURT[e.id].toLowerCase()} :`)).join('')}</div>` : ''}${m.passages.map((x) => `<p class="petit">${esc(x)}.</p>`).join('')}`],
        ['Agir', () => `<div class="encart court">${coche(`fait:${i}`, `<b>L’action du mois.</b> ${esc(m.action)}`)}<p class="petit">Le signe que cela marche : ${esc(m.signe[0].toLowerCase() + m.signe.slice(1))}</p></div>${la.length ? `<div>${la.map((p) => etape(p.cle, COURT[p.d.id], p.titre, p.texte)).join('')}</div>` : ''}`],
        ['Noter', () => note(`mois:${i}`, `Ce que je retiens ${/^[ao]/.test(m.nom) ? 'd’' : 'de '}${m.nom}`)]] };
    },
    temps(i) {
      const t = a.temps[i];
      return { titre: `${t.lettre}, ${t.nom.toLowerCase()}`, etat: t.dates, noms: a.temps.map((x) => `${x.lettre}, ${x.nom.toLowerCase()}`), onglets: [
        ['La lettre', () => `<h3>${esc(t.court)}</h3><p>${esc(t.sens)}</p><p>${esc(t.long)}</p>`],
        ['Ma part', () => `<h3>Votre part ${{ Feu: 'de feu', Eau: 'd’eau', Air: 'd’air', Terre: 'de terre' }[t.element]}</h3><p>${esc(t.natal)}</p>${t.fort ? `<p>Le domaine le plus touché pendant ce temps : <b>${esc(t.fort.nom)}</b>. Placez-y votre effort principal.</p>` : ''}`],
        ['Agir', () => `${t.gestes.map((g, k) => coche(`temps:${i}:${k}`, esc(g))).join('')}<div class="encart court"><b>La question de la lettre</b><p>${esc(t.question)}</p></div>`]] };
    },
    sphere(i) {
      const s = a.spheres[S[i]];
      return { titre: `${S[i]}, ${s.titre.toLowerCase()}`, etat: '', noms: S, onglets: [['', () => `<p class="petit">${esc(s.domaine)}</p>${s.visiteurs.length ? `<ul class="puces">${s.visiteurs.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>` : ''}<p>${esc(s.texte)}</p>`]] };
    },
    fil: () => ({ titre: 'Le fil de l’année', etat: '', onglets: [['En bref', () => `<h3>${esc(a.titre)}</h3><p>${esc(a.resume)}</p>`], ...[['Ma chance', a.fil.chance, 'porte', 'Jupiter ouvre une porte.'], ['Mon chantier', a.fil.chantier, 'effort', 'Saturne vous fait construire.']].map(([t, l, c, p]) => [t, () => `<p>${p}</p><div class="fil ${c}">${l.map((x) => `<div><small>${cap(esc(x.quand))}</small><p>${esc(x.texte)}</p></div>`).join('')}</div>`])] }),
    plan: () => ({ titre: `Mon plan ${a.annee}`, etat: `${faits()} sur ${pas.length}`, onglets: ['Préparer', 'Tenir', 'Avancer', 'Mesurer'].map((t) => [t, () => `<div>${pas.filter((p) => p.titre === t).map((p) => etape(p.cle, COURT[p.d.id], p.quand, p.texte)).join('')}</div>`]) }),
  };
  // Une note en cours est enregistrée avant tout changement de contenu, même si la fenêtre se ferme au clavier.
  const sauver = async () => { for (const t of $$('[data-note]', D)) if (t.value.trim() !== (suivi[t.dataset.note] || '').trim() && await garder(t.dataset.note, t.value)) avis('C’est gardé.'); };
  function dessiner(ou) {
    const v = F[f.type](f.i), o = Math.min(f.onglet, v.onglets.length - 1), l = v.noms, tour = (k) => (f.i + k + (l?.length || 0)) % (l?.length || 1);
    D.innerHTML = net(`<header><div><h2 id="lecture-t">${esc(v.titre)}</h2>${v.etat ? `<span class="etat">${v.etat}</span>` : ''}</div><button type="button" class="fermer" aria-label="Fermer">${croix}</button></header>${v.onglets.length > 1 ? `<div class="onglets" role="tablist">${v.onglets.map((x, k) => `<button type="button" role="tab" data-onglet="${k}" aria-selected="${k === o}">${x[0]}</button>`).join('')}</div>` : ''}<div class="corps" ${v.onglets.length > 1 ? 'role="tabpanel"' : ''}>${v.onglets[o][1]()}</div>${l ? `<footer><button type="button" data-va="${tour(-1)}" aria-label="Précédent : ${esc(l[tour(-1)])}">‹ ${esc(l[tour(-1)])}</button><button type="button" data-va="${tour(1)}" aria-label="Suivant : ${esc(l[tour(1)])}">${esc(l[tour(1)])} ›</button></footer>` : ''}`);
    if (ou) $(ou, D)?.focus({ preventScroll: true });
    const aller = (x, cible) => { sauver(); f = { ...f, ...x }; dessiner(cible); };
    sur('.fermer', D, () => D.close());
    sur('[data-onglet]', D, (b) => aller({ onglet: Number(b.dataset.onglet) }, `[data-onglet="${b.dataset.onglet}"]`));
    sur('[data-va]', D, (b) => aller({ i: Number(b.dataset.va) }, `footer button:${b.matches(':first-child') ? 'first' : 'last'}-child`));
    sur('[data-vers]', D, (b) => aller({ type: 'mois', i: Number(b.dataset.vers), onglet: 0 }, '.fermer'));
    sur('[data-dom]', D, (b) => aller({ type: 'domaine', i: Number(b.dataset.dom), onglet: 0 }, '.fermer'));
    sur('[data-score]', D, async (b) => { sauver(); const ici = f; if (await garder(`score:${a.domaines[f.i].id}`, b.dataset.score) && f === ici) dessiner(`[data-score="${b.dataset.score}"]`); });
    $$('[data-coche]', D).forEach((c) => c.addEventListener('change', async () => { if (!(await garder(c.dataset.coche, c.checked ? '1' : ''))) c.checked = !c.checked; if (f.type === 'plan') $('.etat', D).textContent = `${faits()} sur ${pas.length}`; }));
    $$('[data-note]', D).forEach((t) => t.addEventListener('change', sauver));
  }
  const ouvrir = (type, i = 0) => { f = { type, i, onglet: 0 }; dessiner(); D.showModal(); };
  D.addEventListener('click', (e) => { if (e.target !== D) return; const r = D.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) D.close(); });
  D.addEventListener('close', sauver);
  $$('[data-d]', zone).forEach((g) => { const o = () => ouvrir('domaine', Number(g.dataset.d)); g.addEventListener('click', o); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o(); } }); });
  sur('[data-m]', zone, (b) => ouvrir('mois', Number(b.dataset.m))); sur('[data-t]', zone, (b) => ouvrir('temps', Number(b.dataset.t)));
  sur('[data-sphere]', zone, (b, e) => { e.preventDefault(); ouvrir('sphere', S.indexOf(b.dataset.sphere)); });
  sur('[data-ouvre]', zone, (b) => ouvrir(b.dataset.ouvre)); sur('[data-panneau]', zone, (b) => montrer(b.dataset.panneau));
  montrer('domaines'); avancer();
}
