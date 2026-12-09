/* Portfolio XP – Kern: Hilfsfunktionen, Einstellungen, Klänge, Menüs, Fenster, Desktop, Taskleiste, Start, Bildschirmschoner */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Touch: ein Tipp öffnet, was mit der Maus ein Doppelklick öffnet. Safari nennt beim click keine Zeigerart, darum zählt das letzte pointerdown */
let lastPT='mouse';addEventListener('pointerdown',e=>{lastPT=e.pointerType||'mouse'},{capture:true,passive:true});
const isTap=e=>!!(e&&e.pointerType&&e.pointerType!=='mouse')||lastPT==='touch'||lastPT==='pen';
const absU=u=>u&&!u.startsWith('data:')?new URL(u,location.href).href:u;
const icon=x=>IC[x]||x||'';
const OPEN={};
let booted=false,pendingDeep=null;

/* ---------- Einstellungen (nur lokal im Browser) ---------- */
const DEF={wall:'bliss',wallPos:'cover',wallColor:'#3a6ea5',sound:true,scheme:'std',vol:60,saver:'projekte',saverMin:4,saverText:'Jonas Pilling · Informatik und Design · Werkstudentenstelle gesucht',
  iconPos:{},iconNames:{},deleted:[],autoArr:false,order:null,restored:[],emptied:[],views:{},hidden:false,home:'home',favs:[],pic:0,status:true,links:true,tree:false};
let SET;try{SET={...DEF,...JSON.parse(localStorage.getItem('xpSet')||'{}')}}catch(e){SET={...DEF}}
const save=()=>{try{localStorage.setItem('xpSet',JSON.stringify(SET))}catch(e){}};

/* ---------- Klänge: mit WebAudio erzeugt, keine Dateien ----------
   Jeder Klang wird beim ersten Mal offline gerendert (Stereo, mit Hall, auf gleiche Lautheit gebracht)
   und danach nur noch als fertiger Puffer abgespielt: kein Knacken, kaum Rechenzeit. */
let AC=null,MG=null;const SBUF={},SJOB={},IRC={};
function audio(){if(!SET.sound)return null;try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C({latencyHint:'interactive'});MG=AC.createGain();MG.connect(AC.destination);setTimeout(prerender,400)}
  if(AC.state==='suspended')AC.resume();MG.gain.setTargetAtTime(Math.pow(SET.vol/100,1.7),AC.currentTime,.015);return AC}catch(e){return null}}
const N=m=>440*Math.pow(2,(m-69)/12);
/* Hall: Rauschen, das abklingt und dabei dunkler wird */
function hallIR(c){const sr=c.sampleRate;if(IRC[sr])return IRC[sr];const n=Math.ceil(sr*2.2),b=c.createBuffer(2,n,sr);
  for(let ch=0;ch<2;ch++){const a=b.getChannelData(ch);let lp=0;for(let i=0;i<n;i++){const t=i/sr;lp+=(Math.random()*2-1-lp)*(.55-.4*Math.min(1,t/1.8));a[i]=lp*Math.exp(-t*3.4)*(t<.01?t/.01:1)}}return IRC[sr]=b}
function route(X,node,pan=0,rv=.25){let n=node;if(pan&&X.c.createStereoPanner){const p=X.c.createStereoPanner();p.pan.value=pan;n.connect(p);n=p}
  n.connect(X.dry);if(rv){const s=X.c.createGain();s.gain.value=rv;n.connect(s).connect(X.wet)}}
function env(g,t,a,pk,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.setTargetAtTime(0,t+a,Math.max(.002,(d-a)/4.5))}
/* Glocke (FM): klarer Anschlag, weicher Ausklang */
function bell(X,t,f,d,{g=.2,r=3.5,i=1.6,pan=0,rv=.3,a=.004}={}){const c=X.c,car=c.createOscillator(),mod=c.createOscillator(),mg=c.createGain(),vg=c.createGain();
  car.frequency.value=f;mod.frequency.value=f*r;mg.gain.setValueAtTime(f*i,t);mg.gain.setTargetAtTime(f*i*.06,t,d*.16);mod.connect(mg).connect(car.frequency);
  env(vg,t,a,g,d);car.connect(vg);route(X,vg,pan,rv);car.start(t);mod.start(t);car.stop(t+d+.1);mod.stop(t+d+.1)}
/* Einfacher Ton, auf Wunsch verstimmt und gefiltert */
function tone(X,t,f,d,{type='sine',g=.15,a=.01,to,det=0,cut,cutTo,q=.7,pan=0,rv=.2}={}){const c=X.c,vg=c.createGain();let dst=vg;
  if(cut){const lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=q;lp.frequency.setValueAtTime(cut,t);if(cutTo)lp.frequency.exponentialRampToValueAtTime(cutTo,t+d);lp.connect(vg);dst=lp}
  (det?[-det,det]:[0]).forEach(dt=>{const o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);o.detune.value=dt;o.connect(dst);o.start(t);o.stop(t+d+.1)});
  env(vg,t,a,det?g*.7:g,d);route(X,vg,pan,rv)}
/* Fläche: verstimmte Sägezähne hinter einem Tiefpass, langsam ein- und ausgeblendet */
function pad(X,t,fs,d,{g=.05,a=.5,rel=.8,cut=1400,pan=.5,rv=.5}={}){const c=X.c;fs.forEach((f,k)=>{const vg=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=.4;lp.frequency.setValueAtTime(cut*.45,t);lp.frequency.linearRampToValueAtTime(cut,t+a);
  [-7,7].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt+(k%2?3:-3);o.connect(lp);o.start(t);o.stop(t+d+rel+.1)});
  vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(g,t+a);vg.gain.setValueAtTime(g,t+d);vg.gain.linearRampToValueAtTime(0,t+d+rel);lp.connect(vg);route(X,vg,(k%2?1:-1)*pan*((k+1)/fs.length),rv)})}
/* Rauschen: Klicks, Papier, Luftzug */
function hiss(X,t,d,{type='bandpass',f=1200,to,q=1,g=.3,a=.002,pan=0,panTo,rv=.1}={}){const c=X.c,n=Math.ceil(c.sampleRate*(d+.05)),b=c.createBuffer(1,n,c.sampleRate),ar=b.getChannelData(0);for(let i=0;i<n;i++)ar[i]=Math.random()*2-1;
  const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(to)fl.frequency.exponentialRampToValueAtTime(to,t+d);
  const vg=c.createGain();env(vg,t,a,g,d);s.connect(fl).connect(vg);let nd=vg;
  if(c.createStereoPanner&&(pan||panTo!=null)){const p=c.createStereoPanner();p.pan.setValueAtTime(pan,t);if(panTo!=null)p.pan.linearRampToValueAtTime(panTo,t+d);vg.connect(p);nd=p}
  route(X,nd,0,rv);s.start(t);s.stop(t+d+.05)}
