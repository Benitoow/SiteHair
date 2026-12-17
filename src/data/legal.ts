/**
 * Informations légales : SOURCE UNIQUE des mentions légales (src/pages/mentions-legales.astro).
 *
 * Identité de l'éditeur : attestation d'immatriculation au Registre national des entreprises (RNE)
 * du 16 décembre 2026 — entreprise ROUSSEAU, SIREN 517 587 036, établissement principal
 * SIRET 517 587 036 00024. On ne publie que ce qui sert à identifier l'entreprise : ni date de
 * naissance, ni ancien établissement secondaire fermé.
 *
 * Médiateur de la consommation : affiche officielle CM2C fournie par Sandrine (à afficher sur le site).
 */
export const editeur = {
  /** Nom de l'entreprise au RNE (nom d'usage de l'entrepreneure). */
  denomination: 'ROUSSEAU',
  /** Nom, prénoms de l'entrepreneure individuelle. */
  entrepreneur: 'Sandrine Minetto',
  /** Nom d'usage porté au RNE. */
  nomUsage: 'Rousseau',
  formeJuridique: 'Entreprise individuelle',
  qualite: 'Artisan',
  /** Enseigne et nom commercial portés au RNE. */
  enseigne: "Aux P'tits Soins",
  nomCommercial: 'LOUEMI',
  /** Numéro d'immatriculation au RNE (SIREN) et SIRET de l'établissement principal. */
  siren: '517 587 036',
  siret: '517 587 036 00024',
  /** Code APE (activité principale) et code APRM (activité artisanale). */
  codeApe: '9602A',
  codeApeLibelle: 'Coiffure',
  codeAprm: '9602AA',
  codeAprmLibelle: 'Coiffure en salon',
  /** Date d'immatriculation au RNE et début d'activité. */
  immatriculationRne: '17/12/2015',
  debutActivite: '08/12/2015',
  /** Activité principale et autres activités déclarées au RNE. */
  activites: ['Coiffure', 'Prothésiste capillaire médicale', 'Praticienne en onco-coiffure'],
  directricePublication: 'Sandrine Rousseau',
} as const;

/**
 * Régime de TVA : non renseigné par le RNE, non affiché sur le site (choix de publier sans
 * cette ligne : elle n'est obligatoire que si l'entreprise est assujettie à la TVA).
 * - Assujettie : { libelle: 'Numéro de TVA intracommunautaire : FR…' }
 * - Franchise en base : { libelle: 'TVA non applicable, article 293 B du CGI.' }
 * Tant que `tva` vaut null, aucune ligne TVA n'est affichée dans les mentions légales.
 */
export const tva: { libelle: string } | null = null;

export const mediateur = {
  nom: 'CM2C — Centre de la Médiation de la Consommation de Conciliateurs de Justice',
  nomCourt: 'CM2C',
  adresse: '49 rue de Ponthieu, 75008 Paris',
  site: 'https://www.cm2c.net',
  siteAffichage: 'www.cm2c.net',
  email: 'contact@cm2c.net',
  telephone: { affichage: '01 89 47 00 14', lien: 'tel:+33189470014' },
} as const;

export const hebergeur = {
  service: 'GitHub Pages',
  societe: 'GitHub, Inc.',
  adresse: '88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis',
  site: 'https://pages.github.com/',
  siteAffichage: 'pages.github.com',
} as const;
