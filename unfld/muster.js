// Stoffmuster und Aufdruck aus einem Foto auf ein Teil legen. Außerdem die gemeinsame Bildquelle bild() für Fotos und Zeichnungen.
"use strict";
// Felder am Teil: muster {src, k:"s" Struktur | "f" mit Farben, g:Kachelbreite, a:Seitenverhältnis}, print/printb {src, x, y, w, a}. Maße in Prozent des Bilds.
function musterPruefen(k, m) {
  if (!m || typeof m !== "object" || typeof m.src !== "string" || m.src.length > 400000 || !/^data:image\/(webp|png);base64,[A-Za-z0-9+/]+=*$/.test(m.src)) return null;
  const z = (v, a, b) => typeof v === "number" && v >= a && v <= b, ok = z(m.a, .02, 50); if (!ok) return null;
  if (k === "muster") return z(m.g, 3, 100) ? {src:m.src, k:m.k === "f" ? "f" : "s", g:m.g, a:m.a} : null;
  return z(m.x, 0, 100) && z(m.y, 0, 100) && z(m.w, 3, 100) ? {src:m.src, x:m.x, y:m.y, w:m.w, a:m.a, ...(m.e === true ? {e:true} : {})} : null;
}
// ---------- Fertige Bilder: abgezeichnete Fotos und Beispielfotos mit Muster ----------
const FERTIG = new Map(), LAUFEND = new Map(), ABLAGE = "abgezeichnet-unfld-1";
const isDark = x => { const n = parseInt(x.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 95; };
let abKette = Promise.resolve();
const bildKey = i => alsGez(i) && i.photo ? "ab|" + i.photo + (i.muster?.k === "s" ? JSON.stringify(i.muster) + i.color : "") : "st|" + photoUrl(i.type, i.color) + JSON.stringify([i.muster, i.print, tascheVon(i)]);
const mitMuster = i => i.muster || i.print || tascheVon(i);
// Braucht dieses Teil ein gerechnetes Bild? Zeichnungen ohne Foto entstehen sofort als SVG.
const rechnen = i => alsGez(i) ? !!i.photo && !i.vorlage : !i.photo && !!mitMuster(i);
const abFertig = i => FERTIG.has(bildKey(i));
const zeichnung = (i, back) => { const pr = back ? i.printb : i.print, tasche = back ? undefined : tascheVon(i); return drawnSvg(i.type, i.photo ? i.color : ewFarbe(i), i.muster || pr || back || tasche || i.entwurf ? {entwurf:i.entwurf, muster:i.muster, print:pr, tasche, back:!!back} : undefined); };
// Was gerade gezeigt werden kann. Leer heißt: ließ sich nicht abzeichnen.
const bildJetzt = (i, back) => back || alsGez(i) && !rechnen(i) ? zeichnung(i, back) : rechnen(i) ? FERTIG.get(bildKey(i)) || "" : i.photo || photoUrl(i.type, i.color);
function bild(i, back) {
  const da = bildJetzt(i, back), hell = isLight(i.color) ? " hell" : "", c = COLORS[i.color] ? i.color : "grau";
  if (da && rechnen(i) && !back && i.photo) return `<img class="pic${hell}" src="${da}" alt="" draggable="false">`;
  const warte = !da && !FERTIG.has(bildKey(i)); if (warte) abHolen(i);
  return `<img class="gar${hell}" src="${da || (alsGez(i) ? zeichnung(i) : photoUrl(i.type, i.color))}" data-t="${i.type}" data-c="${c}"${warte ? ` data-ab="${esc(i.id)}"` : ""} width="440" height="440" alt="" decoding="async" draggable="false">`;
}
// Im Schrank darf ein Teil von hinten hängen. Ohne eigene Wahl gilt das, wenn nur hinten ein Aufdruck sitzt.
const hatRueck = i => !!(i.back || i.printb) || ["top", "layer", "outer", "dress", "bottom"].includes(TYPES[i.type].c);
const vonHinten = i => hatRueck(i) && (i.rueck ?? !!(i.printb && !i.print && !i.back));
const picSchrank = i => vonHinten(i) ? picRueck(i) : pic(i);
const picRueck = i => i.back && !(alsGez(i) && i.vorlage) ? pic(rueckTeil(i)) : bild(i, true);
const rueckTeil = i => ({...i, id:`${i.id}~${abHash(i.back)}`, photo:i.back, print:undefined});
const abHash = s => { let a = 2166136261, b = 5381; for (let n = 0; n < s.length; n++) { const c = s.charCodeAt(n); a = Math.imul(a ^ c, 16777619); b = Math.imul(b, 33) + c | 0; } return `${(a >>> 0).toString(36)}-${(b >>> 0).toString(36)}-${s.length}`; };
function abHolen(i) {
  const key = bildKey(i); if (FERTIG.has(key)) return Promise.resolve(); let p = LAUFEND.get(key);
  if (!p) {
    p = abKette = abKette.then(async () => {
      let url = "", lager = null; const adr = "ab/" + abHash(key);
      try { lager = await caches.open(ABLAGE); const r = await lager.match(adr); if (r) url = await r.text(); } catch (e) {}
      if (!url) try {
        const cv = key.startsWith("ab|") ? await abzeichnen(i.photo) : await belegt(i);
        if (i.muster?.k === "s" && key.startsWith("ab|")) await stoffAuf(cv, i.muster, isDark(COLORS[i.color].x));
        url = cv.toDataURL("image/webp", .9); try { await lager?.put(adr, new Response(url)); } catch (e) {}
      } catch (e) {}
      if (FERTIG.size > 300) FERTIG.clear(); FERTIG.set(key, url); LAUFEND.delete(key);
    });
    LAUFEND.set(key, p);
  }
  return p.then(() => { const url = FERTIG.get(key), t = byId(i.id); if (!url || t && bildKey({...t, photo:i.photo && t.photo}) !== key) return; document.querySelectorAll(`[data-ab="${CSS.escape(i.id)}"]`).forEach(e => { e.removeAttribute("data-ab"); if (i.photo) e.className = e.className.replace("gar", "pic"); e.src = url; }); });
}
// Zeichnungen gelöschter Teile aus der Ablage nehmen
async function abAufraeumen() {
  try { if (!await caches.has(ABLAGE)) return; const l = await caches.open(ABLAGE), soll = new Set(), alt = S.bild; for (const i of S.items) for (const b of ["foto", "gez"]) { S.bild = b; soll.add(abHash(bildKey(i))); if (i.back) soll.add(abHash(bildKey(rueckTeil(i)))); } S.bild = alt; for (const r of await l.keys()) if (!soll.has(r.url.split("/ab/")[1])) await l.delete(r); } catch (e) {}
}
async function alsCanvas(src, max) { const img = new Image(); img.src = src; await img.decode(); const k = max ? Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)) : 1, c = document.createElement("canvas"); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); c.getContext("2d", {willReadFrequently:true}).drawImage(img, 0, 0, c.width, c.height); return c; }
// Beispielfoto mit Muster, Taschen und Aufdruck
async function belegt(i) { const c = await alsCanvas(photoUrl(i.type, i.color)), d = isDark(COLORS[i.color].x), t = tascheVon(i); if (i.muster) await stoffAuf(c, i.muster, d); if (t) taschenAuf(c, t, d); if (i.print) await druckAuf(c, i.print); return c; }
async function stoffAuf(cv, m, dunkel) {
  const x = cv.getContext("2d"), t = await alsCanvas(m.src), w = cv.width, h = cv.height, b = Math.max(2, Math.round(m.g / 100 * w)), H = Math.max(2, Math.round(b * m.a)), k = document.createElement("canvas"), l = document.createElement("canvas"), lx = l.getContext("2d", {willReadFrequently:true});
  k.width = b; k.height = H; const kx = k.getContext("2d"); kx.imageSmoothingQuality = "high"; kx.drawImage(t, 0, 0, b, H); l.width = w; l.height = h; lx.fillStyle = lx.createPattern(k, "repeat"); lx.fillRect(0, 0, w, h);
  if (m.k === "f") {
    const o = x.getImageData(0, 0, w, h), d = o.data, p = lx.getImageData(0, 0, w, h).data; let s = 0, n = 0; const L = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { s += L(i); n++; } s = Math.max(8, s / Math.max(1, n));
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const f = Math.min(1.25, Math.max(.45, 1 + (L(i) / s - 1) * .8)); for (let q = 0; q < 3; q++) d[i + q] = p[i + q] * f; } x.putImageData(o, 0, 0); return;
  }
  x.globalCompositeOperation = "source-atop"; if (dunkel) { x.fillStyle = "rgba(255,255,255,.06)"; x.fillRect(0, 0, w, h); } x.drawImage(l, 0, 0); x.globalCompositeOperation = "source-over";
}
async function druckAuf(cv, m) { const x = cv.getContext("2d"), t = await alsCanvas(m.src), w = m.w / 100 * cv.width, h = w * m.a; x.globalCompositeOperation = "source-atop"; x.imageSmoothingQuality = "high"; x.drawImage(t, m.x / 100 * cv.width - w / 2, m.y / 100 * cv.height - h / 2, w, h); x.globalCompositeOperation = "source-over"; }

