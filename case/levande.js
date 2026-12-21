// Gemensamt rörelselager för caseöversikten och kundcasen. Se levande.css.
(function () {
  const rot = document.documentElement;
  rot.classList.add('levande');
  // Varje sida klipper sina skarvar med en egen sax, se levande.css.
  const sax = {'fast-minit': 'sula', 'renprodukter-bohuslan': 'fjall', 'thai-lam-dee': 'markis'};
  rot.dataset.kant = sax[location.pathname.split('/')[2]] || 'riven';
  const sidor = [...document.querySelectorAll('main > .sida')];
  if (!sidor.length) return;

  // Färgskarvar: varje sektion tonar in från färgen på sektionen ovanför.
  let fore = null;
  sidor.forEach(sida => {
    const farg = getComputedStyle(sida).backgroundColor;
    if (fore && fore !== farg && !sida.classList.contains('kontakt')) {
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

  // Natten faller, som på startsidan: avslutningen bär först samma tema som sektionen ovanför.
  // När den når mitten av skärmen byter alla sektioner till natt samtidigt, så att allt som syns
  // glider över tillsammans och ingen kant uppstår. Tillbaka när man scrollar upp.
  const natt = document.querySelector('main > .kontakt');
  const ovan = natt && natt.previousElementSibling;
  if (natt && ovan && ovan.dataset.tema) {
    const nattTema = natt.dataset.tema;
    const egna = sidor.map(s => s.dataset.tema);
    const ovanTema = ovan.dataset.tema;
    natt.dataset.tema = ovanTema;
    let vantar = 0, nu = null;
    const kolla = () => {
      vantar = 0;
      const ner = natt.getBoundingClientRect().top < innerHeight * .5;
      if (ner === nu) return;
      nu = ner;
      rot.classList.toggle('natten', ner);
      sidor.forEach((s, n) => { s.dataset.tema = ner ? nattTema : s === natt ? ovanTema : egna[n]; });
    };
    const fraga = () => { if (!vantar) vantar = requestAnimationFrame(kolla); };
    addEventListener('scroll', fraga, {passive: true});
    addEventListener('resize', fraga, {passive: true});
    kolla();
  }

  // Ljuslagret följer temat på sektionen mitt på skärmen.
  // Varje lager ligger direkt i sidan, så att det blandas med innehållet under det.
  ['lampa', 'glod', 'skymning', 'stjarnor'].forEach(namn => {
    const lager = document.createElement('i');
    lager.className = 'lv-ljus ' + namn; lager.setAttribute('aria-hidden', 'true');
    document.body.appendChild(lager);
  });
  let ljusRuta = 0;
  const tand = () => {
    ljusRuta = 0;
    const mitt = innerHeight / 2;
    const s = sidor.find(x => { const b = x.getBoundingClientRect(); return b.top <= mitt && b.bottom > mitt; });
    if (s && rot.dataset.ljus !== s.dataset.tema) rot.dataset.ljus = s.dataset.tema;
  };
  const ljusFraga = () => { if (!ljusRuta) ljusRuta = requestAnimationFrame(tand); };
  addEventListener('scroll', ljusFraga, {passive: true});
  tand();

  // Rutnätet glider med 30 % av scrollningen, så att det ligger längre bak än innehållet.
  const rutnat = () => rot.style.setProperty('--rutglid', Math.round((rot.scrollHeight - innerHeight) * .3) + 'px');
  rutnat(); addEventListener('resize', rutnat, {passive: true}); addEventListener('load', rutnat);

  // Avslutningens himmel och rutnät fortsätter in under sidfoten.
  const fot = document.querySelector('footer.sidfot');
  if (natt && fot) {
    const mat = () => natt.style.setProperty('--fot', fot.offsetHeight + 'px');
    mat(); addEventListener('resize', mat, {passive: true});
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

  // Skärmar som scrollar igenom kundens riktiga sida.
  // data-rull="scroll": följer läsarens egen scrollning, med lite eftersläp som en riktig tumme.
  // data-rull="bladdra": någon bläddrar i lugn takt när skärmen syns, och börjar om från toppen.
  // data-rull="glid": sidan glider mjukt och obrutet nedåt av sig själv när den syns. Skärmar i
  // samma figur delar klocka, så datorn och mobilen glider i takt.
  const rullar = [...document.querySelectorAll('.rull[data-rull]')];
  const rorlig = matchMedia('(prefers-reduced-motion: no-preference)');
  if (rullar.length && rorlig.matches && 'IntersectionObserver' in window) {
    const lagen = rullar.map(el => ({
      el, bana: el.querySelector('.rull-bana'), typ: el.dataset.rull,
      ref: el.closest('figure, .visning') || el, nu: 0, mal: 0, syns: false, start: 0
    }));
    const mjuk = t => t * t * (3 - 2 * t);
    const ut = t => 1 - Math.pow(1 - t, 4);
    // Står still, accelererar mjukt under de första sekunderna, glider i jämn fart och bromsar in mot botten.
    const fart = t => {
      const a = .3, b = .25, v = 1 / (1 - a / 2 - b / 2);
      if (t < a) return v * t * t / (2 * a);
      if (t > 1 - b) return 1 - v * (1 - t) * (1 - t) / (2 * b);
      return v * (t - a / 2);
    };
    const inUt = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const satt = r => {
      const langd = Math.max(0, r.bana.offsetHeight - r.el.clientHeight);
      r.bana.style.translate = '0 ' + (-r.nu * langd).toFixed(1) + 'px';
    };
    // Bläddrandet: stanna, svep, stanna … ner till botten, vila, och glid tillbaka upp.
    const steg = [];
    [0, .15, .31, .48, .65, .83, 1].reduce((fran, till) => {
      if (till > fran) steg.push({fran, till, tid: 650, kurva: ut}, {fran: till, till, tid: 750});
      return till;
    });
    steg.unshift({fran: 0, till: 0, tid: 700});
    steg.push({fran: 1, till: 1, tid: 1200}, {fran: 1, till: 0, tid: 1100, kurva: inUt});
    const glid = [
      {fran: 0, till: 0, tid: 700}, {fran: 0, till: 1, tid: 4800, kurva: fart},
      {fran: 1, till: 1, tid: 1500}, {fran: 1, till: 0, tid: 1100, kurva: inUt}
    ];
    const lopp = {bladdra: steg, glid};
    const varv = {};
    for (const k in lopp) varv[k] = lopp[k].reduce((s, x) => s + x.tid, 0);
    const bladdra = (r, tid) => {
      let t = (tid - r.start) % varv[r.typ];
      for (const x of lopp[r.typ]) {
        if (t <= x.tid) { r.nu = x.fran + (x.till - x.fran) * (x.kurva ? x.kurva(t / x.tid) : 1); return; }
        t -= x.tid;
      }
    };
    const malFor = r => {
      const b = r.ref.getBoundingClientRect(), h = innerHeight;
      const p = (h * .9 - (b.top + b.height / 2)) / (h * .75);
      return mjuk(Math.min(1, Math.max(0, p)));
    };
    let ruta = 0;
    const bild = tid => {
      ruta = 0;
      let mer = false;
      for (const r of lagen) {
        if (!r.syns) continue;
        if (lopp[r.typ]) {
          if (!r.start) r.start = (lagen.find(x => x !== r && x.ref === r.ref && x.start) || {}).start || tid;
          bladdra(r, tid); mer = true;
        } else {
          r.mal = malFor(r);
          r.nu += (r.mal - r.nu) * .12;
          if (Math.abs(r.mal - r.nu) < .0004) r.nu = r.mal; else mer = true;
        }
        satt(r);
      }
      if (mer) ruta = requestAnimationFrame(bild);
    };
    const kor = () => { if (!ruta && !document.hidden) ruta = requestAnimationFrame(bild); };
    const syn = new IntersectionObserver(poster => {
      poster.forEach(p => {
        const r = lagen.find(x => x.el === p.target);
        r.syns = p.isIntersecting;
        if (r.syns && lopp[r.typ] && r.start) {
          const gang = lagen.find(x => x !== r && x.ref === r.ref && x.syns && x.start);
          r.start = gang ? gang.start : performance.now() - r.stopp;
        }
        if (!r.syns && lopp[r.typ] && r.start) r.stopp = performance.now() - r.start;
      });
      kor();
    }, {threshold: .6});
    lagen.forEach(r => {
      syn.observe(r.el);
      r.bana.addEventListener('load', () => satt(r));
    });
    addEventListener('scroll', kor, {passive: true});
    addEventListener('resize', () => lagen.forEach(satt), {passive: true});
    document.addEventListener('visibilitychange', kor);
  }
})();
