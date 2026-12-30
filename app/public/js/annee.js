// Mon année, à explorer : le fil, les six domaines, les douze mois, les quatre temps et l'arbre. Tout se touche, et ce que l'on écrit est gardé.
import { $, $$, esc, cap, api, avis, arbre } from './commun.js';
const COURT = { identite: 'Identité', argent: 'Argent', relations: 'Relations', profession: 'Profession', sante: 'Santé', energie: 'Énergie' };
const total = (m) => m.porte + m.effort, somme = (d) => d.mois.reduce((s, m) => s + total(m), 0);
const ton = ({ porte, effort }) => { const t = porte + effort; return t < 0.15 ? 'Calme' : porte / t >= 0.55 ? 'Vous porte' : porte / t <= 0.35 ? 'Demande un effort' : 'Un peu des deux'; };
const niveau = (x) => (x >= 0.7 ? 'Très présent' : x >= 0.4 ? 'Présent' : 'Discret');
const X = 180, Y = 160, R0 = 24, R1 = 112, pt = (r, a) => `${(X + r * Math.cos(a)).toFixed(1)} ${(Y + r * Math.sin(a)).toFixed(1)}`;
const part = (i, r) => { const a = ((i * 60 - 118.5) * Math.PI) / 180, b = a + (57 * Math.PI) / 180; return `M${pt(R0, a)}L${pt(r, a)}A${r} ${r} 0 0 1 ${pt(r, b)}L${pt(R0, b)}A${R0} ${R0} 0 0 0 ${pt(R0, a)}Z`; };
const colonnes = (l, max, h, attr) => l.map((m, i) => `<button type="button" ${attr}="${i}" aria-label="${m.nom} : ${ton(m).toLowerCase()}"><span class="tour" style="height:${h}px">${m.porte > 0.02 ? `<i class="porte" style="height:${Math.max(3, (m.porte / max) * (h - 4)).toFixed(1)}px"></i>` : ''}${m.effort > 0.02 ? `<i class="effort" style="height:${Math.max(3, (m.effort / max) * (h - 4)).toFixed(1)}px"></i>` : ''}</span><small>${m.nom[0].toUpperCase()}</small></button>`).join('');
const legende = '<p class="cle"><span><i class="porte"></i>Vous porte</span><span><i class="effort"></i>Demande un effort</span></p>';
const passage = (e, lie, ouvert) => `<details ${ouvert ? 'open' : ''}><summary><span><i class="point ${e.porte ? 'porte' : 'effort'}"></i>${esc(e.titre)}<small class="petit" style="display:block">${esc(e.quand)}, ${e.porte ? 'vous porte' : 'demande un effort'}</small></span></summary><div>${e.sens ? `<p>Ce qui est touché : ${esc(e.sens)}.</p>` : ''}<p>${esc(e.texte)}</p>${e.ici ? `<p><b>${lie}</b> ${esc(e.ici)}</p>` : ''}</div></details>`;

