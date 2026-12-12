# Bryllup Karen Elisabeth & Birk

En liten nettside for bryllupet: informasjon om dato, tid og sted for vielse og fest, og en egen side der gjestene kan svare om de kommer. Svarene havner i et privat Google Sheet.

## Filer

| Fil | Hva |
| --- | --- |
| `index.html` | Informasjonssiden |
| `svar.html` | Svarskjemaet |
| `style.css` | Utseende (cream white bakgrunn) |
| `rsvp.js` | Sender svar til Google Sheet |
| `lysbilder.js` | Lysbildefremvisningen på forsiden |
| `animasjon.js` | Inntoningen når siden lastes og når man blar nedover |
| `apps-script/Code.gs` | Scriptet som tar imot svar i Google Sheets |
| `images/` | Blomster, blomsterranker og blomsterkvist |
| `images/galleri/` | Bildene i lysbildefremvisningen |

## 1. Fyll inn riktig informasjon

Midlertidig tekst er merket med `<span class="placeholder">` i koden. Søk etter `placeholder` og `TODO` i `index.html` og `svar.html`:

- Dato, tid og sted for vielse og fest
- Kartlenkene (`ADRESSE+VIELSE` og `ADRESSE+FEST`, bytt mellomrom med `+`)

Når teksten er riktig, kan dere fjerne `<span class="placeholder">` rundt den.

**Bilder:** forsiden har en lysbildefremvisning med bildene i `images/galleri/`. Bildene står i `index.html` under `slideshow`, og det første vises først. Vil dere legge til et bilde, gjør det mindre først (rundt 1800 px på den lengste siden) og fjern stedsinformasjonen, legg det i `images/galleri/` og kopier en av `<img>`-linjene. Med `object-position` kan dere flytte utsnittet opp eller ned.

**Blomster:** pynten er tegnet som SVG i stil med grønne blader og hvite blomster, med lilla peoner kun i hjørnerankene. Hjørnerankene er `images/ranke-1.svg` til `ranke-4.svg` (én per hjørne), skillelinjen under datoen og i bunnen er `images/skille.svg`, kvistene ved overskriftene er `images/kvist.svg`, rankene over kortene er `images/kort-a.svg` og `kort-b.svg`, og de loddrette rankene langs sidene på den midterste skjermen er `images/side-1.svg` og `side-2.svg` (vises bare på brede skjermer). Alle kan byttes ut med egne bilder (PNG eller SVG med gjennomsiktig bakgrunn) ved å beholde filnavnet.

**Etter endringer i CSS eller JavaScript:** øk tallet i `?v=2` (til `?v=3` osv.) der `style.css` og `.js`-filene lenkes inn i `index.html` og `svar.html`. Da henter nettleserne de nye filene med en gang i stedet for å bruke gamle kopier.

## 2. Koble til Google Sheet (ca. 5 minutter)

Gjør dette på Google-kontoen som skal eie svarene (helst Karen eller Birk sin).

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

Test ved å sende et svar fra `svar.html`. En ny fane «Svar» dukker opp i arket med svaret. Kolonnene er Tidspunkt, Navn, Kommer, Antall, Følge (navnene på de andre som kommer), Allergier, Hilsen og Trenger overnatting (Ja, Nei eller tom hvis gjesten ikke svarte).

Har dere allerede en fane «Svar» fra en eldre versjon av scriptet, slett fanen før dere tester (den lages på nytt med riktige kolonner), eller legg til de manglende kolonneoverskriftene selv: «Følge» etter «Antall», og «Trenger overnatting» helt til slutt.

Endrer dere scriptet senere: **Implementer → Administrer implementeringer → rediger → Ny versjon**, så beholder dere samme URL.

### Hvorfor er dette trygt?

- **Arket er privat.** «Alle» i steg 4 betyr bare at alle kan *sende inn* et svar til scriptet, ikke at noen kan se arket.
- **Scriptet kan bare legge til rader.** Det finnes ingen kode i det som leser, endrer eller sletter noe. Det verste noen kan gjøre er å sende falske svar.
- **Spam stoppes:** skjult robot-felle, sjekk av hvor fort skjemaet ble fylt ut, maks lengde på alle felt, og maks 40 svar per 10 minutter.
- **Formler blokkeres**, så ingen kan legge inn noe som kjører i arket.
- **Alt kan angres** med versjonshistorikken i Google Sheets (Fil → Versjonshistorikk).
- Slå på **2-trinnsbekreftelse** på Google-kontoen som eier arket. Det er den eneste veien inn til svarene.

## 3. Nettsiden ligger på GitHub Pages

Siden publiseres automatisk fra `main`-grenen i dette repoet med GitHub Pages, på adressen https://karenogbirk.no. Hver gang dere pusher til `main`, oppdateres siden etter et minutt eller to.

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
