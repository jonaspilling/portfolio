/* Portfolio XP – Programme: Browser, Explorer, Editor, Mail, Systemsteuerung, Werkzeuge */
const CV={
  werdegang:[['Seit WS 2025','Informatik und Design, Hochschule München (3. Semester)'],['Okt 2024 – Sep 2025','Studentische Aushilfe, Aldi Süd, 12 Stunden pro Woche neben dem Studium'],['WS 2023 – SS 2025','Geographie, Goethe-Universität Frankfurt'],['2014 – 2023','Abitur, Adolf-Reichwein-Schule, Neu-Anspach']],
  schwerpunkte:[['Websites und Webdesign','Von der Idee über Figma bis zur Umsetzung.'],['Videoproduktion','Premiere Pro, After Effects, 3D-Elemente in Blender.'],['Grafikdesign','Plakate, Layouts und Abbildungen in Illustrator, Photoshop und InDesign.']],
  werkzeuge:'Figma, Photoshop, Illustrator, InDesign, Premiere Pro, After Effects, Blender, MS Office · HTML, CSS (sicher) · JavaScript, PHP · Python (Grundkenntnisse)',
  sprachen:'Deutsch (Muttersprache), Englisch (fließend)',interessen:'Fußball, Tennis, Fitness, Skifahren'
};
const AUTOEXEC=`@ECHO OFF
REM Wird bei jedem Besuch ausgeführt
SET BESUCHER=GAST
SET ZIEL=WERKSTUDENTENSTELLE
START explorer.exe ${HOST}
ECHO Willkommen, %BESUCHER%. Viel Spaß beim Klicken.
`;
const kb=t=>Math.max(1,Math.round(new Blob([t]).size/1024))+' KB';
const pageTitle=id=>{const p=PR.find(x=>x.id===id);return p?p.n+' – '+p.a:PAGES[id]?PAGES[id][0]:id};
function download(name,text,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function setWall(id){SET.wall=id;SET.wallPos='cover';save();applyWall();snd('ding')}

/* Dialog mit Registerkarten: tabs = [[Titel, html, init(page,w)], ...] */
function tabDlg(id,title,ic,o){
  if(W[id]){restore(W[id]);if(o.start!=null)W[id].tab(o.start);return W[id]}
  const w=openWin(id,{title,icon:ic,w:o.w||420,h:o.h||460,dialog:true,help:()=>OPEN.help(o.helpTopic)});
  const btns=(o.btns||['ok','cancel',o.apply?'apply':null]).filter(Boolean);
  w.body.innerHTML=`<div class="tabs" role="tablist">${o.tabs.map((t,i)=>`<button role="tab" data-t="${i}">${t[0]}</button>`).join('')}</div>${o.tabs.map((t,i)=>`<div class="tabpage col xs" data-p="${i}" hidden>${t[1]}</div>`).join('')}
  <div class="dlgfoot">${btns.map(b=>`<button class="xpbtn${b==='ok'||b==='close'?' def':''}" data-b="${b}">${{ok:'OK',cancel:'Abbrechen',apply:'Übernehmen',close:'Schließen'}[b]}</button>`).join('')}</div>`;
  const pages=[...w.body.querySelectorAll('.tabpage')],tbs=[...w.body.querySelectorAll('.tabs button')];
  w.tab=i=>{tbs.forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-selected',i===j)});pages.forEach((p,j)=>p.hidden=i!==j);o.onTab?.(i)};
  tbs.forEach((b,i)=>b.onclick=()=>w.tab(i));
  w.onClose=o.onClose;
  o.tabs.forEach((t,i)=>t[2]?.(pages[i],w));
  w.body.querySelector('.dlgfoot').addEventListener('click',e=>{const b=e.target.closest('[data-b]')?.dataset.b;if(!b)return;if(b==='ok'||b==='apply')o.apply?.();if(b!=='apply')closeWin(w)});
  w.tab(o.start||0);return w;
}

/* ---------- Browser ---------- */
let B=null;
const PAGES={home:['Jonas Pilling – Startseite',()=>homePage()],ueber:['Über mich',()=>aboutPage()],kontakt:['Kontakt',()=>contactPage()],lebenslauf:['Lebenslauf',()=>cvPage()],
  alt:['Portfolio 2025 – alte Version',()=>`<div class="oldsite"><iframe src="portfolio_2025.html" title="Alte Version des Portfolios"></iframe></div>`,1]};
function openBrowser(page='home',view){
  if(B&&W.browser){restore(W.browser);nav(page,view);return}
  const dw=deskEl.clientWidth,dh=deskEl.clientHeight;
  const w=openWin('browser',{title:'Explorer',icon:'globe',exe:'iexplore.exe',w:dw-112,h:dh-16,x:100,y:8,max:innerWidth<1600||innerHeight<900});
  w.body.innerHTML=`<div class="menubar"></div>
  <div class="toolbar"><button class="tb" data-a="back" title="Zurück">${IC.back}<span>Zurück</span><span class="dd" data-dd="back">▼</span></button><button class="tb sm" data-a="fwd" title="Vorwärts">${IC.fwd}<span class="dd" data-dd="fwd">▼</span></button>
  <button class="tb sm" data-a="stop" title="Abbrechen">${IC.stop}</button><button class="tb sm" data-a="reload" title="Aktualisieren">${IC.reload}</button><button class="tb sm" data-a="home" title="Startseite">${IC.home}</button>
  <span class="tsep"></span><button class="tb sm" data-a="pane" title="Projektinfo ein- oder ausblenden">${IC.views}<span>Projektinfo</span></button><button class="tb sm" data-a="search" title="Suchen">${IC.search}<span>Suchen</span></button><button class="tb sm" data-a="fav" title="Favoriten">${IC.star}<span>Favoriten</span></button><button class="tb sm" data-a="hist" title="Verlauf">${IC.history}</button>
  <span class="tsep"></span><button class="tb sm" data-a="mail" title="E-Mail">${IC.mail}<span class="dd">▼</span></button><button class="tb sm" data-a="print" title="Lebenslauf drucken">${IC.print}</button></div>
  <div class="addr"><label for="url">Adresse</label><div class="field">${IC.page}<input id="url" spellcheck="false" autocomplete="off"><button class="drop" data-a="adrop" aria-label="Adressliste">▼</button></div><button class="go" data-a="go">${IC.goArrow}Wechseln zu</button><span class="tsep"></span><button class="lk" data-a="links">Links »</button></div>
  <div class="links"><span>Links</span>${PR.map(p=>`<button data-p="${p.id}">${IC[p.ic]}${p.n}</button>`).join('')}<button data-p="lebenslauf">${IC.htm}Lebenslauf</button></div>
  <div class="bview xs"><div class="bpage"></div></div>
  <div class="statusbar"><span class="bstat">${IC.page}<span>Fertig</span></span><span class="prog"><i></i></span><span style="width:130px">${IC.globe}Internet</span></div>`;
  const q=s=>w.body.querySelector(s);
  B={w,hist:[],i:-1,view:0,zoom:1,url:q('#url'),pg:q('.bpage'),bv:q('.bview'),st:q('.bstat span'),pr:q('.prog i')};
  w.onClose=()=>{B=null};
  applyBars();
  menubar(q('.menubar'),[
    ['Datei',()=>[{t:'Neu',sub:[{t:'Fenster',kbd:'Strg+N',dis:1},{t:'Nachricht',f:()=>OPEN.mail()}]},{t:'Öffnen...',kbd:'Strg+O',f:openUrlDlg},0,{t:'Seite einrichten...',dis:1},{t:'Drucken...',kbd:'Strg+P',f:()=>OPEN.print()},0,
      {t:'Senden',sub:[{t:'Link per E-Mail...',f:mailLink},{t:'Verknüpfung auf dem Desktop',dis:1}]},0,{t:'Eigenschaften',f:pageProps},{t:'Schließen',f:()=>closeWin(w)}]],
    ['Bearbeiten',()=>[{t:'Ausschneiden',kbd:'Strg+X',dis:1},{t:'Kopieren',kbd:'Strg+C',f:()=>document.execCommand('copy')},{t:'Einfügen',kbd:'Strg+V',dis:1},0,
      {t:'Alles markieren',kbd:'Strg+A',f:()=>{const r=document.createRange();r.selectNodeContents(B.pg);getSelection().removeAllRanges();getSelection().addRange(r)},dis:!!curProj()},0,{t:'Adresse kopieren',f:()=>navigator.clipboard?.writeText(B.url.value)}]],
    ['Ansicht',()=>[{t:'Symbolleisten',sub:[{t:'Standardschaltflächen',ck:!w.el.classList.contains('notb'),f:()=>w.el.classList.toggle('notb')},{t:'Adressleiste',ck:!w.el.classList.contains('noaddr'),f:()=>w.el.classList.toggle('noaddr')},{t:'Links',ck:SET.links,f:()=>{SET.links=!SET.links;save();applyBars()}}]},
      {t:'Statusleiste',ck:SET.status,f:()=>{SET.status=!SET.status;save();applyBars()}},{t:'Projektinfo',ck:!!curProj()&&paneVisible(),f:togglePane,dis:!curProj()},0,
      {t:'Gehe zu',sub:[{t:'Zurück',kbd:'Alt+Nach-links',f:()=>step(-1),dis:B.i<=0},{t:'Vorwärts',kbd:'Alt+Nach-rechts',f:()=>step(1),dis:B.i>=B.hist.length-1},0,{t:'Startseite',kbd:'Alt+Pos1',f:()=>nav(SET.home)}]},
      {t:'Abbrechen',kbd:'Esc',f:loaded},{t:'Aktualisieren',kbd:'F5',f:()=>render()},0,
      {t:'Schriftgrad',sub:[['Sehr groß',1.3],['Größer',1.15],['Mittel',1],['Kleiner',.9],['Sehr klein',.8]].map(([t,z])=>({t,radio:B.zoom===z,f:()=>{B.zoom=z;B.pg.style.zoom=z}}))},0,
      {t:'Quelltext anzeigen',f:viewSource},{t:'Ganzer Bildschirm',kbd:'F11',f:()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()}]],
    ['Favoriten',favMenu],
    ['Extras',()=>[{t:'E-Mail und News',sub:[{t:'Neue Nachricht...',f:()=>OPEN.mail()},{t:'Link senden...',f:mailLink},{t:'Adressbuch',f:()=>OPEN.abook()}]},0,{t:'Popupblocker',sub:[{t:'Popupblocker ist aktiviert',ck:1,dis:1}]},0,{t:'Internetoptionen...',f:()=>OPEN.inet()}]],
    helpMenu('Explorer',aboutIE)],`<span class="throb">${IC.globe}</span>`);
  w.body.addEventListener('click',e=>{
    const ab=e.target.closest('[data-a]'),a=ab?.dataset.a,dd=e.target.closest('.dd'),p=e.target.closest('[data-p]')?.dataset.p,v=e.target.closest('[data-v]')?.dataset.v,o=e.target.closest('[data-open]')?.dataset.open,x=e.target.closest('[data-ext]');
    const below=el=>{const r=el.getBoundingClientRect();return [r.left,r.bottom]};
    const pv=e.target.closest('[data-pv]')?.dataset.pv;if(pv!=null){openViewer(+pv);return}
    if(p){e.preventDefault();nav(p);return}
    if(v!=null){B.view=+v;render();return}
    if(o){e.preventDefault();OPEN[o]();return}
    if(x){window.open(String(B.view).includes('/')?B.view:curProj().v[B.view][1],'_blank','noopener');return}
    if(dd&&(a==='back'||a==='fwd')){const d=a==='back'?-1:1,list=[];for(let j=B.i+d;j>=0&&j<B.hist.length&&list.length<9;j+=d){const jj=j;list.push({t:pageTitle(B.hist[j]),f:()=>{B.i=jj;B.view=0;render()}})}menu(...below(ab),list);return}
    if(a==='back')step(-1);else if(a==='fwd')step(1);
    else if(a==='home')nav(SET.home);else if(a==='reload')render();else if(a==='stop')loaded();
    else if(a==='search')OPEN.search();
    else if(a==='fav')menu(...below(ab),favMenu());
    else if(a==='hist')menu(...below(ab),[...new Set(B.hist)].reverse().map(h=>({t:pageTitle(h),f:()=>nav(h)})).concat([0,{t:'Verlauf leeren',f:()=>{B.hist=[B.hist[B.i]];B.i=0;render(false)}}]));
    else if(a==='mail')dd?menu(...below(ab),[{t:'Neue Nachricht...',f:()=>OPEN.mail()},{t:'Link senden...',f:mailLink},0,{t:'Adressbuch',f:()=>OPEN.abook()}]):mailLink();
    else if(a==='print')OPEN.print();
    else if(a==='pane')togglePane();
    else if(a==='go')go();
    else if(a==='links')menu(...below(ab),[...PR.map(p=>({t:p.n,ic:p.ic,f:()=>nav(p.id)})),0,{t:'Lebenslauf',ic:'htm',f:()=>nav('lebenslauf')}]);
    else if(a==='adrop'){const r=q('.addr .field').getBoundingClientRect();const m=menu(r.left,r.bottom,['home',...PR.map(p=>p.id),'ueber','lebenslauf','kontakt'].map(id=>({t:HOST+(id==='home'?'':id),f:()=>nav(id)})));m.style.minWidth=r.width+'px'}
  });
  B.bv.addEventListener('pointerover',e=>{const l=e.target.closest('[data-p],a[href],[data-open]');if(!B)return;B.st.textContent=l?(l.dataset.p?HOST+(l.dataset.p==='home'?'':l.dataset.p):l.href||'Startet: '+l.dataset.open):B.done||'Fertig'});
  B.url.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
  B.url.addEventListener('focus',()=>B.url.select());
  w.el.addEventListener('keydown',e=>{if(e.target===B?.url)return;if(e.altKey&&e.key==='ArrowLeft')step(-1);else if(e.altKey&&e.key==='ArrowRight')step(1);else if(e.key==='F5'){e.preventDefault();render()}});
  nav(page,view);
}
const curProj=()=>B&&PR.find(x=>x.id===B.hist[B.i]);
const paneVisible=()=>{const pn=B?.pg.querySelector('.pp .pane');return !!pn&&getComputedStyle(pn).display!=='none'};
function togglePane(){const pp=B.pg.querySelector('.pp');if(!pp)return;B.pane=paneVisible()?'hide':'show';pp.classList.remove('show-pane','hide-pane');pp.classList.add(B.pane+'-pane');B.w.body.querySelector('[data-a=pane]').classList.toggle('on',paneVisible())}
function applyBars(){if(!B)return;B.w.el.classList.toggle('nolinks',!SET.links);B.w.el.classList.toggle('nostat',!SET.status)}
function step(d){const j=B.i+d;if(j<0||j>=B.hist.length)return;B.i=j;B.view=0;render()}
function go(){let s=B.url.value.trim();if(/^(https?:)?\/\/(?!(www\.)?jonas-pilling\.de)/i.test(s)||/^(www\.)?(?!jonas-pilling)[a-z0-9-]+\.[a-z]{2,}/i.test(s)&&!/jonas-pilling/i.test(s)){
    msgbox('Explorer',`Diese Seite bleibt im Portfolio. Externe Adressen öffne ich in einem echten Tab.`,'info',[['Im neuen Tab öffnen',()=>window.open(/^https?:/i.test(s)?s:'https://'+s,'_blank','noopener')],['Abbrechen']]);return}
  s=s.toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/^jonas-pilling\.de\/?/,'').replace(/\/+$/,'').replace(/\.html?$/,'');
  const [s1,s2]=s.split('/');if(s2!=null&&PR.some(x=>x.id===s1&&x.sub)){nav(s1,subIdx(s1,s2));return}
  nav(s===''||s==='index'?'home':s)}
function nav(page,view=0){B.hist=B.hist.slice(0,B.i+1);if(B.hist[B.i]!==page){B.hist.push(page);B.i++}B.view=view;snd('nav');render()}
function loaded(){if(!B)return;B.pr.style.width='100%';B.w.el.classList.remove('loading');setTimeout(()=>{if(B)B.pr.style.width='0'},350);B.done='Fertig';B.st.textContent='Fertig'}
function render(load=true){
  const page=B.hist[B.i],p=PR.find(x=>x.id===page),pg=PAGES[page];
  const sub=p?.sub?.[subView(p)-1];
  B.url.value=HOST+(page==='home'?'':page)+(sub?'/'+sub.id:'');
  if(booted)history.replaceState(null,'','#'+(p||pg?page+(sub?'/'+sub.id:p&&typeof B.view==='number'&&B.view?'/'+B.view:''):'browser'));
  setTitle(B.w,(p?(sub?sub.n+' – '+p.n:p.n+' – '+p.a):pg?pg[0]:'Die Seite kann nicht angezeigt werden')+' – Explorer');
  const q=s=>B.w.body.querySelector(s);q('[data-a=back]').disabled=B.i<=0;q('[data-a=fwd]').disabled=B.i>=B.hist.length-1;q('[data-a=pane]').disabled=!p;
  B.pg.innerHTML=p?projectPage(p):pg?pg[1]():errorPage(page);
  const full=p||pg?.[2];B.pg.style.height=full?'100%':'';B.bv.style.overflow=full?'hidden':'auto';B.bv.scrollTop=0;B.pg.style.zoom=B.zoom;
  q('[data-a=pane]').classList.toggle('on',!!p&&paneVisible());
  const fr=B.pg.querySelector('iframe');
  if(fr)fr.addEventListener('load',()=>{watchFrame(fr);loaded()},{once:true});
  if(load){B.w.el.classList.add('loading');B.pr.style.transition='none';B.pr.style.width='0';B.pr.offsetWidth;B.pr.style.transition='';B.pr.style.width='60%';B.done='';B.st.textContent='Webseite '+B.url.value+' wird geöffnet...';
    if(fr)setTimeout(loaded,8000);else setTimeout(loaded,300)}
}
const favMenu=()=>[{t:'Zu Favoriten hinzufügen...',f:addFav},{t:'Favoriten verwalten...',dis:1},0,{t:'Links',sub:PR.map(p=>({t:p.n,f:()=>openBrowser(p.id)}))},
  {t:'Lebenslauf',f:()=>openBrowser('lebenslauf')},{t:'Instagram @jonas.267',f:()=>window.open(IG,'_blank','noopener')},...(SET.favs.length?[0,...SET.favs.map(id=>({t:pageTitle(id),f:()=>openBrowser(id)}))]:[])];
function addFav(){const id=B?.hist[B.i];if(!id)return;if(SET.favs.includes(id)){msgbox('Favoriten',`„${esc(pageTitle(id))}“ ist schon in den Favoriten.`,'info');return}SET.favs.push(id);save();msgbox('Zu Favoriten hinzugefügt',`„${esc(pageTitle(id))}“ steht jetzt im Menü Favoriten.`,'info')}
function mailLink(){const id=B?.hist[B.i]||'home';OPEN.mail({subject:pageTitle(id),body:`Schau dir das mal an: ${HOST}${id==='home'?'':id}\n\n`})}
function pageProps(){const id=B.hist[B.i],p=curProj();msgbox('Eigenschaften',`<b>${esc(pageTitle(id))}</b><br><br>Protokoll: HyperText Transfer Protocol<br>Typ: ${p?'Projekt mit eingebetteter Demo':'HTML-Dokument'}<br>Verbindung: Nicht verschlüsselt, 2001-Stil<br>Adresse: ${esc(B.url.value)}${p?`<br>Technik: ${esc(tech(p))}`:''}`,'info')}
function openUrlDlg(){const w=openWin('openurl',{title:'Öffnen',icon:'globe',w:380,dialog:true});
  w.body.innerHTML=`<div class="dlg"><div class="msg">${IC.globe}<p>Geben Sie die Internetadresse eines Dokuments ein, das geöffnet werden soll. Probier mal <i>terrace</i> oder <i>lebenslauf</i>.</p></div><div class="frow" style="padding:0 6px"><label for="ou">Öffnen:</label><input id="ou" class="xpinput" style="flex:1" value="${HOST}"></div><div class="btns r"><button class="xpbtn def" data-r="ok">OK</button><button class="xpbtn" data-r="no">Abbrechen</button></div></div>`;
  const i=w.body.querySelector('input');i.focus();i.select();const ok=()=>{const v=i.value;closeWin(w);if(!B)openBrowser();B.url.value=v;go()};
  w.body.querySelector('[data-r=ok]').onclick=ok;w.body.querySelector('[data-r=no]').onclick=()=>closeWin(w);i.addEventListener('keydown',e=>{if(e.key==='Enter')ok()})}
function aboutIE(){msgbox('Info über Explorer','<b>Explorer</b>, Version 6.0 (Portfolio-Edition)<br><br>Ein Browser im Browser. Gebaut mit HTML, CSS und JavaScript, ohne Framework. Die Projekte darin sind echte Demos und laufen unverändert.<br><br>© 2026 Jonas Pilling','info')}
async function viewSource(){const page=B.hist[B.i],p=curProj();let name,txt;
  const src=p&&p.v.length?(String(B.view).includes('/')?B.view:p.v[B.view][1]).split('#')[0]:page==='alt'?'portfolio_2025.html':null;
  if(src){name=src.split('/').pop();try{txt=await(await fetch(src)).text()}catch(e){txt='<!-- Der Quelltext konnte nicht geladen werden. -->'}}
  else{name=(page==='home'?'index':page)+'.html';txt=B.pg.innerHTML.replace(/></g,'>\n<')}
  openNotepad(name,txt,{id:'src-'+name,nowrap:true,ro:true,title:`${name} [schreibgeschützt] – Editor`})}
function homePage(){const n=String(1337+Math.floor(Date.now()/36e5)%9000).padStart(6,'0');
return `<div class="hp"><div class="hp-wrap">
<div class="hp-head"><div class="dot"></div><h1>Jonas <em>Pilling</em></h1><p>Informatik und Design · Hochschule München · Websites, Daten, Grafik</p></div>
<nav class="hp-nav"><a data-p="home">Startseite</a><a data-p="ueber">Über mich</a><a data-p="lebenslauf">Lebenslauf</a><a data-p="kontakt">Kontakt</a><a data-open="projekte">Projekt-Ordner</a></nav>
<div class="hp-grid"><main><h2>Meine Projekte</h2><div class="cards">${PR.map(p=>{const t=thumbUrl(p);return `<button class="card" data-p="${p.id}"><span class="th" ${t?`style="background-image:url('${t}')"`:''}>${t?'':IC[p.ic]}</span><span><b>${esc(p.n)}</b><small>${esc(p.a)}</small><p>${esc(p.s.split('. ')[0])}.</p></span></button>`}).join('')}</div></main>
<aside><div class="box"><h3>Willkommen!</h3><div>Schön, dass du da bist. Klick auf ein Projekt, die Demos laufen direkt hier im Browser.</div></div>
<div class="box"><h3>Neuigkeiten</h3><div><b>11.12.2026</b> <span class="blink">NEU!</span><br>Drei neue Plakate, eins davon bewegt sich. Jede Plakat-Serie hat jetzt ihre eigene Seite. <a data-p="plakate">Ansehen »</a><br><br><b>08.12.2026</b><br>Die Seite sieht jetzt aus wie 2001. Fast alles lässt sich anklicken: die Uhr, der Papierkorb, die Systemsteuerung.<br><br><b>Gesucht</b><br>Werkstudentenstelle, in der Gestaltung und Code zusammengehören. <a data-p="kontakt">Schreib mir »</a></div></div>
<div class="box"><h3>Besucher</h3><div>Du bist Besucher Nr.<br><span class="counter">${[...n].map(c=>`<i>${c}</i>`).join('')}</span></div></div></aside></div>
<div class="hp-foot"><span>© 2026 Jonas Pilling</span><span>Optimiert für 1024×768 und echte Browser</span></div>
</div></div>`}
/* Projekte mit Unterseiten (Plakate): Ansicht 0 ist die Übersicht, 1..n die Serien */
const subView=p=>p.sub&&p.sub[B.view-1]?+B.view:0;
const subIdx=(id,v)=>{const p=PR.find(x=>x.id===id);if(p?.sub&&v&&isNaN(v))return p.sub.findIndex(x=>x.id===v)+1;return +v||0};
function posterGrid(sr){const auto=matchMedia('(prefers-reduced-motion: reduce)').matches?'':' autoplay';
  return `<div class="posters">${PICS.map((x,i)=>x.g==='Plakate'&&x.sr===sr?`<figure class="poster${x.vid?' vid':''}"><button data-pv="${i}" title="${esc(x.c)}">${x.vid?`<video src="${x.vid}" poster="${x.src}" aria-label="${esc(x.c)}" muted loop playsinline preload="none"${auto}></video>`:`<img src="${x.src}" alt="${esc(x.c)}" loading="lazy">`}</button><figcaption>${esc(x.c)}</figcaption></figure>`:'').join('')}</div>`}
function seriesPage(p){const S=p.sub,k=subView(p);
  if(!k)return `<div class="doc" style="padding-bottom:0"><h1>${esc(p.n)}</h1><p>${esc(p.s)}</p></div>`+S.map((x,j)=>`<section class="pser"><div class="doc"><h2><button data-v="${j+1}" title="Zur Serie ${esc(x.n)}">${esc(x.n)} ›</button><small>${esc(x.k)}</small></h2></div>${posterGrid(j)}</section>`).join('');
  const x=S[k-1],prev=S[k-2],next=S[k];
  return `<div class="doc" style="padding-bottom:0"><p class="crumb"><button data-v="0">${esc(p.n)}</button> › ${esc(x.n)}</p><h1>${esc(x.n)}</h1><p>${esc(x.s)}</p><table>${x.f.map(([a,b])=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table></div>${posterGrid(k-1)}
  <div class="doc pser-nav"><button data-v="${prev?k-1:0}">« ${esc(prev?prev.n:'Alle '+p.n)}</button><button data-v="${next?k+1:0}">${esc(next?next.n:'Alle '+p.n)} »</button></div>`}
function projectPage(p){
  const custom=String(B.view).includes('/');
  const views=p.v.length?`<div class="pbox hi"><h4>Ansichten</h4><div><ul>${p.v.map((v,k)=>`<li><button data-v="${k}" aria-pressed="${k===B.view}">${IC.view}${esc(v[0])}</button></li>`).join('')}<li><button data-ext="1">${IC.ext}Im neuen Fenster</button></li></ul></div></div>`:
   p.sub?`<div class="pbox hi"><h4>Ansichten</h4><div><ul>${['Übersicht',...p.sub.map(x=>x.n)].map((n,k)=>`<li><button data-v="${k}" aria-pressed="${k===subView(p)}">${IC.view}${esc(n)}</button></li>`).join('')}</ul></div></div>`:'';
  const stage=p.v.length?`<iframe src="${custom?B.view:p.v[B.view][1]}" title="${esc(p.n)}" allow="fullscreen; autoplay"></iframe>`:
   `<div style="position:absolute;inset:0;overflow:auto" class="xs">${p.sub?seriesPage(p):''}</div>`;
  return `<div class="pp${B.pane?' '+B.pane+'-pane':''}"><aside class="pane xs">
  <div class="pbox hi"><h4>${esc(p.a)}</h4><div><p><b>${esc(p.n)}</b></p><p>${esc(p.s)}</p></div></div>
  ${views}
  <div class="pbox"><h4>Details</h4><div><dl>${[...p.f,...p.m].map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div></div>
  <div class="pbox"><h4>Andere Projekte</h4><div><ul>${PR.filter(x=>x!==p).map(x=>`<li><button data-p="${x.id}">${IC[x.ic]}${esc(x.n)}</button></li>`).join('')}</ul></div></div>
  </aside><div class="pstage">${stage}</div></div>`}
function aboutPage(){return `<div class="doc"><h1>Über mich</h1><img src="images/jonas-8bit.png" alt="Jonas Pilling" width="192" height="240" style="float:right;margin:0 0 12px 20px;border:3px double #7a96df;image-rendering:pixelated"><p>Ich baue Websites, schneide Videos und mache Grafik. Meistens fange ich in Figma an und höre erst auf, wenn es im Browser oder im Schnitt läuft.</p>
<h2>Werdegang</h2><table>${CV.werdegang.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
<h2>Werkzeuge</h2><p>${esc(CV.werkzeuge)}</p><p><a data-open="software">Alle Werkzeuge in der Systemsteuerung »</a></p>
<p><a data-open="notepad">Als Textdatei öffnen</a> · <a data-p="lebenslauf">Lebenslauf</a> · <a data-p="kontakt">Kontakt »</a></p></div>`}
function cvPage(){return `<div class="doc"><h1>Lebenslauf</h1><p>Jonas Pilling · Informatik und Design · Hochschule München</p>
<h2>Werdegang</h2><table>${CV.werdegang.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
<h2>Schwerpunkte</h2><table>${CV.schwerpunkte.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
<h2>Projekte</h2><table>${PR.map(p=>`<tr><td><a data-p="${p.id}">${esc(p.n)}</a></td><td>${esc(p.a)} · ${esc(role(p))}</td></tr>`).join('')}</table>
<h2>Werkzeuge</h2><p>${esc(CV.werkzeuge)}</p>
<h2>Sprachen und Interessen</h2><table><tr><td>Sprachen</td><td>${CV.sprachen}</td></tr><tr><td>Interessen</td><td>${CV.interessen}</td></tr></table>
<p style="margin-top:18px"><button class="xpbtn" data-open="print">Drucken…</button> <button class="xpbtn" data-open="mail">Nachricht schreiben…</button></p></div>`}
function contactPage(){return `<div class="doc"><h1>Schreib mir.</h1><p>Ich suche eine Werkstudentenstelle, in der Gestaltung und Code zusammengehören.</p><table><tr><td>E-Mail</td><td><a href="mailto:${MAIL}">${MAIL}</a></td></tr><tr><td>Instagram</td><td><a href="${IG}" target="_blank" rel="noopener">@jonas.267</a></td></tr></table><p><button class="xpbtn" data-open="mail">Neue Nachricht…</button> <button class="xpbtn" data-open="abook">Visitenkarte…</button></p></div>`}
function errorPage(s){return `<div class="err"><h1>${IC.info}Die Seite kann nicht angezeigt werden</h1><p>Die gesuchte Seite <b>${esc(s)}</b> gibt es auf dieser Website nicht. Vielleicht ein Tippfehler in der Adresse?</p><hr><p>Versuchen Sie Folgendes:</p><ul><li>Zur <a data-p="home">Startseite</a> wechseln und von dort aus ein Projekt öffnen.</li>${PR.map(p=>`<li><a data-p="${p.id}">${esc(p.n)}</a> ansehen</li>`).join('')}</ul><hr><p style="color:#666">HTTP 404 – Datei nicht gefunden<br>Explorer</p></div>`}

/* ---------- Drucken: echter Druckdialog des Browsers mit sauberem Layout ---------- */
function cvPrintHTML(){return `<h1>Jonas Pilling</h1><div class="sub">Informatik und Design · Hochschule München · ${MAIL} · ${HOST.replace('http://','')}</div>
<h2>Werdegang</h2><table>${CV.werdegang.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
<h2>Schwerpunkte</h2><table>${CV.schwerpunkte.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
<h2>Projekte</h2><table>${PR.map(p=>`<tr><td>${esc(p.n)}</td><td>${esc(p.a)}: ${esc(p.s)}<br><span class="sub">${esc(role(p))} · ${esc(tech(p))}</span></td></tr>`).join('')}</table>
<h2>Werkzeuge</h2><p>${esc(CV.werkzeuge)}</p><h2>Sprachen</h2><p>${CV.sprachen}</p><h2>Interessen</h2><p>${CV.interessen}</p>`}
function printHTML(title,html){const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.append(f);const d=f.contentDocument;
  d.open();d.write(`<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:10.5pt/1.5 Georgia,serif;margin:16mm 18mm;color:#111}h1{font:bold 22pt 'Trebuchet MS',sans-serif;margin:0}h2{font:bold 12pt 'Trebuchet MS',sans-serif;border-bottom:1.5pt solid #e0a800;margin:14pt 0 5pt;padding-bottom:2pt}table{border-collapse:collapse;width:100%}td{padding:3pt 10pt 3pt 0;vertical-align:top}td:first-child{white-space:nowrap;color:#555;width:1%}pre{font:9.5pt/1.4 Consolas,'Lucida Console',monospace;white-space:pre-wrap}.sub{color:#666}</style></head><body>${html}</body></html>`);d.close();
  setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){}setTimeout(()=>f.remove(),3000)},200)}