const rnd=(a,b)=>a+Math.random()*(b-a);
/* d: Länge mit Ausklang, lv: Spitzenpegel nach dem Rendern, x: nur im Schema mit Fenstergeräuschen */
const SOUNDS={
  start:{n:'Portfolio XP starten',d:4.4,lv:.8,f(X,t){pad(X,t,[N(51),N(58),N(62),N(65),N(70)],2.4,{g:.035,a:.9,rel:1.4,cut:1800});tone(X,t,N(39),3.2,{g:.12,a:.6,rv:.2});
    [[70,0,-.5],[75,.17,-.25],[79,.34,0],[77,.56,.2],[82,.8,.4],[86,1.1,.55]].forEach(([m,dt,p],k)=>bell(X,t+.15+dt,N(m),2.4-k*.15,{g:.11,i:1.2,pan:p,rv:.45}));
    bell(X,t+1.25,N(98),1.8,{g:.025,r:2,i:.6,pan:.6,rv:.7})}},
  logoff:{n:'Abmelden',d:2.4,lv:.7,f(X,t){[[86,0,.4],[82,.18,.15],[77,.36,-.1],[70,.56,-.35]].forEach(([m,dt,p])=>bell(X,t+dt,N(m),1.4,{g:.11,i:1.1,pan:p,rv:.45}));
    pad(X,t+.1,[N(46),N(53),N(58),N(62)],.8,{g:.03,a:.3,rel:1,cut:1200})}},
  shutdown:{n:'Herunterfahren',d:3.8,lv:.75,f(X,t){[[79,0,.45],[75,.28,.2],[70,.56,-.05],[67,.86,-.3],[63,1.2,-.5]].forEach(([m,dt,p],k)=>bell(X,t+dt,N(m),1.9,{g:.1+k*.01,i:1,pan:p,rv:.5}));
    pad(X,t,[N(51),N(55),N(58),N(63)],1.4,{g:.035,a:.4,rel:1.6,cut:1300});tone(X,t+.3,N(39),2.6,{g:.1,a:.5,rv:.2})}},
  ding:{n:'Hinweis',d:1.3,lv:.6,f(X,t){bell(X,t,N(88),1.1,{g:.2,r:2.01,i:.9,rv:.35});bell(X,t,N(76),.9,{g:.08,r:3,i:.5,rv:.35})}},
  warn:{n:'Warnung',d:1.3,lv:.62,f(X,t){bell(X,t,N(81),.7,{g:.17,r:2,i:1,rv:.3});bell(X,t+.13,N(76),.95,{g:.17,r:2,i:1,rv:.3})}},
  error:{n:'Kritischer Fehler',d:1.3,lv:.65,f(X,t){tone(X,t,N(55),.6,{type:'triangle',g:.18,cut:1800,cutTo:400,rv:.25});tone(X,t,N(61),.6,{type:'triangle',g:.12,cut:1800,cutTo:400,rv:.25});
    bell(X,t+.12,N(50),.9,{g:.16,r:1.4,i:2,rv:.3});hiss(X,t,.08,{type:'lowpass',f:500,g:.25,rv:0})}},
  notify:{n:'Sprechblase',d:1,lv:.5,f(X,t){tone(X,t,N(76),.35,{type:'triangle',g:.14,cut:3000,cutTo:900,pan:.3,rv:.35});tone(X,t+.11,N(83),.55,{type:'triangle',g:.14,cut:3500,cutTo:1000,pan:.4,rv:.35})}},
  nav:{n:'Navigation starten',d:.12,lv:.32,f(X,t){hiss(X,t,.014,{type:'highpass',f:2200,g:.6,rv:0});tone(X,t,1900,.02,{g:.25,a:.001,rv:0});hiss(X,t+.045,.012,{type:'highpass',f:2800,g:.35,rv:0})}},
  trash:{n:'In den Papierkorb',d:.7,lv:.45,f(X,t){hiss(X,t,.32,{f:900,to:2400,q:.7,g:.25,a:.12,pan:-.2,panTo:.3,rv:.1});for(let k=0;k<4;k++)hiss(X,t+.22+k*.05+rnd(0,.02),.05,{f:rnd(1500,3500),q:3,g:.35,rv:.08})}},
  empty:{n:'Papierkorb leeren',d:1.1,lv:.55,f(X,t){for(let k=0;k<12;k++)hiss(X,t+k*.05+rnd(0,.03),rnd(.04,.1),{f:rnd(700,4000),q:rnd(2,4),g:rnd(.2,.45),pan:rnd(-.4,.4),rv:.08});tone(X,t+.66,90,.2,{g:.25,to:55,rv:.05})}},
  mail:{n:'Nachricht gesendet',d:1,lv:.5,f(X,t){hiss(X,t,.6,{f:350,to:5000,q:1.2,g:.4,a:.28,pan:-.7,panTo:.7,rv:.25})}},
  min:{n:'Minimieren',x:1,d:.35,lv:.28,f(X,t){hiss(X,t,.2,{f:2400,to:700,q:1,g:.3,a:.06,rv:.05})}},
  max:{n:'Maximieren',x:1,d:.35,lv:.28,f(X,t){hiss(X,t,.2,{f:700,to:2400,q:1,g:.3,a:.06,rv:.05})}},
  restore:{n:'Wiederherstellen',x:1,d:.3,lv:.25,f(X,t){hiss(X,t,.16,{f:1100,to:1900,q:1.4,g:.3,a:.05,rv:.05})}},
  menu:{n:'Menü öffnen',x:1,d:.1,lv:.2,f(X,t){tone(X,t,1250,.035,{type:'triangle',g:.2,a:.002,rv:0})}}
};
const SCHEMES={std:'Portfolio XP',ext:'Portfolio XP mit Fenstergeräuschen',aus:'Keine Sounds'};
const sndOn=k=>!!SOUNDS[k]&&SET.scheme!=='aus'&&(!SOUNDS[k].x||SET.scheme==='ext');
function renderSnd(k){if(SBUF[k])return Promise.resolve(SBUF[k]);if(SJOB[k])return SJOB[k];const S=SOUNDS[k],O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!O||!AC)return Promise.reject(new Error('kein Audio'));
  const sr=AC.sampleRate,c=new O(2,Math.ceil(sr*S.d),sr),dry=c.createGain(),wet=c.createGain(),cv=c.createConvolver();cv.buffer=hallIR(c);wet.gain.value=.5;dry.connect(c.destination);wet.connect(cv).connect(c.destination);
  S.f({c,dry,wet},.01);
  return SJOB[k]=new Promise((res,rej)=>{c.oncomplete=e=>res(e.renderedBuffer);const r=c.startRendering();if(r&&r.then)r.then(res,rej)}).then(b=>{let pk=0;
    for(let ch=0;ch<b.numberOfChannels;ch++){const a=b.getChannelData(ch);for(let i=0;i<a.length;i++){const v=Math.abs(a[i]);if(v>pk)pk=v}}
    const m=pk>0?S.lv/pk:1,fade=Math.floor(sr*.03);for(let ch=0;ch<b.numberOfChannels;ch++){const a=b.getChannelData(ch),L=a.length;for(let i=0;i<L;i++)a[i]*=m*(i>L-fade?(L-i)/fade:1)}
    return SBUF[k]=b},e=>{delete SJOB[k];throw e})}
function prerender(){const ks=Object.keys(SOUNDS).filter(k=>!SBUF[k]);let i=0;const next=()=>{if(i<ks.length)renderSnd(ks[i++]).catch(()=>{}).then(()=>setTimeout(next,40))};next()}
/* force: Vorhören in den Sound-Eigenschaften, auch wenn das Schema den Klang nicht nutzt */
function snd(k,force){if(!SOUNDS[k]||(!force&&!sndOn(k)))return;const c=audio();if(!c)return;
  const play=b=>{const s=c.createBufferSource();s.buffer=b;s.connect(MG);s.start(c.currentTime+.005)};SBUF[k]?play(SBUF[k]):renderSnd(k).then(play,()=>{})}

/* ---------- Gelbe Tooltips statt der Browser-Tooltips ---------- */
const tipEl=document.createElement('div');tipEl.id='tip';document.body.append(tipEl);
let tipT=0,tipOn=null;
function hideTip(){clearTimeout(tipT);tipEl.style.display='none';tipOn=null}
document.addEventListener('pointerover',e=>{
  const t=e.target.closest?.('[title],[data-tip]');if(t===tipOn)return;hideTip();if(!t||e.pointerType==='touch')return;
  if(t.title){t.dataset.tip=t.title;if(!t.getAttribute('aria-label')&&!t.textContent.trim())t.setAttribute('aria-label',t.title);t.removeAttribute('title')}
  const txt=t.dataset.tip;if(!txt)return;tipOn=t;const x=e.clientX,y=e.clientY;
  tipT=setTimeout(()=>{tipEl.textContent=txt;tipEl.style.display='block';const r=tipEl.getBoundingClientRect();
    tipEl.style.left=Math.max(2,Math.min(x,innerWidth-r.width-4))+'px';tipEl.style.top=(y+22+r.height>innerHeight?y-r.height-6:y+22)+'px'},650);
});
document.addEventListener('pointerdown',hideTip,true);

