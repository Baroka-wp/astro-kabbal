/**
 * Tests d'acceptation — thème du 15 avril 1992, 05:35, Natitingou.
 * Couvre les corrections A1, A2, A4, A6, B1 et B2 du plan de correction.
 * Lancement : npm run test:acceptance
 */
import fs from 'fs';
import { genie } from '../src/lib/shemHaMephorash.js';
import { buildReading } from '../src/lib/readingModel.js';
import { buildNatalDescription } from '../src/lib/natalDescription.js';
import { computeDominants, findPlanet } from '../src/lib/astroFormat.js';
import { buildBiorythmeRows, EXACT_BY_RANK } from '../src/lib/biorythme.js';

const a = JSON.parse(fs.readFileSync(new URL('./fixtures/natal-1992-04-15-natitingou.json', import.meta.url)));
const reading = buildReading(a);
const desc = buildNatalDescription(a, reading);
const out = [];
const check = (label, got, expected) => out.push([String(got) === String(expected) ? 'OK ' : 'ÉCHEC', label, `attendu ${expected} · obtenu ${got}`]);

const geniOf = (deg) => { const g = genie(Math.floor(deg / 5) + 1); return `${g.number} ${g.name}`; };
check('Génie 3°11′ Capricorne (Nœud Nord)', geniOf(273.2), '55 Mebahiah');
check('Génie 3°24′ Capricorne (MC)', geniOf(273.41), '55 Mebahiah');
check('Génie 3°24′ Cancer (FC)', geniOf(93.41), '19 Leuviah');
check('Génie 3°11′ Cancer (Nœud Sud)', geniOf(93.2), '19 Leuviah');
check('Génie 4°24′ Balance (Descendant)', geniOf(184.4), '37 Aniel');
check('Génie 14°02′ Poissons (Mars)', geniOf(344.03), '69 Rochel');
check('Génie 29°03′ Vierge (Lune)', geniOf(179.05), '36 Menadel');

const ch = (name) => reading.chapters.find((c) => c.name === name);
check('Score Chesed', `${ch('Chesed').score} ${ch('Chesed').level.label}`, '83 Nœud marqué');
check('Score Geburah', `${ch('Geburah').score} ${ch('Geburah').level.label}`, '37 En tension');
check('Score Netzach', `${ch('Netzach').score} ${ch('Netzach').level.label}`, '30 En tension');
check('Score Hod', ch('Hod').score, 70);
check('Score Yesod', ch('Yesod').score, 70);

const aspectsOf = (n) => ch(n).aspects.map((x) => `${x.aspect} ${x.otherLabel}`).join(' | ');
check('Aspects Hod', aspectsOf('Hod'), 'opposition Lune | square axe nodal | square axe MC–FC');
check('Aspects Yesod', aspectsOf('Yesod'), 'opposition Mercure | square axe nodal | square axe MC–FC');
check('Génie réparateur sur chaque aspect de Hod', ch('Hod').aspects.every((x) => x.angel), true);
check('Génies réparateurs de Hod', ch('Hod').aspects.map((x) => x.genies.map((g) => g.nom).join('+')).join(' | '), 'Menadel | Mebahiah+Leuviah | Mebahiah+Leuviah');

check('Aspect Ascendant carré MC exclu', desc.aspects.some((x) => x.p1.includes('Ascendant') && x.p2.includes('Medium')), false);

const rows = buildBiorythmeRows({ natalAbsDegree: findPlanet(a.planets, 'Soleil').absolute_degree, startDate: new Date(1992, 3, 15) });
check('Biorythme · rang de l’opposition', rows.find((r) => r.aspect === 'Opposition').rank, 37);
check('Biorythme · rangs exacts', Object.keys(EXACT_BY_RANK).map(Number).sort((x, y) => x - y).join(','), '1,7,10,13,19,22,25,28,31,37,43,46,49,52,55,61,64,67');
check('Biorythme · 5 derniers jours hors cycle', rows.filter((r) => !r.inCycle).length, 5);

const dom = computeDominants(a.planets);
check('Éléments pondérés', dom.elements.map((e) => `${e.name} ${e.pct}`).join(', '), 'Feu 43, Terre 36, Air 7, Eau 14');

out.forEach((r) => console.log(r.join(' · ')));
const ok = out.every((r) => r[0] === 'OK ');
console.log(ok ? '\nTOUS LES TESTS PASSENT' : '\nDES TESTS ÉCHOUENT');
if (!ok) process.exit(1);
