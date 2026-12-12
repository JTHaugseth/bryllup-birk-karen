/* Myke inntoninger: forsiden tones inn trinnvis ved lasting, resten tones inn når det rulles fram.
   Stilene ligger i style.css under «Inntoning». Uten JavaScript, eller med redusert bevegelse, vises alt som vanlig. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('fade')) return;
  window.__fadeOK = true;

  function vis(el, delay) {
    el.style.setProperty('--d', (delay || 0) + 's');
    el.classList.add('inne');
  }

  // 1. Det som synes med en gang: trinnvis ved lasting
  var forst = [
    '.garland:not(.bottom)', 'nav',
    '.hero-text .eyebrow', '.hero-text .names', '.hero-text .date', '.hero-text .skille',
    '.slideshow', '.scroll-hint',
    '.hero.compact .names', '.hero.compact h1', '.hero.compact .lead', '.hero.compact .skille', '.form-wrap'
  ];
  var trinn = 0, lastet = [];
  forst.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      el.dataset.lastet = '1';
      lastet.push([el, 0.1 + trinn * 0.18]);
      trinn++;
    });
  });
  // Vent på skriftene (høyst ett sekund), så navnene ikke hopper mens de tones inn
  var startet = false;
  function start() {
    if (startet) return;
    startet = true;
    requestAnimationFrame(function () { lastet.forEach(function (x) { vis(x[0], x[1]); }); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
  setTimeout(start, 1000);

  // 2. Resten: tones inn når det kommer til syne.
  //    Hjørnerankene nederst følges hver for seg, fordi beholderen deres har null høyde og aldri «synes».
  var resten = document.querySelectorAll(
    '.welcome > *, .details h2, .card, .rsvp-cta > p, footer > p, footer > .flower, .garland.bottom img'
  );
  if (!('IntersectionObserver' in window)) {
    resten.forEach(function (el) { vis(el, 0); });
    return;
  }
  var obs = new IntersectionObserver(function (oppføringer) {
    var i = 0;
    oppføringer.forEach(function (o) {
      if (!o.isIntersecting) return;
      vis(o.target, i * 0.15);   // små forsinkelser når flere kommer inn samtidig, f.eks. kortene
      i++;
      obs.unobserve(o.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  resten.forEach(function (el) { if (!el.dataset.lastet) obs.observe(el); });

  // Helt nederst på siden kommer det siste aldri forbi marginen over, så vis det som gjenstår
  function bunn() {
    if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
    var i = 0;
    resten.forEach(function (el) {
      if (el.classList.contains('inne') || el.dataset.lastet) return;
      vis(el, i++ * 0.15);
      obs.unobserve(el);
    });
  }
  window.addEventListener('scroll', bunn, { passive: true });
  window.addEventListener('resize', bunn);
  setTimeout(bunn, 1200);   // for skjermer der hele siden får plass uten å rulle
})();
