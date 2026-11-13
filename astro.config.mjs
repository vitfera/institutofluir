import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://institutofluir.org.br',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  server: {
    allowedHosts: ['institutofluir.victor.ferreira.nom.br'],
  },
  integrations: [sitemap({ filter: page => !['/404', '/busca', '/revisao'].some(path => new URL(page).pathname.startsWith(path)) })],
  vite: {
    plugins: [tailwindcss()],
    server: { watch: { ignored: ['**/.cache/**', '**/test-results/**', '**/playwright-report/**'] } },
  },
});
