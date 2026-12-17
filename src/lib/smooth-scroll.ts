/**
 * Défilement doux (Lenis) synchronisé avec GSAP ScrollTrigger.
 * Instance unique partagée par tout le site, y compris les îles React (src/components/ui).
 * Désactivé quand l'utilisateur demande de réduire les animations.
 * N'est chargé que sur les appareils à pointeur fin (souris/trackpad) : sur téléphone et tablette,
 * le défilement natif suffit et le script d'animations reste léger (voir src/scripts/motion.ts).
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { enregistrerDefilementDoux } from '@/lib/lenis-controle';

gsap.registerPlugin(ScrollTrigger);

export const reduitAnimations = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let instance: Lenis | null = null;

export function getLenis(): Lenis | null {
  if (instance || reduitAnimations()) return instance;
  instance = new Lenis({
    lerp: 0.1,
    wheelMultiplier: 0.95,
    anchors: { offset: -96 },
  });
  enregistrerDefilementDoux(instance);
  instance.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => instance?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return instance;
}

export { gsap, ScrollTrigger };
