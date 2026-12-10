/* Inhalte des Portfolios: Projekte, Werkzeuge, Bilder, Texte */
const MAIL='jonas.pilling04@gmail.com',IG='https://www.instagram.com/jonas.267/',HOST='http://www.jonas-pilling.de/';
/* Kontaktformular: FormSubmit (statische Seite, kein eigener Server). Nach der ersten Bestätigung kann hier der zufällige Code statt der Adresse stehen. */
const MAIL_ENDPOINT='https://formsubmit.co/ajax/'+MAIL;

/* Plakate nach Serien. Jede Serie ist eine Unterseite des Projekts Plakate (#plakate/1, /2, ...).
   posters: [Datei in images/poster, Name in Eigene Bilder, Beschriftung, optional Video] */
const SERIES=[
{id:'haunstetten',n:'TSV Haunstetten',k:'Badminton, zwei Spieltage',
 s:'Zwei Plakate für die Badminton-Abteilung des TSV Haunstetten: das Derby gegen den TV Augsburg und der Spieltag, an dem es um die Meisterschaft geht.',
 f:[['Plakate','2'],['Verein','TSV Haunstetten, Badminton']],
 posters:[['derby','Plakat Derby TSV Haunstetten.jpg','Plakat: Derby, TSV Haunstetten gegen TV Augsburg, Badminton'],
  ['meisterschaft','Plakat Meisterschaft TSV Haunstetten.jpg','Plakat: Spiel um die Meisterschaft, TSV Haunstetten, Badminton, 11.04.26']]},
{id:'eintracht',n:'Eintracht Frankfurt',k:'Heimspiel in 3D, Frankfurt in Schwarzweiß',
 s:'Zwei Plakate rund um Eintracht Frankfurt. Das Heimspiel-Plakat gegen den FC Augsburg zeigt Frankfurt als 3D-Szene mit dem Waldstadion vorne, und es bewegt sich: Es gibt es auch als Animation von 10 Sekunden. „Schöne Stadt am Main“ bringt Skyline, Adler und Waldstadion auf reines Schwarzweiß, gemacht für den Druck.',
 f:[['Plakate','2'],['Animation','10 Sekunden']],
 posters:[['heimspiel','Plakat Heimspiel SGE FCA.jpg','Plakat: Heimspiel Eintracht Frankfurt gegen FC Augsburg im Waldstadion, 3D-Szene, als Animation','heimspiel.mp4'],
  ['frankfurt','Plakat Frankfurt Schöne Stadt am Main.jpg','Plakat: Frankfurt, schöne Stadt am Main. Skyline, Adler und Waldstadion in Schwarzweiß']]},
{id:'typo',n:'Typo-Projekt',k:'Geschwärzte Einsatzberichte',
 s:'Drei Typografie-Plakate über zensierte Einsatzberichte aus dem Irakkrieg. Wo der Bericht von zivilen Opfern spricht, ist er geschwärzt. Darüber hängt die offizielle Stellungnahme.',
 f:[['Plakate','3'],['Orte','Bagdad, Fallujah'],['Zeitraum','2006 bis 2007']],
 posters:[['typo-1','Typo-Plakat 1 Route Irish.jpg','Typografie-Plakat 1 von 3: Einsatzbericht Route Irish, Bagdad 2006'],['typo-2','Typo-Plakat 2 Fallujah.jpg','Typografie-Plakat 2 von 3: Einsatzbericht Fallujah 2007'],['typo-3','Typo-Plakat 3 Bagdad.jpg','Typografie-Plakat 3 von 3: Einsatzbericht Bagdad 2007']]}
];

