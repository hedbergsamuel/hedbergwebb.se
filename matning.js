/* Besöksmätning för alla sidor. Räknar bara riktiga besökare: rätt domän, ingen känd robot eller testverktyg,
   och först när någon rör sig på sidan. Egna besök: öppna hedbergwebb.se/?intern=1 en gång i varje webbläsare
   så räknas de inte (?intern=0 slår på igen). Det besökaren skriver i sökfältet skickas aldrig. */
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
(function(){
  var ID = 'G-J9WCFJR78B', q = new URLSearchParams(location.search), intern = false;
  try {
    if (q.get('intern') === '1') localStorage.setItem('ht_intern', '1');
    if (q.get('intern') === '0') localStorage.removeItem('ht_intern');
    intern = localStorage.getItem('ht_intern') === '1';
  } catch (e) {}
  if (intern || navigator.webdriver === true || location.hostname.replace(/^www\./, '') !== 'hedbergwebb.se' ||
      /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|pingdom|prerender|phantom|selenium|puppeteer|playwright|python|curl|wget|httpclient|facebookexternalhit|ahrefs|semrush|screaming/i.test(navigator.userAgent || '') ||
      !(navigator.languages && navigator.languages.length)) return;

  /* Kampanjen sparas direkt: adressfältet rensas efter 2 s, men Analytics startar först vid första rörelsen */
  var kampanj = {transport_type: 'beacon'};
  [['source', 'campaign_source'], ['medium', 'campaign_medium'], ['campaign', 'campaign_name'],
   ['content', 'campaign_content'], ['term', 'campaign_term']].forEach(function(p){
    if (q.get('utm_' + p[0])) kampanj[p[1]] = q.get('utm_' + p[0]);
  });
  var rorelser = ['pointermove', 'scroll', 'touchstart', 'keydown', 'click'], klar = false, vantande = [];
  function start(e){
    if (klar || (e && e.isTrusted === false)) return;
    klar = true;
    rorelser.forEach(function(t){ removeEventListener(t, start); });
    gtag('js', new Date());
    gtag('config', ID, kampanj);
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
    vantande.forEach(function(v){ gtag('event', v[0], v[1]); });
    vantande = [];
  }
  rorelser.forEach(function(t){ addEventListener(t, start, {passive: true}); });
  function skicka(namn, par, direkt){
    if (direkt) start();
    if (klar) gtag('event', namn, par); else vantande.push([namn, par]);
  }
  function kort(t){ return (t || '').replace(/\s+/g, ' ').trim().slice(0, 60); }

  /* Avsnitten: startsidans namn är fasta, case-sidornas tas från rubriken */
  var FASTA = {hero: 'hero', synas: 'hittar_kunderna', hjalp: 'hjalper_med', tips: 'nagon_har_tipsat', gang: 'sa_gar_det_till',
    pris: 'pris', svar: 'raka_svar', om: 'om_mig', kontakt: 'kontakt'};
  function rubrik(r){
    if (!r) return '';
    r = r.cloneNode(true);
    [].forEach.call(r.querySelectorAll('[aria-hidden="true"]'), function(x){ x.remove(); });
    return kort(r.textContent.replace(/\s–\skundcase.*/, ''));
  }
  var avsnitt = [].slice.call(document.querySelectorAll('main > section, main > .sida')).map(function(el, i){
    var r = el.querySelector('h1,h2');
    return {el: el, namn: FASTA[el.id] || (el.classList.contains('ny-bro') ? 'brygga' : el.classList.contains('caselank') ? 'case_lank' : rubrik(r) || 'avsnitt_' + (i + 1)), tid: 0, sedd: false};
  });
  function plats(el){
    for (var i = 0; i < avsnitt.length; i++) if (avsnitt[i].el.contains(el)) return avsnitt[i].namn;
    var s = el.closest('footer,nav,header,.hm');
    return s ? (s.tagName === 'FOOTER' ? 'sidfot' : 'meny') : 'sidan';
  }
  function nu(){
    var y = innerHeight / 2;
    for (var i = 0; i < avsnitt.length; i++) { var r = avsnitt[i].el.getBoundingClientRect(); if (r.top <= y && r.bottom > y) return avsnitt[i]; }
  }

  /* Klick: kontakt, länkar ut, länkar inom sajten, knappar */
  document.addEventListener('click', function(e){
    var m = e.target && e.target.closest && e.target.closest('a[href],button');
    if (!m || e.isTrusted === false) return;
    var h = m.getAttribute('href') || '', p = plats(m), text = kort(m.textContent) || kort(m.getAttribute('aria-label'));
    if (/^mailto:/i.test(h)) skicka('kontakt_mejl', {plats: p}, true);
    else if (/^tel:/i.test(h)) skicka('kontakt_tel', {plats: p}, true);
    else if (m.classList.contains('hm-knapp')) { if (m.getAttribute('aria-expanded') !== 'true') skicka('meny_oppnad', {plats: (nu() || {}).namn || 'sidan'}, true); }
    else if (h && m.hostname !== location.hostname) skicka('utgaende_klick', {lank_doman: m.hostname, plats: p}, true);
    else if (h) skicka('intern_klick', {lank_text: text, lank_mal: m.pathname + m.hash, plats: p}, true);
    else skicka('knapp_klick', {lank_text: text, plats: p}, true);
  }, true);
  /* Den som markerar och kopierar adressen eller numret har också valt att höra av sig */
  document.addEventListener('copy', function(){
    var t = String(getSelection());
    if (t.indexOf('@hedbergwebb') > -1) skicka('kontakt_kopierad', {typ: 'mejl'}, true);
    else if (t.replace(/\D/g, '').indexOf('725202993') > -1) skicka('kontakt_kopierad', {typ: 'telefon'}, true);
  });
  var provat = false;
  document.addEventListener('input', function(e){
    if (!provat && e.isTrusted && e.target.closest('.sok')) { provat = true; skicka('sokning_provad', {plats: 'hittar_kunderna'}, true); }
  });

  /* Hur långt ner */
  var djup = {25: 0, 50: 0, 75: 0, 90: 0}, langst = 0, aktivSenast = Date.now();
  rorelser.forEach(function(t){ addEventListener(t, function(){ aktivSenast = Date.now(); }, {passive: true}); });
  addEventListener('scroll', function(){
    var h = document.documentElement.scrollHeight - innerHeight; if (h <= 0) return;
    var pr = Math.min(100, scrollY / h * 100); langst = Math.max(langst, Math.round(pr));
    [25, 50, 75, 90].forEach(function(t){ if (!djup[t] && pr >= t) { djup[t] = 1; skicka('scroll_djup', {procent: t}); } });
  }, {passive: true});

  /* Lästid per avsnitt: räknas bara när fliken syns och besökaren rört sig den senaste halvminuten */
  var aktiv = 0, sista = '';
  setInterval(function(){
    if (document.hidden || Date.now() - aktivSenast > 30000) return;
    aktiv++;
    var a = nu(); if (!a) return;
    a.tid++; sista = a.namn;
    if (!a.sedd) { a.sedd = true; skicka('sektion_synlig', {sektion: a.namn}); }
  }, 1000);
  function lamna(){
    if (!klar || !aktiv) return;
    avsnitt.forEach(function(a){ if (a.tid > 1) skicka('sektion_tid', {sektion: a.namn, sekunder: a.tid}); a.tid = 0; });
    skicka('sida_lamnad', {sekunder: aktiv, procent: langst, sektion: sista});
    aktiv = 0;
  }
  document.addEventListener('visibilitychange', function(){ if (document.hidden) lamna(); });
  addEventListener('pagehide', lamna);
})();
