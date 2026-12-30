import test from 'node:test'; import assert from 'node:assert/strict';
import { theme } from '../lib/ciel.js'; import { lecture, principale, angeDuJour, anniversaire } from '../lib/lecture.js'; import { lien } from '../lib/lien.js'; import { anneeDe, quatreTemps } from '../lib/annee.js';
import { parcours, plan } from '../lib/parcours.js'; import { LIENS } from '../lib/textes-lien.js';
const awa = theme({ date: '1990-05-14', heure: '08:35', lat: 6.3654, lon: 2.4183, tz: 'Africa/Porto-Novo' }), koffi = theme({ date: '1987-11-02', heure: '14:20', lat: 6.4969, lon: 2.6289, tz: 'Africa/Porto-Novo' });
const rien = (o, chemin = '') => { for (const [k, v] of Object.entries(o)) { if (v === undefined || (typeof v === 'string' && /undefined|NaN|\{X\}|\[object/.test(v))) assert.fail(`${chemin}.${k} = ${v}`); if (v && typeof v === 'object') rien(v, `${chemin}.${k}`); } };
test('avant l’inscription, une seule sphère se lit', () => {
  const l = lecture(awa, false); rien(l); assert.equal(l.spheres.filter((s) => s.chezVous).length, 1); assert.equal(l.tensions.length, 0);
  assert.deepEqual(l.colonnes.compte, { Rigueur: 6, Équilibre: 1, Miséricorde: 3 }); assert.equal(l.principale.id, 'Netzach');
});
test('200 naissances, avec et sans heure : aucun texte manquant', () => {
  const vus = {};
  for (let i = 0; i < 200; i++) {
    const d = new Date(Date.UTC(1950 + (i % 60), i % 12, 1 + (i * 7) % 28)).toISOString().slice(0, 10), t = theme({ date: d, heure: `${String((i * 5) % 24).padStart(2, '0')}:10`, sansHeure: i % 9 === 0, lat: -30 + (i * 3) % 85, lon: -100 + (i * 11) % 200, tz: 'UTC' });
    const l = lecture(t, true); rien(l); assert.equal(l.spheres.filter((s) => s.chezVous && s.vie.length === 3).length, 10); const e = parcours(l); rien(e); rien(plan(l)); assert.ok(e.length >= 14 && e[0].id === 'essentiel' && e.at(-1).id === 'plan' && e.filter((x) => x.travail).length === 1); vus[l.principale.id] = (vus[l.principale.id] || 0) + 1;
    for (const ty of Object.keys(LIENS)) { const r = lien(awa, t, i % 2 ? 'Awa' : 'Koffi', ty, i); rien(r); assert.ok(r.affinites.length && r.eviter.length === 3 && r.gestes.length >= 4 && r.gestes.some((g) => g.cle === r.semaine)); assert.equal(new Set(r.gestes.map((g) => g.cle)).size, r.gestes.length); for (const g of r.gestes) assert.ok(g.titre && g.source && g.pourquoi.length > 20 && g.faire.length && g.faire.every((f) => f.length > 20) && g.signe && !/\{| à le | de le (?!résumer)| de les |\bque [AEIOU]/.test([g.titre, g.source, g.pourquoi, ...g.faire, g.signe].join())); }
    if (i < 40) { const a = anneeDe(t, d, 2027, true); rien(a); assert.equal(a.mois.length, 12); for (const x of a.domaines) assert.ok(x.moments.length, `${d} ${x.id}`); }
  }
  assert.ok(Object.keys(vus).length >= 6, JSON.stringify(vus));
});
test('le lien se lit en entier', () => { const r = lien(awa, koffi, 'Koffi', 'partenaire'); assert.ok(r.affinites.length > 1 && r.aider && r.alerte.signal && r.parler.phrase); });
test('l’année gratuite ne livre pas les textes', () => { const a = anneeDe(awa, '1990-05-14', 2027, false); assert.ok(a.domaines.every((d) => !d.texte && !d.titre)); assert.equal(a.mois, undefined); assert.ok(a.domaines.every((d) => !d.mois)); });
test('les graphiques de l’année ont douze mois mesurés par domaine', () => { for (const t of [awa, koffi]) { const a = anneeDe(t, '1990-05-14', 2027, true); assert.equal(a.domaines.length, 6); for (const d of a.domaines) { assert.equal(d.mois.length, 12); assert.ok(d.mois.every((m) => m.porte >= 0 && m.effort >= 0 && Number.isFinite(m.porte + m.effort))); assert.ok(d.mois.some((m) => m.porte + m.effort > 0), d.id); } } });
test('les anges du jour', () => {
  assert.equal(angeDuJour('1990-05-14', '2026-05-14').n, 1); assert.equal(angeDuJour('1990-05-14', '2026-05-13').tour, null);
  assert.equal(anniversaire('1992-02-29', 2027), '2027-02-28'); assert.equal(anniversaire('1992-02-29', 2028), '2028-02-29');
  for (let i = 0, prev = 0; i < 800; i++) { const d = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), n = angeDuJour('1992-02-29', d).n; assert.notEqual(n, prev, d); prev = n; }
  assert.equal(quatreTemps('1990-05-14', 2027)[0].dates, '14 mai au 13 août');
});

test('renforcer le lien : tous les textes existent et chaque couple a les siens', async () => {
  const T = await import('../lib/textes-geste.js'), P = ['Soleil', 'Lune', 'Mercure', 'Vénus', 'Mars'], S = ['Binah', 'Chesed', 'Geburah', 'Tiferet', 'Netzach', 'Hod', 'Yesod'];
  for (const p of P) for (const q of P) assert.equal(T.NOEUD[`${p}>${q}`]?.length, 2, `${p}>${q}`);
  for (const s of S) assert.ok(T.BOUCLE_MOI[s] && T.BOUCLE_LUI[s] && T.TROC[s]); assert.equal(Object.keys(T.LUNE).length, 12); assert.equal(Object.keys(T.DISPUTE).length, 10); for (const l of Object.keys(LIENS)) assert.ok(T.INVITER[l]);
  const vus = new Set(); for (let i = 0; i < 60; i++) { const t = theme({ date: `${1960 + i}-${String(1 + (i * 5) % 12).padStart(2, '0')}-${String(1 + (i * 11) % 28).padStart(2, '0')}`, heure: '09:00', lat: 6.36, lon: 2.42, tz: 'Africa/Porto-Novo' }); vus.add(JSON.stringify(lien(awa, t, 'Koffi', 'partenaire').gestes)); } assert.equal(vus.size, 60);
});
test('la lecture riche de l’année est complète pour toutes les naissances', () => {
  const vide = (x, c = 'année') => { if (x === null && c.includes('.causes.')) return; if (typeof x === 'string') { assert.ok(x.trim(), c); assert.ok(!/undefined|null|NaN|\{n\}|\[object/.test(x), `${c} : ${x}`); } else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { assert.notEqual(v, undefined, `${c}.${k}`); vide(v, `${c}.${k}`); } else if (typeof x === 'number') assert.ok(Number.isFinite(x), c); };
  for (let i = 0; i < 120; i++) {
    const date = new Date(Date.UTC(1950 + (i * 7) % 60, i % 12, 1 + (i * 5) % 28)).toISOString().slice(0, 10), t = theme({ date, heure: `${String((i * 5) % 24).padStart(2, '0')}:20`, sansHeure: i % 3 === 0, lat: 6.3654, lon: 2.4183, tz: 'Africa/Porto-Novo' }), a = anneeDe(t, date, 2027, true);
    vide(a); for (const d of a.domaines) { assert.equal(d.plan.length, 4); assert.equal(d.scenes.length, 3); assert.equal(d.croise.length, 12); assert.equal(d.croiseTemps.length, 4); { const r = d.reponses, q = d.plan; assert.equal(d.questions.length, 5); assert.ok(r.haut.length && r.haut.every((m) => !r.bas.includes(m)), `${date} ${d.id}`); assert.ok(r.haut.includes(q.find((x) => x.titre === 'Avancer').mois)); if (r.bas.length) assert.ok(r.bas.includes(q.find((x) => x.titre === 'Tenir').mois)); for (const x of [...r.forces, ...r.freins]) assert.ok(x.planetes.length && x.mois.length); } assert.equal(Object.keys(d.croiseArbre).length, 10); for (const e of d.evenements) assert.equal(d.croise.reduce((n, c) => n + c.rencontres.filter((r) => r.titre === e.titre).length, 0) > 0, true); assert.ok(d.terrain.force && d.question); for (let k = 1; k < 4; k++) assert.ok(d.plan[k].mois >= d.plan[k - 1].mois, `${date} ${d.id}`); }
    assert.ok(a.fil.chance.length && a.fil.chantier.length); assert.equal(Object.keys(a.spheres).length, 10); for (const m of a.mois) assert.ok(m.lunes.length >= 2 && m.action && m.posture); for (const x of a.temps) assert.equal(x.gestes.length, 3);
  }
  const g = anneeDe(awa, '1990-05-14', 2027, false), brut = JSON.stringify(g); assert.equal(g.fil, undefined); assert.equal(g.spheres, undefined); for (const k of ['terrain', 'scenes', 'plan', 'gestes', 'evenements', 'croise']) assert.ok(!brut.includes(`"${k}"`), k);
});
