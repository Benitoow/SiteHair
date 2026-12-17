// Génère src/assets/carte-valmondois.svg : une carte « au trait » du quartier du salon,
// dessinée à partir des données OpenStreetMap (© les contributeurs OpenStreetMap, licence ODbL).
// La carte est statique : aucune requête vers un service tiers quand un visiteur ouvre le site.
// Usage : npm run carte
import { writeFileSync } from 'node:fs';

const SALON = { lat: 49.0964118, lng: 2.190189 }; // 28 bis grande rue, 95760 Valmondois
const W = 1400; // largeur couverte, en mètres
const H = 1000; // hauteur couverte, en mètres

const query = `
[out:json][timeout:60];
(
  way["highway"](around:1000,${SALON.lat},${SALON.lng});
  way["railway"="rail"](around:1300,${SALON.lat},${SALON.lng});
  way["waterway"](around:1300,${SALON.lat},${SALON.lng});
  way["natural"="water"](around:1300,${SALON.lat},${SALON.lng});
  way["building"](around:520,${SALON.lat},${SALON.lng});
);
out geom;`;

// Plusieurs serveurs Overpass publics : on essaie le suivant si l'un est saturé.
const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];
let elements = null;
for (const url of ENDPOINTS) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'site-vitrine-carte-generator/1.0' },
      body: 'data=' + encodeURIComponent(query),
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    ({ elements } = await res.json());
    console.log('Données reçues de', new URL(url).host, ':', elements.length, 'éléments');
    break;
  } catch (e) {
    console.warn('Échec sur', new URL(url).host, '→', e.message);
  }
}
if (!elements) throw new Error('Aucun serveur Overpass disponible, réessayer plus tard.');

const kx = 111320 * Math.cos((SALON.lat * Math.PI) / 180);
const ky = 110540;
const proj = (p) => [(p.lon - SALON.lng) * kx, -(p.lat - SALON.lat) * ky];
const inside = ([x, y], m = 60) => x > -W / 2 - m && x < W / 2 + m && y > -H / 2 - m && y < H / 2 + m;
const fmt = (n) => Math.round(n * 10) / 10;

function pathOf(geom, closed = false) {
  const pts = geom.map(proj);
  if (!pts.some((p) => inside(p))) return null;
  let d = '';
  let prev = null;
  for (const p of pts) {
    if (prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) < 1.2) continue; // simplification légère
    d += (d ? 'L' : 'M') + fmt(p[0]) + ' ' + fmt(p[1]);
    prev = p;
  }
  return closed ? d + 'Z' : d;
}

const MAJOR = new Set(['primary', 'secondary', 'tertiary', 'primary_link', 'secondary_link', 'tertiary_link', 'trunk']);
const MINOR = new Set(['residential', 'unclassified', 'living_street', 'service', 'road']);
const PATH = new Set(['footway', 'path', 'track', 'pedestrian', 'steps', 'cycleway', 'bridleway']);

const layers = { water: [], waterline: [], bldg: [], path: [], minor: [], major: [], rail: [] };
for (const el of elements) {
  if (el.type !== 'way' || !el.geometry) continue;
  const t = el.tags || {};
  if (t.building) { const d = pathOf(el.geometry, true); if (d) layers.bldg.push(d); continue; }
  if (t.natural === 'water') { const d = pathOf(el.geometry, true); if (d) layers.water.push(d); continue; }
  if (t.waterway) { const d = pathOf(el.geometry); if (d) layers.waterline.push(d); continue; }
  if (t.railway === 'rail') { const d = pathOf(el.geometry); if (d) layers.rail.push(d); continue; }
  if (t.highway) {
    const d = pathOf(el.geometry);
    if (!d) continue;
    if (MAJOR.has(t.highway)) layers.major.push(d);
    else if (MINOR.has(t.highway)) layers.minor.push(d);
    else if (PATH.has(t.highway)) layers.path.push(d);
  }
}

const g = (cls, arr) => (arr.length ? `<path class="${cls}" d="${arr.join('')}"/>` : '');
// Styles intégrés au SVG : la carte est servie comme image autonome (<img>), pas inline dans le HTML.
const style =
  '<style>svg{display:block;width:100%;height:100%}path{fill:none;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round}' +
  '.carte-eau{fill:rgba(223,200,186,.12);stroke:rgba(223,200,186,.35);stroke-width:1px}' +
  '.carte-riviere{stroke:rgba(223,200,186,.55);stroke-width:2.2px}' +
  '.carte-bati{fill:rgba(239,232,221,.06);stroke:rgba(239,232,221,.2);stroke-width:.7px}' +
  '.carte-chemin{stroke:rgba(239,232,221,.28);stroke-width:.9px;stroke-dasharray:2 4}' +
  '.carte-rue{stroke:rgba(239,232,221,.5);stroke-width:1.3px}' +
  '.carte-route{stroke:rgba(239,232,221,.78);stroke-width:2.4px}' +
  '.carte-rail{stroke:rgba(239,232,221,.45);stroke-width:1.2px;stroke-dasharray:6 4}</style>';
const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-W / 2} ${-H / 2} ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
  style +
  g('carte-eau', layers.water) +
  g('carte-riviere', layers.waterline) +
  g('carte-bati', layers.bldg) +
  g('carte-chemin', layers.path) +
  g('carte-rue', layers.minor) +
  g('carte-route', layers.major) +
  g('carte-rail', layers.rail) +
  `</svg>`;

writeFileSync(new URL('../src/assets/carte-valmondois.svg', import.meta.url), svg);
console.log(
  'Carte écrite :', (svg.length / 1024).toFixed(1), 'Ko |',
  Object.entries(layers).map(([k, v]) => `${k}=${v.length}`).join(' ')
);
