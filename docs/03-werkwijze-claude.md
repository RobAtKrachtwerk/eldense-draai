# 3. Ontwikkelen en beheren vanuit Claude

## 3.1 Het principe: de repository is de website

In de aanbevolen opzet bestaat de hele website, inclusief alle teksten, het programma, de sponsorlijst en de foto's, als bestanden in **één GitHub-repository**. Er is geen database en geen beheerpaneel dat los van de code leeft.

```
 Jij (chat)  ──►  AI-agent (Claude Code, Codex, …)  ──►  git-branch + commit  ──►  GitHub (Pull Request)
                       │                                                          │
                       │ lokaal bouwen + testen                                   ▼
                       │                                        GitHub Actions bouwt + controleert
                       │                                        en zet het op test.eldensedraai.nl
                       ▼                                                          │
                Jij bekijkt de testomgeving  ◄────────────────────────────────────┘
                       │ "akkoord"
                       ▼
                Merge naar main  ──►  GitHub Actions publiceert naar VedaWeb (LIVE, ±1–2 minuten)
                       │
                Fout? ──► "draai terug" = vorige versie opnieuw publiceren (één klik)
```

**Wat dit oplevert ten opzichte van nu:**
- Je hoeft nooit bestanden te up- of downloaden. Ik lees, bewerk, test en publiceer zelf.
- **Elke wijziging is een preview-URL** die je eerst op je telefoon kunt bekijken, ook samen met een ander bestuurslid.
- **Alles is historie.** Wie heeft wat, wanneer en waarom gewijzigd. Elke eerdere versie van de site is terug te halen.
- Een fout kan de livesite niet "omleggen" zoals bij de storing van december 2026. Een build die faalt wordt simpelweg niet gepubliceerd en de vorige versie blijft staan.

## 3.2 Waar ik zelfstandig kan werken, en waar niet

| Taak | Zelfstandig door Claude? |
|---|---|
| Pagina toevoegen, tekst wijzigen, ontwerp aanpassen, component bouwen | ✅ volledig, inclusief preview |
| Sponsor toevoegen (logo + link), programma bijwerken, nieuwsbericht | ✅ volledig |
| Afgelasting melden / seizoen omzetten | ✅ één regel in een configbestand |
| Build en tests draaien, toegankelijkheid en links controleren | ✅ |
| Afhankelijkheden bijwerken (beveiligingsupdates) | ✅ via automatische PR's die ik beoordeel |
| **Publiceren naar productie** | ✅ technisch wel, maar ik adviseer: **jij geeft akkoord** (merge van de PR, of "ja, zet live" in de chat) |
| Inloggen bij hoster/registrar, DNS wijzigen, betalingen | ❌ dat blijft bij jou (ik bereid voor en controleer) |
| Toegang tot wachtwoorden/API-sleutels | ❌ niet nodig: de koppeling GitHub ↔ hosting regelt het deployen zonder dat ik geheimen zie |

## 3.3 Drie manieren om mij een opdracht te geven

1. **Claude Code (desktop-app of terminal) op je Mac.** De hoofdroute, zoals nu. De repository staat lokaal en ik kan de site lokaal draaien, screenshots maken in de ingebouwde browser, en branches/PR's aanmaken via de `gh`-CLI.
2. **Claude Code in de browser/op je telefoon** (claude.ai/code). Ik werk dan in een cloudomgeving op dezelfde GitHub-repository en lever een PR op. Handig voor "zet even de afgelasting erop" vanaf de zijlijn van het evenement.
3. **`@claude` in een GitHub-issue of PR** (Claude Code GitHub Action). Een bestuurslid maakt een issue aan ("sponsor X toevoegen, logo in de bijlage"). Iemand met schrijfrechten tagt `@claude`, en er komt een PR met preview. Dit draait op je Claude-abonnement (via een OAuth-token) of op API-tegoed, plus GitHub Actions-minuten. *Optioneel, voor fase 2.*

Daarnaast kunnen **geplande taken** (cloud scheduled tasks, nog in research preview) periodiek iets doen, zoals een maandelijkse controle op dode links en verouderde datums, met een PR of een melding als resultaat.

## 3.3a Meerdere AI-agents (besluit 19-12-2026)

Naast Claude moeten ook andere agents, zoals OpenAI Codex, wijzigingen kunnen doen. Dat kan goed, omdat de hele werkwijze op Git draait, en Git is agent-neutraal. Afspraken:

