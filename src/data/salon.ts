/**
 * Coordonnées du salon : source unique pour tout le site (pages, pied de page, JSON-LD).
 * Ne jamais recopier un téléphone, une adresse ou un horaire ailleurs : importer `salon`.
 */
export const salon = {
  nom: "Aux P'tits Soins Coiffure",
  nomCourt: "Aux P'tits Soins",
  url: 'https://auxptitsoinscoiffure.fr',
  coiffeuse: 'Sandrine',
  directricePublication: 'Sandrine Rousseau',
  telephone: {
    affichage: '06 82 68 63 43',
    lien: 'tel:+33682686343',
    sms: 'sms:+33682686343',
    international: '+33682686343',
  },
  email: 'onco.coiffure@orange.fr',
  adresse: {
    rue: '28 bis grande rue',
    codePostal: '95760',
    ville: 'Valmondois',
    region: "Val-d'Oise",
    pays: 'FR',
  },
  geo: { lat: 49.0964118, lng: 2.190189 },
  horaires: {
    jours: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    ouverture: '10:00',
    fermeture: '19:00',
    resume: 'Du mardi au samedi, 10h – 19h',
    court: 'Mar. – sam. · 10h – 19h',
    fermeture_hebdo: 'Fermé le dimanche et le lundi',
  },
  reseaux: {
    facebook: 'https://www.facebook.com/people/Aux-ptits-soins-coiffure/100076858970700/',
    instagram: 'https://www.instagram.com/aux_ptits_soins_coiffure/',
  },
  liens: {
    itineraire: 'https://www.google.com/maps/dir/?api=1&destination=28+bis+grande+rue+95760+Valmondois',
    googleMaps:
      'https://www.google.com/maps/place/Aux+p%E2%80%99tits+soins+coiffure/@49.0963406,2.1901067,46m/data=!3m1!1e3!4m6!3m5!1s0x47e65f8955fa115b:0xe70feee7918ab471!8m2!3d49.0964118!4d2.190189!16s%2Fg%2F11spr1wb5w?entry=ttu',
    ameliPerruques:
      'https://www.ameli.fr/assure/remboursements/rembourse/medicaments-vaccins-dispositifs-medicaux/remboursement-perruques',
    inca: 'https://www.cancer.fr/personnes-malades/vivre-avec-un-cancer/prendre-soin-de-soi/soins-du-corps/conseils-chute-des-cheveux/perruque',
  },
  partenaire: {
    nom: "Any d'Avray",
    url: 'https://www.anydavray.com',
    /** Nouvelle page Instagram du partenaire, à taguer dans les publications du salon. */
    instagram: 'https://www.instagram.com/anydavray.paris/',
    instagramHandle: 'anydavray.paris',
  },
} as const;

export const adresseComplete = `${salon.adresse.rue}, ${salon.adresse.codePostal} ${salon.adresse.ville}`;
