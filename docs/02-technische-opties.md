# 2. Onderzoek technische mogelijkheden

*Feiten gecontroleerd op 19-12-2026 in officiële documentatie en prijspagina's. "(niet geverifieerd)" betekent dat ik het niet in een primaire bron heb kunnen bevestigen.*

## 2.1 Wat de site echt nodig heeft

Voor de keuze tellen de eisen, niet wat populair is:

| Eis | Concreet voor de Eldense Draai |
|---|---|
| Omvang | ±8–15 pagina's, één evenement per jaar, ±55 sponsoren, programma, nieuws/persberichten, foto-archief per jaar |
| Dynamiek | Laag. Piek in april–juni, daarbuiten weinig wijzigingen. Op de evenementdag moet een snelle "afgelast/gewijzigd"-melding kunnen |
| Interactie | Een paar formulieren (contact, vrijwilliger, kraam, beachvolleybal). Externe inschrijving via Ready2Race |
| Bezoekers | Regionaal, piek rond het evenement. Een paar duizend bezoekers per jaar (schatting, er is nu geen meting) |
| Beheer | Eén hoofdbeheerder (jij) + Claude, eventueel een tweede redacteur |
| Budget | Zo dicht mogelijk bij €0 aan structurele kosten |

**Conclusie:** er is **geen database, geen login voor bezoekers en geen server-side logica per pagina** nodig. Dat maakt een **statische site** (vooraf gebouwde HTML) de natuurlijke keuze. Die is het snelst, het veiligst (er draait niets om te hacken), vrijwel gratis te hosten en ideaal voor Claude om te beheren: alles is tekst in Git. De paar formulieren lossen we op met één kleine serverless functie of een externe formulierdienst.

## 2.2 Architectuuropties vergeleken

