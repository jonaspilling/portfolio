import{l as D,n as g,a as H}from"./stories-D64aL8Ye.js";/* empty css                 *//* empty css            */import"./k-fahrt-CmJ8TZM2.js";import"./cursor-BLz8xHjq.js";import"./k-common-B-JqP-aB.js";const c=document.getElementById("intro"),L=document.getElementById("instage"),P=document.getElementById("inbars"),k=matchMedia("(prefers-reduced-motion: reduce)").matches,[v,m]=await Promise.all([D(),fetch("data/fahrt.json").then(e=>e.json()).catch(()=>null)]),I=v.trips.reduce((e,t)=>e+t.km,0),A=v.trips.length,l=[...v.trips].sort((e,t)=>t.km-e.km)[0],x=m?m.stops.length:14,F=g(l.p.start).replace(/ (Hbf|Europe)$/,""),w=g(l.p.ziel).replace(/ (Hbf|Europe)$/,""),p=(e,t=0,n=90)=>e.map((i,s)=>`<span class="ln"><span style="--d:${t+s*n}ms">${i}</span></span>`).join(""),r=[{dur:3200,html:()=>`<div class="in-scene">
      <p class="in-kick fade-in">Ein Bahnjahr in Punkten</p>
      <h1 class="in-big">${p(["Bordbistro"],150)}</h1>
      <p class="in-tx fade-in" style="--d:700ms">Meine Zugfahrten 2026. Als eine einzige Fahrt erzählt.</p>
    </div>`},{dur:4200,html:()=>`<div class="in-scene">
      <p class="in-kick fade-in">Mein Jahr 2026</p>
      <p class="in-big"><span class="ln"><span><b class="cnt" data-to="${Math.round(I)}">0</b><small>km</small></span></span></p>
      <p class="in-tx fade-in" style="--d:500ms">bin ich dieses Jahr Fernzug gefahren. In ${A} Fahrten. Das ist weiter als von Frankfurt nach New York.</p>
    </div>`,on:e=>T(e.querySelector(".cnt"))},{dur:5200,html:()=>{const e=m?m.stops:[],t=e.length&&e[e.length-1].s||1,n=e.map((i,s)=>`<b style="left:${(i.s??s/Math.max(1,e.length-1)*t)/t*100}%"></b>`).join("");return`<div class="in-scene">
      <p class="in-kick fade-in">Gleich steigst du ein</p>
      <h2 class="in-big">${p([`${F} <span class="g">→</span> ${w}`],100)}</h2>
      <p class="in-tx fade-in" style="--d:450ms">Meine längste Fahrt dieses Jahr: ${H(l.km)} km und ${x} Halte. Du fährst einfach mit, auf den echten Gleisen.</p>
      <div class="in-route fade-in" style="--d:350ms"><div class="rl"></div><div class="rf"></div>${n}<span class="lbl" style="left:0">${F}</span><span class="lbl" style="right:0">${w}</span></div>
    </div>`}},{dur:4600,html:()=>`<div class="in-scene">
      <p class="in-kick fade-in">An jedem Halt</p>
      <h2 class="in-big">${p(["Eine Zahl",'<span class="g">aus meinem Jahr.</span>'],100,120)}</h2>
      <p class="in-tx fade-in" style="--d:600ms">An jedem Halt gibt es eine Zahl zu meinem Jahr. Zwischen den Halten fliegt die Kamera hoch und zeigt dir die Strecke.</p>
    </div>`},{dur:6e3,html:()=>`<div class="in-scene">
      <p class="in-kick fade-in">So ist die Seite aufgebaut</p>
      <div class="in-tabs fade-in" style="--d:150ms"><span data-k="0">Fahrt</span><span data-k="1">Karte</span></div>
      <div class="in-cols fade-in" style="--d:300ms">
        <div class="in-col" data-k="0"><span class="mono">1 · Hier geht’s los</span><h3>Fahrt</h3><p>Du fährst Halt für Halt mit. Weiter geht’s mit dem Knopf oder der Leertaste. Über die Punkte unten springst du.</p></div>
        <div class="in-col" data-k="1"><span class="mono">2 · Alles auf einen Blick</span><h3>Karte</h3><p>Alle ${A} Fahrten auf einer Karte. Klick auf einen großen Bahnhof, dann bist du mitten in der Stadt und kannst mitfahren.</p></div>
      </div>
    </div>`,on:e=>j(e)},{dur:0,html:()=>`<div class="in-scene">
      <p class="in-kick fade-in">${g(l.p.start)} · ${l.p.abfahrt||""} Uhr</p>
      <h2 class="in-big">${p(["Gleis frei.",'<span class="g">Bitte einsteigen.</span>'],100,140)}</h2>
      <button type="button" class="in-go fade-in" style="--d:500ms" id="ingo">Los geht's ▸</button>
    </div>`,on:e=>e.querySelector("#ingo").addEventListener("click",t=>{t.stopPropagation(),u()})}];P.innerHTML=r.map(()=>"<i></i>").join("");const f=[...P.children];let a=-1,S=0,y=0,d=[];function b(e){d.forEach(clearTimeout),d=[],a=e,L.innerHTML=r[e].html(),c.classList.remove("flip"),c.offsetWidth,r[e].on&&r[e].on(L),f.forEach((t,n)=>t.style.setProperty("--p",n<e?1:0)),S=performance.now()}function M(e){if(y=requestAnimationFrame(M),a<0)return;const t=r[a].dur;if(!t){f[a].style.setProperty("--p",1);return}const n=Math.min(1,(e-S)/t);f[a].style.setProperty("--p",n),n>=1&&!k&&E()}const E=()=>a<r.length-1?b(a+1):u(),K=()=>a>0&&b(a-1);let h=!1;function u(){h||(h=!0,cancelAnimationFrame(y),d.forEach(clearTimeout),c.classList.add("out"),document.body.classList.remove("intro-on"),setTimeout(()=>{c.hidden=!0},k?0:950),removeEventListener("keydown",B,!0))}function B(e){h||(e.key==="Escape"?(e.preventDefault(),e.stopImmediatePropagation(),u()):e.key===" "||e.key==="ArrowRight"||e.key==="Enter"?(e.preventDefault(),e.stopImmediatePropagation(),E()):e.key==="ArrowLeft"&&(e.preventDefault(),e.stopImmediatePropagation(),K()))}addEventListener("keydown",B,!0);c.addEventListener("click",e=>{e.target.closest("button")||E()});document.getElementById("inskip").addEventListener("click",e=>{e.stopPropagation(),u()});function T(e){const t=+e.dataset.to,n=performance.now(),i=k?0:1800,s=o=>{const $=i?Math.min(1,(o-n)/i):1,q=1-(1-$)**3;e.textContent=H(t*q),$<1&&!h&&requestAnimationFrame(s)};requestAnimationFrame(s)}function j(e){const t=e.querySelectorAll(".in-tabs span"),n=e.querySelectorAll(".in-col"),i=s=>{t.forEach(o=>o.classList.toggle("on",+o.dataset.k===s)),n.forEach(o=>o.classList.toggle("on",+o.dataset.k===s))};[0,1].forEach(s=>d.push(setTimeout(()=>i(s),500+s*2400))),d.push(setTimeout(()=>n.forEach(s=>s.classList.add("on")),500+2*2400))}b(0);y=requestAnimationFrame(M);