/* ---------- Menüs: Kontextmenüs, Menüleisten, Untermenüs ---------- */
let MENUS=[];
function closeMenus(lv=0){while(MENUS.length>lv){const m=MENUS.pop();m.remove();m._close?.()}}
/* Einträge: {t,f,ic,ck,radio,kbd,def,dis,sub} oder 0 für eine Trennlinie */
function menu(x,y,items,o={}){
  const lv=o.lv||0;closeMenus(lv);if(!lv)snd('menu');
  const el=document.createElement('div');el.className='pop xs'+(o.cls?' '+o.cls:'');el.setAttribute('role','menu');el._close=o.onClose;
  const withIc=(o.cls||'').includes('sm');let subT=0;
  items.forEach(it=>{
    if(it==null||it===false)return;
    if(it===0){el.append(document.createElement('hr'));return}
    const b=document.createElement('button');b.className='mi'+(it.def?' def':'')+(it.sub?' sub':'');b.setAttribute('role','menuitem');
    b.innerHTML=(withIc?`<span class="mic">${icon(it.ic)}</span>`:`<i class="ck">${it.ck?'✔':it.radio?'●':''}</i>`)+`<span>${esc(it.t)}</span>${it.kbd?`<kbd>${it.kbd}</kbd>`:''}`;
    b.disabled=!!it.dis||(!it.f&&!it.sub);
    const openSub=()=>{if(el._sub===b)return;closeMenus(lv+1);const r=b.getBoundingClientRect();b.classList.add('open');el._sub=b;
      menu(r.right-3,r.top-3,typeof it.sub==='function'?it.sub():it.sub,{lv:lv+1,cls:o.cls,parentLeft:r.left,onClose:()=>{b.classList.remove('open');if(el._sub===b)el._sub=null}})};
    b.addEventListener('pointerenter',()=>{clearTimeout(subT);subT=setTimeout(()=>{if(it.sub&&!b.disabled)openSub();else if(el._sub)closeMenus(lv+1)},it.sub?160:320)});
    b.addEventListener('click',e=>{e.stopPropagation();if(b.disabled)return;if(it.sub){openSub();return}closeMenus(0);if(o.keepStart!==true)closeStart();it.f()});
    el.append(b);
  });
  document.body.append(el);
  const r=el.getBoundingClientRect();let L=x,T=o.bottom?y-r.height:y;
  if(L+r.width>innerWidth-2)L=o.parentLeft!=null?o.parentLeft-r.width+3:innerWidth-r.width-2;
  if(T+r.height>innerHeight-2)T=innerHeight-r.height-2;
  el.style.left=Math.max(2,L)+'px';el.style.top=Math.max(2,T)+'px';
  MENUS.push(el);el.querySelector('.mi:not(:disabled)')?.focus({preventScroll:true});
  return el;
}
document.addEventListener('pointerdown',e=>{if(MENUS.length&&!e.target.closest('.pop,.mt,#allpBtn'))closeMenus()},true);
/* Tastatur in Menüs: Pfeile, Enter, Esc */
document.addEventListener('keydown',e=>{
  if(!MENUS.length)return;const m=MENUS[MENUS.length-1],its=[...m.querySelectorAll('.mi:not(:disabled)')],i=its.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();its[(i+(e.key==='ArrowDown'?1:-1)+its.length)%its.length]?.focus()}
  else if(e.key==='ArrowRight'&&document.activeElement?.classList.contains('sub')){e.preventDefault();document.activeElement.click()}
  else if(e.key==='ArrowLeft'&&MENUS.length>1){e.preventDefault();closeMenus(MENUS.length-1)}
});
/* Menüleiste eines Fensters: [['Datei',()=>[...]],...] */
function menubar(host,spec,extra=''){
  host.innerHTML=spec.map((s,i)=>`<button class="mt" data-m="${i}">${esc(s[0])}</button>`).join('')+extra;
  let open=-1;
  const show=i=>{const b=host.querySelector(`[data-m="${i}"]`),r=b.getBoundingClientRect();
    menu(r.left,r.bottom,spec[i][1](),{onClose:()=>{b.classList.remove('open');if(open===i)open=-1}});open=i;b.classList.add('open')};
  host.addEventListener('click',e=>{const b=e.target.closest('.mt');if(!b)return;const i=+b.dataset.m;if(open===i){closeMenus();return}show(i)});
  host.addEventListener('pointerover',e=>{const b=e.target.closest('.mt');if(b&&open>=0&&+b.dataset.m!==open)show(+b.dataset.m)});
}
const helpMenu=(name,about)=>['?',()=>[{t:'Hilfe und Support',f:()=>OPEN.help(),kbd:'F1'},0,{t:'Info über '+name,f:about||(()=>OPEN.winver())}]];

/* ---------- Fensterverwaltung ---------- */
const W={};let Z=10,opened=0;
const deskEl=$('desk'),tasksEl=$('tasks');
const visible=x=>!x.el.classList.contains('min')&&!x.el.classList.contains('minanim');
const topWin=()=>Object.values(W).filter(visible).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex)[0];
function openWin(id,o){
  if(W[id]){restore(W[id]);return W[id]}
  const el=document.createElement('div');el.className='win xs'+(o.dialog?' dialog':'')+(o.cls?' '+o.cls:'');el.dataset.id=id;el.setAttribute('role',o.dialog?'dialog':'region');
  el.innerHTML=`<div class="tbar"><span class="ticon">${icon(o.icon)}</span><span class="ttl"></span><div class="tbtns">${o.help?'<button class="b-help" aria-label="Hilfe" title="Hilfe">?</button>':''}<button class="b-min" aria-label="Minimieren" title="Minimieren"></button><button class="b-max" aria-label="Maximieren" title="Maximieren"></button><button class="b-close" aria-label="Schließen" title="Schließen"></button></div></div><div class="wbody"></div>`;
  const dw=deskEl.clientWidth,dh=deskEl.clientHeight,ww=Math.min(o.w,dw-16),wh=Math.min(o.h||180,dh-16),n=o.dialog?0:opened++%6;
  Object.assign(el.style,{width:ww+'px',height:o.dialog&&!o.h?'auto':wh+'px',left:Math.max(4,Math.min(dw-ww-4,(o.x??(dw-ww)/2)+n*26))+'px',top:Math.max(4,Math.min(dh-wh-4,(o.y??(dh-wh)/2.6)+n*26))+'px'});
  deskEl.append(el);
  const w={id,el,body:el.querySelector('.wbody'),onClose:o.onClose,beforeClose:o.beforeClose,dialog:o.dialog,icon:o.icon,exe:o.exe};W[id]=w;
  if(!o.dialog){const t=document.createElement('button');t.className='task';t.innerHTML=icon(o.icon)+'<span></span>';tasksEl.append(t);w.t=t;
    t.addEventListener('click',()=>{if(!visible(w))restore(w);else if(topWin()===w&&!el.classList.contains('inactive'))minimize(w);else focus(w)});
    t.addEventListener('contextmenu',e=>{e.preventDefault();sysMenu(w,e.clientX,e.clientY,true)})}
  setTitle(w,o.title);
  if(o.max)el.classList.add('max');
  el.addEventListener('pointerdown',()=>focus(w),true);
  el.querySelector('.b-min').onclick=()=>minimize(w);
  el.querySelector('.b-max').onclick=()=>toggleMax(w);
  el.querySelector('.b-close').onclick=()=>closeWin(w);
  if(o.help)el.querySelector('.b-help').onclick=o.help;
  const bar=el.querySelector('.tbar'),ti=el.querySelector('.ticon');
  ti.addEventListener('click',e=>{const r=ti.getBoundingClientRect();sysMenu(w,r.left,r.bottom+2)});
  ti.addEventListener('dblclick',()=>closeWin(w));
  bar.addEventListener('contextmenu',e=>{e.preventDefault();sysMenu(w,e.clientX,e.clientY)});
  bar.addEventListener('dblclick',e=>{if(!e.target.closest('button,.ticon')&&!o.dialog)toggleMax(w)});
  bar.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('button,.ticon')||el.classList.contains('max')||innerWidth<=720)return;
    const sx=e.clientX-el.offsetLeft,sy=e.clientY-el.offsetTop;bar.setPointerCapture(e.pointerId);document.body.classList.add('dragging');
    const mv=ev=>{el.style.left=Math.min(deskEl.clientWidth-60,Math.max(60-el.offsetWidth,ev.clientX-sx))+'px';el.style.top=Math.min(deskEl.clientHeight-30,Math.max(0,ev.clientY-sy))+'px'};
    const up=()=>{bar.removeEventListener('pointermove',mv);document.body.classList.remove('dragging')};
    bar.addEventListener('pointermove',mv);bar.addEventListener('pointerup',up,{once:true});bar.addEventListener('pointercancel',up,{once:true});
  });
  el.addEventListener('pointerdown',e=>{const r=el.getBoundingClientRect();if(r.right-e.clientX<18&&r.bottom-e.clientY<18){document.body.classList.add('dragging');addEventListener('pointerup',()=>document.body.classList.remove('dragging'),{once:true})}});
  focus(w);return w;
}
function sysMenu(w,x,y,fromTask){const max=w.el.classList.contains('max'),min=!visible(w);
  menu(x,fromTask?y:y,[{t:'Wiederherstellen',f:()=>{if(min)restore(w);else toggleMax(w)},dis:!max&&!min},{t:'Verschieben',dis:1},{t:'Größe ändern',dis:1},
    {t:'Minimieren',f:()=>minimize(w),dis:min||w.dialog},{t:'Maximieren',f:()=>{if(min)restore(w);if(!w.el.classList.contains('max'))toggleMax(w)},dis:max||w.dialog},0,
    {t:'Schließen',f:()=>closeWin(w),kbd:'Alt+F4',def:1}],{bottom:fromTask})}
