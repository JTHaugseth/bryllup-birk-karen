# Bryllup Birk & Karen

En liten nettside for bryllupet: informasjon om dato, tid og sted for vielse og fest, og en egen side der gjestene kan svare om de kommer. Svarene havner i et privat Google Sheet.

## Filer

| Fil | Hva |
| --- | --- |
| `index.html` | Informasjonssiden |
| `svar.html` | Svarskjemaet |
| `style.css` | Utseende (cream white bakgrunn) |
| `rsvp.js` | Sender svar til Google Sheet |
| `apps-script/Code.gs` | Scriptet som tar imot svar i Google Sheets |
| `images/` | Blomster og bilde |

## 1. Fyll inn riktig informasjon

Alt som er utheva med gul bakgrunn på siden er midlertidig tekst. Søk etter `placeholder` og `TODO` i `index.html`:

- Dato, tid og sted for vielse og fest
- Kartlenkene (`ADRESSE+VIELSE` og `ADRESSE+FEST`, bytt mellomrom med `+`)
- Svarfrist

Når teksten er riktig, fjern `<span class="placeholder">` rundt den (eller slett `.placeholder`-regelen i `style.css`).

**Bilde:** legg bildet av Birk og Karen i `images/bilde.jpg` og bytt `images/bilde-placeholder.svg` til `images/bilde.jpg` i `index.html`.

**Blomster:** bytt ut `images/blomster.svg` med blomstene fra invitasjonen (PNG eller SVG med gjennomsiktig bakgrunn fungerer best). Behold filnavnet, eller oppdater de tre stedene den brukes.

## 2. Koble til Google Sheet (ca. 5 minutter)

Gjør dette på Google-kontoen som skal eie svarene (helst Birk eller Karen sin).

1. Lag et nytt Google Sheet, for eksempel «Bryllup svar». **Ikke del det med noen** utenom brudeparet.
2. Velg **Utvidelser → Apps Script**.
3. Slett alt i `Code.gs` der, og lim inn innholdet fra `apps-script/Code.gs` i dette prosjektet. Lagre.
4. Klikk **Implementer → Ny implementering**. Velg type **Nettapp**.
   - Beskrivelse: `Svarskjema`
   - Kjør som: **Meg**
   - Hvem har tilgang: **Alle**
5. Klikk **Implementer** og godkjenn tilgangen Google ber om. Google kan vise «Google har ikke bekreftet denne appen». Det er fordi dere har laget den selv. Klikk **Avansert → Gå til (prosjektnavn)**.
6. Kopier **URL-en til nettappen** (slutter på `/exec`).
7. Lim den inn i `rsvp.js` på linja `const SCRIPT_URL = "...";`.

Test ved å sende et svar fra `svar.html`. En ny fane «Svar» dukker opp i arket med svaret.

Endrer dere scriptet senere: **Implementer → Administrer implementeringer → rediger → Ny versjon**, så beholder dere samme URL.

### Hvorfor er dette trygt?

- **Arket er privat.** «Alle» i steg 4 betyr bare at alle kan *sende inn* et svar til scriptet, ikke at noen kan se arket.
- **Scriptet kan bare legge til rader.** Det finnes ingen kode i det som leser, endrer eller sletter noe. Det verste noen kan gjøre er å sende falske svar.
- **Spam stoppes:** skjult robot-felle, sjekk av hvor fort skjemaet ble fylt ut, maks lengde på alle felt, og maks 40 svar per 10 minutter.
- **Formler blokkeres**, så ingen kan legge inn noe som kjører i arket.
- **Alt kan angres** med versjonshistorikken i Google Sheets (Fil → Versjonshistorikk).
- Slå på **2-trinnsbekreftelse** på Google-kontoen som eier arket. Det er den eneste veien inn til svarene.

## 3. Nettsiden ligger på GitHub Pages

Siden publiseres automatisk fra `main`-grenen i dette repoet med GitHub Pages, på adressen https://karenogbirk.no. Hver gang dere pusher til `main`, oppdateres siden etter et minutt eller to. Fila `CNAME` forteller GitHub hvilket domene siden skal bruke. Ikke slett den.

Repoet er offentlig (det kreves for GitHub Pages på en gratis konto). Det er greit: koden inneholder ingenting hemmelig, og svarene ligger i det private Google Sheet-et.

## 4. DNS for karenogbirk.no

Legg inn disse postene der domenet ble kjøpt, og slett eventuelle gamle A-, AAAA- eller CNAME-poster for `@` og `www` først:

| Type | Navn / vert | Verdi |
| --- | --- | --- |
| A | @ (tomt) | 185.199.108.153 |
| A | @ (tomt) | 185.199.109.153 |
| A | @ (tomt) | 185.199.110.153 |
| A | @ (tomt) | 185.199.111.153 |
| AAAA | @ (tomt) | 2606:50c0:8000::153 |
| AAAA | @ (tomt) | 2606:50c0:8001::153 |
| AAAA | @ (tomt) | 2606:50c0:8002::153 |
| AAAA | @ (tomt) | 2606:50c0:8003::153 |
| CNAME | www | jthaugseth.github.io |

Det tar fra noen minutter til noen timer før domenet virker. Gå så til repoet på GitHub, **Settings → Pages**, og huk av **Enforce HTTPS** når den blir tilgjengelig.

Vil dere teste lokalt først, åpne `index.html` direkte i nettleseren.
