# Aux P'tits Soins Coiffure

Site vitrine du salon Aux P'tits Soins Coiffure à Valmondois (95) : coiffure femme, homme et enfant, onco-coiffure et
prothèses capillaires médicales. En ligne sur [auxptitsoinscoiffure.fr](https://auxptitsoinscoiffure.fr).

## Pages

| Page | Adresse | Source |
| --- | --- | --- |
| Accueil | `/` | `src/pages/index.astro` |
| Coiffure & tarifs | `/coiffure.html` | `src/pages/coiffure.astro` |
| Prothèses & onco-coiffure | `/protheses-capillaires.html` | `src/pages/protheses-capillaires.astro` |
| Galerie | `/galerie.html` | `src/pages/galerie.astro` |
| Mentions légales | `/mentions-legales.html` | `src/pages/mentions-legales.astro` |

## Technologies

- [Astro](https://astro.build) 7 (site statique), Tailwind CSS 4, TypeScript
- GSAP + Lenis pour les animations et le défilement doux, React pour les composants interactifs
- Icônes [Phosphor](https://phosphoricons.com), polices Instrument Serif et Albert Sans auto-hébergées
- Préparateur de SMS côté navigateur (sans serveur ni e-mail) pour la prise de rendez-vous, carte du quartier dessinée depuis OpenStreetMap
- Hébergement GitHub Pages, déployé automatiquement à chaque push sur `main`

## Travailler sur le site

```bash
npm install
npm run dev
```

Le site est alors disponible sur http://localhost:4321.

| Commande | Rôle |
| --- | --- |
| `npm run build` | Vérifie le code (TypeScript) et construit le site dans `dist/` |
| `npm run preview` | Sert la version construite en local |
| `npm run tarifs` | Affiche le tableau complet des tarifs, avec les points à confirmer |
| `npm run assets` | Régénère les favicons et les images de partage |
| `npm run carte` | Régénère la carte du quartier |

Le détail des règles (où modifier quoi, typographie, couleurs, intégration de composants 21st.dev) est dans
[AGENTS.md](AGENTS.md).

## Mettre à jour les tarifs

1. Modifier `src/data/tarifs.ts`.
2. Lancer `npm run tarifs` et relire le tableau.
3. Publier (push sur `main`).

## Contact du salon

- Téléphone : 06 82 68 63 43
- E-mail : onco.coiffure@orange.fr
- Adresse : 28 bis grande rue, 95760 Valmondois
