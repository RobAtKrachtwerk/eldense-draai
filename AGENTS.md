# AGENTS.md: instructies voor AI-agents (Claude Code, Codex, e.a.)

Dit bestand is de **enige bron van waarheid** voor hoe agents aan deze repository werken.
`CLAUDE.md` verwijst hiernaar. Wijzig regels hier, niet in tool-specifieke bestanden.

## Project

Website van **Stichting De Eldense Draai**: het jaarlijkse sportieve dorpsfeest in Elden (Arnhem)
op Vaderdag, met wielerronde (Ronde van Elden), Dikke Banden Race, beachvolleybal, braderie en feest.

- Live: https://www.eldensedraai.nl (nieuwe site live sinds 20-12-2026)
- Test: https://test.eldensedraai.nl (wachtwoord-beveiligd, `noindex`)
- Eigenaar en enige beheerder: de voorzitter/beheerder van de stichting (de gebruiker)
- Taal van de site, de content, de commits en de communicatie met de eigenaar: **Nederlands**

Achtergrond en alle besluiten: `docs/` (begin bij `docs/README.md` en `docs/05-advies-en-plan-van-aanpak.md` §5.6a).

## Stack

- **Astro 7** (statische output), TypeScript strict, Node **24** (`.nvmrc`)
- Content in `src/content/` met schema's in `src/content.config.ts` (Zod). **Een build die faalt op een schema is bedoeld gedrag: los de content op, versoepel het schema niet zonder akkoord.**
- Hosting: **VedaWeb** (gedeelde Apache/LiteSpeed-hosting, PHP 8.3, géén SSH). Publicatie via **FTPS** vanuit GitHub Actions.
- Formulieren (later): één klein PHP-script op VedaWeb, geen frameworks of plug-ins.
- Geen externe trackers, geen Google Fonts, geen cookies (dus geen cookiebanner nodig).

## Commando's

```bash
npm ci              # installeren
npm run dev         # lokale ontwikkelserver
npm run check       # typecontrole (Astro + TS)
npm run build       # productie-build naar dist/
PUBLIC_OMGEVING=test SITE_URL=https://test.eldensedraai.nl npm run build   # test-build
```

Lokaal op de Mac van de eigenaar staat Node 24 via Homebrew. Gebruik
`export PATH="/opt/homebrew/opt/node@24/bin:$PATH"` als `node -v` lager dan 24 geeft.

## Contentmodel (kort)

| Map | Wat | Sleutelvelden |
|---|---|---|
| `src/content/edities/<jaar>.yaml` | Eén jaargang | `datum`, `status` (stuurt de hele site aan), `melding`, `programma[]`, `sponsors[]` |
| `src/content/sponsors/<slug>.yaml` | Eén sponsor | `naam`, `niveau`, `logo` (pad naar afbeelding), `website` |
| `src/content/nieuws/<jjjj-mm-dd-slug>.md` | Nieuws/persbericht | `titel`, `datum`, `samenvatting`, `type` |
| `src/content/paginas/<pagina>.md` | Tekst van een vaste pagina (wielerronde, braderie, vrijwilligers, privacy, ...) | `titel`, `omschrijving`, `intro`, `feiten[]` + Markdown |
| `src/content/sponsorpakketten.yaml` | Sponsorpakketten op `/sponsoren/` | `naam`, `prijs`, `voordelen[]` |
| `src/content/praktisch.yaml`, `faq.yaml` | Praktische info en veelgestelde vragen op de homepage | `titel`/`tekst`, `vraag`/`antwoord` |

De lopende editie is de editie met het hoogste jaartal.

## Werkwijze (verplicht voor elke agent)

1. **Nooit direct op `main` committen of pushen.** Werk op een branch `<agent>/<korte-omschrijving>` (bijv. `claude/sponsor-gamma`, `codex/typfout-braderie`) en open een Pull Request.
2. Draai vóór elke PR: `npm run check` en `npm run build`. Beide moeten slagen.
3. Schrijf commitberichten en PR-beschrijvingen in het Nederlands: wat en waarom, kort.
4. Eén taak = één branch = één PR. Werk niet tegelijk met een andere agent aan dezelfde bestanden.
5. Leg nieuwe structurele keuzes vast in `docs/` (en vat ze samen in de PR).

### Wat een agent zelf live mag zetten (besluit eigenaar, 19-12-2026)

**Zelf mergen mag** als **alle** controles groen zijn én de PR **uitsluitend** deze paden raakt:
`src/content/**` en `public/images/sponsors/**`, voor:
- typfouten en kleine tekstcorrecties;
- sponsor toevoegen/wijzigen/verwijderen;
- datums, tijden en programma-items bijwerken;
- evenementstatus/melding, als de eigenaar daar zelf om vraagt;
- foto's/links in het archief.

**Altijd eerst akkoord van de eigenaar** (label `akkoord-eigenaar`): nieuwe pagina's of secties, ontwerp/lay-out/componenten/CSS, formulieren en PHP, navigatie/URL's/redirects/`.htaccess`, workflows, configuratie, dependencies (behalve patch-updates), alles rond persoonsgegevens, **en alles waarover je twijfelt.**

Na elke zelf gemergde wijziging: controleer of de publicatie naar productie is geslaagd en meld de eigenaar kort wat er live staat, met de PR-link.

## Grenzen

- **Geheimen**: nooit wachtwoorden, FTP-gegevens of API-sleutels in de code, in commits of in chat. Die staan alleen als GitHub Secrets (`FTP_*`) en worden door de eigenaar beheerd.
- **Productie**: elke merge naar `main` gaat **automatisch live** op www.eldensedraai.nl (en naar de testsite). Een zelf gemergde PR staat dus direct live. Start de workflow `publiceer-productie` niet handmatig zonder expliciete opdracht van de eigenaar.
- **DNS, hosting-panel (DirectAdmin), registrar**: geen toegang voor agents. Bereid voor, de eigenaar voert uit.
- **Persoonsgegevens**: geen namen/contactgegevens van vrijwilligers of deelnemers in de repository (de repository is openbaar).
- **Afbeeldingen**: elke `<img>`/`<Image>` heeft een zinvolle `alt` (of `alt=""` als puur decoratief).
- **Toegankelijkheid**: WCAG 2.2 AA is het minimum (contrast, koppenstructuur, toetsenbord, linkteksten zonder "klik hier").
- **Huisstijl**: het logo (`src/assets/logo-eldense-draai.png`) blijft ongewijzigd. Kleuren en lettertypen alleen via de variabelen in `src/styles/global.css` (zie `docs/06-ontwerp.md`).

## Huidige fase

Fundament staat (dec 2026). Ontwerprichting **"Koersdag"** is gekozen; huisstijlregels en bouwstenen staan in `docs/06-ontwerp.md` (gebruik die, verzin geen nieuwe kleuren of lettertypen). Nu: de bouw van de pagina's. Zie `docs/05-advies-en-plan-van-aanpak.md` §5.6.