function openPrint(what){const isDoc=typeof what==='string'&&DOCS[what],title=isDoc?what:'Lebenslauf – Jonas Pilling',text=typeof what==='object'?what:null;
  const w=openWin('print',{title:'Drucken',icon:'printer',w:430,h:340,dialog:true,help:()=>OPEN.help('druck')});
  w.body.innerHTML=`<div class="tabs"><button class="on">Allgemein</button></div><div class="tabpage col"><fieldset class="grpbox"><legend>Drucker auswählen</legend><div class="prn"><button class="on" data-pr="0">${IC.printer}<span>Portfolio-Drucker</span></button><button data-pr="1">${IC.printer}<span>Als PDF speichern</span></button></div>
  <div style="margin-top:8px;color:#444">Status: Bereit<br>Dokument: <b>${esc(text?text.name:title)}</b></div></fieldset><fieldset class="grpbox"><legend>Seitenbereich</legend><label class="chk"><input type="radio" checked name="pr"> Alles</label></fieldset></div>
  <div class="dlgfoot"><button class="xpbtn def" data-b="ok">Drucken</button><button class="xpbtn" data-b="no">Abbrechen</button></div>`;
  w.body.querySelector('.prn').onclick=e=>{const b=e.target.closest('button');if(!b)return;w.body.querySelectorAll('.prn button').forEach(x=>x.classList.toggle('on',x===b))};
  w.body.querySelector('[data-b=no]').onclick=()=>closeWin(w);
  w.body.querySelector('[data-b=ok]').onclick=()=>{closeWin(w);if(text)printHTML(text.name,`<pre>${esc(text.text)}</pre>`);else if(isDoc)printHTML(title,`<pre>${esc(DOCS[what].t)}</pre>`);else printHTML(title,cvPrintHTML())};
  w.body.querySelector('[data-b=ok]').focus()}

/* ---------- Explorer: Arbeitsplatz, Ordner, Dateien ---------- */
const F=(n,type,ic,open,o={})=>({n,type,ic,open,...o});
const fo=l=>F(LOC[l].t,'Dateiordner',LOC[l].ic,w=>w.nav(l),{folder:l});
const VIEWS=[['thumbs','Miniaturansicht'],['tiles','Kacheln'],['icons','Symbole'],['list','Liste'],['details','Details']];
const docItems=()=>[...Object.entries(DOCS).filter(([k,d])=>!d.hidden||SET.restored.includes('todo')).map(([k,d])=>F(k,'Textdokument',d.ic,()=>openDoc(k),{size:kb(d.t),date:'08.12.2026',doc:k})),
  F('lebenslauf.htm','HTML-Dokument','htm',()=>openBrowser('lebenslauf'),{size:'6 KB',date:'08.12.2026',cv:1}),
  ...(SET.restored.includes('alt')?[F('portfolio_2025.html','HTML-Dokument','htm',()=>openBrowser('alt'),{size:'48 KB',date:'14.09.2025',k:'Die alte Halbton-Version'})]:[])];
const LOC={
  arbeitsplatz:{t:'Arbeitsplatz',ic:'computer',addr:'Arbeitsplatz',groups:()=>[['Auf diesem Computer gespeicherte Dateien',[fo('dokumente'),fo('projekte'),fo('bilder')]],
    ['Festplatten',[F('Lokaler Datenträger (C:)','Lokaler Datenträger','drive',w=>w.nav('c'),{bar:.62,k:'12,4 GB frei von 32,0 GB',size:'32,0 GB'})]],
    ['Geräte mit Wechselmedien',[F('CD-Laufwerk (D:)','CD-Laufwerk','cd',()=>openBrowser('home'),{k:'PORTFOLIO_2026'})]],
    ['Andere',[F('Systemsteuerung','Systemordner','cpanel',()=>OPEN.control()),F('Netzwerkumgebung','Systemordner','network',w=>w.nav('netz'))]]],
    tasks:[['Systeminformationen anzeigen','computer',()=>OPEN.sysinfo()],['Programme ändern oder entfernen','software',()=>OPEN.software()],['Eine Einstellung ändern','cpanel',()=>OPEN.control()]]},
  c:{t:'Lokaler Datenträger (C:)',ic:'drive',up:'arbeitsplatz',addr:'C:\\',groups:()=>[[null,[fo('dokumente'),fo('projekte'),fo('programme'),F('autoexec.bat','MS-DOS-Stapelverarbeitungsdatei','exe',()=>openNotepad('autoexec.bat',AUTOEXEC,{id:'np-autoexec'}),{size:'1 KB',date:'01.10.2025'})]]]},
  programme:{t:'Programme',ic:'folder',up:'c',addr:'C:\\Programme',hidden:true,groups:()=>[['Programme',[F('explorer.exe','Anwendung','globe',()=>openBrowser(SET.home),{size:'1.024 KB'}),F('msimn.exe','Anwendung','mail',()=>OPEN.mail(),{size:'64 KB'}),F('notepad.exe','Anwendung','note',()=>OPEN.editor(),{size:'68 KB'}),F('cmd.exe','Anwendung','exe',()=>OPEN.cmd(),{size:'380 KB'}),F('taskmgr.exe','Anwendung','taskmgr',()=>OPEN.taskmgr(),{size:'136 KB'})]],
    ['Werkzeuge, mit denen ich arbeite',TOOLS.map(t=>F(t.n,'Werkzeug','t_'+t.c,()=>OPEN.software(t.n),{k:t.u}))]]},
  dokumente:{t:'Eigene Dateien',ic:'docsfolder',up:'c',addr:'C:\\Eigene Dateien',groups:()=>[[null,[fo('bilder'),fo('projekte'),...docItems()]]],
    tasks:[['Lebenslauf drucken','printer',()=>OPEN.print()],['Nachricht an Jonas','mail',()=>OPEN.mail()]]},
  bilder:{t:'Eigene Bilder',ic:'picfolder',up:'dokumente',addr:'C:\\Eigene Dateien\\Eigene Bilder',view:'thumbs',groups:()=>{const g={};PICS.forEach((x,i)=>(g[x.g]=g[x.g]||[]).push(F(x.n,/png$/i.test(x.n)?'PNG-Bild':'JPEG-Bild','img',()=>openViewer(i),{thumb:x.src,pic:i,k:x.c,date:'2026'})));return Object.entries(g)},
    tasks:[['Als Diashow anzeigen','slideshow',()=>openViewer(0,true)],['Als Desktophintergrund verwenden','display',null,'wall'],['Projekte öffnen','projfolder',w=>w.nav('projekte')]]},
  projekte:{t:'Meine Projekte',ic:'projfolder',up:'dokumente',addr:'C:\\Eigene Dateien\\Meine Projekte',groups:()=>[[null,PR.map(p=>F(p.n,p.a,p.ic,()=>openBrowser(p.id),{proj:p.id,k:p.k,thumb:thumbUrl(p)||null,date:'2026',type2:'Projekt'}))]],
    tasks:[['Startseite im Browser','globe',()=>openBrowser('home')],['Lebenslauf ansehen','htm',()=>openBrowser('lebenslauf')],['Über mich lesen','txt',()=>openDoc('ueber_mich.txt')]]},
  netz:{t:'Netzwerkumgebung',ic:'network',up:'arbeitsplatz',addr:'Netzwerkumgebung',groups:()=>[['Internet',[F('www.jonas-pilling.de','Website','globe',()=>openBrowser('home'),{k:'Dieses Portfolio'}),F('Instagram @jonas.267','Website','user',()=>window.open(IG,'_blank','noopener'),{k:'Öffnet sich in einem neuen Tab'})]],
    ['Lokales Netzwerk',[F('Hochschule München','Arbeitsgruppe','network',()=>msgbox('Hochschule München','Fakultät für Informatik und Mathematik.<br>Studiengang Informatik und Design, 3. Semester.','info'),{k:'Informatik und Design'})]]],
    tasks:[['Netzwerkverbindungen anzeigen','network',()=>OPEN.netstat()]]}
};
const curView=w=>SET.views[w.loc]||LOC[w.loc].view||'tiles';
const viewItems=w=>VIEWS.map(([k,t])=>({t,radio:curView(w)===k,f:()=>{SET.views[w.loc]=k;save();renderEx(w)}}));
let exCount=0;
function openExplorer(loc,tree){
  const ex=Object.values(W).find(w=>w.exNav&&w.loc===loc);if(ex){restore(ex);return ex}
  const w=openWin('ex'+(++exCount),{title:LOC[loc].t,icon:LOC[loc].ic,exe:'explorer.exe',w:Math.min(820,deskEl.clientWidth-40),h:Math.min(540,deskEl.clientHeight-30),x:110,y:40});
  w.hist=[];w.hi=-1;w.tree=tree??SET.tree;w.sort={k:null,dir:1};
  w.body.innerHTML=`<div class="menubar"></div>
  <div class="toolbar"><button class="tb" data-x="back" title="Zurück">${IC.back}<span>Zurück</span><span class="dd">▼</span></button><button class="tb sm" data-x="fwd" title="Vorwärts">${IC.fwd}<span class="dd">▼</span></button><button class="tb sm" data-x="up" title="Aufwärts">${IC.up}</button><span class="tsep"></span><button class="tb sm" data-x="search" title="Suchen">${IC.search}<span>Suchen</span></button><button class="tb sm" data-x="folders" title="Ordner">${IC.folders}<span>Ordner</span></button><span class="tsep"></span><button class="tb sm" data-x="views" title="Ansichten">${IC.views}<span class="dd">▼</span></button></div>
  <div class="addr"><label>Adresse</label><div class="field"><span class="aic"></span><input readonly aria-label="Adresse"><button class="drop" data-x="adrop" aria-label="Ordnerliste">▼</button></div><button class="go" data-x="go">${IC.goArrow}Wechseln zu</button></div>
  <div class="ex"><aside class="pane xs"></aside><aside class="tree xs"></aside><div class="files xs" tabindex="0" role="listbox"></div></div>
  <div class="statusbar"><span class="est"></span><span class="esz" style="width:90px"></span><span style="width:140px">${IC.computer}<span class="ewh">Arbeitsplatz</span></span></div>`;
  const q=s=>w.body.querySelector(s);
  w.nav=(l,push=true)=>{if(push){w.hist=w.hist.slice(0,w.hi+1);w.hist.push(l);w.hi++}w.loc=l;w.showHidden=false;w.sort={k:null,dir:1};renderEx(w)};w.exNav=w.nav;
  menubar(q('.menubar'),[
    ['Datei',()=>{const s=selItems(w),L=LOC[w.loc];return [{t:s[0]?.pic!=null?'Vorschau':'Öffnen',f:()=>s[0].open(w),dis:!s.length,def:1},...(s[0]?.pic!=null?[{t:'Als Desktophintergrund',f:()=>setWall('pic:'+PICS[s[0].pic].n)}]:[]),...(s[0]?.doc||s[0]?.cv?[{t:'Drucken',f:()=>OPEN.print(s[0].doc)}]:[]),0,
      {t:'Neu',sub:[{t:'Ordner',dis:1},{t:'Textdokument',f:()=>OPEN.editor()}]},0,{t:'Senden an',dis:!s.length,sub:[{t:'E-Mail-Empfänger',f:()=>OPEN.mail({subject:s[0].n,body:s[0].proj?HOST+s[0].proj:''})}]},0,
      {t:'Eigenschaften',f:()=>OPEN.props(s[0]||{n:L.t,type:'Dateiordner',ic:L.ic,where:L.addr})},0,{t:'Schließen',f:()=>closeWin(w)}]}],
    ['Bearbeiten',()=>[{t:'Rückgängig',dis:1},0,{t:'Ausschneiden',kbd:'Strg+X',dis:1},{t:'Kopieren',kbd:'Strg+C',dis:1},{t:'Einfügen',kbd:'Strg+V',dis:1},0,{t:'Alles markieren',kbd:'Strg+A',f:()=>selSet(w,w.items.map((_,i)=>i))},{t:'Markierung umkehren',f:()=>selSet(w,w.items.map((_,i)=>i).filter(i=>!w.sel.has(i)))}]],
    ['Ansicht',()=>[{t:'Symbolleisten',sub:[{t:'Standardschaltflächen',ck:!w.el.classList.contains('notb'),f:()=>w.el.classList.toggle('notb')},{t:'Adressleiste',ck:!w.el.classList.contains('noaddr'),f:()=>w.el.classList.toggle('noaddr')}]},
      {t:'Statusleiste',ck:!w.el.classList.contains('nostat'),f:()=>w.el.classList.toggle('nostat')},{t:'Explorer-Leiste',sub:[{t:'Suchen',f:()=>OPEN.search()},{t:'Ordner',ck:w.tree,f:()=>{w.tree=!w.tree;renderEx(w)}}]},0,...viewItems(w),0,
      {t:'Symbole anordnen nach',sub:[['n','Name'],['size','Größe'],['type','Typ'],['date','Geändert am']].map(([k,t])=>({t,radio:w.sort.k===k,f:()=>{w.sort={k,dir:1};renderEx(w)}}))},0,{t:'Aktualisieren',f:()=>renderEx(w)}]],
    ['Favoriten',()=>[{t:'Zu Favoriten hinzufügen...',dis:1},0,{t:'Meine Projekte',f:()=>w.nav('projekte')},{t:'Eigene Bilder',f:()=>w.nav('bilder')},{t:'Eigene Dateien',f:()=>w.nav('dokumente')},{t:'Startseite im Browser',f:()=>openBrowser('home')}]],
    ['Extras',()=>[{t:'Netzlaufwerk verbinden...',dis:1},{t:'Netzlaufwerk trennen...',dis:1},0,{t:'Ordneroptionen...',f:folderOptions}]],
    helpMenu('Explorer')],`<span class="throb">${IC.flag}</span>`);
  w.body.addEventListener('click',e=>{
    const xb=e.target.closest('[data-x]'),x=xb?.dataset.x,dd=e.target.closest('.dd');
    if(dd&&(x==='back'||x==='fwd')){const d=x==='back'?-1:1,list=[];for(let j=w.hi+d;j>=0&&j<w.hist.length&&list.length<9;j+=d){const jj=j;list.push({t:LOC[w.hist[j]].t,f:()=>{w.hi=jj;w.nav(w.hist[jj],false)}})}const r=xb.getBoundingClientRect();menu(r.left,r.bottom,list);return}
    if(x==='back'&&w.hi>0){w.hi--;w.nav(w.hist[w.hi],false)}else if(x==='fwd'&&w.hi<w.hist.length-1){w.hi++;w.nav(w.hist[w.hi],false)}
    else if(x==='up'&&LOC[w.loc].up)w.nav(LOC[w.loc].up);else if(x==='search')OPEN.search();
    else if(x==='folders'){w.tree=!w.tree;SET.tree=w.tree;save();renderEx(w)}
    else if(x==='views'){const r=xb.getBoundingClientRect();menu(r.left,r.bottom,viewItems(w))}
    else if(x==='adrop'){const r=q('.addr .field').getBoundingClientRect();const m=menu(r.left,r.bottom,Object.entries(LOC).filter(([k,L])=>!L.hidden||SET.hidden).map(([k,L])=>({t:L.addr==='Arbeitsplatz'||L.addr==='Netzwerkumgebung'?L.t:L.addr,f:()=>w.nav(k)})));m.style.minWidth=r.width+'px'}
    const n=e.target.closest('[data-nav]');if(n){w.nav(n.dataset.nav);return}
    const r=e.target.closest('[data-run]');if(r){w.fns[+r.dataset.run](w);return}
    if(e.target.closest('[data-show]')){w.showHidden=true;renderEx(w);return}
    const th=e.target.closest('[data-sort]');if(th){const k=th.dataset.sort;w.sort={k,dir:w.sort.k===k?-w.sort.dir:1};renderEx(w);return}
    const f=e.target.closest('.files [data-i]');if(f){const i=+f.dataset.i;if(e.ctrlKey||e.metaKey){w.sel.has(i)?w.sel.delete(i):w.sel.add(i);selSet(w,[...w.sel])}else selSet(w,[i]);if(isTap(e))w.items[i].open(w);return}
    if(e.target.closest('.files'))selSet(w,[]);
  });
  w.body.addEventListener('dblclick',e=>{const f=e.target.closest('.files [data-i]');if(f&&!isTap(e))w.items[+f.dataset.i].open(w)});
  w.body.addEventListener('keydown',e=>{if(!e.target.closest('.files'))return;const s=[...w.sel];
    if(e.key==='Enter'&&s.length){e.preventDefault();w.items[s[0]].open(w)}else if(e.key==='Backspace'&&LOC[w.loc].up){e.preventDefault();w.nav(LOC[w.loc].up)}
    else if(e.key==='Delete'&&s.length)delMsg(w.items[s[0]]);else if(e.key==='F2'&&s.length)delMsg(w.items[s[0]],1);
    else if((e.ctrlKey||e.metaKey)&&e.key==='a'){e.preventDefault();selSet(w,w.items.map((_,i)=>i))}
    else if(/^Arrow/.test(e.key)&&w.items.length){e.preventDefault();const cur=s.length?s[s.length-1]:-1,d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1;const i=Math.max(0,Math.min(w.items.length-1,cur+d));selSet(w,[i]);w.body.querySelector(`.files [data-i="${i}"]`)?.scrollIntoView({block:'nearest'})}});
  w.body.addEventListener('contextmenu',e=>{const fl=e.target.closest('.files');if(!fl)return;e.preventDefault();const f=e.target.closest('[data-i]');
    if(f){const i=+f.dataset.i;if(!w.sel.has(i))selSet(w,[i]);fileMenu(w,w.items[i],e.clientX,e.clientY)}
    else{selSet(w,[]);menu(e.clientX,e.clientY,[{t:'Ansicht',sub:viewItems(w)},{t:'Symbole anordnen nach',sub:[['n','Name'],['size','Größe'],['type','Typ']].map(([k,t])=>({t,radio:w.sort.k===k,f:()=>{w.sort={k,dir:1};renderEx(w)}}))},{t:'Aktualisieren',f:()=>renderEx(w)},0,
      {t:'Einfügen',dis:1},{t:'Verknüpfung einfügen',dis:1},0,{t:'Neu',sub:[{t:'Ordner',dis:1},{t:'Textdokument',f:()=>OPEN.editor()}]},0,{t:'Eigenschaften',f:()=>OPEN.props({n:LOC[w.loc].t,type:'Dateiordner',ic:LOC[w.loc].ic,where:LOC[w.loc].addr})}])}});
  w.nav(loc);return w;
}
function exNav(l){const w=topWin();if(w&&w.exNav)w.nav(l);else openExplorer(l)}
function fileMenu(w,it,x,y){const pic=it.pic!=null?PICS[it.pic]:null;
  menu(x,y,[{t:pic?'Vorschau':'Öffnen',f:()=>it.open(w),def:1},pic&&{t:'Als Desktophintergrund',f:()=>setWall('pic:'+pic.n)},pic?.src2&&{t:'Stadion in Terrace öffnen',f:()=>openBrowser('terrace',pic.src2)},pic&&!pic.src2&&pic.p&&{t:'Projekt öffnen',f:()=>openBrowser(pic.p)},
    it.proj&&PR.find(p=>p.id===it.proj).v[0]&&{t:'Im neuen Fenster öffnen',f:()=>window.open(PR.find(p=>p.id===it.proj).v[0][1],'_blank','noopener')},(it.doc||it.cv)&&{t:'Drucken',f:()=>OPEN.print(it.doc)},it.doc&&{t:'Bearbeiten',f:()=>it.open(w)},0,
    {t:'Senden an',sub:[{t:'E-Mail-Empfänger',f:()=>OPEN.mail({subject:it.n,body:it.proj?`Schau dir mal ${it.n} an: ${HOST}${it.proj}`:''})},{t:'Desktop (Verknüpfung erstellen)',dis:1}]},0,
    {t:'Ausschneiden',dis:1},{t:'Kopieren',dis:1},0,{t:'Löschen',f:()=>delMsg(it)},{t:'Umbenennen',f:()=>delMsg(it,1)},0,{t:'Eigenschaften',f:()=>OPEN.props({...it,where:LOC[w.loc].addr})}])}
