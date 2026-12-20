<?php
/**
 * Formulierverwerking voor eldensedraai.nl (VedaWeb, PHP 8.3).
 *
 * Eén script voor alle formulieren (vrijwilliger, contact, kraam, sponsor).
 * Het mailt de inzending naar de stichting en slaat NIETS op (geen database,
 * geen bestanden met persoonsgegevens). Alleen een anonieme teller per IP-hash
 * in de tijdelijke map, om misbruik te beperken.
 *
 * Werkt zonder JavaScript: na verzenden volgt een doorverwijzing naar
 * /bedankt/ of terug naar het formulier met ?fout=...#formulier.
 *
 * Zie docs/07-formulieren.md.
 */

declare(strict_types=1);

date_default_timezone_set('Europe/Amsterdam');

const ONTVANGER = 'info@eldensedraai.nl';
const AFZENDER = 'info@eldensedraai.nl';
const TOEGESTANE_HOSTS = ['www.eldensedraai.nl', 'eldensedraai.nl', 'test.eldensedraai.nl'];
const MAX_PER_KWARTIER = 5;

/** Velden per formulier: naam => [label, verplicht, max. lengte, soort, opties] */
const FORMULIEREN = [
    'vrijwilliger' => [
        'titel' => 'Aanmelding vrijwilliger',
        'pagina' => '/vrijwilligers/',
        'velden' => [
            'naam' => ['Naam', true, 100, 'tekst'],
            'email' => ['E-mail', true, 150, 'email'],
            'telefoon' => ['Telefoon', false, 30, 'tekst'],
            'taken' => ['Helpen bij', false, 0, 'keuzes', [
                'verkeersregelaar' => 'Verkeersregelaar',
                'opbouw' => 'Opbouw en afbouw',
                'beachvolleybal' => 'Beachvolleybal',
                'horeca' => 'Horeca',
                'overal' => 'Maakt niet uit',
            ]],
            'dagdeel' => ['Beschikbaar', true, 0, 'keuze', [
                'ochtend' => 'Ochtend',
                'middag' => 'Middag',
                'hele-dag' => 'De hele dag',
            ]],
            'opmerking' => ['Opmerking', false, 2000, 'lang'],
        ],
    ],
    'contact' => [
        'titel' => 'Contactformulier',
        'pagina' => '/contact/',
        'velden' => [
            'naam' => ['Naam', true, 100, 'tekst'],
            'email' => ['E-mail', true, 150, 'email'],
            'onderwerp' => ['Onderwerp', true, 0, 'keuze', [
                'vraag' => 'Vraag over het evenement',
                'bewoner' => 'Ik woon aan het parcours',
                'pers' => 'Pers',
                'overig' => 'Iets anders',
            ]],
            'bericht' => ['Bericht', true, 4000, 'lang'],
        ],
    ],
    'kraam' => [
        'titel' => 'Aanvraag kraam braderie',
        'pagina' => '/braderie/',
        'velden' => [
            'naam' => ['Naam', true, 100, 'tekst'],
            'organisatie' => ['Bedrijf of vereniging', false, 150, 'tekst'],
            'email' => ['E-mail', true, 150, 'email'],
            'telefoon' => ['Telefoon', false, 30, 'tekst'],
            'aanbod' => ['Wat wil je verkopen of laten zien?', true, 2000, 'lang'],
            'opmerking' => ['Opmerking', false, 2000, 'lang'],
        ],
    ],
    'beachvolleybal' => [
        'titel' => 'Inschrijving beachvolleybal',
        'pagina' => '/beachvolleybal/',
        'velden' => [
            'teamnaam' => ['Teamnaam', true, 80, 'tekst'],
            'naam' => ['Contactpersoon', true, 100, 'tekst'],
            'email' => ['E-mail', true, 150, 'email'],
            'telefoon' => ['Telefoon (voor het betaalverzoek)', true, 30, 'tekst'],
            'spelers' => ['Spelers', false, 1000, 'lang'],
            'opmerking' => ['Opmerking', false, 2000, 'lang'],
        ],
    ],
    'sponsor' => [
        'titel' => 'Interesse sponsoring',
        'pagina' => '/sponsoren/',
        'velden' => [
            'naam' => ['Naam', true, 100, 'tekst'],
            'bedrijf' => ['Bedrijf', true, 150, 'tekst'],
            'email' => ['E-mail', true, 150, 'email'],
            'telefoon' => ['Telefoon', false, 30, 'tekst'],
            'pakket' => ['Interesse in', false, 60, 'tekst'],
            'bericht' => ['Bericht', false, 4000, 'lang'],
        ],
    ],
];

/** Stuur de bezoeker door (303: na POST altijd een GET). */
function naar(string $pad): never
{
    header('Location: ' . $pad, true, 303);
    exit;
}

/** Terug naar het formulier met een foutcode. */
function fout(string $pagina, string $code): never
{
    naar($pagina . '?fout=' . rawurlencode($code) . '#formulier');
}

/** Tekst opschonen: geen stuurtekens (wel regeleinden bij lange tekst), witruimte bijknippen. */
function schoon(string $waarde, bool $regels): string
{
    $waarde = str_replace("\r\n", "\n", $waarde);
    $patroon = $regels ? '/[\x00-\x09\x0B-\x1F\x7F]/u' : '/[\x00-\x1F\x7F]/u';
    return trim((string) preg_replace($patroon, '', $waarde));
}

