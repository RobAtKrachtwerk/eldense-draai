# 8. Livegang: eindcontrole, beveiliging en draaiboek

*Opgesteld 20 december 2026. Vervangt het korte draaiboek in [04-migratieplan.md §4.4](04-migratieplan.md); de rest van dat document (DNS, redirects, e-mail, planning) blijft geldig.*

Wie doet wat: **R** = de eigenaar (DirectAdmin, DNS, GitHub-instellingen, beslissingen). **C** = Claude of een andere agent (code, controles, documentatie). Een agent start de productieworkflow alleen als de eigenaar dat in de chat zegt.

---

## 8.1 Eindcontrole (december 2026)

| Onderdeel | Hoe gemeten | Uitkomst |
|---|---|---|
| **Toegankelijkheid** | axe-core 4 (WCAG 2.0/2.1/2.2 A+AA en best practices) op 17 adressen (elk soort pagina, inclusief formulieren, archief, nieuws en de 404), desktop (1280 px) en mobiel (375 px) | Eén fout: te weinig contrast in de grote "404" op de foutpagina. **Opgelost.** Verder 0 fouten. Lighthouse toegankelijkheid: 100. |
| **Snelheid** | Lighthouse 12, mobiel met gesimuleerde trage 4G, op de productie-build | Homepage 96, pagina's 99–100. Laadtijd grootste element 2,2–2,7 s (op trage 4G), geen verschuivingen (CLS 0), geen blokkerende scripts. |
| **Verbeterd voor snelheid** | | CSS staat nu in de pagina zelf (scheelt een wachtend verzoek); de twee belangrijkste lettertypen worden vooraf geladen; de grote foto's op de homepage hebben extra kleinere formaten voor telefoons. |
| **Delen (WhatsApp, Facebook e.d.)** | Meta-tags per pagina nagelopen | Elke pagina heeft een eigen titel, omschrijving en deelafbeelding van 1200×630 (de foto van die pagina, anders het peloton). Lighthouse SEO: 100. |
| **Google-evenementgegevens** | `SportsEvent` in de homepage | Uitgebreid met starttijd (eerste start uit het programma, met tijdzone), einddatum, adres met coördinaten van De Brink, drie foto's in de formaten die Google vraagt, en "gratis toegankelijk". Status wordt automatisch "afgelast" als de editie dat is. Na de livegang controleren met de [Rich Results Test](https://search.google.com/test/rich-results) (op de testsite kan Google niet kijken vanwege het wachtwoord). |
| **Best practices** | Lighthouse | 100. Geen fouten in de console. |

Opnieuw meten kan met dezelfde hulpmiddelen; vraag een agent om "de eindcontrole uit docs/08 opnieuw te draaien".

## 8.2 Beveiliging: regels voor de browser

Twee lagen, omdat de testsite de `.htaccess` van de productie niet gebruikt (daar staat het wachtwoord in):

**1. In elke pagina (werkt ook op de testsite).** Astro zet een *Content Security Policy* als `<meta>` in elke pagina (`security.csp` in `astro.config.mjs`). Die zegt: alleen scripts, stijlen, lettertypen en afbeeldingen van de eigen site, en alleen de scripts waarvan de vingerafdruk (hash) klopt. Ingevoegde scripts van buiten worden geweigerd. Formulieren mogen alleen naar de eigen site versturen. Geen ingesloten objecten. `style="..."` in de tijdtabel blijft toegestaan.

> Komt er later iets van buiten bij (bijvoorbeeld een ingesloten YouTube-video of kaart), dan moet dat domein in `astro.config.mjs` worden toegevoegd. Anders blokkeert de browser het. Dat is een technische wijziging: akkoord van de eigenaar nodig.

**2. Als header vanaf de server (alleen productie, in `public/.htaccess`).**

