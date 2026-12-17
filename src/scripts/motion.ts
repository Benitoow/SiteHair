/**
 * Animations globales : en-tête au défilement, révélations, parallaxes.
 *
 * Deux régimes :
 * - Bureau (pointeur fin : souris/trackpad) : GSAP + ScrollTrigger + Lenis, chargés à la demande.
 *   Révélations par lots, parallaxes au défilement, défilement doux.
 * - Téléphone / tablette (pointeur non fin) : aucun JavaScript d'animation, aucune bibliothèque.
 *   Le contenu reste statique (pas de révélation ni de parallaxe) : ce module se contente de
 *   signaler que le mouvement est prêt. Les images sous la ligne de flottaison sont chargées
 *   à la demande par le script de BaseLayout.
 *
 * Sans JavaScript, avec « réduire les animations », sur un navigateur sans animation-timeline
 * ou si le script échoue, rien n'est masqué : le contenu reste visible.
 *
 * Attributs :
 * - [data-reveal]            : apparition au défilement (fondu + montée).
 * - [data-speed="0.2"]       : parallaxe verticale (valeur positive = monte plus vite que la page).
 * - [data-parallax-image]    : image qui glisse doucement dans son cadre (cadre en overflow hidden).
 */
declare global {
  interface Window {
    __motionReady?: boolean;
  }
}

const racine = document.documentElement;

// En-tête : fond et filet dès que la page défile.
const header = document.querySelector<HTMLElement>('[data-header]');
const majHeader = () => header?.toggleAttribute('data-scrolled', window.scrollY > 12);
majHeader();
window.addEventListener('scroll', majHeader, { passive: true });

const reduitAnimations = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pointeurFin = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (reduitAnimations || !pointeurFin) {
  // Mouvement réduit ou téléphone/tablette : les révélations sont gérées en CSS
  // (animation-timeline: view() sous .motion-doux), rien à charger ni à mesurer ici.
  window.__motionReady = true;
} else {
  const aReveler = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  const aParallaxer =
    document.querySelectorAll('[data-speed], [data-parallax-image], [data-parallax-layer]').length > 0;

  if (aReveler.length === 0 && !aParallaxer) {
    // Rien à animer : on n'importe même pas GSAP/Lenis.
    window.__motionReady = true;
  } else {
    // Bureau : les éléments déjà à l'écran s'affichent tout de suite (inutile de les faire apparaître).
    window.__motionReady = true;
    aReveler.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-revealed');
    });

    import('@/lib/smooth-scroll')
      .then(({ getLenis, gsap, ScrollTrigger }) => {
        getLenis();

        const aAnimer = aReveler.filter((el) => !el.classList.contains('is-revealed'));

        /**
         * Après un saut vers une ancre (#contact, #tarifs…), les éléments survolés pendant le
         * défilement peuvent manquer leur déclencheur : on révèle ceux qui sont à l'écran.
         */
        const revelerAEcran = () => {
          aReveler.forEach((el) => {
            if (el.classList.contains('is-revealed')) return;
            const r = el.getBoundingClientRect();
            if (r.top < window.innerHeight && r.bottom > 0) {
              el.classList.add('is-revealed');
              gsap.set(el, { clearProps: 'opacity,transform' });
            }
          });
        };

        /** Révèle tout de suite ceux qui sont déjà au-dessus de la ligne de flottaison. */
        const revelerPasses = () => {
          aReveler.forEach((el) => {
            if (el.classList.contains('is-revealed')) return;
            if (el.getBoundingClientRect().bottom < 0) {
              el.classList.add('is-revealed');
              gsap.set(el, { clearProps: 'opacity,transform' });
            }
          });
        };

        let suivi = 0;
        const revelerPendantLeSaut = () => {
          cancelAnimationFrame(suivi);
          const fin = performance.now() + 2200;
          const tick = () => {
            revelerAEcran();
            if (performance.now() < fin) suivi = requestAnimationFrame(tick);
          };
          tick();
        };

        document.addEventListener('click', (e) => {
          if ((e.target as HTMLElement)?.closest?.('a[href*="#"]')) revelerPendantLeSaut();
        });
        window.addEventListener('hashchange', revelerPendantLeSaut);

        ScrollTrigger.batch(aAnimer, {
          start: 'top 90%',
          once: true,
          onEnter: (lot) =>
            gsap.fromTo(
              lot,
              { opacity: 0, y: (_: number, el: HTMLElement) => (el.dataset.reveal === 'fade' ? 0 : 28) },
              {
                opacity: 1,
                y: 0,
                duration: 1.15,
                ease: 'expo.out',
                stagger: 0.09,
                overwrite: true,
                onComplete: () =>
                  (lot as HTMLElement[]).forEach((el) => {
                    el.classList.add('is-revealed');
                    gsap.set(el, { clearProps: 'opacity,transform' });
                  }),
              }
            ),
        });

        // Parallaxes simples
        gsap.utils.toArray<HTMLElement>('[data-speed]').forEach((el) => {
          const vitesse = Number(el.dataset.speed) || 0;
          gsap.to(el, {
            yPercent: -vitesse * 100,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });

        // Images qui glissent dans leur cadre. La course se règle avec data-parallax-course
        // et le point de départ avec data-parallax-start (le hero démarre calé en haut de page).
        gsap.utils.toArray<HTMLElement>('[data-parallax-image]').forEach((img) => {
          const cadre = img.parentElement ?? img;
          const course = Number(img.dataset.parallaxCourse) || 7;
          // Marge de sécurité : l'image reste couvrante sur toute la course.
          const echelle = 1 + (course * 2 + 6) / 100;
          gsap.fromTo(
            img,
            { yPercent: -course, scale: echelle },
            {
              yPercent: course,
              scale: echelle,
              ease: 'none',
              scrollTrigger: {
                trigger: cadre,
                start: img.dataset.parallaxStart || 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });

        // Couches de la parallaxe du salon (composant Astro ParallaxSection, sans React).
        gsap.utils.toArray<HTMLElement>('[data-parallax-layer]').forEach((coucheEl) => {
          const depth = Number(coucheEl.dataset.parallaxLayer) || 0;
          const section = coucheEl.closest('section') ?? coucheEl;
          gsap.fromTo(
            coucheEl,
            { yPercent: depth },
            { yPercent: -depth, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } }
          );
        });

        // Le titre glisse plus lentement que les photos : effet de profondeur.
        const titreParallaxe = document.querySelector<HTMLElement>('[data-parallax-title]');
        if (titreParallaxe) {
          const section = titreParallaxe.closest('section') ?? titreParallaxe;
          gsap.fromTo(
            titreParallaxe,
            { yPercent: 12 },
            { yPercent: -12, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } }
          );
        }

        // Les polices et images modifient les hauteurs : on recalcule une fois tout chargé.
        window.addEventListener('load', () => {
          ScrollTrigger.refresh();
          revelerPasses();
        });

        if (window.location.hash) revelerPendantLeSaut();
      })
      .catch(() => {
        // Si le module d'animation ne se charge pas, le contenu doit rester visible.
        racine.classList.remove('motion');
      });
  }
}

// Le fichier est chargé comme module : on le déclare explicitement pour pouvoir augmenter Window.
export {};
