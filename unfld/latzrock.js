// Selbst gestalten, zweiter Teil: Latzhosen (was:"latz") und Röcke (was:"rock"). Ergänzt EWART aus entwurf.js.
"use strict";
// ---------- Latzhosen ----------
const EWL = {
  laenge:EWH.laenge, schnitt:EWH.schnitt,
  latz:["Latz", {klassisch:"Klassisch", eckig:"Eckig", rund:"Rund", herz:"Herz", tief:"Niedrig"}],
  traeger:["Träger", {breit:"Breit", schmal:"Schmal"}],
  zu:["Verschluss", {schnalle:"Schnallen", knopf:"Knöpfe", band:"Gebunden"}],
  stoff:["Struktur", {denim:"Denim", cord:"Cord", glatt:"Glatt", leinen:"Leinen"}],
  muster:EWH.muster, saum:EWH.saum,
  ltasche:["Tasche am Latz", {ohne:"Keine", eine:"Eine", zwei:"Zwei"}],
  tasche:EWH.tasche
};
const EWLSTART = {was:"latz", laenge:"lang", schnitt:"gerade", latz:"klassisch", traeger:"breit", zu:"schnalle", stoff:"denim", muster:"ohne", saum:"ohne", ltasche:"eine", tasche:"jeans"};
// Je Latz: Oberkante und Mitte des linken Trägers, dazu der Umriss vom Bund links zum Bund rechts
const LATZFORM = {
  klassisch:[15, 42.8, "Q39 26 41 15H59Q61 26 64 32"], eckig:[15, 40.5, "L37 15H63L64 32"], tief:[22, 42.8, "Q38.500 28 40 22H60Q61.500 28 64 32"],
  rund:[15, 43, "Q38.500 25 39.500 20Q41 14 50 14Q59 14 60.500 20Q61.500 25 64 32"], herz:[15, 43, "C38 25 36 13.500 43.500 13.500Q48 13.500 50 18Q52 13.500 56.500 13.500C64 13.500 62 25 64 32"]
};
// Die Beine sind die der Hose, verkleinert und nach unten geschoben, damit oben Platz für den Latz ist
const LATZX = .7, LATZY = .7356, latzPunkt = ([x, y]) => [50 + (x - 50) * LATZX, 32 + (y - 7) * LATZY];
const latzPfad = d => (d || "").replace(/([a-zA-Z])([^a-zA-Z]*)/g, (_, k, r) => {
  const z = (r.match(/-?\d*\.?\d+/g) || []).map(Number), gross = k === k.toUpperCase(), X = v => gross ? 50 + (v - 50) * LATZX : v * LATZX, Y = v => gross ? 32 + (v - 7) * LATZY : v * LATZY, K = k.toUpperCase();
  return k + z.map((v, n) => ewZ(K === "H" ? X(v) : K === "V" ? Y(v) : n % 2 ? Y(v) : X(v))).join(" ");
});
function latzTeile(e, farbe, hinten) {
  const h = hosenTeile({...e, bund:"knopf", falte:"ohne"}, farbe, hinten), w = latzPfad, c = k => farbX(e[k]), denim = e.stoff === "denim", [T, X, rand] = LATZFORM[e.latz], beide = g => g(x => x) + g(ewM), P = ewP;
  const {H, aus, inn} = hosenForm(e), breit = e.traeger === "breit" ? 4.6 : 2.6, tr = e.fr ? "stoff:" + c("fr") : "stoff";
  const o = {b:"M36 32" + (hinten ? "Q41 29 46 21H54Q59 29 64 32" : rand) + w("L" + h.b.slice(h.b.indexOf("Q50 9 ") + 6)), h:"", s:w(h.s), f:w(h.f), x:w(h.x), tl:w(h.tl), tlf:h.tlf, naht:h.naht, nahtf:h.nahtf, knopf:h.knopf, leise:h.leise, z:[], t:[], fl:[], st:""};
  o.l = "M36 32Q50 34 64 32" + w(h.l.replace("M35 7.600V15.200M65 7.600V15.200" + (hinten ? "M50 8.500V16" : ""), "")); o.n = w(h.n.replace("M50 15.800C57 19 57 28 50.500 31", "")) + (hinten ? "" : "M37.800 34.200V36M62.200 34.200V36");
  // Latz, Muster und Bund. Das Muster läuft im Latz senkrecht weiter.
  if (e.fl) o.fl.push(["M30 0H70V32Q50 34 30 32Z", c("fl")]);
  for (const [d, f, l] of h.fl) if (d.startsWith("M28 0")) o.fl.push(["M30 32Q50 34 70 32V37.300Q50 39.300 30 37.300Z", e.fb ? c("fb") : ""]); else o.fl.push([w(d), f, w(l)]);
  const fm = e.fm ? c("fm") : isDark(farbX(farbe)) ? COLORS["weiß"].x : COLORS.navy.x, n = e.muster === "nadel" ? 6 : e.muster === "laengs" ? 4 : 0;
  if (n) { let d = ""; const br = (e.muster === "nadel" ? .55 : 1.8) * LATZX; for (let k = 0; k < n; k++) d += beide(g => { const x = 50 + 14 * (k + .5) / n; return `M${P(g([x, 4]))}L${P(g([x + br, 4]))}L${P(g([x + br, 34]))}L${P(g([x, 34]))}Z`; }); o.fl.splice(e.fl ? 1 : 0, 0, [d, fm]); }
  // Struktur über Latz und Beine
  if (denim) for (let x = -96; x < 100; x += 2.2) o.st += `M${ewZ(x)} 100l100 -100`;
  if (e.stoff === "leinen") { for (let x = 26; x < 76; x += 1.9) o.st += `M${ewZ(x)} 10V100`; for (let y = 12; y < 100; y += 2.3) o.st += `M24 ${ewZ(y)}H76`; }
  if (e.stoff === "cord") for (let k = 1; k < 8; k++) o.st += beide(g => { const l = [[50 + 1.75 * k, 10]]; for (let m = 0; m <= 6; m++) { const y = 10 + (H - 8) * m / 6; l.push(latzPunkt([inn(y) + (aus(y) - inn(y)) * k / 8, y])); } return "M" + l.map(q => P(g(q))).join("L"); });
  // Träger: vorn vom Latz über die Schulter, hinten gekreuzt
  if (hinten) { o.z.push([beide(g => `M${P(g([44 - breit / 2, 7]))}L${P(g([44 + breit / 2, 7]))}L${P(g([52 + breit / 2, 22.500]))}L${P(g([52 - breit / 2, 22.500]))}Z`), tr]); return o; }
  const S = Math.min(X, 43.4), U = T + 3.4; o.h = beide(g => `M${P(g([S - breit / 2, 7]))}L${P(g([S + breit / 2, 7]))}L${P(g([54, T + 3]))}L${P(g([54 - breit, T + 3]))}Z`); o.hf = e.fr ? c("fr") : undefined;
  o.z.push([beide(g => `M${P(g([X - breit / 2, U]))}L${P(g([S - breit / 2, 7]))}L${P(g([S + breit / 2, 7]))}L${P(g([X + breit / 2, U]))}Z`), tr]);
  if (e.zu === "schnalle") o.z.push([beide(g => `M${P(g([X - breit / 2 - .7, T - .5]))}L${P(g([X + breit / 2 + .7, T - .5]))}L${P(g([X + breit / 2 + .7, U]))}L${P(g([X - breit / 2 - .7, U]))}Z`), e.fp ? "stoff:" + c("fp") : "schnalle"]);
  if (e.zu === "knopf") o.t.push([X, U - 1.6], [100 - X, U - 1.6]);
  if (e.zu === "band") o.z.push([beide(g => { const q = (a, b) => P(g([X + a, T + 2 + b])); return `M${q(0, 0)}C${q(-5, -4)} ${q(-6, 3)} ${q(0, 0)}C${q(5, -4)} ${q(6, 3)} ${q(0, 0)}M${q(0, 0)}L${q(-2.2, 5.5)}M${q(0, 0)}L${q(2.2, 5.5)}`; }), "schnur:" + (e.fr ? c("fr") : farbX(farbe))]);
  const a = e.latz === "tief" ? 26 : T + 7, t = e.latz === "tief" ? 4 : 5.5, tasche = (x, br) => { o.tl += `M${x} ${a}H${x + br}V${a + t}L${x + br / 2} ${a + t + 2}L${x} ${a + t}Z`; o.n += `M${x + .7} ${a + 1.8}H${x + br - .7}`; };
  if (e.ltasche === "eine") tasche(44.5, 11); if (e.ltasche === "zwei") { tasche(41.5, 7.3); tasche(51.2, 7.3); }
  return o;
}
EWART.latz = {
  n:"Latzhose", feld:EWL, farben:{fl:"Latz", fr:"Träger", fb:"Bund", fs:"Hosenbein unten", fm:"Muster", fp:"Schnallen und Knöpfe", ft:"Taschen", fn:"Nähte"}, start:EWLSTART,
  tabs:{form:["Form", ["laenge", "schnitt"]], latz:["Latz", ["latz", "traeger", "zu"]], stoff:["Stoff", ["stoff", "muster"]], tasche:["Taschen", ["ltasche", "tasche"]], bund:["Saum", ["saum"]], farbe:["Farbe", []], name:["Name", []]},
  passt:t => t === "dungarees", art:() => "dungarees", teile:latzTeile,
  name:e => /kurz|knie/.test(e.laenge) ? "Kurze Latzhose" : e.stoff === "cord" ? "Cordlatzhose" : e.stoff === "leinen" ? "Leinenlatzhose" : ""
};
// ---------- Röcke ----------
const EWR = {
  laenge:["Länge", {mini:"Mini", knie:"Bis zum Knie", midi:"Midi", maxi:"Maxi"}],
  schnitt:["Schnitt", {eng:"Eng", gerade:"Gerade", a:"A-Linie", weit:"Weit"}],
  falten:["Falten", {ohne:"Ohne", locker:"Locker", plissee:"Plissee", stufen:"Stufen"}],
  vorne:["Vorne", {ohne:"Schlicht", knoepfe:"Knopfleiste", wickel:"Gewickelt", schlitz:"Schlitz"}],
  bund:["Bund", {glatt:"Glatt", knopf:"Mit Knopf", gummi:"Gummizug", kordel:"Mit Kordel"}],
  saum:["Saum", {ohne:"Einfach", breit:"Abgesetzt", fransen:"Fransen"}],
  stoff:["Struktur", {glatt:"Glatt", denim:"Denim", cord:"Cord", leinen:"Leinen", strick:"Strick"}],
  muster:["Muster", {ohne:"Keins", quer:"Ringel", laengs:"Längsstreifen", punkte:"Punkte", karo:"Karo"}],
  tasche:["Taschen", {ohne:"Keine", schraeg:"Schräg", jeans:"Jeans", auf:"Aufgesetzt"}]
};
const EWRSTART = {was:"rock", laenge:"knie", schnitt:"a", falten:"ohne", vorne:"ohne", bund:"glatt", saum:"ohne", stoff:"glatt", muster:"ohne", tasche:"ohne"};
// Halbe Breite an der Hüfte und ganz unten (Maxi), Bogen am Saum
const ROCKFORM = {eng:[22.5, 19.5, 1], gerade:[22.5, 24, 1.5], a:[23, 37, 3], weit:[25, 46.5, 4]}, ROCKLANG = {mini:41, knie:60, midi:76, maxi:92};
function rockTeile(e, farbe, hinten) {
  const [hu, un, bo] = ROCKFORM[e.schnitt], H = ROCKLANG[e.laenge], c = k => farbX(e[k]), denim = e.stoff === "denim", weich = un > hu ? .85 : 1;
  const halb = y => y <= 7 ? 20 : y < 24 ? 20 + (hu - 20) * Math.sqrt((y - 7) / 17) : hu + (un - hu) * ((y - 24) / 68) ** weich;
  // Punkt im Rock: t von -1 (links) bis 1 (rechts), y wie an der Seitennaht, zur Mitte hin mit Bogen
  const q = (t, y) => [50 + t * halb(y), y + (1 + (bo - 1) * Math.max(0, y - 7) / 85) * (1 - t * t)], P = (t, y) => ewP(q(t, y)), kette = l => l.map(ewP).join("L"), von = (a, b, n, f) => Array.from({length:n + 1}, (_, k) => f(a + (b - a) * k / n));
  const strahl = (t, a, b) => "M" + kette(von(a, b, 6, y => q(t, y))), bogen = (y, a = -1.05, b = 1.05) => "M" + kette(von(a, b, 12, t => q(t, y)));
  const flaeche = (a, b) => "M" + kette([...von(-1.1, 1.1, 12, t => q(t, a)), ...von(1.1, -1.1, 12, t => q(t, b))]) + "Z", bahn = (a, b, y0 = 0) => "M" + kette([...von(y0, H + 4, 6, y => q(a, y)), ...von(H + 4, y0, 6, y => q(b, y))]) + "Z";
  const schlitz = e.vorne === "schlitz" && !hinten, SL = Math.min(26, (H - 14) * .5), unten = von(1, -1, 24, t => q(t, H)); if (schlitz) unten.splice(6, 2, q(.52, H), q(.43, H - SL), q(.36, H));
  const o = {b:"M30 7Q50 9 " + kette([...von(7, H, 9, y => q(1, y)), ...unten, ...von(H, 7, 9, y => q(-1, y))]) + "Z", h:"M30 7Q50 4 70 7Q50 11 30 7Z", s:"", l:bogen(14), n:"", x:"", f:"", fl:[], z:[], t:[], st:"", tl:"", naht:denim ? 1 : 0, nahtf:e.fn && c("fn"), tlf:e.ft && c("ft"), knopf:e.fp ? c("fp") : denim ? "#c9a15c" : undefined, leise:denim || e.stoff === "leinen"};
  o.s = bahn(.8, 1.1, 14);
  const stufen = e.falten === "stufen" ? [1, 2].map(k => 14 + (H - 14) * k / 3) : [];
  if (e.falten === "ohne") o.f = e.schnitt === "eng" ? "" : strahl(-.55, H * .55, H - 6) + strahl(.55, H * .5, H - 6);
  if (e.falten === "locker") for (const [t, b] of [[-.72, .8], [-.42, .62], [-.14, .9], [.2, .7], [.48, .92], [.75, .66]]) { o.f += strahl(t, 15, 14 + (H - 14) * b); o.s += "M" + kette([q(t, 20), q(t + .1, H + 3), q(t, H + 3)]) + "Z"; }
  if (e.falten === "plissee") for (let k = -5; k < 6; k++) { const t = k / 5.5; o.l += strahl(t, 14, H); o.s += bahn(t, t + .07, 14); }
  for (const y of stufen) { o.l += bogen(y); for (let k = -9; k < 10; k++) o.f += strahl(k / 9.5, y + 1, y + (k % 2 ? 4 : 7)); }
  if (stufen.length) for (let k = -9; k < 10; k++) o.f += strahl(k / 9.5, 15, k % 2 ? 18 : 21);
  // Muster folgt der Form
  const fm = e.fm ? c("fm") : isDark(farbX(farbe)) ? COLORS["weiß"].x : COLORS.navy.x; let d = "";
  if (e.muster === "quer") for (let y = 18; y < H + 6; y += 7) d += flaeche(y, y + 3);
  if (e.muster === "laengs") for (let k = -5; k < 6; k++) d += bahn(k / 5.5 - .025, k / 5.5 + .025);
  if (e.muster === "karo") { for (let y = 20; y < H + 6; y += 9) d += flaeche(y, y + 1.1); for (let k = -4; k < 5; k++) d += bahn(k / 4.5 - .014, k / 4.5 + .014); }
  if (e.muster === "punkte") for (let y = 18, r = 0; y < H + 5; y += 6, r++) for (let k = -5; k < 6; k++) { const [x, z] = q((k + (r % 2) / 2) / 5.2, y); d += `M${ewZ(x - 1.1)} ${ewZ(z)}a1.100 1.100 0 1 0 2.200 0a1.100 1.100 0 1 0 -2.200 0Z`; }
  if (d) o.fl.push([d, fm]);
  // Bund und Saum
  o.fl.push([flaeche(-6, 14), e.fb ? c("fb") : ""]);
  if (e.saum === "breit") { const y = H - Math.min(7, H * .13); o.fl.push([flaeche(y, H + 8), e.fs ? c("fs") : "", bogen(y)]); } else if (e.saum === "ohne") o.n += schlitz ? bogen(H - 2.8, -.95, .33) + bogen(H - 2.8, .56, .95) : bogen(H - 2.8, -.95, .95);
  if (e.saum === "fransen") o.z.push([von(-.97, .97, 34, t => schlitz && t > .34 && t < .54 ? "" : `M${P(t, H)}l0 3.200`).join(""), "franse"]);
  if (e.bund === "gummi" || e.bund === "kordel") for (let x = 32; x < 70; x += 2.6) o.x += `M${ewZ(x)} 8V15.500`;
  if (e.bund === "knopf") { o.l += "M36 7.600V15.400M64 7.600V15.400"; if (!hinten) o.t.push([50, 11.7]); }
  if (e.bund === "kordel" && !hinten) o.z.push(["M47.500 13C45 20 46 26 45 31M52.500 13C55 20 53 25 54.500 29", e.fo ? "schnur:" + c("fo") : "band"]);
  // Struktur
  if (denim) for (let x = -80; x < 100; x += 2.4) o.st += `M${ewZ(x)} 100l85 -85`;
  if (e.stoff === "cord") for (let k = -13; k < 14; k++) o.st += strahl(k / 13.5, 15, H + 2);
  if (e.stoff === "leinen") { for (let x = 2; x < 99; x += 1.9) o.st += `M${ewZ(x)} 15V100`; for (let y = 17; y < 100; y += 2.3) o.st += `M2 ${ewZ(y)}H98`; }
  if (e.stoff === "strick") for (let y = 18, k = 0; y < 100; y += 3.4, k++) for (let x = 2 + k % 2 * 2; x < 98; x += 4) o.st += `M${x} ${ewZ(y)}l1.200 2 1.200 -2`;
  // Taschen
  if (hinten) { if (e.tasche === "jeans" && H > 45) o.n += TASCHE(33, 22) + TASCHE(55, 22); if (e.falten === "ohne") o.l += strahl(0, 15, H); return o; }
  if (e.tasche === "jeans") o.n += "M27 24Q39 24 40.500 15.500M73 24Q61 24 59.500 15.500";
  if (e.tasche === "schraeg") o.l += "M29.500 28L38.500 15.500M70.500 28L61.500 15.500";
  if (e.tasche === "auf") for (const x of [33, 56]) { o.tl += `M${x} 21H${x + 11}V31L${x + 5.5} 33.500L${x} 31Z`; o.n += `M${x + .8} 23.200H${x + 10.2}`; }
  // Vorderseite
  if (e.vorne === "knoepfe") { o.z.push([`M47.200 8.800H52.800V${ewZ(q(0, H)[1])}H47.200Z`, "stoff:" + (e.fv ? c("fv") : farbX(farbe))]); const n = Math.max(3, Math.round((H - 14) / 9)); o.t = [[50, 11.7]]; for (let k = 0; k < n; k++) o.t.push([50, ewZ(19 + (H - 24) * k / (n - 1))]); }
  if (e.vorne === "wickel") { const p = [q(-.55, 14), q(-.05, H * .55), q(.42, H)]; o.l += `M${ewP(p[0])}Q${ewP(p[1])} ${ewP(p[2])}`; o.s += `M${ewP(p[0])}Q${ewP(p[1])} ${ewP(p[2])}L${ewP([p[2][0] + 5, p[2][1]])}Q${ewP([p[1][0] + 5, p[1][1]])} ${ewP([p[0][0] + 2, p[0][1]])}Z`; o.z.push(["M36 12C29 6 27 15 36 12C43 6 45 15 36 12M36 12L32 25M36 12L39 23", "schnur:" + (e.fo ? c("fo") : e.fb ? c("fb") : farbX(farbe))]); }
  return o;
}
EWART.rock = {
  n:"Rock", feld:EWR, farben:{fb:"Bund", fs:"Saum", fm:"Muster", fv:"Knopfleiste", fp:"Knöpfe", fo:"Band", ft:"Taschen", fn:"Nähte"}, start:EWRSTART,
  tabs:{form:["Form", ["laenge", "schnitt", "falten"]], vorne:["Vorne", ["vorne"]], bund:["Bund", ["bund", "saum"]], stoff:["Stoff", ["stoff", "muster"]], tasche:["Taschen", ["tasche"]], farbe:["Farbe", []], name:["Name", []]},
  passt:t => ROCK.includes(t), art:e => e.stoff === "denim" ? "denimskirt" : e.stoff === "cord" ? "cordskirt" : "skirt", teile:rockTeile,
  name:e => e.falten === "plissee" ? "Plisseerock" : e.falten === "stufen" ? "Stufenrock" : e.vorne === "wickel" ? "Wickelrock" : /denim|cord/.test(e.stoff) ? "" : e.schnitt === "eng" && /knie|midi/.test(e.laenge) ? "Bleistiftrock" : e.laenge === "mini" ? "Minirock" : e.laenge === "maxi" ? "Maxirock" : ""
};
