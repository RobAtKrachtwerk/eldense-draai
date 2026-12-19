/**
 * Na de build: omgevingsspecifieke bestanden schrijven.
 * - Testomgeving: robots.txt die alles uitsluit.
 * - Productie: gewone robots.txt met sitemap.
 * .htaccess wordt NIET door ons beheerd op de testomgeving: daar staat de
 * wachtwoordbeveiliging van DirectAdmin in (zie .github/workflows/publiceer-test.yml).
 */
import { writeFileSync } from 'node:fs';

const isTest = process.env.PUBLIC_OMGEVING === 'test';
const site = process.env.SITE_URL ?? 'https://www.eldensedraai.nl';

const robots = isTest
  ? 'User-agent: *\nDisallow: /\n'
  : `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap-index.xml\n`;

writeFileSync(new URL('../dist/robots.txt', import.meta.url), robots);
console.log(`postbuild: robots.txt geschreven (${isTest ? 'test' : 'productie'})`);