function delMsg(it,ren){if(it.proj){msgbox(ren?'Umbenennen':'Löschen',ren?`${esc(it.n)} heißt so und bleibt so.`:'Projekte löscht man nicht, man macht sie fertig.','warn');return}
  if(it.folder||it.ic==='drive'||it.ic==='cd'||it.ic==='cpanel'||it.ic==='network'){msgbox('Fehler',`„${esc(it.n)}“ ist ein Systemordner und kann nicht ${ren?'umbenannt':'gelöscht'} werden.`,'error');return}
  msgbox(ren?'Fehler beim Umbenennen':'Fehler beim Löschen',`„${esc(it.n)}“ kann nicht ${ren?'umbenannt':'gelöscht'} werden: Zugriff verweigert.<br><br>Die Datei ist schreibgeschützt. Ändern kann sie nur Jonas.`,'error')}
function folderOptions(){tabDlg('folderopt','Ordneroptionen','folder',{w:400,h:330,tabs:[['Ansicht',`<fieldset class="grpbox"><legend>Erweiterte Einstellungen</legend>
  <label class="chk"><input type="checkbox" data-o="hidden" ${SET.hidden?'checked':''}> Versteckte Dateien und Ordner anzeigen</label><br><label class="chk"><input type="checkbox" checked disabled> Dateinamenerweiterungen anzeigen</label><br><label class="chk"><input type="checkbox" data-o="tree" ${SET.tree?'checked':''}> Ordnerbaum standardmäßig einblenden</label></fieldset>
  <button class="xpbtn" data-o="reset" style="align-self:flex-start">Alle Ordner zurücksetzen</button>`,(p,w)=>{w.tmp={hidden:SET.hidden,tree:SET.tree};p.addEventListener('change',e=>{const k=e.target.dataset.o;if(k)w.tmp[k]=e.target.checked});p.querySelector('[data-o=reset]').onclick=()=>{SET.views={};save();Object.values(W).filter(x=>x.exNav).forEach(renderEx)}}]],
  apply:()=>{const w=W.folderopt;Object.assign(SET,w.tmp);save();Object.values(W).filter(x=>x.exNav).forEach(renderEx)}})}
function selItems(w){return [...(w.sel||[])].map(i=>w.items[i]).filter(Boolean)}
function selSet(w,list){w.sel=new Set(list);w.body.querySelectorAll('.files [data-i]').forEach(el=>el.classList.toggle('sel',w.sel.has(+el.dataset.i)));exDetails(w);exStatus(w)}
function exStatus(w){const s=selItems(w);w.body.querySelector('.est').textContent=s.length?`${s.length} Objekt(e) markiert`:`${w.items.length} Objekt(e)`+(LOC[w.loc].hidden&&!(SET.hidden||w.showHidden)?' (ausgeblendet)':'');
  w.body.querySelector('.esz').textContent=s.length===1?s[0].size||'':'';w.body.querySelector('.ewh').textContent=w.loc==='netz'?'Internet':'Arbeitsplatz'}
function exDetails(w){const d=w.body.querySelector('.pbox.det>div');if(!d)return;const s=selItems(w),L=LOC[w.loc];
  if(s.length===1){const x=s[0];d.innerHTML=`${x.thumb?`<img src="${x.thumb}" alt="" style="max-width:100%;max-height:120px;display:block;margin:0 auto 8px;border:1px solid #fff;box-shadow:1px 1px 3px rgba(0,0,0,.3)">`:''}<p><b>${esc(x.n)}</b><br>${esc(x.type)}</p>${x.k?`<p>${esc(x.k)}</p>`:''}${x.size?`<p>Größe: ${esc(x.size)}</p>`:''}${x.date?`<p>Geändert am: ${esc(x.date)}</p>`:''}`}
  else d.innerHTML=s.length?`<p><b>${s.length} Objekte markiert</b></p>`:`<p><b>${esc(L.t)}</b><br>${w.loc==='projekte'?'Doppelklick auf ein Projekt öffnet es im Browser.':w.loc==='bilder'?'Fotos und Motive aus meinen Projekten.':'Systemordner'}</p>`}
function sortItems(w,items){const k=w.sort.k;if(!k)return items;const val=x=>k==='size'?parseFloat((x.size||'0').replace('.','').replace(',','.'))||0:String(x[k]||'').toLowerCase();
  return [...items].sort((a,b)=>{const A=val(a),B2=val(b);return (A<B2?-1:A>B2?1:0)*w.sort.dir})}
function renderEx(w){const L=LOC[w.loc],q=s=>w.body.querySelector(s),view=curView(w);
  setTitle(w,L.t);setIcon(w,L.ic);q('.aic').innerHTML=IC[L.ic];q('.addr input').value=L.addr;
  q('[data-x=back]').disabled=w.hi<=0;q('[data-x=fwd]').disabled=w.hi>=w.hist.length-1;q('[data-x=up]').disabled=!L.up;q('[data-x=folders]').classList.toggle('on',w.tree);
  q('.pane').style.display=w.tree?'none':'';q('.tree').style.display=w.tree?'':'none';
  w.fns=[];const fn=f=>{w.fns.push(f);return w.fns.length-1};w.sel=new Set();
  const files=q('.files');files.className='files xs v-'+view;
  const hide=L.hidden&&!(SET.hidden||w.showHidden);
  const groups=hide?[]:L.groups().map(([g,items])=>[g,sortItems(w,items)]);w.items=groups.flatMap(g=>g[1]);
  if(hide)files.innerHTML=`<div class="hidden-note">${IC.warn}<div><b>Diese Dateien sind ausgeblendet.</b><p>Dieser Ordner enthält Dateien, die für das ordnungsgemäße Funktionieren dieses Portfolios erforderlich sind. Sie sollten den Inhalt dieses Ordners nicht verändern.</p><a data-show href="#" onclick="return false">Inhalte dieses Ordners anzeigen</a></div></div>`;
  else if(view==='details'){const ar=k=>w.sort.k===k?(w.sort.dir>0?' ▲':' ▼'):'';let i=0;
    files.innerHTML=`<table class="det"><thead><tr><th data-sort="n">Name${ar('n')}</th><th data-sort="size">Größe${ar('size')}</th><th data-sort="type">Typ${ar('type')}</th><th data-sort="date">Geändert am${ar('date')}</th></tr></thead><tbody>${w.items.map(x=>`<tr data-i="${i++}">${`<td>${IC[x.ic]}${esc(x.n)}</td><td>${esc(x.size||'')}</td><td>${esc(x.type)}</td><td>${esc(x.date||'')}</td>`}</tr>`).join('')}</tbody></table>`}
  else{let i=0;files.innerHTML=groups.map(([g,items])=>(g&&view!=='list'?`<div class="grp">${esc(g)}</div>`:'')+`<div class="grid">${items.map(x=>{const th=view==='thumbs'?x.thumb:(x.pic!=null&&view==='tiles'?x.thumb:null);
    return `<button class="file" data-i="${i++}" role="option">${th?`<span class="fi th" style="background-image:url('${th}')"></span>`:`<span class="fi">${IC[x.ic]}</span>`}<span><b>${esc(x.n)}</b><small>${esc(x.sub||x.type)}${x.k?'<br>'+esc(x.k):''}</small>${x.bar?`<div class="bar"><i style="width:${x.bar*100}%"></i></div>`:''}</span></button>`}).join('')}</div>`).join('')||'<div class="empty-note">Dieser Ordner ist leer.</div>'}
  const tasks=(L.tasks||[]).map(([t,ic,f,special])=>special==='wall'?`<li><button data-run="${fn(w=>{const s=selItems(w)[0];if(s?.pic!=null)setWall('pic:'+PICS[s.pic].n);else msgbox('Desktophintergrund','Markiere zuerst ein Bild.','info')})}">${IC[ic]}${t}</button></li>`:`<li><button data-run="${fn(f)}">${IC[ic]}${t}</button></li>`).join('');
  const others=[['arbeitsplatz','computer'],['dokumente','docsfolder'],['projekte','projfolder'],['bilder','picfolder'],['netz','network']].filter(([l])=>l!==w.loc).slice(0,4);
  q('.pane').innerHTML=(tasks?`<div class="pbox hi"><h4>${w.loc==='arbeitsplatz'?'Systemaufgaben':w.loc==='bilder'?'Bildaufgaben':w.loc==='projekte'?'Projektaufgaben':'Datei- und Ordneraufgaben'}</h4><div><ul>${tasks}</ul></div></div>`:'')+
    `<div class="pbox"><h4>Andere Orte</h4><div><ul>${others.map(([l,ic])=>`<li><button data-nav="${l}">${IC[ic]}${LOC[l].t}</button></li>`).join('')}<li><button data-run="${fn(()=>OPEN.control())}">${IC.cpanel}Systemsteuerung</button></li></ul></div></div><div class="pbox det"><h4>Details</h4><div></div></div>`;
  q('.pane').querySelectorAll('.pbox h4').forEach(h=>h.onclick=()=>h.parentElement.classList.toggle('closed'));
  const t=(l,ic,kids='')=>`<li><button data-nav="${l}" class="${w.loc===l?'cur':''}">${IC[ic]}${LOC[l].t}</button>${kids?`<ul>${kids}</ul>`:''}</li>`;
  q('.tree').innerHTML=`<div class="th"><span>Ordner</span><button data-x="folders" aria-label="Ordner schließen">✕</button></div><ul><li><button data-run="${fn(()=>showDesktop())}">${IC.showdesk}Desktop</button><ul>
    ${t('dokumente','docsfolder',t('bilder','picfolder')+t('projekte','projfolder'))}${t('arbeitsplatz','computer',t('c','drive',SET.hidden||w.loc==='programme'?t('programme','folder'):'')+`<li><button data-run="${fn(()=>openBrowser('home'))}">${IC.cd}CD-Laufwerk (D:)</button></li><li><button data-run="${fn(()=>OPEN.control())}">${IC.cpanel}Systemsteuerung</button></li>`)}
    ${t('netz','network')}<li><button data-run="${fn(()=>openBin())}">${IC[binItems().length?'binfull':'bin']}Papierkorb</button></li></ul></li></ul>`;
  exDetails(w);exStatus(w);
}

/* ---------- Bildanzeige ---------- */
function openViewer(i=0,show=false){const w=openWin('viewer',{title:'Bild- und Faxanzeige',icon:'img',exe:'rundll32.exe',w:Math.min(780,deskEl.clientWidth-40),h:Math.min(600,deskEl.clientHeight-30),x:160,y:24,onClose:()=>clearInterval(w.show)});
  if(!w.body.childElementCount){
    w.body.innerHTML=`<div class="iv"><div class="ivstage xs"><img alt=""><video muted loop playsinline controls hidden></video></div><div class="ivcap"></div><div class="ivbar">
    <button class="tb" data-v="prev" title="Vorheriges Bild (Nach-links)">${IC.back}</button><button class="tb" data-v="next" title="Nächstes Bild (Nach-rechts)">${IC.fwd}</button><span class="tsep"></span>
    <button class="tb" data-v="fit" title="Größe anpassen">${IC.fit}</button><button class="tb" data-v="actual" title="Originalgröße">${IC.actual}</button><button class="tb" data-v="slide" title="Diashow starten">${IC.slideshow}</button><span class="tsep"></span>
    <button class="tb" data-v="rotR" title="Im Uhrzeigersinn drehen">${IC.rotR}</button><button class="tb" data-v="rotL" title="Gegen den Uhrzeigersinn drehen">${IC.rotL}</button><span class="tsep"></span>
    <button class="tb" data-v="wall" title="Als Desktophintergrund">${IC.display}</button><button class="tb" data-v="proj" title="Im Projekt ansehen">${IC.globe}</button><button class="tb" data-v="folder" title="In Eigene Bilder anzeigen">${IC.picfolder}</button><span class="tsep"></span>
    <button class="tb" data-v="del" title="Löschen">${IC.del}</button><button class="tb" data-v="mail" title="Per E-Mail senden">${IC.mail}</button></div></div>`;
    const st=w.body.querySelector('.ivstage');
    const stop=()=>{clearInterval(w.show);w.show=0;w.body.querySelector('[data-v=slide]').classList.remove('on')};
    w.body.addEventListener('click',e=>{const v=e.target.closest('[data-v]')?.dataset.v;if(!v)return;const p=PICS[w.i];
      if(v==='prev'||v==='next'){stop();w.go(w.i+(v==='next'?1:-1))}else if(v==='fit')st.classList.remove('orig');else if(v==='actual')st.classList.add('orig');
      else if(v==='slide'){if(w.show)stop();else{w.show=setInterval(()=>w.go(w.i+1),3000);e.target.closest('.tb').classList.add('on')}}
      else if(v==='rotR'||v==='rotL'){w.rot+=v==='rotR'?90:-90;w.draw()}else if(v==='wall')setWall('pic:'+p.n);
      else if(v==='proj')p.src2?openBrowser('terrace',p.src2):openBrowser(p.p,p.sr!=null?p.sr+1:0);else if(v==='folder')exNav('bilder');
      else if(v==='del')msgbox('Löschen',`„${esc(p.n)}“ gehört zu einem Projekt und bleibt hier.`,'warn');else if(v==='mail')OPEN.mail({subject:p.n,body:`${p.c}\n${p.src2?HOST+'terrace':HOST+(p.p||'')}`})});
    w.el.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){stop();w.go(w.i+1)}else if(e.key==='ArrowLeft'){stop();w.go(w.i-1)}});
    w.el.tabIndex=-1;
    w.draw=()=>{const p=PICS[w.i],img=w.body.querySelector('img'),vid=w.body.querySelector('video');img.src=p.src;img.alt=p.c;img.hidden=!!p.vid;vid.hidden=!p.vid;
      if(p.vid){if(vid.getAttribute('src')!==p.vid){vid.src=p.vid;vid.poster=p.src;vid.setAttribute('aria-label',p.c);vid.play().catch(()=>{})}}else if(vid.hasAttribute('src')){vid.pause();vid.removeAttribute('src');vid.load()}
      img.style.transform=vid.style.transform=`rotate(${w.rot}deg)`;w.body.querySelector('.ivcap').textContent=`${p.c}  ·  Bild ${w.i+1} von ${PICS.length}`;setTitle(w,p.n+' – Bild- und Faxanzeige')};
    w.go=j=>{w.i=(j+PICS.length)%PICS.length;w.rot=0;w.body.querySelector('.ivstage').classList.remove('orig');w.draw()};
  }
  w.go(Math.max(0,Math.min(PICS.length-1,i)));w.el.focus();
  if(show&&!w.show){w.body.querySelector('[data-v=slide]').click()}
  return w}

