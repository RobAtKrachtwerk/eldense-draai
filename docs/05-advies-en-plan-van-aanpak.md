# 5. Conclusie, advies en plan van aanpak

## 5.1 Advies in één alinea

Bouw de nieuwe Eldense Draai als **statische site met Astro**, met alle content als gevalideerde bestanden in **één GitHub-repository**. Laat die automatisch bouwen en hosten op **Cloudflare** (gratis, met een preview-URL per wijziging en rollback met één klik). Verhuis de DNS in een aparte, eerdere stap naar Cloudflare en laat de **e-mail voorlopig bij VedaWeb**. Begin **zonder CMS**: jij vraagt, Claude wijzigt, jij keurt de preview goed. Voeg pas een Git-CMS (Sveltia) toe als er een tweede redacteur komt. Ga **half maart 2027** live, ruim vóór Vaderdag 20 juni 2027.

## 5.2 Waarom deze keuze

| Jouw criterium | Hoe dit advies erop scoort |
|---|---|
| Stabiliteit en betrouwbaarheid | Een fout in een wijziging laat de build falen, en dan blijft de vorige versie gewoon online. Het scenario van vandaag (één kapot PHP-bestand = site plat) kan niet meer optreden |
| Veiligheid | Geen server, geen database, geen admin-login, geen plug-ins. Wat overblijft: accounts (met 2FA) en één formulierfunctie (met spambescherming) |
| Performance | Pure HTML/CSS, geoptimaliseerde afbeeldingen, wereldwijd CDN. Doel: Lighthouse 95+ op mobiel |
| Minimaal onderhoud | ±0–1 uur per maand: automatische dependency-PR's, die Claude beoordeelt |
| Lage kosten | Hosting €0. Kosten blijven: domein en (voorlopig) het VedaWeb-pakket voor mail. De Elementor Pro-licentie vervalt |
| Schaalbaar/uitbreidbaar | Nieuwe pagina-typen, archief, formulieren en betalingen kunnen er stap voor stap bij |
| Eenvoudig contentbeheer | Via Claude, in gewone taal. Later optioneel een webformulier-CMS |
| Eigenaarschap | Alles in platte bestanden (Markdown/YAML/afbeeldingen) in een repository van de stichting. Elke ontwikkelaar kan het overnemen, en het draait ook op elke andere host |
| Weinig afhankelijkheden | GitHub + Cloudflare + registrar. Geen plug-in-ecosysteem |
| Werken vanuit Claude | Volledige cyclus: wijzigen → testen → preview → live → terugdraaien, zonder bestanden te uploaden. Ook vanaf je telefoon |

## 5.3 Kritische kanttekeningen (en hoe we ze opvangen)

| Risico / nadeel | Ernst | Mitigatie |
|---|---|---|
| **Afhankelijkheid van Claude als "CMS".** Als Claude of jij wegvalt, kan een ander bestuurslid niet makkelijk iets wijzigen | Middel | Goede documentatie (`docs/beheer.md`), contentbestanden die ook in de GitHub-webinterface te bewerken zijn, Sveltia CMS als optie, minimaal 2 beheerders op alle accounts |
| **Afhankelijkheid van één AI-account** | Laag | De site blijft volledig onafhankelijk van Claude of een andere tool: het is gewone code, en via AGENTS.md kan elke agent het werk overnemen |
| **Concentratie bij Cloudflare** (hosting, DNS, en sinds januari 2026 ook eigenaar van Astro) | Laag–middel | Astro blijft open source (MIT) en host-onafhankelijk. De output is gewone HTML die op Netlify/GitHub Pages/elke webhost draait. Verhuizen kost uren, geen weken |
| **DNS-verhuizing met DNSSEC + mail op dezelfde server** | Middel (eenmalig) | Aparte stap in januari, record-voor-record controle, terugvalplan (hoofdstuk 4) |
| Cloudflare Email Sending (formulieren → mail) is nog **bèta** | Laag | Terugval op Resend (gratis tier). Formulieren worden ook opgeslagen/gelogd |
| Geen WYSIWYG voor jou | Laag | Je beoordeelt alles op de preview-URL. Voor tekstwijzigingen is chatten sneller dan klikken |
| Openbare repository (nodig voor gratis branch protection) | Laag | Er staat niets geheims in. Geheimen staan bij Cloudflare/GitHub Secrets. Kies je liever privé, dan kost dat ±$4/maand of leunen we op afspraken |
| Mijn verkeersschatting is onzeker (er is geen analytics) | Laag | De gratis limieten liggen ordes van grootte hoger dan nodig |

## 5.4 Kostenoverzicht (indicatief)