// ---------- Aus dem Foto wird eine nahtlose Kachel ----------
const webp = c => c.toDataURL("image/webp", .9);
function ausschnitt(max) { const f = ph.full, c = ph.crop, W = Math.max(1, (c.r - c.l) * f.width), H = Math.max(1, (c.b - c.t) * f.height), k = Math.min(1, max / Math.max(W, H)), v = document.createElement("canvas"), x = v.getContext("2d", {willReadFrequently:true}); v.width = Math.max(8, Math.round(W * k)); v.height = Math.max(8, Math.round(H * k)); x.imageSmoothingQuality = "high"; x.drawImage(f, c.l * f.width, c.t * f.height, W, H, 0, 0, v.width, v.height); return x.getImageData(0, 0, v.width, v.height); }
// Sucht die Breite, nach der sich das Muster am besten wiederholt, und blendet dort weich über
function schliessen(F, w, h) {
  const breit = (P, w, h) => {
    const u = Math.max(3, Math.round(w * .1)); let best = w - u, min = 1e9;
    for (let W = Math.round(w * .5); W <= w - u; W++) { let s = 0; for (let y = 0; y < h; y += 2) for (let x = 0; x < u; x++) for (let q = 0; q < 3; q++) s += Math.abs(P[q][y * w + x] - P[q][y * w + x + W]); s *= 1.12 - .12 * W / w; if (s < min) { min = s; best = W; } }
    return [P.map(p => { const o = new Float32Array(best * h); for (let y = 0; y < h; y++) for (let x = 0; x < best; x++) { const t = x < u ? (x + .5) / u : 1; o[y * best + x] = p[y * w + x] * t + (t < 1 ? p[y * w + x + best] * (1 - t) : 0); } return o; }), best];
  };
  const dreh = (P, w, h) => P.map(p => { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[x * h + y] = p[y * w + x]; return o; });
  const [A, W] = breit(F, w, h), [B, H] = breit(dreh(A, W, h), h, W); return [dreh(B, H, W), W, H];
}
const HELL3 = P => P[0].map((v, i) => v * .3 + P[1][i] * .59 + P[2][i] * .11), mittel = f => f.reduce((a, b) => a + b, 0) / f.length, streu = (f, m = mittel(f)) => Math.sqrt(f.reduce((a, b) => a + (b - m) ** 2, 0) / f.length);
function kachel(im) {
  const w = im.width, h = im.height, roh = [0, 1, 2].map(q => { const f = new Float32Array(w * h); for (let i = 0; i < f.length; i++) f[i] = im.data[i * 4 + q]; return f; }), l = HELL3(roh), mit = mittel(l), kurz = Math.min(w, h);
  const bau = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), o = x.createImageData(w, h); for (let i = 0; i < w * h; i++) f(i, o.data, i * 4); x.putImageData(o, 0, 0); return {src:webp(c), a:h / w}; };
  // Mit Farben: Licht und Schatten des Fotos herausrechnen, sonst sieht man jede Kachel
  const grob = weich(l, w, h, Math.max(4, Math.round(kurz / 4))), [F, fw, fh] = schliessen(roh.map(f => f.map((v, i) => Math.min(255, v * mit / Math.max(8, grob[i])))), w, h);
  // Nur Struktur: feine Tiefen und Höhen, überall gleich kräftig
  const nah = weich(l, w, h, 1), r = Math.max(4, Math.round(kurz / 14)), um = weich(l, w, h, r), d0 = nah.map((v, i) => v - um[i]), kraft = weich(d0.map(v => v * v), w, h, r * 2), D = d0.map((v, i) => v / Math.max(1.2, Math.sqrt(kraft[i]))), [[T], sw, sh] = schliessen([D, D, D], w, h);
  const g = HELL3(F), m = mittel(g); let bunt = 0; for (const f of F) { const n = mittel(f); bunt += streu(weich(f.map((v, i) => v - n - (g[i] - m)), fw, fh, 2)); }
  return {farbig:streu(weich(g, fw, fh, 1), m) > 26 || bunt > 16, f:bau(fw, fh, (i, d, k) => { for (let q = 0; q < 3; q++) d[k + q] = F[q][i]; d[k + 3] = 255; }), s:bau(sw, sh, (i, d, k) => { const v = Math.max(-1, Math.min(1, T[i] / 2.2)); d[k] = d[k + 1] = d[k + 2] = v > 0 ? 255 : 0; d[k + 3] = v > 0 ? v * 34 : -v * 190; })};
}
// Löst den Aufdruck vom Stoff. Licht und Schatten verlaufen weich, Druck und Schrift haben Kanten:
// Darum wird zuerst geschätzt, wie hell der Stoff an jeder Stelle ist, und dann alles behalten, was davon abweicht.
function druck(im, staerke) {
  const w = im.width, h = im.height, n = w * h, s = im.data, R = []; for (let x = 0; x < w; x++) for (const y of [0, 1, h - 2, h - 1]) R.push(y * w + x); for (let y = 0; y < h; y++) for (const x of [0, 1, w - 2, w - 1]) R.push(y * w + x);
  const g = [0, 1, 2].map(q => R.map(i => s[i * 4 + q]).sort((a, b) => a - b)[R.length >> 1]), gg = Math.max(1, g[0] ** 2 + g[1] ** 2 + g[2] ** 2), hoch = 1 + 45 / Math.sqrt(gg / 3), c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), o = x.createImageData(w, h), d = o.data;
  const K = new Float32Array(n), ab = (i, k) => Math.hypot(s[i * 4] - k * g[0], s[i * 4 + 1] - k * g[1], s[i * 4 + 2] - k * g[2]);
  for (let i = 0; i < n; i++) K[i] = Math.min(hoch, Math.max(.25, (s[i * 4] * g[0] + s[i * 4 + 1] * g[1] + s[i * 4 + 2] * g[2]) / gg));
  let licht = new Float32Array(n).fill(1); const kurz = Math.min(w, h), G = new Float32Array(n), KG = new Float32Array(n);
  if (staerke) for (const [teil, eng] of [[7, 60], [11, 34], [16, 24]]) {
    // Nur was wie Stoff aussieht, bestimmt das Licht. Der kleine Sockel hält die Schätzung auch unter großen Drucken stabil.
    for (let i = 0; i < n; i++) { G[i] = ab(i, K[i]) < 26 && ab(i, licht[i]) < Math.max(eng, staerke) ? 1 : 0; KG[i] = K[i] * G[i]; }
    const r = Math.max(3, Math.round(kurz / teil)), a = weich(KG, w, h, r), b = weich(G, w, h, r), wa = weich(KG, w, h, r * 3), wb = weich(G, w, h, r * 3); licht = licht.map((alt, i) => (a[i] + (wb[i] > .002 ? wa[i] / wb[i] : alt) * .03) / (b[i] + .03));
  }
  // Dunkler, aber gleiche Farbe: Schrift oder Falte? Nur Stücke mit scharfer, kräftiger Kante bleiben.
  const D = new Uint8Array(n), stark = new Uint8Array(n);
  if (staerke) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (ab(i, K[i]) > 30 || K[i] >= licht[i] || ab(i, licht[i]) < staerke * .55) continue; D[i] = 1; const X = Math.min(w - 1, x + 2), Y = Math.min(h - 1, y + 2), u = Math.max(0, x - 2), v = Math.max(0, y - 2), kante = Math.max(Math.abs(K[y * w + X] - K[y * w + u]), Math.abs(K[Y * w + x] - K[v * w + x])); stark[i] = kante > .3 * licht[i] ? 1 : 0; }
    ohneKruemel(D, w, h, 4, stark);
  }
  let l = w, t = h, r = 0, b = 0;
  for (let i = 0; i < n; i++) {
    const k = licht[i], falte = staerke && !D[i] && K[i] < k && ab(i, K[i]) <= 30, a = !staerke ? 1 : falte ? 0 : stufe(ab(i, k), staerke * .55, staerke * 1.35);
    // Am Rand den Stoff aus der Mischfarbe herausrechnen
    for (let q = 0; q < 3; q++) { const v = s[i * 4 + q]; d[i * 4 + q] = a > .05 ? (v - g[q] * k * (1 - a)) / a : v; } d[i * 4 + 3] = a * 255;
    if (a > .4) { const X = i % w, Y = i / w | 0; l = Math.min(l, X); r = Math.max(r, X + 1); t = Math.min(t, Y); b = Math.max(b, Y + 1); }
  }
  if (r - l < 3 || b - t < 3) return null; x.putImageData(o, 0, 0); const z = document.createElement("canvas"); const m = Math.min(1, 460 / Math.max(r - l, b - t)); z.width = Math.max(1, Math.round((r - l) * m)); z.height = Math.max(1, Math.round((b - t) * m)); const zx = z.getContext("2d"); zx.imageSmoothingQuality = "high"; zx.drawImage(c, l, t, r - l, b - t, 0, 0, z.width, z.height); return {src:webp(z), a:z.height / z.width};
}

