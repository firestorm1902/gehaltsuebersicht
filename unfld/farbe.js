// Freie Farbe beim Einfärben: mischen, mit der Pipette aus einem Foto holen oder live mit der Kamera messen.
// Arbeitet auf tn (app.js): tn.hex ist die freie Farbe, tn.col die ähnlichste benannte Farbe, tn.mode der offene Weg. Beim Selbstgestalten (entwurf.js) steht dasselbe in ew.frei.
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const rgbHex = c => "#" + c.map(v => Math.min(255, Math.max(0, Math.round(v))).toString(16).padStart(2, "0")).join("");
const hsvHex = ([h, s, v]) => { const f = n => { const k = (n + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); }; return rgbHex([f(5), f(3), f(1)]); };
function hexHsv(hex) {
  const [r, g, b] = hexRgb(hex).map(v => v / 255), v = Math.max(r, g, b), c = v - Math.min(r, g, b);
  return [c ? 60 * (v === r ? (g - b) / c + (g < b ? 6 : 0) : v === g ? 2 + (b - r) / c : 4 + (r - g) / c) : 0, v ? c / v : 0, v];
}
// Ähnlichste der benannten Farben, gemessen wie das Auge sie sieht
const NAMED = Object.entries(COLORS).map(([k, c]) => [k, toLab(...hexRgb(c.x))]);
const nameOf = hex => { const l = toLab(...hexRgb(hex)); return NAMED.reduce((a, [k, c]) => { const d = Math.hypot(l[0] - c[0], l[1] - c[1], l[2] - c[2]); return d < a[1] ? [k, d] : a; }, ["grau", 1e9])[0]; };
const hexLight = hex => { const [r, g, b] = hexRgb(hex).map(v => (v / 255) ** 2.2); return .2126 * r + .7152 * g + .0722 * b > .58; };