/* ---------- Editor ---------- */
let npCount=0;
function openDoc(k){const d=DOCS[k];if(!d)return;return openNotepad(k,k==='willkommen.txt'&&innerWidth<=720?WELCOME_MOBILE:d.t,{id:'np-'+k})}
function openNotepad(name='Unbenannt',text='',o={}){const id=o.id||'np'+(++npCount);if(W[id]){restore(W[id]);return W[id]}
  const w=openWin(id,{title:o.title||name+' – Editor',icon:'note',exe:'notepad.exe',w:Math.min(o.nowrap?760:600,deskEl.clientWidth-30),h:520,x:220,y:36,beforeClose:()=>{if(!w.dirty)return true;askSave();return false}});
  w.el.classList.add('nostat');
  w.body.innerHTML=`<div class="menubar"></div><textarea class="np xs${o.nowrap?' nowrap':''}" spellcheck="false" aria-label="Text"${o.ro?' readonly':''}></textarea><div class="statusbar"><span></span><span class="pos" style="width:150px">Z 1, Sp 1</span></div>`;
  const ta=w.body.querySelector('textarea');ta.value=text;w.name=name;
  const askSave=()=>msgbox('Editor',`Der Text in der Datei ${esc(name)} wurde geändert.<br><br>Möchten Sie die Änderungen speichern?`,'warn',[['Ja',()=>{saveMsg();closeWin(w,true)}],['Nein',()=>closeWin(w,true)],['Abbrechen']]);
  const saveMsg=()=>msgbox('Speichern unter',DOCS[name]||name==='autoexec.bat'?`<b>${esc(name)}</b> ist schreibgeschützt. Ändern kann sie nur Jonas, deine Version bleibt nur in diesem Fenster.`:'Gespeichert wird hier nichts. Wenn du mir etwas sagen willst, nimm lieber das E-Mail-Programm.',DOCS[name]?'warn':'info',DOCS[name]?[['OK']]:[['E-Mail öffnen',()=>OPEN.mail({body:ta.value})],['OK']]);
  const pos=()=>{const v=ta.value.slice(0,ta.selectionStart).split('\n');w.body.querySelector('.pos').textContent=`Z ${v.length}, Sp ${v[v.length-1].length+1}`};
  const ins=s=>{ta.focus();document.execCommand('insertText',false,s)||ta.setRangeText(s,ta.selectionStart,ta.selectionEnd,'end');w.dirty=!o.ro};
  let last='';const find=(s,cs)=>{if(!s)return;last=s;const hay=cs?ta.value:ta.value.toLowerCase(),nd=cs?s:s.toLowerCase();const j=hay.indexOf(nd,ta.selectionEnd);
    if(j<0){msgbox('Editor',`„${esc(s)}“ kann nicht gefunden werden.`,'info');return}ta.focus();ta.setSelectionRange(j,j+s.length);pos()};
  const findDlg=()=>{const f=openWin(id+'-find',{title:'Suchen',icon:'search',w:380,dialog:true});if(f.body.childElementCount)return;
    f.body.innerHTML=`<div class="dlg"><div class="frow"><label for="${id}-fq">Suchen nach:</label><input id="${id}-fq" class="xpinput" style="flex:1" value="${esc(last)}"></div><label class="chk"><input type="checkbox"> Groß-/Kleinschreibung</label><div class="btns r"><button class="xpbtn def" data-f="go">Weitersuchen</button><button class="xpbtn" data-f="x">Abbrechen</button></div></div>`;
    const i=f.body.querySelector('input');i.focus();i.select();const goF=()=>find(i.value,f.body.querySelector('[type=checkbox]').checked);
    f.body.querySelector('[data-f=go]').onclick=goF;f.body.querySelector('[data-f=x]').onclick=()=>closeWin(f);i.addEventListener('keydown',e=>{if(e.key==='Enter')goF()})};
  const stamp=()=>ins(new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' '+new Date().toLocaleDateString('de-DE'));
  menubar(w.body.querySelector('.menubar'),[
    ['Datei',()=>[{t:'Neu',kbd:'Strg+N',f:()=>OPEN.editor()},{t:'Öffnen...',kbd:'Strg+O',sub:[...Object.keys(DOCS).filter(k=>!DOCS[k].hidden||SET.restored.includes('todo')).map(k=>({t:k,f:()=>openDoc(k)})),{t:'autoexec.bat',f:()=>openNotepad('autoexec.bat',AUTOEXEC,{id:'np-autoexec'})}]},
      {t:'Speichern',kbd:'Strg+S',f:saveMsg},{t:'Speichern unter...',f:saveMsg},0,{t:'Seite einrichten...',dis:1},{t:'Drucken...',kbd:'Strg+P',f:()=>openPrint({name,text:ta.value})},0,{t:'Beenden',f:()=>closeWin(w)}]],
    ['Bearbeiten',()=>[{t:'Rückgängig',kbd:'Strg+Z',f:()=>{ta.focus();document.execCommand('undo')},dis:o.ro},0,{t:'Ausschneiden',kbd:'Strg+X',f:()=>{ta.focus();document.execCommand('cut')},dis:o.ro},{t:'Kopieren',kbd:'Strg+C',f:()=>{ta.focus();document.execCommand('copy')}},
      {t:'Einfügen',kbd:'Strg+V',f:async()=>{try{ins(await navigator.clipboard.readText())}catch(e){msgbox('Editor','Der Browser erlaubt das Einfügen nur mit Strg+V.','info')}},dis:o.ro},{t:'Löschen',kbd:'Entf',f:()=>ins(''),dis:o.ro},0,
      {t:'Suchen...',kbd:'Strg+F',f:findDlg},{t:'Weitersuchen',kbd:'F3',f:()=>find(last)},0,{t:'Alles markieren',kbd:'Strg+A',f:()=>{ta.focus();ta.select()}},{t:'Uhrzeit/Datum',kbd:'F5',f:stamp,dis:o.ro}]],
    ['Format',()=>[{t:'Zeilenumbruch',ck:!ta.classList.contains('nowrap'),f:()=>ta.classList.toggle('nowrap')},{t:'Schriftart...',sub:[['Klein',11],['Normal',13],['Groß',16],['Sehr groß',20]].map(([t,s])=>({t,radio:parseInt(getComputedStyle(ta).fontSize)===s,f:()=>ta.style.fontSize=s+'px'}))}]],
    ['Ansicht',()=>[{t:'Statusleiste',ck:!w.el.classList.contains('nostat'),f:()=>w.el.classList.toggle('nostat')}]],
    helpMenu('Editor',()=>msgbox('Info über Editor','<b>Editor</b> (Portfolio-Edition)<br><br>Lies hier meine Texte. Bearbeiten darfst du sie, speichern nicht.','info'))]);
  ta.addEventListener('input',()=>{w.dirty=!o.ro;pos()});['keyup','click'].forEach(t=>ta.addEventListener(t,pos));
  ta.addEventListener('keydown',e=>{const c=e.ctrlKey||e.metaKey;if(c&&e.key==='s'){e.preventDefault();saveMsg()}else if(c&&e.key==='f'){e.preventDefault();findDlg()}else if(e.key==='F3'){e.preventDefault();find(last)}else if(e.key==='F5'&&!o.ro){e.preventDefault();stamp()}else if(c&&e.key==='p'){e.preventDefault();openPrint({name,text:ta.value})}});
  setTimeout(()=>{ta.focus();ta.setSelectionRange(0,0);ta.scrollTop=0},30);
  return w}

/* ---------- E-Mail: verschickt über FormSubmit, fällt bei Fehlern auf mailto zurück ---------- */
function openMail(o={}){const ex=W.mail;if(ex){restore(ex);if(o.subject)ex.body.querySelector('[name=subject]').value=o.subject;if(o.body){const t=ex.body.querySelector('textarea');t.value=o.body+t.value}return ex}
  const w=openWin('mail',{title:'Neue Nachricht',icon:'mail',exe:'msimn.exe',w:580,h:480,x:300,y:60});
  w.body.innerHTML=`<div class="menubar"></div>
  <div class="toolbar"><button class="tb" data-m="send" title="Senden (Strg+Enter)">${IC.mail}<span>Senden</span></button><span class="tsep"></span><button class="tb sm" data-m="abook" title="Adressbuch">${IC.vcard}<span>Adressbuch</span></button><button class="tb sm" data-m="link" title="Link zu einem Projekt einfügen">${IC.globe}<span>Projekt-Link</span><span class="dd">▼</span></button><span class="tsep"></span><button class="tb sm" data-m="clear" title="Verwerfen">${IC.stop}<span>Verwerfen</span></button></div>
  <form class="mail" novalidate>
    <div class="row"><span>An:</span><input class="xpinput" value="Jonas Pilling <${MAIL}>" readonly tabindex="-1"></div>
    <div class="row"><label for="mName">Von:</label><input class="xpinput" id="mName" name="name" autocomplete="name" placeholder="Dein Name" maxlength="120"></div>
    <div class="row"><label for="mFrom">E-Mail:</label><input class="xpinput" id="mFrom" name="email" type="email" autocomplete="email" placeholder="deine@adresse.de (für die Antwort)" maxlength="200"></div>
    <div class="row"><label for="mSub">Betreff:</label><input class="xpinput" id="mSub" name="subject" value="${esc(o.subject||'Hallo Jonas')}" maxlength="200"></div>
    <input name="_honey" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
    <textarea class="msg xs" name="message" placeholder="Deine Nachricht…" maxlength="5000" aria-label="Nachricht">${esc(o.body||'')}</textarea>
  </form>
  <div class="statusbar"><span class="mstat">${IC.mail}<span>Bereit</span></span><span class="prog"><i></i></span></div>`;
  const f=w.body.querySelector('form'),st=w.body.querySelector('.mstat span'),pr=w.body.querySelector('.prog i'),sendBtn=w.body.querySelector('[data-m=send]'),ta=f.elements.message;
  const val=n=>f.elements[n].value.trim();
  const viaMailto=()=>{location.href=`mailto:${MAIL}?subject=${encodeURIComponent(val('subject'))}&body=${encodeURIComponent(val('message')+(val('name')?'\n\n– '+val('name'):''))}`};
  const insLink=p=>{ta.focus();ta.setRangeText(`${p.n}: ${HOST}${p.id}\n`,ta.selectionStart,ta.selectionEnd,'end')};
  const linkMenu=el=>{const r=el.getBoundingClientRect();menu(r.left,r.bottom,PR.map(p=>({t:p.n,f:()=>insLink(p)})))};
  async function send(){
    if(sendBtn.disabled)return;
    if(!val('message')){msgbox('Neue Nachricht','Die Nachricht ist leer. Schreib ein paar Zeilen, bevor du sie sendest.','warn',[['OK',()=>ta.focus()]]);return}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))){msgbox('Neue Nachricht','Bitte gib deine E-Mail-Adresse an, damit Jonas dir antworten kann.','warn',[['OK',()=>f.elements.email.focus()]]);return}
    if(val('_honey'))return;
    sendBtn.disabled=true;st.textContent='Nachricht wird gesendet…';pr.style.width='60%';document.body.classList.add('busy');
    try{
      const r=await fetch(MAIL_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({name:val('name')||'(ohne Namen)',email:val('email'),_replyto:val('email'),_subject:'Portfolio: '+(val('subject')||'Neue Nachricht'),message:val('message'),_template:'table',_captcha:'false'})});
      const d=await r.json().catch(()=>({}));
      if(!r.ok||String(d.success)!=='true')throw new Error(d.message||r.status);
      pr.style.width='100%';st.textContent='Gesendet';snd('mail');
      closeWin(w,true);msgbox('Nachricht gesendet','Deine Nachricht ist bei Jonas angekommen. Danke! Die Antwort kommt an '+esc(val('email'))+'.','info');
    }catch(e){
      sendBtn.disabled=false;pr.style.width='0';st.textContent='Senden fehlgeschlagen';
      msgbox('Senden fehlgeschlagen','Die Nachricht konnte gerade nicht gesendet werden. Du kannst sie stattdessen mit deinem E-Mail-Programm schicken oder direkt an <b>'+MAIL+'</b> schreiben.','error',[['Mit E-Mail-Programm senden',viaMailto],['Abbrechen']]);
    }finally{document.body.classList.remove('busy')}
  }
  const discard=()=>{if(!val('message'))return closeWin(w,true);msgbox('Neue Nachricht','Nachricht verwerfen?','question',[['Ja',()=>closeWin(w,true)],['Nein']])};
  w.beforeClose=()=>{if(!val('message')||sendBtn.disabled)return true;discard();return false};
  menubar(w.body.querySelector('.menubar'),[
    ['Datei',()=>[{t:'Senden',kbd:'Strg+Enter',f:send},{t:'Mit E-Mail-Programm senden',f:viaMailto},0,{t:'Schließen',f:()=>closeWin(w)}]],
    ['Bearbeiten',()=>[{t:'Rückgängig',kbd:'Strg+Z',f:()=>document.execCommand('undo')},0,{t:'Ausschneiden',kbd:'Strg+X',f:()=>document.execCommand('cut')},{t:'Kopieren',kbd:'Strg+C',f:()=>document.execCommand('copy')},0,{t:'Alles markieren',kbd:'Strg+A',f:()=>{ta.focus();ta.select()}}]],
    ['Einfügen',()=>[{t:'Projekt-Link',sub:PR.map(p=>({t:p.n,f:()=>insLink(p)}))},{t:'Signatur',f:()=>{ta.focus();ta.setRangeText(`\n\nViele Grüße\n${val('name')||'Dein Name'}`,ta.value.length,ta.value.length,'end')}},{t:'Datum',f:()=>{ta.focus();ta.setRangeText(new Date().toLocaleDateString('de-DE'),ta.selectionStart,ta.selectionEnd,'end')}}]],
    ['Extras',()=>[{t:'Adressbuch...',f:()=>OPEN.abook()},0,{t:'Wie kommt die Nachricht an?',f:()=>msgbox('Versand','Die Nachricht geht über FormSubmit an mein Postfach. Gespeichert wird hier nichts, und deine Adresse nutze ich nur für die Antwort.','info')}]],
    helpMenu('E-Mail')]);
  w.body.addEventListener('click',e=>{const m=e.target.closest('[data-m]')?.dataset.m;if(m==='send')send();else if(m==='abook')OPEN.abook();else if(m==='link')linkMenu(e.target.closest('[data-m]'));else if(m==='clear')discard()});
  f.addEventListener('submit',e=>{e.preventDefault();send()});
  f.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();send()}});
  setTimeout(()=>f.elements.name.focus(),50);
  return w}
function vcard(){return ['BEGIN:VCARD','VERSION:3.0','N:Pilling;Jonas;;;','FN:Jonas Pilling','TITLE:Student Informatik und Design','ORG:Hochschule München','EMAIL;TYPE=INTERNET:'+MAIL,'URL:'+HOST,'X-SOCIALPROFILE;TYPE=instagram:'+IG,'END:VCARD'].join('\r\n')}
function openABook(){const w=openWin('abook',{title:'Adressbuch – Hauptidentität',icon:'vcard',exe:'wab.exe',w:560,h:380,x:260,y:90});if(w.body.childElementCount)return w;
  w.body.innerHTML=`<div class="menubar"></div><div class="toolbar"><button class="tb" data-b="mail">${IC.mail}<span>Nachricht senden</span></button><button class="tb sm" data-b="vcf">${IC.vcard}<span>Visitenkarte speichern</span></button><button class="tb sm" data-b="print">${IC.print}<span>Drucken</span></button></div>
  <div class="abook"><div class="ablist xs"><div class="abhead">Name</div><button class="sel">${IC.user}Jonas Pilling</button></div><div class="abcard xs"><div class="abtop"><span class="pic upic"></span><div><b>Jonas Pilling</b><br>Informatik und Design<br>Hochschule München</div></div>
  <table><tr><td>E-Mail:</td><td><a href="#" data-b="mail">${MAIL}</a></td></tr><tr><td>Website:</td><td><a href="#" data-b="web">${HOST.replace('http://','')}</a></td></tr><tr><td>Instagram:</td><td><a href="${IG}" target="_blank" rel="noopener">@jonas.267</a></td></tr><tr><td>Sucht:</td><td>Werkstudentenstelle, Gestaltung und Code</td></tr><tr><td>Sprachen:</td><td>${CV.sprachen}</td></tr></table></div></div>
  <div class="statusbar"><span>1 Kontakt</span></div>`;
  renderPics();
  menubar(w.body.querySelector('.menubar'),[['Datei',()=>[{t:'Neuer Kontakt...',dis:1},{t:'Exportieren',sub:[{t:'Visitenkarte (vCard)...',f:()=>download('jonas-pilling.vcf',vcard(),'text/vcard')}]},{t:'Drucken...',f:()=>OPEN.print()},0,{t:'Schließen',f:()=>closeWin(w)}]],
    ['Bearbeiten',()=>[{t:'Kopieren',f:()=>navigator.clipboard?.writeText(MAIL)},{t:'Alles markieren',dis:1}]],['Ansicht',()=>[{t:'Details',radio:1,f:()=>{}}]],['Extras',()=>[{t:'Aktion',sub:[{t:'Nachricht senden',f:()=>OPEN.mail()}]}]],helpMenu('Adressbuch')]);
  w.body.addEventListener('click',e=>{const b=e.target.closest('[data-b]')?.dataset.b;if(!b)return;e.preventDefault();if(b==='mail')OPEN.mail();else if(b==='vcf')download('jonas-pilling.vcf',vcard(),'text/vcard');else if(b==='print')OPEN.print();else if(b==='web')openBrowser('home')});
  return w}

/* ---------- Papierkorb ---------- */
const BIN_FILES=[{id:'alt',n:'portfolio_2025.html',ic:'htm',type:'HTML-Dokument',size:'48 KB',from:'C:\\Eigene Dateien',date:'08.12.2026',note:'Die alte Version dieser Seite, im Halbton-Stil.'},
  {id:'todo',n:'todo_bewerbung.txt',ic:'txt',type:'Textdokument',size:'1 KB',from:'C:\\Eigene Dateien',date:'08.12.2026',note:'Fast alles abgehakt.'}];
function binItems(){return [...BIN_FILES.filter(f=>!SET.restored.includes(f.id)&&!SET.emptied.includes(f.id)),
  ...SET.deleted.filter(k=>!SET.emptied.includes('icon:'+k)).map(k=>{const d=DI.find(x=>x.k===k);return d&&{id:'icon:'+k,n:iconName(d),ic:d.ic,type:d.sc?'Verknüpfung':'Desktopsymbol',size:'1 KB',from:'Desktop',date:new Date().toLocaleDateString('de-DE'),note:'Vom Desktop gelöscht.'}}).filter(Boolean)]}
function refreshBin(){renderIcons();if(W.bin)renderBin(W.bin);Object.values(W).filter(x=>x.exNav&&['dokumente'].includes(x.loc)).forEach(renderEx)}
function restoreItem(it){if(it.id.startsWith('icon:')){SET.deleted=SET.deleted.filter(k=>k!==it.id.slice(5));save();refreshBin();return}
  SET.restored.push(it.id);save();refreshBin();
  msgbox('Wiederhergestellt',`„${esc(it.n)}“ liegt wieder in „Eigene Dateien“.`+(it.id==='alt'?'<br><br>Das ist die vorige Version dieses Portfolios. Willst du sie ansehen?':''),'info',
    it.id==='alt'?[['Ansehen',()=>openBrowser('alt')],['Später']]:[['Öffnen',()=>openDoc('todo_bewerbung.txt')],['OK']])}
function emptyBin(){const n=binItems().length;if(!n)return;msgbox('Löschen mehrerer Dateien bestätigen',n===1?`Möchten Sie „${esc(binItems()[0].n)}“ wirklich löschen?`:`Möchten Sie diese ${n} Elemente wirklich löschen?`,'question',
  [['Ja',()=>{SET.emptied.push(...binItems().map(i=>i.id));save();snd('empty');refreshBin()}],['Nein']])}
