/* Sidhuvud och meny för hela hedbergwebb.se. Samma fil på alla sidor. */
(function(){
  var d=document,rot=d.documentElement;
  if(!d.querySelector||!('classList' in rot))return;
  var stig=location.pathname.replace(/index\.html$/,'');
  var start=stig==='/';
  var lugn=matchMedia('(prefers-reduced-motion: reduce)').matches;

  var RADER=[
    [start?'#hero':'/','Start',start],
    ['/case/','Case',stig.indexOf('/case/')===0],
    [start?'#om':'/#om','Om mig',false],
    ['#kontakt','Kontakt',false]
  ];
  var FARG={papper:['#F6EFDF','#4C5A7C','#1B2B52'],ren:['#120E0A','#B39E7E','#E4D3B4'],skymning:['#0E1A36','#A8B2CA','#E8E1CF'],natt:['#0B1226','#A9B2C9','#EFE7D4']};
  var STRECK='<svg class="hm-streck" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M1.5 6.4 C 18 4.6, 34 7.2, 52 5.6 S 84 4.4, 98.5 5.1"/></svg>';

  var hm=d.createElement('header');
  hm.className='hm hm-stilla';hm.dataset.lage='topp';
  if(start)hm.style.setProperty('--hm-max','1680px');
  hm.innerHTML='<div class="hm-rad"><a class="hm-namn" href="/">Hedbergwebb</a><div class="hm-hoger">'+
    '<button class="hm-ord hm-knapp" type="button" aria-expanded="false" aria-controls="hm-meny" aria-label="Meny"><span class="hm-glid"><span>Meny</span><span aria-hidden="true">Stäng</span></span></button></div></div>';

  var meny=d.createElement('div');
  meny.className='hm-meny';meny.id='hm-meny';meny.hidden=true;
  meny.setAttribute('role','dialog');meny.setAttribute('aria-modal','true');meny.setAttribute('aria-label','Meny');
  if(start)meny.style.setProperty('--hm-max','1680px');
  var lista=RADER.map(function(r,i){
    return '<li><a href="'+r[0]+'" style="--i:'+i+'"'+(r[2]?' aria-current="page"':'')+'><span class="hm-nr" aria-hidden="true">0'+(i+1)+'</span><span class="hm-ordet">'+r[1]+STRECK+'</span></a></li>';
  }).join('');
  meny.innerHTML='<nav class="hm-in" aria-label="Huvudmeny"><ol class="hm-lista">'+lista+'</ol>'+
    '<div class="hm-fot">'+
    '<div class="hm-nas"><p class="hm-hand">Hör av dig!</p><a href="mailto:samuel@hedbergwebb.se">samuel@hedbergwebb.se</a><a href="tel:+46725202993">072-520 29 93</a></div></div></nav>';

  d.body.insertBefore(meny,d.body.firstChild);
  d.body.insertBefore(hm,d.body.firstChild);
  rot.classList.add('har-meny');

  var knapp=hm.querySelector('.hm-knapp'),oppen=false,stang;

  function oppna(){
    if(oppen)return;oppen=true;stanger=false;rot.classList.remove('hm-stanger');clearTimeout(stang);
    var spalt=innerWidth-rot.clientWidth;
    meny.hidden=false;meny.scrollTop=0;
    rot.style.overflow='hidden';if(spalt>0)rot.style.paddingRight=spalt+'px';
    void meny.offsetWidth;
    rot.classList.add('hm-oppen');hm.dataset.lage='syns';takGardin(true);
    knapp.setAttribute('aria-expanded','true');knapp.setAttribute('aria-label','Stäng menyn');
    setTimeout(function(){var f=meny.querySelector('a[aria-current]')||meny.querySelector('a');if(oppen&&f)f.focus({preventScroll:true})},lugn?0:350);
  }
  function stang_(tillbaka){
    if(!oppen)return;oppen=false;stanger=true;
    takGardin(false);
    rot.classList.add('hm-stanger');rot.classList.remove('hm-oppen');
    knapp.setAttribute('aria-expanded','false');knapp.setAttribute('aria-label','Meny');
    stang=setTimeout(function(){stanger=false;rot.classList.remove('hm-stanger');meny.hidden=true;rot.style.overflow='';rot.style.paddingRight='';rull(true);puls()},lugn?60:760);
    if(tillbaka)knapp.focus({preventScroll:true});
  }
  knapp.addEventListener('click',function(){oppen?stang_(true):oppna()});
  d.addEventListener('keydown',function(e){
    if(!oppen)return;
    if(e.key==='Escape'){e.preventDefault();stang_(true);return}
    if(e.key==='Tab'){
      var f=[knapp].concat([].slice.call(meny.querySelectorAll('a')));
      var i=f.indexOf(d.activeElement);
      if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
      else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}
    }
  });

  /* länkar till något på samma sida: stäng först, glid sedan dit */
  function hopp(e){
    var a=e.target.closest('a');if(!a)return;
    var url=new URL(a.href,location.href);
    if(url.pathname.replace(/index\.html$/,'')!==stig||!url.hash)return;
    var mal=d.getElementById(url.hash.slice(1));if(!mal)return;
    e.preventDefault();
    var bort=oppen;
    if(history.replaceState)history.replaceState(null,'',url.hash==='#hero'?stig:url.hash);
    if(bort){
      /* gardinen täcker allt: hoppa dit direkt, så lyfts gardinen av över rätt ställe */
      rot.style.overflow='';rot.style.paddingRight='';
      if(url.hash==='#hero')scrollTo({top:0,behavior:'instant'});else mal.scrollIntoView({behavior:'instant',block:'start'});
      stang_(false);
    }else mal.scrollIntoView({behavior:lugn?'auto':'smooth',block:'start'});
  }
  meny.addEventListener('click',function(e){if(e.target.closest('a'))hopp(e);else stang_(true)});
  hm.addEventListener('click',function(e){if(!e.target.closest('.hm-knapp'))hopp(e)});

  /* färgen följer sektionen under sidhuvudet */
  function under(y){
    var el=d.elementsFromPoint?d.elementsFromPoint(innerWidth/2,y):[];
    for(var i=0;i<el.length;i++){
      if(el[i]===tak||hm.contains(el[i])||meny.contains(el[i]))continue;
      var t=el[i].closest('[data-tema]');
      if(t&&t!==rot&&FARG[t.getAttribute('data-tema')])return t;
    }
    return null;
  }
  var sist=-1;
  function farg(){
    var s=under(Math.min(hm.offsetHeight/2,40)),t=s?s.getAttribute('data-tema'):'papper';
    if(t!==sist){sist=t;var f=FARG[t];hm.style.setProperty('--hm-bg',f[0]);hm.style.setProperty('--hm-fg',f[1]);hm.style.setProperty('--hm-hi',f[2])}
    takfarg(under(1));
  }

  /* Safari i iOS 26 färgar fältet under klockan efter det fasta element som ligger överst
     i kanten. Remsan är 11 px hög (Safari hoppar över allt som är 10 px eller lägre),
     har sektionens färg men målar ingenting, eftersom bakgrunden klipps till text den inte har. */
  var tak=d.createElement('i');tak.className='hm-tak';tak.setAttribute('aria-hidden','true');
  d.body.appendChild(tak);
  var nuTak='',vanta=0,stanger=false;
  function puls(){
    /* en bildruta med 12 px får Safari att läsa om färgen */
    tak.classList.add('hm-prov');
    requestAnimationFrame(function(){requestAnimationFrame(function(){tak.classList.remove('hm-prov')})});
  }
  function satt(c){
    if(c===nuTak||oppen||stanger)return;nuTak=c;tak.style.backgroundColor=c;puls();
  }
  function farge(s){
    if(!s)return FARG.papper[0];
    var c=getComputedStyle(s).backgroundColor,m=c.match(/[\d.]+/g);
    return m&&(m.length<4||+m[3]>=1)?c:FARG[s.getAttribute('data-tema')][0];
  }
  /* Medan menyn öppnas eller stängs animeras remsan i samma takt som gardinen.
     Under en animation läser Safari färgen varje bildruta, så fältet under klockan
     blir mörkt när gardinen når toppen och ljust först när den har lämnat den. */
  var gardin=null,omTid=[];
  function slutfarg(){var m=under(1);return m?FARG[m.getAttribute('data-tema')][0]:FARG.papper[0]}
  function utRutor(c){return [{backgroundColor:FARG.natt[0],offset:0},{backgroundColor:FARG.natt[0],offset:.82},{backgroundColor:c,offset:.88},{backgroundColor:c,offset:1}]}
  function takGardin(in_){
    clearTimeout(vanta);omTid.forEach(clearTimeout);omTid=[];
    if(gardin){gardin.cancel();gardin=null}
    var natt=FARG.natt[0],fran=nuTak||natt,
      /* sektionens slutfärg, inte färgen mitt i en toning (efter ett hopp tonar sidan fortfarande) */
      till=in_?natt:slutfarg();
    nuTak=till;tak.style.backgroundColor=till;
    if(lugn||!tak.animate){puls();return}
    gardin=tak.animate(in_?
      [{backgroundColor:fran,offset:0},{backgroundColor:natt,offset:.04},{backgroundColor:natt,offset:1}]:utRutor(till),
      {duration:in_?750:760,easing:'linear'});
    if(!in_){
      /* sidans egna skript kan byta tema en bildruta efter ett hopp: läs om slutfärgen
         medan gardinen ännu täcker toppen */
      var omsikta=function(){
        if(!stanger||!gardin||!gardin.effect||!gardin.effect.setKeyframes)return;
        var c=slutfarg();if(c===nuTak)return;
        nuTak=c;tak.style.backgroundColor=c;gardin.effect.setKeyframes(utRutor(c));
      };
      omTid=[80,250,450].map(function(t){return setTimeout(omsikta,t)});
    }
  }

  function takfarg(s){
    if(oppen||stanger)return;
    satt(farge(s));
    /* sektionernas färger tonar över i drygt en sekund: läs igen när tonen är klar */
    clearTimeout(vanta);vanta=setTimeout(function(){takfarg(under(1))},1300);
  }

  /* högst upp följer sidhuvudet med sidan; nedåt gömmer det sig, uppåt kommer det tillbaka */
  var forra=scrollY,ram=0;
  function rull(tvinga){
    ram=0;if(oppen)return;
    var y=Math.max(0,scrollY),h=hm.offsetHeight,l=hm.dataset.lage,ny=l;
    if(y<=2)ny='topp';
    else if(y>forra+3)ny=l==='topp'?'topp':'gomd';
    else if(y<forra-3)ny=y<h&&l!=='syns'?'topp':'syns';
    if(ny==='topp')hm.style.setProperty('--dy',(-Math.min(y,h+30))+'px');else hm.style.removeProperty('--dy');
    if(ny!==l)hm.dataset.lage=ny;
    if(tvinga===true||Math.abs(y-forra)>3)forra=y;
    farg();
  }
  addEventListener('scroll',function(){if(!ram)ram=requestAnimationFrame(rull)},{passive:true});
  addEventListener('resize',function(){sist=-1;rull(true)});
  addEventListener('load',function(){sist=-1;rull(true)});
  addEventListener('pageshow',function(e){if(e.persisted){nuTak='';sist=-1;rull(true)}});
  rull(true);
  requestAnimationFrame(function(){requestAnimationFrame(function(){hm.classList.remove('hm-stilla')})});
})();