const PR=[
{id:'bordbistro',n:'Bordbistro',a:'Datenvisualisierung',ic:'map',k:'Uni-Projekt, Information Design',
 s:'Mein Bahnjahr 2026 als Halbton-Karte: 16 Fernzugfahrten aus meiner DB-Reisehistorie, nachgezeichnet auf dem echten Gleisnetz. Klick auf einen großen Bahnhof, dann bist du mitten in der Stadt.',
 v:[['Fahrt','demos/bordbistro/index.html'],['Karte','demos/bordbistro/karte.html#karte']],
 f:[['Fahrten','16'],['Strecke','6.900 km'],['Bahnhöfe','43']],m:[['Rolle','Konzept, Gestaltung, Code'],['Technik','Svelte 5, Vite, MapLibre GL, Canvas']]},
{id:'klebekunst',n:'Klebekunst',a:'E-Commerce',ic:'shirt',k:'Eigene Marke und Webshop',
 s:'Meine Marke für Sticker und Shirts. Den Shop mit Drops, Warenkorb, Gutscheinen und PayPal habe ich selbst programmiert. Hier im Demo-Modus: Bestellt wird nichts.',
 v:[['Start','demos/klebekunst/index.html'],['Shop','demos/klebekunst/shop.html']],
 f:[['Drops','4 bis 5'],['Letzter Drop','≈ 500 Shirts']],m:[['Rolle','Marke, Shop, Abwicklung'],['Technik','PHP, Vanilla JS, PayPal']]},
{id:'cargarantie',n:'Cargarantie',a:'Machine Learning',ic:'tree',k:'Uni-Teamprojekt mit Cargarantie',
 s:'Ein Prüfwerkzeug, das unter Hunderttausenden Garantieschäden die verdächtigen findet. Mein Teil im Team: der Decision Tree und dieses Dashboard. Alle Fälle hier sind ausgedacht.',
 v:[['Dashboard','demos/cargarantie/index.html']],
 f:[['Positionen','603.391'],['Fehlalarme','8 → 3 von 15']],m:[['Rolle','Decision Tree, Dashboard'],['Technik','Python, Vanilla JS']]},
{id:'terrace',n:'Terrace',a:'Webentwicklung',ic:'stadium',k:'Uni-Projekt, läuft weiter',
 s:'Ein Atlas meiner Stadionbesuche. Jedes Stadion ist ein Pin auf der Karte, mit Block, Kapazität und meiner Wertung. Filter und Dunkelmodus inklusive.',
 v:[['Karte','demos/terrace/index.html'],['Stadion','demos/terrace/items/veltins-arena.html']],
 f:[['Stadien','12'],['Versionen','2']],m:[['Rolle','Konzept, Gestaltung, Code'],['Technik','Next.js, React, Leaflet']]},
{id:'plakate',n:'Plakate',a:'Grafikdesign',ic:'poster',k:'Plakate und Typografie',
 s:'Sieben Plakate in drei Serien: zwei für die Badminton-Abteilung des TSV Haunstetten, zwei rund um Eintracht Frankfurt, eins davon animiert, und drei Typografie-Plakate über zensierte Einsatzberichte.',v:[],sub:SERIES,f:[['Plakate','7'],['Serien','3'],['Animation','1']],m:[['Werkzeuge','Illustrator, Photoshop, InDesign, Blender']]}
];
const tech=p=>(p.m.find(x=>x[0]==='Technik'||x[0]==='Werkzeuge')||['',''])[1];
const role=p=>(p.m.find(x=>x[0]==='Rolle')||['','–'])[1];
const thumbUrl=p=>'xp/thumbs/'+p.id+'.jpg';

/* Werkzeuge, wie sie unter „Software“ in der Systemsteuerung stehen */
const TOOLS=[
 {n:'Figma',c:'design',d:'Konzept, Wireframes und Layouts.',u:'Fast jedes Projekt',why:'Meistens fange ich in Figma an. Ohne Figma beginnt hier kein Projekt.'},
 {n:'Adobe Photoshop',c:'design',d:'Bildbearbeitung, Plakate und Layouts.',u:'Plakate'},
 {n:'Adobe Illustrator',c:'design',d:'Plakate, Layouts und Abbildungen.',u:'Plakate, Abbildungen'},
 {n:'Adobe InDesign',c:'design',d:'Layouts für Druck und Bildschirm.',u:'Plakate, Layouts'},
 {n:'Adobe Premiere Pro',c:'video',d:'Videoschnitt, unter anderem Aftermovies von Reisen.',u:'Videoproduktion'},
 {n:'Adobe After Effects',c:'video',d:'Effekte und Animationen im Video.',u:'Videoproduktion'},
 {n:'Blender',c:'3d',d:'3D-Elemente für Videos und Plakate.',u:'Videoproduktion, Plakat Heimspiel'},
 {n:'Microsoft Office',c:'office',d:'Dokumente, Tabellen, Präsentationen.',u:'Studium'},
 {n:'HTML und CSS',c:'code',d:'Websites von der Idee bis zur Umsetzung.',u:'Alle Webprojekte',lvl:'Sicher'},
 {n:'JavaScript',c:'code',d:'Interaktion, Shop-Logik, Dashboards. Auch diese Seite ist reines JavaScript ohne Framework.',u:'Klebekunst, Cargarantie, diese Seite'},
 {n:'Python',c:'code',d:'Datenaufbereitung und der Decision Tree.',u:'Cargarantie',lvl:'Grundkenntnisse'},
 {n:'PHP',c:'code',d:'Shop-Backend mit Warenkorb, Gutscheinen und PayPal.',u:'Klebekunst'},
 {n:'Svelte 5 und Vite',c:'code',d:'Interaktive Karte mit Zeitleiste.',u:'Bordbistro'},
 {n:'Next.js und React',c:'code',d:'App mit eigener API und Karte.',u:'Terrace'},
 {n:'Leaflet und MapLibre GL',c:'code',d:'Karten im Browser.',u:'Terrace, Bordbistro'}
];