function openBin(){const w=openWin('bin',{title:'Papierkorb',icon:'bin',exe:'explorer.exe',w:640,h:380,x:200,y:80});if(w.body.childElementCount)return w;
  w.body.innerHTML=`<div class="menubar"></div><div class="ex"><aside class="pane xs"><div class="pbox hi"><h4>Papierkorbaufgaben</h4><div><ul><li><button data-b="empty">${IC.bin}Papierkorb leeren</button></li><li><button data-b="restore">${IC.restore}<span class="rlab">Alle Elemente wiederherstellen</span></button></li></ul></div></div>
  <div class="pbox"><h4>Andere Orte</h4><div><ul><li><button data-b="desk">${IC.showdesk}Desktop</button></li><li><button data-b="docs">${IC.docsfolder}Eigene Dateien</button></li><li><button data-b="pc">${IC.computer}Arbeitsplatz</button></li></ul></div></div></aside><div class="files xs" tabindex="0"></div></div><div class="statusbar"><span class="bst"></span></div>`;
  menubar(w.body.querySelector('.menubar'),[['Datei',()=>{const s=w.cur;return [{t:'Wiederherstellen',f:()=>restoreItem(s),dis:!s,def:1},0,{t:'Papierkorb leeren',f:emptyBin,dis:!binItems().length},{t:'Alle Elemente wiederherstellen',f:()=>binItems().forEach(restoreItem),dis:!binItems().length},0,{t:'Eigenschaften',f:()=>s?binProps(s):OPEN.props({n:'Papierkorb',type:'Systemordner',ic:'bin',where:'Desktop'})},{t:'Schließen',f:()=>closeWin(w)}]}],
    ['Bearbeiten',()=>[{t:'Rückgängig',dis:1},0,{t:'Alles markieren',dis:1}]],['Ansicht',()=>[{t:'Details',radio:1,f:()=>{}},0,{t:'Aktualisieren',f:()=>renderBin(w)}]],helpMenu('Papierkorb')]);
  w.body.addEventListener('click',e=>{const b=e.target.closest('[data-b]')?.dataset.b,r=e.target.closest('[data-i]');
    if(b==='empty')emptyBin();else if(b==='restore'){if(w.cur)restoreItem(w.cur);else binItems().forEach(restoreItem)}else if(b==='desk')showDesktop();else if(b==='docs')exNav('dokumente');else if(b==='pc')exNav('arbeitsplatz');
    if(r){w.cur=w.items[+r.dataset.i];w.body.querySelectorAll('[data-i]').forEach(x=>x.classList.toggle('sel',x===r));w.body.querySelector('.rlab').textContent='Dieses Element wiederherstellen'}
    else if(e.target.closest('.files')){w.cur=null;w.body.querySelectorAll('[data-i]').forEach(x=>x.classList.remove('sel'));w.body.querySelector('.rlab').textContent='Alle Elemente wiederherstellen'}});
  w.body.addEventListener('dblclick',e=>{const r=e.target.closest('[data-i]');if(r)binProps(w.items[+r.dataset.i])});
  w.body.addEventListener('contextmenu',e=>{const r=e.target.closest('[data-i]');if(!r)return;e.preventDefault();const it=w.items[+r.dataset.i];
    menu(e.clientX,e.clientY,[{t:'Wiederherstellen',f:()=>restoreItem(it),def:1},0,{t:'Ausschneiden',dis:1},{t:'Löschen',f:()=>msgbox('Datei löschen',`Möchten Sie „${esc(it.n)}“ wirklich löschen?`,'question',[['Ja',()=>{SET.emptied.push(it.id);save();snd('empty');refreshBin()}],['Nein']])},0,{t:'Eigenschaften',f:()=>binProps(it)}])});
  w.body.querySelector('.pane').querySelectorAll('.pbox h4').forEach(h=>h.onclick=()=>h.parentElement.classList.toggle('closed'));
  renderBin(w);return w}
function renderBin(w){w.items=binItems();w.cur=null;const f=w.body.querySelector('.files');setIcon(w,w.items.length?'binfull':'bin');
  f.innerHTML=w.items.length?`<table class="det"><thead><tr><th>Name</th><th>Ursprünglicher Ort</th><th>Gelöscht am</th><th>Größe</th><th>Typ</th></tr></thead><tbody>${w.items.map((x,i)=>`<tr data-i="${i}"><td>${IC[x.ic]}${esc(x.n)}</td><td>${esc(x.from)}</td><td>${x.date}</td><td>${x.size}</td><td>${x.type}</td></tr>`).join('')}</tbody></table>`:'<div class="empty-note">Der Papierkorb ist leer.</div>';
  w.body.querySelector('.bst').textContent=w.items.length+' Objekt(e)';w.body.querySelector('.rlab').textContent='Alle Elemente wiederherstellen'}
function binProps(it){msgbox('Eigenschaften von '+it.n,`<b>${esc(it.n)}</b><br><br>Typ: ${esc(it.type)}<br>Ursprung: ${esc(it.from)}<br>Gelöscht am: ${it.date}<br>Größe: ${it.size}<br><br>${esc(it.note)}`,'info',[['Wiederherstellen',()=>restoreItem(it)],['Schließen']])}

/* ---------- Eigenschaften einer Datei ---------- */
let propN=0;
function openProps(it){const p=it.proj?PR.find(x=>x.id===it.proj):null,pic=it.pic!=null?PICS[it.pic]:null;
  const rows=[['Typ:',it.type],['Ort:',it.where||(p?'C:\\Eigene Dateien\\Meine Projekte':'C:\\Eigene Dateien')],...(it.size?[['Größe:',it.size]]:[]),...(it.date?[['Geändert:',it.date]]:[]),
    ...(p?[['Bereich:',p.a],['Rolle:',role(p)],['Technik:',tech(p)],['Adresse:',HOST+p.id]]:[]),...(pic?[['Beschreibung:',pic.c]]:[]),...(it.k&&!p&&!pic?[['Info:',it.k]]:[])];
  tabDlg('props'+(++propN),'Eigenschaften von '+it.n,it.ic,{w:380,h:p?420:360,btns:['ok','cancel'],tabs:[['Allgemein',`<div class="frow">${pic?`<img src="${pic.src}" alt="" style="width:40px;height:40px;object-fit:cover;border:1px solid #aaa">`:`<span style="width:32px;height:32px">${IC[it.ic]}</span>`}<input class="xpinput" style="flex:1" value="${esc(it.n)}" readonly></div><hr class="sep">
    <table class="kv">${rows.map(([k,v])=>`<tr><td>${k}</td><td>${esc(v)}</td></tr>`).join('')}</table><hr class="sep">${p?`<p>${esc(p.s)}</p><button class="xpbtn" data-o style="align-self:flex-start">Projekt öffnen</button>`:''}
    <div class="frow"><span>Attribute:</span><label class="chk"><input type="checkbox" checked disabled> Schreibgeschützt</label><label class="chk"><input type="checkbox" disabled> Versteckt</label></div>`,pg=>{pg.querySelector('[data-o]')?.addEventListener('click',()=>openBrowser(p.id))}]]})}

/* ---------- Systemsteuerung ---------- */
const CPL={display:['Anzeige','display','Hintergrund, Bildschirmschoner und Auflösung'],sound:['Sounds und Audiogeräte','sound','Lautstärke und Systemklänge'],datetime:['Datum und Uhrzeit','datetime','Kalender mit meinen Bahnfahrten 2026'],
  users:['Benutzerkonten','users','Benutzerbild ändern'],software:['Software','software','Die Werkzeuge, mit denen ich arbeite'],sysinfo:['System','computer','Systeminfo und Versionsverlauf dieser Seite'],
  netstat:['Netzwerkverbindungen','network','Verbindung zu jonas-pilling.de'],inet:['Internetoptionen','globe','Startseite und Datenschutz'],print:['Drucker und Faxgeräte','printer','Lebenslauf drucken'],
  taskmgr:['Task-Manager','taskmgr','Laufende Programme und Leistung'],folderopt:['Ordneroptionen','folder','Versteckte Dateien anzeigen']};
const CATS=[['Darstellung und Designs','display',['display','folderopt']],['Netzwerk- und Internetverbindungen','network',['netstat','inet']],['Software','software',['software']],['Sounds, Sprache und Audiogeräte','sound',['sound']],
  ['Leistung und Wartung','computer',['sysinfo','taskmgr']],['Drucker und andere Hardware','printer',['print']],['Benutzerkonten','users',['users']],['Datums-, Zeit-, Sprach- und Regionaleinstellungen','datetime',['datetime']]];
const runCpl=k=>k==='folderopt'?folderOptions():OPEN[k]();
function openControl(){const w=openWin('control',{title:'Systemsteuerung',icon:'cpanel',exe:'explorer.exe',w:Math.min(800,deskEl.clientWidth-30),h:Math.min(540,deskEl.clientHeight-30),x:140,y:40});if(w.body.childElementCount)return w;
  w.classic=false;w.cat=null;
  w.body.innerHTML=`<div class="menubar"></div><div class="toolbar"><button class="tb" data-c="back" title="Zurück">${IC.back}<span>Zurück</span></button><button class="tb sm" data-c="search">${IC.search}<span>Suchen</span></button></div><div class="addr"><label>Adresse</label><div class="field">${IC.cpanel}<input readonly value="Systemsteuerung" aria-label="Adresse"></div></div><div class="cp"><aside class="pane xs"></aside><div class="cpmain xs"></div></div>`;
  menubar(w.body.querySelector('.menubar'),[['Datei',()=>[{t:'Schließen',f:()=>closeWin(w)}]],['Bearbeiten',()=>[{t:'Rückgängig',dis:1}]],['Ansicht',()=>[{t:'Kategorieansicht',radio:!w.classic,f:()=>{w.classic=false;w.cat=null;renderCp(w)}},{t:'Klassische Ansicht',radio:w.classic,f:()=>{w.classic=true;renderCp(w)}}]],['Favoriten',()=>[{t:'Meine Projekte',f:()=>openExplorer('projekte')}]],['Extras',()=>[{t:'Ordneroptionen...',f:folderOptions}]],helpMenu('Systemsteuerung')]);
  w.body.addEventListener('click',e=>{const c=e.target.closest('[data-c]')?.dataset.c;if(!c)return;
    if(c==='back'){w.cat=null;renderCp(w)}else if(c==='search')OPEN.search();else if(c==='switch'){w.classic=!w.classic;w.cat=null;renderCp(w)}else if(c==='help')OPEN.help();else if(c==='hidden')OPEN.help('details');
    else if(c.startsWith('cat:')){const cat=CATS[+c.slice(4)];if(cat[2].length===1)runCpl(cat[2][0]);else{w.cat=+c.slice(4);renderCp(w)}}else if(c.startsWith('cpl:'))runCpl(c.slice(4))});
  renderCp(w);return w}
function renderCp(w){const m=w.body.querySelector('.cpmain'),cat=w.cat!=null?CATS[w.cat]:null;w.body.querySelector('[data-c=back]').disabled=!cat;
  w.body.querySelector('.pane').innerHTML=`<div class="pbox hi"><h4>Systemsteuerung</h4><div><ul><li><button data-c="switch">${IC.swap.replace(/#fff/g,'#215dc6')}${w.classic?'Zur Kategorieansicht wechseln':'Zur klassischen Ansicht wechseln'}</button></li></ul></div></div>
  <div class="pbox"><h4>Siehe auch</h4><div><ul><li><button data-c="help">${IC.help}Hilfe und Support</button></li><li><button data-c="hidden">${IC.info}Versteckte Details</button></li></ul></div></div>`;
  if(w.classic)m.innerHTML=`<div class="files v-icons" style="padding:0"><div class="grid">${Object.entries(CPL).map(([k,c])=>`<button class="file" data-c="cpl:${k}" title="${esc(c[2])}"><span class="fi">${IC[c[1]]}</span><span><b>${c[0]}</b></span></button>`).join('')}</div></div>`;
  else if(cat)m.innerHTML=`<h2>${IC[cat[1]].replace('<svg','<svg style="width:40px;height:40px;display:inline-block;vertical-align:middle;margin-right:10px"')}${cat[0]}</h2><h3 class="cph">Wählen Sie eine Aufgabe...</h3><div class="cats">${cat[2].map(k=>`<button class="cat" data-c="cpl:${k}">${IC[CPL[k][1]]}<span>${CPL[k][0]}<small>${CPL[k][2]}</small></span></button>`).join('')}</div>`;
  else m.innerHTML=`<h2>Wählen Sie eine Kategorie</h2><div class="cats">${CATS.map((c,i)=>`<button class="cat" data-c="cat:${i}">${IC[c[1]]}<span>${c[0]}</span></button>`).join('')}</div>`}

/* Anzeige */
const monFrame=`<svg class="frame" viewBox="0 0 184 162" aria-hidden="true"><path fill-rule="evenodd" d="M7 4h170a5 5 0 0 1 5 5v122a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5zM17 16v112h150V16z" fill="url(#cB)" stroke="#857d63"/><path d="M72 136h40l5 14H67z" fill="url(#cB)" stroke="#857d63"/><rect x="50" y="149" width="84" height="9" rx="3" fill="url(#cB)" stroke="#857d63"/><circle cx="160" cy="132" r="2" fill="#3bc43b"/></svg>`;
function openDisplay(start=1){let stopPrev=null;const tmp={wall:SET.wall,wallPos:SET.wallPos,wallColor:SET.wallColor,saver:SET.saver,saverMin:SET.saverMin,saverText:SET.saverText};
  const prev=pg=>{const s=pg.querySelector('.scr');if(!s)return;const w=wallList().find(x=>x.id===tmp.wall)||wallList()[0];
    s.style.background=`${tmp.wallColor} ${w.src?`url("${absU(w.src)}")`:''} ${tmp.wallPos==='tile'?'0 0/25% repeat':tmp.wallPos==='center'?'center/40% no-repeat':`${w.pos||'center'}/cover no-repeat`}`};
  const saverPrev=pg=>{stopPrev?.();stopPrev=null;const cv=pg.querySelector('canvas');if(tmp.saver==='keiner'){const g=cv.getContext('2d');g.fillStyle='#3a6ea5';g.fillRect(0,0,cv.width,cv.height);return}stopPrev=runSaver(cv,tmp.saver,true)};
  const w=tabDlg('display','Eigenschaften von Anzeige','display',{w:420,h:500,start,apply:()=>{Object.assign(SET,tmp);save();applyWall()},onClose:()=>stopPrev?.(),helpTopic:'details',
    onTab:i=>{if(!W.display)return;const pg=W.display.body.querySelectorAll('.tabpage')[i];if(i===2)saverPrev(pg);else{stopPrev?.();stopPrev=null}},
    tabs:[
      ['Designs',`<p>Ein Design ist ein Hintergrund und eine Reihe von Klängen, Symbolen und anderen Elementen.</p><div class="frow"><label>Design:</label><select class="xpinput" style="flex:1"><option>Portfolio XP (Luna, Blau)</option></select></div><div class="mon">${monFrame}<div class="scr" style="background:#3a6ea5 url('${absU('xp/wallpaper.jpg')}') center/cover"></div></div><p style="color:#555">Alle Symbole in diesem Design habe ich selbst als SVG gezeichnet.</p>`],
      ['Desktop',`<div class="mon">${monFrame}<div class="scr"></div></div><div><label>Hintergrund:</label><div class="wplist xs" role="listbox">${wallList().map(x=>`<button data-w="${esc(x.id)}" class="${x.id===tmp.wall?'on':''}">${IC[x.id==='none'?'stop':'img']}${esc(x.n)}</button>`).join('')}</div></div>
        <div class="frow"><label>Position:</label><select class="xpinput" data-k="pos"><option value="cover">Gestreckt</option><option value="center">Zentriert</option><option value="tile">Nebeneinander</option></select><label style="margin-left:auto">Farbe:</label><input type="color" data-k="color" value="${tmp.wallColor}" style="width:44px;height:22px;padding:0;border:1px solid #7f9db9"></div>`,
        pg=>{prev(pg);pg.querySelector('[data-k=pos]').value=tmp.wallPos;
          pg.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;tmp.wall=b.dataset.w;pg.querySelectorAll('[data-w]').forEach(x=>x.classList.toggle('on',x===b));prev(pg)});
          pg.addEventListener('dblclick',e=>{if(e.target.closest('[data-w]')){Object.assign(SET,tmp);save();applyWall()}});
          pg.addEventListener('input',e=>{const k=e.target.dataset.k;if(k==='pos')tmp.wallPos=e.target.value;if(k==='color')tmp.wallColor=e.target.value;prev(pg)});
          pg.querySelector('.wplist .on')?.scrollIntoView({block:'nearest'})}],
      ['Bildschirmschoner',`<div class="mon">${monFrame}<div class="scr" style="background:#000"><canvas width="150" height="112" style="width:150px;height:112px;display:block"></canvas></div></div>
        <fieldset class="grpbox"><legend>Bildschirmschoner</legend><div class="frow"><select class="xpinput" data-k="saver" style="flex:1">${Object.entries(SAVERS).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><button class="xpbtn" data-k="set">Einstellungen</button><button class="xpbtn" data-k="test">Vorschau</button></div>
        <div class="frow" style="margin-top:8px"><label>Wartezeit:</label><input type="number" class="xpinput" data-k="min" min="1" max="60" value="${tmp.saverMin}" style="width:52px"> Minuten</div></fieldset><p style="color:#555">Der Bildschirmschoner startet, wenn du die eingestellte Zeit lang nichts tust.</p>`,
        pg=>{pg.querySelector('[data-k=saver]').value=tmp.saver;
          pg.addEventListener('input',e=>{const k=e.target.dataset.k;if(k==='saver'){tmp.saver=e.target.value;saverPrev(pg)}if(k==='min')tmp.saverMin=Math.max(1,Math.min(60,+e.target.value||1))});
          pg.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k==='test')startSaver(tmp.saver==='keiner'?'projekte':tmp.saver);
            if(k==='set'){if(tmp.saver!=='text'){msgbox('Bildschirmschoner','Für diesen Bildschirmschoner gibt es keine Einstellungen.','info');return}
              const d=openWin('saverset',{title:'Lauftext einrichten',icon:'display',w:400,dialog:true});d.body.innerHTML=`<div class="dlg"><div class="frow"><label for="stx">Text:</label><input id="stx" class="xpinput" style="flex:1" maxlength="120"></div><div class="btns r"><button class="xpbtn def" data-s="ok">OK</button><button class="xpbtn" data-s="no">Abbrechen</button></div></div>`;
              const i=d.body.querySelector('input');i.value=tmp.saverText;i.focus();i.select();d.body.querySelector('[data-s=ok]').onclick=()=>{tmp.saverText=i.value.trim()||DEF.saverText;SET.saverText=tmp.saverText;closeWin(d);saverPrev(pg)};d.body.querySelector('[data-s=no]').onclick=()=>closeWin(d)}})}],
      ['Einstellungen',`<div class="mon">${monFrame}<div class="scr" style="background:#3a6ea5 url('${absU('xp/wallpaper.jpg')}') center/cover"></div></div><fieldset class="grpbox"><legend>Bildschirm</legend><table class="kv"><tr><td>Bildschirmauflösung:</td><td>${screen.width} × ${screen.height} Pixel</td></tr><tr><td>Fenstergröße:</td><td><span class="vp"></span></td></tr><tr><td>Farbqualität:</td><td>Höchste (32 Bit)</td></tr><tr><td>Optimiert für:</td><td>1024 × 768 und alles darüber</td></tr></table></fieldset><button class="xpbtn" data-k="trouble" style="align-self:flex-end">Problembehandlung...</button>`,
        pg=>{const up=()=>pg.querySelector('.vp').textContent=innerWidth+' × '+innerHeight+' Pixel';up();addEventListener('resize',up);pg.querySelector('[data-k=trouble]').onclick=()=>msgbox('Problembehandlung','Keine Probleme gefunden. Falls doch etwas abgeschnitten aussieht: Fenster maximieren oder mir schreiben.','info',[['Nachricht schreiben',()=>OPEN.mail({subject:'Darstellungsproblem',body:`Fenstergröße: ${innerWidth}×${innerHeight}\nBrowser: ${navigator.userAgent}\n\n`})],['OK']])}]
    ]});
  return w}

/* Sounds */
function openSound(start=0){const w=tabDlg('sound','Eigenschaften von Sounds und Audiogeräte','sound',{w:420,h:450,start,btns:['ok'],tabs:[
  ['Lautstärke',`<div class="frow">${IC.sound.replace('<svg','<svg style="width:40px;height:40px"')}<b>Lautsprecher (WebAudio)</b></div><fieldset class="grpbox"><legend>Gerätelautstärke</legend><input type="range" class="xprange" min="0" max="100" data-k="vol" value="${SET.vol}" aria-label="Lautstärke"><div class="frow" style="justify-content:space-between;color:#555"><span>Niedrig</span><span>Hoch</span></div>
    <label class="chk"><input type="checkbox" data-k="mute" ${SET.sound?'':'checked'}> Ton aus</label><label class="chk"><input type="checkbox" checked disabled> Lautstärkeregelung in der Taskleiste anzeigen</label></fieldset><p style="color:#555">Alle Klänge werden im Browser erzeugt: Glocken per FM-Synthese, Flächen aus Sägezähnen, Papier und Luft aus Rauschen. Es gibt keine einzige Audiodatei auf dieser Seite.</p>`,
    pg=>pg.addEventListener('input',e=>{const k=e.target.dataset.k;if(k==='vol'){SET.vol=+e.target.value;save();updateTray()}if(k==='mute'){SET.sound=!e.target.checked;save();updateTray();snd('ding')}if(k==='vol')clearTimeout(pg._t),pg._t=setTimeout(()=>snd('ding'),200)})],
  ['Sounds',`<p>Ein Soundschema ist eine Reihe von Klängen für Ereignisse in diesem Portfolio.</p><div class="frow"><label>Soundschema:</label><select class="xpinput" data-k="scheme" style="flex:1">${Object.entries(SCHEMES).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></div>
    <label>Programmereignisse:</label><div class="wplist sndlist xs" style="height:150px">${Object.entries(SOUNDS).map(([k,s])=>`<button data-s="${k}">${IC.sound}${s.n}</button>`).join('')}</div><div class="frow" style="justify-content:space-between"><span class="sndinfo"></span><button class="xpbtn" data-k="play">▶ Wiedergabe</button></div>`,
    pg=>{const sel=pg.querySelector('[data-k=scheme]');sel.value=SCHEMES[SET.scheme]?SET.scheme:'std';let cur='start';
      const mark=()=>{pg.querySelectorAll('[data-s]').forEach(b=>{b.classList.toggle('on',b.dataset.s===cur);b.classList.toggle('off',!sndOn(b.dataset.s))});
        pg.querySelector('.sndinfo').textContent=sndOn(cur)?'Klang: zugewiesen':SOUNDS[cur].x&&SET.scheme==='std'?'Klang: nur mit Fenstergeräuschen':'Klang: (Kein)'};mark();
      pg.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){cur=b.dataset.s;mark()}if(e.target.closest('[data-k=play]'))snd(cur,true)});
      pg.addEventListener('dblclick',e=>{const b=e.target.closest('[data-s]');if(b)snd(b.dataset.s,true)});
      sel.addEventListener('change',()=>{SET.scheme=sel.value;save();mark();snd('ding')})}],
  ['Audio',`<fieldset class="grpbox"><legend>Soundwiedergabe</legend><p>Standardgerät: <b>Lautsprecher (WebAudio)</b></p><p>Abtastrate: <span class="sr">wird ermittelt</span></p></fieldset><fieldset class="grpbox"><legend>Soundaufnahme</legend><p>Kein Mikrofon nötig. Hier hört niemand zu.</p></fieldset>`,pg=>{const c=audio();pg.querySelector('.sr').textContent=c?c.sampleRate+' Hz':'Ton ist aus'}]]});return w}

