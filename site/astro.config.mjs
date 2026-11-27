import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { houseDefaults } from '@robyrew/web-config/astro';

// GitHub Pages: the v1 JSON feeds at their old paths, a landing page that sends people to the
// website, and redirects from the old library pages (/probes/, /api/, /release/?id=).
export default defineConfig({
  ...houseDefaults,
  site: 'https://robyrew.github.io',
  base: '/spotify-versions-history',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
  },
});
