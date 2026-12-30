// Le ciel de naissance et les planètes de l'année : positions, maisons (Placidus), projection sur l'Arbre.
import * as Astronomy from 'astronomy-engine';
const A = Astronomy.default || Astronomy;

export const PLANETES = ['Soleil', 'Lune', 'Mercure', 'Vénus', 'Mars', 'Jupiter', 'Saturne', 'Uranus', 'Neptune', 'Pluton'];
const CORPS = { Soleil: 'Sun', Lune: 'Moon', Mercure: 'Mercury', Vénus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturne: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptune', Pluton: 'Pluto' };
export const SIGNES = ['Bélier', 'Taureau', 'Gémeaux', 'Cancer', 'Lion', 'Vierge', 'Balance', 'Scorpion', 'Sagittaire', 'Capricorne', 'Verseau', 'Poissons'];
export const SPHERES = ['Keter', 'Chokmah', 'Binah', 'Chesed', 'Geburah', 'Tiferet', 'Netzach', 'Hod', 'Yesod', 'Malkuth'];
// Règle de Kabaleb : une planète se pose sur la sphère dont la planète gouverne le signe qu'elle occupe
// (maîtrises traditionnelles). Keter et Chokmah ne gouvernent aucun signe ; Malkuth reçoit l'Ascendant.
export const SPHERE_DU_SIGNE = ['Geburah', 'Netzach', 'Hod', 'Yesod', 'Tiferet', 'Hod', 'Netzach', 'Geburah', 'Chesed', 'Binah', 'Binah', 'Chesed'];
export const MAITRE = { Binah: 'Saturne', Chesed: 'Jupiter', Geburah: 'Mars', Tiferet: 'Soleil', Netzach: 'Vénus', Hod: 'Mercure', Yesod: 'Lune' };
export const COLONNE = { Binah: 'Rigueur', Geburah: 'Rigueur', Hod: 'Rigueur', Chokmah: 'Miséricorde', Chesed: 'Miséricorde', Netzach: 'Miséricorde', Keter: 'Équilibre', Tiferet: 'Équilibre', Yesod: 'Équilibre', Malkuth: 'Équilibre' };

const R = Math.PI / 180;
export const norm = (x) => ((x % 360) + 360) % 360;
export const ecart = (a, b) => { const d = norm(a - b); return d > 180 ? d - 360 : d; };
export function longitude(p, date) {
  if (p === 'Soleil') return A.SunPosition(date).elon;
  if (p === 'Lune') return A.EclipticGeoMoon(date).lon;
  return A.Ecliptic(A.GeoVector(CORPS[p], A.MakeTime(date), true)).elon;
}
// Nouvelles et pleines lunes d'une année : [{ pleine, date, lon }]. La date est celle de l'heure d'Afrique de l'Ouest (UTC+1).
export function lunaisons(annee) {
  const out = [];
  for (const phase of [0, 180]) for (let t = new Date(Date.UTC(annee, 0, 1) - 36e5); ;) {
    const m = A.SearchMoonPhase(phase, t, 40); if (!m) break;
    const d = new Date(m.date.getTime() + 36e5); if (d.getUTCFullYear() > annee) break;
    if (d.getUTCFullYear() === annee) out.push({ pleine: phase === 180, date: d.toISOString().slice(0, 10), lon: longitude('Lune', m.date) });
    t = new Date(m.date.getTime() + 864e5 * 20);
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
export const signeDe = (l) => SIGNES[Math.floor(norm(l) / 30)];
export const sphereDe = (l) => SPHERE_DU_SIGNE[Math.floor(norm(l) / 30)];

// Heure locale (avec l'histoire du fuseau) vers heure universelle.
export function versUTC(date, heure, tz) {
  const [Y, M, D] = date.split('-').map(Number), [h, m] = heure.split(':').map(Number);
  const vise = Date.UTC(Y, M - 1, D, h, m);
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const local = (t) => { const p = Object.fromEntries(f.formatToParts(new Date(t)).map((x) => [x.type, Number(x.value)])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second); };
  let t = vise;
  for (let i = 0; i < 3; i++) t += vise - local(t);
  return new Date(t);
}

// Douze pointes de maisons. Placidus ; maisons égales près des pôles, où Placidus n'existe pas.
export function maisons(utc, lat, lon) {
  const eps = A.e_tilt(A.MakeTime(utc)).tobl * R, phi = lat * R, ramc = norm(A.SiderealTime(utc) * 15 + lon);
  const ecl = (ra) => norm(Math.atan2(Math.sin(ra * R), Math.cos(ra * R) * Math.cos(eps)) / R);
  const mc = ecl(ramc);
  let asc = norm(Math.atan2(Math.cos(ramc * R), -(Math.sin(ramc * R) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / R);
  if (norm(asc - mc) > 180) asc = norm(asc + 180);
  const c = new Array(13);
  if (Math.abs(lat) > 65) { for (let i = 0; i < 12; i++) c[i + 1] = norm(asc + i * 30); return { asc, mc, pointes: c }; }
  const pointe = (depart, f, nuit) => {
    let ra = norm(ramc + depart);
    for (let i = 0; i < 60; i++) {
      const dec = Math.asin(Math.sin(eps) * Math.sin(ecl(ra) * R)), da = Math.asin(Math.tan(phi) * Math.tan(dec)) / R;
      ra = nuit ? norm(ramc + 180 - f * (90 - da)) : norm(ramc + f * (90 + da));
    }
    return ecl(ra);
  };
  c[10] = mc; c[11] = pointe(30, 1 / 3); c[12] = pointe(60, 2 / 3); c[1] = asc; c[2] = pointe(120, 2 / 3, true); c[3] = pointe(150, 1 / 3, true);
  for (const k of [10, 11, 12, 1, 2, 3]) c[((k + 5) % 12) + 1] = norm(c[k] + 180);
  return { asc, mc, pointes: c };
}
export function maisonDe(l, pointes) {
  for (let h = 1; h <= 12; h++) if (norm(l - pointes[h]) < norm(pointes[(h % 12) + 1] - pointes[h])) return h;
  return 1;
}

const DURS = [['carré', 90, 5], ['opposition', 180, 8], ['conjonction', 0, 8]];
export function aspectsDurs(planetes) {
  const out = [];
  for (let i = 0; i < planetes.length; i++) for (let j = i + 1; j < planetes.length; j++) {
    const d = Math.abs(ecart(planetes[i].lon, planetes[j].lon));
    for (const [nom, angle, orbe] of DURS) if (angle && Math.abs(d - angle) <= orbe) out.push({ a: planetes[i].nom, b: planetes[j].nom, nom });
  }
  return out;
}

// naissance : { date, heure, sansHeure, lat, lon, tz }
export function theme(n) {
  const utc = versUTC(n.date, n.sansHeure ? '12:00' : n.heure, n.tz);
  const lon = Object.fromEntries(PLANETES.map((p) => [p, longitude(p, utc)]));
  let m;
  if (n.sansHeure) { const a = Math.floor(lon.Soleil / 30) * 30; m = { asc: a, mc: norm(a + 270), pointes: [undefined, ...Array.from({ length: 12 }, (_, i) => norm(a + i * 30))] }; }
  else m = maisons(utc, n.lat, n.lon);
  const planetes = PLANETES.map((p) => ({ nom: p, lon: lon[p], signe: signeDe(lon[p]), sphere: sphereDe(lon[p]), maison: n.sansHeure ? null : maisonDe(lon[p], m.pointes) }));
  return { utc: utc.toISOString(), sansHeure: !!n.sansHeure, planetes, asc: m.asc, mc: m.mc, pointes: m.pointes, ascendant: n.sansHeure ? null : signeDe(m.asc), aspects: aspectsDurs(planetes) };
}
