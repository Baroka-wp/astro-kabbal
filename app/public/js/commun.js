// Outils partagés : réseau, texte, dessin de l'arbre et de la carte.
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export async function api(url, body, method) {
  let r;
  try { r = await fetch(url, { method: method || (body ? 'POST' : 'GET'), headers: body || method ? { 'Content-Type': 'application/json' } : {}, body: body || method ? JSON.stringify(body || {}) : undefined }); } catch { throw Object.assign(new Error('Pas de connexion. Réessayez dans un instant.'), { status: 0 }); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Un problème est survenu. Réessayez.'), { status: r.status });
  return d;
}
let minuterie;
export function avis(t) { const a = $('#avis'); a.textContent = t; if (a.showPopover) { a.popover = 'manual'; if (a.matches(':popover-open')) a.hidePopover(); a.showPopover(); } a.classList.add('vu'); clearTimeout(minuterie); minuterie = setTimeout(() => a.classList.remove('vu'), 4200); } // popover : visible aussi au-dessus d'une fenêtre
export const F = (n) => `${Number(n).toLocaleString('fr-FR').replace(/\s/g, '\u00a0')}\u00a0F`;
export const jour = (iso, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat('fr-FR', { ...o, timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
export const quand = (ms, o = { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }, tz) => new Intl.DateTimeFormat('fr-FR', { ...o, ...(tz ? { timeZone: tz } : {}) }).format(ms);
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const deNom = (n) => (/^[aeiouyhéèêâîôû]/i.test(n) ? `d’${n}` : `de ${n}`), avec = (n) => `avec ${n}`;
const V = '\ufe0e', G = { Soleil: '☉', Lune: '☽', Mercure: '☿', Vénus: '♀', Mars: '♂', Jupiter: '♃', Saturne: '♄', Uranus: '♅', Neptune: '♆', Pluton: '♇' }, ZOD = '♈♉♊♋♌♍♎♏♐♑♒♓';
export const glyphe = (p) => (G[p] ? G[p] + V : 'AC'), rond = (p) => `<span class="rond signe" aria-hidden="true">${glyphe(p)}</span>`;
export const ORDRE = ['Keter', 'Chokmah', 'Binah', 'Chesed', 'Geburah', 'Tiferet', 'Netzach', 'Hod', 'Yesod', 'Malkuth'];
const POS = { Keter: [150, 32], Chokmah: [246, 84], Binah: [54, 84], Chesed: [246, 176], Geburah: [54, 176], Tiferet: [150, 222], Netzach: [246, 290], Hod: [54, 290], Yesod: [150, 330], Malkuth: [150, 400] };
const LIENS = 'Keter-Chokmah Keter-Binah Keter-Tiferet Chokmah-Binah Chokmah-Tiferet Chokmah-Chesed Binah-Tiferet Binah-Geburah Chesed-Geburah Chesed-Tiferet Chesed-Netzach Geburah-Tiferet Geburah-Hod Tiferet-Netzach Tiferet-Yesod Tiferet-Hod Netzach-Hod Netzach-Yesod Netzach-Malkuth Hod-Yesod Hod-Malkuth Yesod-Malkuth'.split(' ').map((x) => x.split('-'));
// occ : { sphère: [planètes] } ; choix : sphère entourée ; clic : rend chaque sphère activable
export function arbre(occ, { nuit = false, noms = true, choix = null, clic = false, titre = 'Arbre de Vie' } = {}) {
  let s = `<svg class="arbre" viewBox="0 0 300 432" ${clic ? `role="group"` : 'role="img"'} aria-label="${esc(titre)}">`;
  s += LIENS.map(([a, b]) => `<path d="M${POS[a]}L${POS[b]}" stroke="${nuit ? '#5B3F6B' : '#D9CCDF'}" stroke-width="2"/>`).join('');
  for (const id of ORDRE) {
    const [x, y] = POS[id], l = occ[id] || [], n = l.length > 2 ? 2 : l.length ? 1 : 0, on = id === choix, chaud = on && nuit;
    const fond = chaud ? '#F4B860' : nuit ? ['#24122F', '#5B3F6B', '#8B2F6F'][n] : ['#fff', '#E9C6DD', '#8B2F6F'][n], enc = chaud ? '#24122F' : nuit || n === 2 ? '#fff' : '#21152B', serre = l.length > 3;
    let g = on ? `<circle cx="${x}" cy="${y}" r="35" fill="none" stroke="${nuit ? '#F4B860' : '#8B2F6F'}" stroke-width="${nuit ? 1.5 : 2.5}"/>` : '';
    g += `<circle class="c" cx="${x}" cy="${y}" r="28" fill="${fond}" stroke="${chaud ? '#F4B860' : nuit ? '#A98CB8' : '#8B2F6F'}" stroke-width="1.5"/>`;
    if (noms) g += `<text x="${x}" y="${y + (l.length ? -3 : 4)}" fill="${enc}">${id}</text>`;
    if (l.length) g += l[0] === 'AC' ? `<text x="${x}" y="${y + (noms ? 13 : 5)}" fill="${enc}">AC</text>` : `<text class="signe" x="${x}" y="${y + (noms ? 14 : 6)}" fill="${enc}" style="font-size:${noms ? (serre ? 13 : 15) : serre ? 15 : 18}px">${l.map(glyphe).join(serre ? '' : ' ')}</text>`;
    s += clic ? `<a href="#" data-sphere="${id}" role="button" aria-pressed="${on}" aria-label="${id}${l.length ? `, ${l.map((p) => (p === 'AC' ? 'Ascendant' : p)).join(', ')}` : ''}">${g}</a>` : g;
  }
  return `${s}</svg>`;
}
export const occuper = (spheres, asc) => Object.fromEntries(spheres.map((s) => [s.id, s.id === 'Malkuth' && asc ? ['AC'] : s.planetes.map((p) => p.nom)]));
export function roue(ciel, sansHeure) {
  const asc = sansHeure ? 0 : ciel.asc, P = (l, r) => { const a = ((180 + l - asc) * Math.PI) / 180; return [150 + r * Math.cos(a), 150 - r * Math.sin(a)].map((v) => v.toFixed(1)); };
  let s = `<svg viewBox="-14 0 314 300" role="img" aria-label="Votre carte du ciel" class="arbre"><circle cx="150" cy="150" r="146" fill="none" stroke="#A98CB8" stroke-width="1.5"/><circle cx="150" cy="150" r="112" fill="none" stroke="#5B3F6B" stroke-width="1.5"/>`;
  for (let i = 0; i < 12; i++) { const t = P(i * 30 + 15, 129); s += `<path d="M${P(i * 30, 112)}L${P(i * 30, 146)}" stroke="#5B3F6B" stroke-width="1.5"/><text class="signe" x="${t[0]}" y="${+t[1] + 7}" fill="#CDBBD6" style="font-size:19px">${ZOD[i]}${V}</text>`; }
  if (!sansHeure) s += `<path d="M38 150H262" stroke="#5B3F6B"/><text x="-4" y="154" fill="#fff">AC</text>`;
  const pl = [], R = [94, 71, 48, 27], E = [15, 20, 29, 45], d = (a, b) => Math.min((a - b + 360) % 360, (b - a + 360) % 360);
  for (const p of [...ciel.planetes].sort((a, b) => a.lon - b.lon)) { let k = 0; while (k < 3 && pl.some((q) => q.k === k && d(q.lon, p.lon) < E[k])) k++; pl.push({ ...p, k }); }
  for (const p of pl) { const [x, y] = P(p.lon, R[p.k]); s += `<text class="signe" x="${x}" y="${+y + 8}" fill="#F4B860" style="font-size:23px">${glyphe(p.nom)}</text>`; }
  return `${s}</svg>`;
}
