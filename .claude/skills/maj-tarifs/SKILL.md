---
name: maj-tarifs
description: Mettre à jour les tarifs du salon Aux P'tits Soins à partir de la liste envoyée par Sandrine (PDF scanné, photo ou texte manuscrit). À utiliser dès qu'il faut changer un prix, ajouter, renommer ou retirer une prestation.
---

# Mettre à jour les tarifs

Les tarifs n'existent qu'à un seul endroit : `src/data/tarifs.ts`. La page « Coiffure & tarifs », l'aperçu de l'accueil,
la page onco-coiffure, `public/llms.txt` (à mettre à jour à la main) et les données structurées (JSON-LD `hasOfferCatalog`)
en sont générés.

## Modèle de données

- `prix` : un nombre, en euros TTC — pour les prestations dont le tarif ne dépend pas de la longueur (homme, enfant, onco).
- `prixTiers` : `{ courts, 'mi-longs', longs }` — pour la coiffure femme, dont le tarif varie selon la longueur.
  La catégorie `femme` porte alors `tiers: tiersFemme` (titre, `titreCourt` pour le sélecteur, note par longueur).
- `mention` : à la place du prix pour une prestation sur devis (ex. « Devis sur demande »).
- `aConfirmer` : à utiliser dès qu'un chiffre ou un libellé est ambigu ou absent de la liste. Ne jamais inventer un prix.
- `apercu: true` : marque les prestations de l'aperçu de l'accueil (six au total ; pour la femme, c'est le prix « courts » qui s'affiche).
- `notes` : lignes affichées sous la grille (ex. pour l'onco-coiffure : CPAM, tiers payant, devis, produits naturels).
- `anneeTarifs` : à mettre à jour si l'année change.

## Étapes

1. **Lire toute la liste reçue** (photos comprises, y compris les ajouts manuscrits).
   - Noter les notes de bas de liste et les mentions (« cheveux courts / mi-longs / longs », « devis », « CPAM », « tiers payant »).
2. **Afficher l'état actuel** avec `npm run tarifs`, puis dresser le tableau « avant → après », ligne par ligne.
3. **Modifier `src/data/tarifs.ts`** (et `public/llms.txt`, la FAQ `src/data/faq.ts` si des prix y figurent).
4. **Relire** avec `npm run tarifs`, ligne à ligne face à la liste de Sandrine.
5. **Construire** avec `npm run build`, puis vérifier `dist/coiffure.html` (les trois grilles + le sélecteur), l'aperçu de l'accueil et le bloc JSON-LD.
6. **Ne pas publier sans accord** : un push sur `main` met le site en ligne immédiatement.