function setTitle(w,s){w.title=s;w.el.querySelector('.ttl').textContent=s;if(w.t){w.t.querySelector('span').textContent=s;w.t.dataset.tip=s}}
function setIcon(w,ic){w.icon=ic;w.el.querySelector('.ticon').innerHTML=icon(ic);if(w.t)w.t.firstElementChild.outerHTML=icon(ic)}
function focus(w){Object.values(W).forEach(x=>{const on=x===w;x.el.classList.toggle('inactive',!on);x.t?.classList.toggle('on',on)});if(w.el.style.zIndex!=Z)w.el.style.zIndex=++Z;closeStart()}
function minimize(w){snd('min');w.t?.classList.remove('on');w.el.classList.add('inactive');
  if(still)w.el.classList.add('min');else{w.el.classList.add('minanim');setTimeout(()=>{w.el.classList.remove('minanim');if(W[w.id])w.el.classList.add('min')},180)}
  const r=topWin();if(r)focus(r)}
function restore(w){if(w.el.matches('.min,.minanim'))snd('restore');w.el.classList.remove('min','minanim');focus(w)}
function toggleMax(w){snd(w.el.classList.toggle('max')?'max':'restore');w.el.querySelector('.b-max').setAttribute('aria-label',w.el.classList.contains('max')?'Verkleinern':'Maximieren')}
function closeWin(w,force){if(!W[w.id])return;if(!force&&w.beforeClose&&w.beforeClose()===false)return;w.onClose?.();w.el.remove();w.t?.remove();delete W[w.id];const r=topWin();if(r)focus(r)}
function arrange(mode){const ws=Object.values(W).filter(w=>!w.dialog&&visible(w));const dw=deskEl.clientWidth,dh=deskEl.clientHeight;
  ws.forEach((w,i)=>{w.el.classList.remove('max');const s=w.el.style;
    if(mode==='cascade')Object.assign(s,{left:16+i*28+'px',top:12+i*28+'px',width:Math.min(dw*.72,960)+'px',height:Math.min(dh*.72,660)+'px'});
    else if(mode==='h'){const h=dh/ws.length;Object.assign(s,{left:'0px',top:i*h+'px',width:dw+'px',height:h+'px'})}
    else{const wd=dw/ws.length;Object.assign(s,{left:i*wd+'px',top:'0px',width:wd+'px',height:dh+'px'})}})}
function showDesktop(){const vis=Object.values(W).filter(visible);vis.length?vis.forEach(minimize):Object.values(W).forEach(restore)}

/* Meldungsfenster mit passendem Klang */
let mcount=0;
function msgbox(title,text,ic='info',btns=[['OK']]){
  const w=openWin('msg'+(++mcount),{title,icon:ic,w:400,dialog:true});
  w.body.innerHTML=`<div class="dlg"><div class="msg">${IC[ic]}<p>${text}</p></div><div class="btns">${btns.map((b,i)=>`<button class="xpbtn${i?'':' def'}" data-i="${i}">${b[0]}</button>`).join('')}</div></div>`;
  w.body.querySelectorAll('.xpbtn').forEach(b=>b.onclick=()=>{closeWin(w);btns[+b.dataset.i][1]?.()});
  w.body.querySelector('.xpbtn').focus();
  const r=w.el.getBoundingClientRect();w.el.style.left=(deskEl.clientWidth-r.width)/2+'px';w.el.style.top=(deskEl.clientHeight-r.height)/2.4+'px';
  if(ic!=='question')snd(ic==='error'?'error':ic==='warn'?'warn':'ding');
  return w;
}

/* ---------- Benutzerbild ---------- */
const UPICS=[{n:'Foto',bg:"url('../images/jonas-8bit.png') center 12%/cover no-repeat",t:''},{n:'Initialen',bg:'linear-gradient(135deg,#ffb35c,#f0701f 50%,#a8360b)',t:'JP'},{n:'Stadion',bg:'linear-gradient(135deg,#9be38a,#2f9a2f 55%,#155f15)',ic:'stadium'},
  {n:'Zug',bg:'linear-gradient(135deg,#a8cdff,#2c63d8 55%,#13348c)',ic:'map'},{n:'Sticker',bg:'linear-gradient(135deg,#ffb0a6,#d8312c 55%,#7a1010)',ic:'shirt'},
  {n:'Plakat',bg:'linear-gradient(135deg,#fff3a6,#f0c419 55%,#9a7006)',ic:'poster'},{n:'Lupe',bg:'linear-gradient(135deg,#ddd0ff,#7a5ad8 55%,#3d2690)',ic:'tree'}];
function renderPics(){const u=UPICS[SET.pic]||UPICS[0];document.querySelectorAll('.upic').forEach(el=>{el.style.setProperty('--pic',u.bg);el.innerHTML=u.ic?IC[u.ic]:u.t})}

/* ---------- Hintergrund ---------- */
function wallList(){return [{id:'bliss',n:'Grüne Wiese',src:'xp/wallpaper.jpg',pos:'center 62%'},...PICS.map(x=>({id:'pic:'+x.n,n:x.n.replace(/\.\w+$/,''),src:x.src})),{id:'none',n:'(Kein)'}]}
function applyWall(id=SET.wall,pos=SET.wallPos,color=SET.wallColor,el=deskEl){
  const w=wallList().find(x=>x.id===id)||wallList()[0],s=el.style;
  s.setProperty('--wall',w.src?`url("${absU(w.src)}")`:'none');
  const P={cover:[w.pos||'center','cover','no-repeat'],center:['center','auto','no-repeat'],tile:['0 0','auto','repeat']}[pos]||['center','cover','no-repeat'];
  s.setProperty('--wallpos',P[0]);s.setProperty('--wallsize',P[1]);s.setProperty('--wallrep',P[2]);s.backgroundColor=color;
}

