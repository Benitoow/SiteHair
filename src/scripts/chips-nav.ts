/**
 * Surligne la puce de la catégorie visible dans les barres collantes (galerie, tarifs).
 * Les puces qui pointent vers une autre page sont ignorées.
 */
const chips = Array.from(document.querySelectorAll<HTMLAnchorElement>('a.chip[href^="#"]'));

if (chips.length && 'IntersectionObserver' in window) {
  const sections = chips
    .map((chip) => document.getElementById(chip.hash.slice(1)))
    .filter((section): section is HTMLElement => Boolean(section));

  const activer = (id: string) => {
    chips.forEach((chip) => {
      if (chip.hash === `#${id}`) chip.setAttribute('aria-current', 'location');
      else chip.removeAttribute('aria-current');
    });
  };

  const observateur = new IntersectionObserver(
    (entrees) => {
      const cible = entrees
        .filter((entree) => entree.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (cible) activer(cible.target.id);
    },
    { rootMargin: '-38% 0px -52% 0px', threshold: [0, 0.25, 0.6, 1] }
  );

  sections.forEach((section) => observateur.observe(section));
}
