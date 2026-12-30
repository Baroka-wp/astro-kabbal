// Une base de la première version (téléphone obligatoire) s'ouvre sans rien perdre.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto'; import { spawn } from 'node:child_process'; import { DatabaseSync } from 'node:sqlite';
test('ancienne base', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shem-m-')), db = new DatabaseSync(path.join(dir, 'shem.db')), PORT = 30000 + Math.floor(Math.random() * 9000);
  db.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, phone TEXT UNIQUE NOT NULL, pin_hash TEXT NOT NULL, name TEXT NOT NULL, birth TEXT NOT NULL, tz TEXT NOT NULL DEFAULT 'Africa/Porto-Novo', notify INTEGER NOT NULL DEFAULT 1, morning_time TEXT NOT NULL DEFAULT '07:00', last_morning TEXT, plus_until INTEGER, disabled INTEGER NOT NULL DEFAULT 0, last_seen INTEGER, created_at INTEGER NOT NULL);
    CREATE TABLE payments (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, quoi TEXT NOT NULL, amount INTEGER NOT NULL, promo_id INTEGER, status TEXT NOT NULL DEFAULT 'initiated', raison TEXT, applied INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
    CREATE TABLE achats (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, quoi TEXT NOT NULL, source TEXT NOT NULL, created_at INTEGER NOT NULL, UNIQUE (user_id, quoi)); INSERT INTO achats (user_id, quoi, source, created_at) VALUES (7, 'analyse', 'x', 5)`);
  db.prepare('INSERT INTO users (id, phone, pin_hash, name, birth, created_at) VALUES (7, ?, ?, ?, ?, ?)').run('+2290197000001', `aa:${crypto.scryptSync('1234', 'aa', 32).toString('hex')}`, 'Élodie', JSON.stringify({ date: '1991-02-03', heure: '10:00', sansHeure: false, place: 'Lomé', lat: 6.1, lon: 1.2, tz: 'Africa/Lome' }), 5); db.close();
  for (let tour = 0; tour < 3; tour++) {
    const s = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', 'server.js'], { env: { ...process.env, PORT, DATA_DIR: dir }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise((k) => s.stdout.once('data', k));
    const r = await fetch(`http://127.0.0.1:${PORT}/api/connexion`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(tour < 2 ? { phone: '+2290197000001', pin: '1234' } : { name: 'elodie', date: '1991-02-03', pin: '1234' }) }); assert.equal(r.status, 200);
    const m = await (await fetch(`http://127.0.0.1:${PORT}/api/moi`, { headers: { cookie: r.headers.getSetCookie()[0].split(';')[0] } })).json(); assert.equal(m.name, 'Élodie'); assert.equal(m.livre, true); const w = await (await fetch(`http://127.0.0.1:${PORT}/api/visio`, { headers: { cookie: r.headers.getSetCookie()[0].split(';')[0] } })).json(); assert.equal(w.droits.length, 1); if (tour < 2) assert.match(m.phone, /00 01$/); else assert.equal(m.phone, null); s.kill(); await new Promise((k) => s.once('exit', k));
    // Un compte sans numéro garde la connexion par prénom et date.
    if (tour === 1) { const x = new DatabaseSync(path.join(dir, 'shem.db')); x.exec('UPDATE users SET phone = NULL'); x.close(); }
  }
});