| Post | Nu | Nieuw |
|---|---|---|
| Hosting website | VedaWeb-pakket | **€0** (Cloudflare) |
| Hosting e-mail | in het VedaWeb-pakket | voorlopig ongewijzigd. Later: €0 bij een nonprofit-programma (Google/Microsoft), of een klein mailpakket |
| Domein .nl | via VedaWeb/RegistrarHub | ongewijzigd (±€10–15/jaar, eventueel later verhuizen) |
| Elementor Pro | jaarlicentie | **vervalt** |
| GitHub | – | €0 (openbaar) of ±$4/maand (privé + bescherming) |
| Formulieren, spamfilter, analytics | – | €0 |
| Tally (beachvolleybal) | Google Forms (€0) | €0 (gratis tier) |
| Claude | je eigen abonnement | ongewijzigd. Optionele GitHub Action gebruikt hetzelfde abonnement of API-tegoed |

## 5.5 Ideeën waar je misschien nog niet aan had gedacht

1. **Evenementstatus als centrale schakelaar.** Eén bestand (`src/data/editie.yaml`) met `datum`, `status: aangekondigd | gaat-door | gewijzigd | afgelast | afgelopen` en een optionele melding. De homepage, de banner, het aftellen, de structured data en de inschrijfknoppen reageren er allemaal op. Afgelasten of het programma omgooien is dan één zin aan Claude, ook vanaf je telefoon op de evenementdag.
2. **Edities als archief.** Elke jaargang (2019, 2022–2027) krijgt een eigen pagina met programma, uitslagen, foto's en sponsoren. Dat is goed voor SEO ("Ronde van Elden 2025 uitslag") en voor de historie (Leo Peelen, Bugter, Kenny van Hummel).
3. **Google-zichtbaarheid als evenement** via `schema.org/SportsEvent`-gegevens: datum, locatie en status (inclusief `EventCancelled`/`EventRescheduled`) verschijnen dan direct in Google. Een "Zet in je agenda"-knop (.ics-bestand).
4. **Sponsorpagina die verkoopt.** Sponsoren met niveau (hoofd/goud/vriend), link en een korte tekst, plus een pagina **"Sponsor worden"** met pakketten en een aanvraagformulier. Automatisch een jaarlijks bedankoverzicht.
5. **Bewonersinformatie.** Een pagina met parcourskaart, afzettingen, tijden en bereikbaarheid. Dat voorkomt vragen en ergernis bij de omwonenden.
6. **Automatische social-previews.** Elke pagina krijgt een gegenereerde deelafbeelding (logo + titel + datum), zodat links in WhatsApp en Facebook er goed uitzien. Juist daar wordt de Eldense Draai gedeeld.
7. **Vrijwilligersformulier met voorkeuren** (taak, dagdeel), dat per mail binnenkomt en optioneel in een spreadsheet belandt.
8. **Beachvolleybal met iDEAL** (Mollie, kosten per transactie) en een live teller "nog 4 plekken". Geen Tikkies meer najagen. *Fase 3.*
9. **Seizoenswissel-checklist** als terugkerende Claude-taak in januari: een PR die de datum, programma-placeholders en het archief van vorig jaar klaarzet.
10. **Maandelijkse gezondheidscheck** (geplande Claude-taak): dode links, verouderde datums, ontbrekende alt-teksten, dependency-updates. Resultaat: één PR of een "alles in orde".
11. **Persmap**: logo (SVG/PNG), een paar rechtenvrije foto's, contactpersoon en persberichtenarchief.
12. **DMARC-record** toevoegen voor info@ (5 minuten werk, beschermt tegen phishing uit naam van de stichting).

## 5.6 Plan van aanpak

| Fase | Wat | Wanneer | Resultaat / beslismoment |
|---|---|---|---|
| **0. Noodherstel huidige site** | huidige site herstellen en beveiligen (zie privédocument) | **Nu** (los van het project) | Site weer online |
| **1. Besluiten** | De keuzes uit 5.7 samen doorlopen | december 2026 | Vastgelegd in `docs/beslissingen/` |
| **2. Fundament** | GitHub-organisatie + repository, `CLAUDE.md`, Astro-skelet, CI (build, links, a11y), Cloudflare-koppeling, previews. Volledige back-up + content-export van WordPress | eerste helft januari 2027 | Een lege maar werkende site op een preview-URL. Jij test de werkwijze "vraag → preview → live" |
| **3. DNS naar Cloudflare** | Zone kopiëren, DNSSEC-procedure, mail controleren, DMARC toevoegen | januari 2027 | Er verandert functioneel niets. Een week monitoren |
| **4. Ontwerp** | Informatiearchitectuur + sitemap, design tokens uit de huidige huisstijl (logo als SVG, palet, League Gothic + Inter), 2–3 sleutelpagina's als ontwerp. Eerst op papier, dan in code | januari–februari 2027 | **Jouw akkoord op de structuur en het ontwerp** |
| **5. Bouw** | Contentmodel (editie, programma, sponsor, nieuws, pagina), alle pagina's, formulieren, SEO/structured data, analytics, redirects, privacyverklaring | februari–begin maart 2027 | Complete site op een preview-URL |
| **6. Test en livegang** | Contentcontrole met het bestuur, mobiel, toegankelijkheid, Lighthouse, formulieren. TTL verlagen, omzetten, rooktest | **half maart 2027** | Live. WordPress blijft 30 dagen als vangnet staan |
| **7. Nazorg** | Search Console, 404's, WordPress-hosting opruimen, `docs/beheer.md` afronden | maart–april 2027 | Stabiel beheer |
| **8. Evenementseizoen** | Content-updates via Claude. Techniek bevroren vanaf 1 mei | april–juni 2027 | – |
| **9. Doorontwikkeling** | Eventueel Sveltia CMS, beachvolleybal met iDEAL, mailverhuizing, `@claude` GitHub Action | na juni 2027 | Per item een besluit |

