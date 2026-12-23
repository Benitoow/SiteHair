/**
 * Questions fréquentes : uniquement des faits déjà vérifiés sur le site
 * (coordonnées, horaires, parcours, tarifs, prise en charge).
 * Aucune promesse médicale. Les montants de remboursement et prix de vente publics
 * proviennent exclusivement de la fiche fournie par Sandrine (src/data/remboursement.ts).
 */
export type Question = {
  question: string;
  reponse: string;
  lien?: { label: string; href: string };
};

export const faqAccueil: Question[] = [
  {
    question: 'Comment prendre rendez-vous au salon ?',
    reponse:
      "Le plus simple est d'appeler le salon au 06 82 68 63 43, du mardi au samedi de 10h à 19h. Vous pouvez aussi préparer une demande par SMS depuis la rubrique Contact : Sandrine reçoit les demandes par téléphone ou par SMS (jamais par e-mail).",
    lien: { label: 'Appeler le salon', href: 'tel:+33682686343' },
  },
  {
    question: 'Quels sont les horaires du salon ?',
    reponse: 'Le salon est ouvert du mardi au samedi, de 10h à 19h. Il est fermé le dimanche et le lundi.',
  },
  {
    question: 'Où se trouve le salon et comment y aller ?',
    reponse:
      "Au 28 bis grande rue, 95760 Valmondois, dans le Val-d'Oise, en plein cœur du village. L'itinéraire part directement de la fiche Google Maps du salon.",
    lien: { label: 'Calculer l’itinéraire', href: 'https://www.google.com/maps/dir/?api=1&destination=28+bis+grande+rue+95760+Valmondois' },
  },
  {
    question: 'Quels sont les tarifs ?',
    reponse:
      "Les tarifs 2027 sont affichés en détail sur la page Coiffure & tarifs. Pour la coiffure femme, ils varient selon la longueur des cheveux : shampoing, coupe et brushing 43 € (cheveux courts), 53 € (mi-longs), 65 € (longs) ; coupe homme 25 € ; coupe garçon 20 € ; onco-coiffure 50 €. Un devis personnalisé est établi selon la longueur et la technique.",
    lien: { label: 'Voir tous les tarifs', href: '/coiffure.html' },
  },
  {
    question: "Faut-il une prescription pour une prothèse capillaire ?",
    reponse:
      "Oui : une prothèse capillaire médicale est délivrée sur prescription. La prise en charge dépend de la classe choisie et de votre couverture complémentaire ; les nouvelles classes de remboursement 2026 et les règles de l'Assurance Maladie sont détaillées sur la page dédiée.",
    lien: { label: 'Prothèses capillaires et onco-coiffure', href: '/protheses-capillaires.html' },
  },
  {
    question: "Le salon propose-t-il l'onco-coiffure ?",
    reponse:
      "Oui. Le salon accompagne les personnes avant, pendant et après un traitement : préparation de la prothèse, modelage crânien, soins du cuir chevelu et conseils pour le retour des cheveux.",
    lien: { label: 'Le parcours d’accompagnement', href: '/protheses-capillaires.html#parcours' },
  },
  {
    question: 'Trouve-t-on des turbans et des perruques au salon ?',
    reponse:
      "Oui : le salon présente une collection de turbans, réalise des turbans personnalisés et travaille avec Any d'Avray pour les prothèses capillaires médicales. Les modèles sont visibles dans la galerie.",
    lien: { label: 'Voir la galerie', href: '/galerie.html#onco' },
  },
];

export const faqProtheses: Question[] = [
  {
    question: "Par où commencer si je perds mes cheveux ?",
    reponse:
      "Dès l'annonce du traitement, le salon vous accueille pour préparer la prothèse capillaire : choix du modèle, de la couleur et de la coupe, à votre rythme.",
    lien: { label: 'Le parcours d’accompagnement', href: '#parcours' },
  },
  {
    question: 'Que se passe-t-il pendant le traitement ?',
    reponse:
      'Adaptation de la prothèse, modelage crânien apaisant et soins du cuir chevelu, dans un cadre intimiste.',
  },
  {
    question: 'Et après le traitement ?',
    reponse:
      'Le salon reste à vos côtés pour le retour des cheveux naturels : coupes adaptées, conseils de soins et suivi personnalisé.',
  },
  {
    question: 'Que changent les nouvelles classes de remboursement 2026 ?',
    reponse:
      "Dès 2026, les prothèses capillaires médicales relèvent de quatre classes (prothèses totales, selon la part de cheveux naturels et la surface d'implantation), auxquelles s'ajoutent la prothèse capillaire partielle et les accessoires capillaires. Pour chaque catégorie, la fiche précise le prix de vente public et la prise en charge par l'Assurance Maladie Obligatoire (AMO), complétée le cas échéant par l'Assurance Maladie Complémentaire (AMC). Le détail est présenté dans la section « Les nouvelles classes de remboursement ».",
    lien: { label: 'Voir les nouvelles classes de remboursement', href: '#remboursement' },
  },
  {
    question: 'La prothèse capillaire est-elle remboursée ?',
    reponse:
      "Sur prescription, la prise en charge dépend de la classe de la prothèse et de votre couverture complémentaire : depuis 2026, les nouvelles classes de remboursement précisent le montant pris en charge par l'Assurance Maladie Obligatoire et le prix de vente public pour chaque catégorie. Le salon est agréé et conventionné CPAM et pratique le tiers payant ; il explique ces règles et répond aux questions par téléphone.",
    lien: { label: 'Les règles de l’Assurance Maladie', href: 'https://www.ameli.fr/assure/remboursements/rembourse/medicaments-vaccins-dispositifs-medicaux/remboursement-perruques' },
  },
];
