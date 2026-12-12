// Lysbildefremvisning på forsiden: bildene toner over i hverandre.
(function () {
  const root = document.querySelector(".slideshow");
  if (!root) return;
  const slides = Array.from(root.querySelectorAll(".slides img"));
  const dotsWrap = root.querySelector(".dots");
  if (slides.length < 2) return;

  const INTERVAL = 6000;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = slides.findIndex((s) => s.classList.contains("active"));
  if (current < 0) current = 0;
  let timer = null;

  const dots = slides.map((img, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Bilde " + (i + 1) + " av " + slides.length);
    b.addEventListener("click", () => { show(i); restart(); });
    dotsWrap.appendChild(b);
    return b;
  });

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("active", k === current));
    dots.forEach((d, k) => d.setAttribute("aria-current", k === current ? "true" : "false"));
  }

  function restart() {
    clearInterval(timer);
    if (!still) timer = setInterval(() => show(current + 1), INTERVAL);
  }

  // Sveip på mobil
  let startX = null;
  root.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  root.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) { show(current + (dx < 0 ? 1 : -1)); restart(); }
    startX = null;
  });

  // Pause når fanen ikke er synlig
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearInterval(timer); else restart();
  });

  show(current);
  restart();
})();
