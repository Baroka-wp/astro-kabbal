// Installer Shem et recevoir le message du matin : une fenêtre à l'arrivée, puis une carte tant que ce n'est pas fait.
import { $, $$, api, avis } from './commun.js';
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
let invite = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invite = e; redessiner(); });
addEventListener('appinstalled', () => { invite = null; memo('shem_installe', '1'); avis('Shem est installée. Retrouvez son icône sur votre écran.'); redessiner(); });
const memo = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* navigation privée */ } return null; };
export const dansApp = () => matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), mobile = ios || /Android/.test(navigator.userAgent);
const possible = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const cle = (s) => Uint8Array.from(atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const travailleur = () => Promise.race([navigator.serviceWorker.ready, new Promise((k) => setTimeout(k, 3000))]);
async function etat() {
  const installe = dansApp() || !!memo('shem_installe');
  if (!possible) return { installe, notif: ios && !dansApp() ? 'apres' : 'impossible' };
  const sw = await travailleur(), s = await sw?.pushManager.getSubscription();
  return { installe, sw, s, notif: s ? 'oui' : Notification.permission === 'denied' ? 'bloque' : sw ? 'non' : 'impossible' };
}
const comment = () => (ios ? '<ol class="puces"><li>Touchez le bouton Partager de votre navigateur.</li><li>Choisissez « Sur l’écran d’accueil », puis Ajouter.</li><li>Ouvrez Shem depuis sa nouvelle icône. Si besoin, connectez-vous avec votre prénom, votre date de naissance et votre PIN.</li></ol>' : mobile ? '<ol class="puces"><li>Ouvrez le menu de votre navigateur, les trois points.</li><li>Touchez « Installer l’application » ou « Ajouter à l’écran d’accueil ».</li></ol><p class="petit">Vous êtes arrivé depuis WhatsApp ou Facebook ? Ouvrez d’abord cette page dans Chrome.</p>' : '<p>Dans la barre d’adresse de votre navigateur, cherchez l’icône d’installation. Sur téléphone, ouvrez astro.irotoribaroka.com et suivez les mêmes étapes.</p>');
const zones = new Map();
const redessiner = () => { for (const [z, o] of zones) if (z.isConnected) dessiner(z, o); else zones.delete(z); };
// Rend les étapes restantes dans z ; renvoie leur nombre.
async function dessiner(z, o) {
  const e = await etat(); if (!z.isConnected && !o.neuf) return 0;
  const l = [];
  if (!e.installe) l.push(`<div class="etape"><div><b>Installer Shem</b><p>L’icône sur votre écran, sans passer par un magasin d’applications.</p></div>${invite ? '<button type="button" class="bt mini" data-installer>Installer</button>' : `<details><summary>Voir comment faire</summary><div>${comment()}</div></details>`}</div>`);
  if (e.notif === 'non') l.push('<div class="etape"><div><b>Activer les notifications</b><p>Le message de votre ange, chaque matin à l’heure choisie.</p></div><button type="button" class="bt mini" data-activer>Activer</button></div>');
  if (e.notif === 'apres') l.push('<div class="etape"><div><b>Activer les notifications</b><p>Sur iPhone, ouvrez d’abord Shem depuis son icône. Le bouton vous y attend.</p></div></div>');
  if (o.reglage && e.notif === 'bloque') l.push('<p class="petit">Les notifications sont bloquées. Autorisez Shem dans les réglages de votre navigateur.</p>');
  if (o.reglage && e.notif === 'impossible') l.push('<p class="petit">Ce navigateur ne reçoit pas les notifications.</p>');
  if (o.reglage && e.notif === 'oui') l.push('<button type="button" class="bt doux" data-stop>Arrêter les notifications ici</button>');
  z.innerHTML = l.length ? (o.cadre ? `<section class="encart"><div class="ligne"><h2>Ne manquez pas votre ange</h2><button type="button" class="lien" data-tard>Plus tard</button></div>${l.join('')}</section>` : l.join('')) : '';
  const sur = (s, fn) => $$(s, z).forEach((b) => b.addEventListener('click', async () => { b.disabled = true; try { await fn(); } catch (x) { avis(x.message); } b.disabled = false; }));
  sur('[data-installer]', async () => { const i = invite; if (!i) return; i.prompt(); const c = await i.userChoice; invite = null; if (c.outcome === 'accepted') memo('shem_installe', '1'); redessiner(); });
  sur('[data-activer]', async () => {
    if ((await Notification.requestPermission()) !== 'granted') { avis('Vous pourrez les activer plus tard dans Moi.'); return redessiner(); }
    const n = await e.sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cle((await api('/api/push/key')).key) }); await api('/api/push/subscribe', { subscription: n.toJSON(), tz }); avis('C’est prêt. À demain matin.'); redessiner();
  });
  sur('[data-stop]', async () => { await api('/api/push/unsubscribe', { endpoint: e.s.endpoint }); await e.s.unsubscribe(); avis('Notifications arrêtées.'); redessiner(); });
  sur('[data-tard]', () => { memo('shem_plus_tard', String(Date.now())); z.innerHTML = ''; });
  o.apres?.(l.length);
  return l.length;
}
export function carteCompagnon(z) {
  if (!z) return; const reglage = !!z.dataset.reglage;
  if (!reglage && Date.now() - Number(memo('shem_plus_tard') || 0) < 3 * 864e5) return;
  const o = { reglage, cadre: !reglage }; zones.set(z, o); dessiner(z, o);
}
// La fenêtre, une fois par appareil, et une seconde fois à la première ouverture depuis l'icône.
export async function fenetreCompagnon() {
  const k = dansApp() ? 'shem_fenetre_app' : 'shem_fenetre'; if (memo(k) || $('dialog[open]')) return;
  const d = document.createElement('dialog'), z = document.createElement('div'); d.className = 'modale'; d.setAttribute('aria-labelledby', 'comp');
  d.innerHTML = '<h2 id="comp">Votre ange vous écrit chaque matin</h2><p>Gardez Shem à portée de main pour ne manquer aucun message.</p>'; z.className = 'bloc'; d.append(z);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'bt doux'; b.textContent = 'Continuer'; b.onclick = () => d.close(); d.append(b);
  const o = { neuf: true, apres: (n) => { if (!n && d.open) d.close(); } };
  if (!(await dessiner(z, o)) || $('dialog[open]')) return;
  document.body.append(d); zones.set(z, o); memo(k, '1'); d.addEventListener('close', () => d.remove()); d.showModal();
}
