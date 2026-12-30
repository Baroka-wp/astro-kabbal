// Mon année part toujours d'un domaine. Chaque lecture s'ouvre dans une fenêtre, d'un seul tenant : le domaine s'y croise avec le mois, le temps et l'arbre.
import { $, $$, esc, cap, api, avis, arbre } from './commun.js';
const COURT = { identite: 'Identité', argent: 'Argent', relations: 'Relations', profession: 'Profession', sante: 'Santé', energie: 'Énergie' };
const total = (m) => m.porte + m.effort, somme = (d) => d.mois.reduce((s, m) => s + total(m), 0);
const ton = ({ porte, effort }) => { const t = porte + effort; return t < 0.15 ? 'Calme' : porte / t >= 0.55 ? 'Vous porte' : porte / t <= 0.35 ? 'Demande un effort' : 'Un peu des deux'; };
const niveau = (x) => (x >= 0.7 ? 'Très présent' : x >= 0.4 ? 'Présent' : 'Discret');
const X = 180, Y = 160, R0 = 24, R1 = 112, pt = (r, a) => `${(X + r * Math.cos(a)).toFixed(1)} ${(Y + r * Math.sin(a)).toFixed(1)}`;
const part = (i, r) => { const a = ((i * 60 - 118.5) * Math.PI) / 180, b = a + (57 * Math.PI) / 180; return `M${pt(R0, a)}L${pt(r, a)}A${r} ${r} 0 0 1 ${pt(r, b)}L${pt(R0, b)}A${R0} ${R0} 0 0 0 ${pt(R0, a)}Z`; };
const colonnes = (l, max, h, attr) => l.map((m, i) => `<button type="button" ${attr}="${i}" aria-label="${m.nom} : ${ton(m).toLowerCase()}"><span class="tour" style="height:${h}px">${m.porte > 0.02 ? `<i class="porte" style="height:${Math.max(3, (m.porte / max) * (h - 4)).toFixed(1)}px"></i>` : ''}${m.effort > 0.02 ? `<i class="effort" style="height:${Math.max(3, (m.effort / max) * (h - 4)).toFixed(1)}px"></i>` : ''}</span><small>${m.nom[0].toUpperCase()}</small></button>`).join('');
const legende = '<p class="cle"><span><i class="porte"></i>Vous porte</span><span><i class="effort"></i>Demande un effort</span></p>';

