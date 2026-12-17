import type { ImageMetadata } from 'astro';

/**
 * Qualité WebP des photos de héros (LCP). Le voile sombre posé sur les héros permet de descendre
 * sous la qualité par défaut (80) sans perte visible, pour un poids nettement plus léger.
 */
export const qualiteHero = 60;

/**
 * `sizes` des photos de héros. Sur un téléphone étroit, le héros est déclaré à 88 vw :
 * c'est le fichier 640 px qui est alors servi plutôt que le 800 px, soit ~20 Ko de moins
 * pour un rendu équivalent sous le voile sombre plein cadre.
 * À utiliser à l'identique sur l'image et sur son préchargement.
 */
export const sizesHero = '(max-width: 480px) 88vw, 100vw';

/**
 * Largeurs responsives d'une photo de héros, sans jamais dépasser la source.
 * Partagé par PageHero et par les préchargements : le srcset préchargé est ainsi
 * exactement celui que l'image affichera (aucun doublon téléchargé).
 * 640 et 720 servent aux téléphones (un seul candidat téléchargé, plus léger que le 800).
 */
export function largeursHero(image: ImageMetadata): number[] {
  return [
    ...new Set(
      [640, 720, 800, 1200, 1600, 2000]
        .map((largeur) => Math.min(largeur, image.width))
        .filter((largeur) => largeur >= 480)
    ),
  ];
}