/* Datum und Uhrzeit, mit den Bahnfahrten aus Bordbistro */
const TRIPM={};TRIPS.forEach(([d,r,km])=>(TRIPM[d]=TRIPM[d]||[]).push([r,km]));
const MONTHS=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const clockSVG=()=>`<svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="66" fill="url(#nP)" stroke="#7f9db9" stroke-width="2"/>${Array.from({length:60},(_,i)=>{const a=i*6*Math.PI/180,r1=i%5?60:54;return `<line x1="${(70+Math.sin(a)*r1).toFixed(1)}" y1="${(70-Math.cos(a)*r1).toFixed(1)}" x2="${(70+Math.sin(a)*63).toFixed(1)}" y2="${(70-Math.cos(a)*63).toFixed(1)}" stroke="${i%5?'#9aaac4':'#2c4a8a'}" stroke-width="${i%5?1:3}"/>`}).join('')}
  <line class="hh" x1="70" y1="74" x2="70" y2="38" stroke="#1a3a7a" stroke-width="5" stroke-linecap="round"/><line class="mm" x1="70" y1="74" x2="70" y2="20" stroke="#1a3a7a" stroke-width="3.5" stroke-linecap="round"/><line class="ss" x1="70" y1="80" x2="70" y2="14" stroke="#d4180b" stroke-width="1.4"/><circle cx="70" cy="70" r="4" fill="#d4180b"/></svg>`;
