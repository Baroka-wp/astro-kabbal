import test from 'node:test'; import assert from 'node:assert/strict';
import { theme, ecart } from '../lib/ciel.js';
// Valeurs de référence : moteur Kerykeion (Swiss Ephemeris) de l'API Shem.
const awa = theme({ date: '1990-05-14', heure: '08:35', lat: 6.3654, lon: 2.4183, tz: 'Africa/Porto-Novo' });
const g = (t, n) => t.planetes.find((p) => p.nom === n);
test('positions, maisons et angles d’Awa', () => {
  for (const [n, l, m, s] of [['Soleil', 53.254, 12, 'Netzach'], ['Lune', 282.677, 7, 'Binah'], ['Vénus', 11.469, 10, 'Geburah'], ['Mars', 347.454, 10, 'Chesed'], ['Jupiter', 99.319, 1, 'Yesod'], ['Saturne', 295.268, 8, 'Binah'], ['Pluton', 226.2, 5, 'Geburah']]) {
    const p = g(awa, n); assert.ok(Math.abs(ecart(p.lon, l)) < 0.05, `${n} ${p.lon}`); assert.equal(p.maison, m, n); assert.equal(p.sphere, s, n);
  }
  assert.ok(Math.abs(ecart(awa.asc, 81.45)) < 0.05); assert.ok(Math.abs(ecart(awa.mc, 346.91)) < 0.05);
});
