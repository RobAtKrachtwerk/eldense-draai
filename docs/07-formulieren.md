# 7. Formulieren

Besluit 5.7 punt 6: eigen formulieren voor contact, vrijwilligers en sponsoring. Een **kraam** op de braderie vraag je aan bij Blonk Markten, die de kramen voor de stichting regelt (link op `/braderie/`; het eigen kraamformulier is in december 2026 vervallen). Het **beachvolleybal** gebruikt ook het eigen formulier (de stichting regelt de inschrijving zelf, december 2026); de **Dikke Banden Race** loopt via Ready2Race (link in `aanmelden.dikke-banden-race` van de editie).

Beachvolleybal: het script kan niet tellen hoeveel teams er zijn (er wordt niets opgeslagen). Zet bij 12 teams in de editie `beachvolleybal: vol` (of `gesloten`); dan verdwijnt het formulier en staat er "Vol is vol".

## Hoe het werkt

| Onderdeel | Bestand |
|---|---|
| Formulieren op de site | `src/components/formulier/Formulier.astro` + `Veld.astro`, gebruikt op `/vrijwilligers/`, `/contact/`, `/sponsoren/` en `/beachvolleybal/` |
| Verwerking | `public/formulier/verstuur.php` (PHP 8.3 op VedaWeb), wordt `/formulier/verstuur.php` |
| Na verzenden | `/bedankt/?voor=<soort>` (niet in de sitemap, `noindex`) of terug naar het formulier met `?fout=<code>#formulier` |

- Het script **mailt** de inzending naar info@eldensedraai.nl en **slaat niets op**. Het antwoordadres (`Reply-To`) is het e-mailadres van de inzender, dus "Beantwoorden" in de mail werkt direct.
- Op de testomgeving begint het onderwerp met **[TEST]**.
- Werkt zonder JavaScript (gewone POST + doorverwijzing). Met JavaScript: foutmelding boven het formulier en geen dubbele verzending.

## Beveiliging en spam

- Alleen POST, alleen vanaf eldensedraai.nl of test.eldensedraai.nl (controle op `Host` en `Origin`/`Referer`).
- Velden en keuzes staan vast in het script (`FORMULIEREN`); onbekende velden en keuzes worden genegeerd, lengtes zijn begrensd.
- E-mailadres via `filter_var`, stuurtekens worden verwijderd: geen header-injectie.
- Verborgen veld `website` (bots vullen het in) en een invultijd van minimaal 3 seconden. Spam krijgt gewoon de bedankpagina te zien.
- Maximaal 5 inzendingen per IP-adres per kwartier (anonieme teller met een hash in de tijdelijke map).
- Geen bevestigingsmail naar de inzender: dat zou het formulier bruikbaar maken om spam naar willekeurige adressen te sturen.

## Een veld of formulier toevoegen

Pas **beide** kanten aan: het veld in de `.astro`-pagina (`<Veld naam="..." />`) én in `FORMULIEREN` in `verstuur.php` (zelfde naam, zelfde keuzes). Dit raakt persoonsgegevens: altijd via een PR met akkoord van de eigenaar.

## Getest

Lokaal in een `php:8.3-cli`-container (december 2026): GET (405), vreemde herkomst (403), ontbrekend veld, fout e-mailadres, header-injectie, honeypot, te snel, limiet per kwartier, en een geldige inzending (mail met UTF-8-onderwerp en Reply-To). De echte mailbezorging via VedaWeb wordt getest op de testomgeving.
