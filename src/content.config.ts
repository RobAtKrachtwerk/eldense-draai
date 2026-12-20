/**
 * Contentmodel van de Eldense Draai.
 *
 * Elk contentbestand wordt bij het bouwen tegen deze schema's gecontroleerd.
 * Klopt een bestand niet (bijv. een sponsor zonder logo of een programma-item
 * zonder tijd), dan faalt de build en gaat er niets live. Dat is bewust:
 * het is het vangnet voor wijzigingen door mensen én AI-agents.
 */
import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const tijd = z.string().regex(/^\d{1,2}:\d{2}$/, 'Gebruik UU:MM, bijv. 9:15');

/** Eén jaargang van het evenement: src/content/edities/2027.yaml */
const edities = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/edities' }),
  schema: z.object({
    jaar: z.number().int().min(1990).max(2100),
    datum: z.coerce.date(),
    /** Stuurt banner, aftellen, inschrijfknoppen en Google-evenementgegevens aan. */
    status: z.enum(['aangekondigd', 'gaat-door', 'gewijzigd', 'afgelast', 'afgelopen', 'niet-gehouden']),
    /** Optionele melding: het info-balkje in de kop van de homepage (bijv. "Programma volgt" of een afgelasting). */
    melding: z
      .object({
        tekst: z.string(),
        link: z.string().optional(),
      })
      .optional(),
    locatie: z.object({
      naam: z.string(),
      adres: z.string().optional(),
    }),
    programma: z
      .array(
        z.object({
          tijd,
          eindtijd: tijd.optional(),
          titel: z.string(),
          onderdeel: z.enum(['wielerronde', 'dikke-banden-race', 'beachvolleybal', 'braderie', 'feest', 'overig']),
          toelichting: z.string().optional(),
        }),
      )
      .default([]),
    fotoalbum: z.url().optional(),
    /** Link naar de uitslagen (bijv. op de KNWU- of Rijncup-site). Geen namen van deelnemers in de repository. */
    uitslagen: z.url().optional(),
    /** Aanmeldlinks (bijv. een Tally-formulier). Zonder link toont de site "Aanmelden opent binnenkort". */
    aanmelden: z
      .object({
        'dikke-banden-race': z.url().optional(),
      })
      .optional(),
    /**
     * Inschrijving beachvolleybal via het eigen formulier op /beachvolleybal/.
     * Zet op `vol` zodra er 12 teams zijn, of `gesloten` als de inschrijving dicht is.
     */
    beachvolleybal: z.enum(['open', 'vol', 'gesloten']).default('open'),
    sponsors: z.array(reference('sponsors')).default([]),
  }),
});

/** Eén sponsor per bestand: src/content/sponsors/<naam>.yaml */
const sponsors = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/sponsors' }),
  schema: ({ image }) =>
    z.object({
      naam: z.string(),
      niveau: z.enum(['hoofdsponsor', 'goud', 'zilver', 'vriend']),
      logo: image(),
      /** Beschrijving van het logo voor schermlezers; standaard "Logo van <naam>". */
      logoAlt: z.string().optional(),
      website: z.url().optional(),
      omschrijving: z.string().max(280).optional(),
      actief: z.boolean().default(true),
    }),
});

/** Nieuws en persberichten: src/content/nieuws/<jjjj-mm-dd-titel>.md */
const nieuws = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/nieuws' }),
  schema: z.object({
    titel: z.string(),
    datum: z.coerce.date(),
    samenvatting: z.string().max(200),
    type: z.enum(['nieuws', 'persbericht']).default('nieuws'),
  }),
});

/** Praktische informatie op de homepage: src/content/praktisch.yaml */
const praktisch = defineCollection({
  loader: file('./src/content/praktisch.yaml'),
  schema: z.object({
    titel: z.string(),
    /** Leeg laten = "Informatie volgt" op de site. */
    tekst: z.string().optional(),
  }),
});

/** Veelgestelde vragen: src/content/faq.yaml (volgorde = volgorde op de site) */
const faq = defineCollection({
  loader: file('./src/content/faq.yaml'),
  schema: z.object({
    vraag: z.string(),
    /** Leeg laten = "Antwoord volgt" op de site. */
    antwoord: z.string().optional(),
  }),
});

/**
 * Vaste pagina's (wielerronde, braderie, vrijwilligers, ...): src/content/paginas/<pagina>.md
 * De tekst onder de streepjes is de hoofdtekst (Markdown). Gegevens die per jaar
 * wisselen (datum, programma, aanmeldlinks) komen uit de editie, niet uit deze bestanden.
 */
const paginas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/paginas' }),
  schema: z.object({
    titel: z.string(),
    /** Korte omschrijving voor Google en bij het delen (max. 160 tekens). */
    omschrijving: z.string().max(160),
    /** Klein regeltje boven de titel, bijv. "Voor kinderen van 2 t/m 12 jaar". */
    bovenkop: z.string().optional(),
    /** Inleidende zin in de kop van de pagina. */
    intro: z.string(),
    /** Kernfeiten naast de tekst, bijv. { label: Afstand, waarde: Ruim 1,7 km per ronde }. */
    feiten: z.array(z.object({ label: z.string(), waarde: z.string() })).default([]),
  }),
});

/** Sponsorpakketten op /sponsoren/: src/content/sponsorpakketten.yaml */
const sponsorpakketten = defineCollection({
  loader: file('./src/content/sponsorpakketten.yaml'),
  schema: z.object({
    naam: z.string(),
    /** Bijv. "€ 500 per jaar". Leeg = "Prijs op aanvraag". */
    prijs: z.string().optional(),
    /** Wat de sponsor ervoor terugkrijgt. Leeg = "Details volgen". */
    voordelen: z.array(z.string()).default([]),
  }),
});

export const collections = { edities, sponsors, nieuws, praktisch, faq, paginas, sponsorpakketten };
