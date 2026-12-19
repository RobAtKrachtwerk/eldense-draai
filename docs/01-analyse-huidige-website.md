# 1. Analyse huidige website eldensedraai.nl

*Peildatum: 19 december 2026. Bron: de live site, de openbare WordPress REST API, DNS/WHOIS en de HTTP-headers.*

## 1.0 Storing december 2026

Tijdens de analyse (19-12-2026) lag de huidige WordPress-site grotendeels plat door een fout in een thema-bestand. De eigenaar heeft dit dezelfde dag hersteld. De details en de vervolgacties staan in een privédocument buiten de openbare repository (`docs/prive/`, niet in Git). Dit voorval is een sterk argument voor de migratie: één kapot PHP-bestand brengt de hele site om, zonder dat iemand een melding krijgt.

## 1.1 Techniek (huidige stack)

| Onderdeel | Bevinding |
|---|---|
| CMS | WordPress 7.2 |
| Thema | Twenty Nineteen (alleen als drager, het ontwerp zit in Elementor) |
| Page builder | Elementor 4.4.3 + **Elementor Pro** (betaalde licentie), add-on *Countdown Timer for Elementor* |
| Overige plug-ins (zichtbaar) | Contact Form 7 (niet zichtbaar in gebruik) en enkele beveiligings- en AI-plug-ins |
| Hosting | VedaWeb B.V. (NL), gedeelde LiteSpeed-server met DirectAdmin |
| Domein | Geregistreerd bij RegistrarHub (reseller), sinds 2005, **DNSSEC aan** |
| DNS | Nameservers `ns1/ns2.veda.nu` (bij de hoster) |
| E-mail | **Op dezelfde hostingserver.** MX `spamfilter.vedaweb.nl`, SPF aanwezig, DKIM (selector `x`), **geen DMARC** |
| SSL | Let's Encrypt, geldig |
| Content-omvang | **8 pagina's**, 0 blogberichten, **564 mediabestanden** (veel ongebruikt) |

**Configuratiefouten die nu al zichtbaar zijn:**
- De WordPress-*siteurl* staat op `http://`, de home op `https://`. Gevolg: mixed-content-fouten, waardoor de browser een deel van de Elementor-CSS en lettertypen blokkeert.
- Er worden **8 lettertypefamilies** geladen (League Gothic, Inter, Poppins, Fjalla One, Roboto, League Spartan, Montserrat, Cormorant Garamond), deels ook via Google Fonts. Dat is traag, inconsistent en AVG-gevoelig.
- Er zijn beveiligingsverbeteringen mogelijk aan de huidige installatie (details: privédocument).
- Een 404 geeft een 500-fout. Slecht voor SEO en voor bezoekers.

## 1.2 Structuur en navigatie

Hoofdmenu (off-canvas/hamburger, op elke pagina):

```
Logo → Home
├── Wielerronde            → /#wielerronde        (anker op de home)
├── Beachvolleybal         → /#beachvolleybal     (anker op de home)
├── Dikke Banden Race      → /dikke-banden-race   (eigen pagina)
├── Alle activiteiten      → /#alle-activiteiten  (anker op de home)
├── Foto's                 → /#fotos              (anker op de home)
├── Contact                → /#contact            ⚠ anker bestaat niet
└── Facebook · Instagram
```

Pagina's buiten het menu: `/wielerronde/`, `/beachvolleybal/`, `/braderie/`, `/fotos/`, `/vrijwilligers/` en `/persbericht/`, alleen bereikbaar via knoppen of de melding bovenaan.

**Observaties:**
- Er zijn **twee generaties ontwerp** naast elkaar. De oudere pagina's (wielerronde, beachvolleybal, braderie, foto's) hebben een eigen header met "Terug naar home". De nieuwere (home, Dikke Banden Race, vrijwilligers, persbericht) gebruiken een glazen navbar met off-canvas-menu.
- Het menu verwijst grotendeels naar ankers op één lange homepage, terwijl er ook losse pagina's over hetzelfde onderwerp bestaan (*Wielerronde* op de home én op `/wielerronde/`). Dat is dubbele content met verschillende teksten.
- Er is geen footer met contactgegevens, KvK/ANBI, privacyverklaring of sponsorinformatie.

## 1.3 Content-inventaris

