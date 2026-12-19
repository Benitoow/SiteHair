# Demandes de rendez-vous par SMS

Le site conserve GitHub Pages et son bouton d'appel. Le Worker reçoit le formulaire et transmet un SMS via une passerelle HTTPS interchangeable ; aucun compte ni fournisseur n'est provisionné par ce dépôt.

- Ne recueille que le nom, le numéro de rappel et un choix matin/après-midi. Pas de champ libre, d'e-mail ni d'information médicale. Le quota ne conserve que des identifiants aléatoires (maximum 12 par jour UTC), pas le contenu des demandes. Le site ne présente jamais une demande comme un rendez-vous confirmé.
- En l'absence de configuration, le navigateur n'affiche pas de formulaire inopérant : SMS manuel et appel restent disponibles. Aucun script Turnstile tiers n'est chargé dans ce mode.
- Avant déploiement : choisir et vérifier la passerelle, le numéro destinataire du salon, le plafond fournisseur sans recharge automatique, les mentions de confidentialité et la politique de conservation du prestataire. Mobile et desktop : tester l'envoi avec une demande fictive et vérifier la réception chez Sandrine (avec son accord).
- Worker : configurer au coffre `TURNSTILE_SECRET`, `SMS_GATEWAY_URL`, `SMS_GATEWAY_TOKEN`, `SMS_DESTINATION`. Le widget doit être restreint au domaine de production et retourner l'action `rdv_sms`. Confirmer la disponibilité du namespace de limitation dans le compte avant déploiement.
- Contrat passerelle : POST HTTPS, JSON `{to, message}`, autorisation Bearer côté serveur, identifiant stable dans `Idempotency-Key`. Répondre par 2xx et JSON `{"accepted":true}` uniquement après prise en charge du SMS. La confirmation d'acceptation n'est pas la confirmation de réception. Ne jamais journaliser la charge utile.
- Build Astro : renseigner `PUBLIC_RDV_SMS_URL` (URL HTTPS du Worker terminée par /api/rdv) et `PUBLIC_RDV_TURNSTILE_SITEKEY` (clé publique). Aucune clé secrète dans GitHub Pages.
- Tests locaux sans service réseau : `node --test rdv-sms/handler.test.mjs`, puis `npm run build` avec et sans variables publiques. Le test simulé ne valide pas la réception d'un SMS réel.