| | **A. WordPress repareren en opschonen** | **B. Website-bouwer (Wix/Squarespace/Webflow)** | **C. Statische site + Git + edge-hosting** ✅ | **D. Headless CMS / maatwerk-app** |
|---|---|---|---|---|
| Wat | Schoon thema, Elementor eruit of houden, managed WP-hosting | Abonnement op een gesloten platform | Astro-site in GitHub, automatische build en hosting op Cloudflare | Bijvoorbeeld Next.js + Payload/Strapi + database |
| Stabiliteit | Matig: plug-in-conflicten, PHP-updates (het huidige probleem) | Goed | **Zeer goed**: een kapotte build gaat niet live | Goed, wel complex |
| Veiligheid | Zwakst: groot aanvalsoppervlak | Goed (platform) | **Best**: geen server, geen database, geen admin-login | Gemiddeld |
| Onderhoud | Wekelijks updates | Laag | **Laag** (maandelijkse dependency-PR's) | Hoog |
| Structurele kosten | Hosting + Elementor Pro-licentie | ±€15–30/maand (indicatie, niet geverifieerd) | **€0** hosting (+ domein) | Hosting + database |
| Eigenaarschap code/data | Ja, maar opgesloten in Elementor-data | **Nee**, lock-in | **Volledig**: platte bestanden in Git | Ja |
| Beheer door Claude | Lastig (via API/MCP, foutgevoelig, geen preview/versiebeheer) | Slecht (geen API voor ontwerp) | **Uitstekend**: lezen, wijzigen, testen, previewen, terugdraaien | Goed, maar veel meer code |
| Beheer door niet-technici | Goed (WP-admin) | Zeer goed | Via Claude, of optioneel een Git-CMS | Goed |
| Past bij de wens "zelfstandig vanuit Claude" | ✗ | ✗ | **✓** | ~ |

**Waarom niet A?** Herstellen kan, en moet ook op korte termijn (de site ligt plat). Maar het lost je kernprobleem niet op: WordPress + page builder blijft een systeem dat onderhoud vraagt, waar fouten direct live staan en waar Claude alleen via een omweg in werkt.
**Waarom niet B?** Je zou de broncode en controle uit handen geven, en Claude kan er niet in werken.
**Waarom niet D?** Je betaalt complexiteit voor functionaliteit die je niet nodig hebt.

## 2.3 Static site generator: welk framework?

| | **Astro** ✅ | Eleventy (11ty) | Hugo | Next.js (static export) | Handgeschreven HTML |
|---|---|---|---|---|---|
| Versie/status | 7.5.2 (dec 2026), actief. Sinds jan 2026 eigendom van Cloudflare, blijft MIT-open source en host-onafhankelijk | 3.1.8 stabiel, maar het project wordt omgedoopt tot "Build Awesome" (Font Awesome), nieuwe pakketnaam nog alpha | 0.172, één Go-binary, nog steeds pre-1.0 | 16.5 | – |
| Componenten | Ja (`.astro`, zonder JS naar de browser tenzij nodig) | Templates (Nunjucks/Liquid/WebC) | Go-templates (lastig leesbaar) | React (JS-zwaar) | Nee, veel duplicatie |
| Gevalideerde content | **Content collections met schema's**: een sponsor zonder logo of een programma-item zonder tijd breekt de build | Zelf bouwen | Beperkt | Zelf bouwen | Nee |
| Afbeeldingsoptimalisatie | Ingebouwd (`astro:assets`, AVIF/WebP, formaten) | Plug-in | Ingebouwd | Uitgeschakeld bij static export | Handmatig |
| Redirects | `_redirects`/config | Via host | Via host | **Niet** bij static export | Via host |
| Leercurve voor een volgende ontwikkelaar | Laag (HTML + een beetje JS) | Laag | Gemiddeld | Hoog | Laagst, maar slecht schaalbaar |
| Risico | Concentratie bij Cloudflare (gemitigeerd: output is gewone HTML die overal kan draaien) | Rebranding-onzekerheid | Pre-1.0, niche-templatetaal | Overkill, snelle major-versies | Onderhoudbaarheid |

**Advies: Astro.** Het belangrijkste argument is niet de populariteit, maar de **schema-gevalideerde content collections**. Die vormen een vangnet als Claude (of een vrijwilliger) content wijzigt: fouten worden gevonden voordat ze live staan. Daarnaast is de output pure HTML/CSS met nul of minimaal JavaScript, en blijft de code goed leesbaar voor een menselijke opvolger. **Eleventy** is een volwaardig alternatief met nog minder "magie", maar de lopende rebranding is een onzekerheid die ik nu niet zou kiezen.

## 2.4 Hosting

| | **Cloudflare Workers (static assets)** ✅ | Cloudflare Pages | Netlify Free | Vercel Hobby | GitHub Pages | VedaWeb (huidig) |
|---|---|---|---|---|---|---|
| Kosten | €0. Statische requests gratis en onbeperkt | €0 | €0 (300 credits/maand) | €0 | €0 | Huidig pakket |
| Builds | 3.000 buildminuten/maand | 500 builds/maand | **±20 productiedeploys/maand** (15 credits per deploy) | ruim | via Actions | handmatig/FTP |
| Preview per branch/PR | ✓ eigen URL | ✓ | ✓ (gratis) | ✓ | ✗ | ✗ |
| Rollback | ✓ (laatste 100 versies, 30 dagen) | ✓ | ✓ | ✓ | via git | ✗ |
| Redirects/headers | ✓ `_redirects`, `_headers` | ✓ | ✓ | ✓ | ✗ | `.htaccess` |
| Formulieren/functies | Workers (100k req/dag gratis), Turnstile, e-mail naar eigen inbox (beta) | Functions | Netlify Forms (gratis, onbeperkt) | Functions | ✗ | PHP |
| Gebruik door stichting toegestaan | ✓ | ✓ | ✓ | **✗ alleen persoonlijk/niet-commercieel** | ✓ (geen e-commerce) | ✓ |
| Status | **Door Cloudflare aanbevolen voor nieuwe sites** | Ondersteund, niet meer de aanbevolen route | Actief | – | – | – |
| Eigen domein op de apex | Vereist DNS bij Cloudflare | Idem | Via A-record, DNS kan blijven | – | Via A-record | – |

**Advies: Cloudflare Workers met static assets**, gekoppeld aan GitHub (Workers Builds). Daarmee heb je in één gratis account: hosting, previews, rollback, DNS, DNSSEC, formulierfunctie + spambescherming (Turnstile), cookieloze analytics en e-mail-routing. Je zit zo bij weinig partijen: GitHub + Cloudflare + domeinregistrar.

**Tweede keus: Netlify.** Dat is ook prima, en een voordeel is dat de DNS bij VedaWeb kan blijven. Maar het credit-model beperkt het aantal productiedeploys (±20/maand). Met "Claude past even iets aan" loop je daar in april–juni tegenaan, en dat is precies de periode waarin het niet mag knellen.

**Belangrijke consequentie:** bij Cloudflare moet de DNS van eldensedraai.nl naar Cloudflare verhuizen (zie hoofdstuk 4). Dat is goed te doen, maar vraagt zorg vanwege e-mail en DNSSEC.

### 2.4.1 Besluit 19-12-2026: de site blijft bij VedaWeb ✅

De eigenaar kiest ervoor de website bij VedaWeb te laten hosten. Dat kan prima. Een statische site is gewoon een map met HTML-, CSS- en afbeeldingsbestanden, en die draait op elke webhost. Wat er verandert ten opzichte van het Cloudflare-advies:

| Onderdeel | Uitwerking bij VedaWeb |
|---|---|
| Bouwen | **GitHub Actions** bouwt de site bij elke wijziging (gratis) |
| Publiceren | GitHub Actions uploadt de gebouwde bestanden naar VedaWeb. Bij voorkeur via **SSH/rsync**, anders via **SFTP/FTPS**. De inloggegevens staan versleuteld in GitHub Secrets. Claude ziet ze niet |
| Testomgeving | Subdomein **`test.eldensedraai.nl`** bij VedaWeb, afgeschermd met een wachtwoord. Elke wijziging komt eerst daar te staan |
| Livegang | De WordPress-bestanden in `public_html` vervangen door de nieuwe site. **Geen DNS-wijziging, de e-mail blijft onaangeroerd** |
| Terugdraaien | Een eerdere versie opnieuw publiceren met één klik in GitHub (workflow "publiceer versie X"). Met SSH kan dat zelfs atomair (een map wisselen) |
| Formulieren | Eén klein, zelfgeschreven **PHP-bestand** op VedaWeb (geen framework, geen plug-in), met spambescherming (honeypot + Cloudflare Turnstile-widget, dat werkt ook zonder Cloudflare-hosting) en mail via de eigen mailserver. Dat is zelfs eenvoudiger dan de Cloudflare-variant |
| Analytics | Cookieloos (Cloudflare Web Analytics werkt los van de hosting, of GoatCounter/Umami) |
| DNSSEC/DNS | Blijft bij VedaWeb, er verandert niets |

**Wat je hiermee inlevert ten opzichte van Cloudflare:** één testomgeving in plaats van een preview per wijziging, geen wereldwijd CDN (voor een regionaal publiek is dat niet nodig), en de hosting blijft een betaald pakket. **Wat je wint:** geen DNS-verhuizing, één partij voor web en mail, en een eenvoudigere migratie.

**Vastgesteld 19-12-2026:**
- PHP 8.3.
- Het subdomein `test.eldensedraai.nl` bestaat en de DNS wijst naar de server. Het SSL-certificaat dekt `test.` nog niet. Dat los je op in DirectAdmin → *SSL Certificates* → Let's Encrypt, met `test.eldensedraai.nl` aangevinkt.
- **Geen SSH.** Poort 22 is dicht, en 2222 is het DirectAdmin-panel.
- **FTPS werkt**: poort 21 met TLS en een geldig certificaat.

**Publicatiemethode daarom:** GitHub Actions uploadt via **FTPS**, en synchroniseert alleen de gewijzigde bestanden (met een state-bestand). We gebruiken twee aparte FTP-accounts, die je in DirectAdmin → *FTP Management* aanmaakt:
- `deploy-test`, met alleen toegang tot de map van het testsubdomein;
- `deploy-live`, met alleen toegang tot `public_html`.

Die gegevens voer jij in als GitHub Secrets. Zonder SSH is publiceren niet atomair: bestanden worden één voor één vervangen. Bij deze omvang duurt dat enkele seconden en dat is acceptabel. Terugdraaien doe je door de workflow opnieuw te starten op een eerdere versie.

**Nog uit te zoeken:** maakt VedaWeb automatisch back-ups van de server? Dat heeft lage prioriteit, want de site zelf staat in Git.

## 2.5 Contentbeheer (CMS)

| | **Geen CMS: Claude + bestanden** ✅ (fase 1) | **Sveltia CMS** ✅ (fase 2, optioneel) | Pages CMS | Decap CMS | Keystatic | TinaCMS |
|---|---|---|---|---|---|---|
| Status | – | 5.12 (dec 2026), actief, uit bèta, drop-in voor Decap | 3.5, zeer actief, in feite één hoofdontwikkelaar | 3.20, actief | 0.6 (nog 0.x) | 3.15 |
| Werkt met een pure statische site | ✓ | ✓ | ✓ (gehost door hen of zelf) | ✓ | ✗ vereist SSR | ~ |
| Server/auth nodig | – | Kleine Cloudflare Worker als login-proxy, of inloggen met een GitHub-token | Hun dienst, of zelf hosten | OAuth-server (of betaalde "Turbo") | GitHub App + API-routes | TinaCloud |
| Kosten | €0 | €0 | Free / $29 per maand Pro | €0 | €0 | Free (2 gebruikers) / $24 per maand |
| Data blijft in jouw repo | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ (+ cloud-index) |

**Advies:** start **zonder CMS**. Jij vraagt het aan Claude, Claude wijzigt de bestanden en jij keurt de preview goed. Daarmee worden alle wensen (programma's, nieuws, sponsoren, evenementinfo) afgedekt, zonder extra systeem. Komt er een tweede redacteur die niet met Claude werkt, voeg dan **Sveltia CMS** toe op `/admin`. Het schrijft naar exact dezelfde bestanden, kost niets en werkt ook op VedaWeb (inloggen met een GitHub-token of via een kleine gratis Cloudflare Worker). Een **eigen beheeromgeving bouwen raad ik af** (zie 3.9).

## 2.6 Formulieren en inschrijvingen

| Behoefte | Advies | Waarom |
|---|---|---|
| Contact, vrijwilliger aanmelden, kraam aanvragen | **Eigen formulieren op de site**, verwerkt door een kleine Cloudflare Worker + Turnstile (spam), die een mail naar info@ stuurt | Gratis, geen derde partij, past in de huisstijl, toegankelijk. Cloudflare Email Sending naar het eigen geverifieerde adres is gratis maar nog **bèta**. Terugvaloptie: Resend (gratis 3.000 mails/maand) |
| Beachvolleybal (max. 12 teams, inschrijfgeld) | Fase 1: **Tally** (Belgisch, EU-opslag, verwerkersovereenkomst beschikbaar) in plaats van Google Forms. Fase 3 eventueel: eigen formulier + iDEAL-betaling via Mollie met automatische "nog X plekken" | Tally is AVG-vriendelijker dan Google Forms. Betalen bij inschrijving scheelt Tikkie-najagen |
| Dikke Banden Race | **Ready2Race** blijft | Hoort bij hun landelijke format |
| Wielerronde | Informatief + link naar KNWU/Rijncup | Inschrijving ter plaatse |

## 2.7 Analytics en privacy

- **Cloudflare Web Analytics** (gratis, geen persoonsgegevens, werkt zonder extra dienst). Alternatief: Umami Cloud (gratis, 100k events/maand) of GoatCounter.
- Cookieloze, geaggregeerde analytics zonder cross-site tracking → **geen cookiebanner nodig** (lijn Rijksoverheid/AP: analytics met weinig privacy-impact is toegestaan zonder toestemming). Wel vermelden in de privacyverklaring.
- **Google Maps-embed vervangen** door een statische kaart met een "open in Maps"-link, en **lettertypen zelf hosten** (geen Google Fonts). Daarmee lekken er geen gegevens naar Google zonder toestemming.
- Foto-galerijen op Pixieset blijven extern gelinkt (niet embedden).