/* ---------- Desktop-Symbole ---------- */
const DI=[
  {k:'arbeitsplatz',n:'Arbeitsplatz',ic:'computer',fix:1,tip:'Zeigt den Inhalt dieses Computers an.'},
  {k:'dokumente',n:'Eigene Dateien',ic:'docsfolder',fix:1,tip:'Lebenslauf, Über mich und Kontakt.'},
  {k:'projekte',n:'Meine Projekte',ic:'projfolder',tip:'Alle Projekte mit Vorschau.'},
  {k:'browser',n:'Internet',ic:'globe',tip:'Startet den Browser mit meiner Startseite.'},
  {k:'mail',n:'Kontakt',ic:'mail',tip:'Schreib mir eine Nachricht.'},
  {k:'ueber',n:'Über mich',ic:'txt',tip:'Typ: Textdokument\nGröße: 2 KB'},
  ...PR.map(p=>({k:'p:'+p.id,n:p.n,ic:p.ic,sc:1,col1:1,tip:p.a+': '+p.s.split('. ')[0]+'.'})),
  {k:'bin',n:'Papierkorb',ic:'bin',fix:1,tip:'Enthält Dateien und Ordner, die gelöscht wurden.'}
];
const iconName=d=>SET.iconNames[d.k]||d.n;
const openIcon=k=>k.startsWith('p:')?openBrowser(k.slice(2)):OPEN[k]();
const CW=78,CH=80,OX=4,OY=6;
const iconsEl=$('icons');let icons=[];
function deskGrid(){return [Math.max(1,Math.floor((deskEl.clientWidth-OX)/CW)),Math.max(1,Math.floor((deskEl.clientHeight-OY)/CH))]}
function iconOrder(){let v=DI.filter(d=>!SET.deleted.includes(d.k));
  if(SET.order){const fx=v.filter(d=>d.fix&&d.k!=='bin'),rest=v.filter(d=>!d.fix);const key=d=>SET.order==='typ'?(d.sc?'2':d.k==='ueber'?'3':'1')+iconName(d):iconName(d).toLowerCase();
    rest.sort((a,b)=>key(a).localeCompare(key(b),'de'));v=[...fx,...rest,...v.filter(d=>d.k==='bin')]}
  return v}
function layoutIcons(){const [cols,rows]=deskGrid(),taken=new Set(),pos={},v=iconOrder();
  if(!SET.autoArr)v.forEach(d=>{const p=SET.iconPos[d.k];if(!p)return;const c=Math.min(cols-1,p[0]),r=Math.min(rows-1,p[1]);if(!taken.has(c+','+r)){taken.add(c+','+r);pos[d.k]=[c,r]}});
  let c=0,r=0;const next=()=>{while(taken.has(c+','+r)){r++;if(r>=rows){r=0;c++}}taken.add(c+','+r);return [c,r]};
  if(!SET.autoArr&&!pos.bin&&!SET.deleted.includes('bin')){const k=(cols-1)+','+(rows-1);if(!taken.has(k)){taken.add(k);pos.bin=[cols-1,rows-1]}}
  v.forEach(d=>{if(pos[d.k])return;if(d.col1&&!SET.autoArr&&!SET.order&&c<1){c=1;r=0}pos[d.k]=next()});
  return pos}
function renderIcons(){const pos=layoutIcons(),sel=new Set(icons.filter(i=>i.classList.contains('sel')).map(i=>i.dataset.k));
  iconsEl.innerHTML=iconOrder().map(d=>{const [c,r]=pos[d.k],ic=d.k==='bin'?(binItems().length?'binfull':'bin'):d.ic;
    return `<button class="dicon${sel.has(d.k)?' sel':''}" data-k="${d.k}" data-tip="${esc(d.tip)}" style="left:${OX+c*CW}px;top:${OY+r*CH}px"><span class="ii">${IC[ic]}${d.sc?`<span class="sc">${IC.shortcut}</span>`:''}</span><span class="lbl">${esc(iconName(d))}</span></button>`}).join('');
  icons=[...iconsEl.querySelectorAll('.dicon')]}
