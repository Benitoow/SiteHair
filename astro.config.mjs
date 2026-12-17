// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://auxptitsoinscoiffure.fr',
  // « file » produit /galerie.html et /mentions-legales.html :
  // les mêmes adresses que l'ancien site, donc aucun lien ni référencement perdu.
  build: { format: 'file' },
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  integrations: [
    // Îles React pour les composants 21st.dev / shadcn (src/components/ui).
    react(),
    sitemap({
      // Seule la page 404 reste hors indexation.
      filter: (page) => !page.includes('404'),
      // Mêmes adresses que les balises canonical (/galerie.html), et date du dernier build.
      serialize(item) {
        if (!item.url.endsWith('/') && !item.url.endsWith('.html')) item.url += '.html';
        item.lastmod = new Date().toISOString();
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
