/**
 * Menu mobile plein écran : <dialog> natif (piège le focus, se ferme avec Échap).
 * Lenis n'est chargé qu'à la première ouverture du menu : les pages qui n'en ont pas
 * besoin (mentions légales, 404) ne téléchargent pas GSAP.
 */
const dialog = document.getElementById('menu-mobile') as HTMLDialogElement | null;
const ouvrir = document.querySelector<HTMLButtonElement>('[data-menu-open]');
const boutonFermer = dialog?.querySelector<HTMLElement>('[data-menu-close]');

type LenisLeger = { stop: () => void; start: () => void } | null;

if (dialog && ouvrir) {
  let lenis: LenisLeger | undefined;

  const chargerLenis = async (): Promise<LenisLeger> => {
    if (lenis !== undefined) return lenis;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis = null;
      return lenis;
    }
    const { getLenis } = await import('@/lib/smooth-scroll');
    lenis = getLenis();
    return lenis;
  };

  const fermer = () => dialog.close();

  ouvrir.addEventListener('click', () => {
    dialog.showModal();
    ouvrir.setAttribute('aria-expanded', 'true');
    // Place le focus sur la fermeture, en tête de la boîte de dialogue.
    boutonFermer?.focus();
    void chargerLenis().then((l) => l?.stop());
  });

  dialog.addEventListener('close', () => {
    ouvrir.setAttribute('aria-expanded', 'false');
    void chargerLenis().then((l) => l?.start());
    // Rendu au bouton d'ouverture (sauf s'il a disparu au passage en grand écran).
    if (ouvrir.offsetParent !== null) ouvrir.focus();
  });

  boutonFermer?.addEventListener('click', fermer);
  dialog.querySelectorAll('[data-menu-link]').forEach((lien) => lien.addEventListener('click', fermer));

  // Boucle de tabulation explicite : le focus reste dans le menu (certains navigateurs
  // le laissent sortir vers la barre d'outils avant d'y revenir).
  dialog.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.getClientRects().length > 0);
    if (!focusables.length) return;
    const premier = focusables[0];
    const dernier = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === premier) {
      e.preventDefault();
      dernier.focus();
    } else if (!e.shiftKey && document.activeElement === dernier) {
      e.preventDefault();
      premier.focus();
    }
  });

  // Si l'écran repasse en grand format, le menu mobile n'a plus lieu d'être.
  window.matchMedia('(min-width: 64rem)').addEventListener('change', (e) => e.matches && dialog.open && fermer());
}
