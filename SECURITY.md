# Politique de sécurité

Merci de signaler de manière responsable toute faille découverte sur ce site.

## Signaler une vulnérabilité

- Par e-mail : onco.coiffure@orange.fr
- Décrivez le problème, les étapes pour le reproduire et son impact possible.
- Nous accusons réception sous 5 jours ouvrés.

## Périmètre

- Le contenu de ce dépôt public, les workflows GitHub Actions et le code du site (`src/`, `public/`, `scripts/`).
- Les services tiers (GitHub Pages, Formspree) ne sont pas couverts, mais un signalement de mauvaise configuration est le bienvenu.

## À ne pas faire

- Aucun test qui dégrade le service (déni de service, spam, scan automatisé à haute fréquence).
- Aucun accès ni modification de données qui ne vous appartiennent pas.

## Dépendances

- Dependabot propose les mises à jour des actions GitHub et des paquets npm. Chaque pull request est construite par le workflow avant d'être fusionnée.
- L'analyse CodeQL tourne à chaque push et chaque pull request.
