// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL bepaalt de basis-URL. Lokaal en in productie: www.eldensedraai.nl.
// De testomgeving zet SITE_URL=https://test.eldensedraai.nl (zie .github/workflows).
const site = process.env.SITE_URL ?? 'https://www.eldensedraai.nl';

export default defineConfig({
  site,
  // Bestaande WordPress-URL's eindigen op een slash (/wielerronde/). Zo houden we ze gelijk.
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (pagina) => !pagina.includes('/bedankt/') })],
});
