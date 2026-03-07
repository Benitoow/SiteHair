/* ============================================================
   AUX P'TITS SOINS COIFFURE — Main JavaScript
   Mobile menu, smooth scroll, Leaflet map, Formspree handler
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ── Mobile menu ──────────────────────────────────────────
    const toggle = document.getElementById('menuToggle');
    const mobile = document.getElementById('mobileMenu');

    if (toggle && mobile) {
        toggle.addEventListener('click', () => {
            const open = mobile.classList.toggle('open');
            toggle.classList.toggle('active', open);
            toggle.setAttribute('aria-expanded', open);
        });

        mobile.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => {
                mobile.classList.remove('open');
                toggle.classList.remove('active');
                toggle.setAttribute('aria-expanded', 'false');
            });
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

    // ── Leaflet map ──────────────────────────────────────────
    const mapEl = document.getElementById('map');
    if (mapEl && typeof L !== 'undefined') {
        const lat = 49.09650;
        const lng = 2.19050;

        const map = L.map('map', {
            scrollWheelZoom: false,
            attributionControl: false
        }).setView([lat, lng], 16);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19
        }).addTo(map);

        L.marker([lat, lng]).addTo(map).bindPopup(
            '<strong>Aux P\'tits Soins Coiffure</strong><br>' +
            '28 bis grande rue<br>' +
            '95760 Valmondois<br>' +
            '<a href="tel:0682686343">06 82 68 63 43</a>'
        ).openPopup();

        // Fix map rendering in hidden/lazy containers
        setTimeout(() => map.invalidateSize(), 300);
    }

    // ── Formspree form handler ───────────────────────────────
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            status.hidden = true;
            status.className = 'form-status';

            if (submitBtn) submitBtn.disabled = true;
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
                if (submitBtn) submitBtn.disabled = false;
                if (btnText) btnText.textContent = 'Envoyer le message';
            }
        });
    }

});
