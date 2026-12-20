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
  // CSS direct in de pagina: scheelt een blokkerend verzoek (de CSS is klein).
  build: { format: 'directory', inlineStylesheets: 'always' },
  // Content Security Policy: Astro zet per pagina een <meta> met vingerafdrukken (hashes) van alle
  // eigen scripts en stijlen. Alles van buiten wordt geweigerd. Zie docs/08-livegang.md.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "form-action 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        'upgrade-insecure-requests',
      ],
      // style="..." in de tijdtabel (rij- en kolomposities) moet mogen.
      styleDirective: { resources: [{ resource: "'unsafe-inline'", kind: 'attribute' }] },
    },
  },
  integrations: [sitemap({ filter: (pagina) => !pagina.includes('/bedankt/') })],
});
