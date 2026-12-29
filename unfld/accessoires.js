// Selbst gestalten, dritter Teil: Taschen, Mützen, Caps und Schals. Ergänzt EWART aus entwurf.js und zeichnet das Cap für zeichnen.js.
"use strict";
// Band mit gleicher Breite entlang einer Bézierkurve (3 oder 4 Punkte), als geschlossene Fläche
function accBand(q, br) {
  const n = 18, an = t => { let l = q; while (l.length > 1) l = l.slice(1).map((p, k) => ewL(l[k], p, t)); return l[0]; }, a = [], b = [];
  for (let k = 0; k <= n; k++) { const t = k / n, p = an(t), v = an(Math.min(1, t + .01)), u = an(Math.max(0, t - .01)), dx = v[0] - u[0], dy = v[1] - u[1], m = Math.hypot(dx, dy) || 1; a.push([p[0] - dy / m * br / 2, p[1] + dx / m * br / 2]); b.unshift([p[0] + dy / m * br / 2, p[1] - dx / m * br / 2]); }
  return "M" + [...a, ...b].map(ewP).join("L") + "Z";
}
const accArt = (e, k, art = "stoff") => e[k] ? (art === "stoff" || art === "tief" || art === "fein" ? art : "stoff") + ":" + farbX(e[k]) : art, accFm = (e, farbe) => e.fm ? farbX(e.fm) : isDark(farbX(farbe)) ? COLORS["weiß"].x : COLORS.navy.x;
// Muster und Strukturen über die ganze Fläche, der Umriss schneidet sie zu
const accMuster = {
  ohne:() => "", quer:() => { let d = ""; for (let y = 6; y < 100; y += 9) d += `M0 ${y}H100V${y + 4}H0Z`; return d; }, laengs:() => { let d = ""; for (let x = 4; x < 100; x += 8) d += `M${x} 0H${x + 2.6}V100H${x}Z`; return d; },
  karo:() => { let d = ""; for (let v = 5; v < 100; v += 11) d += `M0 ${v}H100V${v + 1.4}H0ZM${v} 0H${v + 1.4}V100H${v}ZM0 ${v + 3}H100V${v + 3.6}H0ZM${v + 3} 0H${v + 3.6}V100H${v + 3}Z`; return d; },
  punkte:() => { let d = "", r = 0; for (let y = 4; y < 100; y += 7, r++) for (let x = 2 + r % 2 * 4; x < 100; x += 8) d += `M${x - 1.3} ${y}a1.300 1.300 0 1 0 2.600 0a1.300 1.300 0 1 0 -2.600 0Z`; return d; }
};
const accLinien = dx => { let d = ""; for (let x = 1; x < 100; x += dx) d += `M${ewZ(x)} 0V100`; return d; }, accReihen = (dy, dx, f) => { let d = "", r = 0; for (let y = 3; y < 100; y += dy, r++) for (let x = 1 + r % 2 * dx / 2; x < 100; x += dx) d += f(ewZ(x), ewZ(y)); return d; };
const accStoff = {
  glatt:() => "", leder:() => accReihen(4.6, 5.8, (x, y) => `M${x} ${y}l1.600 .7`), cord:() => accLinien(2.1), denim:() => { let d = ""; for (let x = -96; x < 100; x += 2.3) d += `M${ewZ(x)} 100l100 -100`; return d; },
  canvas:() => { let d = accLinien(2.2); for (let y = 1; y < 100; y += 2.4) d += `M0 ${ewZ(y)}H100`; return d; }, stepp:() => { let d = ""; for (let x = -96; x < 200; x += 11) d += `M${x} 100l100 -100M${x} 0l100 100`; return d; },
  strick:() => accReihen(3.4, 4, (x, y) => `M${x} ${y}l1.200 2 1.200 -2`), ripp:() => accLinien(3.4), teddy:() => accReihen(4.4, 5.8, (x, y) => `M${x} ${y}c.3 -1.800 2.600 -1.800 2.600 0s-1.600 1.500 -1.700 .2`),
  zopf:() => [20, 35, 50, 65, 80].map(X => Array.from({length:13}, (_, k) => `M${X - 2} ${k * 8}c4 2.500 4 5.500 0 8M${X + 2} ${k * 8}c-4 2.500 -4 5.500 0 8`).join("") + `M${X - 4.5} 0V100M${X + 4.5} 0V100`).join("")
};
const accLeise = /leder|canvas|denim/, accGrund = (e, farbe) => ({s:"", l:"", n:"", x:"", f:"", fl:e.muster && accMuster[e.muster]?.() ? [[accMuster[e.muster](), accFm(e, farbe)]] : [], z:[], t:[], st:accStoff[e.stoff](), leise:accLeise.test(e.stoff), nahtf:e.fn && farbX(e.fn)});
const accSpiegel = f => f(x => x) + f(ewM);

