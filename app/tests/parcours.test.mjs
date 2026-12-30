// Le parcours entier contre un vrai serveur ; pawaPay et la recherche de villes sont remplacés par un faux service local.
import test, { after } from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process';
let cartes = 0, calPanne = false; const rdv = new Map();
function cal(q, r, d) {
  const u = new URL(q.url, 'http://x'), p = u.pathname.split('/').slice(2), fin = (data, s = 200) => { r.statusCode = s; r.end(JSON.stringify(s < 400 ? { status: 'success', data } : { status: 'error', error: { message: data } })); }, S = (n) => new Date(Date.now() + 3 * 864e5 + n * 864e5).toISOString().slice(0, 10);
  if (p[0] === 'event-types') { const l = [{ slug: 'visio', title: 'Visio', lengthInMinutes: 30, price: 0, bookingFields: [] }, { slug: 'payant', title: 'Payant', lengthInMinutes: 45, price: 5, bookingFields: [] }], x = u.searchParams.get('eventSlug'); return fin(x ? l.filter((y) => y.slug === x) : l); }
  if (p[0] === 'slots') return u.searchParams.get('eventTypeSlug') === 'visio' ? fin({ [S(0)]: ['10', '11'].map((h) => ({ start: `${S(0)}T${h}:00:00.000+01:00`, end: `${S(0)}T${h}:30:00.000+01:00` })) }) : fin('Event Type not found', 404);
  if (calPanne) return fin('panne', 500);
  const b = typeof d === 'string' ? JSON.parse(d || '{}') : d, neuf = (x) => { const uid = `u${rdv.size + 1}`; rdv.set(uid, { ...x, uid, status: 'accepted', location: `https://app.cal.com/video/${uid}` }); return fin(rdv.get(uid), 201); };
  if (!p[1]) return neuf(b); const x = rdv.get(p[1]); if (!x) return fin('not found', 404);
  if (p[2] === 'cancel') { x.status = 'cancelled'; return fin(x); }
  if (p[2] === 'reschedule') { neuf({ ...x, start: b.start }); x.status = 'cancelled'; x.rescheduledToUid = [...rdv.keys()].at(-1); return; }
  fin(x);
}
 const depots = new Map(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shem-'));
const faux = http.createServer((q, r) => { let b = ''; q.on('data', (c) => (b += c)); q.on('end', () => { r.setHeader('content-type', 'application/json');
  if (q.url === '/v2/paymentpage') { const d = JSON.parse(b); depots.set(d.depositId, { ...d, status: 'PROCESSING' }); assert.ok(d.customerMessage.length >= 4 && d.customerMessage.length <= 22); return r.end(JSON.stringify({ redirectUrl: 'https://exemple.test/payer' })); }
  if (q.url.startsWith('/v2/deposits/')) { const d = depots.get(q.url.split('/').pop()); return r.end(JSON.stringify(d ? { status: 'FOUND', data: { status: d.status, currency: d.devise || 'XOF', amount: d.paye || d.amountDetails.amount, metadata: d.metadata } } : { status: 'NOT_FOUND' })); }
  if (q.url.startsWith('/v2/')) return cal(q, r, b);
  if (q.url === '/api/natal/analyze') { cartes++; return r.end(JSON.stringify({ chart_svg: "<svg viewBox='0 -15 890 580'><style></style><text>User - Birth Chart</text><text>Sun</text><text>Fire 17%</text></svg>" })); }
  r.end(JSON.stringify({ results: [{ name: 'Cotonou', admin1: 'Littoral', country: 'Bénin', latitude: 6.36, longitude: 2.41, timezone: 'Africa/Porto-Novo' }] })); }); });
await new Promise((k) => faux.listen(0, '127.0.0.1', k));
const F = `http://127.0.0.1:${faux.address().port}`, PORT = 20000 + Math.floor(Math.random() * 9000), B = `http://127.0.0.1:${PORT}`;
const srv = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', 'server.js'], { env: { ...process.env, PORT, DATA_DIR: dir, PAWAPAY_API: F, VILLES_API: F, CARTE_API: F, CAL_API: F, PAWAPAY_API_TOKEN: 'test', ADMIN_EMAIL: 'admin@exemple.test' }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((k) => srv.stdout.once('data', k)); after(() => { srv.kill(); faux.close(); });
const client = () => { const j = {}; const f = async (m, u, b) => { const r = await fetch(B + u, { method: m, redirect: 'manual', headers: { cookie: Object.entries(j).map(([k, v]) => `${k}=${v}`).join('; '), ...(b || m !== 'GET' ? { 'content-type': 'application/json' } : {}) }, body: m === 'GET' ? undefined : JSON.stringify(b || {}) }); for (const c of r.headers.getSetCookie()) { const [k, v] = c.split(';')[0].split('='); j[k] = v; } const t = r.headers.get('content-type') || ''; return { s: r.status, l: r.headers.get('location'), d: t.includes('json') ? await r.json() : Buffer.from(await r.arrayBuffer()) }; }; return f; };
const NE = { place: 'Cotonou, Bénin', lat: 6.3654, lon: 2.4183, tz: 'Africa/Porto-Novo' }, AWA = { name: 'Awa', date: '1990-05-14', heure: '08:35', ...NE }, KOFFI = { name: 'Koffi', date: '1987-11-02', heure: '14:20', ...NE };
const a = client(), adm = client(), z = client();
async function payer(c, corps, status = 'COMPLETED', plus = {}) { const r = await c('POST', '/api/payer', corps); assert.equal(r.s, 200, JSON.stringify(r.d)); Object.assign(depots.get(r.d.id), { status }, plus); return { id: r.d.id, statut: (await c('GET', `/api/paiement/${r.d.id}`)).d.statut }; }
test('visite sans compte, puis inscription', async () => {
  assert.equal((await a('GET', '/api/arbre')).s, 401); assert.equal((await a('GET', '/api/villes?q=coto')).d.list[0].tz, 'Africa/Porto-Novo');
  assert.equal((await a('POST', '/api/arbre', { ...AWA, date: '1990-02-31' })).s, 400); assert.equal((await a('POST', '/api/arbre', AWA)).s, 200);
  const r = (await a('GET', '/api/arbre')).d; assert.equal(r.complete, false); assert.equal(r.spheres.filter((s) => s.essence).length, 1);
  assert.equal((await a('POST', '/api/payer', { offre: 'livre' })).s, 401); assert.equal((await a('POST', '/api/inscription', { phone: '+2290190000001', pin: '12' })).s, 400); assert.equal((await a('POST', '/api/inscription', { phone: '0190000001', pin: '1234' })).s, 400);
  assert.equal((await a('POST', '/api/inscription', { phone: '+2290190000001', pin: '1234', tz: 'Africa/Porto-Novo' })).s, 201); assert.equal((await a('GET', '/api/moi')).d.membre, true);
  const j = (await a('GET', '/api/aujourdhui')).d; assert.ok(j.ange.message); assert.equal(j.plus, true); assert.ok(Math.abs(j.essai - Date.now() - 7 * 864e5) < 6e4); assert.equal((await a('GET', '/api/moi')).d.essai, true);
  assert.equal((await a('POST', '/api/jour', { engage: true })).s, 200); assert.equal((await a('GET', '/api/aujourdhui')).d.engage, true); assert.equal((await a('GET', '/api/calendrier')).d.jours.length, 72);
});
test('analyse complète gratuite, étape par étape', async () => {
  assert.equal((await client()('GET', '/api/analyse')).s, 401); let d = (await a('GET', '/api/analyse')).d; assert.equal(d.lecture.spheres.filter((s) => s.essence).length, 10); assert.equal(d.faits, 0); assert.equal(d.suite, 'essentiel'); assert.equal(d.livre, false);
  assert.equal((await a('PUT', '/api/analyse/rien', { fait: true })).s, 404); await a('PUT', '/api/analyse/essentiel', { note: 'Oser' }); assert.equal((await a('GET', '/api/moi')).d.avancee.faits, 0);
  assert.equal((await a('PUT', '/api/analyse/essentiel', { fait: true })).d.suite, 'ciel'); d = (await a('GET', '/api/analyse')).d; assert.equal(d.etapes[0].note, 'Oser'); assert.equal(d.faits, 1); assert.equal((await a('GET', '/api/aujourdhui')).d.analyse.suite.n, 2);
  for (const e of d.etapes) await a('PUT', `/api/analyse/${e.id}`, { fait: true }); assert.equal((await a('GET', '/api/moi')).d.avancee.suite, null); assert.equal((await a('POST', '/api/pratique', { sphere: 'Binah' })).s, 200);
});
test('rien ne s’ouvre sans paiement vérifié', async () => {
  assert.equal((await a('GET', '/livre/arbre.pdf')).s, 402); assert.equal((await a('POST', '/api/visio', { date: '2030-01-01', heure: '09:00' })).s, 402); assert.equal((await a('POST', '/api/payer', { offre: 'visio' })).s, 400); assert.equal((await a('POST', '/api/payer', { offre: 'analyse' })).s, 400);
  assert.equal((await payer(a, { offre: 'livre' }, 'PROCESSING')).statut, 'pending'); assert.equal((await payer(a, { offre: 'livre' }, 'FAILED')).statut, 'failed'); assert.equal((await payer(a, { offre: 'livre' }, 'COMPLETED', { paye: '100' })).statut, 'failed');
  assert.equal((await payer(a, { offre: 'livre' }, 'COMPLETED', { metadata: { userId: '999' } })).statut, 'failed'); assert.equal((await a('GET', '/api/moi')).d.livre, false);
});
test('livre payé, une seule fois', async () => {
  const p = await payer(a, { offre: 'livre' }); assert.equal(p.statut, 'success'); assert.equal(depots.get(p.id).amountDetails.amount, '5000'); await a('POST', '/api/pawapay/callback', { depositId: p.id });
  const m = (await a('GET', '/api/moi')).d; assert.equal(m.livre, true); assert.equal(m.essai, true); assert.equal((await a('GET', '/livre/arbre.pdf')).d.subarray(0, 5).toString(), '%PDF-'); assert.equal((await a('POST', '/api/payer', { offre: 'livre' })).s, 409); assert.equal((await a('GET', '/api/visio')).d.droits.length, 0);
  assert.match((await a('GET', `/paiement?depositId=${p.id}`)).l, /^\/#\/verification/);
});
test('visio : on choisit sa date, on paie, le rendez-vous est pris', async () => {
  const v = (await a('GET', '/api/visio')).d; assert.equal(v.prix, 15000); assert.equal(v.duree, 30); const c = v.creneaux[2], h = c.heures[0], R = { offre: 'visio', date: c.date, heure: h, question: 'Finir ?' };
  assert.equal((await a('POST', '/api/payer', { ...R, heure: '03:33' })).s, 409);
  const autre = client(); await autre('POST', '/api/arbre', KOFFI); await autre('POST', '/api/inscription', { phone: '+22890000077', pin: '4321' });
  const att = await a('POST', '/api/payer', R); assert.equal(att.s, 200); assert.equal((await autre('POST', '/api/payer', R)).s, 409); assert.ok(!(await autre('GET', '/api/visio')).d.creneaux.find((x) => x.date === c.date)?.heures.includes(h));
  Object.assign(depots.get(att.d.id), { status: 'COMPLETED' }); const deux = await Promise.all([a('POST', '/api/pawapay/callback', { depositId: att.d.id }), a('GET', `/api/paiement/${att.d.id}`)]); assert.equal(deux[1].d.statut, 'success'); assert.equal(deux[1].d.montant, 15000);
  const w = (await a('GET', '/api/visio')).d; assert.equal(w.visios.length, 1); assert.equal(w.droits.length, 0); assert.equal(w.visios[0].question, 'Finir ?'); assert.ok(!w.creneaux.find((x) => x.date === c.date)?.heures.includes(h));
  assert.equal((await a('POST', '/api/visio', { date: c.date, heure: c.heures[1] })).s, 402); assert.equal((await a('POST', '/api/visio', { id: w.visios[0].id, date: c.date, heure: c.heures[1] })).s, 200);
  assert.equal((await a('GET', '/api/moi')).d.essai, false); assert.equal((await a('GET', '/api/moi')).d.plus, true); assert.equal((await a('GET', '/api/calendrier')).d.jours.length, 72); await autre('DELETE', '/api/moi', { pin: '4321' });
});
test('aucun livre ni aucune réponse personnelle ne reste en cache', async () => { for (const u of ['/livre/arbre.pdf', '/livre/annee-2027.pdf', '/livre/proche/1.pdf', '/api/moi']) { const r = await fetch(B + u); assert.match(r.headers.get('cache-control'), /no-store/, u); } });
test('proche et année', async () => {
  const id = (await a('POST', '/api/proches', { ...KOFFI, lien: 'partenaire' })).d.id; let p = (await a('GET', `/api/proches/${id}`)).d; assert.ok(p.relation.aider && p.relation.alerte.signal); assert.equal(p.arbre.spheres.filter((s) => s.essence).length, 10); assert.equal(p.livre, false); const g = p.relation.gestes[4].cle; assert.equal((await a('PUT', `/api/proches/${id}`, { geste: g, fait: true })).s, 200); assert.equal((await a('PUT', `/api/proches/${id}`, { geste: 'x', fait: true })).s, 400); assert.equal((await a('GET', `/livre/proche/${id}.pdf`)).s, 402);
  assert.equal((await payer(a, { offre: 'proche', proche: id })).statut, 'success'); p = (await a('GET', `/api/proches/${id}`)).d; assert.equal(p.livre, true); assert.deepEqual(p.faits, [g]); assert.equal((await a('GET', '/api/visio')).d.droits.length, 0); assert.equal((await a('GET', `/livre/proche/${id}.pdf`)).s, 200); assert.equal((await a('DELETE', `/api/proches/${id}`)).s, 409);
  { const y0 = (await a('GET', '/api/annee')).d; assert.ok(y0.domaines[0].texte); assert.equal(y0.achetee, false); assert.equal((await a('GET', `/livre/annee-${y0.annee}.pdf`)).s, 402); assert.equal((await a('GET', `/livre/annee-${y0.annee}`)).s, 402); } assert.equal((await payer(a, { offre: 'annee' })).statut, 'success'); const y = (await a('GET', '/api/annee')).d; assert.equal(y.mois.length, 12); assert.equal((await a('GET', `/livre/annee-${y.annee}.pdf`)).s, 200);
  await z('POST', '/api/arbre', KOFFI); await z('POST', '/api/inscription', { phone: '+22890000002', pin: '4321' }); assert.equal((await z('GET', `/api/proches/${id}`)).s, 404); assert.equal((await z('GET', `/livre/proche/${id}.pdf`)).s, 404);
});
test('pilotage', async () => {
  for (const u of ['vue', 'membres', 'membres/1', 'visios', 'paiements', 'annonces', 'paiements.csv']) assert.equal((await a('GET', `/api/admin/${u}`)).s, 401, u);
  assert.equal((await adm('POST', '/api/admin/entrer', { email: 'autre@exemple.test', pin: '123456' })).s, 401); assert.equal((await adm('POST', '/api/admin/entrer', { email: 'admin@exemple.test', pin: '123456' })).s, 200); assert.equal((await z('POST', '/api/admin/entrer', { email: 'admin@exemple.test', pin: '654321' })).s, 401);
  const v = (await adm('GET', '/api/admin/vue')).d; assert.equal(v.encaisse, 35000); assert.equal(v.livres.n, 2); assert.equal(v.consultations.total, 15000); assert.deepEqual(v.parcours.map((x) => x[1]), [3, 1, 1, 0, 1]);
  assert.equal((await adm('GET', '/api/admin/membres?f=livre')).d.total, 1); assert.equal((await adm('GET', '/api/admin/membres?f=visio')).d.total, 1); assert.equal((await adm('GET', '/api/admin/membres?q=koffi')).d.total, 1);
  const Z = (await adm('GET', '/api/admin/membres?q=koffi')).d.list[0].id;
  assert.equal((await adm('POST', `/api/admin/membres/${Z}`, { offrir: 'livre' })).s, 200); assert.equal((await z('GET', '/api/moi')).d.livre, true); assert.equal((await adm('POST', `/api/admin/membres/${Z}`, { retirer: 'livre' })).s, 200); assert.equal((await adm('POST', '/api/admin/membres/1', { retirer: 'livre' })).s, 409);
  assert.equal((await adm('POST', '/api/admin/promos', { percent: 20, cible: 'livre', code: 'janvier', fin: '2099-01-31', max: 1 })).s, 200); const o = (await z('GET', '/api/offres?code=janvier')).d; assert.equal(o.codeValide, true); assert.equal(o.offres.livre.montant, 4000); assert.equal((await z('GET', '/api/offres')).d.offres.livre.montant, 5000);
  assert.equal((await payer(z, { offre: 'livre', code: 'JANVIER' })).statut, 'success'); assert.equal((await z('GET', '/api/offres?code=janvier')).d.codeValide, false);
  assert.equal((await adm('POST', '/api/admin/annonces', { titre: 'Bonjour', message: 'Texte', cible: 'tous', banner: true, jours: 3 })).s, 200); assert.equal((await z('GET', '/api/aujourdhui')).d.annonces[0].title, 'Bonjour');
  const vs = (await adm('GET', '/api/admin/visios')).d; assert.equal(vs.list.length, 1); assert.equal((await adm('POST', '/api/admin/visios/reglages', { url: 'javascript:alert(1)' })).s, 400); await adm('POST', '/api/admin/visios/reglages', { url: 'https://meet.exemple.test/a' }); assert.equal((await a('GET', '/api/visio')).d.visios[0].url, 'https://meet.exemple.test/a');
  await adm('POST', `/api/admin/visios/${vs.list[0].id}`, { conseil: 'Une priorité' }); assert.equal((await a('GET', '/api/visio')).d.visios[0].conseil, 'Une priorité');
  assert.match((await adm('GET', '/api/admin/paiements.csv')).d.toString(), /Awa/); await adm('POST', `/api/admin/membres/${Z}`, { desactive: true }); assert.equal((await z('GET', '/api/aujourdhui')).s, 401); assert.equal((await z('POST', '/api/connexion', { phone: '+228 90 00 00 02', pin: '4321' })).s, 403);
});
test('après la semaine offerte : proches, année et calendrier se ferment, le message reste', async () => {
  const c = client(); await c('POST', '/api/arbre', { ...KOFFI, name: 'Sena' }); await c('POST', '/api/inscription', { phone: '+22890000044', pin: '4444' }); const N = { ...AWA, lien: 'ami' };
  const i1 = (await c('POST', '/api/proches', N)).d.id, i2 = (await c('POST', '/api/proches', { ...N, name: 'Ayo' })).d.id; assert.ok((await c('GET', '/api/annee')).d.mois.length === 12);
  for (const [cle, v] of [['score:argent', '2'], ['score:argent', '4'], ['note:argent', ' Payer la dette '], ['pas:argent:0', '1'], ['mois:11', 'Fait'], ['temps:3:2', '1']]) assert.equal((await c('PUT', '/api/annee/suivi', { cle, v })).s, 200, cle);
  { const s = (await c('GET', '/api/annee')).d.suivi; assert.equal(s['depart:argent'], '2'); assert.equal(s['score:argent'], '4'); assert.equal(s['note:argent'], 'Payer la dette'); await c('PUT', '/api/annee/suivi', { cle: 'pas:argent:0', v: '' }); assert.equal((await c('GET', '/api/annee')).d.suivi['pas:argent:0'], undefined); }
  for (const [cle, v] of [['score:argent', '9'], ['depart:argent', '5'], ['mois:12', 'x'], ['autre', 'x']]) assert.equal((await c('PUT', '/api/annee/suivi', { cle, v })).s, 400, cle);
  assert.equal((await adm('GET', '/api/admin/membres?f=essai')).d.list.some((u) => u.name === 'Sena' && u.essai), true); const M = `/api/admin/membres/${(await adm('GET', '/api/admin/membres?q=sena')).d.list[0].id}`; await adm('POST', M, { arreterPlus: true });
  const j = (await c('GET', '/api/aujourdhui')).d; assert.equal(j.plus, false); assert.ok(j.ange.message && j.ange.geste); assert.equal((await c('POST', '/api/jour', { engage: true })).s, 200); assert.equal((await c('GET', '/api/analyse')).d.lecture.spheres.filter((s) => s.essence).length, 10);
  assert.equal((await c('GET', '/api/calendrier')).d.jours.length, 0); const y = (await c('GET', '/api/annee')).d; assert.equal((await c('PUT', '/api/annee/suivi', { cle: 'score:argent', v: '3' })).s, 402); assert.equal(y.domaines[0].texte, undefined); assert.equal(y.complet, false);
  assert.equal((await c('POST', '/api/proches', N)).s, 402); const f = (await c('GET', `/api/proches/${i1}`)).d; assert.equal(f.ouvert, false); assert.equal(f.arbre, undefined); assert.equal(f.relation, undefined); assert.equal((await c('PUT', `/api/proches/${i1}`, { lien: 'parent' })).s, 402);
  await payer(c, { offre: 'proche', proche: i1 }); assert.ok((await c('GET', `/api/proches/${i1}`)).d.relation); assert.equal((await c('GET', `/api/proches/${i2}`)).d.ouvert, false); assert.deepEqual((await c('GET', '/api/proches')).d.list.map((p) => p.ouvert), [true, false]);
  await payer(c, { offre: 'mois' }); assert.ok((await c('GET', `/api/proches/${i2}`)).d.relation); assert.equal((await c('GET', '/api/calendrier')).d.jours.length, 72); assert.equal((await c('GET', '/api/moi')).d.essai, false); assert.equal((await c('DELETE', `/api/proches/${i2}`)).s, 200); await c('DELETE', '/api/moi', { pin: '4444' });
});
test('code oublié, blocage des essais, suppression', async () => {
  const b = client(), T = '+33612345678'; assert.equal((await a('PUT', '/api/moi/telephone', { phone: '0612345678' })).s, 400); assert.equal((await a('PUT', '/api/moi/telephone', { phone: '+33 6 12 34 56 78' })).s, 200); assert.equal((await b('POST', '/api/connexion', { phone: T, pin: '1234' })).s, 200); assert.equal((await client()('POST', '/api/connexion', { name: 'Awa', date: AWA.date, pin: '1234' })).s, 401);
  assert.equal((await b('POST', '/api/code-oublie', { phone: T, date: '1990-05-14', heure: '08:36', pin: '9999' })).s, 401); assert.equal((await b('POST', '/api/code-oublie', { phone: T, date: '1990-05-14', heure: '08:35', pin: '9999' })).s, 200); assert.equal((await a('GET', '/api/aujourdhui')).s, 401);
  const c = client(); for (let i = 0; i < 5; i++) await c('POST', '/api/connexion', { phone: T, pin: '0000' }); assert.equal((await c('POST', '/api/connexion', { phone: T, pin: '9999' })).s, 429);
  assert.equal((await fetch(`${B}/api/connexion`, { method: 'POST', body: 'x' })).status, 415); const h = await (await fetch(B)).text(); assert.match(h, /\/v\/[0-9a-f]{10}\/js\/app\.js/); assert.equal((await fetch(B + h.match(/\/v\/[^"]+app\.js/)[0])).status, 200);
});
test('un numéro, un seul espace ; deux homonymes restent séparés', async () => {
  const c = client(); await c('POST', '/api/arbre', KOFFI); assert.equal((await c('POST', '/api/inscription', { phone: '00228 90000002', pin: '7777' })).s, 409); assert.equal((await c('GET', '/api/moi')).d.membre, false);
  assert.equal((await c('POST', '/api/inscription', { phone: '+22890000009', pin: '4321' })).s, 201); assert.equal((await client()('POST', '/api/connexion', { phone: '+22890000009', pin: '4321' })).s, 200); assert.equal((await client()('POST', '/api/connexion', { phone: '+22890000009', pin: '1111' })).s, 401);
});
test('carte du ciel d’origine : en français, gardée en base, fermée aux inconnus', async () => {
  const c = client(); assert.equal((await c('GET', '/api/carte.svg')).s, 401); await c('POST', '/api/arbre', AWA); const n = cartes;
  const r = await c('GET', '/api/carte.svg'), t = r.d.toString(); assert.equal(r.s, 200); assert.match(t, /Soleil/); assert.doesNotMatch(t, /Fire|Birth Chart|<b>/); assert.match((await c('GET', '/api/carte.svg?vue=roue')).d.toString(), /viewBox='78 30/); assert.equal(cartes, n + 1); assert.equal((await c('GET', '/api/carte.svg?proche=1')).s, 404);
});
test('paiement depuis un autre pays', async () => {
  const c = client(); await c('POST', '/api/arbre', { ...KOFFI, name: 'Mado' }); await c('POST', '/api/inscription', { phone: '+237650000003', pin: '2468' }); assert.equal((await c('POST', '/api/payer', { offre: 'mois', pays: 'FRA' })).s, 400);
  const p = await payer(c, { offre: 'mois', pays: 'CMR' }, 'COMPLETED', { devise: 'XAF' }); assert.equal(depots.get(p.id).country, 'CMR'); assert.equal(depots.get(p.id).amountDetails.currency, 'XAF'); assert.equal(p.statut, 'success'); assert.equal((await payer(c, { offre: 'mois', pays: 'GAB' }, 'COMPLETED', { devise: 'XOF' })).statut, 'failed');
});
test('appareil connu : le PIN suffit', async () => {
  const c = client(); await c('POST', '/api/arbre', { ...KOFFI, name: 'Yao' }); await c('POST', '/api/inscription', { phone: '+22997000004', pin: '1212' }); await c('POST', '/api/deconnexion', {});
  assert.equal((await c('GET', '/api/moi')).d.connu, 'Yao'); assert.equal((await c('POST', '/api/connexion', { appareil: true, pin: '0001' })).s, 401); assert.equal((await c('POST', '/api/connexion', { appareil: true, pin: '1212' })).s, 200); assert.equal((await c('GET', '/api/moi')).d.name, 'Yao');
  await c('POST', '/api/deconnexion', {}); await c('POST', '/api/oublier-appareil', {}); assert.equal((await c('GET', '/api/moi')).d.connu, null); assert.equal((await c('POST', '/api/connexion', { appareil: true, pin: '1212' })).s, 410); assert.equal((await client()('POST', '/api/connexion', { appareil: true, pin: '1212' })).s, 410); assert.equal((await client()('POST', '/api/connexion', { phone: '+2290197000004', pin: '1212' })).s, 200);
});
test('Cal.com : brancher, réserver, déplacer, suivre, annuler, supprimer le compte', async () => {
  const c = client(), R = '/api/admin/visios/cal'; assert.equal((await c('POST', R, { adresse: 'cal.com/baro/visio' })).s, 401);
  assert.equal((await adm('POST', R, { adresse: 'https://meet.google.com/x' })).s, 400); assert.equal((await adm('POST', R, { adresse: 'cal.com/baro/rien' })).s, 404); assert.equal((await adm('POST', R, { adresse: 'cal.com/baro/payant' })).s, 409); assert.equal((await adm('POST', R, { adresse: 'cal.com/baro' })).d.choix.length, 2);
  assert.equal((await adm('POST', R, { adresse: 'https://cal.com/baro/visio?x=1' })).d.cal.duree, 30);
  await c('POST', '/api/arbre', { ...KOFFI, name: 'Sena' }); await c('POST', '/api/inscription', { phone: '+33600000005', pin: '3434', tz: 'Europe/Paris' });
  const id = (await adm('GET', '/api/admin/membres?q=Sena')).d.list[0].id, M = `/api/admin/membres/${id}`, V = '/api/visio', voir = async () => (await c('GET', V)).d; await adm('POST', M, { offrir: 'visio' }); assert.equal((await adm('POST', M, { offrir: 'visio' })).s, 409);
  let d = await voir(); assert.equal(d.cal, true); const j = d.creneaux[0], P = { date: j.date, heure: j.heures[0], question: 'Mon travail ?' }; assert.equal(j.heures[0], '10:00');
  assert.equal((await c('POST', V, P)).s, 400); assert.equal((await c('POST', V, { ...P, heure: '03:00', email: 'sena@exemple.test' })).s, 409);
  calPanne = true; assert.equal((await c('POST', V, { ...P, email: 'sena@exemple.test' })).s, 502); calPanne = false; assert.equal((await voir()).droits.length, 1);
  const deux = await Promise.all([1, 2].map(() => c('POST', V, { ...P, email: 'sena@exemple.test' }))); const st = deux.map((x) => x.s).sort(); assert.equal(st[0], 200); assert.ok([402, 409].includes(st[1]), String(st)); assert.equal(rdv.size, 1);
  const b = [...rdv.values()][0]; assert.equal(b.attendee.timeZone, 'Europe/Paris'); assert.equal(b.bookingFieldsResponses.notes, 'Mon travail ?'); assert.equal(b.start, new Date(`${j.date}T10:00:00+01:00`).toISOString());
  d = await voir(); assert.match(d.visios[0].url, /cal\.com\/video/); assert.equal(d.visios[0].cal_uid, undefined); assert.equal(d.email, 'sena@exemple.test');
  assert.equal((await c('POST', V, { id: d.visios[0].id, date: j.date, heure: '11:00' })).s, 200); assert.equal(rdv.size, 2);
  const u2 = [...rdv.keys()].at(-1), s3 = new Date(Date.parse(rdv.get(u2).start) + 36e5).toISOString(); rdv.set('u9', { ...rdv.get(u2), uid: 'u9', start: s3 }); Object.assign(rdv.get(u2), { status: 'cancelled', rescheduledToUid: 'u9' }); assert.equal((await voir()).visios[0].slot, Date.parse(s3));
  rdv.get('u9').status = 'cancelled'; d = await voir(); assert.equal(d.visios.length, 0); assert.equal(d.droits.length, 1);
  assert.equal((await c('POST', V, { ...P, email: 'sena@exemple.test' })).s, 200); const der = [...rdv.keys()].at(-1); assert.equal((await adm('POST', M, { supprimer: true })).s, 200); assert.equal(rdv.get(der).status, 'cancelled'); assert.equal((await c('GET', '/api/moi')).d.membre, false); assert.equal((await adm('GET', M)).s, 404); 
  // Le moment part ailleurs pendant le paiement : la visio reste payée, on en choisit un autre.
  const k = client(); await k('POST', '/api/arbre', { ...KOFFI, name: 'Afi' }); await k('POST', '/api/inscription', { phone: '+22890000088', pin: '3434' }); const E = { offre: 'visio', date: j.date, heure: '10:00' }; assert.equal((await k('POST', '/api/payer', E)).s, 400);
  calPanne = true; assert.equal((await payer(k, { ...E, email: 'afi@exemple.test' })).statut, 'success'); calPanne = false; d = (await k('GET', V)).d; assert.equal(d.visios.length, 0); assert.equal(d.droits.length, 1); assert.equal((await k('POST', '/api/payer', { ...E, email: 'afi@exemple.test' })).s, 409);
  assert.equal((await k('POST', V, { date: j.date, heure: '11:00', email: 'afi@exemple.test' })).s, 200); const n = rdv.size; assert.equal((await payer(k, { ...E, email: 'afi@exemple.test' })).statut, 'success'); assert.equal(rdv.size, n + 1); assert.equal((await k('GET', V)).d.visios.length, 2); assert.equal([...rdv.values()].at(-1).attendee.email, 'afi@exemple.test');
  assert.equal((await adm('POST', R, { debrancher: true })).s, 200); assert.equal((await adm('GET', '/api/admin/visios')).d.cal, null);
});
