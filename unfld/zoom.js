// Ein Teil groß ansehen: mit zwei Fingern, Doppeltipp, Mausrad, Tasten oder Knöpfen zoomen und verschieben
"use strict";
const ZOOM_MAX = 6; let zm = null;
const seitenBild = (i, v) => i[v] || bildJetzt(i, v === "back");
const zoomGrenze = () => { const r = zm.b.getBoundingClientRect(), k = zm.g * zm.z, x = Math.max(0, (k - r.width) / 2 + 20), y = Math.max(0, (k - r.height) / 2 + 20); zm.x = zm.z <= 1 ? 0 : Math.min(x, Math.max(-x, zm.x)); zm.y = zm.z <= 1 ? 0 : Math.min(y, Math.max(-y, zm.y)); };
// Die echte Größe ändern statt nur zu skalieren, dann bleiben Zeichnungen in jeder Stufe scharf
function zoomZeigen() { zoomGrenze(); const k = zm.g * zm.z; zm.im.style.cssText = `width:${k}px;height:${k}px;transform:translate(-50%,-50%) translate(${zm.x}px,${zm.y}px)`; zm.d.querySelector("output").textContent = `${Math.round(zm.z * 100)} %`; const [a, , c] = zm.d.querySelectorAll(".zoom>*"); a.setAttribute("aria-disabled", zm.z <= 1); c.setAttribute("aria-disabled", zm.z >= ZOOM_MAX); }
// Zoomt so, dass der Punkt (X, Y) auf dem Bildschirm stehen bleibt
function zoomAuf(z, X, Y) { const r = zm.b.getBoundingClientRect(), n = Math.min(ZOOM_MAX, Math.max(1, z)), px = (X ?? r.left + r.width / 2) - r.left - r.width / 2, py = (Y ?? r.top + r.height / 2) - r.top - r.height / 2, f = n / zm.z; zm.x = px - (px - zm.x) * f; zm.y = py - (py - zm.y) * f; zm.z = n; zoomZeigen(); }
// karte: das Bild wurde in einer Liste oder im Schrank doppelt angetippt, sonst kommt es aus den Details
function zoomOeffnen(id, karte) {
  const i = byId(id), alt = karte ? kartenBild(karte)[0] : document.querySelector("#over .hero .pic,#over .hero .gar"); if (!i || !alt || zm) return;
  const d = document.createElement("dialog"); d.className = "gross" + (alt.classList.contains("hell") ? " hellbild" : ""); d.setAttribute("aria-label", `${itemName(i)}, groß`);
  d.innerHTML = `<div class="gbild" tabindex="0" role="group" aria-label="Bild, mit Plus und Minus zoomen, mit Pfeiltasten verschieben"><img src="${esc(alt.getAttribute("src"))}" alt="${esc(itemName(i))}" draggable="false"></div><button type="button" class="icon gzu" aria-label="Schließen">${ico("x")}</button><div class="gleiste"><div class="zoom"><button type="button" aria-label="Kleiner">−</button><output aria-live="off"></output><button type="button" aria-label="Größer">+</button></div>${hatRueck(i) ? `<button type="button" class="icon gum" aria-label="Umdrehen">${ico("um")}</button>` : ""}</div>`;
  document.body.append(d); d.showModal(); const b = d.firstChild; zm = {d, b, im:b.firstChild, z:1, x:0, y:0, g:0};
  const mass = () => { const r = b.getBoundingClientRect(); zm.g = Math.min(r.width, r.height) * .94; zoomZeigen(); }; mass(); b.focus({preventScroll:true}); addEventListener("resize", mass);
  const [kl, , gr] = d.querySelectorAll(".zoom>*"); kl.onclick = () => zoomAuf(zm.z / 1.5); gr.onclick = () => zoomAuf(zm.z * 1.5); d.querySelector(".gzu").onclick = () => d.close();
  d.onclose = () => { removeEventListener("resize", mass); d.remove(); zm = null; (karte || document.querySelector("#over .lp"))?.focus({preventScroll:true}); };
  d.onkeydown = e => { e.stopPropagation(); const s = {ArrowLeft:[50, 0], ArrowRight:[-50, 0], ArrowUp:[0, 50], ArrowDown:[0, -50]}[e.key]; if (s) { e.preventDefault(); zm.x += s[0]; zm.y += s[1]; zoomZeigen(); } if (e.key === "+" || e.key === "=") zoomAuf(zm.z * 1.5); if (e.key === "-") zoomAuf(zm.z / 1.5); };
  const um = d.querySelector(".gum"); if (um) um.onclick = () => { if (karte) { A.karte(karte); zm.im.src = kartenBild(karte)[0].getAttribute("src"); return; } const c = document.querySelector("#sides [aria-pressed=false]"); if (!c) return; zm.im.src = seitenBild(i, c.dataset.v); c.click(); };
  b.onwheel = e => { e.preventDefault(); zoomAuf(zm.z * Math.exp(-e.deltaY * .002), e.clientX, e.clientY); };
  const F = new Map(); let tipp = null, los = null;
  b.onpointerdown = e => { if (e.button) return; F.set(e.pointerId, [e.clientX, e.clientY]); b.setPointerCapture(e.pointerId); los = F.size === 1 ? [e.clientX, e.clientY, e.timeStamp] : null; };
  b.onpointermove = e => {
    const p = F.get(e.pointerId); if (!p) return; const n = [e.clientX, e.clientY];
    if (F.size === 1) { zm.x += n[0] - p[0]; zm.y += n[1] - p[1]; F.set(e.pointerId, n); if (los && Math.hypot(n[0] - los[0], n[1] - los[1]) > 10) los = null; return zoomZeigen(); }
    const o = [...F].find(([k]) => k !== e.pointerId)[1], w = q => Math.max(20, Math.hypot(q[0] - o[0], q[1] - o[1])); zm.x += (n[0] - p[0]) / 2; zm.y += (n[1] - p[1]) / 2; F.set(e.pointerId, n); zoomAuf(zm.z * w(n) / w(p), (n[0] + o[0]) / 2, (n[1] + o[1]) / 2);
  };
  b.onpointercancel = e => { F.delete(e.pointerId); los = null; };
  b.onpointerup = e => { if (!F.delete(e.pointerId) || !los || e.timeStamp - los[2] > 300) return; const q = [e.clientX, e.clientY, e.timeStamp]; if (tipp && q[2] - tipp[2] < 320 && Math.hypot(q[0] - tipp[0], q[1] - tipp[1]) < 40) { tipp = null; zoomAuf(zm.z > 1.05 ? 1 : 2.8, q[0], q[1]); } else tipp = q; };
}
// Zweiter Tipp auf dasselbe Bild kurz nach dem ersten?
let bildTipp = null;
const doppelTipp = b => { const t = performance.now(), ja = bildTipp?.b === b && t - bildTipp.t < 320; if (bildTipp) clearTimeout(bildTipp.w); bildTipp = ja ? null : {b, t}; return ja; };
// Bilder ohne Rückseite führen in die Details. Das wartet kurz, ob noch ein zweiter Tipp folgt.
function bildOeffnen(b) { if (doppelTipp(b)) return zoomOeffnen(b.dataset.id, b); bildTipp.w = setTimeout(() => { if (b.isConnected && !zm) A.item(b); }, 330); }
// Zwei Finger direkt auf dem Bild in den Details: groß öffnen und gleich weiterzoomen
{
  let von = 0; const weit = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  document.addEventListener("touchstart", e => { const h = e.touches.length === 2 && e.target.closest?.("#over .hero:has(>.lp)"); if (!h) return; e.preventDefault(); von = weit(e.touches); zoomOeffnen(h.querySelector(".lp").dataset.id); }, {passive:false});
  document.addEventListener("touchmove", e => { if (!von || !zm || e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); zoomAuf(weit(e.touches) / Math.max(20, von), (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2); }, {passive:false});
  for (const t of ["touchend", "touchcancel"]) document.addEventListener(t, e => { if (e.touches.length < 2) von = 0; });
}
// Zurück-Taste, falls der Browser das Großbild dabei nicht selbst schließt
addEventListener("popstate", () => zm?.d.close());
