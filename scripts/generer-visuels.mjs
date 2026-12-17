// Génère les visuels fixes du site dans public/ :
//   - favicon.svg, favicon.ico, apple-touch-icon.png, icons/icon-192.png, icons/icon-512.png
//   - og/*.jpg : images de partage (1200 × 630) pour chaque page
// Les textes sont convertis en tracés vectoriels avec la vraie police Instrument Serif (opentype.js),
// puis rendus avec sharp : aucune dépendance aux polices installées sur la machine.
// Usage : npm run assets
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import opentype from 'opentype.js';
import sharp from 'sharp';

const racine = new URL('../', import.meta.url);
const chemin = (p) => new URL(p, racine);
const police = (f) => {
  const buf = readFileSync(chemin(`node_modules/@fontsource/instrument-serif/files/${f}`));
  const charger = () => opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const font = charger();
  // opentype.js 2 renvoie parfois un tracé contenant NaN selon la position demandée.
  // On calcule donc chaque glyphe une seule fois, à l'origine et en unités de la police,
  // puis on le place avec une transformation SVG.
  const cache = new Map();
  font.traceUnites = (ch) => {
    if (!cache.has(ch)) {
      let d = font.charToGlyph(ch).getPath(0, 0, font.unitsPerEm).toPathData(1);
      if (d.includes('NaN')) d = charger().charToGlyph(ch).getPath(0, 0, font.unitsPerEm).toPathData(1);
      cache.set(ch, d);
    }
    return cache.get(ch);
  };
  return font;
};
const serif = police('instrument-serif-latin-400-normal.woff');
const serifItalique = police('instrument-serif-latin-400-italic.woff');

const C = {
  ivory: '#f6f4ec',
  blushSoft: '#f3e7e0',
  blush: '#dfc8ba',
  mocha: '#9c7967',
  mochaDeep: '#7f5b4b',
  coffee: '#534640',
  taupe: '#6e5f57',
};

// Glyphe par glyphe (sans le moteur de mise en forme d'opentype.js, qui ne gère pas
// toutes les tables de cette police), avec crénage et interlettrage optionnel (en em).
function crenage(font, a, b) {
  try {
    const v = font.getKerningValue(a, b);
    return Number.isFinite(v) ? v : 0; // certaines paires renvoient NaN : on les ignore
  } catch {
    return 0;
  }
}
function parcourir(font, str, x, taille, interlettre, rendu) {
  const k = taille / font.unitsPerEm;
  let cx = x;
  let prec = null;
  for (const ch of str) {
    const g = font.charToGlyph(ch);
    if (prec) cx += crenage(font, prec, g) * k;
    rendu?.(ch, cx);
    cx += g.advanceWidth * k + interlettre * taille;
    prec = g;
  }
  return cx - x;
}
/** Texte → un tracé SVG par glyphe (une erreur sur une lettre n'efface pas la suite). */
function texte(font, str, x, y, taille, couleur, interlettre = 0) {
  let paths = '';
  const k = (taille / font.unitsPerEm).toFixed(5);
  parcourir(font, str, x, taille, interlettre, (ch, cx) => {
    const d = font.traceUnites(ch);
    if (d && !d.includes('NaN')) paths += `<path transform="translate(${cx.toFixed(2)} ${y.toFixed(2)}) scale(${k})" d="${d}"/>`;
    else if (ch.trim()) console.warn(`Glyphe illisible : « ${ch} »`);
  });
  return `<g fill="${couleur}">${paths}</g>`;
}
const largeur = (font, str, taille, interlettre = 0) => parcourir(font, str, 0, taille, interlettre);

/* ---------------------------------------------------------------- Icônes */
// Favicon : le P serif de « P'tits » et la pastille rose du « soin », sur un carré arrondi.
// Les proportions sont définies une fois pour toutes, puis mises à l'échelle (16 → 512 px).
function monogramme(taille, { arrondi = 0.22 } = {}) {
  const path = serif.charToGlyph('P').getPath(0, 0, 100);
  const bb = path.getBoundingBox();
  const h = bb.y2 - bb.y1;
  const k = (taille * 0.5625) / h;
  const cx = taille * 0.4531;
  const cy = taille * 0.4688;
  const tx = cx - k * ((bb.x1 + bb.x2) / 2);
  const ty = cy - k * ((bb.y1 + bb.y2) / 2);
  const r = taille * arrondi;
  const dotX = (taille * 0.7031).toFixed(2);
  const dotY = (taille * 0.7344).toFixed(2);
  const dotR = (taille * 0.0781).toFixed(2);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${taille} ${taille}" width="${taille}" height="${taille}">` +
    `<rect width="${taille}" height="${taille}" rx="${r.toFixed(2)}" fill="${C.mochaDeep}"/>` +
    `<path fill="${C.ivory}" transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(4)})" d="${path.toPathData(2)}"/>` +
    `<circle cx="${dotX}" cy="${dotY}" r="${dotR}" fill="${C.blush}"/>` +
    `</svg>`
  );
}

