# Domaine OVH pour GitHub Pages

Le site est publié par GitHub Actions (`.github/workflows/deploy.yml`) sur le domaine `auxptitsoinscoiffure.fr`.

## DNS chez OVH (déjà en place)

1. Enregistrement CNAME :
   - Nom : `www`
   - Cible : `Benitoow.github.io.` (le point final est important)
2. Enregistrements A du domaine racine vers GitHub Pages :
   - 185.199.108.153
   - 185.199.109.153
   - 185.199.110.153
   - 185.199.111.153
3. Facultatif mais recommandé : enregistrements AAAA (IPv6) vers GitHub Pages :
   - 2606:50c0:8000::153
   - 2606:50c0:8001::153
   - 2606:50c0:8002::153
   - 2606:50c0:8003::153

## Côté GitHub

1. Le fichier `public/CNAME` contient `auxptitsoinscoiffure.fr`. Astro le copie dans le site construit : ne pas le supprimer.
2. Dans *Settings → Pages* :
   - Source : **GitHub Actions**.
   - Domaine personnalisé : `auxptitsoinscoiffure.fr`.
   - **Cocher « Enforce HTTPS ».** Sans cette case, la version `http://` du site reste accessible sans redirection.

La propagation DNS peut prendre quelques heures.
