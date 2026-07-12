/* ============================================================
   AUX P'TITS SOINS COIFFURE — Main JavaScript
   Mobile menu, smooth scroll, Leaflet map, Formspree handler
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ── Mobile menu ──────────────────────────────────────────
    const toggle = document.getElementById('menuToggle');
    const mobile = document.getElementById('mobileMenu');

    if (toggle && mobile) {
        const setMenuState = (open) => {
            mobile.classList.toggle('open', open);
            toggle.classList.toggle('active', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
        };

        toggle.addEventListener('click', () => {
            setMenuState(!mobile.classList.contains('open'));
        });

        mobile.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => {
                setMenuState(false);
            });
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && mobile.classList.contains('open')) {
                setMenuState(false);
                toggle.focus();
            }
        });

        document.addEventListener('click', (event) => {
            if (
                mobile.classList.contains('open') &&
                !mobile.contains(event.target) &&
                !toggle.contains(event.target)
            ) {
                setMenuState(false);
            }
        });
    }

    // ── Header shadow on scroll ──────────────────────────────
    const header = document.querySelector('.header');
    if (header) {
        const onScroll = () => {
            header.classList.toggle('header--scrolled', window.scrollY > 10);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // ── Gallery lightbox ─────────────────────────────────────
    const lightbox = document.getElementById('imageLightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');

    if (lightbox && lightboxImage && lightboxCaption && lightboxClose) {
        let lastTrigger = null;

        document.querySelectorAll('.gallery-card img, .before-after-item img').forEach(img => {
            const trigger = document.createElement('button');
            trigger.type = 'button';
            trigger.className = 'gallery-lightbox-trigger';
            trigger.setAttribute('aria-label', `Agrandir : ${img.alt}`);
            img.parentNode.insertBefore(trigger, img);
            trigger.appendChild(img);

            trigger.addEventListener('click', () => {
                lastTrigger = trigger;
                lightboxImage.src = img.currentSrc || img.src;
                lightboxImage.alt = img.alt;

                const figure = trigger.closest('figure');
                const caption = figure ? figure.querySelector('figcaption') : null;
                lightboxCaption.textContent = caption ? caption.textContent.trim() : img.alt;

                if (typeof lightbox.showModal === 'function') {
                    lightbox.showModal();
                    lightboxClose.focus();
                }
            });
        });

        lightboxClose.addEventListener('click', () => lightbox.close());
        lightbox.addEventListener('click', (event) => {
            if (event.target === lightbox) lightbox.close();
        });
        lightbox.addEventListener('close', () => {
            lightboxImage.src = '';
            if (lastTrigger) lastTrigger.focus();
        });
    }

    // ── Leaflet map ──────────────────────────────────────────
    const mapEl = document.getElementById('map');
    if (mapEl) {
        const lat = 49.09650;
        const lng = 2.19050;

        const initMap = () => {
            if (mapEl.dataset.initialized === 'true') return;

            if (typeof L === 'undefined') {
                mapEl.classList.add('map-fallback');
                mapEl.textContent = 'La carte est indisponible. Utilisez le bouton itinéraire ci-dessous.';
                return;
            }

            mapEl.dataset.initialized = 'true';

            const map = L.map('map', {
                scrollWheelZoom: false
            }).setView([lat, lng], 16);

            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);

            L.marker([lat, lng]).addTo(map).bindPopup(
                '<strong>Aux P\'tits Soins Coiffure</strong><br>' +
                '28 bis grande rue<br>' +
                '95760 Valmondois<br>' +
                '<a href="tel:0682686343">06 82 68 63 43</a>'
            ).openPopup();

            setTimeout(() => map.invalidateSize(), 100);
        };

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                if (entries.some(entry => entry.isIntersecting)) {
                    initMap();
                    observer.disconnect();
                }
            }, { rootMargin: '200px' });
            observer.observe(mapEl);
        } else {
            initMap();
        }
    }

    // ── Formspree form handler ───────────────────────────────
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');

    if (form && status) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            status.hidden = true;
            status.className = 'form-status';

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.setAttribute('aria-busy', 'true');
            }
            if (btnText) btnText.textContent = 'Envoi en cours…';

            try {
                const res = await fetch(form.action, {
                    method: 'POST',
                    body: new FormData(form),
                    headers: { 'Accept': 'application/json' }
                });

                if (res.ok) {
                    status.textContent = 'Message envoyé ! Nous reviendrons vers vous rapidement.';
                    status.classList.add('form-status--success');
                    status.hidden = false;
                    form.reset();
                } else {
                    throw new Error('Erreur réseau');
                }
            } catch {
                status.textContent = 'Une erreur est survenue. Appelez-nous au 06 82 68 63 43.';
                status.classList.add('form-status--error');
                status.hidden = false;
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.removeAttribute('aria-busy');
                }
                if (btnText) btnText.textContent = 'Envoyer le message';
            }
        });
    }

});