- **`AGENTS.md` is de centrale instructie** (de open standaard die Codex, Cursor, Copilot en andere tools lezen). `CLAUDE.md` bevat alleen een verwijzing (`@AGENTS.md`) plus eventuele Claude-specifieke punten. Zo is er één bron van waarheid en lopen de agents niet uit elkaar.
- **Elke agent werkt via een eigen branch en een PR.** Nooit direct op `main`. Twee agents tegelijk op dezelfde bestanden voorkomen we door per taak één branch te maken.
- **Dezelfde kwaliteitspoort voor iedereen.** De controles in GitHub Actions (build, contentschema's, links, toegankelijkheid) gelden ongeacht welke agent, of welk mens, de wijziging maakte.
- **Beslissingen en context staan in `docs/`**, niet in het geheugen van één tool. Zo heeft elke agent dezelfde voorkennis.

## 3.4 Context tussen sessies: hoe ik "het geheugen" van het project bewaar

Een nieuwe sessie begint zonder herinnering aan vorige gesprekken. Daarom leggen we de context vast **in de repository zelf**, waar elke sessie (en elk mens) hem kan lezen:

| Bestand | Doel |
|---|---|
| `AGENTS.md` (root) | Gedeelde instructies voor alle agents (zie 3.3a) |
| `CLAUDE.md` (root) | Verwijst naar `AGENTS.md`. Wordt automatisch ingelezen aan het begin van elke sessie: wat is dit project, stack, commando's, conventies, wat wel/niet mag ("nooit direct naar main pushen", "altijd alt-teksten") |
| `docs/beslissingen/NNNN-*.md` | **Architecture Decision Records**: per keuze wat en waarom, en welke alternatieven zijn afgewezen. Voorkomt dat we over een jaar dezelfde discussie opnieuw voeren |
| `docs/beheer.md` | Runbook: hoe publiceer je, hoe draai je terug, waar staat DNS, wie heeft toegang, wat te doen bij storing |
| `docs/content.md` | Contentmodel: welke velden een sponsor, programma-item of nieuwsbericht heeft |
| `CHANGELOG.md` / git-historie | Wat er wanneer is veranderd |
| Claude-geheugen (persoonlijk) | Jouw voorkeuren in samenwerking (bijvoorbeeld "altijd eerst preview tonen") |

Daarnaast **bewaakt de code zichzelf**: types voor de content (een sponsor zonder logo of een programma-item zonder tijd breekt de build in plaats van de site), en automatische controles bij elke PR.

## 3.5 Kwaliteitspoort bij elke wijziging (CI)

Bij elke PR draait automatisch, gratis via GitHub Actions of de buildstap van de host:
- **Build**: faalt het, dan wordt er niets gepubliceerd.
- **Contentvalidatie**: schema's voor sponsors, programma en evenementen.
- **Linkcontrole**: geen dode links of ankers meer (een probleem dat nu op de site zit).
- **Toegankelijkheid** (axe/pa11y) op de belangrijkste pagina's.
- **Lighthouse-budget**: performance mag niet ongemerkt achteruitgaan.
- Optioneel: **visuele screenshots** van de preview in de PR, zodat je op je telefoon ziet wat er verandert.

## 3.6 Veilige toegang

- **GitHub-organisatie van de stichting** (gratis), met jou als eigenaar en **tweestapsverificatie** verplicht.
- **Branch protection op `main`**: wijzigen kan alleen via een PR, en de build moet groen zijn. Let op: op GitHub Free werkt dit **alleen voor openbare repositories**. Voor een privérepository met bescherming heb je een betaald plan nodig. **Mijn advies: een openbare repository.** Er staan geen geheimen in, alles staat toch al publiek op de site, en het past bij een stichting. Kies je voor privé, dan leunen we op afspraken in `CLAUDE.md` plus de bevestigingsvraag van Claude Code vóór elke push.
- **Publiceren naar VedaWeb** gebeurt door GitHub Actions, met inloggegevens (bij voorkeur een SSH-sleutel, anders een apart FTP-account met alleen toegang tot de webmappen) die **jij** als versleuteld GitHub Secret invoert. Geen enkele agent ziet of kent die gegevens.
- **Claude Code-rechten**: lokaal werkt Claude met de rechten van je eigen gebruiker. Instellingen (`.claude/settings.json` in de repo) beperken wat zonder vraag mag. Pushen naar `main` en DNS-tools vereisen jouw bevestiging.
- **Geheimen** (bijvoorbeeld een API-sleutel voor het formulier-mailen) alleen als versleutelde variabele bij de hoster of in GitHub Secrets, nooit in de code.
- **Beheer: alleen jij** (besluit 19-12-2026). Om te voorkomen dat de stichting vastloopt als jij onverwacht wegvalt: leg een **noodprocedure** vast. Een verzegelde envelop of een gedeelde wachtwoordkluis bij een bestuurslid, met de herstelcodes van GitHub en de VedaWeb-inlog, plus `docs/beheer.md` waarin staat hoe alles werkt.

## 3.7 Onderhoud, beveiligingsupdates en back-ups

| Onderwerp | Hoe | Frequentie | Wie |
|---|---|---|---|
| Afhankelijkheden | **Dependabot/Renovate** maakt automatisch PR's. Ik beoordeel, test en merge (patch-updates eventueel automatisch) | maandelijks gebundeld | Claude, jij akkoord |
| Framework-upgrades (major) | Bewuste sessie met changelog-check | ±1× per jaar | Claude |
| Beveiliging | Statische site = geen server-side code om te hacken. Resterend risico zit in accounts (2FA) en in formulier-endpoints (rate limiting + Turnstile) | – | – |
| **Back-ups** | De repository ís de back-up (GitHub + lokale kloon + eventueel een automatische spiegel naar een tweede locatie). Elke deploy blijft bewaard bij de host | continu | automatisch |
| Formulierinzendingen | Gaan per mail naar info@ (en eventueel naar een sheet) | – | – |
| Monitoring | Gratis uptime-check (bijvoorbeeld UptimeRobot of Cloudflare Health Checks) met een melding naar je mail/telefoon | elke 5 min | automatisch |
| Jaarlijkse "seizoenswissel" | Checklist: datum, programma, sponsoren, foto's vorig jaar naar archief | jaarlijks (jan) | Claude + jij |

**Verwachte onderhoudslast:** zo'n 0–1 uur per maand, plus de inhoudelijke wijzigingen die je zelf wilt. Ter vergelijking: WordPress + Elementor Pro vraagt wekelijkse updates en heeft een licentie die verloopt.

## 3.8 Wie mag wat publiceren (besluit 8, 19-12-2026)

De eigenaar heeft toestemming gegeven: **kleine wijzigingen mag een agent zelf live zetten.** "Klein" betekent:

| Mag direct live (na groene controles) | Altijd eerst akkoord van de eigenaar |
|---|---|
| Typfouten en kleine tekstcorrecties | Nieuwe pagina's of secties |
| Sponsor toevoegen, wijzigen of verwijderen (logo, link, niveau) | Wijzigingen aan ontwerp, lay-out, componenten of stijl |
| Datums, tijden en programma-items bijwerken | Formulieren en het PHP-script |
| Evenementstatus/melding (bijvoorbeeld "afgelast") als de eigenaar daar zelf om vraagt | Navigatie, URL's, redirects, `.htaccess` |
| Foto's of links in het archief toevoegen | Workflows, dependencies (behalve patch-updates), configuratie |
| | Alles wat persoonsgegevens raakt (privacyverklaring, formuliervelden) |
| | Alles waarover een agent twijfelt |

**Hoe dat technisch werkt:**
- Ook een kleine wijziging gaat via een branch en een PR.
- Raakt die PR alleen contentbestanden (`src/content/**`, `public/images/sponsors/**`) en zijn alle controles groen, dan mag de agent zelf mergen.
- Een controle in GitHub Actions kijkt welke bestanden een PR raakt en markeert PR's buiten die paden met **"akkoord eigenaar nodig"**.
- De regels staan in `AGENTS.md`, zodat Claude en Codex hetzelfde doen.
- Na elke live gezette wijziging volgt een korte melding met wat er veranderd is en een link naar de PR, zodat de eigenaar het achteraf kan zien en terugdraaien.

## 3.9 Een eigen beheeromgeving: nodig?

Er zijn drie niveaus, en ik raad aan om **met niveau 1 te beginnen en niveau 2 pas toe te voegen als er een concrete tweede redacteur is**:

1. **Claude is het CMS.** Jij vraagt, ik wijzig. Content staat in overzichtelijke bestanden (`content/sponsors/*.yaml`, `content/programma.yaml`, `content/nieuws/*.md`). Kost niets en heeft geen extra onderdelen.
2. **Git-based CMS als extra ingang** (bijvoorbeeld Sveltia CMS of Pages CMS, zie hoofdstuk 2). Een webformulier op `/admin` waarmee een bestuurslid zonder Claude een sponsor of nieuwsbericht kan toevoegen. Het CMS schrijft naar dezelfde bestanden in GitHub, dus Claude en het CMS werken op één bron. Vergt alleen een GitHub-account per redacteur.
3. **Zelfgebouwd beheer** (eigen database, eigen login). **Niet aanraden.** Dat is precies de onderhoudslast en het aanvalsoppervlak die je met WordPress wilt kwijtraken.
