/* ---------- Rundgang: führt einmal durch das Wichtigste ----------
   Eine Karte mit Fortschrittsbalken sagt, was als Nächstes dran ist; ein pulsierender Rahmen
   zeigt wohin. Sobald man es getan hat, geht es von selbst weiter. */
const touchy=()=>lastPT==='touch'||lastPT==='pen'||matchMedia('(pointer:coarse)').matches;
const dbl=()=>touchy()?'Tippe':'Doppelklicke',one=()=>touchy()?'Tippe':'Klicke';
const qs=s=>document.querySelector(s);
const cvItem=()=>[...document.querySelectorAll('.pop [role=menuitem]')].find(e=>e.textContent.trim()==='Lebenslauf');
const winOf=loc=>Object.values(W).find(w=>w.loc===loc&&!w.el.classList.contains('min'));
const TOUR=[
  {t:'Meine Projekte',x:()=>`${dbl()} auf „Meine Projekte“. Dort liegen alle meine Projekte.`,
    el:()=>[qs('.dicon[data-k=projekte]'),qs('#startmenu.on [data-o=projekte]')],
    done:()=>!!winOf('projekte')||!!curProj()},
  {t:'Ein Projekt öffnen',x:()=>`${dbl()} auf ein Projekt, zum Beispiel Bordbistro. Die Demos laufen echt, direkt hier im Browser.`,
    el:()=>[winOf('projekte')?.body.querySelector('.files [data-i]'),qs('.dicon[data-k="p:bordbistro"]'),qs('#startmenu.on [data-o="p:bordbistro"]')],
    done:()=>!!curProj()},
  {t:'Projektinfo',enter:()=>({was:paneVisible()}),
    x:()=>!curProj()?'Öffne ein Projekt, dann zeige ich dir die Projektinfo.':paneVisible()?'Links neben der Demo steht die Projektinfo: worum es geht, meine Rolle, die Werkzeuge und weitere Ansichten.':`${one()} auf „Projektinfo“: worum es geht, meine Rolle und die Werkzeuge.`,
    el:()=>[curProj()&&(paneVisible()?B.pg.querySelector('.pp .pane'):B.w.body.querySelector('[data-a=pane]'))],
    done:s=>!s.was&&paneVisible()},
  {t:'Lebenslauf',x:()=>!B?`${dbl()} auf „Über mich“. Da steht, wer ich bin und was ich kann.`:tourVisible(B.w.body.querySelector('.links [data-p=lebenslauf]'))||cvItem()?`${one()} auf „Lebenslauf“. Da steht, was ich gemacht habe und was ich kann.`:`${one()} oben rechts auf „Links »“ und dann auf „Lebenslauf“.`,
    el:()=>[B?.w.body.querySelector('.links [data-p=lebenslauf]'),cvItem(),B?.w.body.querySelector('[data-a=links]'),qs('.dicon[data-k=ueber]')],
    done:()=>!!B&&['lebenslauf','ueber'].includes(B.hist[B.i])||!!W['np-ueber_mich.txt']},
  {t:'Startmenü',x:()=>`${one()} unten links auf „start“. Dort findest du alles: Projekte, Bilder, Lebenslauf drucken und mehr.`,
    el:()=>[qs('#startbtn')],done:()=>sm.classList.contains('on')||!!W.mail},
  {t:'Kontakt',x:()=>sm.classList.contains('on')?`Gefällt dir, was du siehst? ${one()} auf „E-Mail“ und schreib mir direkt von hier.`:`Gefällt dir, was du siehst? Öffne unten links das Startmenü und ${one().toLowerCase()} dort auf „E-Mail“.`,
    el:()=>[qs('#startmenu.on [data-o=mail]'),qs('#startbtn')],done:()=>!!W.mail}
];
let tour=null;
function tourVisible(el){if(!el||!el.isConnected)return false;const r=el.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.right<0||r.top>innerHeight||r.left>innerWidth)return false;
  const x=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),y=Math.min(innerHeight-1,Math.max(0,r.top+Math.min(r.height/2,30)));
  const hit=document.elementsFromPoint(x,y).find(e=>!e.closest('#tour,#tourRing,#tourArrow'));return !!hit&&(el===hit||el.contains(hit))}
