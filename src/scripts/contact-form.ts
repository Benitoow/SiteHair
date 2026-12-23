/**
 * Préparateur de demande de rendez-vous par SMS (sans serveur, sans e-mail, 0 €).
 * - Aucun envoi automatique n'est simulé : le script valide les champs, compose un SMS
 *   prêt à être envoyé au salon (lien `sms:` adapté à iOS/Android) et propose la copie
 *   du texte (solution de repli sur ordinateur ou navigateur intégré) ainsi que l'appel.
 */
import { salon } from '@/data/salon';

type Champ = HTMLInputElement | HTMLTextAreaElement;

const MESSAGES: Record<string, string> = {
  nom: 'Indiquez votre nom et votre prénom.',
  message: 'Écrivez quelques mots sur votre demande de rendez-vous.',
};

const messagePour = (champ: Champ) =>
  MESSAGES[champ.name] ?? 'Ce champ est nécessaire pour préparer le SMS.';

const idErreur = (champ: Champ) => `${champ.id || champ.name}-erreur`;

const estPlateformeApple = () =>
  /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const composerSms = (nom: string, creneau: string, message: string) => {
  const lignes = [`Bonjour ${salon.coiffeuse},`, `Demande de rendez-vous — ${nom}`];
  if (creneau) lignes.push(`Créneau souhaité\u00A0: ${creneau}`);
  lignes.push('', message);
  return lignes.join('\n');
};

const construireLienSms = (texte: string) => {
  // iOS/macOS attendent « &body= » après le numéro ; Android attend « ?body= ».
  const separateur = estPlateformeApple() ? '&' : '?';
  return `sms:${salon.telephone.international}${separateur}body=${encodeURIComponent(texte)}`;
};

const copierTexte = async (texte: string) => {
  if (!navigator.clipboard?.writeText) throw new Error('Presse-papiers indisponible');
  await navigator.clipboard.writeText(texte);
};

document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach((form) => {
  form.noValidate = true;

  const conteneur = form.parentElement;
  const statut = form.querySelector<HTMLElement>('[data-form-status]');
  const panneau = conteneur?.querySelector<HTMLElement>('[data-sms-panel]') ?? null;
  const apercu = panneau?.querySelector<HTMLElement>('[data-sms-preview]') ?? null;
  const lienSms = panneau?.querySelector<HTMLAnchorElement>('[data-sms-link]') ?? null;
  const boutonCopier = panneau?.querySelector<HTMLButtonElement>('[data-sms-copy]') ?? null;
  const libelleCopier = boutonCopier?.querySelector<HTMLElement>('[data-copy-label]') ?? null;
  const statutCopie = panneau?.querySelector<HTMLElement>('[data-copy-status]') ?? null;

  const champNom = form.querySelector<HTMLInputElement>('input[name="nom"]');
  const champCreneau = form.querySelector<HTMLInputElement>('input[name="creneau"]');
  const champMessage = form.querySelector<HTMLTextAreaElement>('textarea[name="message"]');

  const champs = Array.from(form.querySelectorAll<Champ>('input:not([type="hidden"]), textarea'));
  const descriptionsBase = new Map<Champ, string[]>(
    champs.map((champ) => [
      champ,
      (champ.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean),
    ])
  );

  let dernierTexte = '';
  let timerCopie = 0;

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
    const ancre = champ.closest<HTMLElement>('[data-champ]') ?? champ.parentElement;
    ancre?.appendChild(p);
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

  const estValide = (champ: Champ) => {
    if (champ.required && !champ.value.trim()) return false;
    return champ.validity.valid;
  };

  const mettreAJourPanneau = () => {
    const nom = champNom?.value.trim() ?? '';
    const creneau = champCreneau?.value.trim() ?? '';
    const message = champMessage?.value.trim() ?? '';
    dernierTexte = composerSms(nom, creneau, message);
    if (apercu) apercu.textContent = dernierTexte;
    if (lienSms) lienSms.href = construireLienSms(dernierTexte);
    if (statutCopie) statutCopie.textContent = '';
    if (libelleCopier) libelleCopier.textContent = 'Copier le message';
  };

  champs.forEach((champ) => {
    champ.addEventListener('input', () => {
      if (champ.getAttribute('aria-invalid') === 'true' && estValide(champ)) {
        signaler(champ, false);
      }
      if (panneau && !panneau.hidden) {
        if (champs.every(estValide)) {
          mettreAJourPanneau();
        } else {
          panneau.hidden = true;
          afficher('', true);
        }
      }
    });
  });

  boutonCopier?.addEventListener('click', async () => {
    if (!dernierTexte) return;
    window.clearTimeout(timerCopie);
    try {
      await copierTexte(dernierTexte);
      if (libelleCopier) libelleCopier.textContent = 'Message copié';
      if (statutCopie) {
        statutCopie.textContent = `Message copié\u00A0: collez-le dans un SMS au ${salon.telephone.affichage}.`;
        statutCopie.className = 'text-sm text-blush';
      }
      timerCopie = window.setTimeout(() => {
        if (libelleCopier) libelleCopier.textContent = 'Copier le message';
      }, 3000);
    } catch {
      if (apercu) {
        const selection = window.getSelection();
        const plage = document.createRange();
        plage.selectNodeContents(apercu);
        selection?.removeAllRanges();
        selection?.addRange(plage);
      }
      if (statutCopie) {
        statutCopie.textContent = `Copie automatique refusée\u00A0: le texte est sélectionné ci-dessus, copiez-le puis envoyez-le par SMS au ${salon.telephone.affichage}.`;
        statutCopie.className = 'text-sm text-alert';
      }
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const enDefaut = champs.filter((champ) => !estValide(champ));
    champs.forEach((champ) => signaler(champ, !estValide(champ)));

    if (enDefaut.length) {
      if (panneau) panneau.hidden = true;
      afficher('Vérifiez les champs signalés, puis préparez votre SMS.', false);
      enDefaut[0].focus();
      return;
    }

    mettreAJourPanneau();
    if (panneau) panneau.hidden = false;
    afficher(
      "Votre SMS est prêt ci-dessous (il n'est pas encore envoyé). Ouvrez votre application SMS ou copiez le message.",
      true
    );
    panneau?.focus();
  });
});
