// Shem — serveur : comptes numéro de téléphone + PIN, arbre, proches, année, ange du jour, pawaPay, visio, pilotage, notifications.
import express from 'express';
import webpush from 'web-push';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { theme } from './lib/ciel.js';
import * as cal from './lib/cal.js';
import { dessiner, presenter } from './lib/carte.js';
import { lecture, angeDuJour, plusJours, principale } from './lib/lecture.js';
import { lien } from './lib/lien.js';
import { LIENS } from './lib/textes-lien.js';
import { anneeDe } from './lib/annee.js';
import { parcours, plan } from './lib/parcours.js';
import { livreArbre, livreAnnee, occDe } from './lib/livre.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || '/data';
const PUBLIC_URL = (process.env.PUBLIC_URL || 'https://astro.irotoribaroka.com').replace(/\/$/, '');
const CARTE_API = (process.env.CARTE_API || 'https://astro-api.irotoribaroka.com').replace(/\/$/, '');
const VILLES_API = process.env.VILLES_API || 'https://geocoding-api.open-meteo.com';
const SESSION_DAYS = 180, DAY = 86400e3, JOURS_ESSAI = 7;
const now = () => Date.now();
// L'année proposée : l'année suivante à partir d'octobre, sinon l'année en cours.
const anneeOfferte = () => { const d = new Date(); return Number(process.env.ANNEE) || d.getUTCFullYear() + (d.getUTCMonth() >= 9 ? 1 : 0); };
const OFFRES = {
  livre: { nom: 'Mon livre PDF', montant: 5000, genre: 'livre' },
  visio: { nom: 'Consultation en visio', montant: 15000, genre: 'visio' },
  proche: { nom: 'Livre PDF d’un proche', montant: 5000, genre: 'proche' },
  annee: { nom: 'Mon année', montant: 10000, genre: 'annee' },
  mois: { nom: 'Shem+ un mois', montant: 2000, jours: 30, genre: 'plus' },
  trimestre: { nom: 'Shem+ trois mois', montant: 5000, jours: 90, genre: 'plus' },
};

// ---------- Base ----------
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'shem.db'));
db.exec(`
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, phone TEXT UNIQUE, cle TEXT, pin_hash TEXT NOT NULL, name TEXT NOT NULL, birth TEXT NOT NULL, tz TEXT NOT NULL DEFAULT 'Africa/Porto-Novo',
  notify INTEGER NOT NULL DEFAULT 1, morning_time TEXT NOT NULL DEFAULT '07:00', last_morning TEXT, plus_until INTEGER, disabled INTEGER NOT NULL DEFAULT 0, last_seen INTEGER, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS visites (token TEXT PRIMARY KEY, birth TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS appareils (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS cartes (birth TEXT PRIMARY KEY, svg TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS attempts (k TEXT PRIMARY KEY, fails INTEGER NOT NULL, locked_until INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS people (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, name TEXT NOT NULL, lien TEXT NOT NULL, birth TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS achats (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, quoi TEXT NOT NULL, source TEXT NOT NULL, created_at INTEGER NOT NULL, UNIQUE (user_id, quoi));
CREATE TABLE IF NOT EXISTS payments (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, quoi TEXT NOT NULL, amount INTEGER NOT NULL, promo_id INTEGER, status TEXT NOT NULL DEFAULT 'initiated', raison TEXT, applied INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS visios (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, achat_id INTEGER NOT NULL, slot INTEGER NOT NULL, question TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'prevue', url TEXT, conseil TEXT, rappel INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS visio_slot ON visios(slot) WHERE status = 'prevue';
CREATE UNIQUE INDEX IF NOT EXISTS visio_achat ON visios(achat_id) WHERE status <> 'annulee';
CREATE TABLE IF NOT EXISTS jours (user_id INTEGER NOT NULL, date TEXT NOT NULL, engage INTEGER NOT NULL DEFAULT 0, bilan INTEGER, PRIMARY KEY (user_id, date));
CREATE TABLE IF NOT EXISTS pratiques (user_id INTEGER NOT NULL, sphere TEXT NOT NULL, debut TEXT NOT NULL, PRIMARY KEY (user_id, sphere));
CREATE TABLE IF NOT EXISTS pratique_jours (user_id INTEGER NOT NULL, sphere TEXT NOT NULL, date TEXT NOT NULL, PRIMARY KEY (user_id, sphere, date));
CREATE TABLE IF NOT EXISTS lecons (user_id INTEGER NOT NULL, etape TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', fait_at INTEGER, PRIMARY KEY (user_id, etape));
CREATE TABLE IF NOT EXISTS etapes (quoi TEXT NOT NULL, qui TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (quoi, qui));
CREATE TABLE IF NOT EXISTS annee_suivi (user_id INTEGER NOT NULL, annee INTEGER NOT NULL, cle TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY (user_id, annee, cle));
CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, user_id INTEGER NOT NULL, json TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS announcements (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT NOT NULL, audience TEXT NOT NULL, push INTEGER NOT NULL, banner INTEGER NOT NULL, ends_at INTEGER NOT NULL, sent INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS promos (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT, percent INTEGER NOT NULL, target TEXT NOT NULL, ends_at INTEGER NOT NULL, max_uses INTEGER, uses INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS admin_sessions (token TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS admin_log (id INTEGER PRIMARY KEY AUTOINCREMENT, action TEXT NOT NULL, detail TEXT, created_at INTEGER NOT NULL);
`);
const cacheQ = new Map();
const q = (sql) => { if (!cacheQ.has(sql)) cacheQ.set(sql, db.prepare(sql)); return cacheQ.get(sql); };
// Première version : le téléphone était obligatoire. Il devient facultatif ; on se connecte avec prénom, date et PIN.
const cleDe = (name, date) => `${String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')}|${date}`;
if (!db.prepare('PRAGMA table_info(users)').all().some((c) => c.name === 'cle')) {
  db.prepare('VACUUM INTO ?').run(path.join(DATA_DIR, `avant-pin-${Date.now()}.db`));
  const C = 'id, phone, pin_hash, name, birth, tz, notify, morning_time, last_morning, plus_until, disabled, last_seen, created_at';
  db.exec(`BEGIN; CREATE TABLE users_n (id INTEGER PRIMARY KEY AUTOINCREMENT, phone TEXT UNIQUE, cle TEXT, pin_hash TEXT NOT NULL, name TEXT NOT NULL, birth TEXT NOT NULL, tz TEXT NOT NULL DEFAULT 'Africa/Porto-Novo',
    notify INTEGER NOT NULL DEFAULT 1, morning_time TEXT NOT NULL DEFAULT '07:00', last_morning TEXT, plus_until INTEGER, disabled INTEGER NOT NULL DEFAULT 0, last_seen INTEGER, created_at INTEGER NOT NULL);
    INSERT INTO users_n (${C}) SELECT ${C} FROM users; DROP TABLE users; ALTER TABLE users_n RENAME TO users; COMMIT;`);
  for (const u of db.prepare('SELECT id, name, birth FROM users').all()) db.prepare('UPDATE users SET cle = ? WHERE id = ?').run(cleDe(u.name, JSON.parse(u.birth).date), u.id);
}
db.exec('CREATE INDEX IF NOT EXISTS users_cle ON users(cle)');
if (!db.prepare('PRAGMA table_info(payments)').all().some((c) => c.name === 'devise')) db.exec("ALTER TABLE payments ADD COLUMN devise TEXT NOT NULL DEFAULT 'XOF'");
const colonne = (t, c) => { if (db.prepare(`PRAGMA table_info(${t})`).all().some((x) => x.name === c.split(' ')[0])) return false; db.exec(`ALTER TABLE ${t} ADD COLUMN ${c}`); return true; };
// Une consultation s'achète seule. Les anciennes analyses en comprenaient une : elles gardent ce droit.
if (colonne('achats', 'visio INTEGER NOT NULL DEFAULT 0')) db.exec("UPDATE achats SET visio = 1 WHERE quoi = 'analyse' OR quoi LIKE 'proche:%'");
// La semaine de Shem+ offerte à l'inscription. Les membres déjà inscrits reçoivent ce qui reste de leurs sept premiers jours.
if (colonne('users', 'essai_fin INTEGER')) { db.exec(`UPDATE users SET essai_fin = created_at + ${JOURS_ESSAI * DAY}`); db.prepare('UPDATE users SET plus_until = essai_fin WHERE essai_fin > ? AND COALESCE(plus_until, 0) < essai_fin').run(Date.now()); }
colonne('payments', 'rdv TEXT'); colonne('people', "gestes TEXT NOT NULL DEFAULT '[]'");
for (const c of ['cal_uid TEXT', 'email TEXT', 'cal_cpt TEXT']) if (!db.prepare('PRAGMA table_info(visios)').all().some((x) => x.name === c.split(' ')[0])) db.exec(`ALTER TABLE visios ADD COLUMN ${c}`);
const reglage = (k, def = null) => q('SELECT v FROM settings WHERE k = ?').get(k)?.v ?? def;
const regler = (k, v) => q('INSERT OR REPLACE INTO settings (k, v) VALUES (?, ?)').run(k, v);
if (!reglage('vapid')) regler('vapid', JSON.stringify(webpush.generateVAPIDKeys()));
const vapid = JSON.parse(reglage('vapid'));
webpush.setVapidDetails(PUBLIC_URL.startsWith('https') ? PUBLIC_URL : 'https://astro.irotoribaroka.com', vapid.publicKey, vapid.privateKey);

