// Sender svar til Google Apps Script, som legger dem inn i et privat Google Sheet.
// Lim inn web app-URL-en fra Apps Script her (se README.md).
const SCRIPT_URL = "LIM_INN_APPS_SCRIPT_URL_HER";

(function () {
  const form = document.getElementById("rsvp");
  const status = form.querySelector(".status");
  const button = form.querySelector("button[type=submit]");
  const thanks = document.querySelector(".thanks");
  const yesOnly = form.querySelectorAll("[data-show-if-yes]");
  const startedAt = Date.now();

  function updateVisibility() {
    const val = (form.querySelector("input[name=attending]:checked") || {}).value;
    yesOnly.forEach((el) => (el.hidden = val === "nei"));
  }
  form.querySelectorAll("input[name=attending]").forEach((r) => r.addEventListener("change", updateVisibility));

  function showError(msg) {
    status.textContent = msg;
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

    if (!name) return showError("Skriv inn navnet ditt.");
    if (attending !== "ja" && attending !== "nei") return showError("Velg om du kommer eller ikke.");
    if (attending === "ja" && (!guests || guests < 1 || guests > 10)) return showError("Antall personer må være mellom 1 og 10.");

    if (SCRIPT_URL.startsWith("LIM_INN")) return showError("Svarskjemaet er ikke koblet til ennå.");

    const body = new URLSearchParams({
      name: name,
      attending: attending,
      guests: attending === "ja" ? String(guests) : "0",
      allergies: attending === "ja" ? (data.get("allergies") || "").trim() : "",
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
      form.hidden = true;
      document.getElementById("thanks-text").textContent =
        attending === "ja" ? "Vi gleder oss til å se deg!" : "Så synd at du ikke kan komme. Takk for at du ga beskjed!";
      thanks.hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      showError("Noe gikk galt. Prøv igjen, eller send oss en melding.");
      button.disabled = false;
    }
  });
})();