const selIcons=list=>icons.forEach(x=>x.classList.toggle('sel',list.includes(x)));
const dOf=k=>DI.find(d=>d.k===k);
function renameIcon(b){const d=dOf(b.dataset.k),l=b.querySelector('.lbl'),inp=document.createElement('input');inp.className='ren';inp.value=iconName(d);l.replaceWith(inp);inp.focus();inp.select();
  let done=false;const fin=ok=>{if(done)return;done=true;const v=inp.value.trim();if(ok&&v){if(v===d.n)delete SET.iconNames[d.k];else SET.iconNames[d.k]=v;save()}renderIcons();iconsEl.querySelector(`[data-k="${CSS.escape(d.k)}"]`)?.focus()};
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')fin(true);if(e.key==='Escape')fin(false)});inp.addEventListener('blur',()=>fin(true));inp.addEventListener('pointerdown',e=>e.stopPropagation())}
function deleteIcon(b){const d=dOf(b.dataset.k);
  if(d.k==='arbeitsplatz'||d.k==='bin'){msgbox('Fehler beim Löschen',`„${esc(iconName(d))}“ ist ein Systemsymbol und kann nicht gelöscht werden.`,'error');return}
  msgbox('Löschen bestätigen',`Möchten Sie „${esc(iconName(d))}“ wirklich in den Papierkorb verschieben?`,'question',[['Ja',()=>{snd('trash');SET.deleted.push(d.k);save();renderIcons();refreshBin()}],['Nein']])}
function iconMenu(b,x,y){const k=b.dataset.k,d=dOf(k);
  const items=[{t:'Öffnen',f:()=>openIcon(k),def:1}];
  if(k==='bin')items.push({t:'Papierkorb leeren',f:()=>emptyBin(),dis:!binItems().length});
  if(k==='arbeitsplatz')items.push({t:'Explorer',f:()=>openExplorer('arbeitsplatz',true)},{t:'Suchen...',f:()=>OPEN.search()});
  if(k.startsWith('p:'))items.push({t:'Im neuen Fenster öffnen',f:()=>{const p=PR.find(z=>z.id===k.slice(2));if(p.v[0])window.open(p.v[0][1],'_blank','noopener');else openBrowser(p.id)}});
  if(k==='ueber')items.push({t:'Drucken',f:()=>OPEN.print('ueber_mich.txt')});
  if(k==='mail')items.push({t:'Adressbuch',f:()=>OPEN.abook()});
  items.push(0,{t:'Senden an',sub:[{t:'E-Mail-Empfänger',f:()=>OPEN.mail({subject:iconName(d),body:k.startsWith('p:')?`Schau dir mal ${d.n} an: ${HOST}${k.slice(2)}`:''})},{t:'Desktop (Verknüpfung erstellen)',dis:1}]},0,
    {t:'Ausschneiden',dis:1},{t:'Kopieren',dis:1},0,{t:'Verknüpfung erstellen',dis:1},{t:'Löschen',f:()=>deleteIcon(b),dis:d.fix},{t:'Umbenennen',f:()=>renameIcon(b),dis:d.fix&&k!=='dokumente'},0,
    {t:'Eigenschaften',f:()=>k==='arbeitsplatz'?OPEN.sysinfo():k==='bin'?openBin():k.startsWith('p:')?OPEN.props({n:iconName(d),type:'Verknüpfung',ic:d.ic,proj:k.slice(2)}):OPEN.props({n:iconName(d),type:{dokumente:'Dateiordner',projekte:'Dateiordner',browser:'Programm',mail:'Programm',ueber:'Textdokument'}[k]||'Datei',ic:d.ic})});
  menu(x,y,items)}
let dragSkip=false;
iconsEl.addEventListener('click',e=>{const b=e.target.closest('.dicon');if(!b||dragSkip)return;
  if(e.ctrlKey||e.metaKey)b.classList.toggle('sel');else selIcons([b]);if(isTap(e))openIcon(b.dataset.k)});
iconsEl.addEventListener('dblclick',e=>{const b=e.target.closest('.dicon');if(b&&!isTap(e)&&!e.target.closest('input'))openIcon(b.dataset.k)});
iconsEl.addEventListener('keydown',e=>{const b=e.target.closest('.dicon');if(!b||e.target.tagName==='INPUT')return;
  if(e.key==='Enter'){e.preventDefault();openIcon(b.dataset.k)}else if(e.key==='F2'){e.preventDefault();if(!dOf(b.dataset.k).fix||b.dataset.k==='dokumente')renameIcon(b)}else if(e.key==='Delete')deleteIcon(b);
  else if(/^Arrow/.test(e.key)){e.preventDefault();const r=b.getBoundingClientRect(),dx={ArrowLeft:-1,ArrowRight:1}[e.key]||0,dy={ArrowUp:-1,ArrowDown:1}[e.key]||0;
    const n=icons.filter(i=>i!==b).map(i=>[i,i.getBoundingClientRect()]).filter(([,q])=>dx?Math.sign(q.left-r.left)===dx&&Math.abs(q.top-r.top)<CH/2:Math.sign(q.top-r.top)===dy&&Math.abs(q.left-r.left)<CW/2)
      .sort((a,b2)=>Math.abs(a[1].left-r.left)+Math.abs(a[1].top-r.top)-Math.abs(b2[1].left-r.left)-Math.abs(b2[1].top-r.top))[0];if(n){selIcons([n[0]]);n[0].focus()}}});
iconsEl.addEventListener('contextmenu',e=>{const b=e.target.closest('.dicon');if(!b)return;e.preventDefault();if(!b.classList.contains('sel'))selIcons([b]);iconMenu(b,e.clientX,e.clientY)});
/* Symbole verschieben, rasten am Raster ein */
iconsEl.addEventListener('pointerdown',e=>{const b=e.target.closest('.dicon');if(!b||e.button!==0||e.target.closest('input'))return;
  closeStart();const x0=e.clientX,y0=e.clientY;let moving=false,group;dragSkip=false;
  const mv=ev=>{const dx=ev.clientX-x0,dy=ev.clientY-y0;
    if(!moving){if(Math.abs(dx)+Math.abs(dy)<5||e.pointerType==='touch')return;moving=true;if(!b.classList.contains('sel'))selIcons([b]);group=icons.filter(i=>i.classList.contains('sel')).map(i=>[i,i.offsetLeft,i.offsetTop]);group.forEach(([i])=>i.classList.add('dragging'));b.setPointerCapture(ev.pointerId)}
    group.forEach(([i,l,t])=>{i.style.left=l+dx+'px';i.style.top=t+dy+'px'})};
  const up=()=>{removeEventListener('pointermove',mv);if(!moving)return;dragSkip=true;setTimeout(()=>dragSkip=false,0);
    if(SET.autoArr){renderIcons();return}
    const [cols,rows]=deskGrid(),pos=layoutIcons(),mine=new Set(group.map(([i])=>i.dataset.k)),taken=new Set(Object.entries(pos).filter(([k])=>!mine.has(k)).map(([,p])=>p+''));
    group.forEach(([i])=>{let c=Math.max(0,Math.min(cols-1,Math.round((i.offsetLeft-OX)/CW))),r=Math.max(0,Math.min(rows-1,Math.round((i.offsetTop-OY)/CH)));
      if(taken.has([c,r]+'')){let best=null;for(let cc=0;cc<cols;cc++)for(let rr=0;rr<rows;rr++)if(!taken.has([cc,rr]+'')){const dd=(cc-c)**2+(rr-r)**2;if(!best||dd<best[0])best=[dd,cc,rr]}if(best){c=best[1];r=best[2]}}
      taken.add([c,r]+'');pos[i.dataset.k]=[c,r]});
    SET.iconPos=pos;save();renderIcons()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up,{once:true});
});
const lasso=$('lasso');
deskEl.addEventListener('pointerdown',e=>{
  if((e.target!==deskEl&&e.target!==iconsEl)||e.button!==0)return;selIcons([]);closeStart();
  const x0=e.clientX,y0=e.clientY;deskEl.setPointerCapture(e.pointerId);
  const mv=ev=>{const l=Math.min(x0,ev.clientX),t=Math.min(y0,ev.clientY),r=Math.max(x0,ev.clientX),b=Math.max(y0,ev.clientY);Object.assign(lasso.style,{display:'block',left:l+'px',top:t+'px',width:r-l+'px',height:b-t+'px'});
    selIcons(icons.filter(i=>{const q=i.getBoundingClientRect();return q.left<r&&q.right>l&&q.top<b&&q.bottom>t}))};
  const up=()=>{lasso.style.display='none';deskEl.removeEventListener('pointermove',mv)};
  deskEl.addEventListener('pointermove',mv);deskEl.addEventListener('pointerup',up,{once:true});
});
deskEl.addEventListener('contextmenu',e=>{if(e.target!==deskEl&&e.target!==iconsEl)return;e.preventDefault();selIcons([]);
  menu(e.clientX,e.clientY,[{t:'Symbole anordnen nach',sub:()=>[{t:'Name',f:()=>{SET.order='name';SET.iconPos={};save();renderIcons()},radio:SET.order==='name'},{t:'Typ',f:()=>{SET.order='typ';SET.iconPos={};save();renderIcons()},radio:SET.order==='typ'},0,
      {t:'Automatisch anordnen',f:()=>{SET.autoArr=!SET.autoArr;save();renderIcons()},ck:SET.autoArr},{t:'Ursprüngliche Anordnung',f:()=>{SET.order=null;SET.iconPos={};SET.autoArr=false;save();renderIcons()}}]},
    {t:'Aktualisieren',f:()=>{iconsEl.style.visibility='hidden';setTimeout(()=>{renderIcons();iconsEl.style.visibility=''},140)}},0,
    {t:'Einfügen',dis:1},{t:'Verknüpfung einfügen',dis:1},0,
    {t:'Neu',sub:[{t:'Textdokument',f:()=>OPEN.editor()},{t:'Nachricht an Jonas',f:()=>OPEN.mail()}]},0,
    {t:'Eigenschaften',f:()=>OPEN.display()}])});
addEventListener('resize',()=>{clearTimeout(renderIcons._t);renderIcons._t=setTimeout(renderIcons,150)});

/* ---------- Startmenü ---------- */
const sm=$('startmenu'),sb=$('startbtn');
const smi=(o,ic,b,s)=>`<button class="smi" data-o="${o}">${IC[ic]}<span><b>${esc(b)}</b><small>${esc(s)}</small></span></button>`;
const smr=(o,ic,t,bold)=>`<button class="smi" data-o="${o}">${IC[ic]}${bold?`<b>${t}</b>`:`<span>${t}</span>`}</button>`;
sm.innerHTML=`<div class="smtop"><button class="pic upic" data-o="users" title="Benutzerbild ändern"></button>Jonas Pilling</div>
<div class="smmid"><div class="smL">${smi('browser','globe','Internet','Explorer')}${smi('mail','mail','E-Mail','Schreib mir')}<hr>
${PR.map(p=>`<button class="smi" data-o="p:${p.id}">${IC[p.ic]}<span>${esc(p.n)}<small>${esc(p.a)}</small></span></button>`).join('')}
<div class="allp"><hr><button class="smi" id="allpBtn">Alle Programme ${IC.arrowR}</button></div></div>
<div class="smR">${smr('dokumente','docsfolder','Eigene Dateien',1)}${smr('bilder','picfolder','Eigene Bilder',1)}${smr('projekte','projfolder','Meine Projekte',1)}${smr('arbeitsplatz','computer','Arbeitsplatz',1)}<hr>
${smr('control','cpanel','Systemsteuerung')}${smr('print','printer','Lebenslauf drucken')}<hr>${smr('help','help','Hilfe und Support')}${smr('search','search48','Suchen')}${smr('run','run','Ausführen...')}</div></div>
<div class="smbot"><button id="smLogoff">${IC.logoffBtn}Abmelden</button><button id="smShut">${IC.shutBtn}Ausschalten</button></div>`;
sb.innerHTML=IC.flag+'start';sb.title='Klicken Sie hier, um zu beginnen.';
document.querySelectorAll('.wordmark').forEach(w=>w.insertAdjacentHTML('afterbegin',`<span class="flag">${IC.flag}</span>`));
const ALLP=()=>[{t:'Internet Explorer',ic:'globe',f:()=>openBrowser(SET.home)},{t:'E-Mail',ic:'mail',f:()=>OPEN.mail()},0,
  {t:'Meine Projekte',ic:'projfolder',sub:PR.map(p=>({t:p.n,ic:p.ic,f:()=>openBrowser(p.id)}))},
  {t:'Zubehör',ic:'folder',sub:[{t:'Adressbuch',ic:'vcard',f:()=>OPEN.abook()},{t:'Bild- und Faxanzeige',ic:'img',f:()=>OPEN.viewer()},{t:'Editor',ic:'note',f:()=>OPEN.editor()},{t:'Eingabeaufforderung',ic:'exe',f:()=>OPEN.cmd()},{t:'Rundgang durch Portfolio XP',ic:'help',f:()=>startTour()},
    {t:'Systemprogramme',ic:'folder',sub:[{t:'Systeminformationen',ic:'computer',f:()=>OPEN.sysinfo()},{t:'Systemwiederherstellung',ic:'restore',f:()=>OPEN.sysinfo(5)},{t:'Task-Manager',ic:'taskmgr',f:()=>OPEN.taskmgr()}]}]},
  {t:'Autostart',ic:'folder',sub:[{t:'Willkommen',ic:'info',f:welcomeBalloon}]},0,{t:'Hilfe und Support',ic:'help',f:()=>OPEN.help()}];
function closeStart(){if(!sm.classList.contains('on'))return;sm.classList.remove('on');sb.classList.remove('on');sb.setAttribute('aria-expanded','false');closeMenus()}
function openStart(){closeMenus();snd('menu');sm.classList.add('on');sb.classList.add('on');sb.setAttribute('aria-expanded','true');sm.querySelector('.smi').focus({preventScroll:true})}
sb.addEventListener('click',()=>sm.classList.contains('on')?closeStart():openStart());
const allpBtn=$('allpBtn');
const showAP=()=>{if(MENUS.length&&allpBtn.classList.contains('hover'))return;const r=allpBtn.getBoundingClientRect();allpBtn.classList.add('hover');
  menu(r.right-6,r.bottom+2,ALLP(),{cls:'sm',bottom:true,onClose:()=>allpBtn.classList.remove('hover')})};
allpBtn.addEventListener('pointerenter',()=>{clearTimeout(showAP._t);showAP._t=setTimeout(showAP,250)});
allpBtn.addEventListener('pointerleave',()=>clearTimeout(showAP._t));
allpBtn.addEventListener('click',e=>{e.stopPropagation();showAP()});
sm.addEventListener('pointerover',e=>{const b=e.target.closest('.smi');if(b&&b!==allpBtn&&MENUS.length)closeMenus()});
sm.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;const o=b.dataset.o;closeStart();openIcon(o)});
sm.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-o^="p:"]');if(!b)return;e.preventDefault();const id=b.dataset.o.slice(2);
  menu(e.clientX,e.clientY,[{t:'Öffnen',f:()=>openBrowser(id),def:1},{t:'Eigenschaften',f:()=>OPEN.props({n:PR.find(p=>p.id===id).n,type:'Verknüpfung',ic:PR.find(p=>p.id===id).ic,proj:id})}],{keepStart:false})});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#startmenu,#startbtn,.pop'))closeStart()});
