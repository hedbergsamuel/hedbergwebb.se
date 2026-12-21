// Gemensamt rörelselager för caseöversikten och kundcasen. Se levande.css.
(function () {
  const rot = document.documentElement;
  rot.classList.add('levande');
  const sidor = [...document.querySelectorAll('main > .sida')];
  if (!sidor.length) return;

  // Färgskarvar: varje sektion tonar in från färgen på sektionen ovanför.
  let fore = null;
  sidor.forEach(sida => {
    const farg = getComputedStyle(sida).backgroundColor;
    if (fore && fore !== farg) {
      sida.classList.add('skarv');
      sida.style.setProperty('--fore', fore);
      sida.style.setProperty('--egen', farg);
    }
    fore = farg;
  });
  rot.style.setProperty('--topp', getComputedStyle(sidor[0]).backgroundColor);

  // Webbläsarens färg följer sektionen högst upp på skärmen.
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && 'IntersectionObserver' in window) {
    const toppen = new IntersectionObserver(poster => {
      poster.forEach(p => {
        if (p.isIntersecting) meta.content = getComputedStyle(p.target).backgroundColor;
      });
    }, {rootMargin: '0px 0px -99% 0px'});
    sidor.forEach(s => toppen.observe(s));
  }

  // Avslutningens rubrik delas upp i ord som kan stiga fram ett i taget.
  const rubrik = document.querySelector('.kontakt h2');
  if (rubrik && !rubrik.querySelector('.ord')) {
    rubrik.setAttribute('aria-label', rubrik.textContent.trim());
    const ord = rubrik.textContent.trim().split(/\s+/);
    rubrik.innerHTML = ord.map((o, n) =>
      '<span class="ord" aria-hidden="true"><span style="--n:' + n + '">' + o + '</span></span>'
    ).join(' ');
  }

  // Avslutningen spelas upp först när den fyller en bra bit av skärmen.
  const kontakt = document.querySelector('.kontakt');
  if (kontakt) {
    if (!('IntersectionObserver' in window)) kontakt.classList.add('framme');
    else new IntersectionObserver((poster, iakttagare) => {
      if (!poster.some(p => p.isIntersecting)) return;
      kontakt.classList.add('framme');
      iakttagare.disconnect();
    }, {threshold: .5}).observe(kontakt);
  }
})();