// ---------- Taschen ----------
const EWTA = {
  form:["Form", {shopper:"Shopper", hand:"Handtasche", umhaenge:"Umhängetasche", rucksack:"Rucksack", bauch:"Bauchtasche", clutch:"Clutch"}],
  groesse:["Größe", {klein:"Klein", normal:"Normal", gross:"Groß"}],
  gurt:["Tragen", {griffe:"Griffe", lang:"Langer Gurt", beide:"Beides", kette:"Kette"}],
  deckel:["Verschluss", {offen:"Offen", zip:"Reißverschluss", klappe:"Klappe", knopf:"Knopf"}],
  vorn:["Vorne", {ohne:"Schlicht", fach:"Vorfach", zwei:"Zwei Fächer", schnalle:"Schnalle"}],
  stoff:["Struktur", {glatt:"Glatt", leder:"Leder", canvas:"Canvas", denim:"Denim", cord:"Cord", stepp:"Gesteppt", teddy:"Teddy"}],
  muster:["Muster", {ohne:"Keins", quer:"Streifen", laengs:"Längsstreifen", karo:"Karo", punkte:"Punkte"}]
};
const EWTASTART = {was:"tasche", form:"shopper", groesse:"normal", gurt:"griffe", deckel:"offen", vorn:"ohne", stoff:"glatt", muster:"ohne"}, TASCHEOHNE = /rucksack|bauch|clutch/;
// Je Form: Umriss, Oberkante links und rechts, Unterkante, Klappe
const TASCHEFORM = {
  shopper:{b:"M22 38Q50 36 78 38L83 88Q83 91 80 91Q50 93 20 91Q17 91 17 88Z", l:25, r:75, y:38, u:90, k:"M22 38Q50 36 78 38L79.500 53Q79.500 58 74 58.500Q50 60 26 58.500Q20.500 58 20.500 53Z"},
  hand:{b:"M29 44Q50 41 71 44Q76 45 78 50L87 82Q89 90 81 90.500Q50 93 19 90.500Q11 90 13 82L22 50Q24 45 29 44Z", l:32, r:68, y:43.5, u:89, k:"M29 44Q50 41 71 44Q76 45 78 50L80 57Q68 69 50 69Q32 69 20 57L22 50Q24 45 29 44Z"},
  umhaenge:{b:"M20 47Q20 43 24 43H76Q80 43 80 47V74Q80 87 67 87H33Q20 87 20 74Z", l:24, r:76, y:44, u:86, k:"M20 47Q20 43 24 43H76Q80 43 80 47V58Q80 71 66 71H34Q20 71 20 58Z"},
  rucksack:{b:"M24 44C24 22 34 14 50 14C66 14 76 22 76 44V84Q76 92 68 92H32Q24 92 24 84Z", l:36, r:64, y:20, u:91, k:"M24 44C24 22 34 14 50 14C66 14 76 22 76 44V47Q76 53 70 53H30Q24 53 24 47Z"},
  bauch:{b:"M20 42Q50 37 80 42Q88 44 85 53C81 67 68 71 50 71C32 71 19 67 15 53Q12 44 20 42Z", l:24, r:76, y:42, u:70, k:"M20 42Q50 37 80 42Q88 44 85 53Q68 61 50 61Q32 61 15 53Q12 44 20 42Z"},
  clutch:{b:"M12 39Q12 35 16 35H84Q88 35 88 39V71Q88 75 84 75H16Q12 75 12 71Z", l:18, r:82, y:36, u:74, k:"M12 39Q12 35 16 35H84Q88 35 88 39V43L54 60Q50 62 46 60L12 43Z"}
};
function taschenTeile(e, farbe) {
  const F = TASCHEFORM[e.form], o = {...accGrund(e, farbe), b:F.b, h:""}, G = accArt(e, "fg"), K = accArt(e, "fk"), P = e.fp ? "stoff:" + farbX(e.fp) : "schnalle", {y, u, l, r} = F, ruck = e.form === "rucksack", bau = e.form === "bauch", breit = e.stoff === "leder" ? 3.2 : 4;
  o.s = `M${r - 4} ${y}Q${r + 1} ${(y + u) / 2} ${r - 2} ${u + 3}H100V${y}ZM0 ${u - 5}Q50 ${u - 1} 100 ${u - 5}V100H0Z`;
  // Gurte liegen unter Klappe und Verschluss
  if (ruck) { o.z.push([accSpiegel(g => accBand([[27, 40], [13, 48], [13, 74], [25, 84]].map(g), 5)), G], [accBand([[43, 16], [43, 5], [57, 5], [57, 16]], 3), G]); }
  else if (bau) o.z.push([accSpiegel(g => accBand([[20, 46], [10, 44], [6, 36], [9, 27]].map(g), 5)) + accBand([[9, 28], [30, 16], [70, 16], [91, 28]], 5), G], ["M44 16H56V23H44Z", P]);
  else if (e.form !== "clutch") {
    const lang = accBand([[l - 1, y + 6], [l - 2, -8], [r + 2, -8], [r + 1, y + 6]], e.gurt === "kette" ? 1 : breit), hoch = e.form === "shopper" ? 4 : e.form === "hand" ? 12 : 20;
    if (e.gurt === "lang" || e.gurt === "beide") o.z.push([lang, G]);
    if (e.gurt === "kette") o.z.push([`M${l - 1} ${y + 6}C${l - 2} -6 ${r + 2} -6 ${r + 1} ${y + 6}`, "kette"]);
    if (e.gurt === "griffe" || e.gurt === "beide") { const q = e.gurt === "beide" ? 12 : 0; o.h = accBand([[36, y + 5], [37, hoch - 5 + q], [63, hoch - 5 + q], [64, y + 5]], breit); o.hf = e.fg ? farbX(e.fg) : undefined; o.z.push([accBand([[34, y + 11], [33, hoch - 8 + q], [67, hoch - 8 + q], [66, y + 11]], breit), G]); if (e.deckel !== "klappe") o.n += accSpiegel(g => `M${ewP(g([31.5, y + 12.5]))}L${ewP(g([36.5, y + 12.5]))}`); }
  }
  const mitte = (y + u) / 2;
  if (e.vorn === "fach" || e.vorn === "zwei") { const a = Math.max(mitte - 2, e.deckel === "klappe" ? u - 22 : 0), b = u - 5, w = ruck ? 19 : bau ? 20 : 23; if (e.vorn === "fach") { o.tl = `M${50 - w} ${a}H${50 + w}V${b - 4}Q${50 + w} ${b} ${46 + w} ${b}H${54 - w}Q${50 - w} ${b} ${50 - w} ${b - 4}Z`; o.n += `M${51.5 - w} ${a + 3}H${48.5 + w}`; } else { o.tl = accSpiegel(g => { const q = (x, v) => ewP(g([x, v])); return `M${q(52.5, a)}L${q(50 + w, a)}L${q(50 + w, b - 3)}Q${q(50 + w, b)} ${q(47 + w, b)}L${q(55.5, b)}Q${q(52.5, b)} ${q(52.5, b - 3)}Z`; }); o.n += accSpiegel(g => `M${ewP(g([54, a + 3]))}L${ewP(g([48.5 + w, a + 3]))}`); } o.tlf = e.ft && farbX(e.ft); }
  if (e.deckel === "zip") { const v = ruck ? "M29 47C29 27 38 19.500 50 19.500C62 19.500 71 27 71 47" : bau ? "M22 48Q50 43 78 48" : `M${l + 1} ${y + 5.5}Q50 ${y + 4} ${r - 1} ${y + 5.5}`; o.z.push([v, "zip"], [ruck ? "M69.500 46H72.500V52H69.500Z" : `M${r - 5} ${y + (bau ? 4.5 : 5)}H${r - 2.4}V${y + 11}H${r - 5}Z`, P]); }
  if (e.deckel === "klappe") { o.z.push([F.k, K]); const v = {shopper:58, hand:68.5, umhaenge:70.5, rucksack:52.5, bauch:60.5, clutch:60}[e.form]; if (e.vorn !== "schnalle") o.z.push([`M46.500 ${v - 6}H53.500V${v + 1.5}H46.500Z`, P]); }
  if (e.deckel === "knopf") o.t.push([50, y + (ruck ? 12 : 6)]);
  if (e.vorn === "schnalle") { const v = e.deckel === "klappe" ? {shopper:52, hand:62, umhaenge:64, rucksack:47, bauch:54, clutch:52}[e.form] : mitte; o.z.push(...[36, 64].map(x => [`M${x - 2.4} ${v - 9}H${x + 2.4}V${v + 10}L${x} ${v + 12}L${x - 2.4} ${v + 10}Z`, G]), [[36, 64].map(x => `M${x - 3.6} ${v - 2}H${x + 3.6}V${v + 4}H${x - 3.6}Z`).join(""), P]); }
  if (!ruck && !bau && e.deckel !== "klappe") o.n += `M${l - 2} ${y + 2.6}Q50 ${y + .8} ${r + 2} ${y + 2.6}`;
  o.n += `M${l + 1} ${u - 2.4}Q50 ${u - (bau ? 1.5 : 1)} ${r - 1} ${u - 2.4}`;
  if (e.fp) o.knopf = farbX(e.fp);
  return accGroesse(o, {klein:.78, normal:.9, gross:1}[e.groesse]);
}
// Verkleinert alle Wege zur Mitte unten hin. Struktur und Muster bleiben gleich fein.
function accGroesse(o, k) {
  if (k === 1) return o; const X = v => ewZ(50 + (v - 50) * k), Y = v => ewZ(94 + (v - 94) * k - (1 - k) * 22), w = d => (d || "").replace(/([MLQCHVZz])([^A-Za-z]*)/g, (_, c, r) => { const z = (r.match(/-?\d*\.?\d+/g) || []).map(Number); return c + z.map((v, n) => c === "H" ? X(v) : c === "V" ? Y(v) : n % 2 ? Y(v) : X(v)).join(" "); });
  return {...o, b:w(o.b), h:w(o.h), s:w(o.s), l:w(o.l), n:w(o.n), f:w(o.f), tl:w(o.tl), z:o.z.map(([d, a]) => [w(d), a]), t:o.t.map(([x, y]) => [X(x), Y(y)])};
}

