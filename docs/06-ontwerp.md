# 6. Ontwerp: richting "Koersdag"

*Besluit eigenaar, 19 december 2026. Uit drie stijlrichtingen (A Koersdag, B Dorpsfeest, C Helder) is **A · Koersdag** gekozen.*

Het idee: de site voelt als een wielerwedstrijd. Stoere, smalle koppen in hoofdletters, een donkerblauwe kop met grote foto, een finishvlag als scheiding, het programma als "startlijst". Het logo blijft ongewijzigd en is het kleurrijkste element op de pagina.

## Huisstijl in de code

Alles staat centraal in `src/styles/global.css` (CSS-variabelen). Pas daar aan, dan verandert het overal.

| Rol | Variabele | Waarde | Gebruik |
|---|---|---|---|
| Merkblauw | `--blauw` | `#145E96` | Links, accenten |
| Nacht | `--nacht` | `#0B3A5E` | Kop van de homepage, donkere kaarten, voettekst |
| Geel | `--geel` | `#FBD64A` | Hoofdknoppen, nummers, datumregel op donker |
| Groen / oranje | `--groen` / `--oranje` | `#3C9725` / `#F15C29` | Statuskleuren (gaat door / gewijzigd, afgelast), focusrand |
| Inkt | `--inkt` | `#16181B` | Tekst, tabelkop, archiefvlak |
| Grijs | `--grijs` | `#4A5563` | Secundaire tekst (contrast 7,4:1 op wit) |

**Lettertypen:** *Barlow Condensed* (700, 800) voor koppen en knoppen, *Barlow* (400–600) voor tekst. Ze staan lokaal via de npm-pakketten `@fontsource/barlow(-condensed)`, alleen de Latijnse subset. Geen verzoeken naar Google Fonts, dus geen privacyprobleem en geen cookiebanner.

**Toegankelijkheid:** contrasten voldoen aan WCAG 2.2 AA; zichtbare focusrand (oranje); "Naar de inhoud"-link; knoppen minimaal 44 px hoog; koppen schalen vloeiend mee (`clamp()`), geen horizontaal scrollen op 375 px. Het mobiele menu werkt ook zonder JavaScript (dan blijft het uitgeklapt) en sluit met Escape.

## Opbouw homepage

Elke sectie haalt zijn inhoud uit `src/content/`. Zonder code-aanpassing verandert dus:

| Sectie | Bron | Gedrag |
|---|---|---|
| Kop (held) | lopende editie | Datum en jaartal; **aftellen** ("Nog 183 dagen", bijgewerkt in de browser, verdwijnt na de dag zelf); **info-balkje** = `melding` (groen, oranje bij afgelast/gewijzigd). "Zet in je agenda" alleen bij aangekondigd/gaat door/gewijzigd |
| Vijf onderdelen | vaste tekst + foto in `index.astro` | Later eventueel links naar eigen pagina's per onderdeel |
| Doe mee! | vaste tekst in `src/components/home/DoeMee.astro`; datum en DBR-starttijd uit de editie | Oproep tot aanmelden voor Dikke Banden Race en beachvolleybal. Knop verschijnt zodra `aanmelden` in de editie een link heeft, anders "Aanmelden opent binnenkort". Alleen zichtbaar bij aangekondigd/gaat door/gewijzigd |
| Dagprogramma | `programma` van de lopende editie | Timetable met een baan per onderdeel (kleur per onderdeel); op mobiel een lijst. Eindtijd = `eindtijd`, anders "50 minuten" uit de toelichting, anders tot het volgende item in die baan. Starts binnen 5 minuten (bijv. 10:45 en 10:46) worden één blok. Leeg programma? Dan het laatste eerdere programma als voorbeeld. Banen zonder tijden: "Tijden volgen" |
| Zo was het | vaste sfeerfoto's in `src/components/home/Fotostrip.astro` | Slider met pijltjes en bolletjes (3 naast elkaar, mobiel 1); link naar het nieuwste `fotoalbum` (Pixieset) |
| Meedoen | vaste tekst | Bewoners, vrijwilligers, sponsor worden. Linken nu naar e-mail |
| Praktisch | `src/content/praktisch.yaml` + vaste kaart (OpenStreetMap) | Lege `tekst` = "Informatie volgt" |
| Veelgestelde vragen | `src/content/faq.yaml` | Uitklapbaar; leeg `antwoord` = "Antwoord volgt" |
| Met dank aan | sponsoren van de editie, anders alle actieve sponsoren | Gegroepeerd per niveau |
| Uit het archief | eerdere edities + nieuws | Jaartal linkt naar het fotoalbum, anders naar de melding |

