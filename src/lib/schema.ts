/** Données structurées schema.org (JSON-LD), générées depuis src/data. */
import { salon } from '@/data/salon';
import { categories, anneeTarifs, prixDe } from '@/data/tarifs';

const prixFixes = categories.flatMap((c) => c.groupes.flatMap((g) => g.prestations)).flatMap((p) => prixDe(p));
const prixMin = Math.min(...prixFixes);
const prixMax = Math.max(...prixFixes);

export const salonId = `${salon.url}/#salon`;

/** Identifiant de la coiffeuse, pour relier les entités entre elles. */
export const personneId = `${salon.url}/#sandrine`;

/** Le site lui-même : nom, langue, éditeur. Utile aux moteurs et aux agents. */
export function schemaWebSite() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${salon.url}/#site`,
    url: `${salon.url}/`,
    name: salon.nom,
    inLanguage: 'fr-FR',
    publisher: { '@id': salonId },
  };
}

/** La coiffeuse visagiste, reliée au salon. */
export function schemaPersonne() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personneId,
    name: salon.directricePublication,
    givenName: salon.coiffeuse,
    jobTitle: 'Coiffeuse visagiste',
    worksFor: { '@id': salonId },
    knowsAbout: ['Coiffure', 'Onco-coiffure', 'Prothèses capillaires', 'Conseil visagiste'],
  };
}

export function schemaSalon() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    '@id': salonId,
    name: salon.nom,
    url: `${salon.url}/`,
    telephone: salon.telephone.international,
    email: salon.email,
    image: [`${salon.url}/og/accueil.jpg`],
    logo: `${salon.url}/icons/icon-512.png`,
    description:
      "Salon de coiffure femme, homme et enfant, onco-coiffure et prothèses capillaires médicales à Valmondois (Val-d'Oise).",
    address: {
      '@type': 'PostalAddress',
      streetAddress: salon.adresse.rue,
      postalCode: salon.adresse.codePostal,
      addressLocality: salon.adresse.ville,
      addressRegion: salon.adresse.region,
      addressCountry: salon.adresse.pays,
    },
    geo: { '@type': 'GeoCoordinates', latitude: salon.geo.lat, longitude: salon.geo.lng },
    hasMap: salon.liens.googleMaps,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: salon.horaires.jours,
        opens: salon.horaires.ouverture,
        closes: salon.horaires.fermeture,
      },
    ],
    priceRange: `${prixMin} € – ${prixMax} €`,
    currenciesAccepted: 'EUR',
    areaServed: [
      { '@type': 'City', name: 'Valmondois' },
      { '@type': 'AdministrativeArea', name: salon.adresse.region },
    ],
    knowsAbout: ['Coiffure', 'Coloration', 'Balayage', 'Onco-coiffure', 'Prothèses capillaires médicales', 'Perruques médicales'],
    founder: { '@id': personneId },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: salon.telephone.international,
      contactType: 'Rendez-vous',
      availableLanguage: ['fr'],
    },
    sameAs: [salon.reseaux.facebook, salon.reseaux.instagram, salon.liens.googleMaps],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `Tarifs ${anneeTarifs}`,
      itemListElement: categories.map((c) => ({
        '@type': 'OfferCatalog',
        name: c.sousTitre ? `${c.titre} (${c.sousTitre.toLowerCase()})` : c.titre,
        itemListElement: c.groupes
          .flatMap((g) => g.prestations)
          .flatMap((p) => {
            // Tarifs variables selon la longueur (Femme) : une offre par longueur.
            if (p.prixTiers && c.tiers) {
              const prixTiers = p.prixTiers;
              return c.tiers.map((t) => ({
                '@type': 'Offer',
                itemOffered: { '@type': 'Service', name: `${p.nom} — ${t.titre.toLowerCase()}` },
                price: prixTiers[t.id],
                priceCurrency: 'EUR',
              }));
            }
            return [
              {
                '@type': 'Offer',
                itemOffered: { '@type': 'Service', name: p.nom },
                ...(typeof p.prix === 'number' ? { price: p.prix, priceCurrency: 'EUR' } : { description: p.mention }),
              },
            ];
          }),
      })),
    },
  };
}

export function schemaFilAriane(items: { nom: string; chemin: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.nom,
      item: `${salon.url}${it.chemin}`,
    })),
  };
}

/** Questions fréquentes : même source que le composant Faq (réponses visibles sur la page). */
export function schemaFaq(items: { question: string; reponse: string }[], chemin = '/') {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${salon.url}${chemin}#faq`,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.reponse },
    })),
  };
}