| Pagina | Inhoud | Laatst gewijzigd | Staat |
|---|---|---|---|
| **Home** | Hero + aftellen, melding "afgelast", introductie, wielerronde + programma 2026, activiteiten (beachvolleybal, braderie, DBR, kinderspel, feest, food), foto-carrousels 2019–2025, locatie (Google Maps), **±55 sponsorlogo's** | 19-06-2026 | Mengt de afgelasting van 2026 met teksten uit 2025 ("zondag 15 juni", "Team Visma Dikke Banden Race") |
| **Wielerronde** | Achtergrond Ronde van Elden, Bugter-broers, programma 2026, Grote Prijs Leo Peelen, Rijncup, ALS-donatielink | 19-06-2026 | Inhoudelijk het rijkst |
| **Dikke Banden Race** | Uitleg voor ouders, inschrijving via Ready2Race | 19-06-2026 | Actueel, typfout "Scrhijf" |
| **Beachvolleybal** | Inschrijfvoorwaarden (€25/team, max. 12 teams, Tikkie), Google Form (iframe) | 20-05-2025 | Verouderd |
| **Braderie** | Korte tekst, "kraam huren? mail info@" | 20-05-2023 | Verouderd |
| **Foto's** | 4 jaargangen, links naar Pixieset en Google Drive | 19-06-2024 | Mist 2025 (die staat wel op de home) |
| **Vrijwilligers** | Wervingstekst, taken, wat je ervoor terugkrijgt, aanmelden via e-mail | 11-05-2026 | Goed, maar aanmelden alleen per mail |
| **Persbericht** | Afgelasting 2026 + verplaatsing naar Papendal | 19-06-2026 | Actueel (voor 2026) |

