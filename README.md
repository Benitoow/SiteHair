# Aux P'tits Soins Coiffure

Site vitrine du salon Aux P'tits Soins Coiffure à Valmondois, spécialisé en prothèses capillaires médicales, onco-coiffure et coiffure traditionnelle.

## Pages

- `src/index.html` : accueil, accompagnement, prestations, avis et contact
- `src/galerie.html` : salon, réalisations, prothèses, turbans et produits
- `src/mentions-legales.html` : mentions légales et informations RGPD

## Technologies

- HTML5 et CSS3
- JavaScript natif
- Leaflet et OpenStreetMap pour la carte
- Formspree pour le formulaire de contact
- GitHub Pages pour l'hébergement

## Lancer le site localement

```bash
npm install
npm run dev
```

Le site est ensuite disponible sur `http://localhost:3000`.

La commande `npm run build` vérifie que le point d'entrée du site est présent. Le site étant statique, aucun fichier compilé n'est généré.

## Structure

```text
src/
├── index.html
├── galerie.html
├── mentions-legales.html
├── images/
├── videos/
├── scripts/main.js
├── styles/global.css
├── robots.txt
└── sitemap.xml
```

## Déploiement

Le workflow `.github/workflows/deploy.yml` publie le contenu de `src/` sur GitHub Pages. Le domaine public configuré est `auxptitsoinscoiffure.fr`.

## Contact

- Téléphone : 06 82 68 63 43
- Email : onco.coiffure@orange.fr
- Adresse : 28 bis grande rue, 95760 Valmondois
