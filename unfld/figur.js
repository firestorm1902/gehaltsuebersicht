// Angezogen: Das Outfit an einer neutralen Figur. Maße in Einheiten der Figur (200 breit, 470 hoch).
const FIG = [200, 470];
// Je Art: Punkt im Produktfoto (Anteile), Punkt an der Figur, Breite und Höhe des ganzen Fotos, sichtbare Flächen (Anteile, ohne Bügel) mit Versatz
const all = (t, l = 0, r = 1, b = 1) => [[[[l, t], [r, t], [r, b], [l, b]], 0]];
const halves = (x, gap, t = 0) => [[[[0, t], [x, t], [x, 1], [0, 1]], -gap], [[[x, t], [1, t], [1, 1], [x, 1]], gap]];
const vau = (l, tl, x, y, r, tr) => [[[[0, 0], [l, tl], [x, y], [r, tr], [1, 0], [1, 1], [0, 1]], 0]]; // offener Ausschnitt
// Latzhose: zwischen den Trägern ausgespart, sonst läge der Rückenteil vor dem Hals
const latz = (a, b, u) => [[[[0, 0], [a, 0], [a, .03], [b, u], [1 - b, u], [1 - a, .03], [1 - a, 0], [1, 0], [1, 1], [0, 1]], 0]];
const SITZ = {
  tee:[.485, .13, 100, 80, 176, 164, all(.125)], tank:[.495, .1, 100, 92, 168, 156, all(0)], longsleeve:[.485, .13, 100, 79, 194, 188, all(.125)], sweatshirt:[.43, .1, 100, 80, 164, 170, all(0)], shirt:[.5, .15, 100, 78, 184, 190, all(.14)], sweater:[.49, .31, 100, 80, 226, 226, all(.29)], hoodie:[.49, .155, 100, 80, 176, 176, all(0)],
  ziphoodie:[.493, .155, 100, 80, 176, 184, halves(.493, 9)], cardigan:[.5, .06, 100, 78, 146, 168, halves(.5, 6, .04)], blazer:[.5, .03, 100, 76, 152, 160, vau(.4, .02, .48, .47, .59, .02)], denimjacket:[.535, .09, 100, 78, 176, 172, halves(.535, 9, .06)], raincoat:[.5, .13, 100, 78, 196, 190, all(0)], coat:[.475, .04, 100, 72, 196, 206, vau(.375, .07, .475, .29, .545, .04)],
  polo:[.485, .13, 100, 80, 176, 164, all(.02)], shortshirt:[.5, .15, 100, 78, 184, 190, all(.14)], wovenshirt:[.5, .15, 100, 78, 184, 190, all(.14)], halfzip:[.486, .13, 100, 80, 194, 188, all(0)], teddy:[.486, .13, 100, 80, 196, 188, all(0)], teddyjacket:[.486, .13, 100, 79, 204, 194, all(0)], wintercoat:[.486, .2, 100, 82, 206, 224, all(0)], pinstripe:[.5, .02, 100, 188, 152, 256, all(0)],
  puffer:[.48, .13, 100, 78, 158, 166, [[[[0, 0], [.42, 0], [.41, .16], [.39, .26], [.4, .36], [.405, .45], [.392, .58], [.365, .66], [.33, .715], [.33, 1], [0, 1]], 0], [[[1, 0], [.58, 0], [.6, .25], [.545, .33], [.522, .41], [.535, .47], [.555, .54], [.58, .62], [.612, .715], [.66, 1], [1, 1]], 0]]],
  jeans:[.515, .02, 100, 188, 196, 256, all(0)], cords:[.485, .02, 100, 188, 196, 256, all(0)], chinos:[.5, .02, 100, 188, 152, 256, all(0)], joggers:[.5, .02, 100, 188, 196, 256, all(0)], shorts:[.5, .12, 100, 188, 134, 132, all(0)], "shorts-m":[.51, .02, 100, 188, 112, 152, all(0)], skirt:[.515, .08, 100, 188, 172, 160, all(0)], dungarees:[.5, .34, 100, 188, 280, 366, latz(.461, .441, .138)], denimskirt:[.5, .165, 100, 188, 224, 205, all(0)], cordskirt:[.5, .165, 100, 188, 224, 205, all(0)],
  dress:[.485, .1, 100, 82, 246, 246, all(.09)],
  scarf:[.42, .5, 100, 90, 78, 78, all(0)], beanie:[.5, .97, 100, 40, 54, 41, all(0)], cap:[.6, .7, 100, 36, 78, 78, all(0)], bag:[.55, .1, 160, 256, 78, 78, all(0)]
};
// Eigene Fotos: Rahmen je Bereich [links, oben, rechts, unten]
const RAHMEN = {top:[42, 76, 158, 222], layer:[38, 74, 162, 228], outer:[36, 72, 164, 238], dress:[48, 80, 152, 304], bottom:[58, 186, 142, 440], shorts:[56, 186, 144, 318], skirt:[52, 186, 148, 320], denimskirt:[52, 186, 148, 320], cordskirt:[52, 186, 148, 320], dungarees:[54, 76, 146, 440], shoes:[52, 412, 148, 462], scarf:[62, 70, 138, 150], beanie:[70, 2, 130, 36], cap:[64, 0, 132, 40], bag:[132, 250, 190, 326]};
// Der Latz liegt über dem Oberteil, aber unter Jacken
const LAGE = {shoes:1, bottom:2, dress:3, top:4, latz:5, layer:6, outer:7, acc:8}, ebene = i => LAGE[i.type === "dungarees" ? "latz" : TYPES[i.type].c];
// Schuhe stehen einzeln unter den Hosenbeinen. Je Foto: ein oder zwei Umrisse, Drehung in Grad, Höhe oder Breite an der Figur.
// Ein einzelner Umriss wird für den anderen Fuß gespiegelt.
const QUAD = [[0, 0], [1, 0], [1, 1], [0, 1]];
const SCHUH = {
  sneaker:{p:[[[.07, .7], [.55, .1], [.64, .02], [.8, .02], [.93, .25], [.93, .36], [.3, .98], [.07, .98]]], r:42, w:56},
  boots:{p:[[[0, .2], [.18, .18], [.3, .18], [.305, .21], [.373, .21], [.385, .32], [.483, .485], [.527, .565], [.667, .646], [.74, .727], [.75, .805], [.6, .805], [.35, .83], [0, .79]]], r:0, w:50, flip:true},
  loafer:{p:[[[.878, .16], [.99, .2], [.99, .45], [.86, .75], [.51, .94], [.29, .94], [.285, .82], [.37, .67], [.437, .543], [.51, .42], [.643, .35], [.746, .25]]], r:-28, h:62},
  sandal:{p:[[[0, 0], [.42, 0], [.42, .5], [.514, .54], [.5, .8], [.45, 1], [0, 1]], [[.55, 0], [1, 0], [1, 1], [.53, 1], [.52, .8], [.514, .54], [.55, .5]]], r:0, h:60}
};
// Mitte der Hosenbeine unten, ohne lange Hose die der Füße
const SAUM = {jeans:[57, 134], dungarees:[57, 134], cords:[66, 143], chinos:[83, 133], pinstripe:[83, 133], joggers:[83, 127]};
// Dieselben Angaben für die Zeichnungen (zeichnen.js)
const LSG = [.5, .17, 100, 80, 176, 186, all(0)], KURZG = [.5, .19, 100, 80, 172, 190, all(0)], SITZG = {
  polo:KURZG, shortshirt:KURZG, wovenshirt:KURZG, halfzip:LSG, teddy:LSG, teddyjacket:[.5, .17, 100, 78, 186, 196, all(0)], wintercoat:[.5, .13, 100, 76, 188, 232, all(0)], pinstripe:[.5, .07, 100, 186, 190, 284, all(0)],
  tee:[.5, .19, 100, 80, 172, 190, all(0)], tank:[.5, .2, 100, 95, 136, 168, all(0)], longsleeve:LSG, shirt:LSG, sweater:LSG, sweatshirt:LSG, hoodie:[.5, .22, 100, 80, 180, 192, all(0)],
  ziphoodie:[.5, .22, 100, 80, 186, 198, halves(.5, 7)], cardigan:[.5, .17, 100, 79, 182, 192, vau(.37, .13, .5, .455, .63, .13)], blazer:[.5, .17, 100, 78, 182, 200, vau(.42, .12, .5, .565, .58, .12)], denimjacket:[.5, .17, 100, 78, 182, 196, halves(.5, 8)], raincoat:[.5, .19, 100, 78, 188, 226, all(0)], coat:[.5, .13, 100, 76, 188, 232, vau(.43, .08, .5, .45, .57, .08)], puffer:[.5, .18, 100, 78, 186, 196, halves(.5, 8)],
  jeans:[.5, .07, 100, 186, 186, 284, all(0)], cords:[.5, .07, 100, 186, 186, 284, all(0)], chinos:[.5, .07, 100, 186, 190, 284, all(0)], joggers:[.5, .08, 100, 186, 180, 314, all(0)], shorts:[.5, .18, 100, 186, 174, 206, all(0)], skirt:[.5, .14, 100, 186, 216, 184, all(0)], dungarees:[.5, .33, 100, 186, 264, 408, latz(.457, .457, .143)], denimskirt:[.5, .16, 100, 186, 230, 205, all(0)], cordskirt:[.5, .16, 100, 186, 230, 205, all(0)], dress:[.5, .1, 100, 84, 186, 254, all(0)],
  scarf:[.5, .26, 100, 88, 100, 92, all(0)], beanie:[.5, .87, 100, 38, 74, 58, all(0)], cap:[.59, .62, 100, 38, 86, 80, all(0)], bag:[.5, .12, 162, 252, 70, 84, all(0)]
};
const eck = (l, t, r, b) => [[[l, t], [r, t], [r, b], [l, b]]];
const SCHUHG = {sneaker:{p:eck(.05, .29, .96, .85), r:0, w:50, flip:true}, boots:{p:eck(.22, .07, .94, .88), r:0, w:46, flip:true}, loafer:{p:eck(.05, .39, .95, .85), r:0, w:50, flip:true}, sandal:{p:eck(.05, .35, .95, .83), r:0, w:46, flip:true}};
// Selbst gestaltet: eine Form für alle, Durchgeknöpftes steht offen
const ewSitz = i => TYPES[i.type].c === "acc" ? SITZG[i.type] : i.entwurf.was === "latz" ? [.5, .33, 100, 186, 264, 408, latz(.457, .457, LATZFORM[i.entwurf.latz][0] / 100 - .007)] : i.entwurf.was ? [.5, .07, 100, 186, 186, 284, all(0)] : /^(zip|knoepfe)$/.test(i.entwurf.zu) ? [.5, .17, 100, 79, 182, 192, halves(.5, 7)] : LSG;
const ewNur = i => /^(hose|latz)$/.test(i.entwurf?.was) && !i.photo;
const SAUMG = {jeans:[67, 133], dungarees:[67, 133], cords:[67, 133], chinos:[67, 132], pinstripe:[67, 132], joggers:[70, 130]};
const HAUT = "#ddd0bf", SCHATTEN = "#cbbba6";
const RUMPF = `<path d="M91 62V79C88 84 72 85 66 90C58 95 56 106 54 124L44 186C42 204 40 222 39 240C38 250 38 262 43 264C49 265 51 254 52 243L62 186L70 142C71 166 70 186 68 206L66 232C78 246 92 250 100 254C108 250 122 246 134 232L132 206C130 186 129 166 130 142L138 186L148 243C149 254 151 265 157 264C162 262 162 250 161 240C160 222 158 204 156 186L146 124C144 106 142 95 134 90C128 85 112 84 109 79V62Z" fill="${HAUT}"/>`;
const BEINE = `<path d="M66 226C64 250 69 274 74 306C78 330 76 352 78 378L82 432C80 444 72 452 74 457C78 461 92 460 95 452C97 440 96 424 97 408L100 250L103 408C104 424 103 440 105 452C108 460 122 461 126 457C128 452 120 444 118 432L122 378C124 352 122 330 126 306C131 274 136 250 134 226Z" fill="${HAUT}"/>`;
const KOPF = `<path d="M91 54H109V77C107 85 93 85 91 77Z" fill="${SCHATTEN}"/><path d="M82 32C81 14 119 14 118 32C119 46 111 61 100 61C89 61 81 46 82 32Z" fill="${HAUT}"/>`;
const pc = (v, n) => (v / FIG[n] * 100).toFixed(2) + "%";
// Freigestellte Fläche eigener Fotos, einmal gemessen. null = Hintergrund ist noch da.
const FLAECHE = new Map();
async function messen(src, art) {
  if (FLAECHE.has(src)) return FLAECHE.get(src); const img = new Image(); img.src = src; let r = null;
  try {
    await img.decode(); const k = Math.min(1, 120 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k)), c = document.createElement("canvas"), x = c.getContext("2d", {willReadFrequently:true}); c.width = w; c.height = h; x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data; let l = w, t = h, rr = 0, b = 0, n = 0; for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) if (d[(y * w + q) * 4 + 3] > 90) { n++; l = Math.min(l, q); t = Math.min(t, y); rr = Math.max(rr, q + 1); b = Math.max(b, y + 1); }
    if (n && n < (rr - l) * (b - t) * .97) r = {l:l / w, t:t / h, r:rr / w, b:b / h, a:img.naturalWidth / img.naturalHeight};
    if (r && art === "shoes") r.s = paar(d, w, h, r.a);
    if (r && art === "bottom") { const m = (l + rr) / 2, q = [[0, 0], [0, 0]]; for (let y = Math.round(b - (b - t) * .1); y < b - 1; y++) for (let x = l; x < rr; x++) if (d[(y * w + x) * 4 + 3] > 90) { const k = x < m ? 0 : 1; q[k][0] += x; q[k][1]++; } if (q[0][1] && q[1][1]) r.saum = q.map(v => v[0] / v[1] / w); }
  } catch (e) {}
  if (FLAECHE.size > 80) FLAECHE.clear(); FLAECHE.set(src, r); return r;
}
// Trennt ein Schuhpaar auf eigenem Foto: Gesucht ist die Gerade, die am wenigsten Schuh durchschneidet und zwei ähnlich große Hälften lässt
function paar(d, w, h, a) {
  const P = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 90) P.push([x, y]); const N = P.length, sx = a * h / w; let best = null;
  // Lage der Längsachse, in Grad gegen die Senkrechte, und wie gestreckt die Fläche ist
  const achse = Q => { let mx = 0, my = 0, xx = 0, yy = 0, xy = 0; for (const [x, y] of Q) { mx += x * sx; my += y; } mx /= Q.length; my /= Q.length; for (const [x, y] of Q) { const u = x * sx - mx, v = y - my; xx += u * u; yy += v * v; xy += u * v; } const t = Math.sqrt((xx - yy) ** 2 + 4 * xy * xy); return {g:Math.atan2(2 * xy, yy - xx) * 90 / Math.PI, e:Math.sqrt((xx + yy + t) / Math.max(1e-6, xx + yy - t))}; };
  for (let g = -48; g <= 48; g += 4) {
    const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180), H = new Map(); let lo = 1e9, hi = -1e9; for (const [x, y] of P) { const u = Math.round(x * c + y * s); H.set(u, (H.get(u) || 0) + 1); lo = Math.min(lo, u); hi = Math.max(hi, u); }
    let sum = 0, top = null; for (let u = lo; u <= hi; u++) { const n = H.get(u) || 0; if (sum > N * .32 && sum < N * .68 && (!top || n < top.n)) top = {n, u, c, s}; sum += n; }
    if (!top) continue;
    // Ein guter Schnitt läuft längs zwischen den Schuhen, nicht quer durch beide
    const quer = [-1, 1].reduce((m, k) => { const v = achse(P.filter(p => (p[0] * c + p[1] * s - top.u) * k > 0)), q = Math.abs(v.g + g) % 180; return m + Math.min(q, 180 - q) * Math.min(1, v.e - 1); }, 0); top.w = top.n * (1 + quer / 45); if (!best || top.w < best.w) best = top;
  }
  const lage = Q => { const {g, e} = achse(Q); return e > 1.25 && Math.abs(g) < 52 ? {r:g, h:62} : {r:e > 1.5 ? g - Math.sign(g) * 90 : 0, w:50}; }, ganz = achse(P);
  const hull = Q => Q.filter((_, i) => i % 3 === 0).map(p => [p[0] / w, p[1] / h]);
  // Sehr gestreckt: ein einzelner Schuh von der Seite. Kaum trennbar: Paar bleibt zusammen.
  if (ganz.e > 1.9) return {p:[QUAD], hull:hull(P), r:ganz.g - (Math.sign(ganz.g) || 1) * 90, w:54, flip:ganz.g > 0};
  if (!best || best.n > Math.sqrt(N) * 1.2) return null;
  const f = ([x, y]) => x * w * best.c + y * h * best.s - best.u, halb = k => { const o = []; QUAD.forEach((p, i) => { const q = QUAD[(i + 1) % 4], A = f(p) * k, B = f(q) * k; if (A >= 0) o.push(p); if (A * B < 0) { const t = A / (A - B); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return o; };
  return {l:[-1, 1].map(k => { const Q = P.filter(p => (p[0] * best.c + p[1] * best.s - best.u) * k > 0); return {p:halb(k), hull:hull(Q), ...lage(Q)}; })};
}
// Setzt einen Schuh mit der Sohle auf den Boden unter die Mitte X
function schuh(i, n, X, img, a, o, flip, first) {
  const c = Math.cos(o.r * Math.PI / 180), s = Math.sin(o.r * Math.PI / 180), Q = (o.hull || o.p).map(([x, y]) => { const u = (x - .5) * a, v = y - .5; return [(u * c - v * s) * (flip ? -1 : 1), u * s + v * c]; });
  // Flache Schuhe rücken an den Saum heran, statt darunter zu schweben
  const xs = Q.map(q => q[0]), ys = Q.map(q => q[1]), l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys), k = o.h ? Math.min(o.h / (b - t), 38 / (r - l)) : Math.min(o.w / (r - l), 50 / (b - t));
  const boden = Math.min(466, 434 + (b - t) * k * .8); return figBtn(i, n, X - (l + r) / 2 * k - k * a / 2, boden - b * k - k / 2, k * a, k, o.p, img, `transform:${flip ? "scaleX(-1) " : ""}rotate(${o.r.toFixed(1)}deg);`, undefined, first);
}
function schuhe(i, n, img, a, d, fuss) {
  if (d.l) return d.l.map((o, k) => schuh(i, n, fuss[k], img, a, {...o, r:o.r + (o.h ? k ? -5 : 5 : 0)}, false, !k)).join("");
  return [0, 1].map(k => schuh(i, n, fuss[k], img, a, {p:d.p[k] || d.p[0], hull:d.hull, r:d.r, w:d.w, h:d.h}, !d.p[1] && (k === 1) !== !!d.flip, !k)).join("");
}
const figKey = i => i.type === "shorts" && /shorts-m-/.test(photoUrl(i.type, i.color)) ? "shorts-m" : i.type;
// Ein Stück Foto an der Figur: x, y, w, h = Lage des ganzen Fotos
const figBtn = (i, n, x, y, w, h, poly, img, extra = "", z = ebene(i), first = true) => `<button data-a="piece" data-id="${i.id}"${first ? "" : ' tabindex="-1" aria-hidden="true"'} aria-label="${esc(itemName(i))}, tauschen oder ansehen" style="--i:${n};left:${pc(x, 0)};top:${pc(y, 1)};width:${pc(w, 0)};height:${pc(h, 1)};z-index:${z};${poly ? `clip-path:polygon(${poly.map(p => `${(p[0] * 100).toFixed(1)}% ${(p[1] * 100).toFixed(1)}%`).join(",")});` : ""}${extra}">${img}</button>`;
// Unter einer Jacke zählt nur der Rumpf, sonst schauen Ärmel seitlich heraus. Unterhalb der Hüfte bleibt alles breit (Kleid).
const schmal = (i, poly, x, y, w, h) => { const lo = (66 - x) / w, hi = (134 - x) / w, hip = (214 - y) / h, c = v => Math.min(hi, Math.max(lo, v)), [a, b, d, e] = poly; return i.type !== "dress" ? poly.map(p => [c(p[0]), p[1]]) : [[c(a[0]), a[1]], [c(b[0]), b[1]], [c(d[0]), hip], [d[0], hip], d, e, [e[0], hip], [c(e[0]), hip]]; };
function figStock(i, n, unter, fuss) {
  const img = bild({...i, photo:null}), z = amKopf(i.type) ? 10 : i.type === "scarf" ? 9 : undefined;
  const gez = alsGez(i), sch = (gez ? SCHUHG : SCHUH)[i.type]; if (sch) return schuhe(i, n, img, 1, sch, fuss);
  const [ax, ay, X, Y, w, h, parts] = i.entwurf ? ewSitz(i) : gez ? SITZG[i.type] : SITZ[figKey(i)]; return parts.map(([poly, dx], k) => figBtn(i, n, X - ax * w + dx, Y - ay * h, w, h, unter ? schmal(i, poly, X - ax * w + dx, Y - ay * h, w, h) : poly, img, "", z, !k)).join("");
}
const figRahmen = i => RAHMEN[i.type] || RAHMEN[TYPES[i.type].c] || RAHMEN.top;
// Lage eines eigenen Fotos: Größe zwischen Breite und Höhe des Rahmens mitteln, damit nichts verzerrt
function ownBox(i, f, fuss) {
  let [l, t, r, b] = figRahmen(i); const low = TYPES[i.type].c === "shoes"; if (low) { l = fuss[0] - 22; r = fuss[1] + 22; t = 404; b = 466; }
  const kx = (r - l) / ((f.r - f.l) * f.a), ky = (b - t) / (f.b - f.t), k = TYPES[i.type].c === "bottom" ? Math.min(ky, kx * 2) : Math.min(Math.sqrt(kx * ky), kx * 1.25, ky * 1.25), w = k * f.a; return [(l + r) / 2 - (f.l + f.r) / 2 * w, low ? b - f.b * k : t - f.t * k, w, k];
}
function figOwn(i, n, f, unter, fuss) {
  if (f.s) return schuhe(i, n, `<img class="pic" src="${esc(alsGez(i) ? bildJetzt(i) : i.photo)}" alt="">`, f.a, f.s, fuss);
  const [x, y, w, h] = ownBox(i, f, fuss);
  const poly = [[f.l, f.t], [f.r, f.t], [f.r, f.b], [f.l, f.b]]; return figBtn(i, n, x, y, w, h, unter ? schmal(i, poly, x, y, w, h) : poly, `<img class="pic" src="${esc(alsGez(i) ? bildJetzt(i) : i.photo)}" alt="">`, "", amKopf(i.type) ? 10 : i.type === "scarf" ? 9 : undefined);
}
// Zwiebelansicht: alle Schichten gestaffelt von innen nach außen, damit jede zu sehen ist. Darunter Unterteil, Schuhe und Extras.
const ZWIEBEL = [[60, 0, 0], [58, 38, 4], [47, 26, 5], [40, 20, 5]]; // je Anzahl: Breite, Schritt zur Seite, Schritt nach unten (in % der Breite)
function zwiebel(p, cls) {
  const sh = shirtIn(p), tief = i => i === sh ? 0 : {dress:1, top:1, layer:2, outer:3}[TYPES[i.type].c], oben = p.filter(i => tief(i) !== undefined).sort((x, y) => tief(x) - tief(y)), art = {bottom:0, shoes:1, acc:2}, rest = p.filter(i => tief(i) === undefined).sort((x, y) => art[TYPES[x.type].c] - art[TYPES[y.type].c]);
  const n = oben.length, [w, dx, dy] = ZWIEBEL[Math.min(n, 4) - 1] || ZWIEBEL[0], hoch = w + dy * (n - 1), rand = (100 - w - dx * (n - 1)) / 2; let k = 0;
  const knopf = (i, st, nr = "") => `<button data-a="piece" data-id="${i.id}" style="--i:${k++};${st}" aria-label="${esc(itemName(i))}${nr ? `, Schicht ${nr} von ${n}` : ""}, tauschen oder ansehen">${pic(i)}${nr ? `<b aria-hidden="true">${nr}</b>` : ""}</button>`;
  return `<div class="zwi ${cls}" role="group" aria-label="Outfit in Schichten">${n ? `<div class="schi" style="aspect-ratio:100/${hoch}">${oben.map((i, q) => knopf(i, `left:${rand + dx * q}%;top:${dy * q / hoch * 100}%;width:${w}%;z-index:${q + 1}`, n > 1 ? q + 1 : "")).join("")}</div>${n > 1 ? `<p class="iaz mut" aria-hidden="true"><span>innen</span><i></i><span>außen</span></p>` : ""}` : ""}${rest.length ? `<div class="unt2">${rest.map(i => knopf(i, "")).join("")}</div>` : ""}</div>`;
}
function figure(p, cls) {
  p = ohneShirt(p); // steckt unsichtbar unter dem Pulli
  // Gezeichnet: abgezeichnete Fotos behalten Lage und Maße des Fotos. Bis sie fertig sind, steht die Standardzeichnung da.
  const eigen = i => i.photo && !(alsGez(i) && i.vorlage), offen = p.filter(i => alsGez(i) && eigen(i) && !abFertig(i));
  const l = p.map(i => eigen(i) && !offen.includes(i) && !(alsGez(i) && !bildJetzt(i)) ? i : {...i, photo:null}).sort((a, b) => ebene(a) - ebene(b)), wait = offen.length > 0 || l.some(i => i.photo && !FLAECHE.has(i.photo));
  if (wait) Promise.all(p.filter(eigen).flatMap(i => [messen(i.photo, TYPES[i.type].c), alsGez(i) ? abHolen(i) : 0])).then(() => { const e = document.querySelector(".fig.wait"); if (e) e.outerHTML = figure(p, cls); });
  const has = c => l.some(i => TYPES[i.type].c === c), kurz = !l.some(i => TYPES[i.type].c === "bottom" && i.type !== "shorts" && !ROCK.includes(i.type) && !(ewNur(i) && i.entwurf.laenge !== "lang")), sh = has("shoes");
  const beine = kurz || !sh ? `<svg viewBox="0 0 200 470" aria-hidden="true" style="clip-path:inset(${kurz ? 0 : 91}% 0 ${sh ? 8 : 0}% 0)">${BEINE}</svg>` : "", unter = i => ["dress", "top", "layer"].includes(TYPES[i.type].c) && l.some(x => ebene(x) > ebene(i) && ["layer", "outer"].includes(TYPES[x.type].c));
  const hose = l.find(i => TYPES[i.type].c === "bottom"), hf = hose && hose.photo && FLAECHE.get(hose.photo); let fuss = !kurz && ewNur(hose) ? hosenFuss(hose.entwurf) : !kurz && (alsGez(hose) ? SAUMG : SAUM)[hose.type] || [85, 115];
  if (!kurz && hf && hf.saum) { const [x, , w] = ownBox(hose, hf), q = hf.saum.map(v => x + v * w); fuss = q[1] - q[0] > 24 ? q : [82, 118]; }
  const raw = l.some(i => i.photo && FLAECHE.get(i.photo) === null);
  return `<div class="fig ${cls}${wait ? " wait" : ""}" role="group" aria-label="Outfit an einer Figur"><svg viewBox="0 0 200 470" aria-hidden="true">${RUMPF}</svg>${beine}${l.map((i, n) => { const f = i.photo && FLAECHE.get(i.photo); return f ? figOwn(i, n, f, unter(i), fuss) : figStock(i, n, unter(i), fuss); }).join("")}<svg class="kopf" viewBox="0 0 200 470" aria-hidden="true">${KOPF}</svg></div>${raw ? `<p class="sm mut figt">Fotos mit Hintergrund zeigen hier ein Beispielbild.</p>` : ""}`;
}
