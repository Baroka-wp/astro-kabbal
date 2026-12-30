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
    for (const ty of Object.keys(LIENS)) { const r = lien(awa, t, i % 2 ? 'Awa' : 'Koffi', ty, i); rien(r); assert.ok(r.affinites.length && r.eviter.length === 3 && r.gestes.length === 7 && r.gestes.some((g) => g.cle === r.semaine)); assert.equal(new Set(r.gestes.map((g) => g.cle)).size, 7); }
    if (i < 40) { const a = anneeDe(t, d, 2027, true); rien(a); assert.equal(a.mois.length, 12); for (const x of a.domaines) assert.ok(x.moments.length, `${d} ${x.id}`); }
  }
  assert.ok(Object.keys(vus).length >= 6, JSON.stringify(vus));
});
test('le lien se lit en entier', () => { const r = lien(awa, koffi, 'Koffi', 'partenaire'); assert.ok(r.affinites.length > 1 && r.aider && r.alerte.signal && r.parler.phrase); });
test('l’année gratuite ne livre pas les textes', () => { const a = anneeDe(awa, '1990-05-14', 2027, false); assert.ok(a.domaines.every((d) => !d.texte && !d.titre)); assert.equal(a.mois, undefined); });
test('les anges du jour', () => {
  assert.equal(angeDuJour('1990-05-14', '2026-05-14').n, 1); assert.equal(angeDuJour('1990-05-14', '2026-05-13').tour, null);
  assert.equal(anniversaire('1992-02-29', 2027), '2027-02-28'); assert.equal(anniversaire('1992-02-29', 2028), '2028-02-29');
  for (let i = 0, prev = 0; i < 800; i++) { const d = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10), n = angeDuJour('1992-02-29', d).n; assert.notEqual(n, prev, d); prev = n; }
  assert.equal(quatreTemps('1990-05-14', 2027)[0].dates, '14 mai au 13 août');
});