// ---------- Oberfläche ----------
const DREHBAR = i => ["top", "layer", "outer", "dress"].includes(TYPES[i.type].c) && !i.back;
const MUART = {muster:["Muster", "Stoff oder Muster"], print:["Aufdruck vorne", "Aufdruck"], printb:["Aufdruck hinten", "Aufdruck"]};
function musterSheet(id) {
  const i = byId(id); if (!i) return; const da = Object.keys(MUART).filter(k => i[k]), knopf = (art, t, sub) => `<section class="stack" style="gap:10px"><div><h3>${t}</h3><p class="sm mut">${sub}</p></div><div class="row"><label class="btn">Kamera<input type="file" accept="image/*" capture="environment" data-c="file" data-mu="${art}" style="position:absolute;opacity:0;width:1px;height:1px"></label><label class="btn">Aus Fotos<input type="file" accept="image/*" data-c="file" data-mu="${art}" style="position:absolute;opacity:0;width:1px;height:1px"></label></div></section>`;
  const me = {target:id, mu:{art:"muster"}, picks:[], rubs:[], hist:[]};
  sheet("Muster oder Aufdruck", `<div class="stack" id="ph" style="gap:22px">${da.map(k => `<div class="li"><span class="th">${`<img class="gar" src="${zeichnung(i, k === "printb")}" alt="">`}</span><span class="tx"><h3>${MUART[k][0]}</h3><span class="sm mut">Liegt auf diesem Teil</span></span><button class="btn" style="width:auto;flex:none;padding-inline:14px" data-a="muweg" data-id="${id}" data-v="${k}">Entfernen</button></div>${k === "print" && hatAufnaeher(i) ? ersHaken(i.print.e, id) : ""}`).join("")}
  ${knopf("muster", "Stoff oder Muster", "Fotografiere den Stoff von Nahem. unfld legt ihn nahtlos über das ganze Teil.")}${knopf("print", "Aufdruck", "Fotografiere den Print. unfld löst ihn vom Stoff und du setzt ihn an die richtige Stelle.")}
  ${i.photo ? `<p class="sm mut">Bei „Fotos“ zeigt dieses Teil weiter dein eigenes Foto. Muster und Aufdruck siehst du bei „Gezeichnet“.</p>` : ""}<p class="err" role="alert" hidden></p></div>`, {onClose() { ph = pf = null; }}); ph = me;
}
// Wo ein neuer Aufdruck zuerst liegt: auf dem Cap genau dort, wo der Aufnäher sitzt
const druckStart = i => i.entwurf?.was === "cap" ? [...capMitte(i.entwurf), hatAufnaeher(i) ? i.entwurf.vorn === "patch" ? 17 : 19 : 20] : i.type === "cap" ? [57.5, 44, 20] : [50, 46, 34];
const ersHaken = (an, id) => `<label class="chk"><input class="tgl" type="checkbox" role="switch" data-c="muers"${id ? ` data-id="${id}"` : ""}${an ? " checked" : ""}><span>Aufnäher ersetzen<small>Aus: Der Aufdruck liegt auf dem Aufnäher</small></span></label>`;
function musterStep() {
  const u = ph.mu, i = byId(ph.target); if (!i) return;
  if (u.art === "muster") { const k = u.k = kachel(ausschnitt(230)); u.f = k.farbig ? "f" : "s"; u.g = u.g || 20; }
  else { u.roh = ausschnitt(600); u.st = u.st || 45; u.weg = u.weg ?? true; const [x, y, w] = druckStart(i); u.e = u.e ?? hatAufnaeher(i); Object.assign(u, {x:u.x ?? x, y:u.y ?? y, w:u.w || w}); }
  const seg = (l, v, a, t) => `<div class="seg breit" role="group" aria-label="${t}">${l.map(([k, n]) => `<button type="button" data-a="${a}" data-v="${k}" aria-pressed="${v === k}">${n}</button>`).join("")}</div>`;
  $("#ph").innerHTML = `${u.art === "muster" ? "" : DREHBAR(i) ? seg([["", "Vorne"], ["b", "Hinten"]], u.seite || "", "museite", "Seite") : ""}<div class="hero muv${u.art === "muster" ? "" : " zieh"}"><img id="muimg" alt="Vorschau" draggable="false"></div>
  ${u.art === "muster" ? seg([["s", "Nur Struktur"], ["f", "Mit Farben"]], u.f, "muart", "Übernehmen") + `<label class="field">Größe des Musters<input type="range" min="5" max="70" value="${u.g}" data-c="mug"></label>` : `<p class="sm mut">Zieh den Aufdruck an die richtige Stelle.</p><label class="field">Größe<input type="range" min="6" max="80" value="${u.w}" data-c="muw"></label>${hatAufnaeher(i) ? ersHaken(u.e) : ""}<label class="chk"><input class="tgl" type="checkbox" role="switch" data-c="muweg"${u.weg ? " checked" : ""}><span>Stoff um den Aufdruck entfernen</span></label><label class="field" id="mustf"${u.weg ? "" : " hidden"}>Stärke<input type="range" min="12" max="130" value="${u.st}" data-c="must"></label>`}
  <p class="err" id="muerr" role="alert" hidden></p><button class="btn main" data-a="musave">Übernehmen</button><button class="link" style="justify-self:center" data-a="phcrop">Ausschnitt ändern</button>`;
  if (u.art !== "muster") {
    druckNeu(); const box = $("#ph .muv"); let g = null;
    box.onpointerdown = e => { if (g || e.button) return; const r = $("#muimg").getBoundingClientRect(), z = Math.min(r.width, r.height); g = {id:e.pointerId, X:e.clientX, Y:e.clientY, x:u.x, y:u.y, z}; box.setPointerCapture(e.pointerId); e.preventDefault(); };
    box.onpointermove = e => { if (!g || e.pointerId !== g.id) return; u.x = Math.min(90, Math.max(10, g.x + (e.clientX - g.X) / g.z * 100)); u.y = Math.min(92, Math.max(8, g.y + (e.clientY - g.Y) / g.z * 100)); musterBild(); };
    box.onpointerup = box.onpointercancel = e => { if (g && e.pointerId === g.id) g = null; };
  }
  musterBild();
}
const druckNeu = () => { const u = ph.mu; u.d = druck(u.roh, u.weg ? u.st : 0); $("#muerr").hidden = !!u.d; if (!u.d) $("#muerr").textContent = "Hier ist kein Aufdruck zu erkennen. Verringere die Stärke oder wähle einen anderen Ausschnitt."; };
const rund = v => Math.round(v * 10) / 10;
const musterWert = () => { const u = ph.mu; return u.art === "muster" ? {src:u.k[u.f].src, k:u.f, g:u.g, a:+u.k[u.f].a.toFixed(4)} : u.d && {src:u.d.src, x:rund(u.x), y:rund(u.y), w:u.w, a:+u.d.a.toFixed(4), ...(u.e && !u.seite && hatAufnaeher(byId(ph.target)) ? {e:true} : {})}; };
const musterFeld = () => ph.mu.art === "muster" ? "muster" : "print" + (ph.mu.seite || "");
let muNr = 0;
async function musterBild() {
  const im = $("#muimg"), i = byId(ph.target), t = {...i, photo:null, [musterFeld()]:musterWert() || undefined}, nr = ++muNr, hinten = musterFeld() === "printb"; im.className = "gar" + (isLight(i.color) ? " hell" : "");
  if (alsGez(i) || i.photo || hinten) { im.src = zeichnung(t, hinten); return; }
  const c = await belegt(t); if (nr === muNr && im.isConnected) im.src = webp(c);
}
function musterInput(el) {
  const c = el.dataset.c, u = ph?.mu; if (!u || !/^mu(g|w|st)$/.test(c || "")) return false;
  if (c === "mug") u.g = +el.value; if (c === "muw") u.w = +el.value; if (c === "must") { u.st = +el.value; druckNeu(); } musterBild(); return true;
}
document.addEventListener("change", e => { const c = e.target.dataset.c, u = ph?.mu; if (c === "muweg" && u) { u.weg = e.target.checked; $("#mustf").hidden = !u.weg; druckNeu(); musterBild(); }
  if (c === "muers") { const id = e.target.dataset.id, an = e.target.checked; if (id) { const i = byId(id); if (an) i.print.e = true; else delete i.print.e; save(); render(); e.target.closest(".chk").previousElementSibling.querySelector("img").src = zeichnung(i); } else if (u) { u.e = an; musterBild(); } } });
