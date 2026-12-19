import { getCollection } from 'astro:content';

/** De lopende editie = de editie met het hoogste jaartal. */
export async function huidigeEditie() {
  const edities = await getCollection('edities');
  if (edities.length === 0) throw new Error('Geen edities gevonden in src/content/edities');
  return edities.sort((a, b) => b.data.jaar - a.data.jaar)[0];
}

const datumFormaat = new Intl.DateTimeFormat('nl-NL', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Amsterdam',
});

export const formatDatum = (d: Date) => datumFormaat.format(d);
