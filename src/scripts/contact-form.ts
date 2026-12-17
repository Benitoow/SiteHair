/**
 * Envoi du formulaire de contact à Formspree sans quitter la page.
 * - Sans JavaScript, le navigateur valide et envoie normalement (action/method du <form>).
 * - Avec JavaScript : erreurs par champ (aria-invalid + message lié), focus sur le premier
 *   champ en défaut, puis focus rendu au message de statut après envoi.
 */
import { salon } from '@/data/salon';

type Champ = HTMLInputElement | HTMLTextAreaElement;

const MESSAGES: Record<string, string> = {
  nom: 'Indiquez votre nom et votre prénom.',
  email: 'Indiquez une adresse e-mail valide, par exemple marie@exemple.fr.',
  message: 'Écrivez quelques mots pour que nous puissions vous répondre.',
  consentement: 'Cochez la case pour accepter que vos coordonnées servent à répondre à votre demande.',
};

const messagePour = (champ: Champ) => {
  const cle = champ.name;
  if (champ.type === 'email' && (champ.validity.typeMismatch || champ.validity.valueMissing)) return MESSAGES.email;
  return MESSAGES[cle] ?? 'Ce champ est nécessaire pour envoyer le message.';
};

const idErreur = (champ: Champ) => `${champ.id || champ.name}-erreur`;

document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
  // La validation est prise en main en JS pour annoncer les erreurs dans le style du site.
  form.noValidate = true;

  const statut = form.querySelector<HTMLElement>('[data-form-status]');
  const bouton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const libelle = bouton?.querySelector<HTMLElement>('[data-label]');
  const libelleInitial = libelle?.textContent ?? 'Envoyer le message';
  const champs = Array.from(
    form.querySelectorAll<Champ>('input:not([type="hidden"]):not([tabindex="-1"]), textarea')
  );
  // Conserve les descriptions permanentes (ex. conseil sous le message) pour les combiner aux erreurs.
  const descriptionsBase = new Map<Champ, string[]>(
    champs.map((champ) => [
      champ,
      (champ.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean),
    ])
  );
  let envoiEnCours = false;

  const afficher = (message: string, ok: boolean) => {
    if (!statut) return;
    statut.textContent = message;
    statut.className = `text-sm ${ok ? 'text-blush' : 'text-alert'}`;
  };

  const zoneErreur = (champ: Champ) => {
    const existant = document.getElementById(idErreur(champ));
    if (existant && form.contains(existant)) return existant;
    const p = document.createElement('p');
    p.id = idErreur(champ);
    p.className = 'field-erreur';
    const ancre =
      champ.closest<HTMLElement>('[data-champ]') ??
      (champ.type === 'checkbox' ? champ.closest('label') : champ.parentElement);
    ancre?.insertAdjacentElement('afterend', p);
    return p;
  };

  const signaler = (champ: Champ, enErreur: boolean) => {
    const base = descriptionsBase.get(champ) ?? [];
    if (!enErreur) {
      const zone = document.getElementById(idErreur(champ));
      if (zone) zone.textContent = '';
      champ.removeAttribute('aria-invalid');
      if (base.length) champ.setAttribute('aria-describedby', base.join(' '));
      else champ.removeAttribute('aria-describedby');
      return;
    }
    const zone = zoneErreur(champ);
    champ.setAttribute('aria-invalid', 'true');
    champ.setAttribute('aria-describedby', [...base, zone.id].join(' '));
    zone.textContent = messagePour(champ);
  };

  champs.forEach((champ) => {
    const evenement = champ.type === 'checkbox' ? 'change' : 'input';
    champ.addEventListener(evenement, () => {
      if (champ.getAttribute('aria-invalid') === 'true' && champ.validity.valid) signaler(champ, false);
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (envoiEnCours) return;

    const enDefaut = champs.filter((champ) => !champ.validity.valid);
    champs.forEach((champ) => signaler(champ, !champ.validity.valid));

    if (enDefaut.length) {
      afficher('Vérifiez les champs signalés, puis renvoyez le message.', false);
      enDefaut[0].focus();
      return;
    }

    // Champ piège rempli = robot : on simule un envoi réussi sans rien transmettre.
    const piege = form.querySelector<HTMLInputElement>('input[name="_gotcha"]');
    if (piege?.value) {
      form.reset();
      champs.forEach((champ) => signaler(champ, false));
      afficher('Merci, votre message a bien été envoyé.', true);
      statut?.focus();
      return;
    }

    envoiEnCours = true;
    // aria-disabled plutôt que disabled : le bouton garde le focus pendant l'envoi.
    bouton?.setAttribute('aria-disabled', 'true');
    if (libelle) libelle.textContent = 'Envoi en cours…';
    form.setAttribute('aria-busy', 'true');
    afficher('Envoi du message en cours…', true);

    try {
      const reponse = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!reponse.ok) throw new Error(String(reponse.status));
      form.reset();
      champs.forEach((champ) => signaler(champ, false));
      afficher('Merci, votre message a bien été envoyé. Vous serez recontacté(e) au plus vite.', true);
      statut?.focus();
    } catch {
      afficher(`L'envoi n'a pas abouti. Appelez directement le salon au ${salon.telephone.affichage}.`, false);
    } finally {
      envoiEnCours = false;
      form.removeAttribute('aria-busy');
      bouton?.removeAttribute('aria-disabled');
      if (libelle) libelle.textContent = libelleInitial;
    }
  });
});
