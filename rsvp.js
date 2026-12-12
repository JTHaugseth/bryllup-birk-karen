// Sender svar til Google Apps Script, som legger dem inn i et privat Google Sheet.
// Lim inn web app-URL-en fra Apps Script her (se README.md).
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyD5DdLtZVIYr7wkVOM5meoJk1-LyHSteRdWTb836oiWgn74HBT6E1jjTdpVPFkyVy9/exec";

// Myke overganger i skjemaet. Med «redusert bevegelse» skjer alt med en gang.
const rolig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Folder et element ut eller inn (høyde og gjennomsiktighet), og skjuler det helt når det er lukket.
function folde(el, vis, ferdig) {
  if (el._folde) el._folde();               // avbryt en overgang som allerede pågår
  const erSynlig = !el.hidden;
  if (vis === erSynlig && !el.style.height) { if (ferdig) ferdig(); return; }
  if (rolig) { el.hidden = !vis; if (ferdig) ferdig(); return; }

  el.hidden = false;
  const full = el.scrollHeight;
  el.style.overflow = "hidden";
  el.style.height = (vis ? 0 : el.offsetHeight) + "px";
  el.style.opacity = vis ? "0" : "1";
  if (vis) el.style.marginBottom = "0px";
  el.offsetHeight;                           // tving fram startpunktet
  el.style.transition = "height .5s ease, opacity .45s ease, margin-bottom .5s ease";
  el.style.height = (vis ? full : 0) + "px";
  el.style.opacity = vis ? "1" : "0";
  el.style.marginBottom = vis ? "" : "0px";

  let t;
  const slutt = () => {
    clearTimeout(t);
    el.removeEventListener("transitionend", paSlutt);
    el._folde = null;
    if (!vis) el.hidden = true;
    ["overflow", "height", "opacity", "transition", "marginBottom"].forEach((k) => (el.style[k] = ""));
    if (ferdig) ferdig();
  };
  const paSlutt = (e) => { if (e.target === el && e.propertyName === "height") slutt(); };
  el.addEventListener("transitionend", paSlutt);
  t = setTimeout(slutt, 650);
  el._folde = slutt;
}

(function () {
  const form = document.getElementById("rsvp");
  const status = form.querySelector(".status");
  const button = form.querySelector("button[type=submit]");
  const thanks = document.querySelector(".thanks");
  const yesOnly = form.querySelectorAll("[data-show-if-yes]");
  const startedAt = Date.now();

  function updateVisibility() {
    const val = (form.querySelector("input[name=attending]:checked") || {}).value;
    yesOnly.forEach((el) => folde(el, val !== "nei"));
  }
  form.querySelectorAll("input[name=attending]").forEach((r) => r.addEventListener("change", updateVisibility));

  function showError(msg) {
    status.textContent = msg;
    status.classList.remove("error");
    status.offsetWidth;                      // start animasjonen på nytt
    status.classList.add("error");
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "";
    status.classList.remove("error");

    const data = new FormData(form);
    const name = (data.get("name") || "").trim();
    const attending = data.get("attending");
    const guests = parseInt(data.get("guests"), 10);
    const guestNames = data.getAll("guest_name").map((n) => n.trim());

    if (!name) return showError("Skriv inn navnet ditt.");
    if (attending !== "ja" && attending !== "nei") return showError("Velg om du kommer eller ikke.");
    if (attending === "ja" && (!guests || guests < 1 || guests > 10)) return showError("Antall personer må være mellom 1 og 10.");
    if (attending === "ja" && guestNames.some((n) => !n)) {
      const forste = Array.from(form.querySelectorAll(".guest-names input")).find((i) => !i.value.trim());
      if (forste) forste.focus();
      return showError("Skriv inn navnet på alle som kommer.");
    }

    if (SCRIPT_URL.startsWith("LIM_INN")) return showError("Svarskjemaet er ikke koblet til ennå.");

    const body = new URLSearchParams({
      name: name,
      attending: attending,
      guests: attending === "ja" ? String(guests) : "0",
      guestNames: attending === "ja" ? guestNames.join(", ") : "",
      allergies: attending === "ja" ? (data.get("allergies") || "").trim() : "",
      lodging: attending === "ja" ? data.get("lodging") || "" : "",
      message: (data.get("message") || "").trim(),
      website: data.get("website") || "",
      elapsed: String(Date.now() - startedAt),
    });

    button.disabled = true;
    status.textContent = "Sender…";
    try {
      const res = await fetch(SCRIPT_URL, { method: "POST", body: body });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "ukjent feil");
      document.getElementById("thanks-text").textContent =
        attending === "ja" ? "Vi gleder oss til å se deg!" : "Så synd at du ikke kan komme. Takk for at du ga beskjed!";
      form.classList.add("forsvinner");
      setTimeout(() => {
        form.hidden = true;
        thanks.hidden = false;
        thanks.classList.add("kommer");
        window.scrollTo({ top: 0, behavior: rolig ? "auto" : "smooth" });
      }, rolig ? 0 : 450);
    } catch (err) {
      showError("Noe gikk galt. Prøv igjen, eller send oss en melding.");
      button.disabled = false;
    }
  });
})();

// Pluss/minus-knapper for antall personer (lettere å treffe på mobil).
(function () {
  const input = document.getElementById("guests");
  if (!input) return;
  document.querySelectorAll(".stepper [data-step]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const min = Number(input.min) || 1;
      const max = Number(input.max) || 10;
      const now = parseInt(input.value, 10) || min;
      input.value = Math.min(max, Math.max(min, now + Number(btn.dataset.step)));
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.classList.remove("puls");
      input.offsetWidth;
      input.classList.add("puls");
    })
  );
})();

// Ett navnefelt for hver person utover deg selv (Person 2, Person 3 …).
// Det som allerede er skrevet blir stående når antallet endres.
(function () {
  const input = document.getElementById("guests");
  const box = document.getElementById("guest-names");
  if (!input || !box) return;

  function sync() {
    const n = Math.min(10, Math.max(1, parseInt(input.value, 10) || 1)) - 1;
    const rows = box.querySelectorAll(".guest-name:not(.fjernes)");
    for (let i = rows.length - 1; i >= n; i--) {
      const row = rows[i];
      row.classList.add("fjernes");
      row.classList.remove("vis");
      row.querySelector("input").disabled = true;   // sendes ikke med mens den forsvinner
      setTimeout(() => row.remove(), rolig ? 0 : 520);
    }
    for (let i = rows.length; i < n; i++) {
      const id = "guest-name-" + (i + 2);
      const row = document.createElement("div");
      row.className = "guest-name";
      row.innerHTML =
        '<div class="guest-name-inner"><label for="' + id + '">Navn, person ' + (i + 2) + "</label>" +
        '<input type="text" id="' + id + '" name="guest_name" maxlength="100" autocomplete="off" autocapitalize="words" enterkeyhint="next"></div>';
      box.appendChild(row);
      requestAnimationFrame(() => requestAnimationFrame(() => row.classList.add("vis")));
    }
  }
  input.addEventListener("input", sync);
  input.addEventListener("change", sync);
  sync();
})();
