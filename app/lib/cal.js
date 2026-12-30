// Cal.com : horaires, réservation, déplacement et annulation d'un rendez-vous public. Aucune clé : l'adresse du rendez-vous suffit.
const DUREE = 45, V_RDV = '2024-08-13';
const base = (c) => process.env.CAL_API || (c.eu ? 'https://api.cal.eu' : 'https://api.cal.com');
async function appel(c, chemin, version, corps) {
  const r = await fetch(`${base(c)}/v2${chemin}`, { method: corps ? 'POST' : 'GET', headers: { 'cal-api-version': version, ...(corps && { 'Content-Type': 'application/json' }) }, body: corps && JSON.stringify(corps), signal: AbortSignal.timeout(12000) });
  const d = await r.json().catch(() => null);
  if (!r.ok || d?.status !== 'success') { const e = new Error(String(d?.error?.message || `Cal.com ${r.status}`).slice(0, 300)); e.cal = r.status; throw e; }
  return d.data;
}
// « cal.com/nom/rendez-vous », avec ou sans https, ou seulement « nom ».
export function lireAdresse(s) {
  const t = String(s || '').trim().replace(/^https?:\/\//i, '').replace(/^(www|app)\./i, '').replace(/[?#].*$/, ''), m = /^cal\.(com|eu)\//i.exec(t);
  if (!m && /[./]/.test(t.split('/')[0])) return null;
  const [nom, slug, trop] = t.slice(m ? m[0].length : 0).split('/').filter(Boolean), ok = (x) => /^[\w.+-]{1,80}$/.test(x);
  return nom && !trop && ok(nom) && (!slug || ok(slug)) ? { nom, slug: slug || null, eu: m?.[1].toLowerCase() === 'eu' } : null;
}
const quand = (c) => `eventTypeSlug=${encodeURIComponent(c.slug)}&username=${encodeURIComponent(c.nom)}`;
export async function rendezvous(c) {
  const l = await appel(c, `/event-types?username=${encodeURIComponent(c.nom)}${c.slug ? `&eventSlug=${encodeURIComponent(c.slug)}` : ''}`, '2024-06-14');
  return (Array.isArray(l) ? l : []).map((x) => ({ slug: x.slug, titre: x.title, choix: x.lengthInMinutesOptions?.includes(DUREE) || false, duree: x.lengthInMinutesOptions?.includes(DUREE) ? DUREE : x.lengthInMinutes, payant: x.price > 0,
    champs: (x.bookingFields || []).filter((f) => f.required && !f.hidden && !['name', 'email', 'location', 'notes', 'title'].includes(f.slug) && f.type !== 'phone').map((f) => (typeof f.label === 'string' && f.label) || f.slug) }));
}
export async function creneaux(c, jours = 28, uid = '') {
  const j = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const d = await appel(c, `/slots?${quand(c)}&start=${j(0)}&end=${j(jours)}&timeZone=Africa/Porto-Novo&format=range${c.choix ? `&duration=${DUREE}` : ''}${uid ? `&bookingUidToReschedule=${encodeURIComponent(uid)}` : ''}`, '2024-09-04');
  return Object.values(d || {}).flat().map((x) => ({ debut: Date.parse(x.start), fin: Date.parse(x.end) })).filter((x) => x.debut > Date.now()).sort((a, b) => a.debut - b.debut);
}
const lire = (b) => { const l = String(b.location || b.meetingUrl || ''); return { uid: b.uid, statut: b.status, slot: Date.parse(b.start), vers: b.rescheduledToUid || null, url: /^https:\/\/[^\s"<>]+$/.test(l) ? l : l === 'integrations:daily' ? `https://app.cal.com/video/${b.uid}` : null }; };
export const reserver = async (c, { slot, nom, email, tel, tz, question }) => lire(await appel(c, '/bookings', V_RDV, { start: new Date(slot).toISOString(), eventTypeSlug: c.slug, username: c.nom, attendee: { name: nom, email, timeZone: tz, language: 'fr', ...(tel && { phoneNumber: tel }) }, ...(c.choix && { lengthInMinutes: DUREE }), ...(question && { bookingFieldsResponses: { notes: question } }), metadata: { source: 'shem' } }));
export const deplacer = async (c, uid, slot, email) => lire(await appel(c, `/bookings/${encodeURIComponent(uid)}/reschedule`, V_RDV, { start: new Date(slot).toISOString(), reschedulingReason: 'Déplacé depuis Shem', ...(email && { rescheduledBy: email }) }));
export const annuler = (c, uid) => appel(c, `/bookings/${encodeURIComponent(uid)}/cancel`, V_RDV, { cancellationReason: 'Annulé depuis Shem' });
// Suit les déplacements faits directement dans Cal.com.
export async function etat(c, uid) { let b = lire(await appel(c, `/bookings/${encodeURIComponent(uid)}`, V_RDV)); for (let i = 0; i < 5 && b.vers; i++) b = lire(await appel(c, `/bookings/${encodeURIComponent(b.vers)}`, V_RDV)); return b; }
