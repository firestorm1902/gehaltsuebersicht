// Selbst gestalten: Oberteile, Jacken und Hosen (Latzhosen und Röcke in latzrock.js, Accessoires in accessoires.js) aus Bausteinen zusammensetzen. Das Ergebnis ist eine Zeichnung im Stil von zeichnen.js.
"use strict";
// Feld am Teil: entwurf {aermel, schnitt, laenge, kragen, zu, stoff, muster, ab, sb, tasche} und eigene Farben {fk Kragen, fa Ärmel, fb Ärmelbund, fs Saum, fm Muster, fv Leiste oder Zip, fp Knöpfe, fo Kordeln, ft Taschen, fn Nähte}. Hauptfarbe ist i.color. Farben sind Namen aus COLORS oder #rrggbb, bei einer eigenen Hauptfarbe steht sie in hex und i.color ist die ähnlichste benannte. Hosen haben was:"hose" und eigene Felder, siehe EWH.
const EW = {
  aermel:["Ärmel", {ohne:"Ohne", kurz:"Kurz", drei:"Dreiviertel", lang:"Lang"}],
  schnitt:["Schnitt", {schmal:"Schmal", normal:"Normal", weit:"Weit"}],
  laenge:["Länge", {kurz:"Kurz", normal:"Normal", lang:"Lang"}],
  kragen:["Kragen", {rund:"Rundhals", tief:"Weiter Ausschnitt", v:"V-Ausschnitt", spitz:"Kragen spitz", bubi:"Kragen rund", steh:"Stehkragen", roll:"Rollkragen", kapuze:"Kapuze"}],
  zu:["Verschluss", {ohne:"Keiner", leiste:"Knopfleiste kurz", knoepfe:"Durchgeknöpft", halbzip:"Zip kurz", zip:"Zip durchgehend"}],
  stoff:["Struktur", {glatt:"Glatt", sweat:"Sweat", pique:"Piqué", ripp:"Ripp", strick:"Strick", zopf:"Zopfstrick", waffel:"Waffel", cord:"Cord", teddy:"Teddy"}],
  muster:["Muster", {ohne:"Keins", quer:"Ringel", laengs:"Längsstreifen", brust:"Bruststreifen", block:"Oben anders"}],
  ab:["Ärmelbund", {ohne:"Keiner", glatt:"Glatt", ripp:"Gerippt"}],
  sb:["Saum", {ohne:"Ohne Bund", glatt:"Glatter Bund", ripp:"Gerippt"}],
  tasche:["Taschen", {ohne:"Keine", brust:"Brusttasche", kaenguru:"Bauchtasche", seite:"Seitlich"}]
};
const EWFARBE = {fk:"Kragen", fa:"Ärmel", fb:"Ärmelbund", fs:"Saum", fm:"Muster", fv:"Verschluss", fp:"Knöpfe", fo:"Kordeln", ft:"Taschen", fn:"Nähte"};
const EWSTART = {aermel:"lang", schnitt:"normal", laenge:"normal", kragen:"rund", zu:"ohne", stoff:"sweat", muster:"ohne", ab:"ripp", sb:"ripp", tasche:"ohne"};
const EWBEISPIEL = {...EWSTART, kragen:"spitz", zu:"leiste", fk:"hellblau", fb:"hellblau"}; // Bild im Menü
// ---------- Hosen ----------
const EWH = {
  laenge:["Länge", {kurz:"Kurz", knie:"Bis zum Knie", sieben:"7/8", lang:"Lang"}],
  schnitt:["Schnitt", {eng:"Eng", gerade:"Gerade", karotte:"Unten schmal", weit:"Weit", schlag:"Schlag"}],
  bund:["Bund", {knopf:"Mit Knopf", gummi:"Gummizug", kordel:"Mit Kordel"}],
  saum:["Hosenbein unten", {ohne:"Einfach", umschlag:"Umschlag", ripp:"Bündchen"}],
  stoff:["Struktur", {glatt:"Glatt", denim:"Denim", cord:"Cord", sweat:"Sweat", leinen:"Leinen", strick:"Strick"}],
  muster:["Muster", {ohne:"Keins", nadel:"Nadelstreifen", laengs:"Längsstreifen", seite:"Seitenstreifen"}],
  falte:["Bügelfalte", {ohne:"Ohne", mit:"Mit"}],
  tasche:["Taschen", {ohne:"Keine", schraeg:"Schräg", jeans:"Jeans", cargo:"Cargo"}]
};
const EWHSTART = {was:"hose", laenge:"lang", schnitt:"gerade", bund:"knopf", saum:"ohne", stoff:"denim", muster:"ohne", falte:"ohne", tasche:"jeans"}, EWHFARBE = {fb:"Bund", fs:"Hosenbein unten", fm:"Muster", fp:"Knopf", fo:"Kordel", ft:"Taschen", fn:"Nähte"};
// Was sich gestalten lässt. Latzhose und Rock kommen in latzrock.js dazu. e.was fehlt bei Oberteilen.
const EWART = {
  oben:{n:"Oberteil", feld:EW, farben:EWFARBE, start:EWSTART, passt:t => ["top", "layer", "outer"].includes(TYPES[t].c)},
  hose:{n:"Hose", feld:EWH, farben:EWHFARBE, start:EWHSTART, passt:t => TYPES[t].c === "bottom" && t !== "dungarees" && !ROCK.includes(t), art:e => hosenArt(e), name:e => hosenName(e), teile:(...a) => hosenTeile(...a)}
};
const ewWas = e => typeof e?.was === "string" && Object.hasOwn(EWART, e.was) ? e.was : "oben", ewVon = e => EWART[ewWas(e)], ewHose = e => ewWas(e) === "hose", ewFeld = e => ewVon(e).feld, ewFarben = e => ewVon(e).farben;
// Passt der Entwurf noch zur Art? Eine Hose bleibt eine Hose, ein Oberteil ein Oberteil oder eine Jacke.
const ewPasst = (e, type) => ewVon(e).passt(type);
function hosenArt(e) {
  if (e.laenge === "kurz" || e.laenge === "knie") return "shorts";
  if (e.stoff === "cord") return "cords"; if (e.stoff === "denim") return "jeans";
  if (e.stoff === "sweat" || e.stoff === "strick" || e.saum === "ripp" || e.bund !== "knopf" && e.stoff !== "leinen") return "joggers";
  return e.muster === "nadel" ? "pinstripe" : "chinos";
}
function hosenName(e) {
  if (e.tasche === "cargo") return hosenArt(e) === "shorts" ? "Cargoshorts" : "Cargohose";
  if (hosenArt(e) === "shorts") return "";
  if (e.stoff === "leinen") return "Leinenhose"; if (e.stoff === "strick") return "Strickhose";
  if (e.schnitt === "eng" && e.bund === "gummi" && e.stoff === "glatt" && e.tasche === "ohne") return "Leggings";
  return e.schnitt === "schlag" ? e.stoff === "denim" ? "Schlagjeans" : "Schlaghose" : "";
}
// Außen- und Innenkante des rechten Beins in Höhe y. Stützstellen bei 28, 60 und 94, die Schrittnaht endet bei 38.
const HOSENBEIN = {eng:[[71.5, 70, 69], [54.5, 58.5]], gerade:[[72.5, 75, 78], [53.3, 57]], karotte:[[75, 74.5, 69.5], [53, 58.5]], weit:[[74, 80, 87], [52, 55.5]], schlag:[[71.5, 71.5, 84], [54, 55.5]]}, HOSENLANG = {kurz:51, knie:63, sieben:83, lang:94};
function hosenForm(e) {
  const [a, n] = HOSENBEIN[e.schnitt], H = HOSENLANG[e.laenge], z = (p, q, t) => p + (q - p) * t;
  const aus = y => y <= 7 ? 70 : y < 28 ? z(70, a[0], Math.sqrt((y - 7) / 21)) : y < 60 ? z(a[0], a[1], (y - 28) / 32) : z(a[1], a[2], ((y - 60) / 34) ** 1.4), inn = y => y <= 38 ? 50 : y < 60 ? z(50, n[0], (y - 38) / 22) : z(n[0], n[1], ((y - 60) / 34) ** 1.4);
  const hoch = (f, von, bis) => { const l = []; for (let k = 0; k <= 8; k++) { const y = z(von, bis, k / 8); l.push([f(y), y]); } return l; }, zug = l => l.map(ewP).join("L");
  const re = hoch(aus, 7, H), ri = hoch(inn, H, 38), sp = l => l.map(ewM).reverse(), m = (aus(H) + inn(H)) / 2;
  return {H, aus, inn, b:`M30 7Q50 9 ${zug(re)}Q${ewZ(m)} ${H + 1.6} ${zug(ri)}L${zug(sp(ri))}Q${ewZ(100 - m)} ${H + 1.6} ${zug(sp(re))}Z`};
}
function hosenTeile(e, farbe, hinten) {
  const {H, aus, inn, b} = hosenForm(e), P = ewP, beide = g => g(x => x) + g(ewM), dkl = isDark(farbX(farbe)), c = k => farbX(e[k]), denim = e.stoff === "denim";
  const o = {b, h:"M30 7Q50 4 70 7Q50 11 30 7Z", s:"", l:"M29.300 14Q50 16.500 70.700 14", n:"", x:"", f:"", fl:[], z:[], t:[], st:"", naht:denim ? 1 : 0, nahtf:e.fn && c("fn"), tlf:e.ft && c("ft"), knopf:e.fp ? c("fp") : denim ? "#c9a15c" : undefined};
  // Linie im Bein: t = 0 innen, 1 außen
  const bein = (t, von, bis, d = 0) => { const l = []; for (let k = 0; k <= 6; k++) { const y = von + (bis - von) * k / 6; l.push([inn(y) + (aus(y) - inn(y)) * t + d, y]); } return l; }, streif = (t, br, von = 0) => { const l = bein(t, von, H + 3), r2 = bein(t, von, H + 3, br).reverse(); return beide(g => "M" + [...l, ...r2].map(q => P(g(q))).join("L") + "Z"); }, linie = (t, von, bis) => beide(g => "M" + bein(t, von, bis).map(q => P(g(q))).join("L"));
  o.s = beide(g => `M${P(g([50, 38]))}L${P(g([inn(H), H]))}L${P(g([inn(H) + 4.5, H]))}Q${P(g([inn(60) + 3, 62]))} ${P(g([53, 42]))}Z`) + `M${ewZ(aus(17))} 17C68 40 ${ewZ(aus(60) - 6)} 62 ${ewZ(aus(H) - 3)} ${H}L${ewZ(aus(H) + 2)} ${H}L${ewZ(aus(60) + 2)} 60L${ewZ(aus(28) + 2)} 28Z`;
  if (H > 70 && e.falte === "ohne") o.f = "M31 58L37 61M69 58L63 61"; if (!hinten) o.f += "M42 31L47.500 36.500M58 31L52.500 36.500";
  const fm = e.fm ? c("fm") : dkl ? COLORS["weiß"].x : COLORS.navy.x;
  if (e.muster === "nadel" || e.muster === "laengs") { let d = ""; const n = e.muster === "nadel" ? 6 : 4; for (let k = 0; k < n; k++) d += streif((k + .5) / n, e.muster === "nadel" ? .55 : 1.8); o.fl.push([d, fm]); }
  if (e.muster === "seite") o.fl.push([streif(1, -4.600, 7), fm]);
  // Bund und Hosenbein unten
  o.fl.push(["M28 0H72V14.300Q50 16.800 28 14.300Z", e.fb ? c("fb") : ""]);
  if (e.bund !== "knopf") for (let x = 32; x < 70; x += 2.6) o.x += `M${ewZ(x)} 8V15.500`;
  if (e.saum !== "ohne") { const h = e.saum === "ripp" ? 5.5 : 6.5, y = H - h; o.fl.push([`M0 ${y}H100V100H0Z`, e.fs ? c("fs") : "", beide(g => `M${P(g([inn(y), y]))}L${P(g([aus(y), y]))}`)]); if (e.saum === "ripp") for (let k = 1; k < 7; k++) o.x += linie(k / 7, y, H + 1); }
  else o.n += beide(g => `M${P(g([inn(H) + .8, H - 2.800]))}L${P(g([aus(H) - .8, H - 2.800]))}`);
  const kreuz = (dx, dy) => { let d = ""; for (let x = 3; x < 98; x += dx) d += `M${ewZ(x)} 15V100`; for (let y = 17; y < 100; y += dy) d += `M3 ${ewZ(y)}H97`; return d; };
  if (e.stoff === "cord") for (let k = 1; k < 12; k++) o.st += linie(k / 12, 15, H + 2);
  if (denim) for (let x = -80; x < 100; x += 2.4) o.st += `M${ewZ(x)} 100l85 -85`;
  if (e.stoff === "leinen") o.st = kreuz(1.9, 2.3);
  if (e.stoff === "strick") for (let y = 18, k = 0; y < 100; y += 3.4, k++) for (let x = 12 + k % 2 * 2; x < 90; x += 4) o.st += `M${x} ${ewZ(y)}l1.200 2 1.200 -2`;
  o.leise = denim || e.stoff === "leinen";
  if (e.falte === "mit") o.l += linie(.52, 20, H);
  if (e.bund === "knopf") { o.l += "M35 7.600V15.200M65 7.600V15.200" + (hinten ? "M50 8.500V16" : ""); if (!hinten) { o.t.push([50, 11.700]); o.n += "M50 15.800C57 19 57 28 50.500 31"; } }
  if (e.bund === "kordel" && !hinten) o.z.push(["M47.500 13C45 20 46 26 45 31M52.500 13C55 20 53 25 54.500 29", e.fo ? "schnur:" + c("fo") : "band"]);
  o.l += "M50 15.500V38";
  // Taschen
  if (hinten) {
    if (e.tasche === "jeans" || e.tasche === "cargo") { o.n += TASCHE(33, 25) + TASCHE(55, 25); if (denim) o.l += "M28 20L50 24L72 20"; }
    if (e.tasche === "schraeg") o.l += SCHLITZ;
  } else {
    if (e.tasche === "jeans") o.n += "M27 24Q39 24 40.500 15.500M73 24Q61 24 59.500 15.500";
    if (e.tasche === "schraeg" || e.tasche === "cargo") o.l += "M29.500 28L38.500 15.500M70.500 28L61.500 15.500";
  }
  if (e.tasche === "cargo") { const y = H < 60 ? 31 : 44, h = H < 60 ? 11 : 15, r = aus(y + h / 2) + 1, x = r - 12.5; o.tl = beide(g => `M${P(g([x, y]))}L${P(g([r, y]))}L${P(g([r, y + h]))}L${P(g([x, y + h]))}Z`); o.l += beide(g => `M${P(g([x, y + 4]))}L${P(g([r, y + 4]))}M${P(g([x + 6, y + 4]))}L${P(g([x + 6, y + h]))}`); }
  return o;
}
// Mitte der Füße unter der Hose, für die Figur
const hosenFuss = e => { const {H, aus, inn} = hosenForm(e), m = ((aus(H) + inn(H)) / 2 - 50) * 1.86; return [100 - m, 100 + m]; };
const ewHex = h => typeof h === "string" && /^#[0-9a-f]{6}$/.test(h);
// Hauptfarbe zum Zeichnen. hex zählt nur, solange die gespeicherte Farbe dazu passt.
const ewFarbe = i => i.entwurf && ewHex(i.entwurf.hex) && nameOf(i.entwurf.hex) === i.color ? i.entwurf.hex : i.color;
function entwurfPruefen(e) {
  if (!e || typeof e !== "object") return null; const o = {}, hat = (l, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(l, k);
  const L = ewFeld(e), start = ewVon(e).start; if (start.was) o.was = start.was;
  for (const k in L) o[k] = hat(L[k][1], e[k]) ? e[k] : start[k];
  for (const k in ewFarben(e)) if (hat(COLORS, e[k]) || ewHex(e[k])) o[k] = e[k];
  if (ewHex(e.hex)) o.hex = e.hex;
  return o;
}
// Als welche Art das Teil zählt: Wärme, Anlass, Waschen und Platz im Outfit
function entwurfArt(e) {
  if (ewVon(e).art) return ewVon(e).art(e);
  const voll = e.zu === "knoepfe" || e.zu === "zip", dick = /sweat|strick|zopf/.test(e.stoff), hemd = e.kragen === "spitz" || e.kragen === "bubi", kurz = e.aermel === "kurz" || e.aermel === "ohne";
  if (e.stoff === "teddy") return voll ? "teddyjacket" : "teddy";
  if (voll) return e.kragen === "kapuze" || e.zu === "zip" ? "ziphoodie" : hemd && !dick ? kurz ? "shortshirt" : "shirt" : dick || e.kragen === "v" ? "cardigan" : kurz ? "shortshirt" : "shirt";
  if (e.kragen === "kapuze") return "hoodie";
  if (e.aermel === "ohne") return dick ? "sweater" : "tank";
  if (e.aermel === "kurz") return hemd ? "polo" : "tee";
  if (/strick|zopf/.test(e.stoff)) return e.kragen === "steh" && e.zu === "halbzip" ? "halfzip" : "sweater";
  return dick ? "sweatshirt" : "longsleeve";
}
function entwurfName(e) {
  if (ewVon(e).name) return ewVon(e).name(e);
  const strick = /strick|zopf/.test(e.stoff), dick = strick || e.stoff === "sweat", voll = e.zu === "knoepfe" || e.zu === "zip";
  if (voll) return "";
  if (e.aermel === "ohne" && dick) return "Pullunder";
  if (e.kragen === "roll") return dick ? "Rollkragenpulli" : "Rollkragenshirt";
  if (e.kragen === "spitz" && e.stoff !== "teddy") return e.aermel === "kurz" ? "Poloshirt" : dick ? "Polo-Pulli" : "Langarm-Polo";
  return "";
}
// ---------- Zeichnung ----------
const ewZ = v => +v.toFixed(2), ewP = ([x, y]) => `${ewZ(x)} ${ewZ(y)}`, ewM = ([x, y]) => [100 - x, y], ewL = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const EWHALS = {rund:["C41 21 59 21 64 14", 18.5], tief:["C38 33 62 33 64 14", 28], v:["L50 34L64 14", 34]};
// Rechte Hälfte in Punkten, links gespiegelt. o Außenkante des Ärmels, i Innenkante
function entwurfForm(e) {
  const w = {schmal:-2.5, normal:0, weit:3.5}[e.schnitt], sx = 74 + w, H = {kurz:73, normal:87, lang:95}[e.laenge], o1 = [84 + w * .4, 30], i1 = [sx, w > 0 ? 48 : 46], oL = [94 + w * .4, 77], iL = [81 + w * .7, 80];
  const [o2, i2] = e.aermel === "lang" ? [oL, iL] : e.aermel === "drei" ? [ewL(o1, oL, .68), ewL(i1, iL, .56)] : [[91 + w * .4, 47], [78.5 + w * .7, 53]];
  const ohne = e.aermel === "ohne", taille = w < 0 ? 2 : 0, hals = (EWHALS[e.kragen] || EWHALS.rund)[0], P = ewP, m = ewM;
  const rechts = ohne ? `L72.500 16.800C69 27 71 38 ${P(i1)}` : `L77 19Q82 22 ${P(o1)}L${P(o2)}L${P(i2)}L${P(i1)}`;
  const seite = taille ? `C${sx - taille} 58 ${sx - taille} 66 ${sx} ${H}` : `V${H}`, zurueck = taille ? `C${100 - sx + taille} 66 ${100 - sx + taille} 58 ${P(m(i1))}` : `V${i1[1]}`;
  const links = ohne ? `C29 38 31 27 27.500 16.800Z` : `L${P(m(i2))}L${P(m(o2))}L${P(m(o1))}Q18 22 23 19Z`;
  const arm = ohne ? "" : `M77 19Q82 22 ${P(o1)}L${P(o2)}L${P(i2)}L${P(i1)}C72.500 38 72.500 28 77 19ZM23 19Q18 22 ${P(m(o1))}L${P(m(o2))}L${P(m(i2))}L${P(m(i1))}C27.500 38 27.500 28 23 19Z`;
  return {b:`M36 14${hals}${rechts}${seite}H${100 - sx}${zurueck}${links}`, arm, sx, H, o1, o2, i1, i2, ohne};
}
function entwurfTeile(e, farbe, hinten) {
  if (ewVon(e).teile) return ewVon(e).teile(e, farbe, hinten);
  const f = entwurfForm(e), {sx, H, o1, o2, i1, i2, ohne} = f, P = ewP, m = ewM, lx = 100 - sx, beide = g => g(x => x) + g(m), c = k => farbX(e[k] || farbe), eigen = k => e[k] && e[k] !== farbe;
  const o = {b:f.b, s:"", l:"", n:"", x:"", f:"", fl:[], z:[], t:[], nahtf:e.fn && c("fn"), knopf:e.fp && c("fp"), tlf:e.ft && c("ft")}, len = Math.hypot(o2[0] - o1[0], o2[1] - o1[1]);
  const kap = e.kragen === "kapuze", offen = EWHALS[e.kragen] ? e.kragen : "rund", start = {v:34, tief:28.5, spitz:24, bubi:23.5, steh:e.zu === "halbzip" || e.zu === "zip" || e.zu === "leiste" ? 28 : 20, roll:19, kapuze:29}[e.kragen] || 19.5;
  const strickig = /ripp|strick|zopf/.test(e.stoff);
  // Schatten, Falten, Nähte
  o.s = `M${sx} 46C${sx - 5} 56 ${sx - 7} 72 ${sx - 3} ${H}H${sx + 2}V46Z`;
  if (!ohne) { const q = ewL(i2, o2, .35); o.s += beide(g => `M${P(g(i1))}L${P(g(i2))}L${P(g(q))}Q${P(g(ewL([80, 41], q, .5)))} ${P(g([79.500, 41]))}Z`); o.l += `M23.500 19C27.500 28 27.500 38 ${P(m(i1))}M76.500 19C72.500 28 72.500 38 ${P(i1)}`; }
  if (/glatt|sweat|pique/.test(e.stoff)) o.f = "M33 50C31 60 34 70 31 80M67 52C69 62 65 70 69 80";
  // Muster und zweite Farben liegen unter den Falten
  if (eigen("fa") && !ohne) o.fl.push([f.arm, c("fa")]);
  const fm = e.fm ? c("fm") : isDark(farbX(farbe)) ? COLORS["weiß"].x : COLORS.navy.x;
  if (e.muster === "quer") { let d = ""; for (let y = 24; y < 100; y += 7) d += `M0 ${y}H100V${y + 3}H0Z`; o.fl.push([d, fm]); }
  if (e.muster === "laengs") { let d = ""; for (let x = 4; x < 100; x += 5.75) d += `M${x} 0H${x + 1.2}V100H${x}Z`; o.fl.push([d, fm]); }
  if (e.muster === "brust") o.fl.push(["M0 38H100V44H0ZM0 46.500H100V48.500H0Z", fm]);
  if (e.muster === "block") o.fl.push(["M0 0H100V40H0Z", fm]);
  // Bund am Ärmel und unten: glatt = aufgesetzter Streifen mit Naht, gerippt = Bündchen
  if (e.ab !== "ohne" && !ohne) {
    const B = e.ab === "ripp" ? 7 : 6, li = Math.hypot(i2[0] - i1[0], i2[1] - i1[1]), a = ewL(o1, o2, 1 - B / len), b = ewL(i1, i2, 1 - Math.min(B, li * .75) / li); o.fl.push([beide(g => `M${P(g(a))}L${P(g(o2))}L${P(g(i2))}L${P(g(b))}Z`), eigen("fb") ? c("fb") : "", "M" + P(a) + "L" + P(b) + "M" + P(m(a)) + "L" + P(m(b))]);
    if (e.ab === "ripp") for (let k = 1; k < 6; k++) o.x += beide(g => `M${P(g(ewL(a, b, k / 6)))}L${P(g(ewL(o2, i2, k / 6)))}`); else o.n += beide(g => `M${P(g(ewL(a, o2, .28)))}L${P(g(ewL(b, i2, .28)))}`);
  } else if (!ohne) { const t = 1 - 3 / len; o.n += beide(g => `M${P(g(ewL(ewL(o1, o2, t), ewL(i1, i2, t), .08)))}L${P(g(ewL(ewL(o1, o2, t), ewL(i1, i2, t), .92)))}`); }
  if (e.sb !== "ohne") { const y = H - (e.sb === "ripp" ? 7 : 5); o.fl.push([`M${lx} ${y}H${sx}V${H}H${lx}Z`, eigen("fs") ? c("fs") : "", `M${lx} ${y}H${sx}`]); if (e.sb === "ripp") for (let x = lx + 2.5; x < sx; x += 3.2) o.x += `M${ewZ(x)} ${y}V${H}`; else o.n += `M${lx + 1} ${y + 1.4}H${sx - 1}`; }
  else o.n += `M${lx + 1} ${H - 3}H${sx - 1}`;
  // Struktur
  const zeilen = (y0, dy, dx, g) => { let d = "", r = 0; for (let y = y0; y < 100; y += dy, r++) for (let x = 3 + (r % 2) * dx / 2; x < 98; x += dx) d += g(ewZ(x), ewZ(y)); return d; }, linien = dx => { let d = ""; for (let x = 3; x < 98; x += dx) d += `M${ewZ(x)} 12V100`; return d; };
  o.st = {pique:() => zeilen(18, 2.6, 3.2, (x, y) => `M${x} ${y}h.01`), ripp:() => linien(3), cord:() => linien(1.9), strick:() => zeilen(17, 3.4, 4, (x, y) => `M${x} ${y}l1.200 2 1.200 -2`), waffel:() => linien(4) + (() => { let d = ""; for (let y = 16; y < 100; y += 4) d += `M3 ${y}H97`; return d; })(), teddy:() => zeilen(18, 4.4, 5.8, (x, y) => `M${x} ${y}c.3 -1.800 2.600 -1.800 2.600 0s-1.600 1.500 -1.700 .2`),
    zopf:() => { const zug = X => [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const y = 24 + k * 8; return `M${X - 2} ${y}c4 2.500 4 5.500 0 8M${X + 2} ${y}c-4 2.500 -4 5.500 0 8`; }).join("") + `M${X - 4.5} 20V90M${X + 4.5} 20V90`; return zug(36) + zug(64) + (e.zu === "ohne" ? "M50 24V90M47 24V90M53 24V90" : ""); }}[e.stoff]?.() || "";
  // Kragen
  const K = "stoff:" + c("fk"), fein = "fein:" + c("fk"), dunkel = "tief:" + c("fk"), rippK = strickig || e.stoff === "sweat" || e.stoff === "teddy";
  if (hinten) {
    if (kap) o.z.push([KAPH, K], ["M38 13C42 8 58 8 62 13C58 19 42 19 38 13Z", dunkel], ["M36 21C40 32 45 37 50 37C55 37 60 32 64 21", fein]);
    else if (e.kragen === "roll") o.z.push(["M34 16C35 9 36 3 39 2.500H61C64 3 65 9 66 16C58 21 42 21 34 16Z", K], ["M36.500 9Q50 13 63.500 9", fein]);
    else if (e.kragen === "steh") o.z.push([STEHH, K]);
    else if (e.kragen === "spitz" || e.kragen === "bubi") o.z.push(["M34.500 14C41 7 59 7 65.500 14L68 21C58 25 42 25 32 21Z", K]);
    else o.z.push([ohne ? "M36 14C41 21 59 21 64 14L67 15.500C61 25 39 25 33 15.500Z" : NACKH, K]);
    if (ohne || EWHALS[e.kragen]) o.b = o.b.replace(EWHALS[offen][0], EWHALS.rund[0]); if (EWHALS[e.kragen]) o.h = NACK;
    return o;
  }
  // Verschluss zuerst, der Kragen liegt darüber
  const ende = e.zu === "knoepfe" || e.zu === "zip" ? H : Math.min(start + 25, H - 14);
  if (e.zu === "leiste" || e.zu === "knoepfe") {
    const v = e.kragen === "v" && e.zu === "knoepfe"; o.z.push([v ? `M46.700 ${start - 3}L50 ${start}L53.300 ${start - 3}V${H}H46.700Z` : `M46.700 ${start - 5}H53.300V${ende}H46.700Z`, "stoff:" + c("fv")]);
    if (e.zu === "leiste") o.z.push([`M46.700 ${ende - 3}H53.300`, "fein:" + c("fv")]); const n = e.zu === "leiste" ? 3 : Math.round((H - start - 6) / 10) + 1, a = start + 4, z = e.zu === "leiste" ? ende - 6 : H - 5; for (let k = 0; k < n; k++) o.t.push([50, ewZ(a + (z - a) * k / (n - 1))]);
  }
  if (e.zu === "halbzip" || e.zu === "zip") o.z.push([`M50 ${start - 1}V${ende}`, e.fv ? "reiss:" + c("fv") : "zip"]);
  if (kap) { o.h = "M31 21C25 -2 75 -2 69 21C62 33 38 33 31 21Z"; o.z.push(["M37 15C40 6 60 6 63 15C59 23 41 23 37 15Z", dunkel], ["M31 21C28 11 33 5 38 5C36 14 44 24 50 27C56 24 64 14 62 5C67 5 72 11 69 21C63 32 56 32 50 30C44 32 37 32 31 21Z", K], ["M43.500 28L42 43M56.500 28L58 45", e.fo ? "schnur:" + c("fo") : "band"]); o.hf = c("fk"); }
  else if (e.kragen === "steh") { if (e.zu === "ohne" || e.zu === "knoepfe") o.z.push(["M36 15.500C36 11 36.500 7.500 38 6.500H62C63.500 7.500 64 11 64 15.500C58 21 42 21 36 15.500Z", K], ["M38 6.500Q50 11 62 6.500", fein]); else o.z.push([STEH[0][0], dunkel], [STEH[1][0], K]); }
  else if (e.kragen === "roll") { o.z.push(["M34 16C35 9 36 3 39 2.500H61C64 3 65 9 66 16C58 23 42 23 34 16Z", K], ["M39 2.500Q50 6.500 61 2.500M35 14Q50 20 65 14", fein]); if (rippK) o.z.push(["M40 6V15M44 7V17M48 7.500V17.500M52 7.500V17.500M56 7V17M60 6V15", fein]); }
  else if (e.kragen === "spitz") { o.h = NACK; o.hf = c("fk"); o.z.push(["M36 14L50 24L41.500 35L31 17ZM64 14L50 24L58.500 35L69 17Z", K]); }
  else if (e.kragen === "bubi") { o.h = NACK; o.hf = c("fk"); o.z.push(["M36 14C40 19 45 22 50 23.500C50.500 30 45 35 39 32.500C33 30 30 23 31 16.500ZM64 14C60 19 55 22 50 23.500C49.500 30 55 35 61 32.500C67 30 70 23 69 16.500Z", K]); }
  else {
    o.h = {rund:NACK, tief:"M36 14C42 9 58 9 64 14C62 35 38 35 36 14Z", v:"M36 14C42 9 58 9 64 14L50 36Z"}[e.kragen]; o.hf = c("fk");
    const v = e.kragen === "v"; o.z.push([v ? "M36 14L50 34L64 14L67.500 15.600L50 40.500L32.500 15.600Z" : e.kragen === "tief" ? "M36 14C38 33 62 33 64 14L67.500 15.600C65 39 35 39 32.500 15.600Z" : "M36 14C41 21 59 21 64 14L67.500 15.700C61 27 39 27 32.500 15.700Z", K]);
    if (rippK && !v) o.z.push([e.kragen === "tief" ? "M38 25.500L35.500 27M42.500 28.500L41 32M47.500 29.800L47 33.500M52.500 29.800L53 33.500M57.500 28.500L59 32M62 25.500L64.500 27" : "M41 18L38.500 21.500M45.500 19.500L44.500 23.500M50 20V24.300M54.500 19.500L55.500 23.500M59 18L61.500 21.500", fein]);
  }
  // Ohne Ärmel: Einfassung am Armausschnitt
  if (ohne) o.n += `M70.800 17.200C67.300 27 69.300 38.500 ${sx - 1.8} 47M29.200 17.200C32.700 27 30.700 38.500 ${lx + 1.8} 47`;
  if (e.tasche === "brust") o.tl = "M56.500 41H68.500V52L62.500 55L56.500 52Z", o.n += "M57.300 43.500H67.700";
  if (e.tasche === "kaenguru") o.tl = e.zu === "zip" || e.zu === "knoepfe" ? `M46 ${H - 28}H37L30 ${H - 9}H46ZM54 ${H - 28}H63L70 ${H - 9}H54Z` : `M37 ${H - 28}H63L70 ${H - 9}H30Z`;
  if (e.tasche === "seite") o.l += `M${lx + 9} ${H - 32}L${lx + 5} ${H - 16}M${lx + 11} ${H - 31.500}L${lx + 7} ${H - 15.500}L${lx + 5} ${H - 16}M${lx + 9} ${H - 32}L${lx + 11} ${H - 31.500}M${sx - 9} ${H - 32}L${sx - 5} ${H - 16}M${sx - 11} ${H - 31.500}L${sx - 7} ${H - 15.500}L${sx - 5} ${H - 16}M${sx - 9} ${H - 32}L${sx - 11} ${H - 31.500}`;
  return o;
}
// ---------- Oberfläche ----------
const entwurfSvg = (e, color, back) => drawnSvg(entwurfArt(e), color, {entwurf:e, back:!!back});
const EWTABS = {form:["Form", ["aermel", "schnitt", "laenge"]], kragen:["Kragen", ["kragen", "zu"]], stoff:["Stoff", ["stoff", "muster"]], bund:["Bund", ["ab", "sb", "tasche"]], farbe:["Farbe", []], name:["Name", []]};
const EWHTABS = {form:["Form", ["laenge", "schnitt"]], bund:["Bund", ["bund", "saum"]], stoff:["Stoff", ["stoff", "muster", "falte"]], tasche:["Taschen", ["tasche"]], farbe:["Farbe", []], name:["Name", []]};
EWART.oben.tabs = EWTABS; EWART.hose.tabs = EWHTABS; const ewTabs = e => ewVon(e).tabs;
let ew = null; // {id, e, color, tab, teil, name, back}
const ewDa = {
  fk:() => true, fa:e => e.aermel !== "ohne", fb:e => !!e.was || e.ab !== "ohne" && e.aermel !== "ohne", fl:() => true, fr:() => true, fs:e => !/ohne|fransen/.test(e.saum || e.sb), fm:e => e.muster !== "ohne", fv:e => e.was === "rock" ? e.vorne === "knoepfe" : e.zu !== "ohne",
  fp:e => e.was === "latz" ? e.zu !== "band" : e.was ? e.bund === "knopf" || e.vorne === "knoepfe" : e.zu === "leiste" || e.zu === "knoepfe", fo:e => e.was ? e.bund === "kordel" || e.vorne === "wickel" : e.kragen === "kapuze", ft:e => /brust|kaenguru|cargo|auf/.test(e.tasche) || /eine|zwei/.test(e.ltasche), fn:() => true
}, ewHat = (k, e) => (ewVon(e).da?.[k] || ewDa[k])(e), ewTeile = e => Object.keys(ewFarben(e)).filter(k => ewHat(k, e));
// Diese Farben stehen direkt bei der Auswahl. "" = ganzes Teil
const EWBEI = {laenge:[""], stoff:["", "fn"], muster:["fm"], aermel:["fa"], kragen:["fk", "fo"], zu:["fv", "fp"], ab:["fb"], sb:["fs"], bund:["fb", "fp", "fo"], saum:["fs"], tasche:["ft"], ltasche:["ft"], latz:["fl"], traeger:["fr"], vorne:["fv", "fp", "fo"]};
// Ohne eigene Wahl: Muster hebt sich ab, Knöpfe, Kordeln und Nähte richten sich nach dem Stoff
const ewOhne = k => k === "fm" ? isDark(farbX(ew.color)) ? "weiß" : "navy" : /f[npo]/.test(k) || k === "fv" && /zip/.test(ew.e.zu) ? "" : ew.color, ewIst = k => k ? ew.e[k] || ewOhne(k) : ew.color, ewEigen = k => k === "fm" || !ewOhne(k), ewN = k => k ? ewFarben(ew.e)[k] : "Ganzes Teil";
const ewPunkt = k => `<i${ewIst(k) ? ` style="background:${farbX(ewIst(k))}"` : ` class="auto"`}></i>`;
const ewSagt = k => { const an = ewIst(k); return `${ewN(k)}: ${!an ? "Automatisch" : an[0] === "#" ? `Eigene Farbe, ähnlich wie ${nameOf(an)}` : an[0].toUpperCase() + an.slice(1)}`; };
// Farbe wählen: fertige Farben oder die Wege aus farbe.js (mischen, Pipette, Kamera)
const ewPalette = k => { const an = ewIst(k), weg = ew.weg; return `<div class="ewpal" data-t="${k}"><div class="seg breit" role="group" aria-label="Farbe wählen mit">${Object.entries(WAYS).map(([v, n]) => `<button type="button" data-a="ewweg" data-v="${v}" aria-pressed="${v === weg}">${n}</button>`).join("")}</div>${weg === "farben" ? `<div class="sw all" role="group" aria-label="Farbe: ${ewN(k)}">${Object.keys(COLORS).map(c => `<button type="button" data-a="ewfarbe" data-t="${k}" data-v="${c}" aria-pressed="${c === an}" aria-label="${c}"><i style="background:${COLORS[c].x}"></i></button>`).join("")}</div>` : `<div class="ewweg">${wayHtml(weg)}</div>`}<p class="sm mut ewsagt">${ewSagt(k)}</p>${k ? `<button type="button" class="link" data-a="ewgleich" data-t="${k}"${ew.e[k] ? "" : " hidden"}>${ewEigen(k) ? "Farbe zurücksetzen" : "Wie das ganze Teil"}</button>` : ""}</div>`; };
// Freie Farbe aus farbe.js: Vorschau höchstens einmal je Bild, die kleinen Bilder erst, wenn der Finger ruht
function ewHexSetzen(me, hex) {
  const t = me.teil; me.hex = hex; if (t) ew.e[t] = hex; else ew.color = hex; if (me.wart) return; me.wart = true;
  requestAnimationFrame(() => {
    me.wart = false; if (ew?.frei !== me) return; ewBild(); const p = $("#ew .ewpal"); p.querySelector(".ewsagt").textContent = ewSagt(t); const l = p.querySelector("[data-a=ewgleich]"); if (l) l.hidden = false;
    for (const b of document.querySelectorAll("#ew :is([data-a=ewteil],[data-a=ewauf])")) b.querySelector("i").outerHTML = ewPunkt(b.dataset.v);
    clearTimeout(me.ruhe); me.ruhe = setTimeout(() => { if (ew?.frei === me) for (const b of document.querySelectorAll("#ew .ewk")) { const s = b.firstChild; s.classList.toggle("dunkel", isLight(ew.color)); s.firstChild.src = ewKachel(b.dataset); } }, 180);
  });
}
const ewKachel = d => entwurfSvg(d.a === "ewwas" ? d.v === ewWas(ew.e) ? ew.e : ew.sonst[d.v] || EWART[d.v].start : {...ew.e, ...ewVon(ew.e).stell?.(ew.e, d.k, d.v), [d.k]:d.v}, ew.color);
function entwurfSheet(id) {
  const i = id && byId(id), e = entwurfPruefen(i?.entwurf) || {...EWSTART}, me = ew = {id:i ? id : null, e, color:i ? ewFarbe(i) : "navy", tab:"form", teil:"", auf:null, weg:"farben", frei:null, sonst:{}, name:i?.name && i.name !== entwurfName(e) ? i.name : "", back:false};
  sheet(i ? "Entwurf ändern" : "Selbst gestalten", `<div id="ew"><button type="button" class="hero" data-a="ewwenden" aria-label="Umdrehen"><img alt="Dein Entwurf" draggable="false"><span class="seite sm"></span></button><div class="chips ewt" role="group" aria-label="Bereich"></div><div class="ewahl"></div><button class="btn main" data-a="ewsave">${i ? "Übernehmen" : "In meinen Schrank"}</button></div>`, {full:true, onClose() { stopCam(); if (ew === me) ew = null; }});
  ewZeigen(true);
}
function ewBild() {
  const r = $("#ew"), im = r.querySelector(".hero img"), h = r.querySelector(".hero"); im.src = entwurfSvg(ew.e, ew.color, ew.back); h.classList.toggle("dunkel", isLight(ew.color)); const flach = TYPES[entwurfArt(ew.e)].c === "acc"; h.disabled = flach; h.setAttribute("aria-label", flach ? "Dein Entwurf" : "Umdrehen"); r.querySelector(".seite").textContent = flach ? "" : ew.back ? "Hinten" : "Vorne";
}
function ewZeigen(oben) {
  const r = $("#ew"), w = r.querySelector(".ewahl"), y = w.scrollTop, {e, tab} = ew; stopCam(); ewBild();
  const T = ewTabs(e), L = ewFeld(e), art = ewWas(e), t = r.querySelector(".ewt"); if (t.dataset.art !== art) { t.dataset.art = art; t.innerHTML = Object.entries(T).map(([k, [n]]) => `<button type="button" class="chip" data-a="ewtab" data-v="${k}">${n}</button>`).join(""); }
  r.querySelectorAll("[data-a=ewtab]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === tab));
  const kachel = (k, v, n) => { const zoom = /^(kragen|zu|stoff|bund|latz|traeger|ltasche)$/.test(k) ? ` z-${e.was === "latz" && k !== "stoff" ? "latz" : k}` : ""; return `<button type="button" class="ewk${zoom}" data-a="ewset" data-k="${k}" data-v="${v}" aria-pressed="${e[k] === v}"><span${isLight(ew.color) ? ` class="dunkel"` : ""}><img src="${ewKachel({k, v})}" alt="" draggable="false"></span>${n}</button>`; };
  const farben = k => ((ewVon(e).bei || EWBEI)[k] || []).filter(f => !f || ewFarben(e)[f] && ewHat(f, e));
  const was = tab !== "form" || ew.id ? "" : `<section role="group" aria-label="Was"><div class="ewr was">${Object.entries(EWART).filter(([k]) => k !== "rock" || k === art || S.profile.gender !== "m").map(([k, {n}]) => `<button type="button" class="ewk" data-a="ewwas" data-v="${k}" aria-pressed="${k === art}"><span${isLight(ew.color) ? ` class="dunkel"` : ""}><img src="${ewKachel({a:"ewwas", v:k})}" alt="" draggable="false"></span>${n}</button>`).join("")}</div></section>`;
  let html = was + T[tab][1].map(k => k === "ab" && e.aermel === "ohne" || ewVon(e).fehlt?.(k, e) ? "" : `<section role="group" aria-label="${L[k][0]}"><div class="ewh"><h3>${L[k][0]}</h3>${farben(k).map(f => `<button type="button" data-a="ewauf" data-v="${f}" aria-expanded="${ew.auf === f}">${ewPunkt(f)}${farben(k).length > 1 || !f ? ewN(f) : "Farbe"}</button>`).join("")}</div>${farben(k).includes(ew.auf) ? ewPalette(ew.auf) : ""}<div class="ewr">${Object.entries(L[k][1]).map(([v, n]) => kachel(k, v, n)).join("")}</div></section>`).join("");
  if (tab === "farbe") {
    const l = ["", ...ewTeile(e)]; if (!l.includes(ew.teil)) ew.teil = "";
    html = `<div class="chips wrap" role="group" aria-label="Welcher Bereich">${l.map(k => `<button type="button" class="chip" data-a="ewteil" data-v="${k}" aria-pressed="${ew.teil === k}">${ewPunkt(k)}${ewN(k)}</button>`).join("")}</div>${ewPalette(ew.teil)}`;
  }
  if (tab === "name") html = `<label class="field">Name<input maxlength="40" data-c="ewname" value="${esc(ew.name)}" placeholder="${esc(entwurfName(e) || TYPES[entwurfArt(e)].n)}"></label><p class="sm mut">unfld plant es ein wie: ${TYPES[entwurfArt(e)].n}. Danach richten sich Wärme, Anlass und Waschen.</p>`;
  w.innerHTML = html; w.scrollTop = oben ? 0 : y;
  const p = w.querySelector(".ewpal"); ew.frei = null; if (p && ew.weg !== "farben") { const k = p.dataset.t, an = ewIst(k); ew.frei = {mode:ew.weg, teil:k, hex:an[0] === "#" ? an : null, start:farbX(an || ew.color), bild:entwurfSvg(e, ew.color)}; wayStart(); }
}
const ewFokus = q => $(`#ew .ewahl ${q}`)?.focus({preventScroll:true});
// Die Kamera misst laufend. Beim Wechsel zu einem anderen Bereich darf sie dessen Farbe nicht gleich überschreiben.
const ewOhneKamera = () => { if (ew.weg === "kamera") ew.weg = "farben"; };
const ENTWURF = {
  entwurf:b => entwurfSheet(b.dataset.id), ewtab(b) { ewOhneKamera(); ew.tab = b.dataset.v; ew.auf = null; ewZeigen(true); b.scrollIntoView({inline:"center", block:"nearest", behavior:calm() ? "auto" : "smooth"}); },
  ewset(b) { const {k, v} = b.dataset; Object.assign(ew.e, ewVon(ew.e).stell?.(ew.e, k, v)); ew.e[k] = v; if (!/^(ab|sb|saum|tasche)$/.test(k) || k === "tasche" && !ew.e.was) ew.back = false; buzz(6); ewZeigen(); ewFokus(`[data-k=${k}][data-v=${v}]`); },
  ewwas(b) { const v = b.dataset.v; const war = ewWas(ew.e); if (v === war) return; ew.sonst[war] = ew.e; ew.e = ew.sonst[v] || {...EWART[v].start}; ew.teil = ""; ew.auf = null; ew.back = false; buzz(6); ewZeigen(true); ewFokus(`[data-a=ewwas][data-v=${v}]`); },
  ewweg(b) { const v = b.dataset.v; if (ew.weg === v) return; ew.weg = v; ewZeigen(); ewFokus(`[data-a=ewweg][data-v=${v}]`); $("#ew .ewpal").scrollIntoView({block:"start", behavior:calm() ? "auto" : "smooth"}); },
  ewteil(b) { ewOhneKamera(); ew.teil = b.dataset.v; ewZeigen(); ewFokus(`[data-a=ewteil][data-v="${ew.teil}"]`); },
  ewfarbe(b) { const {v, t} = b.dataset; if (!t) ew.color = v; else if (!ewEigen(t) && v === ew.color) delete ew.e[t]; else ew.e[t] = v; buzz(6); ewZeigen(); ewFokus(`[data-a=ewfarbe][data-t="${t}"][data-v="${v}"]`); },
  ewgleich(b) { const t = b.dataset.t; ewOhneKamera(); delete ew.e[t]; ewZeigen(); ewFokus(ew.tab === "farbe" ? `[data-a=ewteil][data-v="${t}"]` : `[data-a=ewauf][data-v="${t}"]`); },
  ewauf(b) { const v = b.dataset.v; ewOhneKamera(); ew.auf = ew.auf === v ? null : v; ewZeigen(); ewFokus(`[data-a=ewauf][data-v="${v}"]`); if (ew.auf !== null) $("#ew .ewpal")?.scrollIntoView({block:"nearest", behavior:calm() ? "auto" : "smooth"}); },
  ewwenden() { ew.back = !ew.back; ewBild(); },
  ewsave() {
    const {id, e} = ew, eigen = ewHex(ew.color), color = eigen ? nameOf(ew.color) : ew.color, name = ew.name.trim() || entwurfName(e), art = entwurfArt(e); let i = id && byId(id); if (eigen) e.hex = ew.color; else delete e.hex; stopCam();
    if (i) { const vor = entwurfPruefen(i.entwurf), alt = JSON.stringify(i), n = {...i, color, entwurf:e, name:name || undefined, ...(i.type === entwurfArt(vor) ? {type:art} : {})}; Object.assign(i, n); if (!name) delete i.name; if (!save()) { for (const k of Object.keys(i)) delete i[k]; Object.assign(i, JSON.parse(alt)); return; } render(); itemSheet(id); toast("Entwurf geändert"); return; }
    i = addItem({type:art, color, name:name || undefined, entwurf:e}); if (!save()) { S.items = S.items.filter(x => x !== i); return; } S.ready = true; save(); buzz(8); closeSheet(); go("schrank"); toast("Dein Teil hängt jetzt im Schrank");
  }
};
document.addEventListener("input", e => { if (e.target.dataset.c === "ewname" && ew) ew.name = e.target.value; });