// ---------- Outils ----------
class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const hashPin = (pin, salt = crypto.randomBytes(16).toString('hex')) => `${salt}:${crypto.scryptSync(pin, salt, 32).toString('hex')}`;
const checkPin = (pin, stored) => { const [salt, hash] = stored.split(':'); return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), crypto.scryptSync(pin, salt, 32)); };
const sameSecret = (a, b) => crypto.timingSafeEqual(crypto.createHash('sha256').update(String(a)).digest(), crypto.createHash('sha256').update(String(b)).digest());
// Numéro international, avec l'indicatif du pays : +229…, +228…, +33…
function normPhone(p) { const s = String(p || '').replace(/[\s.\-()]/g, '').replace(/^00/, '+'); return /^\+[1-9]\d{7,14}$/.test(s) ? s.replace(/^\+229(?=\d{8}$)/, '+22901') : null; }
const validPin = (p) => /^\d{4}$/.test(String(p || ''));
const validDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const validTime = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(t || ''));
const validTz = (tz) => { try { new Intl.DateTimeFormat('fr', { timeZone: String(tz) }); return !!tz; } catch { return false; } };
const ipDe = (req) => String(req.headers['cf-connecting-ip'] || req.ip);
const horloge = (tz, t = now()) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).map((x) => [x.type, x.value])); return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) }; };
function guard(k, max, windowMin) {
  const row = q('SELECT * FROM attempts WHERE k = ?').get(k);
  if (row && row.locked_until > now()) { const m = Math.ceil((row.locked_until - now()) / 60000); throw new HttpError(429, `Trop d’essais. Réessayez dans ${m} minute${m > 1 ? 's' : ''}.`); }
  return {
    fail() { const r = q('SELECT * FROM attempts WHERE k = ?').get(k), fresh = !r || r.updated_at < now() - windowMin * 60000, fails = fresh ? 1 : r.fails + 1, locked = fails >= max ? now() + windowMin * 60000 : 0; q('INSERT OR REPLACE INTO attempts (k, fails, locked_until, updated_at) VALUES (?, ?, ?, ?)').run(k, locked ? 0 : fails, locked, now()); return max - fails; },
    ok() { q('DELETE FROM attempts WHERE k = ?').run(k); },
  };
}
const cookie = (req, name) => { const m = (req.headers.cookie || '').match(new RegExp(`(?:^|; )${name}=([^;]+)`)); return m ? decodeURIComponent(m[1]) : null; };
const poser = (req, res, name, v, age, sameSite = 'lax') => res.cookie(name, v, { httpOnly: true, sameSite, secure: req.secure, maxAge: age, path: '/' });
const jeton = () => crypto.randomBytes(32).toString('base64url');
function ouvrirSession(req, res, id) { const t = jeton(); q('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(t, id, now() + SESSION_DAYS * DAY); poser(req, res, 'shem_sid', t, SESSION_DAYS * DAY); retenir(req, res, id); }
// L'appareil se souvient de la personne : il ne lui demandera plus que son PIN.
function retenir(req, res, id) { const t = jeton(); q('DELETE FROM appareils WHERE token = ?').run(cookie(req, 'shem_app') || ''); q('INSERT INTO appareils (token, user_id, created_at) VALUES (?, ?, ?)').run(t, id, now()); poser(req, res, 'shem_app', t, 400 * DAY); }
const connu = (req) => { const t = cookie(req, 'shem_app'); return t ? q('SELECT u.* FROM appareils a JOIN users u ON u.id = a.user_id WHERE a.token = ?').get(t) : null; };
function membre(req) { const t = cookie(req, 'shem_sid'); return t ? q('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ?').get(t, now()) || null : null; }
function auth(req, _res, next) {
  const u = membre(req);
  if (!u) return next(new HttpError(401, 'Connectez-vous pour continuer.'));
  if (u.disabled) return next(new HttpError(403, 'Ce compte est désactivé. Écrivez-nous pour le rouvrir.'));
  if (!u.last_seen || now() - u.last_seen > 6e5) q('UPDATE users SET last_seen = ? WHERE id = ?').run(now(), u.id);
  req.user = u; next();
}
// Toute personne qui a calculé son arbre : membre, ou visite sans compte.
function visiteur(req, _res, next) {
  const u = membre(req);
  if (u) return auth(req, _res, next);
  const t = cookie(req, 'shem_visite'), v = t && q('SELECT * FROM visites WHERE token = ?').get(t);
  if (!v) return next(new HttpError(401, 'Commencez par votre naissance.'));
  req.visite = v; next();
}
const marquer = (quoi, req) => { const qui = req.user ? `u${req.user.id}` : req.visite ? `v${crypto.createHash('sha256').update(req.visite.token).digest('hex').slice(0, 24)}` : null; if (qui) q('INSERT OR IGNORE INTO etapes (quoi, qui, created_at) VALUES (?, ?, ?)').run(quoi, qui, now()); };
const themes = new Map();
function themeDe(json) { if (!themes.has(json)) { if (themes.size > 500) themes.delete(themes.keys().next().value); themes.set(json, theme(JSON.parse(json))); } return themes.get(json); }
const achete = (u, quoi) => !!u && !!q('SELECT 1 FROM achats WHERE user_id = ? AND quoi = ?').get(u.id, quoi);
// Le livre s'achète seul, ou vient avec la visio. « analyse » : l'ancienne offre.
const aLivre = (u) => achete(u, 'livre') || achete(u, 'analyse');
const estPlus = (u) => (u.plus_until || 0) > now();
const enEssai = (u) => estPlus(u) && u.plus_until === u.essai_fin;
const reserve = (u, quoi) => { if (!estPlus(u)) throw new HttpError(402, `${quoi} : cette fonction fait partie de Shem+.`); };
function lireNaissance(b) {
  const name = String(b?.name || '').trim().replace(/\s+/g, ' '), place = String(b?.place || '').trim(), lat = Number(b?.lat), lon = Number(b?.lon), y = Number(String(b?.date || '').slice(0, 4));
  if (!name || name.length > 40 || /[<>{}]/.test(name)) throw new HttpError(400, 'Indiquez un prénom.');
  if (!validDate(b?.date) || y < 1900 || b.date > new Date().toISOString().slice(0, 10)) throw new HttpError(400, 'Cette date de naissance n’est pas valable.');
  if (!b.sansHeure && !validTime(b?.heure)) throw new HttpError(400, 'Cette heure n’est pas valable. Écrivez-la sur 24 h, comme 08:35.');
  if (!place || place.length > 120 || b.lat == null || b.lon == null || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180) || !validTz(b.tz)) throw new HttpError(400, 'Choisissez votre ville dans la liste.');
  return { name, birth: JSON.stringify({ date: b.date, heure: b.sansHeure ? '12:00' : b.heure, sansHeure: !!b.sansHeure, place, lat, lon, tz: b.tz }) };
}

// ---------- Application ----------
const app = express();
app.set('trust proxy', 1); app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' });
  // Les livres sont personnels : sans cet en-tête, Cloudflare garde les .pdf et peut servir celui d'un autre membre.
  if (/^\/(api|livre)\//i.test(req.path)) res.set({ 'Cache-Control': 'private, no-store', 'CDN-Cache-Control': 'no-store' });
  // L'app ouvre les livres sans « .pdf » : Cloudflare met en cache d'après l'extension. Les anciennes adresses restent valables.
  if (/^\/livre\/[\w/-]+$/.test(req.path)) req.url = req.url.replace(/^[^?]+/, '$&.pdf');
  if (req.path.startsWith('/api/') && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !req.is('application/json')) return next(new HttpError(415, 'Format non pris en charge.'));
  next();
});
const wrap = (fn) => (req, res, next) => Promise.resolve().then(() => fn(req, res, next)).catch(next);

