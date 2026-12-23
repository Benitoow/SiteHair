# AGENTS.md — Aux P'tits Soins Coiffure

Site vitrine du salon de Sandrine à Valmondois : coiffure femme, homme et enfant, onco-coiffure et prothèses
capillaires médicales. En ligne sur https://auxptitsoinscoiffure.fr, hébergé sur GitHub Pages (dépôt public).

## Stack

- **Astro 7**, sortie 100 % statique. `build.format: 'file'` conserve les adresses historiques en `.html`.
- **Tailwind CSS 4** (`@tailwindcss/vite`). Tous les tokens sont dans `src/styles/global.css` (bloc `@theme`).
- **React 19** seulement pour les îles de `src/components/ui/`. La structure est compatible shadcn/ui (`components.json`, alias `@/`, `cn()` dans `src/lib/utils.ts`).
- **GSAP 3 + ScrollTrigger + Lenis** pour le défilement doux et les animations (`src/lib/smooth-scroll.ts`, `src/scripts/motion.ts`).
- **Icônes Phosphor** via `@iconify-json/ph` et `src/components/Icon.astro`, insérées en SVG au build.
- **Polices auto-hébergées** (Fontsource) : Instrument Serif pour les titres, Albert Sans pour le texte.
- **Préparateur de SMS côté navigateur** (`sms:` + copie en secours + appel direct) pour les demandes de rendez-vous (aucun e-mail envoyé, aucun serveur tiers). Carte du quartier en SVG statique généré depuis OpenStreetMap.

## Commandes

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check puis astro build → dist/
npm run preview   # sert dist/ en local
npm run tarifs    # affiche le tableau complet des tarifs (et les points à confirmer)
npm run assets    # régénère favicons et images de partage (public/)
npm run carte     # régénère la carte du quartier depuis OpenStreetMap
```

## Où modifier quoi

| Besoin | Fichier |
| --- | --- |
| Tarifs | `src/data/tarifs.ts` (puis `npm run tarifs`) |
| Coordonnées, horaires, liens (téléphone, SMS, INCa, Ameli) | `src/data/salon.ts` |
| Informations légales (éditeur, médiateur, hébergeur) | `src/data/legal.ts` |
| Nouvelles classes de remboursement 2026 (prothèses, sans les codes) | `src/data/remboursement.ts` |
| Avis clients | `src/data/avis.ts` |
| Menu | `src/data/navigation.ts` |
| Couleurs, polices, composants CSS | `src/styles/global.css` |
| Pages | `src/pages/*.astro` |
| `<head>`, SEO, données structurées | `src/layouts/BaseLayout.astro`, `src/components/Seo.astro`, `src/lib/schema.ts` |
| Photos | `src/assets/images/` (noms ASCII en kebab-case) |
| Favicons et images de partage | `scripts/generer-visuels.mjs` → `public/` |

## Règles

1. **Aucune donnée en dur.** Tarifs, téléphone, adresse, horaires : toujours importer depuis `src/data/`.
2. **Aucune icône dessinée à la main.** Utiliser `<Icon name="scissors-light" />` (graisse `light` par défaut). Dans une île React, recevoir l'icône en enfant depuis la page Astro.
3. **Aucune couleur en dur.** Utiliser les tokens : `bg-ivory`, `text-coffee`, `text-mocha-deep`, `bg-blush-soft`… Contraste AA minimum. Le mocha d'origine (`mocha`, #9c7967) est réservé au décor, aux icônes et aux grands titres.
4. **Deux polices seulement**, auto-hébergées. Pas de Google Fonts, pas de CDN.
5. **Typographie française.**
   - Espace insécable avant `: ; ? !` : `&nbsp;` dans le HTML, caractère U+00A0 dans les chaînes.
   - Apostrophe droite `'` partout.
   - `rendez&#8209;vous` (trait d'union insécable) dans les grands titres.
   - Prix au format `44 €` via `formatPrix()`.
6. **Ne jamais renommer une URL existante** (`/galerie.html`, `/mentions-legales.html`…). Les liens internes finissent en `.html`.
7. **Ne pas toucher `public/CNAME`.** Aucun cookie, aucun traceur, aucun nouveau service tiers sans mise à jour des mentions légales.
8. **Animations.**
   - Attributs disponibles : `data-reveal` (apparition), `data-speed="0.2"` (parallaxe) et `data-parallax-image`.
   - Le site doit rester lisible sans JavaScript et avec « réduire les animations ».
9. **Images.**
   - Toujours passer par `astro:assets` (`<Image>`, `getImage`), avec un `alt` descriptif.
   - Ne jamais présenter une image générée comme une photo du salon.
10. **Contenu santé** (onco-coiffure, prothèses, remboursement) : ne rien affirmer qui ne vienne pas de Sandrine ou d'une source officielle (Ameli, INCa).

## Intégrer un composant 21st.dev

1. Copier le composant dans `src/components/ui/<nom>.tsx` (alias `@/components/ui`, `cn` dans `@/lib/utils`).
2. L'utiliser dans une page Astro avec `client:visible` ou `client:idle`.
3. Les classes shadcn (`bg-background`, `text-primary`, `border-border`…) sont déjà branchées sur la palette.
4. Remplacer les images externes par des photos du salon et ne jamais créer un second Lenis : utiliser `getLenis()` de `src/lib/smooth-scroll.ts`.
5. Si l'effet est simple, préférer un composant Astro + `<script>` : aucun JavaScript React n'est alors envoyé.

La parallaxe de la page d'accueil (`src/components/ParallaxSection.astro`) est un composant Astro animé par GSAP : aucun JavaScript React n'est envoyé au navigateur. Pour un nouvel effet simple, préférer Astro + `<script>` ; React reste disponible pour les îles `src/components/ui/` si un composant 21st.dev le justifie.

## Déploiement

- Un push sur `main` lance `.github/workflows/deploy.yml` : `npm ci`, `npm run build`, puis publication de `dist/` sur GitHub Pages. **Le site public change immédiatement.**
- Les pull requests sont construites (vérification) mais jamais déployées.

## Avant de livrer

- `npm run build` sans erreur.
- `npm run tarifs` relu face à la liste de Sandrine.
- Recherche des noms retirés dans `dist/` (ex. `grep -ri nathalie dist` doit être vide).
- Rendu contrôlé en 390 px et 1440 px, menu mobile, formulaire, visionneuse, avant/après.

## En attente

- Tarifs : `npm run tarifs` (aucun point en attente ; grille femme sur trois longueurs).
- Mentions légales : identité de l'éditeur (RNE, SIRET, APE), mention de franchise en base de TVA (`TVA non applicable, art. 293 B du CGI`) et médiateur CM2C en place dans `src/data/legal.ts`.
- GitHub Pages : cocher « Enforce HTTPS » dans les réglages du dépôt.