// ---------- Mützen ----------
const EWMU = {
  form:["Form", {umschlag:"Mit Umschlag", kurz:"Kurz", locker:"Locker", ohren:"Ohrenklappen"}],
  bommel:["Bommel", {ohne:"Ohne", wolle:"Wollbommel", fell:"Fellbommel"}],
  stoff:["Struktur", {ripp:"Ripp", strick:"Strick", zopf:"Zopfstrick", glatt:"Fein", teddy:"Teddy"}],
  muster:["Muster", {ohne:"Keins", quer:"Ringel", block:"Oben anders", norweger:"Norweger"}]
};
const EWMUSTART = {was:"muetze", form:"umschlag", bommel:"ohne", stoff:"ripp", muster:"ohne"};
function muetzenTeile(e, farbe) {
  const dy = e.bommel === "ohne" ? 0 : 7, o = accGrund({...e, muster:"ohne"}, farbe), U = accArt(e, "fk"), fm = accFm(e, farbe), top = {umschlag:15, kurz:24, locker:9, ohren:9}[e.form] + dy, u = {umschlag:66, kurz:70, locker:74, ohren:56}[e.form] + dy * .6, lo = e.form === "locker", unten = {umschlag:15, kurz:9, ohren:6}[e.form];
  o.b = lo ? `M20 ${u}C10 ${u - 24} 22 ${top + 4} 46 ${top}C74 ${top - 4} 92 ${top + 26} 80 ${u}V${u + 11}Q50 ${u + 17} 20 ${u + 11}Z` : `M18 ${u}C16 ${top + 16} 32 ${top} 50 ${top}C68 ${top} 84 ${top + 16} 82 ${u}V${u + unten}Q50 ${u + unten + 6.5} 18 ${u + unten}Z`;
  o.s = `M68 ${top}C78 ${top + 18} 77 ${u - 14} 74 ${u + 14}L100 ${u + 14}V${top}ZM0 ${u - 1}Q50 ${u + 7} 100 ${u - 1}V${u + 3}Q50 ${u + 12} 0 ${u + 3}Z`;
  // Rippen laufen oben zusammen
  if (e.stoff === "ripp") { o.st = ""; for (let k = -8; k < 9; k++) { const t = k / 8.5; o.st += `M${ewZ(50 + t * 8)} ${top}C${ewZ(50 + t * 30)} ${top + 14} ${ewZ(50 + t * 34)} ${u - 22} ${ewZ(50 + t * 33)} ${u + 7 - t * t * 6}`; } }
  if (e.muster === "quer") { let d = ""; for (let y = top + 7; y < u; y += 11) d += `M0 ${ewZ(y)}Q50 ${ewZ(y + 7)} 100 ${ewZ(y)}V${ewZ(y + 5)}Q50 ${ewZ(y + 12)} 0 ${ewZ(y + 5)}Z`; o.fl.push([d, fm]); }
  if (e.muster === "block") o.fl.push([`M0 0H100V${top + 22}Q50 ${top + 30} 0 ${top + 22}Z`, fm]);
  if (e.muster === "norweger") { let d = ""; const m = u - 17; for (let x = 6; x < 100; x += 11) { const y = m + 5 * (1 - ((x - 50) / 44) ** 2); d += `M${x} ${ewZ(y - 5)}L${ewZ(x + 4)} ${ewZ(y)}L${x} ${ewZ(y + 5)}L${ewZ(x - 4)} ${ewZ(y)}Z`; for (const v of [-9, 9]) d += `M${ewZ(x - 1.3)} ${ewZ(y + v - 1.3)}h2.600v2.600h-2.600ZM${ewZ(x + 4.2)} ${ewZ(y + v - 1.3)}h2.600v2.600h-2.600Z`; } o.fl.push([d, fm]); }
  // Umschlag oder Bündchen als eigene Fläche mit Rippen
  const rippen = (a, b, bo, l = 21, n = 18) => { let d = ""; for (let k = 0; k <= n; k++) { const x = l + (100 - 2 * l) * k / n, q = bo * (1 - ((x - 50) / 32) ** 2); d += `M${ewZ(x)} ${ewZ(a + q)}V${ewZ(b + q)}`; } return d; }, fein = accArt(e, "fk", "fein"), zart = fein === "fein" ? "" : fein;
  if (e.form === "umschlag") o.z.push([`M16 ${u - 1}Q50 ${u + 8} 84 ${u - 1}V${u + 16}Q50 ${u + 25} 16 ${u + 16}Z`, U], [rippen(u + 1, u + 16, 4), zart]);
  if (e.form === "kurz") o.z.push([`M16 ${u - 2}Q50 ${u + 5} 84 ${u - 2}V${u + 11}Q50 ${u + 18} 16 ${u + 11}Z`, U], [rippen(u, u + 11, 3), zart]);
  if (lo) o.z.push([`M20 ${u}Q50 ${u + 6} 80 ${u}V${u + 11}Q50 ${u + 17} 20 ${u + 11}Z`, U], [rippen(u + 1.5, u + 10, 3, 23, 16), zart]);
  if (e.form === "ohren") o.z.push([`M17.500 ${u - 2}Q50 ${u + 5} 82.500 ${u - 2}V${u + 6}C83 ${u + 18} 78 ${u + 24} 72 ${u + 23}C66 ${u + 22} 64 ${u + 14} 62 ${u + 10.5}Q50 ${u + 12} 38 ${u + 10.5}C36 ${u + 14} 34 ${u + 22} 28 ${u + 23}C22 ${u + 24} 17 ${u + 18} 17.500 ${u + 6}Z`, U], [`M73 ${u + 23}C74 ${u + 28} 72 ${u + 30} 73 ${u + 34}M27 ${u + 23}C26 ${u + 28} 28 ${u + 30} 27 ${u + 34}`, e.fk ? "schnur:" + farbX(e.fk) : "schnur:" + farbX(farbe)]);
  if (e.bommel !== "ohne") {
    const fell = e.bommel === "fell", X = lo ? 48 : 50, Y = top - 2, R = fell ? 13 : 10, n = fell ? 26 : 18; let d = "", h = ""; for (let k = 0; k <= n * 2; k++) { const a = k / n * Math.PI, q = R * (k % 2 ? 1 : fell ? .84 : .9); d += (k ? "L" : "M") + ewP([X + q * Math.cos(a), Y + q * Math.sin(a)]); }
    for (let k = 0; k < 22; k++) { const a = k * 2.4, q = R * Math.sqrt((k + .5) / 26); h += `M${ewP([X + q * Math.cos(a), Y + q * Math.sin(a)])}L${ewP([X + (q + (fell ? 2.6 : 1.6)) * Math.cos(a + .25), Y + (q + (fell ? 2.6 : 1.6)) * Math.sin(a + .25)])}`; }
    const f = accArt(e, "fl", "fein"); o.z.push([d + "Z", accArt(e, "fl")], [h, f === "fein" ? "" : f]);
  }
  return o;
}