const WAYS = {farben:"Farben", frei:"Mischen", pipette:"Pipette", kamera:"Kamera"};
const fz = () => tn || ew?.frei; // wer gerade eine freie Farbe wählt
const wayHtml = (mode = tn.mode) => ({
  farben:() => swatches("tncol", Object.keys(COLORS), tn.col && !tn.hex ? [tn.col] : []).replace("Farben, mehrere möglich", "Neue Farbe"),
  frei:() => `<div class="mix rub" id="mix" role="slider" tabindex="0" aria-label="Sättigung und Helligkeit, mit Pfeiltasten ändern" aria-valuemin="0" aria-valuemax="100"><i></i></div><label class="field">Farbton<input type="range" class="hue" min="0" max="359" data-c="hue"></label>`,
  pipette:() => `<div class="pip rub" id="pip" tabindex="0" role="application" aria-label="Foto, Farbe mit Pfeiltasten wählen"><div class="lupe" hidden><canvas width="88" height="88"></canvas></div></div><p class="sm mut">Fahr mit dem Finger über das Foto.</p><label class="btn">Anderes Foto wählen<input type="file" accept="image/*" data-c="pipfile" style="position:absolute;opacity:0;width:1px;height:1px"></label><p class="err" id="piperr" role="alert" hidden></p>`,
  kamera:() => `<div class="cam colcam"><video playsinline muted></video><div id="cammsg"><p>Kamera wird gestartet</p></div></div><p class="sm mut">Halte den Kreis auf den Stoff, am besten bei Tageslicht. Es wird nichts gespeichert oder verschickt.</p><button class="btn" data-a="camhold" disabled>Farbe festhalten</button>`
})[mode]();
const nowHtml = () => tn.hex && !tn.foto && !tn.genau ? `<i style="background:${tn.hex}"></i><span>Am ähnlichsten ist ${tn.col}</span>` : tn.hex ? `<i style="background:${tn.hex}"></i><span>Eigene Farbe, ähnlich wie ${tn.col}</span>` : `<span>${tn.col ? `Gewählt: ${tn.col}` : "Wähle die neue Farbe."}</span>`;
function wayStart() {
  const m = fz().mode; if (m === "frei") mixStart(); if (m === "pipette") pipStart(tn ? undefined : ew.pip); if (m === "kamera") meterStart();
}
// Neue freie Farbe: Text sofort, Vorschau höchstens einmal je Bild
function setHex(hex) {
  if (!tn) { if (ew?.frei) ewHexSetzen(ew.frei, hex); return; }
  tn.hex = hex; tn.col = nameOf(hex); $("#tnnow").innerHTML = nowHtml(); $("#tn [data-a=tnsave]").disabled = false; tintNo++;
  if (!tn.foto) { const i = byId(tn.id), im = $("#tn .hero .pic"), an = tn.genau ? hex : tn.col, src = farbBild(i, an); if (!i.photo && im.getAttribute("src") !== src) { im.src = src; im.classList.toggle("hell", isLight(an)); } return; }
  if (tn.wait) return; const me = tn; me.wait = true; requestAnimationFrame(async () => { try { await liveShow(me); } catch (e) {} me.wait = false; if (tn === me && me.hex && me.shown !== me.hex) setHex(me.hex); });
}
// Kleine Fassung des Fotos, damit das Einfärben beim Ziehen mitkommt
async function liveShow(me) {
  if (!me.live) {
    const img = new Image(); img.src = byId(me.id).photo; await img.decode(); const k = Math.min(1, 240 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas"), x = c.getContext("2d", {willReadFrequently:true});
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); x.drawImage(img, 0, 0, c.width, c.height); me.live = {w:c.width, h:c.height, p:tintPrep(x.getImageData(0, 0, c.width, c.height).data)};
  }
  const cv = $("#tnlive"); if (tn !== me || !cv || !me.hex) return; const {w, h, p} = me.live, hell = hexLight(me.hex);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  me.shown = me.hex; cv.getContext("2d").putImageData(new ImageData(tint(p, me.hex), w, h), 0, 0); cv.hidden = false; const im = $("#tn .hero img"); im.hidden = true; for (const e of [cv, im]) e.classList.toggle("hell", hell); $("#tn .tfull").hidden = !p.full;
}
function mixStart() {
  const box = $("#mix"), dot = box.firstChild, hue = $("#over .hue"), c = hexHsv(tn ? tn.hex || COLORS[tn.col || byId(tn.id).color].x : ew.frei.hex || ew.frei.start), lim = v => Math.min(1, Math.max(0, v));
  const show = () => { box.style.setProperty("--h", c[0]); dot.style.cssText = `left:${c[1] * 100}%;top:${(1 - c[2]) * 100}%;background:${hsvHex(c)}`; box.setAttribute("aria-valuenow", Math.round(c[1] * 100)); box.setAttribute("aria-valuetext", `Sättigung ${Math.round(c[1] * 100)} Prozent, Helligkeit ${Math.round(c[2] * 100)} Prozent`); };
  const set = () => { show(); setHex(hsvHex(c)); }, at = e => { const r = box.getBoundingClientRect(); c[1] = lim((e.clientX - r.left) / r.width); c[2] = lim(1 - (e.clientY - r.top) / r.height); set(); };
  let id = null; hue.value = Math.round(c[0]); show(); hue.oninput = () => { c[0] = +hue.value; set(); };
  box.onpointerdown = e => { if (id !== null || e.button) return; id = e.pointerId; box.setPointerCapture(id); e.preventDefault(); box.focus({preventScroll:true}); at(e); }; box.onpointermove = e => { if (e.pointerId === id) at(e); }; box.onpointerup = box.onpointercancel = e => { if (e.pointerId === id) id = null; };
  box.onkeydown = e => { const d = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1]}[e.key]; if (!d) return; e.preventDefault(); c[1] = lim(c[1] + d[0] * .03); c[2] = lim(c[2] + d[1] * .03); set(); };
}
async function pipStart(file) {
  const me = fz(), img = new Image(), url = file ? URL.createObjectURL(file) : !tn ? me.bild : byId(tn.id).photo || farbBild(byId(tn.id), ewFarbe(byId(tn.id))), er = $("#piperr"); er.hidden = true;
  try { img.src = url; await img.decode(); } catch (e) { if (er.isConnected) { er.textContent = "Dieses Bild lässt sich nicht öffnen. Versuche ein anderes Foto."; er.hidden = false; } return; } finally { if (file) URL.revokeObjectURL(url); }
  const box = $("#pip"); if (fz() !== me || !box) return; const k = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas"), x = c.getContext("2d", {willReadFrequently:true}), w = c.width = Math.max(1, Math.round(img.naturalWidth * k)), h = c.height = Math.max(1, Math.round(img.naturalHeight * k)); x.drawImage(img, 0, 0, w, h);
  const old = box.querySelector(":scope>canvas"); if (old) old.remove(); box.prepend(c); const l = box.querySelector(".lupe"), lc = l.firstChild.getContext("2d"), pos = [w / 2, h / 2]; let id = null;
  const pick = () => {
    // Mittel aus 5 mal 5 Punkten, freigestellte Stellen zählen nicht
    const X = Math.floor(pos[0]), Y = Math.floor(pos[1]), d = x.getImageData(X - 2, Y - 2, 5, 5).data, s = [0, 0, 0]; let n = 0; for (let i = 0; i < 100; i += 4) if (d[i + 3] > 200) { n++; for (let j = 0; j < 3; j++) s[j] += d[i + j]; }
    const r = c.getBoundingClientRect(), b = box.getBoundingClientRect(), hex = n ? rgbHex(s.map(v => v / n)) : null, px = r.left - b.left + pos[0] / w * r.width, py = r.top - b.top + pos[1] / h * r.height;
    lc.imageSmoothingEnabled = false; lc.fillStyle = "#fff"; lc.fillRect(0, 0, 88, 88); lc.drawImage(c, X - 5, Y - 5, 11, 11, 0, 0, 88, 88); l.hidden = false; l.style.cssText = `left:${Math.min(b.width - 50, Math.max(50, px))}px;top:${py > 116 ? py - 66 : py + 66}px;border-color:${hex || "#fff"}`;
    if (hex) setHex(hex);
  };
  const at = e => { const r = c.getBoundingClientRect(); pos[0] = Math.min(w - 1, Math.max(0, (e.clientX - r.left) / r.width * w)); pos[1] = Math.min(h - 1, Math.max(0, (e.clientY - r.top) / r.height * h)); pick(); };
  l.hidden = true; box.onpointerdown = e => { if (id !== null || e.button) return; id = e.pointerId; box.setPointerCapture(id); e.preventDefault(); at(e); }; box.onpointermove = e => { if (e.pointerId === id) at(e); }; box.onpointerup = box.onpointercancel = e => { if (e.pointerId === id) { id = null; l.hidden = true; } };
  box.onkeydown = e => { const d = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[e.key]; if (!d) return; e.preventDefault(); pos[0] = Math.min(w - 1, Math.max(0, pos[0] + d[0] * w / 40)); pos[1] = Math.min(h - 1, Math.max(0, pos[1] + d[1] * h / 40)); pick(); }; box.onblur = () => { l.hidden = true; };
}
async function meterStart() {
  const vid = $("#over .colcam video"), msg = t => { const m = $("#cammsg"); if (vid.isConnected && m) { m.innerHTML = t ? `<p>${esc(t)}</p>` : ""; m.hidden = !t; } };
  try {
    const st = await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}); if (!vid.isConnected || fz()?.mode !== "kamera") return st.getTracks().forEach(t => t.stop());
    stopCam(); stream = st; vid.srcObject = st; await vid.play(); msg(""); blitz(vid);
  } catch (e) { return msg(e && e.name === "NotAllowedError" ? "Die Kamera ist gesperrt. Erlaube sie in den Browser-Einstellungen oder nimm die Pipette." : "Keine Kamera verfügbar. Nimm die Pipette mit einem Foto."); }
  const c = document.createElement("canvas"), x = c.getContext("2d", {willReadFrequently:true}); c.width = c.height = 16; let m = null;
  (function tick() {
    if (!vid.isConnected || !vid.srcObject || vid.srcObject !== stream) return;
    if (vid.videoWidth) {
      // Nur die Mitte zählt. Sanft nachführen, sonst flackert die Farbe.
      const s = Math.min(vid.videoWidth, vid.videoHeight) * .12; x.drawImage(vid, (vid.videoWidth - s) / 2, (vid.videoHeight - s) / 2, s, s, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data, a = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) a[j] += d[i + j] / 256;
      m = m ? m.map((v, j) => v + (a[j] - v) * .35) : a; const hex = rgbHex(m); if (hex !== fz()?.hex) setHex(hex); vid.parentNode.style.setProperty("--m", hex); $("#over [data-a=camhold]").disabled = false;
    }
    setTimeout(tick, 120);
  })();
}
