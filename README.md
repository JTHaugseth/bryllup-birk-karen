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

## 3. Legg nettsiden ut (Netlify, gratis)

1. Gå til [app.netlify.com](https://app.netlify.com) og logg inn med GitHub.
2. **Add new site → Import an existing project → GitHub**, og velg dette repoet.
3. La build-innstillingene stå tomme og klikk **Deploy**.
4. Under **Site configuration → Change site name** kan dere velge f.eks. `karenogbirk.netlify.app`.

Hver gang dere pusher til GitHub, oppdateres siden automatisk.

## 4. Koble til karenogbirk.no

1. I Netlify: **Domain management → Add a domain**, skriv `karenogbirk.no` og bekreft.
2. Netlify foreslår å bruke **Netlify DNS** og viser fire navnetjenere. Velg det.
3. Logg inn der domenet ble kjøpt (f.eks. Domeneshop) og bytt **navnetjenere** for `karenogbirk.no` til de fire Netlify viste.
4. Vent. Det tar som regel fra noen minutter til noen timer. Netlify setter opp HTTPS automatisk når domenet virker.
5. Sjekk at både `karenogbirk.no` og `www.karenogbirk.no` åpner siden.

Vil dere heller beholde DNS hos domeneselskapet, velg «external DNS» i Netlify og legg inn nøyaktig de postene Netlify viser.

Vil dere teste lokalt først, åpne `index.html` direkte i nettleseren.