// ---------- Caps ----------
const EWCA = {
  form:["Form", {base:"Basecap", trucker:"Trucker", snap:"Snapback", bucket:"Bucket Hat"}],
  vorn:["Vorne", {ohne:"Schlicht", patch:"Aufnäher rund", schild:"Aufnäher eckig", streifen:"Streifen"}],
  stoff:["Struktur", {glatt:"Glatt", canvas:"Canvas", denim:"Denim", cord:"Cord", teddy:"Teddy"}],
  muster:["Muster", {ohne:"Keins", karo:"Karo", punkte:"Punkte", laengs:"Längsstreifen"}]
};
const EWCASTART = {was:"cap", form:"base", vorn:"ohne", stoff:"glatt", muster:"ohne"};
// Mitte der Vorderseite, dort sitzt der Aufnäher
const capMitte = e => e.form === "bucket" ? [50, 41] : [e.form === "snap" ? 57 : e.form === "trucker" ? 52 : 57.5, 44];
// Aufnäher, den ein eigener Aufdruck ersetzen kann
const hatAufnaeher = i => i.entwurf?.was === "cap" && /^(patch|schild)$/.test(i.entwurf.vorn);
function capTeile(e, farbe) {
  const o = {...accGrund(e, farbe), h:""}, S = accArt(e, "fk"), sf = accArt(e, "fk", "fein"), zart = sf === "fein" ? "" : sf, snap = e.form === "snap";
  if (e.form === "bucket") {
    o.b = "M31 27Q50 21 69 27C72 38 73 45 74 54Q50 62 26 54C27 45 28 38 31 27Z"; o.s = "M64 24C67 36 68 46 67 60H80V24ZM20 50Q50 59 80 50V56Q50 64 20 56Z"; o.n = "M31.500 30Q50 24.500 68.500 30M26.600 50.500Q50 58.500 73.400 50.500"; o.l = "M42 25L38.500 57.500M58 25L61.500 57.500";
    o.z.push(["M26 53Q50 61 74 53C82 60 90 68 93 74C80 87 20 87 7 74C10 68 18 60 26 53Z", S], ["M22.500 57.500Q50 67.500 77.500 57.500M18 62Q50 74 82 62M14 66.500Q50 80 86 66.500M10.500 71Q50 86.500 89.500 71", zart]);
  } else {
    o.b = snap ? "M27 60C25 32 32 18 56 17C80 17 92 34 92 61C78 68 48 70 27 60Z" : "M27 60C26 38 36 21 58 20C80 20 92 38 91 61C78 68 48 70 27 60Z";
    const T = snap ? 17 : 20; o.s = `M78 ${T}C88 34 87 50 84 72H100V${T}ZM20 56C46 67 74 66 95 58V64C74 72 46 73 20 62Z`; o.l = `M58 ${T}C46 ${T + 10} 41 44 42.500 66M58 ${T}C70 ${T + 9} 76 46 74.500 66`; o.n = `M55.500 ${T + 1}C44 ${T + 10} 39 44 40.500 65M60.500 ${T + 1}C72 ${T + 9} 78 46 76.500 65`;
    if (e.form === "trucker") {
      let d = ""; for (let v = 0; v < 100; v += 2.7) d += `M${ewZ(v)} 0V100M0 ${ewZ(v)}H100`; const netz = `M58 20C70 29 76 46 74.500 68H100V10H58Z`;
      // Netz hinten, Front in einem Stück
      o.l = "M58 20C70 29 76 46 74.500 66"; o.n = "M60.500 21C72 29 78 46 76.500 65"; o.fl.push([netz, e.fa ? farbX(e.fa) : mische(farbX(farbe), isDark(farbX(farbe)) ? "#ffffff" : "#1d2528", .16)]); let g = ""; for (let y = 14; y < 72; y += 2.8) for (let x = 60; x < 96; x += 2.8) { const k = 58 + 17 * Math.min(1, Math.max(0, (y - 20) / 34)) ** .7; if (x > k + 1.5) g += `M${ewZ(x)} ${ewZ(y)}h1.200v1.200h-1.200Z`; } o.fl.push([g, "#0d1a22"]);
      if (e.fl) o.fl.unshift(["M0 0H100V100H0Z", farbX(e.fl)]);
    } else { o.x = accSpiegel(() => "") + "M50 32a1.300 1.300 0 1 0 .1 0M68.500 32a1.300 1.300 0 1 0 .1 0M83 36a1.300 1.300 0 1 0 .1 0"; if (e.fl) o.fl.push([`M58 ${T}C46 ${T + 10} 41 44 42.500 66L74.500 66C76 46 70 ${T + 9} 58 ${T}Z`, farbX(e.fl)]); }
    o.z.push([`M54 ${T - 1}C55 ${T - 4} 61 ${T - 4} 62 ${T - 1}Q58 ${T + 1.5} 54 ${T - 1}Z`, accArt(e, "fp")]);
    // Schirm nach vorne links
    o.z.push(snap ? ["M27 58.500C42 65.500 57 68 73 67C73 73 65 76.500 50 77.500L8 79.500C3 79.500 1.500 75 5.500 72.500C12 67.500 19 62 27 58.500Z", S] : ["M27 59C40 66 56 68 73 67C71 77 58 80 42 80C24 80 9 86 5 82C2 77 13 64 27 59Z", S]);
    o.z.push([snap ? "M22 63C38 69 54 71.500 70 70.500M16 67C33 72 50 74.500 65 73.500M10.500 71C27 75 42 76.500 56 76" : "M22 63.500C38 70 54 72 70 71M16.500 68C32 73 48 76 65 75M11 73C26 75 42 78 56 78", zart]);
  }
  const [X, Y] = capMitte(e), A = accArt(e, "ft");
  if (e.vorn === "patch") o.z.push([`M${X - 8} ${Y}a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z`, A], [`M${X - 6} ${Y}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z`, e.ft ? "fein:" + farbX(e.ft) : ""]);
  if (e.vorn === "schild") o.z.push([`M${X - 9} ${Y - 5.5}H${X + 9}V${Y + 5.5}H${X - 9}Z`, A], [`M${X - 7.4} ${Y - 4}H${X + 7.4}V${Y + 4}H${X - 7.4}Z`, e.ft ? "fein:" + farbX(e.ft) : ""]);
  if (e.vorn === "streifen") o.fl.push([e.form === "bucket" ? "M20 40Q50 47 80 40V46Q50 53 20 46Z" : "M20 47Q58 57 100 47V53Q58 63 20 53Z", e.ft ? farbX(e.ft) : accFm({}, farbe)]);
  return o;
}