document.addEventListener("change", e => { if (e.target.dataset.mu && ph?.mu) ph.mu = {art:e.target.dataset.mu}; }, true);
const muSeg = b => b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
const MUSTER = {
  muster:b => musterSheet(b.dataset.id),
  muart(b) { ph.mu.f = b.dataset.v; muSeg(b); musterBild(); }, museite(b) { const u = ph.mu; u.seite = b.dataset.v; if (u.y === 46 && u.w === 34 && u.seite) { u.y = 57; u.w = 36; $("#ph [data-c=muw]").value = 36; } muSeg(b); musterBild(); },
  muweg(b) { const id = b.dataset.id, k = b.dataset.v; change(`${MUART[k][0]} entfernt`, () => { delete byId(id)[k]; }); render(); itemSheet(id); },
  musave() {
    const i = byId(ph.target), k = musterFeld(), v = musterWert(); if (!v) return shake($("#muerr")); const alt = i[k], vor = i.vorlage; i[k] = v;
    // Ein eigenes Foto zeigt den Aufdruck nicht an der neuen Stelle, darum gilt dann die Standardzeichnung
    if (i.photo && k === "print") i.vorlage = true;
    if (!save()) { if (alt) i[k] = alt; else delete i[k]; if (!vor) delete i.vorlage; return; }
    buzz(8); render(); itemSheet(i.id, null, k === "printb" ? "back" : undefined); toast(k === "muster" ? "Muster liegt auf dem Teil" : "Aufdruck sitzt");
  }
};
setTimeout(abAufraeumen, 8000);