$('smLogoff').onclick=()=>{closeStart();shutDialog(true)};$('smShut').onclick=()=>{closeStart();shutDialog(false)};

/* ---------- Taskleiste: Schnellstart, Infobereich ---------- */
$('quick').innerHTML=`<button title="Desktop anzeigen" data-q="desk">${IC.showdesk}</button><button title="Internet Explorer starten" data-q="browser">${IC.globe}</button><button title="Nachricht schreiben" data-q="mail">${IC.mail}</button><button title="Meine Projekte" data-q="projekte">${IC.projfolder}</button>`;
$('quick').addEventListener('click',e=>{const q=e.target.closest('[data-q]')?.dataset.q;if(!q)return;if(q==='desk')showDesktop();else openIcon(q)});
$('taskbar').addEventListener('contextmenu',e=>{if(e.target.closest('.task,#tray button,#clock,#startbtn'))return;e.preventDefault();
  menu(e.clientX,e.clientY,[{t:'Symbolleisten',sub:[{t:'Schnellstart',ck:$('quick').style.display!=='none',f:()=>{const q=$('quick');q.style.display=q.style.display==='none'?'':'none'}}]},0,
    {t:'Fenster überlappend',f:()=>arrange('cascade')},{t:'Fenster untereinander',f:()=>arrange('h')},{t:'Fenster nebeneinander',f:()=>arrange('v')},0,{t:'Desktop anzeigen',f:showDesktop},0,
    {t:'Task-Manager',f:()=>OPEN.taskmgr()},0,{t:'Taskleiste fixieren',ck:1,f:()=>{}},{t:'Eigenschaften',f:()=>OPEN.display(1)}],{bottom:true})});
$('tray').innerHTML=`<button data-t="shield" title="Datenschutz: Diese Seite setzt keine Cookies.">${IC.shield}</button><button data-t="vol" title="Lautstärke"></button><button data-t="net" title="LAN-Verbindung&#10;Verbunden mit jonas-pilling.de"></button><button id="clock"></button>`;
function updateTray(){const t=$('tray');t.querySelector('[data-t=vol]').innerHTML=SET.sound&&SET.vol>0?IC.volume:IC.mute;t.querySelector('[data-t=net]').innerHTML=IC.net}
updateTray();
$('tray').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.t;
  if(k==='vol')volPop(b);else if(k==='net')OPEN.netstat();else if(k==='shield')OPEN.inet(2);else if(b.id==='clock'&&e.detail>=2)OPEN.datetime()});
$('tray').addEventListener('dblclick',e=>{if(e.target.closest('[data-t=vol]'))OPEN.sound()});
$('tray').addEventListener('contextmenu',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const k=b.dataset.t;
  const it=k==='vol'?[{t:'Lautstärkeregelung öffnen',f:()=>OPEN.sound(),def:1},{t:'Audioeigenschaften einstellen',f:()=>OPEN.sound(1)}]:
    k==='net'?[{t:'Status',f:()=>OPEN.netstat(),def:1},{t:'Netzwerkverbindungen öffnen',f:()=>openExplorer('netz')}]:
    k==='shield'?[{t:'Datenschutz anzeigen',f:()=>OPEN.inet(2),def:1}]:
    [{t:'Datum/Uhrzeit ändern',f:()=>OPEN.datetime(),def:1},0,{t:'Fenster überlappend',f:()=>arrange('cascade')},{t:'Desktop anzeigen',f:showDesktop},{t:'Task-Manager',f:()=>OPEN.taskmgr()}];
  menu(e.clientX,e.clientY,it,{bottom:true})});
function volPop(anchor){if($('volpop')){$('volpop').remove();return}
  const p=document.createElement('div');p.className='volpop';p.id='volpop';
  p.innerHTML=`<span>Lautstärke</span><input type="range" min="0" max="100" value="${SET.vol}" aria-label="Lautstärke"><label class="chk"><input type="checkbox" ${SET.sound?'':'checked'}>Ton aus</label>`;
  document.body.append(p);const r=anchor.getBoundingClientRect(),q=p.getBoundingClientRect();p.style.left=Math.min(innerWidth-q.width-4,r.left+r.width/2-q.width/2)+'px';p.style.top=r.top-q.height-6+'px';
  const [rg,ck]=p.querySelectorAll('input');rg.oninput=()=>{SET.vol=+rg.value;save();updateTray()};rg.onchange=()=>snd('ding');
  ck.onchange=()=>{SET.sound=!ck.checked;save();updateTray();snd('ding')};
  const off=e=>{if(!e.target.closest('#volpop,[data-t=vol]')){p.remove();removeEventListener('pointerdown',off,true)}};addEventListener('pointerdown',off,true)}
const tick=()=>{const d=new Date(),c=$('clock');c.textContent=d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});c.dataset.tip=d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})};tick();setInterval(tick,15e3);
function balloon(title,text,{ic='info',anchor,onClick,ms=12000}={}){document.querySelector('.balloon')?.remove();
  const b=document.createElement('div');b.className='balloon';b.setAttribute('role','status');b.innerHTML=`<span class="x" aria-label="Schließen">✕</span><b>${IC[ic]}${title}</b>${text}`;$('tray').append(b);
  const a=anchor||$('tray').querySelector('[data-t=net]');if(a){const tr=$('tray').getBoundingClientRect(),ar=a.getBoundingClientRect();b.style.setProperty('--tail',Math.max(10,tr.right-28-(ar.left+ar.width/2)-8)+'px')}
  const kill=()=>b.remove();b.onclick=e=>{kill();if(!e.target.closest('.x'))onClick?.()};setTimeout(kill,ms);snd('notify')}
function welcomeBalloon(){balloon('Willkommen bei Portfolio XP','Meine Projekte laufen im Browser. Alles findest du auch im Ordner „Meine Projekte“, im Startmenü und als Symbole auf dem Desktop.',{onClick:()=>openExplorer('projekte')})}