// ---------- Schals ----------
const EWSC = {
  form:["Form", {schlinge:"Gebunden", lose:"Offen", loop:"Loop", tuch:"Halstuch"}],
  ende:["Enden", {fransen:"Fransen", glatt:"Glatt", bommel:"Bommel"}],
  stoff:["Struktur", {glatt:"Fein", strick:"Strick", ripp:"Ripp", zopf:"Zopfstrick", teddy:"Teddy"}],
  muster:["Muster", {ohne:"Keins", quer:"Streifen", karo:"Karo", punkte:"Punkte", enden:"Enden anders"}]
};
const EWSCSTART = {was:"schal", form:"schlinge", ende:"fransen", stoff:"strick", muster:"ohne"};
function schalTeile(e, farbe) {
  const o = {...accGrund(e, farbe), h:""}, f = e.fk ? farbX(e.fk) : farbX(farbe), ende = (l, r, y, neig = 0) => {
    if (e.ende === "fransen") { let d = ""; for (let k = 0; k <= 6; k++) { const x = l + 1 + (r - l - 2) * k / 6; d += `M${ewZ(x)} ${ewZ(y + neig * k / 6)}V${ewZ(y + 6 + k % 2 + neig * k / 6)}`; } o.z.push([d, e.fk ? "schnur:" + f : "franse"]); }
    if (e.ende === "bommel") for (const k of [.18, .5, .82]) { const X = l + (r - l) * k, Y = y + 3 + neig * k; let d = ""; for (let q = 0; q <= 24; q++) { const a = q / 12 * Math.PI, R = q % 2 ? 3.4 : 2.9; d += (q ? "L" : "M") + ewP([X + R * Math.cos(a), Y + R * Math.sin(a)]); } o.z.push([d + "Z", accArt(e, "fk")]); }
    if (e.ende === "glatt") o.n += `M${l + 1} ${y - 3}L${r - 1} ${y - 3 + neig}`; if (e.muster === "enden") o.fl.push([`M${l - 6} ${y - 17}H${r + 6}V${y + 9}H${l - 6}Z`, accFm(e, farbe)]);
  };
  if (e.form === "schlinge") { const v = ZEICH.scarf; o.b = v.b; o.s = v.s; o.f = v.f; o.l = v.l; o.z.push([v.z[0][0], "dunkel"]); ende(48, 66, 88); }
  if (e.form === "lose") {
    o.b = "M33 12C38 5 62 5 67 12C73 20 73 32 71 44L76 88H57L55 46C54 34 53 27 50 22C47 27 46 34 45 46L43 88H24L29 44C27 32 27 20 33 12Z"; o.s = "M50 22C54 32 55 42 55 52L58 88H63C60 60 60 36 50 22ZM68 30C70 50 71 70 72 90H80V30ZM40 40C39 60 38 74 37 90H44L46 40Z"; o.f = "M35 26C34 46 32 66 31 84M65 26C66 46 68 66 69 84M61 30C62 48 63 60 64 78"; o.l = "M35 15C40 22 46 24 50 22C54 24 60 22 65 15";
    o.z.push(["M36 13C41 7.500 59 7.500 64 13C60 19 40 19 36 13Z", "dunkel"]); ende(24, 43, 88); ende(57, 76, 88);
  }
  if (e.form === "loop") { o.b = "M24 34C24 16 76 16 76 34C84 44 82 58 74 66C62 78 38 78 26 66C18 58 16 44 24 34Z"; o.s = "M70 28C80 44 78 62 64 74L84 74V28ZM20 50C36 62 64 62 80 48C74 62 62 66 50 66C38 66 26 62 20 50Z"; o.f = "M27 44C38 54 62 54 73 43M27 62C40 71 60 71 73 61"; o.l = "M20 47C34 61 66 61 80 46"; o.z.push(["M33 33C36 23 64 23 67 33C64 43 36 43 33 33Z", "dunkel"]); if (e.muster === "enden") o.fl.push(["M0 47C34 63 66 63 100 46V100H0Z", accFm(e, farbe)]); }
  if (e.form === "tuch") { o.b = "M22 30C34 22 66 22 78 30C82 33 82 37 78 41C70 58 60 74 50 86C40 74 30 58 22 41C18 37 18 33 22 30Z"; o.s = "M74 36C66 56 58 72 50 86L62 86L90 36ZM22 40C38 48 62 48 78 40L76 45C60 52 40 52 24 45Z"; o.f = "M34 44C38 56 44 66 48 76M66 44C62 54 58 62 54 70M50 48V60"; o.l = "M21 40C38 47 62 47 79 40"; o.n = "M25 45.500C32 59 41 72 50 82.500C59 72 68 59 75 45.500"; o.z.push(["M33 32C38 27.500 62 27.500 67 32C61 37 39 37 33 32Z", "dunkel"]); if (e.muster === "enden") o.fl.push(["M0 62H100V100H0Z", accFm(e, farbe)]); }
  return o;
}