**Conclusie:** de hoeveelheid content is klein (±8 pagina's, ±5.000 woorden). Migreren is dus vooral een **herstructurering**. Het technische exportwerk is beperkt. De waarde zit in de teksten over de wielerronde, de fotoarchieven, de sponsorlijst en de URL's.

## 1.4 Formulieren, inschrijvingen en externe integraties

| Functie | Huidige oplossing | Opmerking |
|---|---|---|
| Inschrijving beachvolleybal | **Google Forms** (iframe + fallbacklink), betaling via **Tikkie** achteraf | Handmatig werk, iframe is traag en slecht toegankelijk |
| Inschrijving Dikke Banden Race | **Ready2Race** (extern platform) | Behouden, zo werkt Ready2Race |
| Inschrijving wielerronde | Ter plekke in het Dorpshuis, KNWU-wedstrijd | Alleen informatie nodig |
| Braderie-kraam huren | "Mail naar info@" + dode knop (`href="#"`) | Kandidaat voor een eenvoudig aanvraagformulier |
| Vrijwilligers | "Mail naar info@" | Kandidaat voor een aanmeldformulier |
| Contact | Menu-item verwijst naar een niet-bestaand anker | Kapot |
| Foto's | **Pixieset** (2023–2025) en **Google Drive** (2019, 2022) | Pixieset behouden, Drive-links zijn kwetsbaar (rechten) |
| Kaart | Google Maps-embed | Laadt Google-cookies, liever klik-om-te-laden of een statische kaart |
| Social | Facebook, Instagram (links) | Behouden |
| Partners | Rijncup-klassement, ALS-donatie, KNWU | Links |
| Contact Form 7 | Geïnstalleerd, nergens in gebruik gezien | Overbodig |
| Analytics | **Geen** (geen GA, Matomo of iets anders) | Je hebt nu geen idee hoeveel bezoekers er komen |

## 1.5 Doelgroepen en hun behoeften

| Doelgroep | Wat ze zoeken | Wat nu ontbreekt |
|---|---|---|
| **Bezoekers/dorpsbewoners en gezinnen** | Datum, gaat het door, programma, locatie, wegafsluitingen, parkeren | Duidelijke "wanneer/waar/gaat het door"-status, programma per tijdstip, info over afzettingen |
| **Wielrenners (KNWU-licentie)** | Programma per klasse, starttijden, inschrijving, parcours, uitslagen, Rijncup | Parcourskaart, uitslagen, praktische info (kleedruimte, nummers) |
| **Ouders (Dikke Banden Race)** | Leeftijden, fiets-eisen, tijd, inschrijven | Op orde, wel verspreid over twee teksten |
| **Beachvolleybalteams** | Voorwaarden, aantal plekken vrij, inschrijven, betalen | Teller "nog X plekken", direct betalen |
| **Standhouders braderie** | Kosten, afmetingen, aanvraag | Alles, behalve een mailadres |
| **Sponsoren (huidig en potentieel)** | Zichtbaarheid, sponsorpakketten, contact | Sponsorpakketten, links naar sponsorsites, alt-teksten, "sponsor worden"-pagina |
| **Vrijwilligers** | Taken, tijden, aanmelden | Aanmeldformulier |
| **Pers en gemeente** | Persberichten, contactpersoon, logo's | Perspagina/archief, downloadbaar logo |
| **Bestuur/organisatie (jij)** | Snel aanpassen, afgelasting melden, jaar omzetten | Een "seizoenswissel" zonder elke pagina na te lopen |

## 1.6 Huisstijl en visuele identiteit

- **Logo:** speels en kleurrijk ("De ELDENSE Draai"), wit, blauw en geel met oranje en groen. Sterk en herkenbaar. Behouden en als **SVG** laten (na)tekenen.
- **Kleurenpalet** (uit de Elementor-kit):

  | Kleur | Hex | Gebruik |
  |---|---|---|
  | Blauw | `#145E96` | primair |
  | Groen | `#3C9725` | knoppen/iconen |
  | Geel | `#FBD64A` | accent |
  | Oranje | `#F15C29` | accent/links |
  | Antraciet | `#262626` | tekst |

  Er staan nog ongebruikte Elementor-standaardkleuren in de kit (`#6EC1E4`, `#61CE70`).
- **Typografie:** League Gothic (koppen, hoog en smal, sportief) + Inter (lopende tekst). Een goede combinatie. De zes andere fonts kunnen weg.
- **Beeld:** sterke eigen wielerfotografie (DSC-reeks 2019–2025). Dat is het belangrijkste visuele kapitaal.
- **Stijl:** "glassmorphism"-pillen (half-transparante knoppen met blur) over foto's. Modern, maar het geeft contrastproblemen.

## 1.7 UX/UI, toegankelijkheid, SEO en performance

**UX/UI**
- Lange one-pager, waarbij menu-ankers en losse pagina's door elkaar lopen.
- Dode knoppen (`href="#"` bij "Kraam huren?" en "Inschrijven") en een kapotte "Contact"-link.
- Tegenstrijdige informatie op één pagina (15 juni 2025 en 21 juni 2026, "afgelast" en "wat mag je niet missen").
- Het programma staat dubbel in de HTML (aparte desktop- en mobielversie).
- Geen duidelijke primaire call-to-action per doelgroep.

**Toegankelijkheid (WCAG 2.2)**
- ±60 afbeeldingen (sponsorlogo's, foto's) **zonder alt-tekst**.
- Foto's-pagina zonder `<h1>`. Koppenstructuur wordt gebruikt voor opmaak in plaats van structuur.
- Witte tekst op foto's en glas-effecten: contrast niet gegarandeerd.
- Linkteksten als "hier" en "Klik hier".
- Iframe (Google Form) zonder titel. Off-canvas-menu afhankelijk van JavaScript.

**SEO**
- Geen meta-descriptions, geen Open Graph/social-previews (gedeelde links tonen geen beeld).
- Geen gestructureerde data (`schema.org/Event`, juist voor een evenement waardevol: Google toont datum en locatie in de zoekresultaten).
- Titels zijn generiek ("Stichting Eldense Draai").
- 404 → 500, mixed content, verouderde datums, dubbele content (wielerronde-teksten).
- Wel aanwezig: een sitemap (WordPress-standaard), `lang="nl-NL"`, nette URL's. De **bestaande URL's zijn kort en goed** en kunnen allemaal behouden blijven.

**Performance** (gemeten op de enige werkende pagina, `/fotos/`)
- 59 requests, ±1 MB, jQuery + Elementor-runtime + Font Awesome (2 × ±80 KB fonts voor een paar iconen).
- Origineel geüploade foto's van 200–770 KB worden in de lightbox en de links gebruikt.
- Op de homepage worden ±60 afbeeldingen geladen, waarvan geen enkele in de content zelf als lazy gemarkeerd is.
- De server is snel (TTFB ±170 ms), het probleem zit in de opbouw van de pagina.

## 1.8 Behouden, verbeteren, verwijderen

| Behouden | Verbeteren | Verwijderen |
|---|---|---|
| Alle bestaande URL's (`/wielerronde/` enz.) | Eén duidelijke evenementstatus (aangekondigd / gaat door / afgelast / afgelopen) die de hele site aanstuurt | Elementor, Elementor Pro, Countdown-plugin, Contact Form 7, MCP-plug-ins |
| Logo, kleuren, League Gothic + Inter | Programma als data (één bron, nette tabel/tijdlijn, ook in agenda te zetten) | 6 overbodige lettertypen, Font Awesome |
| Teksten over wielerronde/Bugter/Leo Peelen | Sponsoren als data (naam, logo, link, niveau, jaar), met alt-teksten | Dubbele desktop/mobiel-blokken |
| Pixieset-fotoarchief, Ready2Race | Foto-overzicht per jaargang (archief) | Ongebruikte media (een groot deel van de 564) |
| Persbericht 2026 (als archief) | Formulieren voor kraam, vrijwilliger en contact | Google Maps-embed met cookies (vervangen) |
| Social-links | Beachvolleybal: plekken-teller, eventueel betalen | `/author/…`, `/feed/`-routes (redirect) |
| | SEO: meta, OG-beelden, Event-schema | |
| | Footer: contact, KvK/ANBI, privacy, sponsors | |