/* Bahnfahrten 2026 aus Bordbistro, im Kalender markiert */
const TRIPS=[['2026-02-14','Frankfurt → Köln',221],['2026-02-15','Köln → Frankfurt',180],['2026-05-01','Frankfurt → Berlin',536],['2026-05-03','Berlin → Frankfurt',536],
 ['2026-06-10','München → Frankfurt',397],['2026-06-22','Frankfurt → München',397],['2026-06-26','München → Frankfurt',397],['2026-08-10','Frankfurt → Augsburg',358],
 ['2026-08-13','München → Frankfurt',397],['2026-09-17','Frankfurt → München',420],['2026-09-29','Bamberg → München',233],['2026-10-16','München → Innsbruck',171],
 ['2026-11-09','Frankfurt → München',418],['2026-11-16','Frankfurt → München',418],['2026-11-20','München → Lille',928],['2026-11-24','Lille → München',928]];

/* Eigene Bilder: Fotos und Motive aus den Projekten */
const STADIUMS=[['waldstadion','Waldstadion Frankfurt','jpeg'],['veltins-arena','Veltins-Arena Gelsenkirchen','jpeg'],['allianz-arena','Allianz Arena München','jpeg'],['olympiastadion-berlin','Olympiastadion Berlin','jpeg'],
 ['mewa-arena-mainz','MEWA Arena Mainz','jpg'],['wwk-arena','WWK-Arena Augsburg','jpeg'],['tivoli','Tivoli Stadion Innsbruck','jpeg'],['stadion-boellenfalltor','Stadion am Böllenfalltor','jpg'],
 ['alfred-kunze-sportpark','Alfred-Kunze-Sportpark','jpg'],['andreas-wimmer-arena','Andreas Wimmer Arena','jpg'],['hans-ludwig-stadion','Hans-Ludwig-Stadion','jpeg'],['sportpark-höhenberg','Sportpark Höhenberg','jpg']];
const PICS=[
 ...SERIES.flatMap((sr,k)=>sr.posters.map(([id,n,c,vid])=>({n,src:'images/poster/'+id+'.jpg',g:'Plakate',c,p:'plakate',sr:k,...(vid?{vid:'images/poster/'+vid}:{})}))),
 {n:'Shirt-Drop.jpg',src:'xp/img/shirt-drop.jpg',g:'Klebekunst',c:'Klebekunst: Shirt-Drop mit Rückenprint',p:'klebekunst'},
 {n:'Sticker Rebelling Kids.jpg',src:'xp/img/sticker-rebelling-kids.jpg',g:'Klebekunst',c:'Klebekunst: Sticker „Rebelling Kids“, Drop 1',p:'klebekunst'},
 {n:'Sticker Waldstadion.png',src:'demos/klebekunst/images/sticker1.png',g:'Klebekunst',c:'Klebekunst: Sticker „Waldstadion“',p:'klebekunst',v:1},
 {n:'Sticker Schwenker.png',src:'demos/klebekunst/images/sticker3.png',g:'Klebekunst',c:'Klebekunst: Sticker „Schwenker“',p:'klebekunst',v:1},
 {n:'Entscheidungsbaum.svg',src:'xp/img/entscheidungsbaum.svg',g:'Cargarantie',c:'Cargarantie: Entscheidungsbaum der Prüfregeln',p:'cargarantie'},
 {n:'Skizze Übersicht.jpg',src:'xp/img/terrace-skizze.jpg',g:'Terrace',c:'Terrace: Skizze der Übersicht, von Hand',p:'terrace'},
 ...STADIUMS.map(([slug,name,ext])=>({n:name+'.'+ext.replace('jpeg','jpg'),src:`demos/terrace/images/${slug}.${ext}`,g:'Terrace: Stadien',c:'Terrace: '+name,p:'terrace',src2:`demos/terrace/items/${slug}.html`}))
];