function startTour(){endTour(true);document.querySelector('.balloon')?.remove();
  const card=document.createElement('div');card.id='tour';card.setAttribute('role','dialog');card.setAttribute('aria-label','Rundgang');
  card.innerHTML=`<div class="trh">${IC.info}<b>Rundgang durch Portfolio XP</b><button class="trx" data-t="skip" aria-label="Rundgang beenden">×</button></div>
  <div class="trb"><b class="trt"></b><p class="trp" aria-live="polite"></p></div>
  <div class="trs"><span class="trbar"><i></i></span><span class="trn"></span></div>
  <div class="trf"><button class="xpbtn" data-t="skip">Überspringen</button><button class="xpbtn def" data-t="next">Weiter ›</button></div>`;
  const ring=document.createElement('div');ring.id='tourRing';const arrow=document.createElement('div');arrow.id='tourArrow';
  /* Pixel-Mauszeiger wie der klassische Windows-Pfeil, 12×19 Pixel (Spitze oben links) mit Klickwelle; auf Touchgeräten ein Fingertipp-Punkt */
  arrow.innerHTML='<i class="ripple"></i><i class="ripple r2"></i><svg class="cur" viewBox="0 0 12 19" shape-rendering="crispEdges" aria-hidden="true"><path d="M1 2h1v1h-1zM1 3h2v1h-2zM1 4h3v1h-3zM1 5h4v1h-4zM1 6h5v1h-5zM1 7h6v1h-6zM1 8h7v1h-7zM1 9h8v1h-8zM1 10h9v1h-9zM1 11h6v1h-6zM1 12h3v1h-3zM5 12h2v1h-2zM1 13h2v1h-2zM5 13h2v1h-2zM1 14h1v1h-1zM6 14h2v1h-2zM6 15h2v1h-2zM7 16h2v1h-2zM7 17h2v1h-2z" fill="#fff"/><path d="M0 0h1v1h-1zM0 1h2v1h-2zM0 2h1v1h-1zM2 2h1v1h-1zM0 3h1v1h-1zM3 3h1v1h-1zM0 4h1v1h-1zM4 4h1v1h-1zM0 5h1v1h-1zM5 5h1v1h-1zM0 6h1v1h-1zM6 6h1v1h-1zM0 7h1v1h-1zM7 7h1v1h-1zM0 8h1v1h-1zM8 8h1v1h-1zM0 9h1v1h-1zM9 9h1v1h-1zM0 10h1v1h-1zM10 10h1v1h-1zM0 11h1v1h-1zM7 11h5v1h-5zM0 12h1v1h-1zM4 12h1v1h-1zM7 12h1v1h-1zM0 13h1v1h-1zM3 13h2v1h-2zM7 13h1v1h-1zM0 14h1v1h-1zM2 14h1v1h-1zM5 14h1v1h-1zM8 14h1v1h-1zM0 15h2v1h-2zM5 15h1v1h-1zM8 15h1v1h-1zM0 16h1v1h-1zM6 16h1v1h-1zM9 16h1v1h-1zM6 17h1v1h-1zM9 17h1v1h-1zM7 18h2v1h-2z" fill="#000"/></svg><i class="dot"></i>';
  document.body.append(ring,arrow,card);
  tour={i:-1,card,ring,arrow,st:{},t:0,wait:0};
  card.addEventListener('click',e=>{const a=e.target.closest('[data-t]')?.dataset.t;if(a==='skip')endTour();else if(a==='next')tourStep(tour.i+1);else if(a==='done')endTour()});
  tourStep(0);tour.t=setInterval(tourTick,250);addEventListener('resize',tourTick)}
