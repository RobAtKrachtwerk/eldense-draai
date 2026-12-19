/**
 * Agenda-afspraak (iCalendar) voor de lopende editie: /eldense-draai.ics
 * Hele-dag-afspraak, zodat er geen tijdzoneproblemen zijn.
 */
import type { APIRoute } from 'astro';
import { huidigeEditie } from '../lib/editie';

const ics = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const datumIcs = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');

export const GET: APIRoute = async ({ site }) => {
  const editie = await huidigeEditie();
  const { jaar, datum, locatie } = editie.data;
  const volgendeDag = new Date(datum.getTime() + 24 * 60 * 60 * 1000);
  const url = new URL('/', site).href;

  const regels = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Stichting De Eldense Draai//Website//NL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:eldense-draai-${jaar}@eldensedraai.nl`,
    `DTSTAMP:${datumIcs(new Date())}T000000Z`,
    `DTSTART;VALUE=DATE:${datumIcs(datum)}`,
    `DTEND;VALUE=DATE:${datumIcs(volgendeDag)}`,
    `SUMMARY:${ics(`De Eldense Draai ${jaar}`)}`,
    `LOCATION:${ics(`${locatie.naam}, Arnhem`)}`,
    `DESCRIPTION:${ics(`Sportief dorpsfeest op Vaderdag: wielerronde, Dikke Banden Race, beachvolleybal, braderie en feest.\nProgramma: ${url}`)}`,
    `URL:${url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return new Response(regels.join('\r\n') + '\r\n', {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