// Espace insécable avant les signes doubles : jamais de « : » seul en début de ligne.
const net = (h) => h.replace(/ ([:?!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const croix = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

export function dessinerAnnee(zone, a) {
  let suivi = a.suivi || {}, f = null; // f : la fenêtre ouverte { type, i }
  const forts = a.domaines.map(somme), top = Math.max(...forts), n = a.mois.map((m) => m.nom), auj = new Date();
  const pas = a.domaines.flatMap((d) => d.plan.map((p, i) => ({ ...p, i, d, cle: `pas:${d.id}:${i}` }))), faits = () => pas.filter((p) => suivi[p.cle]).length;
  const coche = (cle, texte) => `<label class="coche"><input type="checkbox" data-coche="${cle}" ${suivi[cle] ? 'checked' : ''}><span>${texte}</span></label>`;
  const note = (cle, question) => `<label class="champ">${esc(question)}<textarea data-note="${cle}" rows="4" maxlength="1000" placeholder="Écrivez ici. C’est privé, et c’est gardé.">${esc(suivi[cle] || '')}</textarea></label>`;
  const roue = `<svg viewBox="0 20 360 284" role="group" aria-label="Vos six domaines">${a.domaines.map((d, i) => { const r = Math.sqrt(R0 ** 2 + (forts[i] / top) * (R1 ** 2 - R0 ** 2)), w = ((i * 60 - 90) * Math.PI) / 180, c = Math.cos(w), x = X + 122 * c, y = Y + 124 * Math.sin(w) + (i === 0 ? -2 : i === 3 ? 14 : 5); return `<g role="button" tabindex="0" data-d="${i}" aria-haspopup="dialog" aria-label="${esc(d.nom)} : ${niveau(forts[i] / top).toLowerCase()}"><path class="fond" d="${part(i, R1)}"/><path class="plein" d="${part(i, r.toFixed(1))}"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${Math.abs(c) < 0.1 ? 'middle' : c > 0 ? 'start' : 'end'}">${COURT[d.id]}</text></g>`; }).join('')}</svg>`;
  zone.innerHTML = `<div class="duo"><section class="bloc graphe vue-an"><p>Touchez un domaine pour lire son année.</p><div class="nuitee">${roue}</div></section>
  <div class="tuiles"><button type="button" class="tuile" data-ouvre="fil"><b>Le fil de l’année</b><span>Votre chance et votre chantier</span></button><button type="button" class="tuile" data-ouvre="plan"><b>Mon plan</b><span data-faits></span><span class="barre"><i></i></span></button></div></div>
  <dialog class="modale lecture" aria-labelledby="lecture-t"></dialog>`;
  const D = $('dialog', zone), sur = (s, r, fn) => $$(s, r).forEach((b) => b.addEventListener('click', (e) => fn(b, e)));
  const avancer = () => { $('[data-faits]', zone).textContent = `${faits()} pas sur ${pas.length}`; $('.tuile .barre i', zone).style.width = `${(faits() / pas.length) * 100}%`; };
  // Reporté tout de suite à l'écran, puis enregistré : changer d'onglet pendant l'envoi ne perd rien.
  const garder = async (cle, v) => { const avant = suivi; suivi = { ...suivi, [cle]: v }; avancer(); try { suivi = (await api('/api/annee/suivi', { cle, v }, 'PUT')).suivi; avancer(); return true; } catch (e) { suivi = avant; avancer(); avis(e.message); return false; } };
  const iso = auj.toISOString().slice(0, 10);
  // Chaque domaine s'ouvre sur son meilleur mois et sur la sphère qui le porte le plus.
  let mo = 0, te = Math.max(0, a.temps.findIndex((t) => iso >= t.debut && iso <= t.fin)), sp = null;
  const min = (s) => s[0].toLowerCase() + s.slice(1);
  const carte = (titre, etat, corps, geste) => `<div><h4>${titre}</h4>${etat ? `<span class="etat">${etat}</span>` : ''}</div>${corps}${geste ? `<p class="geste"><b>À faire.</b> ${esc(geste)}</p>` : ''}`;
  const le = (p) => (p === 'Soleil' ? 'le Soleil' : p), enumere = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l[l.length - 1]}` : l[0]);
  // « en janvier, février et juin », « de mars à juin et en octobre »
  const periode = (l) => {
    if (l.length === 12) return 'toute l’année';
    const suites = []; for (const k of l) { const d = suites[suites.length - 1]; if (d && d[1] === k - 1) d[1] = k; else suites.push([k, k]); }
    const longues = suites.filter(([x, y]) => y - x > 1).map(([x, y]) => `${/^[ao]/.test(n[x]) ? 'd’' : 'de '}${n[x]} à ${n[y]}`), seuls = l.filter((k) => suites.some(([x, y]) => y - x <= 1 && k >= x && k <= y)).map((k) => n[k]);
    return enumere([...longues, ...(seuls.length ? [`en ${enumere(seuls)}`] : [])]);
  };
  const passages = (l) => l.map((e) => `<p><i class="point ${e.porte ? 'porte' : 'effort'}"></i><b>${esc(e.quand)}, ${esc(e.titre)}.</b> ${esc(e.texte)}${e.ici ? ` ${esc(e.ici)}` : ''}</p>`).join('');
  const dou = (c) => { const l = [['Ce qui vous porte', c.porte], ['Ce qui demande un effort', c.effort]].filter((x) => x[1]); return l.length ? `<p>${l.map(([t, x]) => `<b>${t} :</b> ${le(x.planete)}, depuis ${x.sphere}.`).join(' ')}</p>` : '<p>Aucune planète lente n’appuie ici : ce mois dépend surtout de vous.</p>'; };
  // Les trois croisements du domaine : avec le mois, avec le temps, avec l'arbre.
  const croix3 = {
    mois(d) { const c = d.croise[mo]; return carte(`${COURT[d.id]} en ${n[mo]}`, ton(d.mois[mo]), `${d.reponses.haut.includes(mo) ? '<p><b>C’est l’un de vos mois les plus forts ici.</b></p>' : d.reponses.bas.includes(mo) ? '<p><b>C’est l’un de vos mois les plus exigeants ici.</b></p>' : ''}${dou(d.reponses.causes[mo])}${passages(c.rencontres)}<p><b>Au quotidien.</b> ${esc(c.texte)}</p>${c.lunes.map((l) => `<p>${esc(l)}</p>`).join('')}`, c.geste); },
    temps(d) { const c = d.croiseTemps[te], t = a.temps[te]; return carte(`${COURT[d.id]}, le temps de ${min(t.nom)}`, `${t.lettre}, ${t.dates}${c.ton ? `<br>${ton(c.ton)}` : ''}`, `<p>${esc(c.texte)}</p>${passages(c.rencontres)}`, c.geste); },
    arbre(d) {
      const s = a.spheres[sp], t = d.terrain, porte = sp === t.sphere;
      return carte(`${COURT[d.id]} sur ${sp}`, `${s.titre}${porte ? '<br>Votre porte d’entrée' : ''}`, `<p>${esc(d.croiseArbre[sp])}</p>${[['Elle vous porte', d.reponses.forces], ['Elle demande un effort', d.reponses.freins]].map(([x, l]) => { const y = l.find((z) => z.sphere === sp); return y ? `<p><b>${x} ${periode(y.mois)}</b>, par ${enumere(y.planetes.map(le))}.</p>` : ''; }).join('')}${porte ? `<p><b>Chez vous, depuis toujours.</b> Ce domaine s’ouvre en ${t.signe}. ${esc(t.force)}</p>${t.planetes.length ? `<ul class="puces">${t.planetes.map((p) => `<li><b>${p.nom}</b> y vit : ${esc(p.sens)}.</li>`).join('')}</ul>` : ''}` : ''}${s.visiteurs.length ? `<p><b>En ${a.annee} :</b> ${esc(s.visiteurs.join(' ; '))}.${sp === d.planeteSphere ? ` ${d.planete} mène ici votre domaine.` : ''}</p>` : porte ? '' : `<p>Aucune planète lente ne s’y pose en ${a.annee}.</p>`}`);
    },
  };

  // Chaque fenêtre est une seule lecture, que l'on fait défiler : { titre, etat, corps }
  const F = {
    domaine(i) {
      const d = a.domaines[i], t = d.terrain, r = d.reponses, [qMois, plus, moins, qArbre, qGerer] = d.questions;
      const puces = (l) => `<div class="heures">${l.map((k) => `<button type="button" class="puce" data-mois="${k}">${cap(n[k])}</button>`).join('')}</div>`;
      const lieux = (titre, l, c) => (l.length ? `<p><b>${titre}</b></p><div class="lieux">${l.map((x) => `<button type="button" data-lieu="${x.sphere}"><i class="point ${c}"></i><span><b>${x.sphere}</b>, ${periode(x.mois)}<small class="petit">par ${enumere(x.planetes.map(le))}</small></span></button>`).join('')}</div>` : '');
      return { titre: d.nom, etat: niveau(forts[i] / top), corps: `<h3>Que se passe-t-il en ${a.annee} ?</h3><p><b>${esc(d.titre)}</b> ${esc(d.texte)}</p><p>À quoi vous le reconnaîtrez :</p><ul class="puces">${d.scenes.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <h3>${qMois.replace(/\S+-\S+/, '<span class="nb">$&</span>')}</h3><p><b>${plus}</b></p>${puces(r.haut)}${r.bas.length ? `<p><b>${moins}</b></p>${puces(r.bas)}` : '<p>Aucun mois ne pèse vraiment sur ce domaine cette année.</p>'}<p>Touchez un mois pour savoir pourquoi, et quoi faire.</p><div class="mini12">${colonnes(d.mois.map((x, k) => ({ ...x, nom: n[k] })), Math.max(...d.mois.map(total)), 56, 'data-mois')}</div>${legende}<section class="croise" aria-live="polite" data-croise="mois"></section>
        <h3>Quand semer, quand récolter ?</h3><p>Yod Hé Vav Hé, les quatre temps. Touchez une lettre.</p><div class="lettres claires" dir="rtl">${a.temps.map((x, k) => `<button type="button" data-temps="${k}"><span class="he" lang="he">${x.he}</span><small dir="ltr">${x.nom}</small></button>`).join('')}</div><section class="croise" aria-live="polite" data-croise="temps"></section>
        <h3>${qArbre}</h3>${lieux('Ce qui vous porte', r.forces, 'porte')}${lieux('Ce qui demande un effort', r.freins, 'effort')}${r.forces.length ? '' : `<p>Aucune sphère ne pousse fort cette année. Votre appui est votre porte d’entrée, ${t.sphere}.</p>`}<section class="croise" aria-live="polite" data-croise="arbre"></section><p>Touchez une autre sphère pour la lire.</p><div class="arbre-an" data-arbre></div>
        <h3>${qGerer}</h3><p><b>Votre piège habituel.</b> ${esc(t.piege)}</p>${d.plan.map((p, k) => coche(`pas:${d.id}:${k}`, `<b>${p.titre}, ${min(p.quand)}.</b> ${esc(p.texte)}`)).join('')}
        <h3>Quel ange peut m’aider ?</h3><p><b>${esc(t.ange.nom)}.</b> ${esc(t.ange.don)} À lui confier : ${esc(t.ange.question)}</p>
        <h3>Où j’en suis ?</h3><div data-note5></div>${note(`note:${d.id}`, d.question)}` };
    },
    fil: () => ({ titre: 'Le fil de l’année', etat: '', corps: `<p>${esc(a.resume)}</p>${[['Ma chance, avec Jupiter', a.fil.chance, 'porte'], ['Mon chantier, avec Saturne', a.fil.chantier, 'effort']].map(([t, l, c]) => `<h3>${t}</h3><div class="fil ${c}">${l.map((x) => `<div><small>${cap(esc(x.quand))}</small><p>${esc(x.texte)}</p></div>`).join('')}</div>`).join('')}` }),
    plan: () => ({ titre: `Mon plan ${a.annee}`, etat: `${faits()} pas sur ${pas.length}`, corps: a.domaines.map((d) => `<h3>${esc(d.nom)}</h3>${pas.filter((p) => p.d === d).map((p) => coche(p.cle, `<b>${p.titre}, ${p.quand[0].toLowerCase()}${p.quand.slice(1)}.</b> ${esc(p.texte)}`)).join('')}`).join('') }),
  };
  // Une note en cours est enregistrée même si la fenêtre se ferme au clavier.
  const sauver = async () => { for (const t of $$('[data-note]', D)) if (t.value.trim() !== (suivi[t.dataset.note] || '').trim() && await garder(t.dataset.note, t.value)) avis('C’est gardé.'); };
  // Seul le bloc croisé change : la lecture reste où elle est.
  function croiser(k, focus) {
    const d = a.domaines[f.i];
    if (k === 'arbre') { $('[data-arbre]', D).innerHTML = arbre(a.arbre, { choix: sp, clic: true, titre: `Les planètes de ${a.annee} sur l’arbre` }); sur('[data-sphere]', D, (b, e) => { e.preventDefault(); sp = b.dataset.sphere; croiser('arbre', true); voir(); }); if (focus) $(`[data-sphere="${sp}"]`, D).focus({ preventScroll: true }); }
    $(`[data-croise="${k}"]`, D).innerHTML = net(croix3[k](d));
    $$('[data-lieu]', D).forEach((b) => b.setAttribute('aria-pressed', b.dataset.lieu === sp));
    for (const [q, v] of [['mois', mo], ['temps', te]]) $$(`[data-${q}]`, D).forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset[q]) === v));
  }
  const voir = () => $('[data-croise="arbre"]', D).scrollIntoView({ block: 'nearest' });
  function mesurer() {
    const id = a.domaines[f.i].id, score = suivi[`score:${id}`], depart = suivi[`depart:${id}`];
    $('[data-note5]', D).innerHTML = `<div class="note5" role="group" aria-label="Votre note de 1 à 5">${[1, 2, 3, 4, 5].map((v) => `<button type="button" class="puce" data-score="${v}" aria-pressed="${String(v) === score}">${v}</button>`).join('')}</div><p class="petit">${score ? `Départ : ${depart} sur 5. Aujourd’hui : ${score} sur 5.${score > depart ? ' Vous avancez.' : ''}` : '1, c’est difficile. 5, c’est solide. Revenez chaque mois.'}</p>`;
    sur('[data-score]', D, async (b) => { const ici = f; if (await garder(`score:${id}`, b.dataset.score) && f === ici) { mesurer(); $(`[data-score="${b.dataset.score}"]`, D).focus({ preventScroll: true }); } });
  }
  const ouvrir = (type, i = 0) => {
    f = { type, i }; const v = F[type](i);
    D.innerHTML = net(`<header><div><h2 id="lecture-t">${esc(v.titre)}</h2>${v.etat ? `<span class="etat">${v.etat}</span>` : ''}</div><button type="button" class="fermer" aria-label="Fermer">${croix}</button></header><div class="corps" tabindex="0">${v.corps}</div>`);
    sur('.fermer', D, () => D.close());
    if (type === 'domaine') { sp = a.domaines[i].reponses.forces[0]?.sphere || a.domaines[i].terrain.sphere; mo = a.domaines[i].plan.find((p) => p.titre === 'Avancer').mois; mesurer(); ['mois', 'temps', 'arbre'].forEach((k) => croiser(k)); sur('[data-mois]', D, (b) => { mo = Number(b.dataset.mois); croiser('mois'); }); sur('[data-lieu]', D, (b) => { sp = b.dataset.lieu; croiser('arbre'); voir(); }); sur('[data-temps]', D, (b) => { te = Number(b.dataset.temps); croiser('temps'); }); }
    $$('[data-coche]', D).forEach((c) => c.addEventListener('change', async () => { if (!(await garder(c.dataset.coche, c.checked ? '1' : ''))) c.checked = !c.checked; if (f.type === 'plan') $('header .etat', D).textContent = `${faits()} pas sur ${pas.length}`; }));
    $$('[data-note]', D).forEach((t) => t.addEventListener('change', sauver));
    D.showModal(); $('.corps', D).scrollTop = 0;
  };
  D.addEventListener('click', (e) => { if (e.target !== D) return; const r = D.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) D.close(); });
  D.addEventListener('close', sauver);
  $$('[data-d]', zone).forEach((g) => { const o = () => ouvrir('domaine', Number(g.dataset.d)); g.addEventListener('click', o); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o(); } }); });
  sur('[data-ouvre]', zone, (b) => ouvrir(b.dataset.ouvre));
  avancer();
}
