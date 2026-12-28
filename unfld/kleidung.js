// Kleidungs-Katalog: Typen, Farben, Zeichnungen und Demo-Produktpässe
"use strict";
// n Name · c Kategorie · w Wärme · f Förmlichkeit (1 Sport … 4 festlich) · p Richtwert gebraucht in Euro
const TYPES = {
  tee:       {n:"T-Shirt",        c:"top",    w:1,   f:2,   p:8},
  tank:      {n:"Top",            c:"top",    w:.5,  f:1.9, p:7},
  longsleeve:{n:"Longsleeve",     c:"top",    w:1.6, f:2.1, p:10},
  shirt:     {n:"Hemd / Bluse",   c:"top",    w:1.5, f:3.3, p:15},
  sweater:   {n:"Strickpullover", c:"top",    w:3,   f:2.7, p:20},
  sweatshirt:{n:"Sweatshirt",     c:"top",    w:2.6, f:1.8, p:15},
  hoodie:    {n:"Hoodie",         c:"top",    w:3,   f:1.5, p:18},
  ziphoodie: {n:"Zip-Hoodie",     c:"layer",  w:2.8, f:1.6, p:20},
  cardigan:  {n:"Strickjacke",    c:"layer",  w:2,   f:2.6, p:18},
  blazer:    {n:"Blazer",         c:"layer",  w:2,   f:3.8, p:30},
  denimjacket:{n:"Jeansjacke",    c:"outer",  w:2,   f:2,   p:25},
  raincoat:  {n:"Regenjacke",     c:"outer",  w:2.4, f:2,   p:28},
  coat:      {n:"Wollmantel",     c:"outer",  w:4,   f:3.4, p:45},
  puffer:    {n:"Steppjacke",     c:"outer",  w:5,   f:1.9, p:40},
  jeans:     {n:"Jeans",          c:"bottom", w:1.5, f:2.3, p:22},
  chinos:    {n:"Stoffhose",      c:"bottom", w:1.4, f:3.3, p:18},
  cords:     {n:"Cordhose",       c:"bottom", w:1.9, f:2.7, p:22},
  joggers:   {n:"Jogginghose",    c:"bottom", w:1.6, f:1,   p:14},
  shorts:    {n:"Shorts",         c:"bottom", w:.4,  f:1.7, p:12},
  skirt:     {n:"Rock",           c:"bottom", w:.8,  f:3,   p:15},
  dress:     {n:"Kleid",          c:"dress",  w:1.6, f:3.2, p:24},
  sneaker:   {n:"Sneaker",        c:"shoes",  w:.6,  f:2,   p:30},
  boots:     {n:"Boots",          c:"shoes",  w:1.2, f:2.7, p:38},
  loafer:    {n:"Loafer",         c:"shoes",  w:.6,  f:3.5, p:32},
  sandal:    {n:"Sandalen",       c:"shoes",  w:0,   f:2.1, p:16},
  scarf:     {n:"Schal",          c:"acc",    w:1,   f:2.7, p:10},
  beanie:    {n:"Mütze",          c:"acc",    w:1,   f:2,   p:8},
  bag:       {n:"Tasche",         c:"acc",    w:0,   f:2.7, p:25}
};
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
  ["skirt",["schwarz","beige","denim"]], ["cardigan",["beige","grau","rosa"]], ["raincoat",["gelb","navy","grün"]],
  ["denimjacket",["denim","schwarz"]], ["puffer",["schwarz","grün","beige"]], ["loafer",["schwarz","braun"]],
  ["joggers",["grau","schwarz"]], ["tank",["weiß","schwarz"]], ["shorts",["beige","denim","schwarz"]],
  ["sandal",["braun","schwarz"]], ["scarf",["grau","beige","rot"]], ["beanie",["schwarz","grau","grün"]], ["bag",["schwarz","braun","beige"]]
];
// Für wen: Herren ohne Kleid und Rock, Damen mit beidem weiter vorn. Leer = alles.
const GENDERS = {alle:"Alles", w:"Damen", m:"Herren"};
const forGender = (type, g) => g !== "m" || type !== "dress" && type !== "skirt";
const deckFor = g => { const l = DECK.filter(c => forGender(c[0], g)); return g === "w" ? [...l.slice(0, 2), ...l.filter(c => c[0] === "dress" || c[0] === "skirt"), ...l.slice(2).filter(c => c[0] !== "dress" && c[0] !== "skirt")] : l; };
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
// ---------- Zeichnungen (viewBox 100 × 100) ----------
const LS = "M36 14C41 21 59 21 64 14L77 19Q82 22 84 30L94 77L81 80L74 46V87H26V46L19 80L6 77L16 30Q18 22 23 19Z";
const COATP = "M38 9H62L74 14Q79 17 81 25L89 66L78 69L73 40L77 94H23L27 40L22 69L11 66L19 25Q21 17 26 14Z";
const SHORTJ = "M37 14H63L77 19Q82 22 84 30L93 72L81 75L75 46V78H25V46L19 75L7 72L16 30Q18 22 23 19Z";
const CUFFS = "M8 71L20 74M92 71L80 74";
const ART = {
  tee:["M35 17C40 24 60 24 65 17L80 23L95 42L81 51L74 44V87H26V44L19 51L5 42L20 23Z","M31 19C38 31 62 31 69 19M26 82H74"],
  tank:["M33 12C33 36 67 36 67 12L75 12C74 30 77 37 81 41V87H19V41C23 37 26 30 25 12Z","M29 12C29 41 71 41 71 12M19 82H81"],
  longsleeve:[LS,"M32 16C39 27 61 27 68 16M26 82H74"+CUFFS],
  shirt:[LS,"M36 14L50 25L42 34L33 16M64 14L50 25L58 34L67 16M50 25V87M58 43H67V53H58Z"+CUFFS,[[50,38],[50,50],[50,62],[50,74]]],
  sweater:[LS,"M32 16C39 28 61 28 68 16M26 79H74M32 79V87M38 79V87M44 79V87M50 79V87M56 79V87M62 79V87M68 79V87M10 65L22 68M90 65L78 68M40 34V74M46 34V74M54 34V74M60 34V74"],
  sweatshirt:[LS,"M32 16C39 27 61 27 68 16M26 80H74"+CUFFS],
  hoodie:[LS,"M36 14C39 32 61 32 64 14M45 28V42M55 28V42M37 60H63L70 77H30ZM26 81H74"+CUFFS,null,null,"M31 20C26 -2 74 -2 69 20C62 34 38 34 31 20Z"],
  ziphoodie:[LS,"M36 14C39 32 61 32 64 14M50 27V87M48.200 27V87M51.800 27V87M46 60H37L30 77H46M54 60H63L70 77H54M26 81H74"+CUFFS,null,null,"M31 20C26 -2 74 -2 69 20C62 34 38 34 31 20Z"],
  cardigan:[LS,"M36 14L50 46V87M64 14L50 46M32 16L46 48V87M26 80H74"+CUFFS,[[54,54],[54,64],[54,74]]],
  blazer:["M36 13H64L77 19Q82 22 84 30L93 77L81 80L74 46L76 84Q64 90 52 86L50 82L48 86Q36 90 24 84L26 46L19 80L7 77L16 30Q18 22 23 19Z","M36 13L31 30L38 33L36 37L50 58L64 37L62 33L69 30L64 13M42 13L50 58L58 13M50 58V82M30 66H42M58 66H70M60 44H68",[[53,64],[53,72]]],
  coat:[COATP,"M38 9L32 26L39 30L50 46L61 30L68 26L62 9M50 46V94M30 66L40 64M70 66L60 64M43 9L50 20L57 9",[[45,54],[55,54],[45,66],[55,66],[45,78],[55,78]]],
  raincoat:[COATP,"M38 9C40 28 60 28 62 9M50 24V94M54 24V94M30 62L42 60V72L30 73M70 62L58 60V72L70 73",[[52,38],[52,54],[52,70],[52,86]],null,"M32 16C27 -4 73 -4 68 16C62 30 38 30 32 16Z"],
  denimjacket:[SHORTJ,"M37 14L31 26L45 28L50 20L55 28L69 26L63 14M50 20V78M25 71H75M31 40H44V50L37 53L31 50ZM56 40H69V50L63 53L56 50ZM36 53L39 71M64 53L61 71M9 65L21 68M91 65L79 68",[[53,34],[53,46],[53,58],[53,75]]],
  puffer:[SHORTJ,"M37 14Q50 22 63 14M36 20H64M50 20V78M25 37Q50 42 75 37M25 49Q50 54 75 49M25 61Q50 66 75 61M25 72H75M14 40L25 43M12 52L22 55M10 63L20 66M86 40L75 43M88 52L78 55M90 63L80 66"],
  jeans:["M30 7H70L78 94H57L50 38L43 94H22Z","M29.500 15H70.500M50 15V38M50 15C56 18 56 27 50 30M30 23Q39 24 40 15M70 23Q61 24 60 15M23 88H43M57 88H77"],
  chinos:["M31 7H69L76 94H57L50 38L43 94H24Z","M30 14H70M50 14V38M31 27L38 14M69 27L62 14M36 30L34 92M64 30L66 92",[[50,10.5]]],
  cords:["M30 7H70L78 94H57L50 38L43 94H22Z","M29.500 15H70.500M50 15V38M34 18L27 92M39 18L32 92M44 18L38 92M56 18L62 92M61 18L68 92M66 18L73 92",[[50,11]]],
  joggers:["M29 8H71Q79 42 74 86H60L50 40L40 86H26Q21 42 29 8Z","M28 16H72M47 16V30M53 16V27M26 80H41M59 80H74M27 28L35 17M73 28L65 17"],
  shorts:["M28 18H72L82 72H54L50 48L46 72H18Z","M27 26H73M50 26V48M29 38L37 26M71 38L63 26M19 67H46M54 67H81"],
  skirt:["M33 14H67L84 84Q50 94 16 84Z","M32 21H68M40 21L32 88M50 21V90M60 21L68 88"],
  dress:["M38 7C38 24 62 24 62 7L69 8C68 24 73 30 70 45L87 88Q50 99 13 88L30 45C27 30 32 24 31 8Z","M30 45Q50 50 70 45M40 49L33 92M50 49V94M60 49L67 92"],
  sneaker:["M10 38C18 43 27 42 33 33L60 52C72 57 91 56 93 70V74H8C6 60 6 48 10 38Z","M42 40L35 48M49 45L42 53M56 50L49 57M60 52C58 62 66 70 76 73M9 60C20 62 28 64 32 74",null,"M8 72H93Q95 83 87 83H14Q7 83 8 72Z"],
  boots:["M25 10H56V48C67 55 89 53 91 72V76H25Z","M25 18H56M56 30L46 33M56 38L46 41M56 47L46 49M46 18V49C46 60 52 64 62 63M72 57C68 64 70 70 74 76",null,"M25 75H92V84H48L46 80H42V86H25Z"],
  loafer:["M8 46C18 52 30 50 40 45C56 54 88 52 93 70V74H8C6 64 6 54 8 46Z","M40 45C44 58 56 64 70 58M48 49L58 66L68 63L60 52M8 60C20 62 26 66 27 74",null,"M8 73H93V80H36L34 77H28V83H8Z"],
  sandal:["M20 72C16 60 14 48 18 38L25 37C24 48 30 60 40 64C52 50 66 44 76 54C82 60 84 66 85 72Z","M40 64L48 72M56 52L70 72M22 46L42 41L44 47L25 52",[[42,44]],"M8 71H93Q95 81 86 81H14Q6 81 8 71Z"],
  scarf:["M26 26C26 6 74 6 74 26C74 40 66 45 60 47L66 92H48L46 50C34 48 26 40 26 26Z","M36 25C38 15 62 15 64 25C62 35 38 35 36 25ZM46 50Q54 51 60 47M50 80H64M51 85H65M53 92V86M58 92V86M62 92V86"],
  beanie:["M18 66C16 24 34 14 50 14C66 14 84 24 82 66V82Q50 90 18 82Z","M18 63Q50 71 82 63M28 66V84M39 68V86M50 68V86M61 68V86M72 66V84M50 14V66M35 20C30 34 30 50 31 65M65 20C70 34 70 50 69 65"],
  bag:["M20 38H80L86 88H14Z","M34 38V48M66 38V48M18 52H82",[[34,48],[66,48]],null,"M34 40V28C34 8 66 8 66 28V40H61V29C61 14 39 14 39 29V40Z"]
};
const isDark = x => { const n = parseInt(x.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 120; };
function drawn(type, color) {
  const [body, lines, dots, sole, back] = ART[type], fill = (COLORS[color] || COLORS.grau).x, d = isDark(fill);
  const det = d ? "rgba(255,255,255,.42)" : "rgba(35,45,48,.5)";
  return `<svg class="gar" viewBox="0 0 100 100" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${back ? `<path d="${back}" fill="${fill}" stroke="#2b3338" stroke-width="1.8"/>` : ""}<path d="${body}" fill="${fill}" stroke="#2b3338" stroke-width="1.8"/><path d="${lines}" fill="none" stroke="${det}" stroke-width="1.3"/>${(dots || []).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.500" fill="${det}"/>`).join("")}${sole ? `<path d="${sole}" fill="${type === "sneaker" ? "#fff" : "#4a3a30"}" stroke="#2b3338" stroke-width="1.8"/>` : ""}</g></svg>`;
}
// Produktfoto je Typ und Farbe (Quellen: bilder/quellen.html). Fehlt eins, springt die Zeichnung ein, siehe app.js.
const SLUG = {"weiß":"weiss", "grün":"gruen", "dunkelgrün":"dunkelgruen", "türkis":"tuerkis"};
// Shorts gibt es für Herren in einem eigenen Schnitt (bilder/shorts-m-<farbe>.webp)
const forMen = () => typeof S === "object" && !!S && !!S.profile && S.profile.gender === "m";
const photoUrl = (type, color, men = forMen()) => { const c = COLORS[color] ? color : "grau"; return `bilder/${type}${men && type === "shorts" ? "-m" : ""}-${SLUG[c] || c}.webp`; };
// Helle Farben bekommen die Klasse hell, ihr Rahmen wird dann dunkler (app.css)
const isLight = c => { const n = parseInt((COLORS[c] || COLORS.grau).x.slice(1), 16), v = s => ((n >> s & 255) / 255) ** 2.2; return .2126 * v(16) + .7152 * v(8) + .0722 * v(0) > .58; };
const garment = (type, color) => `<img class="gar${isLight(color) ? " hell" : ""}" src="${photoUrl(type, color)}" data-t="${type}" data-c="${COLORS[color] ? color : "grau"}" width="440" height="440" alt="" decoding="async" draggable="false">`;
// Alles, was Stapel, Beispielschränke und Demo-Pässe zeigen, liegt offline bereit
const photoList = () => [...new Set([...DECK.flatMap(([t, c]) => c.flatMap(x => [photoUrl(t, x, false), photoUrl(t, x, true)])), ...Object.values(DEMOS).flatMap(d => d.items.map(i => photoUrl(i[0], i[1]))), ...Object.values(DPP).map(d => photoUrl(d.type, d.color))])];
const LOGO = `<svg class="logo" viewBox="0 0 100 92" role="img" aria-label="unfld"><path d="M50 40V31C50 25 61 24 61 15A10 10 0 0 0 41 14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M14 40V60A18 18 0 0 0 50 60V58A18 18 0 0 1 86 58V84" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/><path d="M43.500 58V46Q43.500 38 51 37L58 35.500A24.500 24.500 0 0 0 43.500 58Z" fill="#8fd0ab"/></svg>`;
