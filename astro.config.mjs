import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// SUSS DBAC alumni association website — static output, canonical domain sussdba.org
export default defineConfig({
  site: 'https://sussdba.org',
  output: 'static',
  integrations: [sitemap({ filter: (page) => !page.includes('/admin/') })],
  vite: {
    plugins: [tailwindcss()],
  },
});