function ico(pngs) {
  const entete = Buffer.alloc(6 + 16 * pngs.length);
  entete.writeUInt16LE(0, 0);
  entete.writeUInt16LE(1, 2);
  entete.writeUInt16LE(pngs.length, 4);
  let offset = entete.length;
  pngs.forEach(({ taille, data }, i) => {
    const o = 6 + 16 * i;
    entete.writeUInt8(taille >= 256 ? 0 : taille, o);
    entete.writeUInt8(taille >= 256 ? 0 : taille, o + 1);
    entete.writeUInt8(0, o + 2);
    entete.writeUInt8(0, o + 3);
    entete.writeUInt16LE(1, o + 4);
    entete.writeUInt16LE(32, o + 6);
    entete.writeUInt32LE(data.length, o + 8);
    entete.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([entete, ...pngs.map((p) => p.data)]);
}

mkdirSync(chemin('public/icons'), { recursive: true });
mkdirSync(chemin('public/og'), { recursive: true });

writeFileSync(chemin('public/favicon.svg'), monogramme(64));
for (const t of [192, 512]) {
  await sharp(Buffer.from(monogramme(t))).png().toFile(chemin(`public/icons/icon-${t}.png`).pathname.slice(1));
}
// Apple : carré plein (iOS arrondit lui-même les angles).
await sharp(Buffer.from(monogramme(180, { arrondi: 0 }))).png().toFile(chemin('public/apple-touch-icon.png').pathname.slice(1));
const pngs = [];
for (const t of [16, 32, 48]) pngs.push({ taille: t, data: await sharp(Buffer.from(monogramme(t * 4))).resize(t, t).png().toBuffer() });
writeFileSync(chemin('public/favicon.ico'), ico(pngs));

/* ------------------------------------------------------ Images de partage */
const W = 1200;
const H = 630;
const pages = [
  {
    fichier: 'accueil',
    photo: 'src/assets/images/salon-espace-accueil.jpg',
    surtitre: 'SALON DE COIFFURE · VALMONDOIS',
    lignes: [{ t: 'Salon de coiffure' }, { t: '& prothèses', i: true }, { t: 'capillaires', i: true }],
  },
  {
    fichier: 'coiffure',
    photo: 'src/assets/images/couleur-douce-balayage-2.jpg',
    surtitre: 'TARIFS 2027 · VALMONDOIS',
    lignes: [{ t: 'Coiffure femme,' }, { t: 'homme et enfant' }, { t: 'coupe, couleur, soins', i: true }],
  },
  {
    fichier: 'protheses',
    photo: 'src/assets/images/onco-accompagnement.jpg',
    surtitre: 'ONCO-COIFFURE · VALMONDOIS',
    lignes: [{ t: 'Prothèses' }, { t: 'capillaires', i: true }, { t: '& onco-coiffure' }],
  },
  {
    fichier: 'galerie',
    photo: 'src/assets/images/couleur-douce-balayage-1.jpg',
    surtitre: 'GALERIE · VALMONDOIS',
    lignes: [{ t: 'Le salon' }, { t: 'en images', i: true }],
  },
];

// Arche de la photo
const AX = 690;
const AW = 440;
const AY = 56;
const AR = AW / 2;
const arche = `M${AX} ${H} L${AX} ${AY + AR} A${AR} ${AR} 0 0 1 ${AX + AW} ${AY + AR} L${AX + AW} ${H} Z`;

for (const p of pages) {
  const photo = await sharp(readFileSync(chemin(p.photo)))
    .resize(AW, H - AY, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 88 })
    .toBuffer();
  const photoUri = `data:image/jpeg;base64,${photo.toString('base64')}`;

  const MAX = 560;
  let taille = 82;
  for (const l of p.lignes) {
    const f = l.i ? serifItalique : serif;
    while (largeur(f, l.t, taille) > MAX) taille -= 2;
  }
  const interligne = taille * 1.02;
  const hauteurTitre = interligne * p.lignes.length;
  const y0 = 300 - hauteurTitre / 2 + taille * 0.8;

  let titre = '';
  p.lignes.forEach((l, k) => {
    titre += texte(l.i ? serifItalique : serif, l.t, 80, y0 + k * interligne, taille, l.i ? C.mochaDeep : C.coffee);
  });

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<defs><radialGradient id="halo" cx="0.75" cy="0.25" r="0.6"><stop offset="0" stop-color="${C.blushSoft}"/><stop offset="1" stop-color="${C.ivory}"/></radialGradient>` +
    `<clipPath id="arche"><path d="${arche}"/></clipPath></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#halo)"/>` +
    `<path d="${arche}" fill="none" stroke="${C.blushSoft}" stroke-width="24"/>` +
    `<image href="${photoUri}" xlink:href="${photoUri}" x="${AX}" y="${AY}" width="${AW}" height="${H - AY}" preserveAspectRatio="xMidYMid slice" clip-path="url(#arche)"/>` +
    `<rect x="80" y="${y0 - taille * 0.8 - 52}" width="34" height="1.6" fill="${C.mochaDeep}"/>` +
    texte(serif, p.surtitre, 128, y0 - taille * 0.8 - 44, 19, C.mochaDeep, 0.16) +
    titre +
    texte(serif, "Aux P'tits Soins", 80, 560, 34, C.coffee) +
    texte(serif, 'auxptitsoinscoiffure.fr  ·  06 82 68 63 43', 80, 594, 21, C.taupe, 0.02) +
    `</svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toFile(chemin(`public/og/${p.fichier}.jpg`).pathname.slice(1));
}

console.log('Visuels générés : favicon.svg, favicon.ico, apple-touch-icon.png, icons/*, og/*.jpg');
