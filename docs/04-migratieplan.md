# 4. Migratie van WordPress naar de nieuwe site

*Herzien 19-12-2026: de hosting blijft bij VedaWeb (besluit 1). De DNS en de e-mail veranderen daardoor niet.*

## 4.1 Uitgangspunten

1. **Geen enkele bestaande URL gaat verloren.** Alle 8 pagina-URL's blijven exact gelijk (`/wielerronde/`, `/fotos/` …). Er zijn nauwelijks redirects nodig. Dat is de veiligste manier om SEO-waarde te behouden.
2. **De DNS en de e-mail worden niet aangeraakt.** De site blijft op dezelfde server en hetzelfde IP-adres. Alleen de bestanden in de webmap veranderen.
3. **De oude site blijft bewaard** (bestanden + database) tot minimaal 30 dagen na de livegang.
4. **Terugdraaien kan altijd:** WordPress terugzetten is de oude map terugzetten.

## 4.2 Wat er aan het domein hangt (blijft zo)

| Record | Waarde | Na migratie |
|---|---|---|
| `A` / `AAAA` eldensedraai.nl + www | 185.233.212.37 / 2a00:5140:… (VedaWeb) | ongewijzigd |
| `MX` | `spamfilter.vedaweb.nl` | ongewijzigd |
| SPF / DKIM | aanwezig | ongewijzigd |
| `_dmarc` | **ontbreekt** | **toevoegen** (`p=none` + rapportage, 5 minuten werk in DirectAdmin) |
| `test.eldensedraai.nl` | – | **nieuw**: subdomein voor de testomgeving |
| DNSSEC | aan | ongewijzigd |

## 4.3 Opbouw op de server

```
/home/…/domains/eldensedraai.nl/
├── public_html/           ← nu WordPress, straks de nieuwe site
├── wordpress-archief/     ← WordPress na de livegang (niet publiek bereikbaar)
└── …
/home/…/domains/test.eldensedraai.nl/
└── public_html/           ← testomgeving (wachtwoord), wordt gevuld door GitHub Actions
```

Heeft het pakket SSH-toegang, dan publiceren we "atomair": elke versie in een eigen map en `public_html` wijst naar de actieve versie. Zonder SSH gebruiken we SFTP/FTPS en synchroniseren we alleen de gewijzigde bestanden. Bij een site van deze omvang duurt dat enkele seconden.

## 4.4 Draaiboek livegang

> **Uitgewerkt in [08-livegang.md](08-livegang.md)** (met afvinklijsten, rooktest en een terugvalplan in drie stappen). Hieronder de oorspronkelijke samenvatting.

**Voorbereiding (1–2 weken vóór)**
1. Volledige back-up van WordPress (bestanden + database-export via DirectAdmin), lokaal én buiten de server bewaren.
2. Content-export via de REST API (al getest, werkt) naar bestanden in de repository. Foto's optimaliseren.
3. De nieuwe site staat compleet op `test.eldensedraai.nl` en is daar getest: inhoud, formulieren (versturen naar info@), mobiel, toegankelijkheid, Lighthouse.
4. Redirect-lijst (`.htaccess`) klaar en getest op de testomgeving.
5. Search Console-toegang geregeld (verificatie via DNS-TXT).

**Livegang (een doordeweekse ochtend, buiten de evenementperiode, ±30 minuten)**
1. De WordPress-bestanden uit `public_html` verplaatsen naar `wordpress-archief/`. De testomgeving staat als apart domein in `domains/test.eldensedraai.nl/` en wordt hierdoor niet geraakt.
2. De GitHub-workflow "publiceer productie" starten. Die zet de nieuwe site in `public_html`.
3. Rooktest: alle oude URL's, redirects, formulieren, https, een testmail.
4. Sitemap indienen in Google Search Console.

**Terugvalplan:** `public_html` leegmaken en de inhoud van `wordpress-archief/` terugzetten. De database is niet aangeraakt, dus WordPress werkt direct weer. Dat kost een paar minuten.

**Na de livegang**
- 30 dagen: het archief laten staan. Daarna de WordPress-database en -bestanden verwijderen (nog aanwezig = nog aanvalsoppervlak) en de back-up buiten de server bewaren.
- 404-meldingen in Search Console controleren en ontbrekende redirects toevoegen.

## 4.5 Redirects (via `.htaccess` op VedaWeb)

De regels staan in `public/.htaccess` en gaan bij de livegang mee naar de productieserver. De testomgeving gebruikt ze niet (daar staat de wachtwoordbeveiliging in `.htaccess`). `/fotos/` verwijst nu naar het archief `/edities/`.

| Oud | Nieuw | Type |
|---|---|---|
| `/wielerronde/`, `/beachvolleybal/`, `/braderie/`, `/dikke-banden-race/`, `/fotos/`, `/vrijwilligers/`, `/persbericht/` | zelfde URL | – |
| `/dikke-banden-race` (zonder slash) | `/dikke-banden-race/` | 301 |
| `/persbericht/` | eventueel `/nieuws/2026-eldense-draai-gaat-niet-door/` | 301 |
| `/feed/`, `/comments/feed/` | `/` (of een nieuwe nieuws-feed) | 301 |
| `/author/*`, `/wp-sitemap*.xml` | `/`, `/sitemap-index.xml` | 301 |
| `/wp-content/uploads/…` waar extern naar gelinkt wordt | nieuwe afbeeldingslocatie | 301 |
| `/wp-admin/*`, `/wp-login.php`, `/xmlrpc.php` | – | 410 |
| http → https, eldensedraai.nl → www (of andersom) | één canonieke variant | 301 |

## 4.6 E-mail

Er verandert niets. De mail blijft bij VedaWeb. Wel aanbevolen: een **DMARC-record** toevoegen.

## 4.7 Planning ten opzichte van het evenement

De Eldense Draai valt op **Vaderdag, zondag 20 juni 2027**.

- **Livegang uiterlijk half maart 2027**, ruim voordat de inschrijvingen openen.
- **Bevriezing (alleen content, geen techniek)** vanaf 1 mei tot na het evenement.
