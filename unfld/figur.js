// Angezogen: Das Outfit an einer neutralen Figur. Maße in Einheiten der Figur (200 breit, 470 hoch).
const FIG = [200, 470];
// Je Art: Punkt im Produktfoto (Anteile), Punkt an der Figur, Breite und Höhe des ganzen Fotos, sichtbare Flächen (Anteile, ohne Bügel) mit Versatz
const all = (t, l = 0, r = 1, b = 1) => [[[[l, t], [r, t], [r, b], [l, b]], 0]];
const halves = (x, gap, t = 0) => [[[[0, t], [x, t], [x, 1], [0, 1]], -gap], [[[x, t], [1, t], [1, 1], [x, 1]], gap]];
const vau = (l, tl, x, y, r, tr) => [[[[0, 0], [l, tl], [x, y], [r, tr], [1, 0], [1, 1], [0, 1]], 0]]; // offener Ausschnitt
const SITZ = {
  tee:[.485, .13, 100, 80, 176, 164, all(.125)], tank:[.495, .1, 100, 92, 168, 156, all(0)], longsleeve:[.43, .1, 100, 80, 164, 170, all(0)], shirt:[.5, .15, 100, 78, 184, 190, all(.14)], sweater:[.49, .31, 100, 80, 226, 226, all(.29)], hoodie:[.49, .155, 100, 80, 176, 176, all(0)],
  ziphoodie:[.493, .155, 100, 80, 176, 184, halves(.493, 9)], cardigan:[.5, .06, 100, 78, 146, 168, halves(.5, 6, .04)], blazer:[.5, .03, 100, 76, 152, 160, vau(.4, .02, .48, .47, .59, .02)], denimjacket:[.535, .09, 100, 78, 176, 172, halves(.535, 9, .06)], raincoat:[.5, .13, 100, 78, 196, 190, all(0)], coat:[.475, .04, 100, 72, 196, 206, vau(.375, .07, .475, .29, .545, .04)],
  puffer:[.48, .13, 100, 78, 158, 166, [[[[0, 0], [.42, 0], [.41, .16], [.39, .26], [.4, .36], [.405, .45], [.392, .58], [.365, .66], [.33, .715], [.33, 1], [0, 1]], 0], [[[1, 0], [.58, 0], [.6, .25], [.545, .33], [.522, .41], [.535, .47], [.555, .54], [.58, .62], [.612, .715], [.66, 1], [1, 1]], 0]]],
  jeans:[.515, .02, 100, 188, 196, 256, all(0)], cords:[.485, .02, 100, 188, 196, 256, all(0)], chinos:[.5, .02, 100, 188, 152, 256, all(0)], joggers:[.5, .02, 100, 188, 196, 256, all(0)], shorts:[.5, .12, 100, 188, 134, 132, all(0)], "shorts-m":[.51, .02, 100, 188, 112, 152, all(0)], skirt:[.515, .08, 100, 188, 172, 160, all(0)],
  dress:[.485, .1, 100, 82, 246, 246, all(.09)], boots:[.5, .81, 100, 458, 104, 96, all(0)], loafer:[.5, .9, 100, 460, 96, 88, all(0)], sandal:[.5, .98, 100, 460, 88, 74, all(0)],
  scarf:[.42, .5, 100, 90, 78, 78, all(0)], beanie:[.5, .97, 100, 40, 54, 41, all(0)], bag:[.55, .1, 160, 256, 78, 78, all(0)]
};
// Eigene Fotos: Rahmen je Bereich [links, oben, rechts, unten]
const RAHMEN = {top:[42, 76, 158, 222], layer:[38, 74, 162, 228], outer:[36, 72, 164, 238], dress:[48, 80, 152, 304], bottom:[58, 186, 142, 440], shorts:[56, 186, 144, 318], skirt:[52, 186, 148, 320], shoes:[52, 412, 148, 462], scarf:[62, 70, 138, 150], beanie:[70, 2, 130, 36], bag:[132, 250, 190, 326]};
const LAGE = {shoes:1, bottom:2, dress:3, top:4, layer:5, outer:6, acc:7};
const HAUT = "#ddd0bf", SCHATTEN = "#cbbba6";
const RUMPF = `<path d="M91 62V79C88 84 72 85 66 90C58 95 56 106 54 124L44 186C42 204 40 222 39 240C38 250 38 262 43 264C49 265 51 254 52 243L62 186L70 142C71 166 70 186 68 206L66 232C78 246 92 250 100 254C108 250 122 246 134 232L132 206C130 186 129 166 130 142L138 186L148 243C149 254 151 265 157 264C162 262 162 250 161 240C160 222 158 204 156 186L146 124C144 106 142 95 134 90C128 85 112 84 109 79V62Z" fill="${HAUT}"/>`;
const BEINE = `<path d="M66 226C64 250 69 274 74 306C78 330 76 352 78 378L82 432C80 444 72 452 74 457C78 461 92 460 95 452C97 440 96 424 97 408L100 250L103 408C104 424 103 440 105 452C108 460 122 461 126 457C128 452 120 444 118 432L122 378C124 352 122 330 126 306C131 274 136 250 134 226Z" fill="${HAUT}"/>`;
const KOPF = `<path d="M91 54H109V77C107 85 93 85 91 77Z" fill="${SCHATTEN}"/><path d="M82 32C81 14 119 14 118 32C119 46 111 61 100 61C89 61 81 46 82 32Z" fill="${HAUT}"/>`;
const pc = (v, n) => (v / FIG[n] * 100).toFixed(2) + "%";
// Freigestellte Fläche eigener Fotos, einmal gemessen. null = Hintergrund ist noch da.
const FLAECHE = new Map();
async function messen(src) {
  if (FLAECHE.has(src)) return FLAECHE.get(src); const img = new Image(); img.src = src; let r = null;
  try {
    await img.decode(); const k = Math.min(1, 120 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k)), c = document.createElement("canvas"), x = c.getContext("2d", {willReadFrequently:true}); c.width = w; c.height = h; x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data; let l = w, t = h, rr = 0, b = 0, n = 0; for (let y = 0; y < h; y++) for (let q = 0; q < w; q++) if (d[(y * w + q) * 4 + 3] > 90) { n++; l = Math.min(l, q); t = Math.min(t, y); rr = Math.max(rr, q + 1); b = Math.max(b, y + 1); }
    if (n && n < (rr - l) * (b - t) * .97) r = {l:l / w, t:t / h, r:rr / w, b:b / h, a:img.naturalWidth / img.naturalHeight};
  } catch (e) {}
  if (FLAECHE.size > 80) FLAECHE.clear(); FLAECHE.set(src, r); return r;
}
const figKey = i => i.type === "shorts" && /shorts-m-/.test(photoUrl(i.type, i.color)) ? "shorts-m" : i.type;
// Ein Stück Foto an der Figur: x, y, w, h = Lage des ganzen Fotos
const figBtn = (i, n, x, y, w, h, poly, img, extra = "", z = LAGE[TYPES[i.type].c], first = true) => `<button data-a="piece" data-id="${i.id}"${first ? "" : ' tabindex="-1" aria-hidden="true"'} aria-label="${esc(itemName(i))}, tauschen oder ansehen" style="--i:${n};left:${pc(x, 0)};top:${pc(y, 1)};width:${pc(w, 0)};height:${pc(h, 1)};z-index:${z};${poly ? `clip-path:polygon(${poly.map(p => `${(p[0] * 100).toFixed(1)}% ${(p[1] * 100).toFixed(1)}%`).join(",")});` : ""}${extra}">${img}</button>`;
// Unter einer Jacke zählt nur der Rumpf, sonst schauen Ärmel seitlich heraus. Unterhalb der Hüfte bleibt alles breit (Kleid).
const schmal = (i, poly, x, y, w, h) => { const lo = (66 - x) / w, hi = (134 - x) / w, hip = (214 - y) / h, c = v => Math.min(hi, Math.max(lo, v)), [a, b, d, e] = poly; return i.type !== "dress" ? poly.map(p => [c(p[0]), p[1]]) : [[c(a[0]), a[1]], [c(b[0]), b[1]], [c(d[0]), hip], [d[0], hip], d, e, [e[0], hip], [c(e[0]), hip]]; };
function figStock(i, n, unter) {
  const img = garment(i.type, i.color), z = i.type === "beanie" ? 9 : i.type === "scarf" ? 8 : undefined;
  // Der Sneaker ist einzeln fotografiert: zweimal, einmal gespiegelt
  if (i.type === "sneaker") return figBtn(i, n, 48, 411, 56, 56, null, img, "rotate:42deg;") + figBtn(i, n, 96, 411, 56, 56, null, img, "transform:rotate(-42deg) scaleX(-1);", undefined, false);
  const [ax, ay, X, Y, w, h, parts] = SITZ[figKey(i)]; return parts.map(([poly, dx], k) => figBtn(i, n, X - ax * w + dx, Y - ay * h, w, h, unter ? schmal(i, poly, X - ax * w + dx, Y - ay * h, w, h) : poly, img, "", z, !k)).join("");
}
function figOwn(i, n, f, unter) {
  const [l, t, r, b] = RAHMEN[i.type] || RAHMEN[TYPES[i.type].c] || RAHMEN.top, sw = (f.r - f.l) * f.a, sh = f.b - f.t, kx = (r - l) / sw, ky = (b - t) / sh, low = TYPES[i.type].c === "shoes";
  // Größe zwischen Breite und Höhe des Rahmens mitteln, damit nichts verzerrt
  const k = Math.min(Math.sqrt(kx * ky), kx * 1.25, ky * 1.25), w = k * f.a, h = k, x = (l + r) / 2 - (f.l + f.r) / 2 * w, y = low ? b - f.b * h : t - f.t * h;
  const poly = [[f.l, f.t], [f.r, f.t], [f.r, f.b], [f.l, f.b]]; return figBtn(i, n, x, y, w, h, unter ? schmal(i, poly, x, y, w, h) : poly, `<img class="pic" src="${esc(i.photo)}" alt="">`, "", i.type === "beanie" ? 9 : i.type === "scarf" ? 8 : undefined);
}
function figure(p, cls) {
  const l = [...p].sort((a, b) => LAGE[TYPES[a.type].c] - LAGE[TYPES[b.type].c]), wait = l.some(i => i.photo && !FLAECHE.has(i.photo));
  if (wait) Promise.all(l.filter(i => i.photo).map(i => messen(i.photo))).then(() => { const e = document.querySelector(".fig.wait"); if (e) e.outerHTML = figure(p, cls); });
  const has = c => l.some(i => TYPES[i.type].c === c), kurz = !l.some(i => TYPES[i.type].c === "bottom" && i.type !== "shorts" && i.type !== "skirt"), sh = has("shoes");
  const beine = kurz || !sh ? `<svg viewBox="0 0 200 470" aria-hidden="true" style="clip-path:inset(${kurz ? 0 : 91}% 0 ${sh ? 8 : 0}% 0)">${BEINE}</svg>` : "", unter = i => { const z = LAGE[TYPES[i.type].c]; return z >= 3 && z <= 5 && l.some(x => { const y = LAGE[TYPES[x.type].c]; return y > z && y < 7; }); };
  const raw = l.some(i => i.photo && FLAECHE.get(i.photo) === null);
  return `<div class="fig ${cls}${wait ? " wait" : ""}" role="group" aria-label="Outfit an einer Figur"><svg viewBox="0 0 200 470" aria-hidden="true">${RUMPF}</svg>${beine}${l.map((i, n) => { const f = i.photo && FLAECHE.get(i.photo); return f ? figOwn(i, n, f, unter(i)) : figStock(i, n, unter(i)); }).join("")}<svg class="kopf" viewBox="0 0 200 470" aria-hidden="true">${KOPF}</svg></div>${raw ? `<p class="sm mut figt">Fotos mit Hintergrund zeigen hier ein Beispielbild.</p>` : ""}`;
}