// --- Alleen POST, alleen vanaf onze eigen site ------------------------------

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit('Alleen versturen via het formulier.');
}

$host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
$herkomst = (string) ($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '');
$herkomstHost = strtolower((string) parse_url($herkomst, PHP_URL_HOST));
if (!in_array($host, TOEGESTANE_HOSTS, true) || ($herkomst !== '' && $herkomstHost !== $host)) {
    http_response_code(403);
    exit('Niet toegestaan.');
}
$isTest = str_starts_with($host, 'test.');

$soort = (string) ($_POST['formulier'] ?? '');
if (!isset(FORMULIEREN[$soort])) {
    http_response_code(400);
    exit('Onbekend formulier.');
}
$formulier = FORMULIEREN[$soort];
$pagina = $formulier['pagina'];

// --- Spam: verborgen veld en invultijd ---------------------------------------

// Mensen zien het veld "website" niet; bots vullen het in. Doe dan alsof het gelukt is.
if (trim((string) ($_POST['website'] ?? '')) !== '') {
    naar('/bedankt/');
}
// JavaScript zet bij verzenden hoeveel milliseconden de pagina open was (los van de klok
// van de bezoeker). Binnen 3 seconden ingevuld en verstuurd = bot. Zonder JavaScript: geen controle.
$verstreken = (int) ($_POST['t'] ?? 0);
if ($verstreken > 0 && $verstreken < 3000) {
    naar('/bedankt/');
}

// --- Maximaal aantal inzendingen per IP-adres --------------------------------

$teller = sys_get_temp_dir() . '/eldense-draai-' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . __FILE__);
$nu = time();
$momenten = [];
if (is_file($teller)) {
    $momenten = array_filter(
        array_map('intval', explode(',', (string) file_get_contents($teller))),
        fn(int $m) => $m > $nu - 900,
    );
}
if (count($momenten) >= MAX_PER_KWARTIER) {
    fout($pagina, 'te-vaak');
}

// --- Velden controleren -------------------------------------------------------

$regels = [];
$antwoordAan = '';
foreach ($formulier['velden'] as $naam => $veld) {
    [$label, $verplicht, $max, $type] = $veld;
    $opties = $veld[4] ?? [];

    if ($type === 'keuzes') {
        $gekozen = array_values(array_intersect(array_keys($opties), (array) ($_POST[$naam] ?? [])));
        if ($verplicht && $gekozen === []) {
            fout($pagina, 'ontbreekt');
        }
        $waarde = implode(', ', array_map(fn($k) => $opties[$k], $gekozen));
    } elseif ($type === 'keuze') {
        $sleutel = (string) ($_POST[$naam] ?? '');
        if (!isset($opties[$sleutel])) {
            if ($verplicht) {
                fout($pagina, 'ontbreekt');
            }
            $waarde = '';
        } else {
            $waarde = $opties[$sleutel];
        }
    } else {
        $waarde = schoon((string) ($_POST[$naam] ?? ''), $type === 'lang');
        if ($verplicht && $waarde === '') {
            fout($pagina, 'ontbreekt');
        }
        if (mb_strlen($waarde) > $max) {
            fout($pagina, 'te-lang');
        }
        if ($type === 'email' && $waarde !== '') {
            if (!filter_var($waarde, FILTER_VALIDATE_EMAIL)) {
                fout($pagina, 'email');
            }
            $antwoordAan = $waarde;
        }
    }

    if ($waarde !== '') {
        $regels[] = $type === 'lang' ? "{$label}:\n{$waarde}\n" : "{$label}: {$waarde}";
    }
}

// --- Mail versturen -----------------------------------------------------------

$naamAfzender = schoon((string) ($_POST['naam'] ?? ''), false);
$teamnaam = schoon((string) ($_POST['teamnaam'] ?? ''), false);
if ($soort === 'beachvolleybal' && $teamnaam !== '') {
    $naamAfzender = $teamnaam . ' (' . $naamAfzender . ')';
}
$onderwerp = ($isTest ? '[TEST] ' : '') . $formulier['titel'] . ' – ' . $naamAfzender;
$tekst = implode("\n", $regels)
    . "\n\n--\nVerstuurd via het formulier op https://{$host}{$pagina} op " . date('d-m-Y H:i')
    . "\nBeantwoorden kan direct: de afzender staat als antwoordadres ingesteld.\n";

$kopregels = [
    'From' => mb_encode_mimeheader('Website Eldense Draai', 'UTF-8') . ' <' . AFZENDER . '>',
    'Reply-To' => $antwoordAan,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => '8bit',
    'X-Mailer' => 'eldensedraai.nl',
];

$verstuurd = mail(
    ONTVANGER,
    mb_encode_mimeheader($onderwerp, 'UTF-8'),
    $tekst,
    $kopregels,
    '-f' . AFZENDER,
);

if (!$verstuurd) {
    error_log('Eldense Draai: formulier "' . $soort . '" kon niet worden gemaild.');
    fout($pagina, 'mislukt');
}

$momenten[] = $nu;
@file_put_contents($teller, implode(',', $momenten), LOCK_EX);

naar('/bedankt/?voor=' . rawurlencode($soort));
