/**
 * Nouvelles classes de remboursement des prothèses capillaires (dès 2026) : SOURCE UNIQUE
 * de la section « Les nouvelles classes de remboursement » de la page prothèses
 * (src/pages/protheses-capillaires.astro), de la FAQ (src/data/faq.ts) et de public/llms.txt.
 *
 * Source : fiche « Les nouvelles classes de remboursement dès 2026 » remise par Sandrine.
 * Consigne de Sandrine : reprendre toute la fiche SAUF les codes de chaque classe (les numéros
 * en haut à droite des encadrés), qui ne doivent pas être publiés. Ne rien inventer au-delà :
 * montants, compositions et conditions de remboursement sont ceux de la fiche.
 */
export type ClasseRemboursement = {
  id: string;
  /** Étiquette en tête de carte (sans le code de la fiche). */
  libelle: string;
  titre: string;
  sousTitre?: string;
  precision?: string;
  /** Prix de vente public TTC indiqué sur la fiche (absent pour la classe 4, sur devis). */
  prix?: string;
  /** Texte affiché à la place du prix (classe 4). */
  surDevis?: string;
  /** Assurance Maladie Obligatoire. */
  amo: string;
  /** Assurance Maladie Complémentaire, lorsqu'elle intervient. */
  amc?: string;
  /** Mention « Pas de reste à charge » de la fiche. */
  sansReste?: boolean;
  /** Composition et surface d'implantation. */
  description?: string;
};

export const classesRemboursement: ClasseRemboursement[] = [
  {
    id: 'classe-1',
    libelle: 'Classe 1',
    titre: 'Prothèse capillaire totale',
    sousTitre: '+ 1 accessoire textile inclus',
    prix: '350\u00A0€ TTC',
    amo: 'Votre Assurance Maladie Obligatoire (AMO) vous rembourse intégralement.',
    sansReste: true,
    description:
      "Prothèse capillaire en fibre synthétique, avec une surface d'implantation manuelle d'au moins 30\u00A0cm², répartie au niveau du vertex, de la raie et de la bordure frontale.",
  },
  {
    id: 'classe-2',
    libelle: 'Classe 2',
    titre: 'Prothèse capillaire totale',
    sousTitre: '+ 1 accessoire textile inclus',
    prix: '700\u00A0€ TTC maximum',
    amo: 'Votre Assurance Maladie Obligatoire (AMO) vous rembourse 350\u00A0€.',
    amc: "L'Assurance Maladie Complémentaire (AMC) prend en charge le différentiel.",
    description:
      "Prothèse capillaire avec une implantation de cheveux naturels d'une surface minimale de 30\u00A0% avec une surface d'implantation manuelle d'au moins 30\u00A0cm². OU prothèse capillaire en fibre synthétique d'une surface supérieure à 100\u00A0cm², exclusivement implantée manuellement.",
  },
  {
    id: 'classe-3',
    libelle: 'Classe 3',
    titre: 'Prothèse capillaire totale',
    sousTitre: '+ 1 accessoire textile inclus',
    prix: '1\u00A0000\u00A0€ TTC maximum',
    amo: 'Votre Assurance Maladie Obligatoire (AMO) vous rembourse 350\u00A0€.',
    amc: "L'Assurance Maladie Complémentaire (AMC) prend éventuellement une partie, selon votre contrat.",
    description:
      'Prothèse capillaire avec au moins 50\u00A0% de cheveux naturels, quel que soit le type de montage (manuel ou mécanique) avec une surface exclusivement implantée manuellement supérieure à 50\u00A0cm².',
  },
  {
    id: 'classe-4',
    libelle: 'Classe 4',
    titre: 'Prothèse capillaire totale',
    sousTitre: '+ 1 accessoire textile inclus',
    surDevis: 'Sur devis auprès du professionnel agréé.',
    amo: 'Votre Assurance Maladie Obligatoire (AMO) vous rembourse 350\u00A0€.',
    amc: "L'Assurance Maladie Complémentaire (AMC) prend éventuellement une partie, selon votre contrat.",
    description:
      "Prothèse capillaire avec 100\u00A0% de cheveux naturels avec une surface d'implantation manuelle d'au moins 30\u00A0cm².",
  },
  {
    id: 'prothese-partielle',
    libelle: 'Prothèse partielle',
    titre: 'Prothèse capillaire partielle',
    sousTitre: '+ 1 accessoire textile inclus',
    prix: '125\u00A0€ TTC maximum',
    amo: 'Votre Assurance Maladie Obligatoire (AMO) vous rembourse intégralement.',
    sansReste: true,
  },
  {
    id: 'accessoires',
    libelle: 'Accessoires capillaires',
    titre: '3 accessoires capillaires maximum',
    precision: '(couronne de cheveux, turbans, bandeaux)',
    prix: '40\u00A0€ TTC maximum',
    amo: 'Votre Assurance Maladie Obligatoire (AMO) vous rembourse 20\u00A0€.',
    amc: "L'Assurance Maladie Complémentaire (AMC) prend éventuellement une partie, selon votre contrat.",
  },
];

/** Note de bas de fiche. */
export const noteAmoAmc =
  '* AMO\u00A0: Assurance maladie Obligatoire — AMC\u00A0: Assurance maladie complémentaire.';

/** Source affichée sous les cartes. */
export const sourceClasses = "D'après la fiche « Les nouvelles classes de remboursement dès 2026 » remise par le salon.";