function openDateTime(){const now=new Date();let y=now.getFullYear(),m=now.getMonth(),timer=0;
  const cal=pg=>{const first=new Date(y,m,1),start=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),prevD=new Date(y,m,0).getDate(),t=new Date();let cells='';
    for(let i=0;i<42;i++){const d=i-start+1;let cls='',lab,key=null;if(d<1){lab=prevD+d;cls='out'}else if(d>days){lab=d-days;cls='out'}else{lab=d;key=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;if(TRIPM[key])cls+=' trip';if(t.getFullYear()===y&&t.getMonth()===m&&t.getDate()===d)cls+=' today'}
      cells+=(i%7?'':'<tr>')+`<td><button class="${cls.trim()}" ${key?`data-d="${key}"`:'tabindex="-1"'}${key&&TRIPM[key]?` title="${esc(TRIPM[key].map(x=>x[0]).join(', '))}"`:''}>${lab}</button></td>`+(i%7===6?'</tr>':'')}
    pg.querySelector('tbody').innerHTML=cells;pg.querySelector('[data-k=m]').value=m;pg.querySelector('[data-k=y]').value=y;info(pg)};
  const info=(pg,key)=>{const el=pg.querySelector('.calinfo');
    if(key&&TRIPM[key]){el.innerHTML=TRIPM[key].map(([r,km])=>`<b>${new Date(key).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}</b><br>${esc(r)}, ${km} km`).join('<br>')+`<br><a href="#" data-k="bb">Auf der Bordbistro-Karte ansehen »</a>`;return}
    const pre=`${y}-${String(m+1).padStart(2,'0')}`,list=TRIPS.filter(t=>t[0].startsWith(pre));
    el.innerHTML=list.length?`<b>${MONTHS[m]} ${y}: ${list.length} Bahnfahrt${list.length>1?'en':''}</b>, zusammen ${list.reduce((a,t)=>a+t[2],0).toLocaleString('de-DE')} km. Rot markierte Tage anklicken.`:
      `Keine Bahnfahrten im ${MONTHS[m]} ${y}. Rot markiert sind meine Fahrten aus <b>Bordbistro</b>, zum Beispiel im <a href="#" data-k="nov">November 2026</a>.`};
  const tickC=pg=>{const d=new Date(),s=d.getSeconds(),mi=d.getMinutes()+s/60,h=d.getHours()%12+mi/60;const r=(c,a)=>pg.querySelector(c)?.setAttribute('transform',`rotate(${a} 70 70)`);r('.hh',h*30);r('.mm',mi*6);r('.ss',s*6);
    const dg=pg.querySelector('.dig');if(dg)dg.value=d.toLocaleTimeString('de-DE')};
  return tabDlg('datetime','Eigenschaften von Datum und Uhrzeit','datetime',{w:500,h:410,btns:['ok','cancel','apply'],apply:()=>{},onClose:()=>clearInterval(timer),tabs:[
    ['Datum und Uhrzeit',`<div class="dt"><fieldset class="grpbox cal"><legend>Datum</legend><div class="sel"><select class="xpinput" data-k="m" style="flex:1">${MONTHS.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select><input type="number" class="xpinput" data-k="y" style="width:62px" min="2000" max="2100"></div>
      <table><thead><tr>${['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<th>${d}</th>`).join('')}</tr></thead><tbody></tbody></table></fieldset><fieldset class="grpbox clockbox"><legend>Uhrzeit</legend>${clockSVG()}<input class="xpinput dig" readonly style="width:90px;text-align:center" aria-label="Uhrzeit"></fieldset></div><div class="calinfo"></div>`,
      pg=>{cal(pg);tickC(pg);timer=setInterval(()=>tickC(pg),1000);
        pg.addEventListener('input',e=>{const k=e.target.dataset.k;if(k==='m'){m=+e.target.value;cal(pg)}if(k==='y'&&+e.target.value>1999){y=+e.target.value;cal(pg)}});
        pg.addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(d){pg.querySelectorAll('[data-d]').forEach(x=>x.style.outline='');d.style.outline='1px dotted #000';info(pg,d.dataset.d)}
          const k=e.target.closest('[data-k]')?.dataset.k;if(k==='nov'){e.preventDefault();y=2026;m=10;cal(pg)}if(k==='bb'){e.preventDefault();openBrowser('bordbistro',1)}})}],
    ['Zeitzone',`<div class="frow"><select class="xpinput" style="flex:1"><option>(GMT+01:00) Amsterdam, Berlin, Bern, Rom, Stockholm, Wien</option></select></div><p>Studienort: <b>München</b><br>Heimat: <b>Neu-Anspach</b>, Taunus<br>Am weitesten gefahren 2026: <b>Lille</b>, 928 km</p><label class="chk"><input type="checkbox" checked disabled> Uhr automatisch auf Sommer-/Winterzeit umstellen</label>`],
    ['Internetzeit',`<label class="chk"><input type="checkbox" checked disabled> Automatisch mit einem Internetzeitserver synchronisieren</label><div class="frow"><label>Server:</label><input class="xpinput" style="flex:1" value="deine Systemuhr" readonly></div><p>Die Uhr in der Taskleiste geht genau so wie die deines Geräts. Pünktlicher als die Bahn ist sie damit allemal.</p>`]]})}

/* Benutzerkonten */
function openUsers(){const w=openWin('users',{title:'Benutzerkonten',icon:'users',exe:'rundll32.exe',w:600,h:470,x:180,y:50});if(w.body.childElementCount)return w;
  w.body.innerHTML=`<div class="toolbar"><button class="tb" data-u="home">${IC.back}<span>Zurück</span></button><button class="tb sm" data-u="home">${IC.home}<span>Start</span></button></div><div class="cp"><aside class="pane xs"><div class="pbox"><h4>Siehe auch</h4><div><ul><li><button data-u="about">${IC.txt}Über Jonas</button></li><li><button data-u="mail">${IC.mail}Kontakt</button></li></ul></div></div></aside><div class="cpmain xs"></div></div>`;
  const main=w.body.querySelector('.cpmain');
  const home=()=>{main.innerHTML=`<h2>Wählen Sie ein Konto zum Ändern</h2><div class="accts"><button class="acct" data-u="jonas"><span class="pic upic"></span><span><b>Jonas Pilling</b><small>Computeradministrator<br>Kennwortgeschützt</small></span></button><button class="acct" data-u="gast"><span class="pic" style="--pic:linear-gradient(135deg,#d6d6d6,#9a9a9a 55%,#5a5a5a)">${IC.user}</span><span><b>Gast</b><small>Gastkonto ist aktiv<br>Das bist du.</small></span></button></div>`;renderPics()};
  const jonas=()=>{main.innerHTML=`<h2>Was möchten Sie an Ihrem Konto ändern?</h2><div class="acctside"><div class="cats" style="grid-template-columns:1fr"><button class="cat" data-u="pic">${IC.img}<span>Bild ändern</span></button><button class="cat" data-u="about">${IC.txt}<span>Über mich lesen</span></button><button class="cat" data-u="cv">${IC.htm}<span>Lebenslauf ansehen</span></button><button class="cat" data-u="mail">${IC.mail}<span>Kontakt aufnehmen</span></button></div><div class="acct big"><span class="pic upic"></span><span><b>Jonas Pilling</b><small>Computeradministrator<br>Informatik und Design, HM</small></span></div></div>`;renderPics()};
  let sel=SET.pic;
  const pics=()=>{sel=SET.pic;main.innerHTML=`<h2>Wählen Sie ein neues Bild für das Konto</h2><p>Das Bild erscheint auf dem Willkommensbildschirm und im Startmenü.</p><div class="pics">${UPICS.map((u,i)=>`<button class="pic${i===sel?' on':''}" data-p="${i}" title="${u.n}" style="--pic:${u.bg}">${u.ic?IC[u.ic]:u.t}</button>`).join('')}</div><div class="frow" style="justify-content:flex-end;margin-top:16px"><button class="xpbtn def" data-u="setpic">Bild ändern</button><button class="xpbtn" data-u="jonas">Abbrechen</button></div>`};
  w.body.addEventListener('click',e=>{const p=e.target.closest('[data-p]');if(p){sel=+p.dataset.p;main.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('on',x===p));return}
    const u=e.target.closest('[data-u]')?.dataset.u;if(!u)return;
    if(u==='home')home();else if(u==='jonas')jonas();else if(u==='pic')pics();else if(u==='setpic'){SET.pic=sel;save();renderPics();jonas()}
    else if(u==='gast')msgbox('Gastkonto','Du bist als Gast angemeldet. Gäste dürfen hier alles ansehen und fast alles anklicken. Kaputt gehen kann nichts.','info');
    else if(u==='about')openDoc('ueber_mich.txt');else if(u==='cv')openBrowser('lebenslauf');else if(u==='mail')OPEN.mail()});
  home();return w}

/* Software: die Werkzeuge, mit denen ich arbeite */
function openSoftware(selName){const w=openWin('software',{title:'Software',icon:'software',exe:'rundll32.exe',w:Math.min(680,deskEl.clientWidth-30),h:Math.min(500,deskEl.clientHeight-30),x:170,y:40});
  if(!w.body.childElementCount){
    w.body.innerHTML=`<div class="sw"><nav class="swside"><button class="on" data-s="list">${IC.software}Programme ändern oder entfernen</button><button data-s="add">${IC.newfolder}Neue Programme hinzufügen</button><button data-s="comp">${IC.projfolder}Portfolio-Komponenten</button></nav><div class="swmain"></div></div>`;
    w.body.querySelector('.swside').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;w.body.querySelectorAll('.swside button').forEach(x=>x.classList.toggle('on',x===b));swView(w,b.dataset.s)});
    w.body.querySelector('.swmain').addEventListener('click',e=>{const it=e.target.closest('.swi'),act=e.target.closest('[data-a]')?.dataset.a;
      if(act){const t=TOOLS[+it.dataset.t];if(act==='rm')msgbox('Software',esc(t.why||`${t.n} kann nicht entfernt werden. Gebraucht für: ${t.u}.`),'warn');if(act==='use'){const p=PR.find(p=>t.u.includes(p.n));p?openBrowser(p.id):openDoc('ueber_mich.txt')}return}
      if(it){w.body.querySelectorAll('.swi').forEach(x=>x.classList.toggle('sel',x===it))}
      const o=e.target.closest('[data-o]')?.dataset.o;if(o==='mail')OPEN.mail({subject:'Werkstudentenstelle'});else if(o)openBrowser(o)});
    w.body.querySelector('.swmain').addEventListener('change',e=>{if(e.target.dataset.sort){w.sort=e.target.value;swView(w,'list')}});
    w.sort='name';
  }
  swView(w,'list',selName);w.body.querySelectorAll('.swside button').forEach((x,i)=>x.classList.toggle('on',i===0));return w}
function swView(w,v,selName){const m=w.body.querySelector('.swmain');
  if(v==='list'){const list=TOOLS.map((t,i)=>[t,i]).sort((a,b)=>w.sort==='cat'?a[0].c.localeCompare(b[0].c):a[0].n.localeCompare(b[0].n,'de'));
    m.innerHTML=`<div class="swhead"><span>Zurzeit installierte Programme:</span><label>Sortieren nach: <select class="xpinput" data-sort="1"><option value="name">Name</option><option value="cat">Kategorie</option></select></label></div><div class="swlist xs">${list.map(([t,i])=>`<div class="swi${t.n===selName?' sel':''}" data-t="${i}" tabindex="0"><div class="r1">${IC['t_'+t.c]}<b>${esc(t.n)}</b><small>Verwendet in: ${esc(t.u)}</small></div><div class="r2"><span>${esc(t.d)}${t.lvl?`<br>Kenntnisse: ${esc(t.lvl)}`:''}</span><span style="display:flex;gap:4px"><button class="xpbtn" data-a="use">Ansehen</button><button class="xpbtn" data-a="rm">Entfernen</button></span></div></div>`).join('')}</div>`;
    m.querySelector('[data-sort]').value=w.sort;m.querySelector('.swi.sel')?.scrollIntoView({block:'center'})}
  else if(v==='add')m.innerHTML=`<div class="swhead"><span>Neue Programme hinzufügen</span></div><div class="swlist xs" style="padding:14px 16px;line-height:1.6"><p><b>Wird installiert: Informatik und Design, Hochschule München</b></p><div class="bar" style="width:100%;height:16px"><i style="width:50%"></i></div><p style="color:#555">3. von 6 Semestern · geschätzte Restzeit: 3 Semester</p><hr class="sep">
    <p><b>Gesucht: Werkstudentenstelle</b><br>Eine Stelle, in der Gestaltung und Code zusammengehören. Installation über Ihr Unternehmen möglich.</p><button class="xpbtn" data-o="mail">Angebot senden...</button></div>`;
  else m.innerHTML=`<div class="swhead"><span>Portfolio-Komponenten</span></div><div class="swlist xs" style="padding:10px 14px"><p>Installierte Komponenten dieses Portfolios:</p>${PR.map(p=>`<div class="frow" style="padding:4px 0;border-bottom:1px solid #eee"><input type="checkbox" checked disabled>${IC[p.ic].replace('<svg','<svg style="width:24px;height:24px"')}<span style="flex:1"><b>${esc(p.n)}</b> · ${esc(p.a)}<br><small style="color:#666">${esc(tech(p))}</small></span><button class="xpbtn" data-o="${p.id}">Details</button></div>`).join('')}</div>`}

/* System: Allgemein, Hardware, Updates (Versionsverlauf), Wiederherstellung */
function openSysinfo(start=0){return tabDlg('sysinfo','Systemeigenschaften','computer',{w:500,h:480,start,btns:['ok','cancel','apply'],apply:()=>{},tabs:[
  ['Allgemein',`<div style="display:flex;gap:16px">${IC.computer.replace('<svg','<svg style="width:96px;height:96px;flex:none"')}<dl><dt>System:</dt><dd>Portfolio XP<br>Jonas Pilling Edition<br>Version 2026.12</dd><dt>Registriert für:</dt><dd>Jonas Pilling<br>Informatik und Design<br>Hochschule München</dd><dt>Computer:</dt><dd>Gestaltung und Code<br>HTML, CSS, JavaScript, PHP, Python<br>Figma, Adobe CC, Blender</dd></dl></div>`],
  ['Computername',`<p>Die folgenden Informationen werden zur Identifizierung dieses Computers verwendet.</p><table class="kv"><tr><td>Computerbeschreibung:</td><td>Portfolio von Jonas Pilling</td></tr><tr><td>Vollständiger Computername:</td><td>jonas-pc</td></tr><tr><td>Arbeitsgruppe:</td><td>HM-INFORMATIK-DESIGN</td></tr><tr><td>Angemeldet:</td><td>Gast (du)</td></tr></table>`],
  ['Hardware',`<fieldset class="grpbox"><legend>Geräte</legend><table class="kv"><tr><td>Prozessor:</td><td>Gestaltung und Code, 2 Kerne</td></tr><tr><td>Arbeitsspeicher:</td><td>3 Semester Informatik und Design, 2 Jahre Geographie</td></tr><tr><td>Grafik:</td><td>Figma, Illustrator, Photoshop, InDesign</td></tr><tr><td>Video:</td><td>Premiere Pro, After Effects, Blender</td></tr><tr><td>Netzwerk:</td><td>E-Mail, Instagram</td></tr><tr><td>Laufwerke:</td><td>5 Projekte, 1 alte Version</td></tr></table></fieldset><button class="xpbtn" data-k="tm" style="align-self:flex-start">Task-Manager...</button>`,pg=>pg.querySelector('[data-k=tm]').onclick=()=>OPEN.taskmgr()],
  ['Erweitert',`<fieldset class="grpbox"><legend>Systemleistung</legend><label class="chk"><input type="checkbox" data-k="fx" ${document.body.classList.contains('nofx')?'':'checked'}> Animationen und Übergänge anzeigen</label></fieldset><fieldset class="grpbox"><legend>Starten und Wiederherstellen</legend><p>Der Startbildschirm erscheint einmal pro Besuch.</p><button class="xpbtn" data-k="boot">Neu starten</button></fieldset>`,
    pg=>{pg.querySelector('[data-k=fx]').onchange=e=>document.body.classList.toggle('nofx',!e.target.checked);pg.querySelector('[data-k=boot]').onclick=()=>{closeWin(W.sysinfo);shutDialog(false)}}],
  ['Updates',`<p><b>Versionsverlauf dieses Portfolios</b></p><div class="upd xs">
    <div><b>Version 2026.12 – Portfolio XP</b><span>Dezember 2026</span><p>Die Seite als Desktop: Projekte im Browser, Explorer, Systemsteuerung, Papierkorb, Eingabeaufforderung. Kontaktformular, das wirklich ankommt.</p></div>
    <div><b>Version 2025 – Halbton</b><span>2025</span><p>Halbton-Startseite, Projektseiten mit eingebetteten Demos. Liegt jetzt im Papierkorb.</p></div>
    <div><b>Geplant</b><span>bald</span><p>Echte Motive für die Plakate.</p></div></div><label class="chk"><input type="checkbox" checked disabled> Automatisch: Jonas lädt Updates hoch, du lädst die Seite neu.</label>`],
  ['Wiederherstellung',`<p>Die Systemwiederherstellung setzt dieses Portfolio auf einen früheren Zustand zurück.</p><fieldset class="grpbox"><legend>Wiederherstellungspunkte</legend>
    <div class="frow" style="justify-content:space-between"><span><b>08.12.2026</b> Portfolio XP (Auslieferungszustand)</span><button class="xpbtn" data-k="reset">Zurücksetzen</button></div><p style="color:#555;margin:4px 0 10px">Setzt Hintergrund, Symbole, Papierkorb und alle Einstellungen zurück.</p>
    <div class="frow" style="justify-content:space-between"><span><b>2025</b> Halbton-Version</span><button class="xpbtn" data-k="alt">Ansehen</button></div></fieldset><p style="color:#555">Gespeichert wird nur in deinem Browser (localStorage).</p>`,
    pg=>{pg.querySelector('[data-k=alt]').onclick=()=>openBrowser('alt');pg.querySelector('[data-k=reset]').onclick=()=>msgbox('Systemwiederherstellung','Alle Einstellungen dieses Portfolios auf den Auslieferungszustand zurücksetzen?','question',[['Ja',resetAll],['Nein']])}]]})}
function resetAll(){try{localStorage.removeItem('xpSet')}catch(e){}SET={...DEF,iconPos:{},iconNames:{},deleted:[],restored:[],emptied:[],views:{},favs:[]};applyWall();renderPics();updateTray();refreshBin();Object.values(W).filter(x=>x.exNav).forEach(renderEx);msgbox('Systemwiederherstellung','Die Wiederherstellung war erfolgreich. Alles ist wieder wie neu.','info')}

/* Netzwerkstatus mit echten Zahlen aus dem Browser */
function openNet(){const t0=performance.timeOrigin;let timer=0;
  const stats=()=>{const r=performance.getEntriesByType('resource');return {n:r.length,kb:Math.round(r.reduce((a,e)=>a+(e.transferSize||e.encodedBodySize||0),0)/1024)}};
  const up=pg=>{const s=Math.floor((Date.now()-t0)/1000),st=stats();pg.querySelector('.dur').textContent=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');pg.querySelector('.rx').textContent=st.n.toLocaleString('de-DE')+' Dateien';pg.querySelector('.rxk').textContent=st.kb.toLocaleString('de-DE')+' KB'};
  return tabDlg('netstat','Status von LAN-Verbindung','network',{w:380,h:420,btns:['close'],onClose:()=>clearInterval(timer),tabs:[
    ['Allgemein',`<fieldset class="grpbox"><legend>Verbindung</legend><table class="kv"><tr><td>Status:</td><td>Verbunden</td></tr><tr><td>Dauer:</td><td class="dur"></td></tr><tr><td>Übertragungsrate:</td><td>100,0 MBit/s</td></tr><tr><td>Gegenstelle:</td><td>${esc(location.host||'jonas-pilling.de')}</td></tr></table></fieldset>
      <fieldset class="grpbox"><legend>Aktivität</legend><div class="netact"><span>Gesendet<br><b>0 Cookies</b></span>${IC.network}<span style="text-align:right">Empfangen<br><b class="rx"></b><br><b class="rxk"></b></span></div></fieldset><div class="frow"><button class="xpbtn" disabled>Eigenschaften</button><button class="xpbtn" data-k="off">Deaktivieren</button></div>`,
      pg=>{up(pg);timer=setInterval(()=>up(pg),1000);pg.querySelector('[data-k=off]').onclick=()=>msgbox('LAN-Verbindung','Ohne Verbindung laden die Projekte nicht mehr. Lassen wir das lieber.','warn')}],
    ['Netzwerkunterstützung',`<table class="kv"><tr><td>Adresstyp:</td><td>Zugewiesen durch den Server</td></tr><tr><td>Protokoll:</td><td>${location.protocol.replace(':','').toUpperCase()}</td></tr><tr><td>Host:</td><td>${esc(location.host||'lokal')}</td></tr><tr><td>Online:</td><td>${navigator.onLine?'Ja':'Nein'}</td></tr></table><p style="color:#555">Die Zahlen auf der ersten Seite stammen wirklich aus deinem Browser.</p>`]]})}

/* Internetoptionen */
function openInet(start=0){const tmp={home:SET.home};
  return tabDlg('inet','Internetoptionen','globe',{w:420,h:460,start,apply:()=>{SET.home=tmp.home;save()},tabs:[
    ['Allgemein',`<fieldset class="grpbox"><legend>Startseite</legend><div class="frow"><label>Adresse:</label><input class="xpinput hm" style="flex:1" readonly></div><div class="frow" style="margin-top:6px"><button class="xpbtn" data-k="cur">Aktuelle Seite</button><button class="xpbtn" data-k="def">Standardseite</button><select class="xpinput" data-k="pick"><option value="">Projekt…</option>${PR.map(p=>`<option value="${p.id}">${p.n}</option>`).join('')}</select></div></fieldset>
      <fieldset class="grpbox"><legend>Temporäre Internetdateien</legend><p>Seiten, die Sie anzeigen, werden vom Browser zwischengespeichert.</p><button class="xpbtn" data-k="tmp">Dateien löschen...</button></fieldset><fieldset class="grpbox"><legend>Verlauf</legend><button class="xpbtn" data-k="hist">Verlauf leeren</button></fieldset>`,
      pg=>{const sh=()=>pg.querySelector('.hm').value=HOST+(tmp.home==='home'?'':tmp.home);sh();
        pg.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k==='cur'&&B){tmp.home=B.hist[B.i];sh()}if(k==='def'){tmp.home='home';sh()}if(k==='tmp')msgbox('Dateien löschen','Erledigt. Beim nächsten Laden kommt alles frisch vom Server.','info');if(k==='hist'){if(B){B.hist=[B.hist[B.i]];B.i=0;render(false)}msgbox('Verlauf','Der Verlauf wurde geleert.','info')}});
        pg.querySelector('[data-k=pick]').onchange=e=>{if(e.target.value){tmp.home=e.target.value;sh()}}}],
    ['Sicherheit',`<div class="frow">${IC.globe.replace('<svg','<svg style="width:40px;height:40px"')}<span><b>Internet</b><br>Diese Zone enthält alle Websites, auch diese hier.</span></div><fieldset class="grpbox"><legend>Sicherheitsstufe dieser Zone</legend><p><b>Mittel</b></p><ul style="margin:0;padding-left:18px"><li>Projekte laufen in eingebetteten Fenstern derselben Seite</li><li>Externe Links öffnen sich in einem neuen Tab</li><li>Der Shop von Klebekunst läuft im Demo-Modus: Bestellt wird nichts</li></ul></fieldset>`],
    ['Datenschutz',`<fieldset class="grpbox"><legend>Einstellungen</legend><p><b>Diese Seite setzt keine Cookies</b> und benutzt kein Tracking.</p><p>Deine Einstellungen (Hintergrund, Symbole, Papierkorb) liegen nur in deinem Browser im <i>localStorage</i>. Über Systemsteuerung › System › Systemwiederherstellung kannst du sie löschen.</p>
      <p>Das <b>Kontaktformular</b> schickt deine Nachricht über den Dienst FormSubmit an mein Postfach. Deine Adresse nutze ich nur für die Antwort.</p></fieldset><button class="xpbtn" data-k="clear" style="align-self:flex-start">Gespeicherte Einstellungen löschen</button>`,pg=>pg.querySelector('[data-k=clear]').onclick=()=>msgbox('Datenschutz','Alle lokal gespeicherten Einstellungen löschen?','question',[['Ja',resetAll],['Nein']])],
    ['Programme',`<p>Sie können angeben, welches Programm für die einzelnen Internetdienste verwendet wird.</p><table class="kv"><tr><td>E-Mail:</td><td>Portfolio Mail (FormSubmit)</td></tr><tr><td>Kontakte:</td><td>Adressbuch</td></tr><tr><td>HTML-Editor:</td><td>Editor</td></tr><tr><td>Browser:</td><td>Explorer (läuft im echten Browser)</td></tr></table>`]]})}

/* ---------- Task-Manager ---------- */
function openTaskmgr(tab=0){if(W.taskmgr){restore(W.taskmgr);W.taskmgr.tab(tab);return W.taskmgr}
  const w=openWin('taskmgr',{title:'Task-Manager',icon:'taskmgr',exe:'taskmgr.exe',w:430,h:480,x:deskEl.clientWidth-470,y:30,onClose:()=>clearInterval(w.timer)});
  w.body.innerHTML=`<div class="menubar"></div><div class="tabs">${['Anwendungen','Prozesse','Systemleistung','Netzwerk'].map((t,i)=>`<button data-t="${i}">${t}</button>`).join('')}</div><div class="tm"></div><div class="statusbar"><span class="tp"></span><span class="tc" style="width:130px"></span><span class="tmem" style="width:150px"></span></div>`;
  const tm=w.body.querySelector('.tm');let cpu=12,hist=Array(60).fill(8),net=Array(60).fill(0),selP=null,cur=0;
  const PROC=()=>[['System','SYSTEM',0,'Leerlaufprozess','sys'],['explorer.exe','Jonas',0,'Desktop und Taskleiste','explorer'],['portfolio.exe','Jonas',0,'Jonas Pilling – Portfolio','core'],['figma.exe','Jonas',0,'Ideen, bevor Code entsteht','figma'],['ideen.exe','Jonas',0,'Nächstes Projekt (in Arbeit)','ideen'],
    ...Object.values(W).filter(x=>!x.dialog&&x.exe&&x.exe!=='explorer.exe').map(x=>[x.exe,'Gast',0,x.title,x])];
  const mem=p=>{let h=0;for(const c of String(p[0]+p[3]))h=(h*31+c.charCodeAt(0))%9000;return (1200+h*3).toLocaleString('de-DE')+' K'};
  const draw=(cv,data,max,col)=>{const g=cv.getContext('2d'),W2=cv.width=cv.clientWidth,H=cv.height=cv.clientHeight;g.fillStyle='#000';g.fillRect(0,0,W2,H);g.strokeStyle='#008040';g.lineWidth=1;
    const off=(Date.now()/1000*4)%12;for(let x=W2-off;x>0;x-=12){g.beginPath();g.moveTo(x+.5,0);g.lineTo(x+.5,H);g.stroke()}for(let y=12;y<H;y+=12){g.beginPath();g.moveTo(0,y+.5);g.lineTo(W2,y+.5);g.stroke()}
    g.strokeStyle=col;g.lineWidth=1.5;g.beginPath();data.forEach((v,i)=>{const x=i/(data.length-1)*W2,y=H-v/max*H;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()};
  const views=[
    ()=>{const apps=Object.values(W).filter(x=>!x.dialog&&x!==w);tm.innerHTML=`<div class="tmlist xs"><table><thead><tr><th>Task</th><th style="width:110px">Status</th></tr></thead><tbody>${apps.map(a=>`<tr data-w="${a.id}"><td>${icon(a.icon)}${esc(a.title)}</td><td>Wird ausgeführt</td></tr>`).join('')||'<tr><td colspan="2" style="color:#777">Keine Anwendungen geöffnet.</td></tr>'}</tbody></table></div><div class="frow" style="justify-content:flex-end;padding-top:6px"><button class="xpbtn" data-k="end">Task beenden</button><button class="xpbtn" data-k="sw">Wechseln zu</button><button class="xpbtn" data-k="new">Neuer Task...</button></div>`},
    ()=>{const ps=PROC();tm.innerHTML=`<div class="tmlist xs"><table><thead><tr><th>Name</th><th>Benutzer</th><th style="width:44px">CPU</th><th style="width:76px">Speicher</th></tr></thead><tbody>${ps.map((p,i)=>`<tr data-p="${i}" title="${esc(p[3])}"><td>${esc(p[0])}</td><td>${p[1]}</td><td class="pc">00</td><td>${mem(p)}</td></tr>`).join('')}</tbody></table></div><div class="frow" style="justify-content:flex-end;padding-top:6px"><button class="xpbtn" data-k="kill">Prozess beenden</button></div>`;w.ps=ps},
    ()=>{tm.innerHTML=`<div class="perf"><fieldset class="grpbox"><legend>CPU-Auslastung</legend><div class="gauge"><b class="cv">0 %</b></div></fieldset><fieldset class="grpbox" style="flex:1"><legend>Verlauf der CPU-Auslastung</legend><div class="graph"><canvas class="g1"></canvas></div></fieldset></div><fieldset class="grpbox"><legend>Insgesamt</legend><table class="kv"><tr><td>Fenster offen:</td><td class="nw"></td></tr><tr><td>Projekte:</td><td>${PR.length}</td></tr><tr><td>Laufzeit:</td><td class="up"></td></tr></table></fieldset>`},
    ()=>{tm.innerHTML=`<fieldset class="grpbox" style="flex:1"><legend>LAN-Verbindung</legend><div class="graph" style="height:150px"><canvas class="g2"></canvas></div></fieldset><div class="tmlist xs" style="flex:none"><table><thead><tr><th>Adapter</th><th>Netzwerkauslastung</th><th>Status</th></tr></thead><tbody><tr><td>LAN-Verbindung</td><td class="nu">0 %</td><td>Verbunden</td></tr></tbody></table></div>`}];
  w.tab=i=>{cur=i;w.body.querySelectorAll('.tabs button').forEach((b,j)=>b.classList.toggle('on',i===j));selP=null;views[i]();tickTM()};
  const tickTM=()=>{cpu=Math.max(2,Math.min(96,cpu+(Math.random()-.5)*14+(B&&W.browser&&visible(W.browser)?2:0)-(cpu>40?3:0)));hist.push(cpu);hist.shift();net.push(B?.w.el.classList.contains('loading')?40+Math.random()*50:Math.random()*4);net.shift();
    const ps=w.ps||[];w.body.querySelector('.tp').textContent='Prozesse: '+PROC().length;w.body.querySelector('.tc').textContent='CPU-Auslastung: '+Math.round(cpu)+' %';w.body.querySelector('.tmem').textContent='Zugesichert: '+(180+Object.keys(W).length*24)+' MB';
    if(cur===1){let left=Math.round(cpu);tm.querySelectorAll('.pc').forEach((c,i)=>{const v=i===0?Math.max(0,100-Math.round(cpu)):Math.min(left,Math.round(Math.random()*left*.6));if(i)left-=v;c.textContent=String(v).padStart(2,'0')})}
    if(cur===2){tm.querySelector('.cv').textContent=Math.round(cpu)+' %';tm.querySelector('.gauge').style.setProperty('--v',cpu/100);draw(tm.querySelector('.g1'),hist,100,'#0f0');tm.querySelector('.nw').textContent=Object.keys(W).length;const s=Math.floor(performance.now()/1000);tm.querySelector('.up').textContent=`${Math.floor(s/60)} min ${s%60} s`}
    if(cur===3){draw(tm.querySelector('.g2'),net,100,'#ff0');tm.querySelector('.nu').textContent=Math.round(net[net.length-1])+' %'}};
  w.timer=setInterval(tickTM,1000);
  w.body.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)w.tab(+b.dataset.t)});
  tm.addEventListener('click',e=>{const r=e.target.closest('tr[data-w],tr[data-p]');if(r){tm.querySelectorAll('tr').forEach(x=>x.classList.toggle('sel',x===r));selP=r;return}
    const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return;
    if(k==='new')OPEN.run();else if(k==='sw'&&selP){const t=W[selP.dataset.w];if(t)restore(t)}else if(k==='end'&&selP){const t=W[selP.dataset.w];if(t)closeWin(t);w.tab(0)}
    else if(k==='kill'&&selP){const p=w.ps[+selP.dataset.p],t=p[4];
      if(typeof t==='object'){closeWin(t);w.tab(1)}
      else if(t==='explorer')msgbox('Warnung des Task-Managers','Das Beenden eines Prozesses kann zu unerwünschten Ergebnissen führen. Möchten Sie den Prozess wirklich beenden?','warn',[['Ja',killExplorer],['Nein']]);
      else msgbox('Prozess kann nicht beendet werden',{sys:'Dies ist ein kritischer Systemprozess.',core:'Zugriff verweigert. Ohne portfolio.exe gäbe es hier nichts zu sehen.',figma:'Zugriff verweigert. Ohne Figma beginnt hier kein Projekt.',ideen:'Läuft im Hintergrund weiter. Das nächste Projekt kommt bestimmt.'}[t],'error')}});
  tm.addEventListener('dblclick',e=>{const r=e.target.closest('tr[data-w]');if(r&&W[r.dataset.w])restore(W[r.dataset.w])});
  menubar(w.body.querySelector('.menubar'),[['Datei',()=>[{t:'Neuer Task (Ausführen...)',f:()=>OPEN.run()},0,{t:'Task-Manager beenden',f:()=>closeWin(w)}]],['Optionen',()=>[{t:'Immer im Vordergrund',ck:1,dis:1},{t:'Beim Minimieren ausblenden',dis:1}]],
    ['Ansicht',()=>[{t:'Aktualisieren',kbd:'F5',f:()=>w.tab(cur)}]],['Fenster',()=>[{t:'Überlappend',f:()=>arrange('cascade')},{t:'Untereinander',f:()=>arrange('h')},{t:'Nebeneinander',f:()=>arrange('v')}]],helpMenu('Task-Manager')]);
  w.tab(tab);return w}
function killExplorer(){const tb=$('taskbar'),ic=$('icons');tb.style.visibility='hidden';ic.style.visibility='hidden';
  setTimeout(()=>{tb.style.visibility='';ic.style.visibility='';balloon('explorer.exe wurde neu gestartet','Desktop und Taskleiste sind wieder da. Das war knapp.',{ic:'info'})},2200)}

/* ---------- Suchen ---------- */
function searchIndex(){return [
  ...PR.map(p=>({n:p.n,type:'Projekt',ic:p.ic,where:'Meine Projekte',text:[p.n,p.a,p.k,p.s,...p.f.flat(),...p.m.flat()].join(' · '),open:()=>openBrowser(p.id),c:'p'})),
  ...Object.entries(DOCS).filter(([k,d])=>!d.hidden||SET.restored.includes('todo')).map(([k,d])=>({n:k,type:'Textdokument',ic:'txt',where:'Eigene Dateien',text:k+' · '+d.t.replace(/\s+/g,' '),open:()=>openDoc(k),c:'d'})),
  {n:'lebenslauf.htm',type:'HTML-Dokument',ic:'htm',where:'Eigene Dateien',text:'Lebenslauf · '+CV.werdegang.flat().join(' · ')+' · '+CV.schwerpunkte.flat().join(' · ')+' · '+CV.werkzeuge,open:()=>openBrowser('lebenslauf'),c:'d'},
  ...PICS.map((x,i)=>({n:x.n,type:'Bild',ic:'img',where:'Eigene Bilder',text:x.n+' · '+x.c,open:()=>openViewer(i),c:'b'})),
  ...TOOLS.map(t=>({n:t.n,type:'Werkzeug',ic:'t_'+t.c,where:'Software',text:[t.n,t.d,'Verwendet in: '+t.u].join(' · '),open:()=>OPEN.software(t.n),c:'w'}))]}
function openSearch(q0=''){const w=openWin('search',{title:'Suchergebnisse',icon:'search48',exe:'explorer.exe',w:Math.min(820,deskEl.clientWidth-30),h:Math.min(520,deskEl.clientHeight-30),x:130,y:44});
  if(!w.body.childElementCount){
    w.body.innerHTML=`<div class="menubar"></div><div class="srch"><aside class="srchpane xs"><h3>Wonach suchen Sie?</h3><label for="sq">Ein Wort oder ein Begriff:</label><input id="sq" class="xpinput" autocomplete="off" spellcheck="false">
    <fieldset class="grpbox"><legend>Suchen in</legend>${[['p','Projekte'],['d','Dokumente'],['b','Bilder'],['w','Werkzeuge']].map(([k,t])=>`<label class="chk"><input type="checkbox" data-c="${k}" checked> ${t}</label>`).join('')}</fieldset>
    <div class="frow" style="justify-content:flex-end"><button class="xpbtn" data-s="clr">Neue Suche</button><button class="xpbtn def" data-s="go">Suchen</button></div><div class="pet">${IC.search48}<span>Tipp: Probier mal „Python“, „Karte“, „Stadion“ oder „Figma“.</span></div></aside><div class="files xs" tabindex="0"></div></div><div class="statusbar"><span class="sst">Bereit</span></div>`;
    const inp=w.body.querySelector('#sq');
    const run=()=>{const q=inp.value.trim(),cats=[...w.body.querySelectorAll('[data-c]:checked')].map(c=>c.dataset.c),f=w.body.querySelector('.files');
      if(!q){f.innerHTML='<div class="empty-note">Geben Sie links einen Suchbegriff ein und klicken Sie auf „Suchen“.</div>';w.body.querySelector('.sst').textContent='Bereit';w.res=[];return}
      const ql=q.toLowerCase();w.res=searchIndex().filter(x=>cats.includes(x.c)&&x.text.toLowerCase().includes(ql));
      const snip=t=>{const j=t.toLowerCase().indexOf(ql),a=Math.max(0,j-36),b=Math.min(t.length,j+q.length+48);return (a?'…':'')+esc(t.slice(a,j))+`<span class="hl">${esc(t.slice(j,j+q.length))}</span>`+esc(t.slice(j+q.length,b))+(b<t.length?'…':'')};
      f.innerHTML=w.res.length?`<table class="det"><thead><tr><th>Name</th><th>Im Ordner</th><th>Fundstelle</th><th>Typ</th></tr></thead><tbody>${w.res.map((x,i)=>`<tr data-i="${i}"><td>${IC[x.ic]}${esc(x.n)}</td><td>${esc(x.where)}</td><td style="white-space:normal;max-width:none">${snip(x.text)}</td><td>${x.type}</td></tr>`).join('')}</tbody></table>`:
        `<div class="empty-note">Die Suche ist abgeschlossen. Es wurden keine Ergebnisse für „${esc(q)}“ gefunden.<br><br>Vielleicht weiß ich es trotzdem: <a href="#" data-s="ask">Frag mich per E-Mail</a></div>`;
      w.body.querySelector('.sst').textContent=`${w.res.length} Objekt(e) gefunden`;setTitle(w,`Suchergebnisse für „${q}“`)};
    w.run=run;
    w.body.addEventListener('click',e=>{const s=e.target.closest('[data-s]')?.dataset.s;if(s==='go')run();if(s==='clr'){inp.value='';run();inp.focus()}if(s==='ask'){e.preventDefault();OPEN.mail({subject:'Frage: '+inp.value})}
      const r=e.target.closest('[data-i]');if(r){w.body.querySelectorAll('[data-i]').forEach(x=>x.classList.toggle('sel',x===r));if(isTap(e))w.res[+r.dataset.i].open()}});
    w.body.addEventListener('dblclick',e=>{const r=e.target.closest('[data-i]');if(r&&!isTap(e))w.res[+r.dataset.i].open()});
    w.body.addEventListener('change',e=>{if(e.target.dataset.c)run()});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')run()});
    menubar(w.body.querySelector('.menubar'),[['Datei',()=>[{t:'Neue Suche',f:()=>{inp.value='';run()}},0,{t:'Schließen',f:()=>closeWin(w)}]],['Bearbeiten',()=>[{t:'Alles markieren',dis:1}]],['Ansicht',()=>[{t:'Details',radio:1,f:()=>{}}]],helpMenu('Suche')]);
  }
  const inp=w.body.querySelector('#sq');if(q0)inp.value=q0;w.run();setTimeout(()=>inp.focus(),30);return w}

/* ---------- Ausführen und Eingabeaufforderung ---------- */
function resolveCmd(v){v=v.trim().toLowerCase().replace(/\.exe$/,'');if(!v)return null;
  const p=PR.find(x=>x.id===v||x.n.toLowerCase()===v||x.id+'.url'===v);if(p)return ()=>openBrowser(p.id);
  if(DOCS[v])return ()=>openDoc(v);if(LOC[v])return ()=>openExplorer(v);
  const map={iexplore:()=>openBrowser(SET.home),explorer:()=>openExplorer('arbeitsplatz'),browser:()=>openBrowser(SET.home),internet:()=>openBrowser(SET.home),notepad:()=>OPEN.editor(),editor:()=>OPEN.editor(),
    msimn:()=>OPEN.mail(),outlook:()=>OPEN.mail(),mail:()=>OPEN.mail(),kontakt:()=>OPEN.mail(),'mailto:':()=>OPEN.mail(),winver:()=>OPEN.winver(),msinfo32:()=>OPEN.sysinfo(),'sysdm.cpl':()=>OPEN.sysinfo(),control:()=>OPEN.control(),
    'desk.cpl':()=>OPEN.display(),'mmsys.cpl':()=>OPEN.sound(),sndvol32:()=>OPEN.sound(),'timedate.cpl':()=>OPEN.datetime(),'appwiz.cpl':()=>OPEN.software(),'inetcpl.cpl':()=>OPEN.inet(),'nusrmgr.cpl':()=>OPEN.users(),'ncpa.cpl':()=>OPEN.netstat(),
    taskmgr:()=>OPEN.taskmgr(),cmd:()=>OPEN.cmd(),command:()=>OPEN.cmd(),wab:()=>OPEN.abook(),lebenslauf:()=>openBrowser('lebenslauf'),cv:()=>openBrowser('lebenslauf'),ueber:()=>openDoc('ueber_mich.txt'),'über mich':()=>openDoc('ueber_mich.txt'),
    search:()=>OPEN.search(),suchen:()=>OPEN.search(),bilder:()=>openExplorer('bilder'),projekte:()=>openExplorer('projekte'),papierkorb:()=>openBin(),recycler:()=>openBin(),help:()=>OPEN.help(),hilfe:()=>OPEN.help(),
    mspaint:()=>msgbox('Paint','Grafik mache ich in Illustrator und Photoshop. Ergebnisse liegen in „Eigene Bilder“.','info',[['Eigene Bilder öffnen',()=>openExplorer('bilder')],['OK']]),
    calc:()=>msgbox('Rechner','6.900 km ÷ 16 Fahrten = rund 431 km pro Fahrt. Mehr musste ich für dieses Portfolio nicht rechnen.','info'),
    regedit:()=>msgbox('Registrierungs-Editor','Die Registrierung bleibt zu. Alle Einstellungen dieser Seite liegen lesbar im localStorage deines Browsers.','warn'),
    shutdown:()=>shutDialog(false),logoff:()=>shutDialog(true),'autoexec.bat':()=>openNotepad('autoexec.bat',AUTOEXEC,{id:'np-autoexec'}),
    instagram:()=>window.open(IG,'_blank','noopener'),'portfolio_2025.html':()=>SET.restored.includes('alt')?openBrowser('alt'):null};
  if(map[v])return map[v];
  if(/^(https?:|www\.)|jonas-pilling/.test(v))return ()=>{openBrowser('home');B.url.value=v;go()};
  return null}
function openRun(){const w=openWin('run',{title:'Ausführen',icon:'run',w:360,dialog:true,help:()=>OPEN.help('details')});if(w.body.childElementCount){w.body.querySelector('input').select();return w}
  w.body.innerHTML=`<div class="dlg"><div class="msg">${IC.run}<p>Geben Sie den Namen eines Programms, Ordners, Dokuments oder einer Internetressource an.</p></div><div class="frow" style="padding:0 6px"><label for="runin">Öffnen:</label><input id="runin" class="xpinput" style="flex:1" value="${esc(sessionStorage.getItem('xpRun')||'terrace')}" list="runlist"><datalist id="runlist">${[...PR.map(p=>p.id),'cmd','lebenslauf','notepad','control','taskmgr','winver','calc','mspaint'].map(x=>`<option value="${x}">`).join('')}</datalist></div><div class="btns r"><button class="xpbtn def" data-r="ok">OK</button><button class="xpbtn" data-r="no">Abbrechen</button><button class="xpbtn" data-r="br">Durchsuchen...</button></div></div>`;
  const inp=w.body.querySelector('#runin');inp.focus();inp.select();
  const ok=()=>{const v=inp.value.trim();closeWin(w);if(!v)return;try{sessionStorage.setItem('xpRun',v)}catch(e){}const f=resolveCmd(v);
    if(f)f();else msgbox(esc(v),`„${esc(v)}“ wurde nicht gefunden. Stellen Sie sicher, dass Sie den Namen richtig eingegeben haben, und wiederholen Sie den Vorgang.<br><br>Probier mal einen Projektnamen oder <i>cmd</i>.`,'error')};
  w.body.querySelector('[data-r=ok]').onclick=ok;w.body.querySelector('[data-r=no]').onclick=()=>closeWin(w);w.body.querySelector('[data-r=br]').onclick=()=>{closeWin(w);openExplorer('arbeitsplatz')};
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')ok()});return w}
function openCmd(){const w=openWin('cmd',{title:'Eingabeaufforderung',icon:'exe',exe:'cmd.exe',w:Math.min(680,deskEl.clientWidth-30),h:400,x:180,y:70});if(w.body.childElementCount){w.body.querySelector('input').focus();return w}
  w.body.innerHTML=`<div class="cmd xs"><pre></pre><div class="cl"><span class="pr"></span><input spellcheck="false" autocomplete="off" aria-label="Befehl"></div></div>`;
  const out=w.body.querySelector('pre'),inp=w.body.querySelector('input'),pr=w.body.querySelector('.pr'),box=w.body.querySelector('.cmd');
  const docs=()=>Object.keys(DOCS).filter(k=>!DOCS[k].hidden||SET.restored.includes('todo'));
  const FS={'C:\\':{d:['Eigene Dateien','Programme'],f:[['autoexec.bat',AUTOEXEC.length]]},'C:\\Eigene Dateien':{d:['Eigene Bilder','Meine Projekte'],f:()=>docs().map(k=>[k,DOCS[k].t.length])},
    'C:\\Eigene Dateien\\Eigene Bilder':{d:[],f:()=>PICS.map(p=>[p.n,0])},'C:\\Eigene Dateien\\Meine Projekte':{d:[],f:()=>PR.map(p=>[p.id+'.url',60])},'C:\\Programme':{d:[],f:[['cmd.exe',389120],['explorer.exe',1048576],['msimn.exe',65536],['notepad.exe',69120],['taskmgr.exe',139264]]}};
  let cwd='C:\\Eigene Dateien',hist=[],hi=0;
  const say=s=>{out.textContent+=s+'\n';box.scrollTop=box.scrollHeight};
  const prompt=()=>{pr.textContent=cwd+'>'};
  const files=d=>typeof FS[d].f==='function'?FS[d].f():FS[d].f;
  const date=new Date().toLocaleDateString('de-DE');
  const CMDS={
    hilfe:()=>say(`Verfügbare Befehle:
  DIR          Zeigt den Inhalt des aktuellen Ordners an
  CD ordner    Wechselt den Ordner (CD .. geht eine Ebene hoch)
  TYPE datei   Zeigt den Inhalt einer Textdatei an
  START name   Öffnet ein Projekt, eine Datei oder ein Programm
  PROJEKTE     Listet alle Projekte auf
  KONTAKT      Öffnet das E-Mail-Programm
  WHOAMI       Zeigt den angemeldeten Benutzer an
  PING host    Prüft die Verbindung
  TREE         Zeigt die Ordnerstruktur an
  DATE, TIME   Datum und Uhrzeit
  VER          Versionsinfo
  COLOR        Ändert die Farben (z. B. COLOR 0A)
  CLS          Bildschirm löschen
  EXIT         Beendet die Eingabeaufforderung`),
    dir:()=>{const f=FS[cwd];say(` Datenträger in Laufwerk C: ist PORTFOLIO\n\n Verzeichnis von ${cwd}\n`);[...f.d.map(d=>`${date}  10:00    <DIR>          ${d}`),...files(cwd).map(([n,s])=>`${date}  10:00    ${String(s.toLocaleString('de-DE')).padStart(14)} ${n}`)].forEach(say);
      say(`${String(files(cwd).length).padStart(16)} Datei(en)\n${String(f.d.length).padStart(16)} Verzeichnis(se), 13.312.000.000 Bytes frei`)},
    cd:a=>{if(!a){say(cwd);return}if(a==='\\'){cwd='C:\\';return}if(a==='..'){if(cwd!=='C:\\')cwd=cwd.slice(0,cwd.lastIndexOf('\\'))||'C:\\';if(cwd==='C:')cwd='C:\\';return}
      const t=FS[cwd].d.find(d=>d.toLowerCase()===a.toLowerCase().replace(/"/g,''));if(t)cwd=(cwd.endsWith('\\')?cwd:cwd+'\\')+t;else if(FS[a])cwd=a;else say('Das System kann den angegebenen Pfad nicht finden.')},
    type:a=>{const n=(a||'').toLowerCase();if(!n){say('Die Syntax für den Befehl ist falsch.');return}const f=files(cwd).find(([x])=>x.toLowerCase()===n);
      if(!f){say('Das System kann die angegebene Datei nicht finden.');return}if(DOCS[f[0]])say(DOCS[f[0]].t);else if(f[0]==='autoexec.bat')say(AUTOEXEC);else if(f[0].endsWith('.url'))say(`[InternetShortcut]\nURL=${HOST}${f[0].replace('.url','')}`);else say('Diese Datei ist keine Textdatei.')},
    start:a=>{const f=resolveCmd(a||'');if(f){say('Wird gestartet...');f()}else say(`Das System kann "${a||''}" nicht finden.`)},
    projekte:()=>PR.forEach(p=>say(`  ${p.id.padEnd(13)}${p.a.padEnd(22)}${p.k}`))||say('\nÖffnen mit: START name'),
    kontakt:()=>{say('E-Mail-Programm wird geöffnet...');OPEN.mail()},
    whoami:()=>say('jonas-pc\\gast\n\nJonas ist gerade nicht am Rechner. Hinterlass ihm eine Nachricht: KONTAKT'),
    ping:a=>{const h=a||'jonas-pilling.de';say(`\nPing wird ausgeführt für ${h} mit 32 Bytes Daten:`);inp.disabled=true;let n=0;const ms=[];const t=setInterval(()=>{const v=Math.round(8+Math.random()*30);ms.push(v);say(`Antwort von ${h}: Bytes=32 Zeit=${v}ms TTL=64`);
      if(++n===4){clearInterval(t);say(`\nPing-Statistik für ${h}:\n    Pakete: Gesendet = 4, Empfangen = 4, Verloren = 0 (0% Verlust)\nCa. Zeitangaben in Millisek.:\n    Minimum = ${Math.min(...ms)}ms, Maximum = ${Math.max(...ms)}ms, Mittelwert = ${Math.round(ms.reduce((a,b)=>a+b)/4)}ms\n`);inp.disabled=false;inp.focus()}},600)},
    tree:()=>say(`C:\\\n├───Eigene Dateien\n│   ├───Eigene Bilder\n│   └───Meine Projekte\n│       ${PR.map(p=>p.n).join('\n│       ')}\n└───Programme`),
    date:()=>say('Aktuelles Datum: '+new Date().toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'})),
    time:()=>say('Aktuelle Zeit: '+new Date().toLocaleTimeString('de-DE')),
    ver:()=>say('\nPortfolio XP [Version 2026.12]\n(C) Copyright 2026 Jonas Pilling\n'),
    color:a=>{const c={'0':'#000','1':'#000080','2':'#008000','3':'#008080','4':'#800000','5':'#800080','6':'#808000','7':'#c0c0c0','8':'#808080','9':'#0000ff',a:'#00ff00',b:'#00ffff',c:'#ff0000',d:'#ff00ff',e:'#ffff00',f:'#fff'},s=(a||'07').toLowerCase();
      if(s.length!==2||!c[s[0]]||!c[s[1]]||s[0]===s[1]){say('Ungültige Farbangabe. Beispiel: COLOR 0A');return}box.style.background=c[s[0]];box.style.color=c[s[1]]},
    cls:()=>{out.textContent=''},exit:()=>closeWin(w),echo:a=>say(a||'ECHO ist eingeschaltet (ON).'),
    sudo:()=>say('Netter Versuch. Hier ist jeder Gast, auch du.'),hallo:()=>say('Hallo! Tipp: HILFE zeigt alle Befehle.')};
  CMDS.help=CMDS.hilfe;CMDS['?']=CMDS.hilfe;CMDS.ls=CMDS.dir;CMDS.cat=CMDS.type;CMDS.clear=CMDS.cls;CMDS.open=CMDS.start;CMDS.mail=CMDS.kontakt;CMDS['cd..']=()=>CMDS.cd('..');CMDS['cd\\']=()=>CMDS.cd('\\');CMDS.hello=CMDS.hallo;
  say('Portfolio XP [Version 2026.12]\n(C) Copyright 2026 Jonas Pilling\n\nGib HILFE ein, um alle Befehle zu sehen.\n');prompt();
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowUp'){e.preventDefault();if(hi>0){hi--;inp.value=hist[hi]}return}if(e.key==='ArrowDown'){e.preventDefault();if(hi<hist.length){hi++;inp.value=hist[hi]||''}return}
    if(e.key==='Tab'){e.preventDefault();const [c,...r]=inp.value.split(' '),a=r.join(' ').toLowerCase();if(!r.length)return;const all=[...FS[cwd].d,...files(cwd).map(f=>f[0])].filter(x=>x.toLowerCase().startsWith(a));if(all.length===1)inp.value=c+' '+all[0];return}
    if(e.key!=='Enter')return;const line=inp.value;inp.value='';say(cwd+'>'+line);if(line.trim()){hist.push(line);hi=hist.length}
    const m=line.trim().match(/^(\S+)\s*(.*)$/);if(m){const c=m[1].toLowerCase(),a=m[2].trim();
      if(CMDS[c])CMDS[c](a);else if(/^[a-z]:$/i.test(c))say(c.toUpperCase()==='C:'?'':'Das Gerät ist nicht bereit.');
      else{const f=resolveCmd(line.trim());if(f&&!/\s/.test(line.trim())){say('Wird gestartet...');f()}else say(`Der Befehl "${m[1]}" ist entweder falsch geschrieben oder\nkonnte nicht gefunden werden.`)}}
    say('');prompt()});
  box.addEventListener('click',()=>{if(!getSelection().toString())inp.focus()});
  setTimeout(()=>inp.focus(),30);return w}

/* ---------- Hilfe ---------- */
const HELP={
  start:['Erste Schritte',`<h2>Willkommen bei Portfolio XP</h2><p>Das ist mein Portfolio, gebaut wie ein Computer von 2001. Alles, was du siehst, ist echtes HTML, CSS und JavaScript, ohne Framework.</p>
    <p><a href="#" data-h="tour">Rundgang starten</a>: in sechs Schritten durch das Wichtigste.</p>
    <h3>So geht's</h3><ul><li><b>Doppelklick</b> auf ein Symbol öffnet es, ein Klick markiert es.</li><li>Alle Projekte laufen im <b>Browser</b> (Symbol „Internet“). Die Links-Leiste springt direkt zu jedem Projekt.</li><li>Fenster lassen sich an der Titelleiste verschieben und an der Ecke rechts unten größer ziehen.</li><li><b>Rechtsklick</b> funktioniert fast überall.</li></ul>`],
  projekte:['Projekte ansehen',`<h2>Projekte ansehen</h2><ul>${PR.map(p=>`<li><a href="#" data-h="p:${p.id}">${esc(p.n)}</a>: ${esc(p.a)}</li>`).join('')}</ul><p>Links im Browser zeigt die Projektinfo Rolle, Technik und Zahlen. Über <b>Ansicht › Projektinfo</b> blendest du sie ein oder aus. Mit <b>Ansicht › Quelltext anzeigen</b> siehst du den echten Code der Demo.</p>`],
  details:['Versteckte Details',`<h2>Versteckte Details</h2><p>Vieles hier lässt sich benutzen und hat etwas mit mir zu tun:</p><ul>
    <li><b>Doppelklick auf die Uhr:</b> Der Kalender zeigt meine Bahnfahrten 2026 aus Bordbistro.</li><li><b>Papierkorb:</b> Dort liegt die alte Version dieser Seite. Wiederherstellen lohnt sich.</li>
    <li><b>Start › Ausführen › cmd:</b> Eine Eingabeaufforderung mit DIR, TYPE, START und mehr.</li><li><b>Systemsteuerung › Software:</b> Alle Werkzeuge, mit denen ich arbeite. Versuch mal, Figma zu entfernen.</li>
    <li><b>Eigene Bilder:</b> Fotos aus Terrace und Klebekunst, jedes auch als Desktophintergrund.</li><li><b>Task-Manager</b> (Rechtsklick auf die Taskleiste): Beende ruhig mal explorer.exe.</li>
    <li><b>Benutzerkonten:</b> Bild ändern, erscheint im Startmenü und beim Anmelden.</li><li><b>Bildschirmschoner:</b> Nach ein paar Minuten ohne Eingabe. Einstellbar unter Anzeige.</li></ul>`],
  keys:['Tastenkombinationen',`<h2>Tastenkombinationen</h2><ul><li><kbd>Strg</kbd>+<kbd>Esc</kbd> Startmenü öffnen</li><li><kbd>Strg</kbd>+<kbd>Umschalt</kbd>+<kbd>Esc</kbd> Task-Manager</li><li><kbd>F1</kbd> Hilfe</li><li><kbd>F2</kbd> Desktop-Symbol umbenennen</li><li><kbd>Entf</kbd> Symbol in den Papierkorb</li><li><kbd>Esc</kbd> Menü oder Dialog schließen</li><li>Pfeiltasten in Menüs, auf dem Desktop und in Ordnern</li></ul>`],
  links:['Direktlinks',`<h2>Direktlinks</h2><p>Jedes Projekt hat eine eigene Adresse, z.&nbsp;B. <i>index.html#bordbistro</i> oder <i>index.html#terrace/1</i> für die zweite Ansicht. Damit landet man ohne Anmeldung direkt im Projekt.</p><p>Auch Programme lassen sich direkt öffnen: <i>#cmd</i>, <i>#bilder</i>, <i>#systemsteuerung</i>, <i>#lebenslauf</i>.</p>`],
  druck:['Drucken',`<h2>Lebenslauf drucken</h2><p>Über <b>Start › Lebenslauf drucken</b> öffnet sich der Druckdialog deines Browsers mit einem schlichten, druckfertigen Lebenslauf. Mit „Als PDF speichern“ bekommst du ihn als Datei.</p>`],
  privacy:['Datenschutz',`<h2>Datenschutz</h2><p>Keine Cookies, kein Tracking. Einstellungen bleiben lokal in deinem Browser. Das Kontaktformular läuft über FormSubmit.</p>`],
  kontakt:['Kontakt',`<h2>Kontakt</h2><p>Ich suche eine Werkstudentenstelle, in der Gestaltung und Code zusammengehören.</p><p><a href="#" data-h="mail">Nachricht an Jonas schreiben</a> · <a href="#" data-h="abook">Visitenkarte</a></p>`]};
function openHelp(topic='start'){const w=openWin('help',{title:'Hilfe- und Supportcenter',icon:'help',exe:'helpctr.exe',w:Math.min(720,deskEl.clientWidth-30),h:Math.min(520,deskEl.clientHeight-30),x:200,y:40});
  if(!w.body.childElementCount){w.body.innerHTML=`<div class="help"><header>${IC.help}Hilfe- und Supportcenter<span style="margin-left:auto;font:11px Tahoma;opacity:.9">Portfolio XP</span></header><div class="hbody"><nav class="xs">${Object.entries(HELP).map(([k,h])=>`<button data-t="${k}">${IC[k==='details'?'star':k==='kontakt'?'mail':'help']}${h[0]}</button>`).join('')}</nav><div class="hc xs"></div></div></div>`;
    w.body.addEventListener('click',e=>{const t=e.target.closest('[data-t]');if(t)w.show(t.dataset.t);const h=e.target.closest('[data-h]')?.dataset.h;if(!h)return;e.preventDefault();if(h.startsWith('p:'))openBrowser(h.slice(2));else OPEN[h]()});
    w.show=k=>{w.body.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===k));w.body.querySelector('.hc').innerHTML=HELP[k][1]}}
  w.show(HELP[topic]?topic:'start');return w}
