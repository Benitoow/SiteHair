for (const form of document.querySelectorAll<HTMLFormElement>('form[data-rdv-url]')) {
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = form.querySelector<HTMLElement>('[data-rdv-status]');
  const url = form.dataset.rdvUrl;
  if (!button || !status || !url) continue;
  const report = (message: string) => { status.textContent = message; status.focus(); };
  let id = crypto.randomUUID();
  form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLElement && !event.target.matches('[name="cf-turnstile-response"]')) {
      id = crypto.randomUUID();
    }
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const fields = new FormData(form);
    const token = fields.get('cf-turnstile-response');
    if (!token) return report('Terminez la vérification anti-spam ou utilisez le bouton SMS ci-dessous.');
    button.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = 'Envoi en cours…';
    try {
      const response = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(18000),
        body: JSON.stringify({ nom: fields.get('nom'), telephone: fields.get('telephone'), periode: fields.get('periode'),
          consentement: fields.has('consentement'), token, id }),
      });
      const result = await response.json();
      if (response.status === 202 && result.code === 'accepted') {
        form.reset();
        id = crypto.randomUUID();
        report('Votre demande a été transmise au service SMS. Sandrine vous confirme le rendez-vous séparément.');
      } else if (response.status === 422) {
        report('Vérifiez votre nom et votre numéro de téléphone.');
      } else if (response.status === 403 && result.code === 'verification') {
        report('La vérification anti-spam a expiré ou a échoué. Recommencez ou utilisez le bouton SMS.');
      } else {
        report('Envoi non confirmé. Pour éviter un doublon, contactez le salon si nécessaire sans multiplier les essais.');
      }
    } catch { report('Envoi non confirmé. Vous pouvez contacter le salon avec les boutons ci-dessous.'); }
    finally {
      button.disabled = false;
      form.removeAttribute('aria-busy');
      const widget = form.querySelector<HTMLElement>('.cf-turnstile');
      const api = (window as Window & { turnstile?: { reset(widget: HTMLElement): void } }).turnstile;
      if (api && widget) { try { api.reset(widget); } catch { /* Le lien SMS reste disponible. */ } }
    }
  });
  form.hidden = false;
}
