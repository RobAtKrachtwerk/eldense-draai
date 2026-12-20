# Beheerhandleiding

*Voor de eigenaar en voor wie het ooit van hem overneemt. Houd dit bestand actueel bij elke structurele wijziging.*

## Overzicht: waar staat wat

| Onderdeel | Waar | Toegang |
|---|---|---|
| Broncode + alle content | GitHub: [RobAtKrachtwerk/eldense-draai](https://github.com/RobAtKrachtwerk/eldense-draai) (openbaar) | Eigenaar |
| Hosting website + e-mail | VedaWeb (DirectAdmin) | Eigenaar |
| Domein eldensedraai.nl | RegistrarHub via VedaWeb, DNS bij VedaWeb (`ns1/ns2.veda.nu`), DNSSEC aan | Eigenaar |
| Testomgeving | `test.eldensedraai.nl`: in DirectAdmin een **apart domein**, map `domains/test.eldensedraai.nl/public_html`, wachtwoord-beveiligd | Eigenaar |
| Productie | `www.eldensedraai.nl`, live sinds 20-12-2026. Gaat automatisch mee met `main` | Eigenaar |
| Foto-archief | Pixieset (stichtingeldensedraai.pixieset.com) + enkele oude Google Drive-mappen | Eigenaar |
| Inschrijving Dikke Banden Race | Ready2Race | Extern |

## Hoe een wijziging live komt

1. Wijziging op een branch → Pull Request op GitHub.
2. De workflow **Controles** bouwt de site, controleert content en links en labelt de PR (alleen content, of `akkoord-eigenaar`).
3. Merge naar `main` → workflow **Publiceer test** zet de site op `test.eldensedraai.nl`.
4. Na de merge publiceren **Publiceer test** en **Publiceer productie** automatisch (±1–2 minuten).

## Terugdraaien

- **Snel:** GitHub → Actions → *Publiceer productie* (of *test*) → *Run workflow* → vul bij `ref` een eerdere commit of tag in → `PUBLICEER`.
- **Netjes:** `git revert` van de foute commit via een PR. Na de merge wordt automatisch opnieuw gepubliceerd.

## Eenmalige inrichting (checklist)

- [x] GitHub-repository aanmaken (openbaar) en deze code pushen *(19-12-2026)*
- [ ] Tweestapsverificatie aan op GitHub en (indien mogelijk) VedaWeb
- [x] DirectAdmin → *SSL/TLS Certificates* → *ACME settings*: ACME aan, **"Prefer wildcard certificates" UIT** (een wildcard vraagt DNS-validatie, en `ns2.veda.nu` synchroniseert te traag, >10 min). Certificaat voor eldensedraai.nl, www, test, mail, ftp, pop, smtp, vernieuwt automatisch *(19-12-2026)*
- [x] DirectAdmin → *Password Protected Directories* → map `domains/test.eldensedraai.nl/public_html` beveiligen
- [x] DirectAdmin → *FTP Management* → account **`deploy-test`**, Directory *Custom*: `/home/<gebruiker>/domains/test.eldensedraai.nl/public_html`
- [x] GitHub → Settings → Secrets and variables → Actions *(19-12-2026; eerste testpublicatie geslaagd)*:
  - Secrets: `FTP_SERVER` (bijv. `eldensedraai.nl`), `FTP_TEST_USER`, `FTP_TEST_PASSWORD`
  - Variable (alleen als het FTP-account niet direct in de testmap uitkomt): `FTP_TEST_DIR`
- [x] GitHub → Settings → Rules → regel "Bescherming main": alleen via PR, check *Typecontrole, build en links* verplicht, niet verwijderen/force-pushen *(19-12-2026)*
- [x] GitHub → Settings → Environments → `productie`: *Required reviewers* = eigenaar (extra slot op productie). Omgeving `test` aangemaakt *(19-12-2026)*
- [ ] Sinds 20-12-2026 publiceert productie automatisch bij een merge naar `main`. De controle zit vóór `main` (checks + akkoord eigenaar). *Required reviewers* op `productie` weghalen, anders wacht elke publicatie op een klik.
- [ ] Bij de livegang: account **`deploy-live`** (map `public_html`), secrets `FTP_LIVE_USER`, `FTP_LIVE_PASSWORD`
- [ ] DMARC-record toevoegen in DirectAdmin DNS: `_dmarc` TXT `v=DMARC1; p=none; rua=mailto:info@eldensedraai.nl`
- [ ] Noodprocedure: herstelcodes van GitHub + VedaWeb-inlog veilig bij een bestuurslid

## Lokaal werken

Commits in deze openbare repository gebruiken het anonieme GitHub-adres van de eigenaar (`git config user.email`, alleen voor deze repo ingesteld), zodat er geen privé- of werkmailadres openbaar wordt.


```bash
export PATH="/opt/homebrew/opt/node@24/bin:$PATH"   # Node 24
npm ci
npm run dev        # http://localhost:4321
```

## Jaarlijkse seizoenswissel (januari)

1. Nieuw bestand `src/content/edities/<jaar>.yaml` met datum (Vaderdag = derde zondag van juni) en status `aangekondigd`.
2. Status van de vorige editie op `afgelopen` (of `afgelast`) zetten en het fotoalbum toevoegen.
3. Sponsoren nalopen (`actief: false` voor gestopte sponsoren).

## Bekende aandachtspunten

- **Zet in DirectAdmin nooit "Prefer wildcard certificates" aan.** De DNS-validatie faalt door de trage tweede nameserver van VedaWeb, en dan vernieuwt ook het hoofdcertificaat niet.

- `npm audit` meldt 4 "moderate" kwetsbaarheden in `css-what` (via `svgo`, alleen tijdens de build, niet op de live site). Dependabot neemt de fix mee zodra Astro die oppakt.
- Productie publiceert via FTP. Dat is **niet atomair**: tijdens het uploaden (enkele seconden) kan een bezoeker een mix van oud en nieuw zien.
