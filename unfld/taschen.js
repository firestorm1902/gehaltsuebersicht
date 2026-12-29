// Brusttaschen für Hemden: links, rechts oder beide, an die richtige Stelle ziehen. Ohne eigene Wahl hat ein Hemd keine.
"use strict";
// Feld am Teil: tasche {s:"l" | "r" | "b", x:Abstand zur Knopfleiste, y:Höhe, g:Größe}. Maße in Einheiten der Zeichnung (100 × 100).
const HEMD = ["shirt", "shortshirt", "wovenshirt"], TASCHEN = {"":"Keine", l:"Links", r:"Rechts", b:"Beide"}, TGRENZE = {x:[8, 19], y:[-12, 26], g:[.7, 1.4]};
const tascheVon = i => HEMD.includes(i.type) && !i.entwurf && i.tasche || undefined;
function taschePruefen(t) {
  if (!t || typeof t !== "object" || !["l", "r", "b"].includes(t.s)) return null;
  for (const k in TGRENZE) if (typeof t[k] !== "number" || !(t[k] >= TGRENZE[k][0] && t[k] <= TGRENZE[k][1])) return null;
  return {s:t.s, x:t.x, y:t.y, g:t.g};
}
const taschenX = t => t.s === "b" ? [-t.x, t.x] : [t.s === "l" ? -t.x : t.x];
// In der Zeichnung: Umriss und gestrichelte Naht
const taschenPfad = t => { let l = "", n = ""; for (const x of taschenX(t)) { const w = 12 * t.g, h = 15 * t.g, X = 50 + x - w / 2, Y = 49 + t.y - h / 2, f = v => v.toFixed(2); l += `M${f(X)} ${f(Y)}h${f(w)}v${f(h * .8)}l${f(-w / 2)} ${f(h * .2)}l${f(-w / 2)} ${f(-h * .2)}Z`; n += `M${f(X + .6)} ${f(Y + h * .2)}h${f(w - 1.2)}`; } return {l, n}; };
// Auf dem Beispielfoto: Das Hemd liegt dort etwas anders, darum eigene Mitte und eigener Maßstab
function taschenAuf(cv, t, dunkel) {
  const c = cv.getContext("2d"), k = cv.width / 100; c.save(); c.globalCompositeOperation = "source-atop"; c.lineJoin = "round";
  for (const x of taschenX(t)) {
    const w = 9.6 * t.g * k, h = 11.5 * t.g * k, X = (48.7 + x * .88) * k - w / 2, Y = (41 + t.y * .88) * k - h / 2, form = d => { c.beginPath(); c.moveTo(X - d, Y); c.lineTo(X + w + d, Y); c.lineTo(X + w + d, Y + h * .8 + d); c.lineTo(X + w / 2, Y + h + d); c.lineTo(X - d, Y + h * .8 + d); c.closePath(); };
    c.save(); c.filter = `blur(${.5 * k}px)`; form(.35 * k); c.strokeStyle = `rgba(10,16,24,${dunkel ? .35 : .16})`; c.lineWidth = .8 * k; c.stroke(); c.restore();
    form(0); c.fillStyle = "rgba(255,255,255,.035)"; c.fill(); c.strokeStyle = dunkel ? "rgba(255,255,255,.3)" : "rgba(24,32,42,.4)"; c.lineWidth = .28 * k; c.stroke();
    c.beginPath(); c.moveTo(X, Y + h * .17); c.lineTo(X + w, Y + h * .17); c.strokeStyle = dunkel ? "rgba(255,255,255,.2)" : "rgba(24,32,42,.26)"; c.lineWidth = .22 * k; c.stroke();
  }
  c.restore();
}
const taschenTxt = i => TASCHEN[tascheVon(i)?.s || ""];
let tb = null; // {id, s, x, y, g, nr}
function taschenSheet(id) {
  const i = byId(id); if (!i || !HEMD.includes(i.type)) return; const me = tb = {id, s:"", x:13, y:0, g:1, nr:0, ...tascheVon(i)};
  sheet("Brusttaschen", `<div class="stack" id="tb" style="gap:20px"><div class="seg breit" role="group" aria-label="Brusttaschen">${Object.entries(TASCHEN).map(([k, n]) => `<button type="button" data-a="tbseite" data-v="${k}">${n}</button>`).join("")}</div><div class="hero muv" tabindex="0" role="group" aria-label="Vorschau, Taschen mit den Pfeiltasten verschieben"><img alt="" draggable="false"></div>
  <div class="tbmehr stack" style="gap:14px"><p class="sm mut">Zieh die Tasche an die richtige Stelle. Bei „Beide“ wandert die andere mit.</p><label class="field">Größe<input type="range" min="0.7" max="1.4" step="0.05" value="${me.g}" data-c="tbg"></label></div>
  ${i.photo ? `<p class="sm mut">Dein eigenes Foto bleibt, wie es ist. Mit Taschen nimmt „Gezeichnet“ die Standardzeichnung.</p>` : ""}<button class="btn main" data-a="tbsave">Übernehmen</button></div>`, {onClose() { if (tb === me) tb = null; }});
  const box = $("#tb .muv"); let g = null;
  box.onpointerdown = e => { if (g || e.button || !tb?.s) return; const r = box.querySelector("img").getBoundingClientRect(); g = {id:e.pointerId, X:e.clientX, Y:e.clientY, x:(tb.s === "l" || tb.s === "b" && e.clientX < r.left + r.width / 2 ? -1 : 1) * tb.x, y:tb.y, z:Math.min(r.width, r.height)}; box.setPointerCapture(e.pointerId); e.preventDefault(); };
  box.onpointermove = e => { if (g && e.pointerId === g.id) taschenZiehen(g.x + (e.clientX - g.X) / g.z * 100, g.y + (e.clientY - g.Y) / g.z * 100); };
  box.onpointerup = box.onpointercancel = e => { if (g && e.pointerId === g.id) g = null; };
  box.onkeydown = e => { const d = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[e.key]; if (!d || !tb?.s) return; e.preventDefault(); taschenZiehen((tb.s === "l" ? -tb.x : tb.x) + d[0], tb.y + d[1]); };
  taschenZeigen();
}
// x mit Vorzeichen. Eine einzelne Tasche darf über die Knopfleiste auf die andere Seite wandern.
function taschenZiehen(x, y) {
  const c = (v, [a, b]) => Math.round(Math.min(b, Math.max(a, v)) * 10) / 10; if (tb.s !== "b" && Math.abs(x) > 2) tb.s = x < 0 ? "l" : "r";
  tb.x = c(Math.abs(x), TGRENZE.x); tb.y = c(y, TGRENZE.y); taschenZeigen();
}
const taschenWert = () => tb.s ? {s:tb.s, x:tb.x, y:tb.y, g:tb.g} : undefined;
async function taschenZeigen() {
  const me = tb, i = byId(me.id), r = $("#tb"), im = r.querySelector("img"), t = {...i, photo:null, tasche:taschenWert()}, nr = ++me.nr;
  r.querySelectorAll("[data-a=tbseite]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === me.s)); r.querySelector(".tbmehr").hidden = !me.s; r.querySelector(".muv").classList.toggle("zieh", !!me.s); im.className = "gar" + (isLight(i.color) ? " hell" : "");
  const url = gezeichnet() || i.photo ? zeichnung(t) : webp(await belegt(t)); if (tb === me && nr === me.nr) im.src = url;
}
const TASCHEN_A = {
  taschen:b => taschenSheet(b.dataset.id), tbseite(b) { tb.s = b.dataset.v; buzz(6); taschenZeigen(); },
  tbsave() {
    const id = tb.id, i = byId(id), v = taschenWert(), alt = {...i};
    if (v) { i.tasche = v; if (i.photo) i.vorlage = true; } else delete i.tasche;
    if (!save()) { for (const k of ["tasche", "vorlage"]) if (k in alt) i[k] = alt[k]; else delete i[k]; return; }
    buzz(8); render(); itemSheet(id, null, "photo"); toast(v ? v.s === "b" ? "Brusttaschen sitzen" : "Brusttasche sitzt" : "Keine Brusttaschen");
  }
};