/* ---------- Hochfahren, Anmelden, Abmelden, Ausschalten ---------- */
const boot=$('boot'),wel=$('welcome'),shut=$('shut'),black=$('black');
function doBoot(){black.classList.remove('on');boot.classList.add('on');wel.classList.add('hide');let done=false;
  const next=()=>{if(done)return;done=true;boot.classList.remove('on');if(!booted)showWelcome()};setTimeout(next,still?400:2600);boot.onclick=next}
function showWelcome(){wel.classList.remove('hide','gone','hi');wel.querySelector('.hello').textContent='Willkommen';$('login').focus()}
function login(){snd('start');wel.classList.add('hi');setTimeout(()=>{wel.classList.add('gone');setTimeout(()=>wel.classList.add('hide'),600);booted=true;const d=pendingDeep;pendingDeep=null;if(d)openDeep(...d);else openDoc('willkommen.txt');setTimeout(()=>SET.tourDone?welcomeBalloon():startTour(),900)},still?100:1200)}
function logoff(){closeStart();Object.values(W).forEach(w=>closeWin(w,true));opened=0;booted=false;history.replaceState(null,'',location.pathname);showWelcome()}
$('login').onclick=login;
$('welOff').querySelector('i').innerHTML=IC.power;$('welOff').onclick=()=>powerOff();
function shutDialog(isLogoff){document.body.classList.add('gray');
  shut.innerHTML=`<div class="sdlg" role="dialog" aria-label="${isLogoff?'Abmelden':'Ausschalten'}"><div class="st">${isLogoff?'Portfolio abmelden':'Computer ausschalten'}<span class="wordmark"><span class="flag">${IC.flag}</span>Portfolio<sup>xp</sup></span></div><div class="sm">${isLogoff?
   `<button data-s="logoff"><i class="ib2">${IC.key}</i>Benutzer wechseln</button><button data-s="logoff"><i class="ig">${IC.swap}</i>Abmelden</button>`:
   `<button data-s="standby"><i class="ig">${IC.moon}</i>Standby</button><button data-s="off"><i class="ir">${IC.power}</i>Ausschalten</button><button data-s="restart"><i class="ie">${IC.restart}</i>Neu starten</button>`}</div><div class="sb"><button class="xpbtn" data-s="cancel">Abbrechen</button></div></div>`;
  shut.classList.add('on');shut.querySelector('[data-s]').focus();
  shut.onclick=e=>{const s=e.target.closest('[data-s]')?.dataset.s;if(!s)return;shut.classList.remove('on');document.body.classList.remove('gray');
    if(s==='logoff'){snd('logoff');logoff()}else if(s==='off')powerOff();else if(s==='restart'){snd('shutdown');logoff();wel.classList.add('hide');doBoot()}
    else if(s==='standby'){black.innerHTML='';black.classList.add('on');black.onclick=()=>black.classList.remove('on')}}}
function powerOff(){snd('shutdown');Object.values(W).forEach(w=>closeWin(w,true));opened=0;booted=false;wel.classList.remove('hide','gone');wel.classList.add('hi');wel.querySelector('.hello').textContent='Wird heruntergefahren...';
  setTimeout(()=>{black.innerHTML='Zum Einschalten klicken';black.classList.add('on');black.onclick=()=>doBoot()},1600)}

/* ---------- Bildschirmschoner ---------- */
const SAVERS={keiner:'(Kein)',projekte:'Portfolio XP',sterne:'Sternenfeld',text:'Lauftext'};
function runSaver(cv,kind,small){
  const g=cv.getContext('2d');let raf=0,w=0,h=0;const d=small?1:Math.min(2,devicePixelRatio||1);
  const fit=()=>{w=cv.clientWidth||cv.width;h=cv.clientHeight||cv.height;cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0)};fit();
  const s=small?.22:1,loop=f=>{const step=()=>{f();raf=requestAnimationFrame(step)};step()};
  if(kind==='sterne'){const st=Array.from({length:small?90:420},()=>({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()}));
    loop(()=>{g.fillStyle='#000';g.fillRect(0,0,w,h);st.forEach(p=>{p.z-=.005;if(p.z<=.02){p.x=Math.random()*2-1;p.y=Math.random()*2-1;p.z=1}
      const k=.45/p.z,X=w/2+p.x*k*w/2,Y=h/2+p.y*k*h/2,R=Math.max(.6,(1-p.z)*3*(small?.5:1));g.fillStyle=`rgba(255,255,255,${Math.min(1,1.2-p.z)})`;g.fillRect(X,Y,R,R)})})}
  else if(kind==='text'){let x=w,y=h/2;const fs=Math.round(54*s);
    loop(()=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.font=`bold ${fs}px Tahoma,sans-serif`;g.fillStyle='#ffd23f';g.textBaseline='middle';g.fillText(SET.saverText,x,y);
      x-=small?1:3;if(x<-g.measureText(SET.saverText).width){x=w;y=fs+Math.random()*(h-fs*2)}})}
  else{const cols=['#e5451b','#2c63d8','#2f9a2f','#f39a1c','#7a5ad8'];let i=0,x=w*.3,y=h*.3,vx=(small?.6:2.2),vy=(small?.5:1.8);
    loop(()=>{const p=PR[i%PR.length],cw=Math.round(360*s),ch=Math.round(120*s);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,0,w,h);
      x+=vx;y+=vy;let hit=false;if(x<0||x+cw>w){vx=-vx;x=Math.max(0,Math.min(w-cw,x));hit=true}if(y<0||y+ch>h){vy=-vy;y=Math.max(0,Math.min(h-ch,y));hit=true}if(hit)i++;
      g.fillStyle=cols[i%cols.length];g.beginPath();g.roundRect?g.roundRect(x,y,cw,ch,10*s):g.rect(x,y,cw,ch);g.fill();
      g.fillStyle='#fff';g.textBaseline='alphabetic';g.font=`bold ${Math.round(40*s)}px 'Trebuchet MS',sans-serif`;g.fillText(p.n,x+22*s,y+58*s);
      g.font=`${Math.round(17*s)}px Tahoma,sans-serif`;g.fillText(p.a+' · Jonas Pilling',x+22*s,y+90*s)})}
  return ()=>cancelAnimationFrame(raf);
}
let saverStop=null,lastAct=Date.now();
const act=()=>{lastAct=Date.now()};
['pointermove','pointerdown','keydown','wheel','touchstart'].forEach(t=>addEventListener(t,act,{passive:true,capture:true}));
function startSaver(kind=SET.saver){if(saverStop||kind==='keiner')return;const sv=$('saver');sv.classList.add('on');closeMenus();closeStart();saverStop=runSaver(sv.querySelector('canvas'),kind);
  let x0=null,y0=null;const end=()=>{saverStop?.();saverStop=null;sv.classList.remove('on');sv.onpointermove=sv.onpointerdown=null;removeEventListener('keydown',end,true);act()};
  sv.onpointermove=e=>{if(x0==null){x0=e.clientX;y0=e.clientY}else if(Math.abs(e.clientX-x0)+Math.abs(e.clientY-y0)>12)end()};sv.onpointerdown=end;setTimeout(()=>addEventListener('keydown',end,true),300)}
setInterval(()=>{if(booted&&SET.saver!=='keiner'&&!saverStop&&!document.hidden&&Date.now()-lastAct>SET.saverMin*60e3)startSaver()},5e3);
function watchFrame(fr){try{const d=fr.contentDocument;['pointermove','pointerdown','keydown','wheel'].forEach(t=>d.addEventListener(t,act,{passive:true}))}catch(e){}}

/* ---------- Tastatur ---------- */
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&e.ctrlKey&&e.shiftKey){e.preventDefault();OPEN.taskmgr();return}
  if(e.key==='Escape'&&e.ctrlKey&&booted){e.preventDefault();sm.classList.contains('on')?closeStart():openStart();return}
  if(e.key==='Escape'){if(MENUS.length){closeMenus();return}if(sm.classList.contains('on')){closeStart();sb.focus();return}
    if(shut.classList.contains('on')){shut.classList.remove('on');document.body.classList.remove('gray');return}
    const t=topWin();if(t&&t.dialog&&!e.target.closest('input,textarea'))closeWin(t)}
  else if(e.key==='F1'){e.preventDefault();OPEN.help()}
});
