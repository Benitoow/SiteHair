/**
 * Contrôle mince du défilement doux (Lenis), sans embarquer GSAP ni Lenis.
 * Permet à la visionneuse de la galerie de suspendre/reprendre le défilement doux
 * sans importer la bibliothèque : sur téléphone, aucune instance n'existe et ces
 * fonctions ne font rien (le défilement natif reste simplement bloqué par la modale).
 */
type DefilementDoux = { stop(): void; start(): void };

let instance: DefilementDoux | null = null;

/** Appelé par src/lib/smooth-scroll.ts quand Lenis est créé (bureau uniquement). */
export const enregistrerDefilementDoux = (defilement: DefilementDoux | null) => {
  instance = defilement;
};

export const suspendreDefilementDoux = () => instance?.stop();
export const reprendreDefilementDoux = () => instance?.start();