function tourStep(i){if(!tour)return;tour.i=i;tour.wait=0;const c=tour.card,n=TOUR.length,S=TOUR[i];
  c.querySelector('.trbar i').style.width=Math.round(Math.min(i,n)/n*100)+'%';
  if(!S){c.querySelector('.trt').textContent='Fertig!';c.querySelector('.trp').textContent='Das war das Wichtigste. Stöbern lohnt sich, fast alles hier lässt sich anklicken. Den Rundgang findest du jederzeit unter Hilfe und Support.';
    c.querySelector('.trn').textContent=`${n} von ${n} erledigt`;c.querySelector('.trf').innerHTML='<button class="xpbtn def" data-t="done">Fertig</button>';
    tour.ring.style.display=tour.arrow.style.display='none';SET.tourDone=true;save();snd('ding');return}
  tour.st=S.enter?S.enter():{};c.querySelector('.trt').textContent=S.t;c.querySelector('.trn').textContent=`Schritt ${i+1} von ${n}`;
  if(i)snd('notify');tourTick()}
function tourTick(){if(!tour)return;const S=TOUR[tour.i];if(!S)return;
  if(S.done(tour.st)){if(!tour.wait)tour.wait=setTimeout(()=>tourStep(tour.i+1),450);tour.ring.style.display=tour.arrow.style.display='none';return}
  let txt=S.x(tour.st),el=S.el().find(tourVisible);
  /* Ziel verdeckt? Dann erst das Fenster darüber schließen lassen */
  if(!el){const want=S.el().find(e=>e&&e.isConnected&&e.getBoundingClientRect().width>1);
    if(want){const r=want.getBoundingClientRect(),hit=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)))?.closest('.win');
      const mn=hit&&hit.querySelector('.b-min'),cl=hit&&hit.querySelector('.b-close');
      if(mn&&tourVisible(mn)){el=mn;txt+=` ${one()} dafür kurz auf „Minimieren“, das Fenster bleibt unten in der Taskleiste.`}
      else if(cl&&tourVisible(cl)){el=cl;txt+=` Schließe dafür zuerst dieses Fenster mit dem X.`}}}
  const p=tour.card.querySelector('.trp');if(p.textContent!==txt)p.textContent=txt;
  place(el)}
function place(el){const {ring,arrow,card}=tour;
  if(!el){ring.style.display=arrow.style.display='none';card.classList.remove('top');return}
  const r=el.getBoundingClientRect(),pad=4;
  Object.assign(ring.style,{display:'block',left:r.left-pad+'px',top:r.top-pad+'px',width:r.width+pad*2+'px',height:r.height+pad*2+'px'});
  /* Spitze rechts von der Mitte, bei Symbolen aufs Bild, damit die Beschriftung lesbar bleibt; Doppelklick bei Symbolen und Dateien */
  const touch=touchy(),two=!touch&&!!el.closest('.dicon,.files [data-i]');
  arrow.classList.toggle('touch',touch);arrow.classList.toggle('dbl',two);
  const icon=!!el.closest('.dicon,.files [data-i]');
  const tx=touch?r.left+r.width/2:r.left+(icon?Math.min(r.width*.62,48):Math.min(r.width*.78,130)),ty=touch?r.top+r.height/2:r.top+r.height*(icon?.3:.55);
  Object.assign(arrow.style,{display:'block',left:Math.max(2,Math.min(innerWidth-30,tx))+'px',top:Math.max(2,Math.min(innerHeight-46,ty))+'px'});
  /* Karte nicht über das Ziel legen */
  card.classList.remove('top');const k=card.getBoundingClientRect();
  if(!(r.right<k.left||r.left>k.right||r.bottom<k.top||r.top>k.bottom))card.classList.add('top')}
function endTour(silent){if(!tour)return;clearInterval(tour.t);clearTimeout(tour.wait);removeEventListener('resize',tourTick);tour.card.remove();tour.ring.remove();tour.arrow.remove();tour=null;
  if(!silent){SET.tourDone=true;save()}}
OPEN.tour=startTour;
