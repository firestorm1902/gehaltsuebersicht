// Kleidungs-Katalog: Typen, Farben, Zeichnungen und Demo-Produktpässe
"use strict";
// n Name · c Kategorie · w Wärme · f Förmlichkeit (1 Sport … 4 festlich) · p Richtwert gebraucht in Euro
const TYPES = {
  tee:       {n:"T-Shirt",        c:"top",    w:1,   f:2,   p:8},
  tank:      {n:"Top",            c:"top",    w:.5,  f:1.9, p:7},
  longsleeve:{n:"Longsleeve",     c:"top",    w:1.6, f:2.1, p:10},
  shirt:     {n:"Hemd / Bluse",   c:"top",    w:1.5, f:3.3, p:15},
  polo:      {n:"Polo",           c:"top",    w:1.1, f:2.6, p:14},
  shortshirt:{n:"Kurzarmhemd",    c:"top",    w:1.1, f:2.8, p:14},
  wovenshirt:{n:"Kurzarmhemd Stoff", c:"top", w:1.1, f:2.5, p:16},
  sweater:   {n:"Strickpullover", c:"top",    w:3,   f:2.7, p:20},
  halfzip:   {n:"Half-Zip-Strickpulli", c:"top", w:3.1, f:2.6, p:22},
  sweatshirt:{n:"Sweatshirt",     c:"top",    w:2.6, f:1.8, p:15},
  hoodie:    {n:"Hoodie",         c:"top",    w:3,   f:1.5, p:18},
  teddy:     {n:"Teddy-Fleecepulli", c:"top", w:3.4, f:1.7, p:20},
  ziphoodie: {n:"Zip-Hoodie",     c:"layer",  w:2.8, f:1.6, p:20},
  cardigan:  {n:"Strickjacke",    c:"layer",  w:2,   f:2.6, p:18},
  blazer:    {n:"Blazer",         c:"layer",  w:2,   f:3.8, p:30},
  denimjacket:{n:"Jeansjacke",    c:"outer",  w:2,   f:2,   p:25},
  raincoat:  {n:"Regenjacke",     c:"outer",  w:2.4, f:2,   p:28},
  teddyjacket:{n:"Teddy-Fleecejacke", c:"outer", w:3.2, f:1.8, p:28},
  coat:      {n:"Wollmantel",     c:"outer",  w:4,   f:3.4, p:45},
  wintercoat:{n:"Wintermantel",   c:"outer",  w:5.4, f:2.6, p:55},
  puffer:    {n:"Steppjacke",     c:"outer",  w:5,   f:1.9, p:40},
  jeans:     {n:"Jeans",          c:"bottom", w:1.5, f:2.3, p:22},
  chinos:    {n:"Stoffhose",      c:"bottom", w:1.4, f:3.3, p:18},
  pinstripe: {n:"Nadelstreifenhose", c:"bottom", w:1.4, f:3.5, p:20},
  cords:     {n:"Cordhose",       c:"bottom", w:1.9, f:2.7, p:22},
  dungarees: {n:"Latzhose",       c:"bottom", w:1.8, f:1.7, p:26},
  joggers:   {n:"Jogginghose",    c:"bottom", w:1.6, f:1,   p:14},
  shorts:    {n:"Shorts",         c:"bottom", w:.4,  f:1.7, p:12},
  skirt:     {n:"Rock",           c:"bottom", w:.8,  f:3,   p:15},
  denimskirt:{n:"Jeansrock",      c:"bottom", w:.9,  f:2.2, p:18},
  cordskirt: {n:"Cordrock",       c:"bottom", w:1.1, f:2.7, p:18},
  dress:     {n:"Kleid",          c:"dress",  w:1.6, f:3.2, p:24},
  sneaker:   {n:"Sneaker",        c:"shoes",  w:.6,  f:2,   p:30},
  boots:     {n:"Boots",          c:"shoes",  w:1.2, f:2.7, p:38},
  loafer:    {n:"Loafer",         c:"shoes",  w:.6,  f:3.5, p:32},
  sandal:    {n:"Sandalen",       c:"shoes",  w:0,   f:2.1, p:16},
  scarf:     {n:"Schal",          c:"acc",    w:1,   f:2.7, p:10},
  beanie:    {n:"Mütze",          c:"acc",    w:1,   f:2,   p:8},
  cap:       {n:"Cap",            c:"acc",    w:.2,  f:1.6, p:12},
  bag:       {n:"Tasche",         c:"acc",    w:0,   f:2.7, p:25}
};
// Passt unter einen Pulli, das Naheliegendste zuerst. PULLI = Oberteile, unter denen noch ein T-Shirt Platz hat.
const UNTER = ["tee", "longsleeve", "tank"], PULLI = ["sweater", "halfzip", "sweatshirt", "hoodie", "teddy"];
// Lagen, die selbst wie ein Pulli sind und deshalb nicht über einen gehören
const DOPPELT = ["ziphoodie", "cardigan"];
// Was unter ein Oberteil passt: unter Pullis alles aus UNTER, unter Hemden, Polos und Longsleeves nur T-Shirt oder Top
const drunterArten = t => TYPES[t].c !== "top" || t === "tee" || t === "tank" ? [] : PULLI.includes(t) ? UNTER : ["tee", "tank"];
// Ein Outfit hat höchstens eine Kopfbedeckung und sonst jedes Extra einmal
const amKopf = t => t === "beanie" || t === "cap", gleichesExtra = (a, b) => a === b || amKopf(a) && amKopf(b);
const CATS = {top:"Oberteile", bottom:"Unterteile", dress:"Kleider", layer:"Darüber", outer:"Jacken", shoes:"Schuhe", acc:"Extras"};
// h Farbton, null = neutral. s = Farbfamilie für die Suche. Neue Farbe: auch Fotos bilder/<typ>-<farbe>.webp für alle Typen anlegen.
const COLORS = {
  schwarz:{x:"#2c2f33",h:null}, anthrazit:{x:"#4b5054",h:null,s:"grau"}, grau:{x:"#a3a7a8",h:null}, hellgrau:{x:"#d2d5d6",h:null}, "weiß":{x:"#fbfaf6",h:null}, creme:{x:"#f1e7d0",h:null,s:"weiß beige"}, beige:{x:"#dccbb0",h:null},
  camel:{x:"#bd8e58",h:null,s:"braun"}, taupe:{x:"#9b8a7b",h:null,s:"braun"}, braun:{x:"#7d5a42",h:null}, khaki:{x:"#938c68",h:null,s:"grün"}, oliv:{x:"#666840",h:null,s:"grün"}, "dunkelgrün":{x:"#25493a",h:150}, "grün":{x:"#4f7a5e",h:140},
  salbei:{x:"#a9c4a6",h:120,s:"hellgrün"}, mint:{x:"#b8dfcb",h:150,s:"grün"}, "türkis":{x:"#56adb0",h:182,s:"blau grün"}, petrol:{x:"#1f5b68",h:191,s:"blau grün"}, navy:{x:"#26344f",h:null,s:"dunkelblau"}, blau:{x:"#3563a5",h:215}, denim:{x:"#7c9dbd",h:null,s:"blau"},
  hellblau:{x:"#bdd3e6",h:210}, flieder:{x:"#c6b5da",h:268,s:"lila"}, lila:{x:"#8f7aa8",h:270}, aubergine:{x:"#4f2c47",h:314,s:"lila"}, bordeaux:{x:"#6d2433",h:348,s:"weinrot"}, rot:{x:"#b8433f",h:5}, pink:{x:"#d14e88",h:333},
  altrosa:{x:"#c08b8e",h:357}, rosa:{x:"#e6b9bb",h:355}, koralle:{x:"#e77f6d",h:9,s:"orange"}, terrakotta:{x:"#c5764f",h:20,s:"orange"}, orange:{x:"#dd7d32",h:26}, senf:{x:"#c0902d",h:40,s:"gelb"}, gelb:{x:"#e3bd57",h:45}
};
// Swipe-Stapel: Typ + Farben zur Auswahl, die erste ist vorausgewählt
const DECK = [
  ["tee",["weiß","schwarz","grau","navy"]], ["jeans",["denim","navy","schwarz"]], ["sneaker",["weiß","schwarz","grün"]],
  ["sweater",["grau","navy","beige","grün"]], ["shirt",["weiß","hellblau","navy"]], ["blazer",["navy","schwarz","beige"]],
  ["hoodie",["grau","schwarz","salbei"]], ["sweatshirt",["grau","schwarz","dunkelgrün"]], ["ziphoodie",["grau","schwarz","navy"]], ["chinos",["beige","schwarz","navy"]], ["cords",["braun","beige","oliv"]], ["coat",["beige","schwarz","grau"]],
  ["boots",["schwarz","braun"]], ["longsleeve",["schwarz","weiß","rot"]], ["dress",["schwarz","grün","terrakotta"]],
  ["skirt",["schwarz","beige","denim"]], ["denimskirt",["denim","navy","schwarz"]], ["cordskirt",["braun","bordeaux","camel"]], ["dungarees",["denim","navy","schwarz"]], ["cardigan",["beige","grau","rosa"]], ["raincoat",["gelb","navy","grün"]],
  ["denimjacket",["denim","schwarz"]], ["puffer",["schwarz","grün","beige"]], ["loafer",["schwarz","braun"]],
  ["joggers",["grau","schwarz"]], ["tank",["weiß","schwarz"]], ["shorts",["beige","denim","schwarz"]],
  ["polo",["navy","weiß","dunkelgrün"]], ["shortshirt",["weiß","hellblau","navy"]], ["halfzip",["navy","grau","creme"]], ["pinstripe",["navy","anthrazit","schwarz"]],
  ["teddyjacket",["creme","braun","schwarz"]], ["wintercoat",["schwarz","oliv","navy"]], ["teddy",["creme","grau","salbei"]], ["wovenshirt",["creme","salbei","beige"]],
  ["sandal",["braun","schwarz"]], ["scarf",["grau","beige","rot"]], ["beanie",["schwarz","grau","grün"]], ["cap",["schwarz","navy","beige"]], ["bag",["schwarz","braun","beige"]]
];
// Für wen: Herren ohne Kleid und Rock, Damen mit beidem weiter vorn. Leer = alles.
const GENDERS = {alle:"Alles", w:"Damen", m:"Herren"};
const ROCK = ["skirt", "denimskirt", "cordskirt"], damen = type => type === "dress" || ROCK.includes(type);
const forGender = (type, g) => g !== "m" || !damen(type);
const deckFor = g => { const l = DECK.filter(c => forGender(c[0], g)); return g === "w" ? [...l.slice(0, 2), ...l.filter(c => damen(c[0])), ...l.slice(2).filter(c => !damen(c[0]))] : l; };
const cardName = (type, g) => type === "shirt" && g === "m" ? "Hemd" : type === "shirt" && g === "w" ? "Bluse / Hemd" : TYPES[type].n;
// Demo-Produktpässe (Marken und Angaben sind erfunden)
const DPP = {
  "leinenhemd":{type:"shirt",color:"grün",name:"Leinenhemd",brand:"EcoWeave",material:"100 % Bio-Leinen",origin:"Portugal",care:"30 °C Schonwäsche, an der Luft trocknen",impact:"Niedriger Wasserverbrauch"},
  "blazer":{type:"blazer",color:"schwarz",name:"Taillierter Blazer",brand:"Atelier Nord",material:"70 % Schurwolle, 30 % recyceltes Polyester",origin:"Italien",care:"Auslüften, nur chemisch reinigen",impact:"Reparaturservice durch den Hersteller"},
  "jeans":{type:"jeans",color:"denim",name:"Straight Jeans",brand:"Kreisform",material:"80 % Bio-Baumwolle, 20 % recycelte Baumwolle",origin:"Türkei",care:"Selten waschen, 30 °C auf links",impact:"Sortenrein recycelbar"},
  "strickpullover":{type:"sweater",color:"beige",name:"Zopfpullover",brand:"Wollwerk",material:"100 % recycelte Wolle",origin:"Deutschland",care:"Handwäsche kalt, liegend trocknen",impact:"Aus Alttextilien gewonnen"}
};
// Beispielschränke passend zu den Personas: [Typ, Farbe, Tage seit letztem Tragen, wie oft getragen]
const DEMOS = {
  johanna:{profile:{name:"Johanna",city:"Berlin",lat:52.524,lon:13.411,style:"laessig",gender:"w"}, occ:"uni", items:[
    ["tee","weiß",4,31],["tee","schwarz",9,26],["longsleeve","rot",38,6],["shirt","hellblau",52,5],["sweater","grau",212,3],["sweater","grün",6,17],["hoodie","salbei",12,22],
    ["cardigan","beige",20,11],["blazer","navy",241,2],["denimjacket","denim",74,15],["raincoat","gelb",33,8],["coat","beige",3,24],
    ["jeans","denim",2,48],["jeans","schwarz",7,29],["chinos","beige",95,4],["skirt","schwarz",28,9],["dress","terrakotta",228,1],["dress","grün",140,3],
    ["sneaker","weiß",2,60],["boots","schwarz",5,34],["loafer","braun",196,2],["scarf","grau",6,18],["beanie","grün",11,9],["bag","schwarz",2,70]]},
  lennard:{profile:{name:"Lennard",city:"Köln",lat:50.938,lon:6.960,style:"minimal",gender:"m"}, occ:"buero", items:[
    ["tee","weiß",3,40],["tee","navy",8,28],["shirt","weiß",5,25],["shirt","hellblau",10,19],["sweater","navy",4,21],["sweater","beige",60,6],["hoodie","grau",16,14],
    ["blazer","navy",13,12],["blazer","beige",260,1],["coat","grau",3,20],["raincoat","navy",30,7],
    ["chinos","navy",4,30],["chinos","beige",44,9],["jeans","navy",6,33],["shorts","beige",130,5],["joggers","schwarz",9,15],
    ["sneaker","weiß",3,50],["loafer","braun",18,13],["boots","braun",205,3],["scarf","navy",7,12],["bag","schwarz",3,55]]}
};