De kaart (`src/assets/kaart-de-brink.png`) is eenmalig samengesteld uit OpenStreetMap-tegels (© OpenStreetMap-bijdragers, ODbL; de bronvermelding staat onder de kaart). Geen ingesloten kaartdienst, dus geen cookies of trackers.

**Bewaard idee (nog niet bouwen):** live-modus op de dag zelf, waarbij het lopende onderdeel in het dagprogramma wordt uitgelicht.

Verder: `/eldense-draai.ics` (agenda-afspraak, hele dag) en `SportsEvent`-gegevens (schema.org) op de homepage, beide automatisch uit de lopende editie.

## Foto's

Staan in `src/assets/fotos/` (origineel, van de huidige site, editie 2025). Astro maakt er bij de build kleinere WebP-versies van per schermbreedte. Nieuwe foto's: zet ze in die map en gebruik `<Image>` met een zinvolle `alt`.

## Uitbreiden

Nieuwe secties of pagina's volgen dezelfde bouwstenen: `.container`, `.sectie`, `.sectiekop`, `.intro`, `.knop knop--geel`, `.finishvlag`. Zulke wijzigingen vallen onder "ontwerp" en gaan dus via een PR met akkoord van de eigenaar (zie `AGENTS.md`).

Het ontwerpcanvas met alle drie de richtingen staat als privé-artifact in het Claude-account van de eigenaar.

## Pagina's (december 2026)

| Adres | Tekst uit | Wat per jaar wisselt (uit de editie) |
|---|---|---|
| `/wielerronde/` | `paginas/wielerronde.md` | datum, starttijden per klasse |
| `/dikke-banden-race/` | `paginas/dikke-banden-race.md` | datum + starttijd, aanmeldlink (`aanmelden.dikke-banden-race`) |
| `/beachvolleybal/` | `paginas/beachvolleybal.md` | datum; eigen inschrijfformulier, aan/uit met `beachvolleybal: open \| vol \| gesloten` |
| `/braderie/` | `paginas/braderie.md` | datum |
| `/sponsoren/` | `paginas/sponsoren.md` + `sponsorpakketten.yaml` | sponsoren van de editie (anders alle actieve) |
| `/bewoners/`, `/vrijwilligers/`, `/contact/`, `/privacy/` | `paginas/<naam>.md` | datum, eerste/laatste start (bewoners) |
| `/edities/`, `/edities/<jaar>/` | `edities/<jaar>.yaml` | programma, foto's (`fotoalbum`), uitslagen (`uitslagen`, alleen een link: geen namen in de repository), nieuws van dat jaar |
| `/nieuws/` | `nieuws/*.md` | |
| `/404.html` | `src/pages/404.astro` | |

Alle vaste pagina's gebruiken het sjabloon `src/components/pagina/Inhoudspagina.astro`: blauwe kop met titel, intro en foto, finishvlag, tekst met kernfeiten en een actieblok (`Oproep.astro`) ernaast. De foto van de pagina is ook de deelafbeelding (1200 x 630) voor WhatsApp en Facebook.

Menu: Wielerronde · Dikke Banden Race · Beachvolleybal · Braderie · Sponsoren · Archief; onder 1100 px klapt het in achter de menuknop. Vrijwilligers, bewoners, nieuws, contact en privacy staan in de voettekst.

Formulieren (vrijwilligers, contact, sponsor, beachvolleybal): zie `docs/07-formulieren.md`.