function openWinver(){const w=openWin('winver',{title:'Info über Portfolio XP',icon:'flag',w:420,dialog:true});if(w.body.childElementCount)return w;
  w.body.innerHTML=`<div class="winver"><div class="wvtop"><span class="wordmark"><span class="flag">${IC.flag}</span>Portfolio<sup>xp</sup></span></div><div class="dlg"><p>Portfolio XP<br>Version 2026.12 (Build 1337)<br>Copyright © 2026 Jonas Pilling</p><p>Gebaut ohne Framework: HTML, CSS und JavaScript. Alle Symbole selbst als SVG gezeichnet, alle Klänge live mit WebAudio erzeugt.</p><p>Dieses Produkt ist lizenziert für:<br><b>Gast</b><br>Hochschule München, Informatik und Design</p><div class="btns r"><button class="xpbtn def">OK</button></div></div></div>`;
  w.body.querySelector('.xpbtn').onclick=()=>closeWin(w);w.body.querySelector('.xpbtn').focus();return w}

/* ---------- Programme registrieren ---------- */
Object.assign(OPEN,{browser:()=>openBrowser(SET.home),projekte:()=>openExplorer('projekte'),dokumente:()=>openExplorer('dokumente'),bilder:()=>openExplorer('bilder'),arbeitsplatz:()=>openExplorer('arbeitsplatz'),netz:()=>openExplorer('netz'),c:()=>openExplorer('c'),
  ueber:()=>openDoc('ueber_mich.txt'),notepad:()=>openDoc('ueber_mich.txt'),editor:()=>openNotepad(),mail:o=>openMail(o),bin:openBin,sysinfo:openSysinfo,help:openHelp,run:openRun,control:openControl,systemsteuerung:openControl,
  display:openDisplay,sound:openSound,datetime:openDateTime,users:openUsers,software:openSoftware,taskmgr:openTaskmgr,search:openSearch,suchen:openSearch,cmd:openCmd,abook:openABook,inet:openInet,netstat:openNet,print:openPrint,
  winver:openWinver,props:openProps,viewer:openViewer,lebenslauf:()=>openBrowser('lebenslauf'),ig:()=>window.open(IG,'_blank','noopener')});

/* ---------- Start ---------- */
applyWall();renderIcons();renderPics();
function openDeep(deep,view){
  if(deep==='desktop'){}else if(deep==='start')openStart();else if(deep==='shutdown')shutDialog(false);else if(LOC[deep])openExplorer(deep);
  else if(PR.some(p=>p.id===deep)||PAGES[deep])openBrowser(deep,subIdx(deep,view));else if(OPEN[deep]&&deep!=='ig')OPEN[deep]();else openBrowser('home')}
const parseHash=()=>decodeURIComponent(location.hash.slice(1)).split('/');
{const [deep,deepView]=parseHash();
/* Nach jedem Laden zuerst die Anmeldung; ein Link wie #terrace öffnet sich danach */
if(deep)pendingDeep=[deep,deepView];
if(sessionStorage.getItem('xpBooted'))showWelcome();else{try{sessionStorage.setItem('xpBooted','1')}catch(e){}doBoot()}
document.documentElement.classList.remove('pre')}
/* Von Hand geänderte Adresse (#terrace, #cmd ...) öffnet das Passende */
addEventListener('hashchange',()=>{const [deep,view]=parseHash();if(!deep)return;if(!booted){pendingDeep=[deep,view];return}openDeep(deep,view)});
