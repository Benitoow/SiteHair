/**
 * Tarifs du salon : SOURCE UNIQUE. La page « Coiffure & tarifs », l'aperçu de l'accueil,
 * la page onco-coiffure et le JSON-LD (OfferCatalog) sont générés depuis ce fichier.
 *
 * Mise à jour : modifier uniquement ce fichier, puis `npm run tarifs`
 * pour relire le tableau complet avant de publier.
 *
 * Source : liste imprimée de Sandrine « Tarifs » (trois grilles femme : cheveux courts,
 * mi-longs, longs), complétée par l'ajout manuscrit « Shampoing soin coupe brushing
 * mèches papiers » (110 / 130 / 160 €). Tarifs 2027, applicables au 1er janvier 2027.
 */

export type TierId = 'courts' | 'mi-longs' | 'longs';

export type Tier = {
  id: TierId;
  titre: string;
  /** Libellé court pour le sélecteur (tient sur une ligne en mobile). */
  titreCourt: string;
  /** Note affichée sous la grille correspondante. */
  note: string;
};

export type Prestation = {
  nom: string;
  /** Prix unique en euros TTC (prestations dont le tarif ne dépend pas de la longueur). */
  prix?: number;
  /** Prix par longueur de cheveux (catégorie Femme). */
  prixTiers?: Record<TierId, number>;
  /** Texte affiché à la place du prix (ex. « Devis sur demande »). */
  mention?: string;
  /** Point à faire valider par Sandrine (n'est pas affiché sur le site). */
  aConfirmer?: string;
  /** Affichée dans l'aperçu « Quelques repères de prix » de la page d'accueil. */
  apercu?: boolean;
};

export type Groupe = { titre?: string; prestations: Prestation[] };

export type Categorie = {
  id: 'femme' | 'homme' | 'enfant' | 'onco';
  titre: string;
  sousTitre?: string;
  groupes: Groupe[];
  /** Longueurs proposées (catégorie Femme) : l'ordre définit le sélecteur de la page tarifs. */
  tiers?: Tier[];
  notes?: string[];
};

export const anneeTarifs = 2027;

export const noteDevis =
  'Un devis personnalisé peut être établi avant la prestation coiffure, en fonction de la longueur du cheveu et de la technique à adapter.';

/** Note de l'aperçu de prix de la page d'accueil (les repères sont les tarifs cheveux courts). */
export const noteApercu =
  'Tarifs pour cheveux courts ; cheveux mi-longs et longs : voir la page Coiffure & tarifs.';

export const tiersFemme: Tier[] = [
  { id: 'courts', titre: 'Cheveux courts', titreCourt: 'Courts', note: 'Tarifs applicables pour les cheveux courts.' },
  { id: 'mi-longs', titre: 'Cheveux mi-longs', titreCourt: 'Mi-longs', note: 'Tarifs applicables pour les cheveux mi-longs.' },
  { id: 'longs', titre: 'Cheveux longs', titreCourt: 'Longs', note: 'Tarifs applicables pour les cheveux longs.' },
];

/** Raccourci : prix par longueur (courts, mi-longs, longs). */
const F = (courts: number, milongs: number, longs: number): Record<TierId, number> => ({
  courts,
  'mi-longs': milongs,
  longs,
});

