/**
 * Mottar svar fra nettsiden og legger dem til som en ny rad i dette Google Sheet-et.
 *
 * Sikkerhet:
 * - Scriptet kan bare LEGGE TIL rader. Det har ingen kode for å lese, endre eller slette.
 * - Arket selv er privat. Gjestene får aldri lenke eller tilgang til det.
 * - Alle felt sjekkes og kortes ned, og verdier som starter med = + - @ gjøres om
 *   til ren tekst, så ingen kan snike inn formler i arket.
 * - Robot-felle (skjult felt) og en enkel grense for hvor mange svar som kan
 *   komme inn i løpet av kort tid.
 */

const SHEET_NAME = "Svar";
const MAX_PER_10_MIN = 40; // Grense for antall svar totalt per 10 minutter.

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // Robot-felle: mennesker fyller aldri ut dette feltet.
    // Svarer "ok" så roboten ikke skjønner at den ble stoppet.
    if (p.website) return json_({ ok: true });

    // Skjema sendt på under 2 sekunder er nesten alltid en robot.
    if (Number(p.elapsed || 0) < 2000) return json_({ ok: true });

    if (!underRateLimit_()) return json_({ ok: false, error: "For mange svar akkurat nå. Prøv igjen litt senere." });

    const name = clean_(p.name, 100);
    const attending = p.attending === "ja" ? "Ja" : p.attending === "nei" ? "Nei" : "";
    let guests = parseInt(p.guests, 10);
    const allergies = clean_(p.allergies, 300);
    const guestNames = clean_(p.guestNames, 1100); // navnene på de andre som kommer, skilt med komma
    const message = clean_(p.message, 1000);
    // Overnatting: «Ja» = trenger hjelp, «Nei» = ordner selv, tomt = ikke svart
    const lodging = p.lodging === "ja" ? "Ja" : p.lodging === "nei" ? "Nei" : "";

    if (!name) return json_({ ok: false, error: "Mangler navn." });
    if (!attending) return json_({ ok: false, error: "Mangler svar." });
    if (attending === "Ja") {
      if (!(guests >= 1 && guests <= 10)) return json_({ ok: false, error: "Ugyldig antall." });
    } else {
      guests = 0;
    }
    const folge = attending === "Ja" ? guestNames : "";

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet_().appendRow([new Date(), name, attending, guests, folge, allergies, message, attending === "Ja" ? lodging : ""]);
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: "Serverfeil." });
  }
}

// Gir et vennlig svar hvis noen åpner URL-en i nettleseren. Viser ingen data.
function doGet() {
  return json_({ ok: true, message: "Svarskjema for Karen Elisabeth & Birk." });
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(["Tidspunkt", "Navn", "Kommer", "Antall", "Følge", "Allergier", "Hilsen", "Trenger overnatting"]);
    sh.setFrozenRows(1);
  }
  return sh;
}

function clean_(value, maxLen) {
  let s = String(value || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
  // Hindrer formel-injeksjon i regnearket.
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return s;
}

function underRateLimit_() {
  const cache = CacheService.getScriptCache();
  const bucket = "rl_" + Math.floor(Date.now() / 600000); // 10-minutters vindu
  const count = Number(cache.get(bucket) || 0);
  if (count >= MAX_PER_10_MIN) return false;
  cache.put(bucket, String(count + 1), 900);
  return true;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