const villes = new Map();
app.get('/api/villes', wrap(async (req, res) => {
  const s = String(req.query.q || '').split(',')[0].trim().toLowerCase().slice(0, 60);
  if (s.length < 2) return res.json({ list: [] });
  if (!villes.has(s)) {
    guard(`villes:${ipDe(req)}`, 200, 10).fail();
    let d;
    try { const r = await fetch(`${VILLES_API}/v1/search?name=${encodeURIComponent(s)}&count=8&language=fr&format=json`, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(String(r.status)); d = await r.json(); } catch (e) { console.error('villes', e.message); throw new HttpError(502, 'La recherche de ville ne répond pas. Réessayez.'); }
    if (villes.size > 2000) villes.clear();
    villes.set(s, (d.results || []).filter((x) => x.timezone).map((x) => ({ place: [...new Set([x.name, x.admin1, x.country].filter(Boolean))].join(', '), lat: x.latitude, lon: x.longitude, tz: x.timezone })));
  }
  res.json({ list: villes.get(s) });
}));

app.post('/api/arbre', wrap((req, res) => {
  guard(`arbre:${ipDe(req)}`, 60, 15).fail();
  const { name, birth } = lireNaissance(req.body); themeDe(birth);
  const t = jeton();
  q('INSERT INTO visites (token, birth, created_at) VALUES (?, ?, ?)').run(t, JSON.stringify({ name, birth }), now());
  q('DELETE FROM visites WHERE created_at < ?').run(now() - 7 * DAY);
  poser(req, res, 'shem_visite', t, 7 * DAY);
  req.visite = { token: t }; marquer('arbre', req);
  res.json({ ok: true });
}));
const moiDe = (req) => { if (req.user) return { name: req.user.name, birth: req.user.birth, tz: req.user.tz }; const v = JSON.parse(req.visite.birth); return { ...v, tz: 'Africa/Porto-Novo' }; };
app.get('/api/arbre', visiteur, wrap((req, res) => {
  const m = moiDe(req), tout = !!req.user;
  res.json({ name: m.name, membre: tout, complete: tout, livre: aLivre(req.user), ...lecture(themeDe(m.birth), tout) });
}));
// L'analyse complète, étape par étape. L'avancée et les notes restent dans l'espace du membre.
const avancee = (u, l = lecture(themeDe(u.birth), true)) => {
  const faits = new Map(q('SELECT etape, note, fait_at FROM lecons WHERE user_id = ?').all(u.id).map((x) => [x.etape, x]));
  const etapes = parcours(l).map((e) => ({ ...e, fait: !!faits.get(e.id)?.fait_at, note: faits.get(e.id)?.note || '' }));
  return { etapes, total: etapes.length, faits: etapes.filter((e) => e.fait).length, suite: etapes.find((e) => !e.fait)?.id || null };
};
app.get('/api/analyse', auth, wrap((req, res) => { const l = lecture(themeDe(req.user.birth), true); marquer('analyse', req); res.json({ name: req.user.name, livre: aLivre(req.user), ...avancee(req.user, l), plan: plan(l), lecture: l }); }));
app.put('/api/analyse/:etape', auth, wrap((req, res) => {
  const u = req.user, a = avancee(u), e = a.etapes.find((x) => x.id === req.params.etape), b = req.body || {};
  if (!e) throw new HttpError(404, 'Cette étape n’existe pas.');
  q('INSERT INTO lecons (user_id, etape, note, fait_at) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, etape) DO UPDATE SET note = excluded.note, fait_at = COALESCE(lecons.fait_at, excluded.fait_at)').run(u.id, e.id, b.note === undefined ? e.note : String(b.note).trim().slice(0, 1000), b.fait ? now() : null);
  const x = avancee(u); if (!x.suite) marquer('fini', req); res.json({ faits: x.faits, total: x.total, suite: x.suite });
}));
// La carte du ciel d'origine, gardée en base dès le premier dessin.
app.get('/api/carte.svg', visiteur, wrap(async (req, res) => {
  const p = req.query.proche ? req.user && q('SELECT name, birth FROM people WHERE id = ? AND user_id = ?').get(Number(req.query.proche), req.user.id) : moiDe(req);
  if (!p) throw new HttpError(404, 'Proche introuvable.');
  let c = q('SELECT svg FROM cartes WHERE birth = ?').get(p.birth)?.svg;
  if (!c) {
    guard(`carte:${ipDe(req)}`, 60, 15).fail();
    try { c = await dessiner(CARTE_API, JSON.parse(p.birth)); } catch (e) { console.error('carte', e.message); throw new HttpError(502, 'La carte ne répond pas. Réessayez.'); }
    q('INSERT OR REPLACE INTO cartes (birth, svg, created_at) VALUES (?, ?, ?)').run(p.birth, c, now());
  }
  res.set({ 'Cache-Control': 'private, no-cache', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox" }).type('image/svg+xml').send(presenter(c, p.name, req.query.vue === 'roue'));
}));
app.post('/api/etape', visiteur, wrap((req, res) => { if (['sphere', 'offre'].includes(req.body?.quoi)) marquer(req.body.quoi, req); res.json({ ok: true }); }));

// Le compte s'ouvre avec la naissance déjà saisie, un numéro et un PIN.
app.post('/api/inscription', wrap((req, res) => {
  const t = cookie(req, 'shem_visite'), v = t && q('SELECT * FROM visites WHERE token = ?').get(t);
  guard(`inscr:${ipDe(req)}`, 40, 60).fail();
  const tel = normPhone(req.body?.phone);
  if (!tel) throw new HttpError(400, 'Ce numéro n’est pas valable. Vérifiez le pays choisi.');
  if (!validPin(req.body?.pin)) throw new HttpError(400, 'Le PIN doit contenir 4 chiffres.');
  if (!v) throw new HttpError(410, 'Votre saisie a expiré. Recommencez votre carte, cela prend une minute.');
  const { name, birth } = JSON.parse(v.birth), tz = validTz(req.body?.tz) ? req.body.tz : 'Africa/Porto-Novo', cle = cleDe(name, JSON.parse(birth).date), pin = String(req.body.pin);
  if (q('SELECT 1 FROM users WHERE phone = ?').get(tel)) throw new HttpError(409, 'Ce numéro a déjà un espace. Connectez-vous avec votre PIN.');
  const t0 = now(), r = q('INSERT INTO users (phone, cle, pin_hash, name, birth, tz, last_seen, created_at, plus_until, essai_fin) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(tel, cle, hashPin(pin), name, birth, tz, t0, t0, t0 + JOURS_ESSAI * DAY, t0 + JOURS_ESSAI * DAY);
  q('DELETE FROM visites WHERE token = ?').run(t);
  ouvrirSession(req, res, Number(r.lastInsertRowid)); res.clearCookie('shem_visite', { path: '/' });
  res.status(201).json({ ok: true });
}));
// Sur un appareil connu, le PIN suffit. Ailleurs : numéro et PIN. Les comptes sans numéro gardent prénom et date de naissance.
app.post('/api/connexion', wrap((req, res) => {
  const { pin, name, date, appareil, phone } = req.body || {}, ip = guard(`ip:${ipDe(req)}`, 30, 15), ici = appareil ? connu(req) : null, parNom = !appareil && phone === undefined, tel = normPhone(phone);
  if (appareil && !ici) throw new HttpError(410, 'Cet appareil ne vous reconnaît plus. Écrivez votre numéro.');
  if (!validPin(pin) || (!ici && (parNom ? !String(name || '').trim() || !validDate(date) : !tel))) { ip.fail(); throw new HttpError(400, ici ? 'Écrivez votre PIN de 4 chiffres.' : parNom ? 'Remplissez votre prénom, votre date de naissance et votre PIN.' : 'Vérifiez votre numéro, son pays et votre PIN.'); }
  const l = ici ? [ici] : parNom ? q('SELECT * FROM users WHERE cle = ? AND phone IS NULL').all(cleDe(name, date)) : q('SELECT * FROM users WHERE phone = ?').all(tel);
  const g = guard(ici || l.length === 1 ? `pin:${(ici || l[0]).id}` : `pin:${tel || cleDe(name, date)}`, 5, 15), u = l.find((x) => checkPin(String(pin), x.pin_hash));
  if (!u) { ip.fail(); const left = g.fail(); throw new HttpError(401, left > 0 ? `${ici ? 'PIN incorrect.' : parNom ? 'Ces informations ne correspondent pas.' : 'Numéro ou PIN incorrect.'} ${left} essai${left > 1 ? 's' : ''} restant${left > 1 ? 's' : ''}.` : 'Trop d’essais. Réessayez dans 15 minutes.'); }
  if (u.disabled) throw new HttpError(403, 'Ce compte est désactivé. Écrivez-nous pour le rouvrir.');
  g.ok(); ouvrirSession(req, res, u.id); res.json({ ok: true });
}));
app.post('/api/code-oublie', wrap((req, res) => {
  const { date, heure, pin } = req.body || {}, p = normPhone(req.body?.phone), ip = guard(`ip:${ipDe(req)}`, 30, 15);
  if (!p || !validDate(date) || !validPin(pin)) { ip.fail(); throw new HttpError(400, 'Remplissez chaque ligne.'); }
  const g = guard(`reset:${p}`, 3, 60), u = q('SELECT * FROM users WHERE phone = ?').get(p), b = u && JSON.parse(u.birth);
  if (!u || u.disabled || b.date !== date || (!b.sansHeure && b.heure !== heure)) { ip.fail(); g.fail(); throw new HttpError(401, 'Ces informations ne correspondent à aucun compte.'); }
  g.ok(); q('UPDATE users SET pin_hash = ? WHERE id = ?').run(hashPin(String(pin)), u.id); q('DELETE FROM sessions WHERE user_id = ?').run(u.id);
  ouvrirSession(req, res, u.id); res.json({ ok: true });
}));
app.post('/api/deconnexion', (req, res) => { const t = cookie(req, 'shem_sid'), s = t && q('SELECT user_id FROM sessions WHERE token = ?').get(t); if (s) { q('DELETE FROM sessions WHERE token = ?').run(t); if (!connu(req)) retenir(req, res, s.user_id); } res.clearCookie('shem_sid', { path: '/' }); res.json({ ok: true }); });
app.post('/api/oublier-appareil', (req, res) => { q('DELETE FROM appareils WHERE token = ?').run(cookie(req, 'shem_app') || ''); res.clearCookie('shem_app', { path: '/' }); res.json({ ok: true }); });

app.get('/api/moi', wrap((req, res) => {
  const u = membre(req);
  if (!u || u.disabled) { const t = cookie(req, 'shem_visite'), v = t && q('SELECT birth FROM visites WHERE token = ?').get(t); return res.json({ membre: false, visite: v ? JSON.parse(v.birth).name : null, connu: connu(req)?.name || null, annee: anneeOfferte() }); }
  const b = JSON.parse(u.birth);
  res.json({ membre: true, name: u.name, phone: u.phone ? `•• •• ${u.phone.slice(-4, -2)} ${u.phone.slice(-2)}` : null, naissance: b, tz: u.tz, notify: !!u.notify, matin: u.morning_time, push: q('SELECT COUNT(*) AS n FROM push_subs WHERE user_id = ?').get(u.id).n,
    livre: aLivre(u), duree: dureeVisio(), avancee: (({ faits, total, suite }) => ({ faits, total, suite }))(avancee(u)), anneeAchetee: achete(u, `annee:${anneeOfferte()}`), plus: estPlus(u), essai: enEssai(u), plusUntil: estPlus(u) ? u.plus_until : null, annee: anneeOfferte() });
}));
app.put('/api/moi/naissance', auth, wrap((req, res) => { const { name, birth } = lireNaissance(req.body); themeDe(birth); q('UPDATE users SET name = ?, birth = ?, cle = ? WHERE id = ?').run(name, birth, cleDe(name, JSON.parse(birth).date), req.user.id); res.json({ ok: true }); }));
// Changer de numéro, ou en ajouter un à un ancien compte.
app.put('/api/moi/telephone', auth, wrap((req, res) => {
  const p = normPhone(req.body?.phone); guard(`tel:${req.user.id}`, 10, 60).fail();
  if (!p) throw new HttpError(400, 'Ce numéro n’est pas valable. Vérifiez le pays choisi.');
  if (q('SELECT 1 FROM users WHERE phone = ? AND id <> ?').get(p, req.user.id)) throw new HttpError(409, 'Ce numéro est déjà lié à un autre espace.');
  q('UPDATE users SET phone = ? WHERE id = ?').run(p, req.user.id); res.json({ ok: true });
}));
app.put('/api/moi/reglages', auth, wrap((req, res) => { const b = req.body || {}, u = req.user; q('UPDATE users SET notify = ?, morning_time = ?, tz = ? WHERE id = ?').run(b.notify ?? !!u.notify ? 1 : 0, validTime(b.matin) ? b.matin : u.morning_time, validTz(b.tz) ? b.tz : u.tz, u.id); res.json({ ok: true }); }));
async function effacer(u) {
  for (const v of q("SELECT * FROM visios WHERE user_id = ? AND status = 'prevue' AND slot > ?").all(u.id, now())) await calAnnuler(v).catch((e) => console.error('cal', e.message));
  for (const p of q('SELECT birth FROM people WHERE user_id = ?').all(u.id)) q('DELETE FROM cartes WHERE birth = ?').run(p.birth);
  for (const t of ['sessions', 'appareils', 'push_subs', 'people', 'jours', 'pratiques', 'pratique_jours', 'lecons', 'annee_suivi', 'achats', 'visios']) q(`DELETE FROM ${t} WHERE user_id = ?`).run(u.id);
  q('DELETE FROM cartes WHERE birth = ?').run(u.birth); q('DELETE FROM users WHERE id = ?').run(u.id);
}
app.delete('/api/moi', auth, wrap(async (req, res) => {
  const g = guard(`suppr:${req.user.id}`, 5, 15);
  if (!checkPin(String(req.body?.pin || ''), req.user.pin_hash)) { g.fail(); throw new HttpError(401, 'PIN incorrect.'); }
  await effacer(req.user); res.clearCookie('shem_app', { path: '/' }); res.clearCookie('shem_sid', { path: '/' }); res.json({ ok: true });
}));

// ---------- Aujourd'hui : le message de l'ange, le bilan, les pratiques ----------
app.get('/api/aujourdhui', auth, wrap((req, res) => {
  const u = req.user, b = JSON.parse(u.birth), date = horloge(u.tz).date, a = angeDuJour(b.date, date), hier = plusJours(date, -1);
  const jh = q('SELECT * FROM jours WHERE user_id = ? AND date = ?').get(u.id, hier), jd = q('SELECT * FROM jours WHERE user_id = ? AND date = ?').get(u.id, date), mois = q('SELECT COUNT(*) AS n, SUM(bilan = 2) AS oui FROM jours WHERE user_id = ? AND date > ? AND bilan IS NOT NULL').get(u.id, plusJours(date, -30));
  const pr = q('SELECT p.sphere, p.debut, (SELECT COUNT(*) FROM pratique_jours j WHERE j.user_id = p.user_id AND j.sphere = p.sphere) AS faits, EXISTS (SELECT 1 FROM pratique_jours j WHERE j.user_id = p.user_id AND j.sphere = p.sphere AND j.date = ?) AS aujourdhui FROM pratiques p WHERE p.user_id = ? ORDER BY p.debut DESC LIMIT 3').all(date, u.id);
  const l = lecture(themeDe(u.birth), true);
  res.json({
    date, name: u.name, plus: estPlus(u), essai: enEssai(u) ? u.plus_until : null, ange: a, engage: !!jd?.engage,
    hier: jh?.engage && jh.bilan == null ? { date: hier, geste: angeDuJour(b.date, hier).geste } : null, mois: { notes: mois.n, faits: mois.oui || 0 },
    suite: [1, 2, 3].map((i) => { const x = angeDuJour(b.date, plusJours(date, i)); return { date: x.date, nom: x.nom, theme: x.theme }; }),
    pratiques: pr.map((p) => { const s = l.spheres.find((x) => x.id === p.sphere); return { ...p, aujourdhui: !!p.aujourdhui, jours: s.pratique.jours, texte: s.pratique.texte, etape: s.pratique.etapes.find((e) => e.jour > p.faits) || null }; }),
    annonces: q('SELECT id, title, body, audience FROM announcements WHERE banner = 1 AND ends_at > ? ORDER BY created_at DESC').all(now()).filter((x) => dansCible(u, x.audience)).slice(0, 2).map(({ audience, ...x }) => x),
    analyse: (({ faits, total, suite, etapes }) => ({ faits, total, suite: etapes.find((e) => e.id === suite) || null }))(avancee(u, l)), duree: dureeVisio(),
    visio: q("SELECT slot, url FROM visios WHERE user_id = ? AND status = 'prevue' AND slot > ? ORDER BY slot LIMIT 1").get(u.id, now() - 36e5) || null, aReserver: droitsVisio(u).length > 0,
  });
}));
app.post('/api/jour', auth, wrap((req, res) => {
  const u = req.user, d = horloge(u.tz).date, b = req.body || {};
  if (b.engage !== undefined) q('INSERT INTO jours (user_id, date, engage) VALUES (?, ?, ?) ON CONFLICT (user_id, date) DO UPDATE SET engage = excluded.engage').run(u.id, d, b.engage ? 1 : 0);
  if (b.bilan !== undefined) { if (![0, 1, 2].includes(b.bilan) || ![d, plusJours(d, -1)].includes(b.date)) throw new HttpError(400, 'Réponse non valable.'); q('INSERT INTO jours (user_id, date, engage, bilan) VALUES (?, ?, 1, ?) ON CONFLICT (user_id, date) DO UPDATE SET bilan = excluded.bilan').run(u.id, b.date, b.bilan); }
  res.json({ ok: true });
}));
app.get('/api/calendrier', auth, wrap((req, res) => {
  const u = req.user, b = JSON.parse(u.birth), d = horloge(u.tz).date, n = estPlus(u) ? 72 : 0;
  res.json({ plus: estPlus(u), jours: Array.from({ length: n }, (_, i) => { const x = angeDuJour(b.date, plusJours(d, i)); return { date: x.date, n: x.n, nom: x.nom, he: x.he, theme: x.theme, tour: x.tour, don: x.don, geste: x.geste }; }) });
}));
app.post('/api/pratique', auth, wrap((req, res) => {
  const u = req.user, s = lecture(themeDe(u.birth), true).spheres.find((x) => x.id === req.body?.sphere), d = horloge(u.tz).date;
  if (!s) throw new HttpError(400, 'Cette sphère n’existe pas.');
  if (req.body.stop) { q('DELETE FROM pratiques WHERE user_id = ? AND sphere = ?').run(u.id, s.id); q('DELETE FROM pratique_jours WHERE user_id = ? AND sphere = ?').run(u.id, s.id); return res.json({ ok: true }); }
  q('INSERT OR IGNORE INTO pratiques (user_id, sphere, debut) VALUES (?, ?, ?)').run(u.id, s.id, d);
  if (req.body.fait) q('INSERT OR IGNORE INTO pratique_jours (user_id, sphere, date) VALUES (?, ?, ?)').run(u.id, s.id, d);
  res.json({ ok: true });
}));

// ---------- Proches ----------
const proche = (req) => { const p = q('SELECT * FROM people WHERE id = ? AND user_id = ?').get(Number(req.params.id), req.user.id); if (!p) throw new HttpError(404, 'Ce proche n’est plus dans votre liste.'); return p; };
// Un proche se lit avec Shem+, ou pour toujours une fois son livre acheté. Sans l'un ni l'autre, sa fiche est gardée, fermée.
const procheOuvert = (u, p) => estPlus(u) || achete(u, `proche:${p.id}`);
app.get('/api/proches', auth, wrap((req, res) => res.json({ plus: estPlus(req.user), liens: LIENS, list: q('SELECT * FROM people WHERE user_id = ? ORDER BY created_at').all(req.user.id).map((p) => ({ id: p.id, name: p.name, lien: LIENS[p.lien], sphere: principale(themeDe(p.birth)), livre: achete(req.user, `proche:${p.id}`), ouvert: procheOuvert(req.user, p) })) })));
app.post('/api/proches', auth, wrap((req, res) => {
  reserve(req.user, 'Ajouter un proche');
  const { name, birth } = lireNaissance(req.body);
  if (!LIENS[req.body.lien]) throw new HttpError(400, 'Choisissez votre lien avec cette personne.');
  if (q('SELECT COUNT(*) AS n FROM people WHERE user_id = ?').get(req.user.id).n >= 30) throw new HttpError(400, 'Votre liste est pleine (30 proches).');
  themeDe(birth);
  res.status(201).json({ id: Number(q('INSERT INTO people (user_id, name, lien, birth, created_at) VALUES (?, ?, ?, ?, ?)').run(req.user.id, name, req.body.lien, birth, now()).lastInsertRowid) });
}));
const relationDe = (u, p) => lien(themeDe(u.birth), themeDe(p.birth), p.name, p.lien, Math.floor(now() / (7 * DAY)));
app.get('/api/proches/:id', auth, wrap((req, res) => {
  const p = proche(req), t = themeDe(p.birth), faits = JSON.parse(p.gestes);
  if (!procheOuvert(req.user, p)) return res.json({ id: p.id, name: p.name, lien: LIENS[p.lien], ouvert: false, livre: false });
  res.json({ id: p.id, name: p.name, ouvert: true, lien: p.lien, naissance: JSON.parse(p.birth), livre: achete(req.user, `proche:${p.id}`), liens: LIENS, arbre: lecture(t, true), relation: relationDe(req.user, p), faits });
}));
app.put('/api/proches/:id', auth, wrap((req, res) => { const p = proche(req), g = req.body?.geste; if (!procheOuvert(req.user, p)) reserve(req.user, 'Vos proches');
  if (g !== undefined) { if (!relationDe(req.user, p).gestes.some((x) => x.cle === g)) throw new HttpError(400, 'Ce geste n’existe pas.'); const f = new Set(JSON.parse(p.gestes)); if (req.body.fait) f.add(g); else f.delete(g); q('UPDATE people SET gestes = ? WHERE id = ?').run(JSON.stringify([...f]), p.id); return res.json({ ok: true }); }
  if (!LIENS[req.body?.lien]) throw new HttpError(400, 'Lien inconnu.'); q('UPDATE people SET lien = ? WHERE id = ?').run(req.body.lien, p.id); res.json({ ok: true }); }));
app.delete('/api/proches/:id', auth, wrap((req, res) => { const p = proche(req); if (achete(req.user, `proche:${p.id}`)) throw new HttpError(409, 'Vous avez acheté son livre : ce proche reste dans votre espace.'); q('DELETE FROM people WHERE id = ?').run(p.id); res.json({ ok: true }); }));

// ---------- Mon année ----------
app.get('/api/annee', visiteur, wrap((req, res) => { const m = moiDe(req), a = anneeOfferte(); const achetee = !!req.user && achete(req.user, `annee:${a}`); res.json({ name: m.name, achetee, ...anneeDe(themeDe(m.birth), JSON.parse(m.birth).date, a, achetee || (!!req.user && estPlus(req.user))), suivi: req.user ? suiviDe(req.user, a) : {} }); }));
// Ce que la personne écrit, coche et mesure dans son année. La première note de chaque domaine est gardée comme point de départ.
const suiviDe = (u, a) => Object.fromEntries(q('SELECT cle, v FROM annee_suivi WHERE user_id = ? AND annee = ?').all(u.id, a).map((x) => [x.cle, x.v]));
const CLE_SUIVI = /^(?:(?:note|score):(?:identite|argent|relations|profession|sante|energie)|pas:(?:identite|argent|relations|profession|sante|energie):[0-3]|temps:[0-3]:[0-2]|mois:(?:[0-9]|1[01])|fait:(?:[0-9]|1[01]))$/;
app.put('/api/annee/suivi', auth, wrap((req, res) => {
  const u = req.user, a = anneeOfferte(), cle = String(req.body?.cle || ''), v = String(req.body?.v ?? '').trim().slice(0, 1000);
  if (!achete(u, `annee:${a}`)) reserve(u, `Mon année ${a}`);
  if (!CLE_SUIVI.test(cle) || (cle.startsWith('score:') && !/^[1-5]$/.test(v))) throw new HttpError(400, 'Réponse non valable.');
  const garder = (k, x) => q('INSERT INTO annee_suivi (user_id, annee, cle, v) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, annee, cle) DO UPDATE SET v = excluded.v').run(u.id, a, k, x);
  if (!v) q('DELETE FROM annee_suivi WHERE user_id = ? AND annee = ? AND cle = ?').run(u.id, a, cle); else garder(cle, v);
  if (cle.startsWith('score:')) q('INSERT OR IGNORE INTO annee_suivi (user_id, annee, cle, v) VALUES (?, ?, ?, ?)').run(u.id, a, cle.replace('score', 'depart'), v);
  res.json({ suivi: suiviDe(u, a) });
}));

// ---------- Livres PDF ----------
const envoyer = (res, doc, nom) => { res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(nom)}.pdf` }); doc.pipe(res); };
const deNom = (n) => (/^[aeiouyhéèêâîôû]/i.test(n) ? `d’${n}` : `de ${n}`);
app.get('/livre/arbre.pdf', auth, wrap((req, res) => { if (!aLivre(req.user)) throw new HttpError(402, 'Ce livre se télécharge après votre achat.'); const b = JSON.parse(req.user.birth), d = horloge(req.user.tz).date; envoyer(res, livreArbre({ nom: req.user.name, naissance: b, theme: themeDe(req.user.birth), date: d }), `L’Arbre de Vie ${deNom(req.user.name)}`); }));
app.get('/livre/proche/:id.pdf', auth, wrap((req, res) => { const p = proche(req); if (!achete(req.user, `proche:${p.id}`)) throw new HttpError(402, 'Ce livre se télécharge après votre achat.'); envoyer(res, livreArbre({ nom: p.name, naissance: JSON.parse(p.birth), theme: themeDe(p.birth), date: horloge(req.user.tz).date, relation: relationDe(req.user, p), moi: req.user.name, occMoi: occDe(themeDe(req.user.birth)) }), `L’Arbre de Vie ${deNom(p.name)}`); }));
app.get('/livre/annee-:an.pdf', auth, wrap((req, res) => { const an = Number(req.params.an); if (!achete(req.user, `annee:${an}`)) throw new HttpError(402, 'Ce livre s’ouvre avec votre lecture de l’année.'); const b = JSON.parse(req.user.birth); envoyer(res, livreAnnee({ nom: req.user.name, naissance: b, theme: themeDe(req.user.birth), annee: anneeDe(themeDe(req.user.birth), b.date, an, true) }), `L’année ${an} ${deNom(req.user.name)}`); }));

// ---------- Paiement pawaPay ----------
// Clé lue dans l'environnement du serveur uniquement. Le statut est toujours redemandé à pawaPay avant d'ouvrir un accès.
const PAWAPAY = process.env.PAWAPAY_API || (process.env.PAWAPAY_MODE === 'live' ? 'https://api.pawapay.io' : 'https://api.sandbox.pawapay.io');
const paiementPret = () => !!process.env.PAWAPAY_API_TOKEN;
async function pawapay(chemin, body) {
  let r;
  try { r = await fetch(`${PAWAPAY}${chemin}`, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${process.env.PAWAPAY_API_TOKEN}`, 'Content-Type': 'application/json', Accept: 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(20000) }); } catch (e) { console.error('pawapay', e.message); throw new HttpError(502, 'Le paiement ne répond pas. Réessayez dans un instant.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { console.error('pawapay', chemin.split('/').slice(0, 3).join('/'), r.status, d.failureReason?.failureCode || ''); throw new HttpError(502, 'Le paiement ne répond pas. Réessayez dans un instant.'); }
  return d;
}
const prolonger = (uid, jours) => { const u = q('SELECT plus_until FROM users WHERE id = ?').get(uid); if (u) q('UPDATE users SET plus_until = ? WHERE id = ?').run(Math.max(now(), u.plus_until || 0) + jours * DAY, uid); };
// Ouvre ce qui a été payé ou offert. Une visio comprend le livre ; une visio ou une année ouvre aussi un mois de Shem+.
function ouvrir(uid, quoi, source) {
  if (OFFRES[quoi]?.genre === 'plus') return prolonger(uid, OFFRES[quoi].jours);
  const visio = quoi === 'visio' || quoi === 'analyse', cle = quoi === 'visio' ? `visio:${source === 'offert' ? crypto.randomUUID() : source}` : quoi;
  const a = q('INSERT OR IGNORE INTO achats (user_id, quoi, source, visio, created_at) VALUES (?, ?, ?, ?, ?)').run(uid, cle, source, visio ? 1 : 0, now());
  if (!a.changes) return; if (quoi === 'visio') q("INSERT OR IGNORE INTO achats (user_id, quoi, source, created_at) VALUES (?, 'livre', ?, ?)").run(uid, source, now());
  if (visio || quoi.startsWith('annee:')) prolonger(uid, 30);
  return Number(a.lastInsertRowid);
}
// Le moment choisi avant de payer est réservé dès que le paiement est confirmé. S'il a été pris entre-temps, le droit reste et la personne en choisit un autre.
const placements = new Map();
async function placer(row, achat) {
  const u = q('SELECT * FROM users WHERE id = ?').get(row.user_id); if (!u || !achat) return;
  try { await reserverVisio(u, { ...JSON.parse(row.rdv), achat }); await notifier(u.id, { title: 'Votre visio est réservée', body: 'Le rendez-vous est dans votre espace.', url: '/#/visio', tag: 'visio' }); }
  catch (e) { console.error('visio après paiement', e.message); await notifier(u.id, { title: 'Choisissez un autre moment', body: 'Votre visio est payée. Le moment choisi n’a pas pu être réservé.', url: '/#/visio', tag: 'visio' }); }
}
async function verifier(id) {
  const row = q('SELECT * FROM payments WHERE id = ?').get(String(id || ''));
  if (!row) return null;
  if (row.applied) { await placements.get(row.id); return 'success'; }
  const r = await pawapay(`/v2/deposits/${encodeURIComponent(row.id)}`), d = r.data || {};
  let status = 'pending', raison = null;
  if (r.status === 'NOT_FOUND') status = now() - row.created_at > 20 * 60e3 ? 'failed' : 'pending';
  else if (d.status === 'FAILED') { status = 'failed'; raison = d.failureReason?.failureCode || null; }
  else if (d.status === 'COMPLETED') { const meta = Array.isArray(d.metadata) ? Object.assign({}, ...d.metadata) : d.metadata || {}; status = d.currency === row.devise && Number(d.amount) >= row.amount && String(meta.userId) === String(row.user_id) ? 'success' : 'failed'; }
  q('UPDATE payments SET status = ?, raison = ? WHERE id = ? AND applied = 0').run(status, raison, row.id);
  if (status === 'success') {
    let achat = null; db.exec('BEGIN IMMEDIATE');
    try {
      if (q('UPDATE payments SET applied = 1 WHERE id = ? AND applied = 0').run(row.id).changes) { if (row.promo_id) q('UPDATE promos SET uses = uses + 1 WHERE id = ?').run(row.promo_id); achat = ouvrir(row.user_id, row.quoi, row.id); }
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
    if (achat && row.rdv) placements.set(row.id, placer(row, achat).finally(() => placements.delete(row.id)));
    await placements.get(row.id);
  }
  return status;
}
function prix(cle, code) {
  const o = OFFRES[cle], c = String(code || '').trim().toUpperCase();
  const p = q('SELECT * FROM promos WHERE active = 1 AND ends_at > ?').all(now()).filter((x) => (x.target === 'tout' || x.target === cle || (x.target === 'plus' && o.genre === 'plus')) && (!x.code || x.code === c) && (!x.max_uses || x.uses < x.max_uses)).sort((a, b) => b.percent - a.percent)[0];
  return p ? { montant: Math.max(100, Math.round((o.montant * (100 - p.percent)) / 10000) * 100), avant: o.montant, promo: { id: p.id, percent: p.percent, fin: p.ends_at } } : { montant: o.montant, avant: null, promo: null };
}
app.get('/api/offres', visiteur, wrap((req, res) => {
  const a = anneeOfferte();
  res.json({ pret: paiementPret(), annee: a, duree: dureeVisio(), codeValide: req.query.code ? Object.keys(OFFRES).some((k) => prix(k, req.query.code).montant < prix(k).montant) : null, offres: Object.fromEntries(Object.entries(OFFRES).map(([k, o]) => [k, { nom: k === 'annee' ? `Mon année ${a}` : o.nom, ...prix(k, req.query.code) }])), achetees: { livre: aLivre(req.user), annee: achete(req.user, `annee:${a}`), plus: !!req.user && estPlus(req.user) } });
}));
// Pays où pawaPay encaisse en franc CFA. XOF et XAF ont la même valeur : le prix affiché ne change pas.
const PAYS = { BEN: 'XOF', CIV: 'XOF', SEN: 'XOF', CMR: 'XAF', COG: 'XAF', GAB: 'XAF' };
app.post('/api/payer', auth, wrap(async (req, res) => {
  const u = req.user, cle = String(req.body?.offre || ''), o = Object.hasOwn(OFFRES, cle) ? OFFRES[cle] : null;
  if (!o) throw new HttpError(400, 'Choisissez une offre.');
  const pays = String(req.body?.pays || 'BEN'), devise = Object.hasOwn(PAYS, pays) ? PAYS[pays] : null;
  if (!devise) throw new HttpError(400, 'Choisissez le pays de votre numéro.');
  let quoi = cle;
  if (cle === 'annee') quoi = `annee:${anneeOfferte()}`;
  if (cle === 'proche') { const p = q('SELECT id FROM people WHERE id = ? AND user_id = ?').get(Number(req.body.proche), u.id); if (!p) throw new HttpError(404, 'Choisissez d’abord un proche.'); quoi = `proche:${p.id}`; }
  if (cle === 'livre' ? aLivre(u) : o.genre !== 'plus' && achete(u, quoi)) throw new HttpError(409, 'C’est déjà ouvert dans votre espace.');
  if (cle === 'visio' && droitsVisio(u).length) throw new HttpError(409, 'Vous avez déjà une consultation payée. Choisissez son moment.');
  if (!paiementPret()) throw new HttpError(503, 'Le paiement arrive très bientôt.');
  guard(`payer:${u.id}`, 10, 60).fail();
  let rdv = null;
  if (cle === 'visio') { const { date, heure } = req.body, email = mailVisio(req.body.email); await libreOuErreur(date, heure, u.id); rdv = JSON.stringify({ date, heure, email, question: questionDe(req.body), slot: creneau(date, heure) }); }
  const pr = prix(cle, req.body?.code), id = crypto.randomUUID();
  q('INSERT INTO payments (id, user_id, quoi, amount, promo_id, devise, rdv, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(id, u.id, quoi, pr.montant, pr.promo?.id || null, devise, rdv, now());
  const court = { livre: 'Shem livre', visio: 'Shem visio', proche: 'Shem livre proche', annee: 'Shem annee', mois: 'Shem plus 1 mois', trimestre: 'Shem plus 3 mois' }[cle];
  const d = await pawapay('/v2/paymentpage', { depositId: id, returnUrl: `${PUBLIC_URL}/paiement`, country: pays, language: 'FR', amountDetails: { amount: String(pr.montant), currency: devise }, reason: court, customerMessage: court, metadata: [{ userId: String(u.id) }, { offer: quoi }, { app: 'shem' }] });
  const url = d.redirectUrl || d.redirectURL;
  if (!url || !/^https?:\/\//.test(url)) throw new HttpError(502, 'Le paiement n’a pas pu démarrer. Réessayez.');
  res.json({ url, id });
}));
app.get('/paiement', wrap(async (req, res) => { const id = String(req.query.depositId || ''); try { await verifier(id); } catch { /* l'écran d'attente revérifie */ } res.redirect(302, `/#/verification?id=${encodeURIComponent(id)}`); }));
app.get('/api/paiement/:id', auth, wrap(async (req, res) => {
  const p = q('SELECT * FROM payments WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!p) throw new HttpError(404, 'Paiement introuvable.');
  { try { await verifier(p.id); } catch { /* réessayé au prochain appel */ } }
  const x = q('SELECT status, quoi, amount FROM payments WHERE id = ?').get(p.id); res.json({ statut: x.status, quoi: x.quoi, montant: x.amount });
}));
app.post('/api/pawapay/callback', wrap(async (req, res) => { const id = req.body?.depositId || req.body?.data?.depositId; if (id) await verifier(id).catch((e) => console.error('callback', e.message)); res.json({ ok: true }); }));
async function reverifier() { if (!paiementPret()) return 0; let n = 0; for (const p of q("SELECT id FROM payments WHERE applied = 0 AND status IN ('initiated', 'pending') AND created_at > ?").all(now() - 2 * DAY)) { if ((await verifier(p.id).catch(() => null)) === 'success') n++; } return n; }
setInterval(reverifier, 5 * 60e3).unref();

// ---------- Consultation en visio ----------
const TZ_VISIO = 'Africa/Porto-Novo';
const HORAIRES = { 2: ['09:00', '11:00', '15:00', '17:30'], 4: ['09:00', '11:00', '15:00', '17:30'], 6: ['09:00', '11:00', '15:00', '17:30'] };
const horaires = () => JSON.parse(reglage('visio_horaires', JSON.stringify(HORAIRES)));
const bloques = () => JSON.parse(reglage('visio_bloques', '[]'));
const creneau = (date, h) => Date.parse(`${date}T${h}:00+01:00`); // Cotonou : UTC+1 toute l'année
function creneaux(jours = 28) {
  const pris = new Set(q("SELECT slot FROM visios WHERE status = 'prevue'").all().map((x) => x.slot)), H = horaires(), B = new Set(bloques()), d0 = horloge(TZ_VISIO).date, out = [];
  for (let i = 1; i <= jours; i++) { const date = plusJours(d0, i), l = (H[new Date(`${date}T00:00:00Z`).getUTCDay()] || []).filter((h) => !B.has(date) && creneau(date, h) > now() + 18 * 36e5 && !pris.has(creneau(date, h))); if (l.length) out.push({ date, heures: l }); }
  return out;
}
// Cal.com, quand il est branché, donne les horaires et tient l'agenda.
const calCpt = () => JSON.parse(reglage('visio_cal', 'null')), dureeVisio = () => calCpt()?.duree || 30;
const calDe = (v) => JSON.parse(v.cal_cpt);
let calVu = { t: 0 };
async function libresVisio(uid) {
  const c = calCpt(); if (!c) return creneaux();
  if (uid || calVu.k !== c.nom + c.slug || calVu.t < now() - 6e4) {
    let l; try { l = await cal.creneaux(c, 28, uid); } catch (e) { console.error('cal', e.message); throw new HttpError(502, 'L’agenda ne répond pas. Réessayez dans un instant.'); }
    const m = new Map(); for (const { debut } of l) { const z = horloge(TZ_VISIO, debut); if (!m.has(z.date)) m.set(z.date, []); m.get(z.date).push([z.minutes / 60 | 0, z.minutes % 60].map((x) => String(x).padStart(2, '0')).join(':')); }
    const jours = [...m].map(([date, heures]) => ({ date, heures })); if (uid) return jours; calVu = { t: now(), k: c.nom + c.slug, jours };
  }
  return calVu.jours;
}
const calAnnuler = async (v) => { if (v.cal_uid) await cal.annuler(calDe(v), v.cal_uid); calVu.t = 0; };
// Reprend ce qui a changé dans Cal.com : déplacement, annulation, lien de la visio.
async function calSuivre(v) {
  try {
    const b = await cal.etat(calDe(v), v.cal_uid);
    if (['cancelled', 'rejected'].includes(b.statut)) { if (!q("UPDATE visios SET status = 'annulee' WHERE id = ? AND status = 'prevue' AND cal_uid = ?").run(v.id, v.cal_uid).changes) return; return await notifier(v.user_id, { title: 'Votre visio est à replacer', body: 'Choisissez un nouveau moment dans votre espace.', url: '/#/visio', tag: 'visio' }); }
    if (!b.slot || (b.uid === v.cal_uid && b.slot === v.slot && (!b.url || b.url === v.url))) return;
    q("UPDATE visios SET slot = ?, url = COALESCE(?, url), cal_uid = ?, rappel = CASE WHEN slot = ? THEN rappel ELSE 0 END WHERE id = ? AND cal_uid = ?").run(b.slot, b.url, b.uid, b.slot, v.id, v.cal_uid);
    if (b.slot !== v.slot) await notifier(v.user_id, { title: 'Votre visio change d’horaire', body: 'Le nouveau moment est dans votre espace.', url: '/#/visio', tag: 'visio' });
  } catch (e) { console.error('cal suivi', e.message); }
}
const calSuivreTout = async () => { for (const v of q("SELECT * FROM visios WHERE status = 'prevue' AND cal_uid IS NOT NULL AND slot > ? ORDER BY slot LIMIT 60").all(now() - 36e5)) await calSuivre(v); };
setInterval(calSuivreTout, 10 * 60e3).unref();
const droitsVisio = (u) => q("SELECT a.id, a.quoi FROM achats a WHERE a.user_id = ? AND a.visio = 1 AND NOT EXISTS (SELECT 1 FROM visios v WHERE v.achat_id = a.id AND v.status <> 'annulee') ORDER BY a.created_at").all(u.id);
const nomAchat = (quoi) => (!quoi.startsWith('proche:') ? 'Mon arbre' : `Avec ${q('SELECT name FROM people WHERE id = ?').get(Number(quoi.slice(7)))?.name || 'mon proche'}`);
app.get('/api/visio', auth, wrap(async (req, res) => {
  const mail = q('SELECT email FROM visios WHERE user_id = ? AND email IS NOT NULL ORDER BY id DESC LIMIT 1').get(req.user.id)?.email || '';
  for (const v of q("SELECT * FROM visios WHERE user_id = ? AND status = 'prevue' AND cal_uid IS NOT NULL AND slot > ? LIMIT 3").all(req.user.id, now())) await calSuivre(v);
  const visios = q("SELECT v.id, v.slot, v.question, v.status, v.url, v.conseil, v.cal_uid, a.quoi FROM visios v JOIN achats a ON a.id = v.achat_id WHERE v.user_id = ? AND v.status <> 'annulee' ORDER BY v.slot DESC").all(req.user.id).map(({ cal_uid, ...v }) => ({ ...v, nom: nomAchat(v.quoi), url: v.url || (cal_uid ? null : reglage('visio_url')), modifiable: v.status === 'prevue' && v.slot > now() + DAY })), droits = droitsVisio(req.user).map((x) => ({ id: x.id, nom: nomAchat(x.quoi) }));
  let l = [], panne = null; try { l = sansTenus(await libresVisio(), req.user.id); } catch (e) { panne = e.message; }
  res.json({ droits, visios, creneaux: l, panne, cal: !!calCpt(), email: mail, duree: dureeVisio(), prix: prix('visio').montant, pret: paiementPret() });
}));
const PRIS = 'Ce moment vient d’être pris. Choisissez-en un autre.', questionDe = (b) => String(b?.question || '').trim().slice(0, 300);
// Un moment en cours de paiement reste gardé vingt minutes pour la personne qui paie.
const tenus = (uid) => new Set(q("SELECT rdv, MAX(created_at) AS t FROM payments WHERE rdv IS NOT NULL AND applied = 0 AND status IN ('initiated', 'pending') AND user_id <> ? AND created_at > ? GROUP BY user_id").all(uid, now() - 20 * 60e3).map((x) => JSON.parse(x.rdv).slot));
const sansTenus = (l, uid) => { const t = tenus(uid); return t.size ? l.map((x) => ({ ...x, heures: x.heures.filter((h) => !t.has(creneau(x.date, h))) })).filter((x) => x.heures.length) : l; };
async function libreOuErreur(date, heure, uid) { if (!validDate(date) || !validTime(heure)) throw new HttpError(400, 'Choisissez d’abord le jour et l’heure.'); if (!sansTenus(await libresVisio(), uid).some((x) => x.date === date && x.heures.includes(heure))) throw new HttpError(409, PRIS); }
function mailVisio(e) { const m = String(e || '').trim().toLowerCase(); if (calCpt() && !/^[^\s@<>"]{1,64}@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(m)) throw new HttpError(400, 'Écrivez votre adresse e-mail pour recevoir l’invitation.'); return m; }
app.post('/api/visio', auth, wrap(async (req, res) => { await reserverVisio(req.user, req.body || {}); res.json({ ok: true }); }));
async function reserverVisio(u, b) {
  const { date, heure, id } = b, slot = validDate(date) && validTime(heure) ? creneau(date, heure) : 0, question = questionDe(b), c = calCpt();
  const v = id ? q("SELECT * FROM visios WHERE id = ? AND user_id = ? AND status = 'prevue'").get(Number(id), u.id) : null;
  if (id && !v) throw new HttpError(404, 'Rendez-vous introuvable.');
  if (v && v.slot < now() + DAY) throw new HttpError(409, 'Le rendez-vous ne peut plus être déplacé la veille.');
  if (!v && !droitsVisio(u).length) throw new HttpError(402, 'Choisissez votre moment, puis payez votre consultation.');
  const email = v?.cal_uid ? v.email : c ? mailVisio(b.email || v?.email) : String(b.email || '').trim().toLowerCase();
  await libreOuErreur(date, heure, u.id);
  let ligne = v?.id;
  // La place est d'abord prise ici : un double appui ne crée jamais deux rendez-vous dans l'agenda.
  try {
    if (v) q('UPDATE visios SET slot = ?, question = ?, rappel = 0 WHERE id = ?').run(slot, question || v.question, v.id);
    else { const d = droitsVisio(u), a = d.find((x) => x.id === Number(b.achat)) || d[0]; if (!a) throw new HttpError(402, 'Choisissez votre moment, puis payez votre consultation.'); ligne = Number(q('INSERT INTO visios (user_id, achat_id, slot, question, created_at) VALUES (?, ?, ?, ?, ?)').run(u.id, a.id, slot, question, now()).lastInsertRowid); }
  } catch (e) { if (/UNIQUE/.test(e.message)) throw new HttpError(409, PRIS); throw e; }
  if (c || v?.cal_uid) {
    const k = v?.cal_uid ? calDe(v) : c;
    try { const x = v?.cal_uid ? await cal.deplacer(k, v.cal_uid, slot, v.email) : await cal.reserver(k, { slot, nom: u.name, email, tel: u.phone, tz: u.tz, question: question || v?.question }); q('UPDATE visios SET cal_uid = ?, cal_cpt = ?, url = ?, email = ? WHERE id = ?').run(x.uid, JSON.stringify(k), x.url, email, ligne); } catch (e) {
      if (v) q('UPDATE visios SET slot = ?, question = ?, rappel = ? WHERE id = ?').run(v.slot, v.question, v.rappel, v.id); else q('DELETE FROM visios WHERE id = ?').run(ligne);
      console.error('cal réservation', e.message);
      throw /not available|already|no available|conflict/i.test(e.message) ? new HttpError(409, PRIS) : new HttpError(502, 'La réservation n’a pas abouti. Réessayez dans un instant.');
    } finally { calVu.t = 0; }
  }
}
// L'agenda par défaut vient du serveur (VISIO_CAL). « Débrancher » dans le pilotage le coupe pour de bon.
async function calParDefaut() {
  const c = cal.lireAdresse(process.env.VISIO_CAL); if (!c?.slug || reglage('visio_cal') !== null) return;
  try { const x = (await cal.rendezvous(c)).find((y) => y.slug === c.slug); if (x && !x.payant && !x.champs.length && reglage('visio_cal') === null) { regler('visio_cal', JSON.stringify({ ...c, choix: x.choix, titre: x.titre, duree: x.duree })); calVu.t = 0; } } catch (e) { console.error('cal défaut', e.message); }
}
calParDefaut(); setInterval(calParDefaut, 5 * 60e3).unref();

// ---------- Notifications ----------
app.get('/api/push/key', (_req, res) => res.json({ key: vapid.publicKey }));
app.post('/api/push/subscribe', auth, wrap((req, res) => { const s = req.body?.subscription; if (!/^https:\/\//.test(s?.endpoint || '') || !s.keys?.p256dh || !s.keys?.auth) throw new HttpError(400, 'Abonnement non valable.'); q('INSERT OR REPLACE INTO push_subs (endpoint, user_id, json, created_at) VALUES (?, ?, ?, ?)').run(s.endpoint, req.user.id, JSON.stringify(s), now()); q('UPDATE users SET notify = 1, tz = ? WHERE id = ?').run(validTz(req.body.tz) ? req.body.tz : req.user.tz, req.user.id); res.json({ ok: true }); }));
app.post('/api/push/unsubscribe', auth, wrap((req, res) => { q('DELETE FROM push_subs WHERE endpoint = ? AND user_id = ?').run(String(req.body?.endpoint || ''), req.user.id); res.json({ ok: true }); }));
async function notifier(uid, p) {
  let n = 0;
  for (const s of q('SELECT * FROM push_subs WHERE user_id = ?').all(uid)) { try { await webpush.sendNotification(JSON.parse(s.json), JSON.stringify(p), { TTL: 6 * 3600 }); n++; } catch (e) { if ([404, 410].includes(e.statusCode)) q('DELETE FROM push_subs WHERE endpoint = ?').run(s.endpoint); else console.error('push', e.statusCode || e.message); } }
  return n;
}
let enCours = false;
async function chaqueMinute() {
  if (enCours) return; enCours = true;
  try {
    for (const u of q('SELECT * FROM users u WHERE disabled = 0 AND EXISTS (SELECT 1 FROM push_subs s WHERE s.user_id = u.id)').all()) {
      try {
        const c = horloge(u.tz), m = Number(u.morning_time.slice(0, 2)) * 60 + Number(u.morning_time.slice(3));
        if (u.notify && u.last_morning !== c.date && c.minutes >= m && c.minutes < m + 180) { q('UPDATE users SET last_morning = ? WHERE id = ?').run(c.date, u.id); const a = angeDuJour(JSON.parse(u.birth).date, c.date); await notifier(u.id, { title: `Le message de ${a.nom}`, body: a.message, url: '/#/aujourdhui', tag: 'ange' }); }
        for (const v of q("SELECT id, slot FROM visios WHERE user_id = ? AND status = 'prevue' AND rappel = 0 AND slot BETWEEN ? AND ?").all(u.id, now(), now() + DAY)) { q('UPDATE visios SET rappel = 1 WHERE id = ?').run(v.id); await notifier(u.id, { title: 'Votre consultation approche', body: `Rendez-vous ${new Intl.DateTimeFormat('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: u.tz }).format(v.slot)}.`, url: '/#/visio', tag: 'visio' }); }
      } catch (e) { console.error('minute', u.id, e.message); }
    }
  } finally { enCours = false; }
}
setInterval(chaqueMinute, 60e3).unref();

// ---------- Pilotage ----------
const ADMIN_EMAIL = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const validAdminPin = (p) => /^\d{6,12}$/.test(String(p || ''));
const journal = (action, detail) => q('INSERT INTO admin_log (action, detail, created_at) VALUES (?, ?, ?)').run(action, JSON.stringify(detail ?? null), now());
const adminOk = (req) => { const t = cookie(req, 'shem_adm'); return !!t && !!q('SELECT 1 FROM admin_sessions WHERE token = ? AND expires_at > ?').get(t, now()); };
const admin = (req, _res, next) => (adminOk(req) ? next() : next(new HttpError(401, 'Connectez-vous au pilotage.')));
const ouvrirAdmin = (req, res, how) => { const t = jeton(); q('DELETE FROM admin_sessions WHERE expires_at < ?').run(now()); q('INSERT INTO admin_sessions (token, expires_at) VALUES (?, ?)').run(t, now() + DAY / 2); poser(req, res, 'shem_adm', t, DAY / 2, 'strict'); journal(how); };
app.get('/api/admin/session', (req, res) => res.json({ admin: adminOk(req), configure: !!ADMIN_EMAIL, premier: !reglage('admin_pin') }));
app.post('/api/admin/entrer', wrap((req, res) => {
  const ip = guard(`adm:${ipDe(req)}`, 10, 30), g = guard('adm', 30, 30), h = reglage('admin_pin'), pin = String(req.body?.pin || '');
  if (!ADMIN_EMAIL) throw new HttpError(503, 'Le pilotage n’est pas encore configuré sur le serveur.');
  if (!sameSecret(String(req.body?.email || '').trim().toLowerCase(), ADMIN_EMAIL)) { ip.fail(); g.fail(); throw new HttpError(401, 'E-mail ou code incorrect.'); }
  if (!h) { if (!validAdminPin(pin)) throw new HttpError(400, 'Choisissez un code de 6 à 12 chiffres.'); regler('admin_pin', hashPin(pin)); ouvrirAdmin(req, res, 'Code défini'); return res.json({ ok: true }); }
  if (!checkPin(pin, h)) { ip.fail(); g.fail(); throw new HttpError(401, 'E-mail ou code incorrect.'); }
  ip.ok(); g.ok(); ouvrirAdmin(req, res, 'Connexion'); res.json({ ok: true });
}));
app.post('/api/admin/code', admin, wrap((req, res) => { if (!checkPin(String(req.body?.actuel || ''), reglage('admin_pin'))) throw new HttpError(401, 'Code actuel incorrect.'); if (!validAdminPin(req.body?.pin)) throw new HttpError(400, 'Choisissez un code de 6 à 12 chiffres.'); regler('admin_pin', hashPin(String(req.body.pin))); q('DELETE FROM admin_sessions WHERE token <> ?').run(cookie(req, 'shem_adm')); journal('Code changé'); res.json({ ok: true }); }));
app.post('/api/admin/sortir', (req, res) => { q('DELETE FROM admin_sessions WHERE token = ?').run(cookie(req, 'shem_adm') || ''); res.clearCookie('shem_adm', { path: '/' }); res.json({ ok: true }); });
const n = (sql, ...a) => q(sql).get(...a).n || 0;
const nomQuoi = (k) => (k === 'analyse' ? 'Analyse et visio' : k === 'livre' ? 'Livre PDF' : k.startsWith('visio') ? 'Visio' : k.startsWith('proche:') ? 'Livre d’un proche' : k.startsWith('annee:') ? `Année ${k.slice(6)}` : OFFRES[k]?.nom || k);
app.get('/api/admin/vue', admin, wrap((_req, res) => {
  const t = now(), d = t - 28 * DAY, pay = q('SELECT quoi, amount, created_at FROM payments WHERE applied = 1').all(), r = pay.filter((p) => p.created_at >= d), som = (l) => l.reduce((s, p) => s + p.amount, 0), g = (f) => { const l = r.filter((p) => f(p.quoi)); return { n: l.length, total: som(l) }; };
  res.json({
    total: som(pay), encaisse: som(r), paiements: r.length, livres: g((k) => k === 'livre' || k.startsWith('proche:')), consultations: g((k) => k === 'visio' || k === 'analyse'), annees: g((k) => k.startsWith('annee:')), plus: g((k) => OFFRES[k]?.genre === 'plus'),
    abonnes: n('SELECT COUNT(*) AS n FROM users WHERE plus_until > ? AND plus_until IS NOT essai_fin', t), essais: n('SELECT COUNT(*) AS n FROM users WHERE plus_until > ? AND plus_until IS essai_fin', t), membres: n('SELECT COUNT(*) AS n FROM users'), nouveaux: n('SELECT COUNT(*) AS n FROM users WHERE created_at >= ?', d), actifs: n('SELECT COUNT(*) AS n FROM users WHERE last_seen >= ?', t - 7 * DAY), push: n('SELECT COUNT(DISTINCT user_id) AS n FROM push_subs'),
    visios: n("SELECT COUNT(*) AS n FROM visios WHERE status = 'prevue' AND slot > ?", t), semaines: Array.from({ length: 4 }, (_, i) => { const a = t - (4 - i) * 7 * DAY, l = pay.filter((p) => p.created_at >= a && p.created_at < a + 7 * DAY); return { debut: a, total: som(l), n: l.length }; }),
    parcours: [['Ont vu leur arbre', n("SELECT COUNT(*) AS n FROM etapes WHERE quoi = 'arbre' AND created_at >= ?", d)], ['Ont ouvert leur analyse', n("SELECT COUNT(*) AS n FROM etapes WHERE quoi = 'analyse' AND created_at >= ?", d)], ['Ont tout lu', n("SELECT COUNT(*) AS n FROM etapes WHERE quoi = 'fini' AND created_at >= ?", d)], ['Ont ouvert l’offre', n("SELECT COUNT(*) AS n FROM etapes WHERE quoi = 'offre' AND created_at >= ?", d)], ['Ont payé', n('SELECT COUNT(DISTINCT user_id) AS n FROM payments WHERE applied = 1 AND created_at >= ?', d)]],
    aFaire: [
      ...q("SELECT u.id, u.name FROM achats a JOIN users u ON u.id = a.user_id WHERE a.visio = 1 AND a.created_at < ? AND NOT EXISTS (SELECT 1 FROM visios v WHERE v.achat_id = a.id AND v.status <> 'annulee') LIMIT 10").all(t - 36e5).map((x) => ({ quoi: 'Visio sans horaire choisi', ...x })),
      ...(reglage('visio_url') ? [] : q("SELECT u.id, u.name FROM visios v JOIN users u ON u.id = v.user_id WHERE v.status = 'prevue' AND v.url IS NULL AND v.slot > ? LIMIT 10").all(t).map((x) => ({ quoi: 'Visio sans lien', visio: true, ...x }))),
      ...q("SELECT u.id, u.name FROM payments p JOIN users u ON u.id = p.user_id WHERE p.applied = 0 AND p.status = 'pending' AND p.created_at BETWEEN ? AND ? LIMIT 10").all(t - 2 * DAY, t - 10 * 60e3).map((x) => ({ quoi: 'Paiement en attente', paiement: true, ...x })),
    ], pret: paiementPret(), live: process.env.PAWAPAY_MODE === 'live',
  });
}));
app.get('/api/admin/membres', admin, wrap((req, res) => {
  const s = String(req.query.q || '').trim(), f = String(req.query.f || ''), page = Math.max(0, Number(req.query.page) || 0), w = ['1 = 1'], a = [];
  if (s) { w.push('(u.name LIKE ? OR u.phone LIKE ?)'); a.push(`%${s}%`, `%${s.replace(/\s/g, '')}%`); }
  if (f === 'livre') w.push("EXISTS (SELECT 1 FROM achats x WHERE x.user_id = u.id AND (x.quoi IN ('livre', 'analyse') OR x.quoi LIKE 'proche:%'))");
  if (f === 'visio') w.push('EXISTS (SELECT 1 FROM achats x WHERE x.user_id = u.id AND x.visio = 1)');
  if (f === 'annee') w.push("EXISTS (SELECT 1 FROM achats x WHERE x.user_id = u.id AND x.quoi LIKE 'annee:%')");
  if (f === 'plus') { w.push('u.plus_until > ? AND u.plus_until IS NOT u.essai_fin'); a.push(now()); }
  if (f === 'essai') { w.push('u.plus_until > ? AND u.plus_until IS u.essai_fin'); a.push(now()); }
  if (f === 'gratuit') { w.push('(u.plus_until IS NULL OR u.plus_until <= ?) AND NOT EXISTS (SELECT 1 FROM achats x WHERE x.user_id = u.id)'); a.push(now()); }
  if (f === 'inactif') { w.push('(u.last_seen IS NULL OR u.last_seen < ?)'); a.push(now() - 14 * DAY); }
  const W = w.join(' AND ');
  res.json({ page, total: q(`SELECT COUNT(*) AS n FROM users u WHERE ${W}`).get(...a).n, list: q(`SELECT u.id, u.name, u.phone, u.last_seen, u.created_at, u.disabled, u.plus_until, u.essai_fin, (SELECT GROUP_CONCAT(quoi) FROM achats x WHERE x.user_id = u.id) AS achats, (SELECT COALESCE(SUM(amount), 0) FROM payments y WHERE y.user_id = u.id AND y.applied = 1) AS paye FROM users u WHERE ${W} ORDER BY u.created_at DESC LIMIT 30 OFFSET ?`).all(...a, page * 30).map((u) => ({ ...u, plus: estPlus(u), essai: enEssai(u), achats: [...new Set((u.achats || '').split(',').filter(Boolean).map(nomQuoi))] })) });
}));
const unMembre = (req) => { const u = q('SELECT * FROM users WHERE id = ?').get(Number(req.params.id)); if (!u) throw new HttpError(404, 'Membre introuvable.'); return u; };
app.get('/api/admin/membres/:id', admin, wrap((req, res) => {
  const u = unMembre(req), b = JSON.parse(u.birth);
  journal('Fiche ouverte', { membre: u.id });
  res.json({ id: u.id, name: u.name, phone: u.phone, naissance: b, created_at: u.created_at, last_seen: u.last_seen, disabled: !!u.disabled, plus: estPlus(u), essai: enEssai(u), plus_until: u.plus_until, push: n('SELECT COUNT(*) AS n FROM push_subs WHERE user_id = ?', u.id), sphere: principale(themeDe(u.birth)), annee: anneeOfferte(),
    achats: q('SELECT quoi, source, created_at FROM achats WHERE user_id = ?').all(u.id).map((a) => ({ cle: a.quoi, nom: nomQuoi(a.quoi), offert: a.source === 'offert', created_at: a.created_at })), proches: q('SELECT id, name, lien FROM people WHERE user_id = ?').all(u.id).map((p) => ({ ...p, lien: LIENS[p.lien], livre: achete(u, `proche:${p.id}`) })), avancee: (({ faits, total }) => ({ faits, total }))(avancee(u)),
    paiements: q('SELECT quoi, amount, status, created_at FROM payments WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(u.id).map((p) => ({ ...p, quoi: nomQuoi(p.quoi) })), visios: q('SELECT slot, status, conseil FROM visios WHERE user_id = ? ORDER BY slot DESC').all(u.id) });
}));
app.get('/api/admin/membres/:id/arbre', admin, wrap((req, res) => {
  const u = unMembre(req), p = req.query.proche ? q('SELECT * FROM people WHERE id = ? AND user_id = ?').get(Number(req.query.proche), u.id) : null;
  journal('Arbre consulté', { membre: u.id });
  res.json({ name: p ? p.name : u.name, arbre: lecture(themeDe(p ? p.birth : u.birth), true), relation: p ? lien(themeDe(u.birth), themeDe(p.birth), p.name, p.lien) : null });
}));
app.post('/api/admin/membres/:id', admin, wrap(async (req, res) => {
  const u = unMembre(req), b = req.body || {}; let envoi;
  if (b.supprimer) { await effacer(u); journal('Compte supprimé', { membre: u.id }); return res.json({ ok: true }); }
  if (b.offrir) {
    const k = String(b.offrir), ok = k === 'livre' || k === 'visio' || k === `annee:${anneeOfferte()}` || (/^proche:\d+$/.test(k) && q('SELECT 1 FROM people WHERE id = ? AND user_id = ?').get(Number(k.slice(7)), u.id));
    if (!ok) throw new HttpError(400, 'Accès inconnu.'); if (k === 'visio' && droitsVisio(u).length) throw new HttpError(409, 'Cette personne a déjà une visio à placer.'); ouvrir(u.id, k, 'offert'); journal('Accès offert', { membre: u.id, quoi: nomQuoi(k) });
  } else if (b.retirer) { const a = q("SELECT id FROM achats WHERE user_id = ? AND quoi = ? AND source = 'offert'").get(u.id, String(b.retirer)); if (!a) throw new HttpError(409, 'Un accès payé ne se retire pas ici.'); for (const v of q("SELECT * FROM visios WHERE achat_id = ? AND status = 'prevue'").all(a.id)) await calAnnuler(v).catch((e) => console.error('cal', e.message)); q("UPDATE visios SET status = 'annulee' WHERE achat_id = ? AND status = 'prevue'").run(a.id); q('DELETE FROM achats WHERE id = ?').run(a.id); journal('Accès retiré', { membre: u.id, quoi: nomQuoi(String(b.retirer)) }); }
  else if (b.jours) { const j = Math.round(Number(b.jours)); if (!(j > 0 && j <= 3650)) throw new HttpError(400, 'Nombre de jours non valable.'); prolonger(u.id, j); journal('Shem+ offert', { membre: u.id, jours: j }); }
  else if (b.arreterPlus) { q('UPDATE users SET plus_until = NULL WHERE id = ?').run(u.id); journal('Shem+ arrêté', { membre: u.id }); }
  else if (b.desactive !== undefined) { q('UPDATE users SET disabled = ? WHERE id = ?').run(b.desactive ? 1 : 0, u.id); if (b.desactive) q('DELETE FROM sessions WHERE user_id = ?').run(u.id); journal(b.desactive ? 'Compte désactivé' : 'Compte réactivé', { membre: u.id }); }
  else if (b.nouveauPin) { const pin = String(crypto.randomInt(0, 10000)).padStart(4, '0'); q('UPDATE users SET pin_hash = ? WHERE id = ?').run(hashPin(pin), u.id); q('DELETE FROM sessions WHERE user_id = ?').run(u.id); journal('Nouveau PIN donné', { membre: u.id }); return res.json({ ok: true, pin }); }
  else if (b.message) { const title = String(b.titre || 'Shem').trim().slice(0, 80), body = String(b.message).trim().slice(0, 240); envoi = await notifier(u.id, { title, body, url: '/#/aujourdhui', tag: `adm-${now()}` }); journal('Message envoyé', { membre: u.id, titre: title }); }
  else throw new HttpError(400, 'Action inconnue.');
  res.json({ ok: true, envoi });
}));
app.get('/api/admin/visios', admin, wrap(async (_req, res) => {
  await calSuivreTout(); const H = horaires(), t = now(), libres = await libresVisio().catch(() => null);
  res.json({ horaires: H, bloques: bloques().filter((d) => d >= horloge(TZ_VISIO).date), url: reglage('visio_url', ''), cal: calCpt(), libres: libres && libres.reduce((s, c) => s + c.heures.length, 0),
    list: q("SELECT v.*, u.name, a.quoi FROM visios v JOIN users u ON u.id = v.user_id JOIN achats a ON a.id = v.achat_id WHERE v.status <> 'annulee' ORDER BY v.status = 'faite', CASE WHEN v.status = 'faite' THEN -v.slot ELSE v.slot END LIMIT 100").all().map((v) => ({ id: v.id, membre: v.user_id, name: v.name, avec: v.quoi.startsWith('proche:') ? nomAchat(v.quoi).replace('Avec ', '') : null, proche: v.quoi.startsWith('proche:') ? Number(v.quoi.slice(7)) : null, slot: v.slot, passe: v.slot < t, question: v.question, status: v.status, url: v.url, conseil: v.conseil })) });
}));
const lienVisio = (s) => { const v = String(s || '').trim(); if (v && !/^https:\/\/[^\s"<>]+$/.test(v)) throw new HttpError(400, 'Le lien doit commencer par https://'); return v || null; };
app.post('/api/admin/visios/reglages', admin, wrap((req, res) => {
  const b = req.body || {};
  if (b.url !== undefined) { const v = lienVisio(b.url); if (v) regler('visio_url', v); else q("DELETE FROM settings WHERE k = 'visio_url'").run(); }
  if (b.horaires) { const o = {}; for (const [k, l] of Object.entries(b.horaires)) if (/^[0-6]$/.test(k) && Array.isArray(l)) { const x = [...new Set(l.filter(validTime))].sort().slice(0, 12); if (x.length) o[k] = x; } regler('visio_horaires', JSON.stringify(o)); }
  if (validDate(b.bloquer)) regler('visio_bloques', JSON.stringify([...new Set([...bloques(), b.bloquer])].sort()));
  if (b.debloquer) regler('visio_bloques', JSON.stringify(bloques().filter((d) => d !== b.debloquer)));
  journal('Horaires modifiés'); res.json({ ok: true });
}));
app.post('/api/admin/visios/cal', admin, wrap(async (req, res) => {
  if (req.body?.debrancher) { regler('visio_cal', 'null'); calVu.t = 0; journal('Cal.com débranché'); return res.json({ ok: true }); }
  const c = cal.lireAdresse(req.body?.adresse); if (!c) throw new HttpError(400, 'Collez l’adresse de votre rendez-vous, comme cal.com/votre-nom/visio.');
  let l; try { l = await cal.rendezvous(c); } catch (e) { if (e.cal !== 404) throw new HttpError(502, 'Cal.com ne répond pas. Réessayez.'); l = []; }
  if (!c.slug) { if (!l.length) throw new HttpError(404, 'Aucun rendez-vous public à ce nom dans Cal.com.'); return res.json({ choix: l.map((x) => ({ adresse: `cal.${c.eu ? 'eu' : 'com'}/${c.nom}/${x.slug}`, titre: x.titre, duree: x.duree })) }); }
  const x = l.find((y) => y.slug === c.slug) || {};
  if (x.payant) throw new HttpError(409, 'Ce rendez-vous est payant dans Cal.com. La visio est déjà payée dans Shem : choisissez un rendez-vous gratuit.');
  if (x.champs?.length) throw new HttpError(409, `Dans Cal.com, rendez facultative la question « ${x.champs[0].slice(0, 80)} », puis réessayez.`);
  const n = { ...c, choix: !!x.choix, titre: x.titre || c.slug };
  // Un rendez-vous masqué n'est pas listé, mais ses horaires répondent.
  try { const s = await cal.creneaux(n); n.duree = x.duree || (s[0] ? Math.round((s[0].fin - s[0].debut) / 6e4) : null); } catch (e) { throw e.cal === 404 ? new HttpError(404, 'Ce rendez-vous est introuvable dans Cal.com. Vérifiez l’adresse.') : new HttpError(502, 'Cal.com ne répond pas. Réessayez.'); }
  regler('visio_cal', JSON.stringify(n)); calVu.t = 0; journal('Cal.com branché', { titre: n.titre }); res.json({ ok: true, cal: n });
}));
app.post('/api/admin/visios/:id', admin, wrap(async (req, res) => {
  const v = q('SELECT * FROM visios WHERE id = ?').get(Number(req.params.id)), b = req.body || {};
  if (!v) throw new HttpError(404, 'Rendez-vous introuvable.');
  if (b.url !== undefined) { q('UPDATE visios SET url = ? WHERE id = ?').run(lienVisio(b.url), v.id); await notifier(v.user_id, { title: 'Le lien de votre visio est prêt', body: 'Vous le trouvez dans votre espace.', url: '/#/visio', tag: 'visio' }); }
  if (b.conseil !== undefined) { q("UPDATE visios SET conseil = ?, status = 'faite' WHERE id = ?").run(String(b.conseil).trim().slice(0, 2000), v.id); await notifier(v.user_id, { title: 'Votre conseil vous attend', body: 'Retrouvez l’essentiel de votre consultation.', url: '/#/visio', tag: 'conseil' }); }
  if (b.annuler) { try { await calAnnuler(v); } catch (e) { console.error('cal', e.message); throw new HttpError(502, 'Cal.com n’a pas annulé ce rendez-vous. Annulez-le dans Cal.com, il sera repris ici.'); } q("UPDATE visios SET status = 'annulee' WHERE id = ?").run(v.id); await notifier(v.user_id, { title: 'Votre visio est à replacer', body: 'Choisissez un nouveau moment dans votre espace.', url: '/#/visio', tag: 'visio' }); }
  journal('Visio modifiée', { visio: v.id }); res.json({ ok: true });
}));
app.get('/api/admin/paiements', admin, wrap((_req, res) => {
  const d = now() - 28 * DAY, c = (w) => q(`SELECT COUNT(*) AS n, COALESCE(SUM(amount), 0) AS total FROM payments WHERE created_at >= ? AND ${w}`).get(d);
  res.json({ reussis: c('applied = 1'), attente: c("applied = 0 AND status = 'pending'"), echoues: c("applied = 0 AND status = 'failed'"), list: q('SELECT p.*, u.name FROM payments p LEFT JOIN users u ON u.id = p.user_id ORDER BY p.created_at DESC LIMIT 200').all().map((p) => ({ id: p.id, membre: p.user_id, name: p.name || 'Compte supprimé', quoi: nomQuoi(p.quoi), amount: p.amount, status: p.applied ? 'success' : p.status, raison: p.raison, created_at: p.created_at })) });
}));
app.post('/api/admin/paiements/verifier', admin, wrap(async (_req, res) => { const ouverts = await reverifier(); journal('Paiements vérifiés', { ouverts }); res.json({ ouverts }); }));
app.get('/api/admin/paiements.csv', admin, wrap((_req, res) => {
  const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
  const l = q('SELECT p.*, u.name, u.phone FROM payments p LEFT JOIN users u ON u.id = p.user_id WHERE p.applied = 1 ORDER BY p.created_at').all().map((p) => [new Date(p.created_at).toISOString().slice(0, 16).replace('T', ' '), p.name, (p.phone || '').replace('+', '00'), nomQuoi(p.quoi), p.amount, p.devise, p.id].map(cell).join(';'));
  journal('Paiements exportés'); res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="shem-paiements.csv"' }).send(`\ufeffDate UTC;Membre;Téléphone;Offre;Montant;Devise;Référence\n${l.join('\n')}`);
}));
const CIBLES = { tous: 'Tous les membres', sans: 'Sans livre ni visio', plus: 'Abonnés Shem+', essai: 'Semaine offerte en cours', gratuit: 'Sans Shem+', inactifs: 'Inactifs depuis 14 jours' };
const dansCible = (u, c) => c === 'tous' || (c === 'sans' && !aLivre(u)) || (c === 'plus' && estPlus(u) && !enEssai(u)) || (c === 'essai' && enEssai(u)) || (c === 'gratuit' && !estPlus(u)) || (c === 'inactifs' && (!u.last_seen || u.last_seen < now() - 14 * DAY));
const cible = (c) => q('SELECT * FROM users WHERE disabled = 0').all().filter((u) => dansCible(u, c));
app.get('/api/admin/annonces', admin, wrap((_req, res) => res.json({ cibles: Object.entries(CIBLES).map(([k, nom]) => { const l = cible(k); return { k, nom, n: l.length, push: l.filter((u) => q('SELECT 1 FROM push_subs WHERE user_id = ?').get(u.id)).length }; }), annonces: q('SELECT * FROM announcements ORDER BY created_at DESC LIMIT 40').all(), promos: q('SELECT * FROM promos ORDER BY created_at DESC LIMIT 40').all(), offres: Object.fromEntries(Object.entries(OFFRES).map(([k, o]) => [k, { nom: k === 'annee' ? `Mon année ${anneeOfferte()}` : o.nom, montant: o.montant }])), journal: q('SELECT * FROM admin_log ORDER BY created_at DESC LIMIT 40').all() })));
app.post('/api/admin/annonces', admin, wrap((req, res) => {
  const b = req.body || {}, title = String(b.titre || '').trim().slice(0, 80), body = String(b.message || '').trim().slice(0, 300), aud = CIBLES[b.cible] ? b.cible : 'tous', jours = Math.min(60, Math.max(1, Number(b.jours) || 7));
  if (!title || !body) throw new HttpError(400, 'Écrivez un titre et un message.');
  if (!b.push && !b.banner) throw new HttpError(400, 'Choisissez l’app, la notification, ou les deux.');
  const id = Number(q('INSERT INTO announcements (title, body, audience, push, banner, ends_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(title, body, aud, b.push ? 1 : 0, b.banner ? 1 : 0, now() + jours * DAY, now()).lastInsertRowid);
  journal('Annonce envoyée', { titre: title, cible: CIBLES[aud] });
  if (b.push) (async () => { let s = 0; for (const u of cible(aud)) if (await notifier(u.id, { title, body, url: '/#/aujourdhui', tag: `ann-${id}` })) q('UPDATE announcements SET sent = ? WHERE id = ?').run(++s, id); })().catch((e) => console.error('annonce', e.message));
  res.json({ id });
}));
app.post('/api/admin/annonces/:id/arreter', admin, wrap((req, res) => { q('UPDATE announcements SET ends_at = ? WHERE id = ?').run(now(), Number(req.params.id)); journal('Annonce arrêtée'); res.json({ ok: true }); }));
app.post('/api/admin/promos', admin, wrap((req, res) => {
  const b = req.body || {}, code = String(b.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20) || null, percent = Math.round(Number(b.percent)), target = ['tout', 'livre', 'visio', 'proche', 'annee', 'plus'].includes(b.cible) ? b.cible : 'tout', fin = validDate(b.fin) ? Date.parse(`${b.fin}T23:59:59+01:00`) : 0;
  if (!(percent >= 5 && percent <= 90)) throw new HttpError(400, 'La réduction va de 5 à 90 %.');
  if (fin <= now()) throw new HttpError(400, 'Choisissez une date de fin à venir.');
  if (code && q('SELECT 1 FROM promos WHERE code = ? AND active = 1 AND ends_at > ?').get(code, now())) throw new HttpError(409, 'Ce code existe déjà.');
  q('INSERT INTO promos (code, percent, target, ends_at, max_uses, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(code, percent, target, fin, Math.max(0, Math.round(Number(b.max)) || 0) || null, now()); journal('Promo créée', { code, percent }); res.json({ ok: true });
}));
app.post('/api/admin/promos/:id/arreter', admin, wrap((req, res) => { q('UPDATE promos SET active = 0 WHERE id = ?').run(Number(req.params.id)); journal('Promo arrêtée'); res.json({ ok: true }); }));

// ---------- Fichiers ----------
app.get('/healthz', (_req, res) => { q('SELECT 1 AS n').get(); res.json({ ok: true }); });
const PUB = path.join(ROOT, 'public');
// Une adresse neuve à chaque version : Cloudflare garde les fichiers JS et CSS en cache.
const BUILD = (() => { const h = crypto.createHash('sha1'); for (const d of ['js', 'css']) for (const f of fs.readdirSync(path.join(PUB, d)).sort()) h.update(f).update(fs.readFileSync(path.join(PUB, d, f))); return h.digest('hex').slice(0, 10); })();
const page = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8').replace(/(href|src)="\/(css|js)\//g, `$1="/v/${BUILD}/$2/`).replaceAll('{{URL}}', PUBLIC_URL);
const index = (_req, res) => res.set('Cache-Control', 'no-cache').type('html').send(page);
app.get(['/', '/index.html'], index);
app.use((req, _res, next) => { const m = req.url.match(/^\/v\/[0-9a-f]{10}(\/(?:js|css)\/.*)$/); if (m) req.url = m[1]; next(); });
app.use('/fonts', express.static(path.join(ROOT, 'node_modules/@fontsource'), { maxAge: '365d', immutable: true, index: false, extensions: false }));
app.use(express.static(PUB, { index: false, setHeaders: (res, f) => res.setHeader('Cache-Control', /[\\/]icons[\\/]/.test(f) ? 'public, max-age=86400' : 'no-cache') }));
app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Adresse inconnue.')));
app.get(/^\/(?!api\/|livre\/).*/, index);
app.use((err, req, res, _next) => {
  const connu = err instanceof HttpError, status = err.status || (err.type === 'entity.parse.failed' ? 400 : 500);
  if (!connu && status >= 500) console.error(err);
  const msg = connu ? err.message : status >= 500 ? 'Un problème est survenu. Réessayez dans un instant.' : 'Demande non valable.';
  if (req.path.startsWith('/livre/')) return res.status(status).type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><p style="font:18px sans-serif;padding:24px">${msg} <a href="/">Revenir à Shem</a></p>`);
  res.status(status).json({ error: msg });
});
const serveur = app.listen(PORT, () => console.log(`Shem sur le port ${PORT}`));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => serveur.close(() => { db.close(); process.exit(0); }));
