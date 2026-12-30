// La carte du ciel d'origine : dessinée par Kerykeion (l'ancienne API de Shem), traduite en français.
const LABELS = {
  'Location:': 'Lieu :', 'Latitude:': 'Latitude :', 'Longitude:': 'Longitude :', 'Day of Week:': 'Jour :', 'Zodiac: Tropical': 'Zodiaque : tropical', 'Domification: Placidus': 'Maisons : Placidus',
  'Lunation Day:': 'Jour lunaire :', 'Lunar phase:': 'Phase lunaire :', 'Perspective: Apparent Geocentric': 'Perspective : géocentrique apparente',
  Monday: 'lundi', Tuesday: 'mardi', Wednesday: 'mercredi', Thursday: 'jeudi', Friday: 'vendredi', Saturday: 'samedi', Sunday: 'dimanche',
  'New Moon': 'nouvelle lune', 'Waxing Crescent': 'premier croissant', 'First Quarter': 'premier quartier', 'Waxing Gibbous': 'gibbeuse croissante', 'Full Moon': 'pleine lune', 'Waning Gibbous': 'gibbeuse décroissante', 'Last Quarter': 'dernier quartier', 'Waning Crescent': 'dernier croissant',
  Sun: 'Soleil', Moon: 'Lune', Mercury: 'Mercure', Venus: 'Vénus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturne', Uranus: 'Uranus', Neptune: 'Neptune', Pluto: 'Pluton', Chiron: 'Chiron', 'Mean Lilith': 'Lilith',
  'N. Node (T)': 'Nœud N.', 'S. Node (T)': 'Nœud S.', 'N. Node': 'Nœud N.', 'S. Node': 'Nœud S.', North: 'Nord', South: 'Sud', East: 'Est', West: 'Ouest', Cusp: 'Maison', Asc: 'AC', Dsc: 'DC', Mc: 'MC', Ic: 'FC',
};
// Une seule méthode de calcul des éléments dans l'app : celle de Kerykeion n'est pas affichée.
const RETIRE = /^\s*(Elements:|Qualities:|(Fire|Earth|Air|Water|Cardinal|Fixed|Mutable)\s+\d+%)\s*$/;
const MOTS = Object.entries(LABELS).filter(([en]) => /^[A-Z][A-Za-z. ()]+$/.test(en));
function traduire(brut) {
  const t = brut.trim();
  if (RETIRE.test(t)) return '';
  if (LABELS[t]) return LABELS[t];
  let s = brut;
  for (const [en, fr] of Object.entries(LABELS)) if (t.startsWith(en)) s = s.replace(en, fr);
  for (const [en, fr] of MOTS) s = s.replace(new RegExp(`\\b${en.replace(/[.()]/g, '\\$&')}\\b`, 'g'), fr);
  return s;
}
const net = (s) => String(s || '').replace(/[<>&"'\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);

// La carte complète, telle que l'API la dessine. Sans heure de naissance, midi sert de repère.
export async function dessiner(url, n) {
  const l = String(n.place || '').split(',').map(net).filter(Boolean);
  const r = await fetch(`${url}/api/natal/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ birth_date: n.date, birth_time: n.sansHeure ? '12:00' : n.heure, city: l[0] || 'Lieu', country: l.at(-1) || 'Lieu', latitude: n.lat, longitude: n.lon, timezone: n.tz }) });
  if (!r.ok) throw new Error(`carte ${r.status}`);
  const s = (await r.json()).chart_svg;
  if (typeof s !== 'string' || !s.includes('<svg') || /<script|<foreignObject|\son\w+\s*=/i.test(s)) throw new Error('carte illisible');
  return s.replace(/>([^<>]+)<\/text>/g, (_, t) => `>${traduire(t)}</text>`);
}
// vue « roue » : la même carte, cadrée sur le cercle, lisible sur un téléphone.
export function presenter(svg, nom, roue) {
  let s = svg.replace(/>[^<>]*Birth Chart[^<>]*</g, () => `>Carte du ciel, ${net(nom)}<`);
  if (roue) s = s.replace(/viewBox='[^']+'/, "viewBox='78 30 528 518'").replace('</style>', "[*|node='Top_Left_Text'],[*|node='Elements_Percentages'],[*|node='Qualities_Percentages'],[*|node='Bottom_Left_Text'],[*|node='Lunar_Phase'],[*|node='Main_Planet_Grid'],[*|node='Main_Houses_Grid'],[*|node='Aspect_Grid'],[*|node='Houses_And_Planets_Grid']{display:none}</style>");
  return s;
}
