// Numéros de tous les pays : liste d'indicatifs et pays proposé d'après le fuseau du téléphone.
import { $ } from './commun.js';
const I = 'BJ229 TG228 CI225 SN221 BF226 ML223 NE227 GN224 CM237 GA241 CG242 CD243 TD235 CF236 GQ240 NG234 GH233 GM220 GW245 SL232 LR231 MR222 CV238 ST239 MA212 DZ213 TN216 LY218 EG20 SD249 SS211 ET251 ER291 DJ253 SO252 KE254 UG256 TZ255 RW250 BI257 MG261 KM269 MU230 SC248 RE262 YT262 MZ258 ZM260 ZW263 MW265 AO244 NA264 BW267 LS266 SZ268 ZA27 FR33 BE32 CH41 LU352 MC377 DE49 ES34 PT351 IT39 GB44 IE353 NL31 AT43 DK45 SE46 NO47 FI358 PL48 CZ420 GR30 RO40 HU36 BG359 HR385 UA380 RU7 TR90 US1 CA1 HT509 GP590 MQ596 GF594 BR55 AR54 MX52 CO57 CL56 PE51 AE971 SA966 QA974 KW965 LB961 IL972 JO962 IN91 PK92 CN86 HK852 JP81 KR82 VN84 TH66 MY60 SG65 ID62 PH63 AU61 NZ64 NC687 PF689'.split(' ').map((x) => [x.slice(0, 2), x.slice(2)]);
const FUSEAUX = { 'Africa/Porto-Novo': 'BJ', 'Africa/Lome': 'TG', 'Africa/Abidjan': 'CI', 'Africa/Dakar': 'SN', 'Africa/Ouagadougou': 'BF', 'Africa/Bamako': 'ML', 'Africa/Niamey': 'NE', 'Africa/Conakry': 'GN', 'Africa/Douala': 'CM', 'Africa/Libreville': 'GA', 'Africa/Brazzaville': 'CG', 'Africa/Kinshasa': 'CD', 'Africa/Lubumbashi': 'CD', 'Africa/Ndjamena': 'TD', 'Africa/Bangui': 'CF', 'Africa/Lagos': 'NG', 'Africa/Accra': 'GH', 'Africa/Casablanca': 'MA', 'Africa/Algiers': 'DZ', 'Africa/Tunis': 'TN', 'Africa/Nairobi': 'KE', 'Africa/Kigali': 'RW', 'Indian/Antananarivo': 'MG', 'Indian/Reunion': 'RE', 'Europe/Paris': 'FR', 'Europe/Brussels': 'BE', 'Europe/Zurich': 'CH', 'Europe/Luxembourg': 'LU', 'Europe/London': 'GB', 'Europe/Berlin': 'DE', 'Europe/Rome': 'IT', 'Europe/Madrid': 'ES', 'America/Toronto': 'CA', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Los_Angeles': 'US', 'America/Port-au-Prince': 'HT' };
export const paysIci = () => FUSEAUX[Intl.DateTimeFormat().resolvedOptions().timeZone] || I.find(([k]) => navigator.language?.endsWith(`-${k}`))?.[0] || 'BJ';
const noms = new Intl.DisplayNames('fr', { type: 'region' });
// Dans ces pays, le zéro de tête fait partie du numéro international.
const GARDE = ['BJ', 'CI', 'CG', 'IT'];
export const champTel = (titre = 'Numéro de téléphone') => { const ici = paysIci(); return `<div class="champ"><label for="tel">${titre}</label><div class="tel"><select id="ind" name="pays" aria-label="Pays du numéro">${I.map(([k, n]) => ({ k, n, nom: noms.of(k) })).sort((a, b) => a.nom.localeCompare(b.nom, 'fr')).map((x) => `<option value="${x.k}" ${x.k === ici ? 'selected' : ''}>${x.nom} (+${x.n})</option>`).join('')}</select><input id="tel" name="numero" type="tel" inputmode="tel" autocomplete="tel" placeholder="Votre numéro"></div></div>`; };
export function lireTel() {
  const v = $('#tel').value.replace(/[\s.\-()]/g, ''), k = $('#ind').value;
  if (!v) throw new Error('Écrivez votre numéro.');
  if (/^(\+|00)/.test(v)) return v.replace(/^00/, '+');
  return `+${I.find(([x]) => x === k)[1]}${GARDE.includes(k) ? v : v.replace(/^0/, '')}`;
}
// Pays où l'on peut payer aujourd'hui, avec leurs opérateurs.
export const PAYEURS = { BEN: ['BJ', 'MTN ou Moov'], CIV: ['CI', 'Orange, MTN ou Moov'], SEN: ['SN', 'Orange ou Free'], CMR: ['CM', 'MTN'], COG: ['CG', 'MTN ou Airtel'], GAB: ['GA', 'Airtel ou Moov'] };
export const nomPays = (k) => noms.of(PAYEURS[k][0]);
export const payeurIci = () => { const ici = paysIci(); return Object.keys(PAYEURS).find((k) => PAYEURS[k][0] === ici) || 'BEN'; };