// ---------- Anmelden ----------
const accNie = () => false, accImmer = () => true;
Object.assign(EWART, {
  tasche:{n:"Tasche", feld:EWTA, farben:{fg:"Griffe und Gurt", fk:"Klappe", ft:"Fächer", fp:"Metall", fm:"Muster", fn:"Nähte"}, start:EWTASTART, da:{fg:e => e.form !== "clutch" && (/rucksack|bauch/.test(e.form) || e.gurt !== "kette") || e.vorn === "schnalle", fk:e => e.deckel === "klappe", ft:e => /fach|zwei/.test(e.vorn), fp:e => e.deckel !== "offen" || e.vorn === "schnalle" || e.form === "bauch"},
    bei:{form:[""], gurt:["fg"], deckel:["fk", "fp"], vorn:["ft"], stoff:["", "fn"], muster:["fm"]}, stell(e, k, v) { const g = f => f === "umhaenge" ? "lang" : "griffe"; return k === "form" && e.gurt === g(e.form) ? {gurt:g(v)} : {}; }, fehlt:(k, e) => k === "gurt" && TASCHEOHNE.test(e.form),
    tabs:{form:["Form", ["form", "groesse"]], tragen:["Tragen", ["gurt", "deckel"]], vorn:["Vorne", ["vorn"]], stoff:["Stoff", ["stoff", "muster"]], farbe:["Farbe", []], name:["Name", []]},
    passt:t => t === "bag", art:() => "bag", teile:taschenTeile, name:e => EWTA.form[1][e.form]},
  muetze:{n:"Mütze", feld:EWMU, farben:{fk:"Umschlag", fl:"Bommel", fm:"Muster"}, start:EWMUSTART, da:{fk:accImmer, fl:e => e.bommel !== "ohne"}, bei:{form:["", "fk"], bommel:["fl"], stoff:[""], muster:["fm"]},
    tabs:{form:["Form", ["form", "bommel"]], stoff:["Stoff", ["stoff", "muster"]], farbe:["Farbe", []], name:["Name", []]}, passt:t => t === "beanie", art:() => "beanie", teile:muetzenTeile, name:e => e.bommel !== "ohne" ? "Bommelmütze" : ""},
  cap:{n:"Cap", feld:EWCA, farben:{fk:"Schirm", fl:"Front", fa:"Netz", ft:"Aufnäher", fp:"Knopf oben", fm:"Muster", fn:"Nähte"}, start:EWCASTART, da:{fk:accImmer, fl:e => e.form !== "bucket", fa:e => e.form === "trucker", ft:e => e.vorn !== "ohne", fp:e => e.form !== "bucket"}, bei:{form:["", "fk"], vorn:["fl", "ft"], stoff:["", "fn"], muster:["fm"]},
    tabs:{form:["Form", ["form"]], vorn:["Vorne", ["vorn"]], stoff:["Stoff", ["stoff", "muster"]], farbe:["Farbe", []], name:["Name", []]}, passt:t => t === "cap", art:() => "cap", teile:capTeile, name:e => e.form === "base" ? "" : e.form === "trucker" ? "Trucker-Cap" : EWCA.form[1][e.form]},
  schal:{n:"Schal", feld:EWSC, farben:{fk:"Fransen und Bommel", fm:"Muster", fn:"Nähte"}, start:EWSCSTART, da:{fk:e => /schlinge|lose/.test(e.form) && e.ende !== "glatt", fn:e => e.form === "tuch" || e.ende === "glatt" && e.form !== "loop"}, bei:{form:[""], ende:["fk"], stoff:[""], muster:["fm"]}, fehlt:(k, e) => k === "ende" && /loop|tuch/.test(e.form),
    tabs:{form:["Form", ["form", "ende"]], stoff:["Stoff", ["stoff", "muster"]], farbe:["Farbe", []], name:["Name", []]}, passt:t => t === "scarf", art:() => "scarf", teile:schalTeile, name:e => e.form === "loop" ? "Loop-Schal" : e.form === "tuch" ? "Halstuch" : ""}
});
ZEICH.cap = capTeile(EWCASTART, "grau");