// Beispieltermine: [in wie vielen Tagen, Uhrzeit, Titel]
const DEMO_CAL = {
  johanna:[[0,"10:15","Seminar Nachhaltigkeit"],[1,"14:00","Lerngruppe"],[1,"19:30","Dinner mit Alex"],[2,"18:00","Yoga"],[4,"20:00","Geburtstagsparty Mia"]],
  lennard:[[0,"09:30","Kundenmeeting"],[1,"09:00","Team-Workshop"],[1,"18:30","Training"],[3,"19:00","Theater"],[5,"18:00","Firmenfeier"]]
};
// Produktfoto je Typ und Farbe (Quellen: bilder/quellen.html). Fehlt eins, springt die Zeichnung aus zeichnen.js ein.
const SLUG = {"weiß":"weiss", "grün":"gruen", "dunkelgrün":"dunkelgruen", "türkis":"tuerkis"};
// Shorts gibt es für Herren in einem eigenen Schnitt (bilder/shorts-m-<farbe>.webp)
const forMen = () => typeof S === "object" && !!S && !!S.profile && S.profile.gender === "m";
const photoUrl = (type, color, men = forMen()) => { const c = COLORS[color] ? color : "grau"; return `bilder/${type}${men && type === "shorts" ? "-m" : ""}-${SLUG[c] || c}.webp`; };
// Helle Farben bekommen die Klasse hell, ihr Rahmen wird dann dunkler (app.css)
// c = Name aus COLORS oder eigene Farbe als #rrggbb
const farbX = c => c?.[0] === "#" ? c : (COLORS[c] || COLORS.grau).x;
const isLight = c => { const n = parseInt(farbX(c).slice(1), 16), v = s => ((n >> s & 255) / 255) ** 2.2; return .2126 * v(16) + .7152 * v(8) + .0722 * v(0) > .58; };
// Im Profil wählbar: Beispielfotos oder gezeichnete Kleidung (zeichnen.js)
const gezeichnet = () => typeof S === "object" && !!S && S.bild === "gez";
// Zeichnung statt Foto: für die ganze App, nur für dieses Teil (i.gez, beim Aufnehmen gewählt) oder selbst gestaltet
const alsGez = i => gezeichnet() || !!i.gez || !!i.entwurf && !i.photo;
const bildUrl = (type, color) => gezeichnet() ? drawnSvg(type, color) : photoUrl(type, color);
const garment = (type, color) => `<img class="gar${isLight(color) ? " hell" : ""}" src="${bildUrl(type, color)}" data-t="${type}" data-c="${COLORS[color] ? color : "grau"}" width="440" height="440" alt="" decoding="async" draggable="false">`;
// Alles, was Stapel, Beispielschränke und Demo-Pässe zeigen, liegt offline bereit
const photoList = () => [...new Set([...DECK.flatMap(([t, c]) => c.flatMap(x => [photoUrl(t, x, false), photoUrl(t, x, true)])), ...Object.values(DEMOS).flatMap(d => d.items.map(i => photoUrl(i[0], i[1]))), ...Object.values(DPP).map(d => photoUrl(d.type, d.color))])];
const LOGO = `<svg class="logo" viewBox="0 0 100 92" role="img" aria-label="unfld"><path d="M50 40V31C50 25 61 24 61 15A10 10 0 0 0 41 14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M14 40V60A18 18 0 0 0 50 60V58A18 18 0 0 1 86 58V84" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/><path d="M43.500 58V46Q43.500 38 51 37L58 35.500A24.500 24.500 0 0 0 43.500 58Z" fill="#8fd0ab"/></svg>`;
