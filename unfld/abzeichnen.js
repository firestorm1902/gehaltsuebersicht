// Zeichnet eigene Fotos ab: glatte Farbflächen, Stufen statt Verläufe, Konturen und Umriss. Läuft nur auf dem Gerät.
"use strict";
// Weichzeichner über gleitende Summen, zweimal je Richtung
function weich(q, w, h, r) {
  let a = q, b = new Float32Array(q.length); const n = 2 * r + 1;
  for (let k = 0; k < 2; k++) {
    for (let y = 0; y < h; y++) { const o = y * w; let s = 0; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { b[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    const c = new Float32Array(q.length);
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { c[y * w + x] = s / n; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
    a = c;
  }
  return a;
}
// Kuwahara-Filter: Jeder Punkt nimmt die Farbe des ruhigsten Nachbarfelds an. So werden Flächen glatt und Kanten bleiben scharf.
function flaechen(F, w, h, r) {
  const W = w + 1, sum = q => { const s = new Float64Array(W * (h + 1)); for (let y = 0; y < h; y++) { let z = 0; for (let x = 0; x < w; x++) { z += q(y * w + x); s[(y + 1) * W + x + 1] = s[y * W + x + 1] + z; } } return s; };
  const L = i => F[0][i] * .3 + F[1][i] * .59 + F[2][i] * .11, S = F.map(f => sum(i => f[i])), SL = sum(L), SQ = sum(i => L(i) ** 2), O = F.map(() => new Float32Array(w * h));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let best = 1e9, A = 0, B = 0, C = 0, D = 0, N = 1;
    for (let k = 0; k < 4; k++) {
      const l = Math.max(0, k & 1 ? x : x - r), e = Math.min(w, (k & 1 ? x + r : x) + 1), t = Math.max(0, k & 2 ? y : y - r), u = Math.min(h, (k & 2 ? y + r : y) + 1), a = t * W + l, b = t * W + e, c = u * W + l, d = u * W + e, n = (e - l) * (u - t), m = (SL[d] - SL[b] - SL[c] + SL[a]) / n, v = (SQ[d] - SQ[b] - SQ[c] + SQ[a]) / n - m * m;
      if (v < best) { best = v; A = a; B = b; C = c; D = d; N = n; }
    }
    for (let k = 0; k < 3; k++) O[k][y * w + x] = (S[k][D] - S[k][B] - S[k][C] + S[k][A]) / N;
  }
  return O;
}
// Entfernt Krümel: zusammenhängende Stücke unter min Punkten oder ohne eine Stelle, die in stark markiert ist
function ohneKruemel(M, w, h, min, stark) {
  const seen = new Uint8Array(M.length), st = [];
  for (let s = 0; s < M.length; s++) {
    if (!M[s] || seen[s]) continue; const l = [s]; st.push(s); seen[s] = 1;
    while (st.length) { const p = st.pop(), px = p % w, py = p / w | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = px + a, Y = py + b, q = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && M[q] && !seen[q]) { seen[q] = 1; st.push(q); l.push(q); } } }
    if (l.length < min || stark && !l.some(p => stark[p])) for (const p of l) M[p] = 0;
  }
  return M;
}
const stufe = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// d = Bildpunkte (RGBA), wird direkt überschrieben. false = nichts zu sehen
function zeichneAb(d, w, h) {
  const n = w * h, A = new Float32Array(n), m = [0, 0, 0]; let F = [0, 1, 2].map(() => new Float32Array(n)), z = 0;
  for (let i = 0; i < n; i++) { A[i] = d[i * 4 + 3] > 110 ? 1 : 0; if (A[i]) { z++; for (let q = 0; q < 3; q++) m[q] += d[i * 4 + q]; } }
  if (!z) return false; for (let q = 0; q < 3; q++) m[q] /= z;
  // Außerhalb des Teils liegt seine mittlere Farbe, damit am Rand nichts Falsches hineinläuft
  for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) F[q][i] = A[i] ? d[i * 4 + q] : m[q];
  const hell = (f, i) => f[0][i] * .3 + f[1][i] * .59 + f[2][i] * .11, helle = m[0] * .3 + m[1] * .59 + m[2] * .11, dunkel = helle < 80, frei = z < n * .97;
  // Ruhiger Umriss: Ausfransungen der Freistellung werden abgerundet
  let form = weich(A, w, h, 3);
  if (frei) { const B = ohneKruemel(form.map(v => v > .42 ? 1 : 0), w, h, z * .02); for (let i = 0; i < n; i++) if (!B[i]) A[i] = 0; form = weich(A, w, h, 3); }
  const innen = weich(A, w, h, 4);
  const lum = new Float32Array(n); for (let i = 0; i < n; i++) lum[i] = hell(F, i);
  // Linien liegen dort, wo das Foto schmal dunkler ist als seine Umgebung: Nähte, Taschen, Schnürsenkel, Falten
  const g1 = weich(lum, w, h, 1), g2 = weich(lum, w, h, 3), soll = dunkel ? 2.6 : 3.6, stark = new Uint8Array(n); let M = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = A[i] && innen[i] > .9 ? g2[i] - g1[i] : 0; M[i] = v > soll ? 1 : 0; stark[i] = v > soll * 2 ? 1 : 0; }
  ohneKruemel(M, w, h, 45, stark); for (let i = 0; i < n; i++) M[i] *= Math.min(1, .35 + (g2[i] - g1[i] - soll) / (soll * 2.2));
  F = flaechen(F, w, h, 4);
  F = flaechen(F, w, h, 5);
  // Schatten kommen aus der weichen Helligkeit, Muster und Aufdrucke aus den scharfen Flächen
  for (let i = 0; i < n; i++) lum[i] = hell(F, i); const ruhig = weich(lum, w, h, 7), st = dunkel ? 16 : 22;
  for (let i = 0; i < n; i++) {
    const deck = frei ? stufe(form[i], .42, .58) : 1; d[i * 4 + 3] = deck * 255; if (!deck) continue;
    const l = lum[i], s = l + (ruhig[i] - l) * (1 - stufe(Math.abs(ruhig[i] - l), 9, 20)), p = (s - helle) / st + .5, f = Math.floor(p), ton = f + stufe(p - f, .42, .58) - .5, neu = Math.min(252, Math.max(dunkel ? 14 : 6, helle * 1.02 + 3 + ton * st * .82 + (dunkel ? 6 : 0))), mal = neu / Math.max(6, l);
    const linie = M[i] * (dunkel ? .6 : .85), rand = frei ? 1 - stufe(innen[i], .8, .9) : 0;
    for (let q = 0; q < 3; q++) {
      let v = neu + (F[q][i] * mal - neu) * 1.15; const tinte = [29, 37, 40][q];
      v += (dunkel ? v * .55 + 75 - v : v * .42 + tinte * .58 - v) * linie; const kante = (m[q] * .4 + tinte * .6) * (dunkel ? .45 : 1); d[i * 4 + q] = v + (kante - v) * rand;
    }
  }
  return true;
}
// Dieselbe Datei läuft als Worker, damit beim Rechnen nichts ruckelt
if (typeof document === "undefined") onmessage = e => { const {id, d, w, h} = e.data, ok = zeichneAb(d, w, h); postMessage({id, ok, d}, [d.buffer]); };
let abWorker = null; const abWarten = new Map(); let abNr = 0;
function abzeichnenPunkte(d, w, h) {
  try {
    if (!abWorker) { abWorker = new Worker("abzeichnen.js"); abWorker.onmessage = e => { const f = abWarten.get(e.data.id); abWarten.delete(e.data.id); f?.(e.data); }; abWorker.onerror = () => { abWorker = 0; for (const f of abWarten.values()) f(null); abWarten.clear(); }; }
    if (abWorker) return new Promise(r => { const id = ++abNr; abWarten.set(id, r); abWorker.postMessage({id, d, w, h}); });
  } catch (e) {}
  return Promise.resolve({ok:zeichneAb(d, w, h), d});
}
async function abzeichnen(src) {
  const img = new Image(); img.src = src; await img.decode();
  const k = 520 / Math.max(img.naturalWidth, img.naturalHeight), w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k)), c = document.createElement("canvas"), x = c.getContext("2d", {willReadFrequently:true}); c.width = w; c.height = h; x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, w, h);
  const im = x.getImageData(0, 0, w, h), o = await abzeichnenPunkte(new Uint8ClampedArray(im.data), w, h);
  if (!o || !o.ok) throw new Error("nicht abgezeichnet"); im.data.set(o.d); x.putImageData(im, 0, 0); return c;
}