const WELCOME_TXT=`HALLO!
======

Ich bin Jonas, studiere Informatik und Design an der
Hochschule München und baue Websites, schneide Videos
und mache Grafik.

Dieses Portfolio ist ein Windows-XP-Desktop, so wie
man 2001 einen Rechner gestartet hat. Alles darauf
lässt sich anklicken.


SO GEHT'S
---------
* Doppelklick auf ein Symbol auf dem Desktop öffnet
  das Projekt. Die Projekte laufen echt im Browser:
  Bordbistro, Klebekunst, Cargarantie, Terrace.
* Die Plakate findest du unter "Plakate" und in
  "Eigene Bilder".
* Mehr zu mir: "Über mich" und der Lebenslauf.
* Über das Startmenü unten links kommst du überall hin.


WAS ICH SUCHE
-------------
Eine Werkstudentenstelle, in der Gestaltung und Code
zusammengehören.

Schreib mir: jonas.pilling04@gmail.com
Instagram:   @jonas.267


Viel Spaß beim Stöbern!
`;
const WELCOME_MOBILE=`HALLO!
======

Ich bin Jonas, studiere
Informatik und Design an der
Hochschule München.

Tippe auf ein Symbol, um es
zu öffnen:

* Bordbistro, Klebekunst,
  Cargarantie, Terrace sind
  meine Projekte. Sie laufen
  echt im Browser.
* Plakate: meine Grafik.
* Über mich: Lebenslauf.

Mit dem X oben rechts schließt
du ein Fenster und kommst
zurück zu den Symbolen.

Ich suche eine Werkstudenten-
stelle, in der Gestaltung und
Code zusammengehören.

jonas.pilling04@gmail.com
`;
const ABOUT_TXT=`ÜBER MICH
=========

Jonas Pilling
Informatik und Design, Hochschule München

Ich baue Websites, schneide Videos und mache Grafik.
Meistens fange ich in Figma an und höre erst auf,
wenn es im Browser oder im Schnitt läuft.


WERDEGANG
---------
Seit WS 2025           Informatik und Design
                       Hochschule München, 3. Semester
Okt 2024 – Sep 2025    Studentische Aushilfe, Aldi Süd
                       12 Stunden pro Woche neben dem Studium
WS 2023 – SS 2025      Geographie, Goethe-Universität Frankfurt
2014 – 2023            Abitur, Adolf-Reichwein-Schule, Neu-Anspach


SCHWERPUNKTE
------------
* Websites und Webdesign
  Von der Idee über Figma bis zur Umsetzung.
* Videoproduktion
  Premiere Pro, After Effects, 3D-Elemente in Blender.
* Grafikdesign
  Plakate, Layouts und Abbildungen in Illustrator,
  Photoshop und InDesign.


WERKZEUGE
---------
Figma, Photoshop, Illustrator, InDesign, Premiere Pro,
After Effects, Blender, MS Office
HTML, CSS (sicher) · Python (Grundkenntnisse)


SPRACHEN
--------
Deutsch (Muttersprache), Englisch (fließend)


INTERESSEN
----------
Fußball, Tennis, Fitness, Skifahren
`;
const PROJ_TXT=`MEINE PROJEKTE
==============
`+PR.map(p=>`
${p.n.toUpperCase()} – ${p.a}
${'-'.repeat(p.n.length+p.a.length+3)}
${p.s}
${[...p.f,...p.m].map(([k,v])=>`  ${(k+':').padEnd(14)}${v}`).join('\n')}
  Adresse:      ${HOST}${p.id}
`).join('');
const TODO_TXT=`TODO Bewerbung
==============

[x] Portfolio bauen
[x] Portfolio im Stil von 2001 umbauen
[x] Projekte als echte Demos einbetten
[x] Kontaktformular, das wirklich ankommt
[ ] Werkstudentenstelle finden, in der Gestaltung
    und Code zusammengehören

    -> Start > E-Mail
    -> oder direkt: ${MAIL}
`;
const KONTAKT_TXT=`KONTAKT
=======

E-Mail:     ${MAIL}
Instagram:  @jonas.267

Ich suche eine Werkstudentenstelle, in der Gestaltung
und Code zusammengehören.

Am schnellsten geht's über Start > E-Mail.
`;
const DOCS={
 'willkommen.txt':{t:WELCOME_TXT,ic:'txt'},
 'ueber_mich.txt':{t:ABOUT_TXT,ic:'txt'},
 'projekte.txt':{t:PROJ_TXT,ic:'txt'},
 'kontakt.txt':{t:KONTAKT_TXT,ic:'txt'},
 'todo_bewerbung.txt':{t:TODO_TXT,ic:'txt',hidden:true}
};