export const categories: Categorie[] = [
  {
    id: 'femme',
    titre: 'Femme',
    tiers: tiersFemme,
    groupes: [
      {
        titre: 'Coupe et brushing',
        prestations: [
          { nom: 'Shampoing, coupe, brushing', prixTiers: F(43, 53, 65), apercu: true },
          { nom: 'Shampoing, brushing', prixTiers: F(30, 40, 50) },
        ],
      },
      {
        titre: 'Couleur et technique',
        prestations: [
          { nom: 'Shampoing, soin, coupe, brushing, couleur', prixTiers: F(75, 85, 97), apercu: true },
          { nom: 'Shampoing, soin, coupe, brushing, couleur INOA', prixTiers: F(83, 93, 105) },
          { nom: 'Shampoing, soin, coupe, brushing, balayage', prixTiers: F(85, 95, 120), apercu: true },
          { nom: 'Shampoing, soin, coupe, brushing, mèches papiers', prixTiers: F(110, 130, 160) },
          { nom: 'Shampoing, soin, coupe, brushing, mini-vague sans ammoniaque', prixTiers: F(89, 99, 124) },
          { nom: 'Patine', prixTiers: F(20, 25, 35) },
        ],
      },
      {
        titre: 'Soins',
        prestations: [
          { nom: 'Soin adapté', prixTiers: F(6, 6, 10) },
          { nom: 'Soin profond à la kératine', prixTiers: F(25, 35, 40) },
          { nom: "Soin à l'argile", prixTiers: F(20, 25, 35) },
        ],
      },
      {
        titre: 'Suppléments',
        prestations: [
          { nom: 'Supplément coloration, à partir de 1 cm de racine', prixTiers: F(10, 15, 20) },
          { nom: 'Supplément balayage deux tons', prixTiers: F(15, 25, 35) },
        ],
      },
    ],
  },
  {
    id: 'homme',
    titre: 'Homme',
    groupes: [
      {
        prestations: [
          { nom: 'Shampoing, coupe, séchage', prix: 25, apercu: true },
          { nom: 'Shampoing, coupe couronne', prix: 20 },
          { nom: 'Barbe courte', prix: 15 },
          { nom: 'Barbe longue', prix: 25 },
        ],
      },
    ],
  },
  {
    id: 'enfant',
    titre: 'Enfant',
    sousTitre: 'Moins de 10 ans',
    groupes: [
      {
        prestations: [
          { nom: 'Coupe garçon', prix: 20, apercu: true },
          { nom: 'Coupe fille', prix: 25 },
          { nom: 'Soin', prix: 5 },
        ],
      },
    ],
  },
  {
    id: 'onco',
    titre: 'Onco-coiffure',
    groupes: [
      {
        prestations: [
          { nom: "Pose de masque à l'argile, modelage crânien, mains et avant-bras", prix: 50, apercu: true },
          { nom: "Mise à nu, masque à l'argile, modelage crânien, mains et avant-bras", prix: 60 },
          { nom: 'Prothèses capillaires médicales, classes 1, 2, 3 et 4', mention: 'Devis sur demande' },
        ],
      },
    ],
    notes: [
      'Agréé et conventionné CPAM, pratique le tiers payant.',
      'Sur devis : prothèses capillaires médicales (classes 1 à 4), accessoires textiles et turbans personnalisés.',
      'Produits naturels sans huiles essentielles.',
    ],
  },
];

export const categorie = (id: Categorie['id']) => {
  const c = categories.find((x) => x.id === id);
  if (!c) throw new Error(`Catégorie de tarifs inconnue : ${id}`);
  return c;
};

/** 44 → « 44 € » avec espace insécable (typographie française). */
export const formatPrix = (prix: number) => `${prix} €`;

/** Tous les prix d'une prestation (1 valeur, ou 3 selon la longueur). */
export const prixDe = (p: Prestation): number[] =>
  p.prixTiers ? Object.values(p.prixTiers) : typeof p.prix === 'number' ? [p.prix] : [];

/** Prix d'une prestation pour une longueur donnée (par défaut : cheveux courts). */
export const prixPrestation = (p: Prestation, tier: TierId = 'courts'): number | undefined => {
  if (p.prixTiers) return p.prixTiers[tier];
  return typeof p.prix === 'number' ? p.prix : undefined;
};

/** Toutes les prestations, avec le titre de leur catégorie et les longueurs éventuelles. */
export const toutesLesPrestations = () =>
  categories.flatMap((c) =>
    c.groupes.flatMap((g) =>
      g.prestations.map((p) => ({ ...p, categorie: c.titre, tiers: c.tiers as Tier[] | undefined }))
    )
  );

/** Prestations marquées `apercu: true`, pour l'aperçu de la page d'accueil. */
export const prestationsApercu = () => toutesLesPrestations().filter((p) => p.apercu);