export function dessinerAnnee(zone, a) {
  let suivi = a.suivi || {};
  const forts = a.domaines.map(somme), top = Math.max(...forts), n = a.mois.map((m) => m.nom), auj = new Date(), iso = auj.toISOString().slice(0, 10);
  const mois = n.map((nom, i) => a.domaines.reduce((s, d) => ({ nom, porte: s.porte + d.mois[i].porte, effort: s.effort + d.mois[i].effort }), { porte: 0, effort: 0 }));
  let dom = forts.indexOf(top), mo = auj.getFullYear() === a.annee ? auj.getMonth() : 0, te = Math.max(0, a.temps.findIndex((t) => iso >= t.debut && iso <= t.fin)), sp = Object.keys(a.spheres).find((s) => a.spheres[s].visiteurs.length) || 'Tiferet', vue = 'comprendre';
  // Reporté tout de suite à l'écran, puis enregistré : changer d'onglet pendant l'envoi ne perd rien.
  const garder = async (cle, v) => { const avant = suivi; suivi = { ...suivi, [cle]: v }; avancer(); try { suivi = (await api('/api/annee/suivi', { cle, v }, 'PUT')).suivi; avancer(); return true; } catch (e) { suivi = avant; avancer(); avis(e.message); return false; } };
  // Espace insécable avant les signes doubles : jamais de « : » seul en début de ligne.
  const poser = (k, html) => { F(k).innerHTML = html.replace(/ ([:?!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); };
  const coche = (cle, texte) => `<label class="coche"><input type="checkbox" data-coche="${cle}" ${suivi[cle] ? 'checked' : ''}><span>${texte}</span></label>`;
  const note = (cle, question) => `<label class="champ">${esc(question)}<textarea data-note="${cle}" maxlength="1000" placeholder="Écrivez ici. C’est privé, et c’est gardé.">${esc(suivi[cle] || '')}</textarea></label>`;
  zone.innerHTML = `<div class="sommaire" role="navigation" aria-label="Dans cette page">${[['g-domaines', 'Domaines'], ['g-mois', 'Mois'], ['g-temps', 'Quatre temps'], ['g-arbre', 'Arbre']].map(([k, t]) => `<button type="button" class="puce" data-aller="#${k}">${t}</button>`).join('')}</div><div class="avancee" id="g-avancee"></div>
  <div class="duo"><div class="bloc" style="gap:30px"><section class="bloc graphe"><h2>Le fil de l’année</h2>${[['Votre chance', a.fil.chance, 'porte'], ['Votre chantier', a.fil.chantier, 'effort']].map(([t, l, c]) => `<div class="fil ${c}"><b>${t}, avec ${l[0]?.planete || ''}</b>${l.map((x) => `<div><small>${cap(esc(x.quand))}</small><p>${esc(x.texte)}</p></div>`).join('')}</div>`).join('')}</section>
  <section class="bloc graphe" id="g-domaines"><h2>Vos six domaines</h2><p>Plus la part est grande, plus les planètes touchent ce domaine en ${a.annee}. Touchez une part.</p><div class="nuitee"><svg viewBox="0 0 360 320" role="group" aria-label="Vos six domaines">${a.domaines.map((d, i) => { const r = Math.sqrt(R0 ** 2 + (forts[i] / top) * (R1 ** 2 - R0 ** 2)), w = ((i * 60 - 90) * Math.PI) / 180, c = Math.cos(w), x = X + 122 * c, y = Y + 124 * Math.sin(w) + (i === 0 ? -2 : i === 3 ? 14 : 5); return `<g role="button" tabindex="0" data-d="${i}" aria-label="${esc(d.nom)} : ${niveau(forts[i] / top).toLowerCase()}"><path class="fond" d="${part(i, R1)}"/><path class="plein" d="${part(i, r.toFixed(1))}"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${Math.abs(c) < 0.1 ? 'middle' : c > 0 ? 'start' : 'end'}">${COURT[d.id]}</text></g>`; }).join('')}</svg></div><div class="fiche" data-fiche="d"></div></section></div>
  <div class="bloc" style="gap:30px"><section class="bloc graphe" id="g-mois"><h2>Mois par mois</h2><p>Une colonne haute est un mois chargé. Touchez un mois.</p><div class="nuitee"><div class="mois12">${colonnes(mois, Math.max(...mois.map(total)), 130, 'data-m')}</div>${legende}</div><div class="fiche" data-fiche="m"></div></section>
  <section class="bloc graphe" id="g-temps"><h2><span style="white-space:nowrap">Yod Hé Vav Hé</span> <span style="white-space:nowrap">(Les quatre temps)</span></h2><p>Les quatre lettres du Nom rythment votre année, d’un anniversaire à l’autre. Touchez une lettre.</p><div class="nuitee"><div class="lettres" dir="rtl">${a.temps.map((t, i) => `<button type="button" data-t="${i}"><span class="he" lang="he">${t.he}</span><small dir="ltr">${t.nom}</small></button>`).join('')}</div></div><div class="fiche" data-fiche="t"></div></section>
  <section class="bloc graphe" id="g-arbre"><h2>L’année sur votre arbre</h2><p>Les planètes lentes de ${a.annee} se posent sur vos sphères. Touchez une sphère.</p><div data-arbre style="max-width:380px;width:100%;margin:0 auto"></div><div class="fiche" data-fiche="s"></div></section></div></div>`;
  const F = (k) => $(`[data-fiche="${k}"]`, zone), doux = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const voir = (s) => $(s, zone).scrollIntoView({ block: 'start', behavior: doux() }), sur = (s, r, fn) => $$(s, r).forEach((b) => b.addEventListener('click', () => fn(b)));
  function avancer() {
    const pas = a.domaines.flatMap((d) => d.plan.map((_, i) => `pas:${d.id}:${i}`)), faits = pas.filter((k) => suivi[k]).length;
    $('#g-avancee', zone).innerHTML = `<div class="ligne"><b>Mon plan ${a.annee}</b><span class="petit">${faits} pas sur ${pas.length}</span></div><div class="barre"><i style="width:${(faits / pas.length) * 100}%"></i></div>`;
  }
  // Cases, notes et mesures : enregistrées dès que l'on touche, et reportées dans les autres fiches ouvertes.
  function brancher(f) {
    $$('[data-coche]', f).forEach((c) => c.addEventListener('change', async () => { const k = c.dataset.coche, ok = await garder(k, c.checked ? '1' : ''); if (!ok) c.checked = !c.checked; $$(`[data-coche="${k}"]`, zone).forEach((x) => { x.checked = c.checked; }); }));
    $$('[data-note]', f).forEach((t) => t.addEventListener('change', async () => { if (await garder(t.dataset.note, t.value)) avis('C’est gardé.'); }));
    sur('[data-dom]', f, (b) => { dom = Number(b.dataset.dom); vue = b.dataset.vue || vue; ficheD(); voir('#g-domaines'); });
  }
  function ficheD() {
    const d = a.domaines[dom], t = d.terrain, score = suivi[`score:${d.id}`], depart = suivi[`depart:${d.id}`];
    $$('[data-d]', zone).forEach((g) => g.setAttribute('aria-pressed', Number(g.dataset.d) === dom));
    const corps = {
      comprendre: () => `<h3>${esc(d.titre)}</h3><p>${esc(d.texte)}</p><b>Chez vous, depuis toujours</b><p>Votre porte d’entrée est en ${t.signe}, sur ${t.sphere}. ${esc(t.force)}</p>${t.planetes.length ? `<ul class="puces">${t.planetes.map((p) => `<li><b>${p.nom}</b> y vit : ${esc(p.sens)}.</li>`).join('')}</ul>` : ''}<p><b>Ce qui vous coûte.</b> ${esc(t.piege)}</p><b>À quoi vous le reconnaîtrez</b><ul class="puces">${d.scenes.map((s) => `<li>${esc(s)}</li>`).join('')}</ul><div class="ange petit-ange"><div class="ligne"><span class="accent">${esc(t.ange.nom)}, ange de ce domaine</span><span class="he" lang="he" dir="rtl" aria-hidden="true">${t.ange.he}</span></div><p>${esc(t.ange.don)}</p><p>Il garde le degré de votre ${t.ange.planete}. À lui confier : ${esc(t.ange.question)}</p></div>`,
      dates: () => `<b>Ses mois forts</b><div class="mini12">${colonnes(d.mois.map((x, i) => ({ ...x, nom: n[i] })), Math.max(...d.mois.map(total)), 56, 'data-vers')}</div>${legende}<b>Les rencontres de ${a.annee}</b>${d.evenements.length ? `<div>${d.evenements.map((e, i) => passage(e, `Côté ${COURT[d.id].toLowerCase()} :`, !i)).join('')}</div>` : '<p>Aucune planète lente ne touche une planète clé de ce domaine. L’année y est libre : c’est votre choix qui compte.</p>'}<p class="petit">Une date indique un temps fort, quelques jours avant et après.</p>`,
      agir: () => `<div class="encart" style="padding:16px 18px;gap:4px"><b>Votre geste</b><p>${esc(d.geste)}</p></div><b>Votre plan en quatre pas</b>${d.plan.map((p, i) => coche(`pas:${d.id}:${i}`, `<b>${p.titre}</b><small class="petit" style="display:block">${p.quand}</small>${esc(p.texte)}`)).join('')}<b>Où en êtes-vous aujourd’hui ?</b><div class="note5" role="group" aria-label="Votre note de 1 à 5">${[1, 2, 3, 4, 5].map((v) => `<button type="button" class="puce" data-score="${v}" aria-pressed="${String(v) === score}">${v}</button>`).join('')}</div><p class="petit">${score ? `Départ : ${depart} sur 5. Aujourd’hui : ${score} sur 5.${score > depart ? ' Vous avancez.' : ''}` : '1, c’est difficile. 5, c’est solide. Revenez chaque mois pour mesurer le chemin.'}</p>${note(`note:${d.id}`, d.question)}`,
    }[vue]();
    poser('d', `<div class="ligne"><b>${esc(d.nom)}</b><span class="etat">${niveau(forts[dom] / top)}</span></div><div class="onglets" role="tablist">${[['comprendre', 'Comprendre'], ['dates', 'Dates'], ['agir', 'Agir']].map(([k, x]) => `<button type="button" role="tab" data-vue="${k}" aria-selected="${k === vue}">${x}</button>`).join('')}</div>${corps}`);
    brancher(F('d')); sur('.onglets [data-vue]', F('d'), (b) => { vue = b.dataset.vue; ficheD(); }); sur('[data-vers]', F('d'), (b) => { mo = Number(b.dataset.vers); ficheM(); voir('#g-mois'); });
    sur('[data-score]', F('d'), async (b) => { if (await garder(`score:${d.id}`, b.dataset.score)) ficheD(); });
  }
  function ficheM() {
    const m = a.mois[mo], actifs = a.domaines.map((x, i) => [i, total(x.mois[mo])]).filter((x) => x[1] >= 0.4).sort((x, y) => y[1] - x[1]).slice(0, 3), pas = a.domaines.flatMap((d) => d.plan.map((p, i) => ({ ...p, d, i }))).filter((p) => p.mois === mo && p.titre !== 'Mesurer');
    $$('.mois12 [data-m]', zone).forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.m) === mo));
    poser('m', `<div class="ligne"><b>${cap(m.nom)} ${a.annee}</b><span class="etat">${ton(mois[mo])}</span></div><h3>${esc(m.conseil)}</h3><p>${esc(m.posture)}</p><b>Ce qui se présente</b><p>Le Soleil éclaire ${esc(m.terrain)}. ${esc(m.scene)}</p>${m.rencontres.length ? `<b>Les rencontres du mois</b><div>${m.rencontres.map((e) => passage(e, `Côté ${COURT[e.id].toLowerCase()} :`)).join('')}</div>` : ''}<b>Les lunes du mois</b>${m.lunes.map((l) => `<div class="lune-m"><i class="${l.pleine ? 'pleine' : ''}"></i><p><b>${l.pleine ? 'Pleine lune' : 'Nouvelle lune'} en ${l.signe}, le ${l.quand}.</b> ${esc(l.texte)}</p></div>`).join('')}${m.passages.map((x) => `<p class="petit">${esc(x)}.</p>`).join('')}<div class="encart" style="padding:16px 18px;gap:8px">${coche(`fait:${mo}`, `<b>L’action du mois.</b> ${esc(m.action)}`)}<p class="petit">Le signe que cela marche : ${esc(m.signe[0].toLowerCase() + m.signe.slice(1))}</p></div>${pas.length ? `<b>Dans votre plan</b>${pas.map((p) => coche(`pas:${p.d.id}:${p.i}`, `<b>${COURT[p.d.id]}, ${p.titre.toLowerCase()}.</b> ${esc(p.texte)}`)).join('')}` : ''}${actifs.length ? `<b>Les domaines qui bougent</b><div class="heures">${actifs.map(([i]) => `<button type="button" class="puce" data-dom="${i}" data-vue="dates">${COURT[a.domaines[i].id]}</button>`).join('')}</div>` : ''}${note(`mois:${mo}`, `Ce que je retiens ${/^[ao]/.test(m.nom) ? 'd’' : 'de '}${m.nom}`)}`);
    brancher(F('m'));
  }
  function ficheT() {
    const t = a.temps[te];
    $$('[data-t]', zone).forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.t) === te));
    poser('t', `<div class="ligne"><b>${t.lettre}, ${t.nom.toLowerCase()}</b><span class="petit">${t.dates}</span></div><h3>${esc(t.court)}</h3><p>${esc(t.sens)}</p><p>${esc(t.long)}</p><b>Votre part ${{ Feu: 'de feu', Eau: 'd’eau', Air: 'd’air', Terre: 'de terre' }[t.element]}</b><p>${esc(t.natal)}</p>${t.fort ? `<p>Le domaine le plus touché pendant ce temps : <b>${esc(t.fort.nom)}</b>. Placez-y votre effort principal.</p>` : ''}<b>Trois gestes</b>${t.gestes.map((g, i) => coche(`temps:${te}:${i}`, esc(g))).join('')}<div class="encart" style="padding:16px 18px;gap:4px"><b>La question de la lettre</b><p>${esc(t.question)}</p></div>`);
    brancher(F('t'));
  }
  function ficheS(focus) {
    const s = a.spheres[sp];
    $('[data-arbre]', zone).innerHTML = arbre(a.arbre, { choix: sp, clic: true, titre: `Les planètes de ${a.annee} sur l’arbre` });
    poser('s', `<div class="ligne"><b>${sp}, ${s.titre.toLowerCase()}</b><span class="he" lang="he" dir="rtl" aria-hidden="true" style="font-size:24px;color:var(--plum)">${s.he}</span></div><p class="petit">${esc(s.domaine)}</p>${s.visiteurs.length ? `<ul class="puces">${s.visiteurs.map((v) => `<li>${esc(v)}</li>`).join('')}</ul>` : ''}<p>${esc(s.texte)}</p>`);
    $$('[data-sphere]', zone).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); sp = b.dataset.sphere; ficheS(true); })); if (focus) $(`[data-sphere="${sp}"]`, zone).focus({ preventScroll: true });
  }
  sur('[data-aller]', zone, (b) => voir(b.dataset.aller));
  $$('[data-d]', zone).forEach((g) => { const f = () => { dom = Number(g.dataset.d); ficheD(); }; g.addEventListener('click', f); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
  sur('.mois12 [data-m]', zone, (b) => { mo = Number(b.dataset.m); ficheM(); }); sur('[data-t]', zone, (b) => { te = Number(b.dataset.t); ficheT(); });
  avancer(); ficheD(); ficheM(); ficheT(); ficheS();
}