| Header | Wat het doet |
|---|---|
| `Strict-Transport-Security: max-age=31536000` | De browser gebruikt een jaar lang alleen https. Bewust zonder `preload` en zonder `includeSubDomains`, zodat het terug te draaien is. |
| `X-Content-Type-Options: nosniff` | Bestanden worden niet anders gelezen dan hun type zegt. |
| `X-Frame-Options` + `frame-ancestors 'self'` | Andere sites kunnen de site niet in een frame tonen (tegen *clickjacking*). |
| `Referrer-Policy: strict-origin-when-cross-origin` | Bij een link naar buiten gaat alleen het domein mee, niet de volledige URL. |
| `Permissions-Policy` | Camera, microfoon, locatie, betalen en usb staan uit. |
| `Cross-Origin-Opener-Policy: same-origin` | Een geopend venster van een andere site kan niet bij deze site. |
| `X-Powered-By` verwijderd | Verraadt de PHP-versie niet. |
| `Cache-Control` | Bestanden in `/_astro/` (vaste vingerafdruk in de naam) een jaar bewaren; HTML altijd opnieuw navragen, zodat wijzigingen direct zichtbaar zijn. |

Getest in een lokale Apache 2.4 (Docker) met deze `.htaccess`: alle headers, de cache-regels, `text/calendar` voor de agenda, de 301-redirects, 410 voor WordPress-adressen en de 404-pagina werken. VedaWeb draait LiteSpeed, dat deze Apache-regels leest. **Na de livegang controleren** met [securityheaders.com](https://securityheaders.com) en [Mozilla Observatory](https://developer.mozilla.org/en-US/observatory) (verwachting: A of hoger).

---

## 8.3 Draaiboek livegang

> **Live gegaan op zondag 20 december 2026**, eerder dan gepland (besluit eigenaar: de site wordt nu weinig bezocht). Inhoud die nog ontbreekt (sponsoren 2027, pakketten, DBR-link, parcourskaart) volgt na de livegang. Rooktest door Claude: alles in orde (zie hieronder); de formulieren test de eigenaar.

Gepland: **half maart 2027**, op een doordeweekse ochtend. Reken op een uur, waarvan ±15 minuten waarin de site wisselt.

### Twee weken vóór (T-14)

| # | Wie | Taak | Klaar? |
|---|---|---|---|
| 1 | R | **FTP-account voor de productie** aanmaken in DirectAdmin (*FTP Management*), beperkt tot `domains/eldensedraai.nl/public_html`. In GitHub (*Settings → Environments → productie*) de geheimen `FTP_LIVE_USER` en `FTP_LIVE_PASSWORD` toevoegen. `FTP_SERVER` bestaat al. *Gedaan 20-12-2026.* | ☑ |
| 2 | R | **DMARC-record** toevoegen in DirectAdmin (DNS), zie §8.4. *Gedaan 20-12-2026, gecontroleerd (ook DNSSEC in orde).* | ☑ |
| 3 | R | **Google Search Console**: domein-eigendom bevestigen via een DNS-TXT-record, zie §8.5.  *Geverifieerd op 20-12-2026.* | ☑ |
| 4 | R+C | Laatste inhoud aanleveren en invoeren: sponsoren 2027, pakketten, DBR-link, parcourskaart, bereikbaarheid. Ontbreekt iets, dan staat er netjes "volgt"; dat blokkeert de livegang niet. | ☐ |
| 5 | C | Eindcontrole §8.1 opnieuw draaien op de testsite; alle formulieren op de testsite één keer versturen. | ☐ |

### Eén week vóór (T-7)

| # | Wie | Taak | Klaar? |
|---|---|---|---|
| 6 | R | **Volledige back-up van WordPress** in DirectAdmin: *Create/Restore Backups* → alles aanvinken (bestanden, database, e-mail-instellingen) → maken. Daarnaast via *phpMyAdmin* de WordPress-database exporteren (`.sql`). | ☑ |
| 7 | R | Beide back-ups **downloaden** en op twee plekken buiten de server bewaren (eigen computer + versleutelde cloud-map). Let op: er kunnen persoonsgegevens in staan (oude formulierinzendingen, gebruikers). Niet in de repository zetten. | ☑ |
| 8 | R | Controleren dat de back-up te openen is (zip uitpakken, `.sql` is niet leeg). *Back-up gemaakt en gecontroleerd op 20-12-2026; vlak voor de livegang (stap 10) nog een verse database-export.* | ☑ |
| 9 | C | De productie-build lokaal nog eens testen met de productie-`.htaccess` in Apache (zoals in §8.2). | ☐ |

### De dag zelf

| Tijd | # | Wie | Taak | Klaar? |
|---|---|---|---|---|
| 0:00 | 10 | R | Laatste snelle database-export (phpMyAdmin), voor het geval er sinds T-7 iets veranderd is.  | ☑ |
| 0:05 | 11 | R | In DirectAdmin (*File Manager*) de map `domains/eldensedraai.nl/wordpress-archief/` maken (**naast** `public_html`, niet erin).  | ☑ |
| 0:10 | 12 | R | **Alles** uit `public_html` naar `wordpress-archief/` verplaatsen, **ook de verborgen bestanden** (`.htaccess`, `.user.ini`, enz.). Alleen de map `.well-known` (https-certificaat) laten staan. Vanaf nu toont de site even een lege pagina.  *Er stond geen map `.well-known`: VedaWeb vernieuwt het certificaat via DNS.* | ☑ |
| 0:15 | 13 | R | In GitHub: *Actions → Publiceer productie → Run workflow*, `ref` leeg laten, bij bevestiging `PUBLICEER` typen. De omgeving *productie* vraagt daarna om goedkeuring: goedkeuren. (Of: de eigenaar geeft een agent in de chat expliciet opdracht dit te starten.)  | ☑ |
| 0:20 | 14 | R+C | **Rooktest** (zie hieronder). | ☐ |
| 0:40 | 15 | R | Search Console: sitemap `https://www.eldensedraai.nl/sitemap-index.xml` indienen. | ☐ |
| 0:45 | 16 | C | Rich Results Test op de homepage; securityheaders.com; Lighthouse op de live site. Uitkomsten in deze map vastleggen. | ☐ |

**Rooktest (stap 14)**

- [x] `https://www.eldensedraai.nl/` laadt, met het slotje (geldig certificaat).
- [x] `http://eldensedraai.nl/`, `http://www.eldensedraai.nl/` en `https://eldensedraai.nl/` gaan alle drie naar `https://www.eldensedraai.nl/`.
- [x] De oude adressen werken: `/wielerronde/`, `/beachvolleybal/`, `/braderie/`, `/dikke-banden-race/`, `/vrijwilligers/`; `/fotos/` gaat naar `/edities/`; `/persbericht/` naar het nieuwsbericht.
- [x] `/wp-admin/` en `/wp-login.php` geven "410 Gone".
- [x] Een niet-bestaand adres toont de eigen 404-pagina.
- [ ] Alle vier formulieren één keer versturen (vrijwilliger, contact, sponsor, beachvolleybal; het kraamformulier is vervallen) → de mails komen binnen op info@ (geen `[TEST]` in het onderwerp) en je ziet de bedankpagina.
- [x] Op een telefoon: menu, fotoslider, veelgestelde vragen en het aftellen werken.
- [ ] Een pagina delen in WhatsApp toont foto, titel en omschrijving.
- [x] De agenda-knop downloadt een bestand dat in de agenda opent.

### Terugvalplan

Kies de kleinste stap die het probleem oplost:

1. **Een fout in de inhoud of de nieuwe site** (verkeerde tekst, kapotte pagina): de fout herstellen via een PR. Of direct een eerdere versie terugzetten: *Publiceer productie* starten met bij `ref` de laatste goede commit (zie [beheer.md](beheer.md)). Een paar minuten.
2. **Een probleem met de serverregels** (bijv. een foutmelding 500 door `.htaccess`): in de File Manager `public_html/.htaccess` hernoemen naar `.htaccess-uit`. De site werkt dan zonder redirects en headers; daarna rustig uitzoeken.
3. **De nieuwe site werkt helemaal niet en het is niet snel op te lossen**: terug naar WordPress.
   1. In `public_html` alles verwijderen behalve `.well-known`, **ook** `.eldense-draai-sync-state.json` (het bijhoudbestand van de publicatie; anders denkt de volgende publicatie dat alles er al staat).
   2. De inhoud van `wordpress-archief/` terugzetten in `public_html`.
   3. De database is niet aangeraakt, dus WordPress werkt direct weer. Een paar minuten.
   4. Let op: browsers die de nieuwe site al bezochten, onthouden een jaar dat ze https moeten gebruiken (HSTS). Dat is geen probleem, want WordPress draait ook op https.

### Na de livegang

| Wanneer | Wie | Taak | Klaar? |
|---|---|---|---|
| D+1 | R | Bericht op Facebook en Instagram: de nieuwe site staat live. | ☐ |
| D+7 | C | Search Console: 404-meldingen en indexering bekijken, ontbrekende redirects toevoegen. | ☐ |
| D+14 | R | DMARC-rapporten bekijken (komen binnen op info@). Alles in orde, dan later naar `p=quarantine`. | ☐ |
| D+30 | R | **WordPress opruimen**: de map `wordpress-archief/`, de WordPress-database en de databasegebruiker in DirectAdmin verwijderen. Een oude WordPress die nog op de server staat, kan nog worden aangevallen. De back-up van T-7 buiten de server blijft bewaard. | ☐ |
| D+30 | R | Oude FTP-accounts en WordPress-gerelateerde wachtwoorden die niet meer nodig zijn, verwijderen. | ☐ |
| 1 mei 2027 | R+C | **Bevriezing**: tot na het evenement alleen inhoud, geen technische wijzigingen (§4.7). | ☐ |
| Na een jaar | R | De back-up van WordPress verwijderen, als niemand er meer om heeft gevraagd (persoonsgegevens niet langer bewaren dan nodig). | ☐ |

---

## 8.4 Zo voeg je het DMARC-record toe

DMARC vertelt andere mailservers wat ze moeten doen met mail die zich voordoet als @eldensedraai.nl maar niet van jullie server komt. Met `p=none` verandert er nog niets aan de bezorging: je krijgt alleen rapporten. Het is dus veilig.

1. Log in op DirectAdmin en kies **DNS Management** (bij *Account Manager*) voor eldensedraai.nl.
2. Controleer eerst of er al een regel met naam `_dmarc` staat. Zo ja: niets toevoegen, laat het weten.
3. Klik op **Add Record** en vul in:
   - **Type**: `TXT`
   - **Name**: `_dmarc` (zonder het domein erachter; DirectAdmin vult dat zelf aan)
   - **Value**: `v=DMARC1; p=none; rua=mailto:info@eldensedraai.nl` (zonder aanhalingstekens; zet DirectAdmin ze er zelf omheen, dan is dat goed)
   - **TTL**: standaard laten staan
4. Opslaan. Na een uur kan een agent controleren of het record zichtbaar is.

Vanaf dan komen er af en toe (meestal dagelijks) rapporten binnen op info@ van bijvoorbeeld Google en Microsoft, als zip-bijlage. Die hoef je niet te lezen; na een paar weken kijken we samen of er iets vreemds in staat en zetten we `p=none` eventueel strenger.

## 8.5 Zo bevestig je het domein in Google Search Console

1. Ga naar [search.google.com/search-console](https://search.google.com/search-console) en log in met het Google-account van de stichting (niet een privé-account, zodat het bij de stichting blijft).
2. Kies **Property toevoegen** → links **Domein** → vul `eldensedraai.nl` in (zonder www of https) → **Doorgaan**.
3. Google toont een TXT-record dat begint met `google-site-verification=…`. Kopieer die hele tekst. Laat dit venster open.
4. In DirectAdmin, **DNS Management** → **Add Record**:
   - **Type**: `TXT`
   - **Name**: leeg laten, of `@`, of `eldensedraai.nl.` (wat DirectAdmin voor het hoofddomein gebruikt; de bestaande SPF-regel `v=spf1 …` laat zien welke naam het hoofddomein heeft: gebruik dezelfde)
   - **Value**: de gekopieerde tekst `google-site-verification=…`
5. Opslaan, en in Search Console op **Verifiëren** klikken. Lukt het niet meteen, dan na een uur nog eens proberen (DNS heeft soms tijd nodig).
6. Het TXT-record laten staan: zonder dat record vervalt de verificatie.

Dit kan nu al: de oude WordPress-site wordt dan ook al gemeten, zodat we na de livegang kunnen vergelijken. De sitemap dien je pas in na de livegang (stap 15).
