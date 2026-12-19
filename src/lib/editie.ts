import { getCollection, type CollectionEntry } from 'astro:content';

type Editie = CollectionEntry<'edities'>;
export type Status = Editie['data']['status'];

/** Alle edities, nieuwste eerst. */
export async function alleEdities(): Promise<Editie[]> {
  const edities = await getCollection('edities');
  if (edities.length === 0) throw new Error('Geen edities gevonden in src/content/edities');
  return edities.sort((a, b) => b.data.jaar - a.data.jaar);
}

/** De lopende editie = de editie met het hoogste jaartal. */
export async function huidigeEditie(): Promise<Editie> {
  return (await alleEdities())[0];
}

/**
 * Het programma om te tonen: dat van de lopende editie, of (zolang dat nog
 * leeg is) het meest recente eerdere programma ter illustratie.
 */
export async function programmaOmTeTonen() {
  const [huidig, ...eerder] = await alleEdities();
  if (huidig.data.programma.length > 0) return { editie: huidig, voorbeeld: false };
  const vorige = eerder.find((e) => e.data.programma.length > 0);
  return vorige ? { editie: vorige, voorbeeld: true } : undefined;
}

/** Tekst en kleur van het statuslabel op de homepage. */
export const statusLabel: Record<Status, { tekst: string; kleur: string }> = {
  aangekondigd: { tekst: 'Aangekondigd', kleur: 'var(--geel)' },
  'gaat-door': { tekst: 'Gaat door', kleur: 'var(--groen)' },
  gewijzigd: { tekst: 'Gewijzigd', kleur: 'var(--oranje)' },
  afgelast: { tekst: 'Afgelast', kleur: 'var(--oranje)' },
  afgelopen: { tekst: 'Afgelopen · tot volgend jaar', kleur: 'var(--nevel)' },
  'niet-gehouden': { tekst: 'Dit jaar geen editie', kleur: 'var(--nevel)' },
};

/** Heeft een agenda-afspraak nog zin bij deze status? */
export const agendaZinvol = (status: Status) =>
  status === 'aangekondigd' || status === 'gaat-door' || status === 'gewijzigd';

const datumFormaat = new Intl.DateTimeFormat('nl-NL', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Amsterdam',
});

export const formatDatum = (d: Date) => datumFormaat.format(d);

/** "2027-06-20" voor datetime-attributen en agenda's. */
export const isoDatum = (d: Date) => d.toISOString().slice(0, 10);
