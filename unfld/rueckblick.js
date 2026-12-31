// Rückblick: Kennzahlen für einen frei gewählten Zeitraum und daraus ein kurzes Hochkant-Video zum Teilen.
"use strict";
// ---------- Kennzahlen ----------
// Es zählen Outfits mit Vermerk „angezogen“. Teile, bei denen nur „Zuletzt getragen“ in den Zeitraum fällt, zählen einmal.
function rbDaten(von, bis, st = S) {
  const da = new Map(st.items.map(i => [i.id, i])), tage = Object.entries(st.plans).map(([k, p]) => [tagDatum(k), p]).filter(([d, p]) => p.worn && p.ids && d >= von && d <= bis).sort(([a], [b]) => a < b ? -1 : 1).map(([d, p]) => ({d, occ:p.occ, p:[...new Set(p.ids)].map(i => da.get(i)).filter(i => i && !(i.ab && d <= i.ab))})).filter(t => t.p.length);
  const n = new Map(), je = new Map(); for (const t of tage) for (const i of t.p) if (je.get(i) !== t.d) { je.set(i, t.d); n.set(i, (n.get(i) || 0) + 1); }
  for (const i of st.items) if (!n.has(i) && i.last && !(i.ab && i.last < i.ab) && i.last >= von && i.last <= bis) n.set(i, 1);
  const teile = [...n].map(([i, z]) => ({i, z})).sort((a, b) => b.z - a.z || (a.i.id < b.i.id ? -1 : 1)), mal = teile.reduce((s, t) => s + t.z, 0);
  let serie = 0, lauf = 0, vor = ""; for (const t of tage) { if (t.d === vor) continue; lauf = vor && daysBetween(vor, t.d) === 1 ? lauf + 1 : 1; serie = Math.max(serie, lauf); vor = t.d; }
  const f = new Map(); for (const {i, z} of teile) f.set(i.color, (f.get(i.color) || 0) + z); const farben = [...f].map(([c, z]) => ({c, z, a:z / mal})).sort((a, b) => b.z - a.z);
  const looks = new Map(); for (const t of tage) { const k = kern(t.p).join(); if (bauFehlt(t.p)) continue; const x = looks.get(k) || {p:ohneShirt(t.p), z:0}; x.z++; looks.set(k, x); } const look = [...looks.values()].sort((a, b) => b.z - a.z)[0] || null;
  const o = new Map(); for (const t of tage) o.set(t.occ, (o.get(t.occ) || 0) + 1); const anlass = [...o].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  const sold = st.sold.filter(x => x.date && x.date >= von && x.date <= bis), neu = st.items.filter(i => i.added && i.added >= von && i.added <= bis).length;
  const d = {von, bis, spanne:daysBetween(von, bis) + 1, tage, teile, mal, serie, farben, look, looks:looks.size, anlass, neu, weg:sold.length, geld:sold.reduce((s, x) => s + x.price, 0), schrank:st.items.length};
  d.anteil = d.schrank ? Math.round(teile.length / d.schrank * 100) : 0; d.stil = teile.length ? rbStil(d) : null; return d;
}
// Stiltyp nach festen Regeln: Farbe, Anlass und Bequemlichkeit
function rbStil({teile, mal, farben}) {
  const an = f => teile.reduce((s, {i, z}) => s + (f(i) ? z : 0), 0) / mal, neutral = an(i => COLORS[i.color].h === null), weich = an(i => /^(hoodie|ziphoodie|sweatshirt|joggers|teddy|teddyjacket|sweater|halfzip|cardigan)$/.test(i.type)), schick = an(i => /^(blazer|shirt|loafer|chinos|pinstripe|coat|dress)$/.test(i.type)), bunt = farben.filter(x => COLORS[x.c].h !== null).length;
  return weich >= .34 ? ["Team Kuschelig", "Weich, warm und immer bequem."] : schick >= .4 ? ["Schick im Griff", "Hemd, Blazer, sauberer Schnitt."] : neutral >= .7 ? ["Klare Linie", "Ruhige Farben, die immer passen."] : bunt >= 5 ? ["Farbe bekennt", "Dein Schrank spielt die ganze Palette."] : ["Gut gemischt", "Ein bisschen Ruhe, ein bisschen Farbe."];
}
const rbTag = d => new Date(d + "T12:00").toLocaleDateString("de-DE", {day:"numeric", month:"short", year:"numeric"}), rbZeit = (a, b) => {
  const j = a.slice(0, 4), m = a.slice(0, 7), letzter = addDays(b, 1).slice(8) === "01"; if (a === b) return rbTag(a);
  return a === j + "-01-01" && b === j + "-12-31" ? j : a === m + "-01" && b.startsWith(m) && letzter ? new Date(a + "T12:00").toLocaleDateString("de-DE", {month:"long", year:"numeric"}) : `${rbTag(a)} bis ${rbTag(b)}`;
};
// ---------- Zeichnen ----------
const RB = {w:1080, h:1920, fps:30, wechsel:.6}, RBF = {tanne:"#1f4035", creme:"#efeee7", salbei:"#9dc5a4", ton:"#c4694c", navy:"#26364f", tinte:"#2b3338", hell:"#fbfaf6", sand:"#e2dfd0", mint:"#8fd0ab", senf:"#dca948"};
const rbKlemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rbSanft = x => 1 - (1 - rbKlemm(x)) ** 3, rbFeder = x => { x = rbKlemm(x); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; }, rbAb = (t, von, dauer = .6) => rbKlemm((t - von) / dauer);
function rbText(g, s, x, y, {px = 60, f = RBF.tinte, serif, fett = 500, an = "left", max = 900, a = 1} = {}) {
  if (a <= 0) return px; g.save(); g.globalAlpha *= rbKlemm(a); g.fillStyle = f; g.textAlign = an; g.textBaseline = "alphabetic"; const setze = () => { g.font = `${serif ? 400 : fett} ${px}px ${serif ? "Playfair,Georgia,serif" : "Public,system-ui,sans-serif"}`; }; setze();
  while (px > 22 && g.measureText(s).width > max) { px -= 2; setze(); } g.fillText(s, x, y); g.restore(); return px;
}
function rbZeilen(g, s, x, y, o) {
  const {px = 60, max = 900, zeile = 1.2, an = "left"} = o; g.save(); g.font = `${o.serif ? 400 : o.fett || 500} ${px}px ${o.serif ? "Playfair,Georgia,serif" : "Public,system-ui,sans-serif"}`; const l = []; let z = "";
  for (const w of s.split(" ")) { const v = z ? z + " " + w : w; if (z && g.measureText(v).width > max) { l.push(z); z = w; } else z = v; } l.push(z); g.restore();
  l.forEach((t, k) => rbText(g, t, x, y + k * px * zeile, {...o, an})); return y + l.length * px * zeile;
}
// Bild eines Teils, mittig bei x/y in der Größe g
const rbBild = (g, im, x, y, gr, {a = 1, dreh = 0} = {}) => { if (!im || a <= 0 || gr <= 0) return; g.save(); g.globalAlpha *= rbKlemm(a); g.translate(x, y); g.rotate(dreh); g.drawImage(im, -gr / 2, -gr / 2, gr, gr); g.restore(); };
const rbFlaeche = (g, x, y, w, h, r, f) => { g.beginPath(); r = Math.max(0, Math.min(r, w / 2, h / 2)); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = f; g.fill(); };
// Bügel mit Teil, pendelt um den Haken
function rbHaken(g, im, x, y, gr, dreh, f) {
  g.save(); g.translate(x, y); g.rotate(dreh); g.strokeStyle = f; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.arc(0, 4, 20, Math.PI * .95, Math.PI * 2.35); g.moveTo(12, 21); g.lineTo(0, 34); g.lineTo(0, 64); g.stroke(); rbBild(g, im, 0, 50 + gr / 2, gr); g.restore();
}
const rbMz = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`, rbGross = s => s[0].toUpperCase() + s.slice(1);
function rbSzenen(d, bild, logo) {
  const top = d.teile.slice(0, 5), W = RB.w, H = RB.h, L = 90, M = W / 2, s = [], schatz = d.teile.slice(0, 7), zahl = (ziel, p) => Math.round(ziel * rbSanft(p));
  const marke = (g, f, hell) => { const l = hell ? logo.hell : logo.dunkel; g.drawImage(l, L, 118, 92, 85); rbText(g, "unfld", L + 112, 186, {px:58, serif:true, f}); };
  // 1 Auftakt: Kleiderstange fährt herein
  s.push({n:"Auftakt", sek:3.4, f:RBF.tanne, z(g, t) {
    marke(g, RBF.hell, true); g.strokeStyle = RBF.senf; g.lineWidth = 16; g.lineCap = "round"; const r = rbSanft(rbAb(t, 0, .7)); g.beginPath(); g.moveTo(-20, 420); g.lineTo(W * r + 20, 420); g.stroke();
    schatz.slice(0, 4).forEach((x, k, l) => { const p = rbFeder(rbAb(t, .35 + k * .14, .9)), ziel = W / 2 + (k - (l.length - 1) / 2) * 250; rbHaken(g, bild(x.i), ziel + (1 - p) * 1100, 420, 380, Math.sin(t * 2.6 + k) * .07 * (1.6 - rbAb(t, .5, 2.4)) + (1 - p) * .35, RBF.sand); });
    rbText(g, "Dein", L, 1160, {px:150, serif:true, f:RBF.hell, a:rbAb(t, .7)}); rbText(g, "Rückblick", L, 1330, {px:200, serif:true, f:RBF.mint, a:rbAb(t, .9)}); rbZeilen(g, rbZeit(d.von, d.bis), L, 1460, {px:56, f:RBF.sand, a:rbAb(t, 1.2)});
  }});
  // 2 Tage: große Zahl und Kalenderraster
  if (d.tage.length) s.push({n:"Tage", sek:3.8, f:RBF.creme, z(g, t) {
    marke(g, RBF.tinte); rbText(g, String(zahl(d.tage.length, rbAb(t, .3, 1.3))), L - 8, 640, {px:420, serif:true, f:RBF.tanne}); rbText(g, d.tage.length === 1 ? "Outfit hast du vermerkt" : "Outfits hast du getragen", L, 760, {px:68, a:rbAb(t, .5)});
    const wo = d.spanne > 400, n = wo ? Math.ceil(d.spanne / 7) : d.spanne, voll = new Set(d.tage.map(x => Math.floor(daysBetween(d.von, x.d) / (wo ? 7 : 1)))), B = W - 2 * L, hoch = 640; let sp = Math.max(1, Math.ceil(Math.sqrt(n * B / hoch))); while (Math.ceil(n / sp) * B / sp > hoch) sp++; const c = Math.min(B / sp, 150), zeig = rbAb(t, .7, 1.5) * n;
    for (let k = 0; k < n; k++) { const p = rbKlemm(zeig - k + 1), an = voll.has(k); if (p <= 0) break; const q = c * .8 * (an ? .55 + .45 * rbFeder(p) : 1); g.globalAlpha = p; rbFlaeche(g, L + (k % sp) * c + (c * .8 - q) / 2, 880 + Math.floor(k / sp) * c + (c * .8 - q) / 2, q, q, q * .25, an ? RBF.ton : RBF.sand); } g.globalAlpha = 1;
    if (d.serie > 1) rbText(g, `Längste Serie: ${d.serie} Tage am Stück`, L, 1680, {px:52, fett:600, f:RBF.tanne, a:rbAb(t, 1.7)}); else rbText(g, `${rbMz(d.teile.length, "Teil", "Teile")} waren im Einsatz`, L, 1680, {px:52, fett:600, f:RBF.tanne, a:rbAb(t, 1.7)});
  }});
  // 3 Lieblingsteil
  const eins = top[0]; if (eins) s.push({n:"Lieblingsteil", sek:3.6, f:RBF.ton, z(g, t) {
    marke(g, RBF.hell, true); const p = rbFeder(rbAb(t, .35, .9)); g.save(); g.translate(M, 860); g.rotate(t * .12); for (let k = 0; k < 16; k++) { g.rotate(Math.PI / 8); g.fillStyle = "rgb(255 255 255 / .1)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1200 * p); g.lineTo(90, -1200 * p); g.fill(); } g.restore();
    g.fillStyle = RBF.hell; g.beginPath(); g.arc(M, 860, 400 * p, 0, 7); g.fill(); rbBild(g, bild(eins.i), M, 860 + Math.sin(t * 2.2) * 10, 640 * p, {dreh:Math.sin(t * 1.7) * .035});
    rbText(g, eins.z > 1 ? "Dein Lieblingsteil" : "Mit dabei", L, 340, {px:104, serif:true, f:RBF.hell, a:rbAb(t, .3)}); rbText(g, itemName(eins.i), L, 1450, {px:88, fett:600, f:RBF.hell, a:rbAb(t, .9)}); rbText(g, `${eins.z}-mal getragen`, L, 1550, {px:62, f:RBF.hell, a:rbAb(t, 1.2)});
  }});
  // 4 Rangliste
  if (top.length > 2 && eins.z > 1) s.push({n:"Rangliste", sek:4.2, f:RBF.navy, z(g, t) {
    marke(g, RBF.hell, true); rbText(g, "Am meisten getragen", L, 350, {px:92, serif:true, f:RBF.hell, a:rbAb(t, .3)});
    top.forEach(({i, z}, k) => { const p = rbSanft(rbAb(t, .45 + k * .16, .7)), y = 450 + k * 252; g.save(); g.globalAlpha = p; g.translate((1 - p) * 300, 0); rbFlaeche(g, L, y, 210, 210, 44, RBF.sand); rbBild(g, bild(i), L + 105, y + 105, 186); rbText(g, itemName(i), L + 250, y + 84, {px:54, fett:600, f:RBF.hell, max:650}); rbFlaeche(g, L + 250, y + 122, Math.max(26, 500 * z / eins.z * rbSanft(rbAb(t, .8 + k * .16, 1))), 26, 13, k ? RBF.salbei : RBF.senf); rbText(g, `${z}-mal`, L + 780, y + 150, {px:46, f:RBF.sand}); g.restore(); });
  }});
  // 5 Farben als Stoffbahnen
  if (d.farben.length) s.push({n:"Farben", sek:3.8, f:RBF.creme, z(g, t) {
    marke(g, RBF.tinte); const l = d.farben.slice(0, 5), sum = l.reduce((a, x) => a + x.z, 0), Y = 700, F = H - Y; rbText(g, l.length > 1 ? "Deine Farbe:" : "Eine Farbe:", L, 400, {px:92, serif:true, a:rbAb(t, .25)}); rbText(g, rbGross(l[0].c), L, 560, {px:150, serif:true, f:RBF.tanne, a:rbAb(t, .5)});
    let y = Y; l.forEach((x, k) => { const h = F * (.06 + (1 - .06 * l.length) * x.z / sum), p = rbSanft(rbAb(t, .35 + k * .13, .8)), hoehe = k === l.length - 1 ? H - y : h, hex = COLORS[x.c].x; g.fillStyle = hex; g.fillRect(-W * (1 - p), y, W, hoehe + 1); g.fillStyle = "rgb(0 0 0 / .05)"; for (let q = 0; q < 12; q++) g.fillRect(-W * (1 - p) + q * 90 + Math.sin(t * 1.5 + q) * 8, y, 34, hoehe);
      const v = parseInt(hex.slice(1), 16), f = (v >> 16) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11 < 128 ? RBF.hell : RBF.tinte, px = Math.min(64, hoehe * .5); if (hoehe > 50) { rbText(g, rbGross(x.c), L, y + hoehe / 2 + px * .35, {px, fett:600, f, max:560, a:rbAb(t, .9 + k * .13)}); rbText(g, `${Math.round(x.a * 100)} %`, W - L, y + hoehe / 2 + px * .35, {px, f, an:"right", a:rbAb(t, .9 + k * .13)}); } y += h; });
  }});
  // 6 Lieblingsoutfit
  if (d.look && d.look.z > 1) s.push({n:"Outfit", sek:3.6, f:RBF.salbei, z(g, t) {
    marke(g, RBF.tinte); rbText(g, "Dein Lieblingsoutfit", L, 350, {px:98, serif:true, f:RBF.tinte, a:rbAb(t, .25)}); const c = i => TYPES[i.type].c, mitte = d.look.p.filter(i => /^(dress|top|bottom)$/.test(c(i))).sort((a, b) => (c(a) === "bottom") - (c(b) === "bottom")), links = d.look.p.filter(i => /^(layer|outer)$/.test(c(i))), rechts = d.look.p.filter(i => /^(shoes|acc)$/.test(c(i))).slice(0, 3);
    const lege = (l, x, gr, y0, ab0) => l.forEach((i, k) => { const p = rbFeder(rbAb(t, ab0 + k * .15, .8)); rbBild(g, bild(i), x, y0 + k * gr * .98 + (1 - p) * -300, gr * (.7 + .3 * p), {a:p * 1.4, dreh:(1 - p) * .3 + Math.sin(t * 1.6 + k + x) * .015}); });
    lege(mitte, M, 540, mitte.length > 1 ? 740 : 980, .35); lege(links, 200, 370, links.length > 1 ? 760 : 900, .75); lege(rechts, W - 180, 300, 960 - (rechts.length - 1) * 140, 1); rbText(g, `${d.look.z}-mal genau so getragen`, L, 1660, {px:60, fett:600, f:RBF.tinte, a:rbAb(t, 1.3)});
  }});
  // 7 Stiltyp
  if (d.stil) s.push({n:"Stil", sek:3.6, f:RBF.tanne, z(g, t) {
    marke(g, RBF.hell, true); const R = d.teile.slice(0, 8); R.forEach((x, k) => { const w = k / R.length * Math.PI * 2 + t * .35, p = rbFeder(rbAb(t, .3 + k * .07, .8)); rbBild(g, bild(x.i), M + Math.cos(w) * 360 * p, 730 + Math.sin(w) * 330 * p, R.length > 1 ? 270 * p : 520 * p, {dreh:Math.sin(t + k) * .06}); });
    rbText(g, "Dein Stil", L, 1310, {px:64, f:RBF.sand, a:rbAb(t, .6)}); rbText(g, d.stil[0], L, 1450, {px:136, serif:true, f:RBF.mint, a:rbAb(t, .8)}); rbZeilen(g, d.stil[1], L, 1550, {px:56, f:RBF.hell, a:rbAb(t, 1.1)});
  }});
  // 8 Schluss: alles auf einen Blick
  s.push({n:"Schluss", sek:4.6, f:RBF.creme, z(g, t) {
    marke(g, RBF.tinte); rbText(g, "Dein Rückblick", L, 360, {px:112, serif:true, f:RBF.tanne, a:rbAb(t, .25)}); rbText(g, rbZeit(d.von, d.bis), L, 440, {px:46, a:rbAb(t, .35)});
    const f = [[String(d.tage.length || d.teile.length), d.tage.length ? d.tage.length === 1 ? "Outfit" : "Outfits" : d.teile.length === 1 ? "Teil getragen" : "Teile getragen"], [d.anteil + " %", "vom Schrank getragen"], d.serie > 1 && [rbMz(d.serie, "Tag", "Tage"), "längste Serie"], d.farben[0] && [rbGross(d.farben[0].c), "häufigste Farbe"], d.anlass && [OCCS[d.anlass][0], "häufigster Anlass"], d.neu && [String(d.neu), d.neu === 1 ? "neues Teil" : "neue Teile"], d.weg && [String(d.weg), "weitergegeben"]].filter(Boolean).slice(0, 6), farb = [RBF.tanne, RBF.ton, RBF.navy, RBF.senf, RBF.salbei, RBF.sand];
    f.forEach(([a, b], k) => { const p = rbFeder(rbAb(t, .4 + k * .1, .7)), x = L + (k % 2) * 460, y = 530 + Math.floor(k / 2) * 300, dunkel = k < 3; g.save(); g.globalAlpha = rbKlemm(p); g.translate(x + 220, y + 135); g.scale(.8 + .2 * p, .8 + .2 * p); rbFlaeche(g, -220, -135, 440, 270, 44, farb[k]); rbText(g, a, -180, 20, {px:104, serif:true, f:dunkel ? RBF.hell : RBF.tinte, max:360}); rbText(g, b, -180, 88, {px:40, f:dunkel ? RBF.hell : RBF.tinte, max:360}); g.restore(); });
    const y = 530 + Math.ceil(f.length / 2) * 300 + 175; top.slice(0, 4).forEach((x, k, l) => rbBild(g, bild(x.i), M + (k - (l.length - 1) / 2) * 235, Math.min(y, 1600), 260 * rbFeder(rbAb(t, 1.1 + k * .1, .7)))); rbText(g, "Dein Schrank. Neu entfaltet.", M, 1810, {px:48, serif:true, an:"center", a:rbAb(t, 1.6)});
  }});
  let an = 0; for (const x of s) { x.an = an; an += x.sek; } s.sek = an; return s;
}
// Ein Bild zum Zeitpunkt t. Die nächste Szene schiebt sich wie ein Stoff von unten darüber.
function rbZeichne(g, s, t) {
  t = Math.min(t, s.sek - .001); let k = s.findIndex(x => t < x.an + x.sek); if (k < 0) k = s.length - 1; const x = s[k], lt = t - x.an, p = k ? rbSanft(lt / RB.wechsel) : 1;
  const eine = (y, zt) => { g.save(); g.fillStyle = y.f; g.fillRect(0, 0, RB.w, RB.h); y.z(g, zt); g.restore(); };
  if (p < 1) { eine(s[k - 1], s[k - 1].sek); g.save(); const y = RB.h * (1 - p), b = 90 * (1 - p); g.beginPath(); g.moveTo(0, y + b); g.quadraticCurveTo(RB.w / 2, y - b, RB.w, y + b); g.lineTo(RB.w, RB.h); g.lineTo(0, RB.h); g.clip(); g.translate(0, y); g.fillStyle = x.f; g.fillRect(0, -100, RB.w, 200); eine(x, lt); g.restore(); } else eine(x, lt);
}
const rbLaden = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
// Bilder einmal fertig mit Schatten ablegen, damit jedes Videobild schnell gezeichnet ist
async function rbBilder(l) {
  const m = new Map(); await Promise.all([...l].map(async i => {
    if (i.photo && alsGez(i)) await Promise.race([Promise.resolve(abHolen(i)).catch(() => 0), pause(6000)]);
    const h = document.createElement("div"); h.innerHTML = pic(i); const im = await rbLaden(h.querySelector("img")?.getAttribute("src") || "") || await rbLaden(drawnSvg(i.type, i.color)); if (!im) return;
    const c = document.createElement("canvas"); c.width = c.height = 640; const g = c.getContext("2d"), a = (im.naturalWidth || 1) / (im.naturalHeight || 1), w = 580 * Math.min(1, a), b = 580 * Math.min(1, 1 / a); g.shadowColor = "rgb(20 30 28 / .32)"; g.shadowBlur = 22; g.shadowOffsetY = 12; g.drawImage(im, 320 - w / 2, 314 - b / 2, w, b); m.set(i.id, c);
  })); return i => m.get(i.id);
}
// ---------- Oberfläche ----------
let rb = null; // {von, bis, wahl, weg, blob, url, datei}
const RBWAHL = {tage30:["30 Tage", t => [addDays(t, -29), t]], monat:["Dieser Monat", t => [t.slice(0, 8) + "01", t]], vormonat:["Letzter Monat", t => { const e = addDays(t.slice(0, 8) + "01", -1); return [e.slice(0, 8) + "01", e]; }], jahr:["Dieses Jahr", t => [t.slice(0, 5) + "01-01", t]], vorjahr:["Letztes Jahr", t => { const j = t.slice(0, 4) - 1; return [j + "-01-01", j + "-12-31"]; }], alles:["Alles", t => [[...Object.entries(S.plans).filter(([, p]) => p.worn).map(([d]) => tagDatum(d)), ...S.items.map(i => i.last).filter(Boolean)].sort()[0] || t, t]]};
const rbKnopf = () => `<div class="sec"><h2>Rückblick</h2><button class="wx cal" data-a="rueckblick" style="margin:8px 0 0">${ico("film")}<span><b>Deine Zeit im Video</b><small>Zeitraum wählen, ansehen und teilen</small></span></button></div>`;
function rbSheet() {
  const [von, bis] = RBWAHL.tage30[1](today()), me = rb = {von, bis, wahl:"tage30"};
  sheet("Dein Rückblick", `<div id="rb"></div>`, {onClose() { me.weg = true; if (me.url) URL.revokeObjectURL(me.url); if (rb === me) rb = null; }}); rbWaehlen();
}
function rbWaehlen() {
  $("#rb").innerHTML = `<p class="mut" style="margin:-6px 0 14px">Welchen Zeitraum soll dein Video zeigen?</p><div class="chips wrap" role="group" aria-label="Zeitraum">${Object.entries(RBWAHL).map(([k, [n]]) => `<button type="button" class="chip" data-a="rbwahl" data-v="${k}">${n}</button>`).join("")}</div>
  <div class="two" style="margin-top:16px"><label class="field">Von<input type="date" data-c="rbvon" max="${today()}"></label><label class="field">Bis<input type="date" data-c="rbbis" max="${today()}"></label></div><p class="note" id="rbinfo" role="status" style="margin:16px 0"></p>
  <button class="btn main" data-a="rblos" style="width:100%">Video erstellen</button><p class="sm mut" style="margin-top:12px">Es zählen Outfits, die du mit „Heute anziehen“ vermerkt hast. Das Video entsteht auf deinem Gerät und wird nirgends hochgeladen. Es hat keinen Ton.</p>`;
  rbStand();
}
function rbStand() {
  const r = $("#rb"), ok = /^\d{4}-/.test(rb.von) && /^\d{4}-/.test(rb.bis) && rb.von <= rb.bis, d = ok && rbDaten(rb.von, rb.bis); r.querySelectorAll("[data-a=rbwahl]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === rb.wahl));
  for (const [c, k] of [["rbvon", "von"], ["rbbis", "bis"]]) { const e = r.querySelector(`[data-c=${c}]`); if (e.value !== rb[k]) e.value = rb[k]; }
  r.querySelector("[data-a=rblos]").disabled = !ok || !d.teile.length;
  $("#rbinfo").textContent = !ok ? "„Von“ muss vor „Bis“ liegen." : !d.teile.length ? "In diesem Zeitraum hast du noch nichts als getragen vermerkt." : `${d.tage.length ? rbMz(d.tage.length, "Outfit", "Outfits") + " mit " : ""}${rbMz(d.teile.length, "Teil", "Teilen").replace(/Teilen$/, d.tage.length ? "Teilen" : "Teile")}${d.tage.length ? "" : " getragen"}.${d.tage.length && d.tage.length < 5 ? " Mit mehr vermerkten Tagen wird das Video länger und spannender." : ""}`;
}
// Während das Video entsteht: deine Teile fahren auf einer Kleiderstange durchs Bild in den Filmstreifen
async function rbErstellen() {
  const me = rb, d = rbDaten(me.von, me.bis); if (!d.teile.length) return; const l = d.teile.slice(0, 8).map(x => x.i), reihe = Array.from({length:Math.max(8, l.length)}, (_, k) => l[k % l.length]), haken = `<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M20 28V20C20 15 27 15 27 9A7 7 0 0 0 13 9"/></svg>`;
  $("#rb").innerHTML = `<div class="rbmach"><div class="rbfilm" aria-hidden="true"><div class="rbband">${[...reihe, ...reihe].map((i, k) => `<span style="--n:${k % 4}">${haken}${pic(i)}</span>`).join("")}</div><i class="rblinse"></i></div><p class="rbsagt" role="status"></p><div class="rbstreif" role="progressbar" aria-label="Video wird erstellt" aria-valuemin="0" aria-valuemax="100"><i></i></div><p class="mut sm rbpz">0 %</p><button class="btn" data-a="rbzurueck">Abbrechen</button></div>`; $("#over .sheet").scrollTop = 0;
  const lauf = me.lauf = (me.lauf || 0) + 1, weg = () => me.weg || me.lauf !== lauf, r = $("#rb"), sagt = r.querySelector(".rbsagt"), los = performance.now(); let satz = "", echt = false;
  const TEXT = ["Outfits werden gezählt", "Lieblingsteile werden gesucht", "Farben werden sortiert", "Dein Stil wird anprobiert", "Der Film wird geschnitten"], stand = p => { if (weg()) return; const s = echt ? `Dein Film wird aufgenommen. Lass die App dabei offen` : TEXT[Math.min(4, Math.floor(p * 5))]; if (s !== satz) sagt.textContent = satz = s; const z = Math.min(100, Math.round(p * 100)), b = r.querySelector(".rbstreif"); b.setAttribute("aria-valuenow", z); b.firstChild.style.transform = `scaleX(${p})`; r.querySelector(".rbpz").textContent = z + " %"; };
  stand(0); let blob = null;
  try {
    const [bild, hell, dunkel] = await Promise.all([rbBilder(new Set([...d.teile.slice(0, 8).map(x => x.i), ...(d.look?.p || [])])), ...["#fbfaf6", "#2b3338"].map(c => rbLaden("data:image/svg+xml," + encodeURIComponent(LOGO.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="276" ').replace(/currentColor/g, c)))), document.fonts?.load("400 80px Playfair"), document.fonts?.load("500 60px Public"), document.fonts?.load("600 60px Public")]);
    if (weg()) return; const s = rbSzenen(d, bild, {hell, dunkel}), cv = document.createElement("canvas"); cv.width = RB.w; cv.height = RB.h; const g = cv.getContext("2d", {alpha:false});
    blob = await videoMachen(cv, {fps:RB.fps, sek:s.sek, zeichne:t => rbZeichne(g, s, t), fortschritt:stand, weg, echtzeit() { echt = true; stand(0); }});
    if (weg()) return; rbZeichne(g, s, s.sek); me.vorschau = cv.toDataURL("image/jpeg", .8); stand(1); await pause(Math.max(300, 2600 - (performance.now() - los)));
  } catch (e) { console.error(e); blob = null; }
  if (weg()) return; if (!blob) { r.innerHTML = `<p class="note">Dein Browser konnte das Video nicht erstellen. Mit einer aktuellen Version von Chrome oder Safari klappt es.</p><button class="btn main" data-a="rbzurueck" style="width:100%;margin-top:16px">Zurück</button>`; return; }
  me.blob = blob; if (me.url) URL.revokeObjectURL(me.url); me.url = URL.createObjectURL(blob); me.datei = new File([blob], `unfld-rueckblick-${me.von}-bis-${me.bis}.${blob.type === "video/mp4" ? "mp4" : "webm"}`, {type:blob.type}); rbFertig();
}
function rbFertig() {
  const teilbar = !!(navigator.canShare && navigator.canShare({files:[rb.datei]}));
  $("#rb").innerHTML = `<video class="rbvideo" src="${rb.url}" poster="${rb.vorschau}" controls playsinline muted${calm() ? "" : " autoplay"} aria-label="Dein Rückblick als Video"></video><p class="mut sm" style="text-align:center;margin:10px 0 14px">${rbZeit(rb.von, rb.bis)}, ${(rb.blob.size / 1e6).toFixed(1).replace(".", ",")} MB</p><div class="stack">${teilbar ? `<button class="btn main" data-a="rbteilen">Teilen</button>` : ""}<button class="btn${teilbar ? "" : " main"}" data-a="rbladen">Herunterladen</button><button class="btn" data-a="rbzurueck">Anderer Zeitraum</button></div>${teilbar ? "" : `<p class="sm mut" style="margin-top:12px">Direkt teilen kann dieser Browser nicht. Lade das Video herunter und verschicke es dann.</p>`}`; $("#over .sheet").scrollTop = 0; $("#rb .btn").focus({preventScroll:true}); buzz(12);
}
const RUECKBLICK = {
  rueckblick:() => rbSheet(), rblos:() => { rbErstellen(); }, rbzurueck() { rb.lauf = (rb.lauf || 0) + 1; rbWaehlen(); $("#rb [data-a=rblos]").focus({preventScroll:true}); },
  rbwahl(b) { rb.wahl = b.dataset.v; [rb.von, rb.bis] = RBWAHL[rb.wahl][1](today()); buzz(6); rbStand(); },
  rbladen() { download(rb.datei); toast("Video gespeichert"); },
  async rbteilen() { try { await navigator.share({files:[rb.datei], title:"Mein Rückblick"}); } catch (e) { if (e.name !== "AbortError") toast("Teilen klappt hier nicht. Lade das Video stattdessen herunter."); } }
};
document.addEventListener("change", e => { const c = e.target.dataset?.c; if (rb && (c === "rbvon" || c === "rbbis")) { rb[c.slice(2)] = e.target.value; rb.wahl = ""; rbStand(); } });