## 5.6a Genomen besluiten (19-12-2026)

| # | Besluit | Gevolg |
|---|---|---|
| 1 | **Hosting blijft bij VedaWeb.** Astro + GitHub blijven, Cloudflare-hosting vervalt | GitHub Actions bouwt en publiceert naar VedaWeb. Testomgeving op `test.eldensedraai.nl`. Geen DNS-verhuizing. Formulieren via een klein PHP-script. Fase 3 (DNS) vervalt (zie 2.4.1 en hoofdstuk 4) |
| 3 | **Alleen de eigenaar is beheerder** | Een noodprocedure vastleggen (zie 3.6) |
| 4 | **Huidige Claude-account. Ook andere agents (zoals Codex) moeten kunnen wijzigen** | `AGENTS.md` als gedeelde instructie, alles via branches en PR's (zie 3.3a) |
| 5 | **Bredere restyling** | Ontwerpfase wordt groter: eerst 2–3 stijlrichtingen ter keuze, dan de uitwerking |
| 9 | **Fase 0 door de eigenaar zelf gedaan.** Site werkt weer | Restpunten staan in het privédocument |

| 2 | **Openbare repository** | Gratis branch protection en Actions. Geen geheimen in de code |
| 6 | **Eigen formulieren** (contact, vrijwilligers, kraamhuur) via PHP op VedaWeb. **Tally** voor beachvolleybal | – |
| 7 | **In de eerste versie:** edities als archief (2019, 2022–2027) · `SportsEvent`-gegevens + "Zet in je agenda" (.ics) · sponsorpagina met niveaus + "Sponsor worden" met pakketten en aanvraagformulier + jaarlijks bedankoverzicht · bewonersinformatie (parcours, afzettingen, bereikbaarheid) · vrijwilligersformulier met voorkeuren (taak, dagdeel) | Overige ideeën uit 5.5 komen later. Of het vrijwilligersformulier ook in een spreadsheet belandt, beslissen we bij de bouw |
| 8 | **Kleine wijzigingen mag de agent zelf live zetten** | Wat "klein" is, staat in 3.8 |
| – | **VedaWeb-pakket:** PHP 8.3. Subdomein `test.eldensedraai.nl` aangemaakt (DNS werkt). Geen SSH (poort 22 dicht), wel **FTPS** (FTP met TLS, geldig certificaat) | Publiceren via FTPS met een apart FTP-account. Het SSL-certificaat dekt `test.` nog niet (zie 2.4.1) |
| 5a | **Het logo blijft ongewijzigd** in de restyling | De rest mag breder vernieuwd worden: kleuren, typografie, opbouw en beeldgebruik. Het logo laten we wel als SVG natekenen voor scherpte |
| 5b | **Ontwerprichting A "Koersdag" gekozen** (19-12-2026) | Sportieve uitstraling: Barlow Condensed, donkerblauw met geel, finishvlag. Uitwerking en huisstijlregels in [06-ontwerp.md](06-ontwerp.md). Aanpassingen en extra secties blijven later mogelijk |

**Aangepaste planning:** fase 3 (DNS) vervalt. Fase 4 (ontwerp) loopt van januari tot half februari, met eerst stijlrichtingen. De livegang blijft half maart 2027.

## 5.7 Beslissingen die we samen moeten nemen

1. **Akkoord op de hoofdrichting** (Astro + GitHub + Cloudflare, geen CMS in fase 1)? Of wil je een alternatief verder uitgewerkt zien (bijvoorbeeld Netlify, zodat de DNS bij VedaWeb kan blijven)?
2. **Repository openbaar of privé?** (Advies: openbaar, met gratis branch protection.)
3. **Wie zijn de beheerders** naast jou (GitHub, Cloudflare, registrar)? Advies: minimaal één bestuurslid.
4. **Welk Claude-account** gebruik je voor dit project?
5. **Hoe ver gaan we in het ontwerp?** Een evolutie van de huidige huisstijl (advies: logo, kleuren en fonts behouden, opbouw en beeldgebruik vernieuwen) of een bredere restyling?
6. **Formulieren:** eigen formulieren (contact/vrijwilliger/kraam) + Tally voor beachvolleybal. Akkoord?
7. **Welke ideeën uit 5.5** wil je in de eerste versie, en welke later?
8. **Wie mag publiceren:** altijd jouw expliciete akkoord per wijziging (advies), of mag Claude kleine contentwijzigingen (typfouten, sponsorlogo) zelf live zetten?
9. **Fase 0:** herstel je de huidige site zelf, of zal ik je stap voor stap begeleiden? (Daarvoor is toegang tot DirectAdmin of FTP nodig, die jij bedient.)
