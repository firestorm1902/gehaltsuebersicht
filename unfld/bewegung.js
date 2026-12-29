// Bewegungs-Bausteine: Feder, Wisch-Tempo, Lücke schließen, Wackeln, Ladekreis, Halten, Ziffern
"use strict";
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const TICK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" pathLength="1"/></svg>';

// Feder mit Anfangstempo v (px/s). Jederzeit mit stop() unterbrechbar, x ist dann die aktuelle Stelle.
function spring(from, to, v, step, done, k = 320, c = 34) {
  let last = performance.now(), raf; const s = {x:from, stop() { cancelAnimationFrame(raf); }};
  const f = now => {
    let dt = Math.min(.032, (now - last) / 1000); last = now;
    for (let i = 0; i < 4; i++) { v += (-k * (s.x - to) - c * v) * dt / 4; s.x += v * dt / 4; }
    if (Math.abs(s.x - to) < .5 && Math.abs(v) < 20) { s.x = to; step(to); if (done) done(); return; }
    step(s.x); raf = requestAnimationFrame(f);
  };
  raf = requestAnimationFrame(f); return s;
}
// Tempo der letzten 90 ms in px/s
function speed() { const p = []; return {add(x) { const t = performance.now(); p.push([t, x]); while (p.length > 2 && t - p[0][0] > 90) p.shift(); }, get() { const a = p[0], b = p[p.length - 1]; return !a || performance.now() - b[0] > 90 || b[0] - a[0] < 5 ? 0 : (b[1] - a[1]) / (b[0] - a[0]) * 1000; }}; }
const rubber = (d, max = 90) => max * (1 - 1 / (d * .55 / max + 1));

// Liste neu zeichnen und die verbliebenen Zeilen ([data-k]) weich an ihren neuen Platz schieben
function flip(draw) {
  const old = new Map([...document.querySelectorAll("#view [data-k]")].map(e => [e.dataset.k, e.getBoundingClientRect()]));
  draw(); if (calm()) return;
  for (const e of document.querySelectorAll("#view [data-k]")) {
    const a = old.get(e.dataset.k), b = e.getBoundingClientRect();
    if (a && (Math.abs(a.left - b.left) > 1 || Math.abs(a.top - b.top) > 1)) e.animate([{transform:`translate(${a.left - b.left}px,${a.top - b.top}px)`}, {transform:"none"}], {duration:380, easing:"cubic-bezier(.22,1,.36,1)"});
    else if (!a) e.animate([{opacity:0}, {opacity:1}], {duration:250});
  }
}
function shake(el) {
  buzz([30, 40, 30]);
  if (el && !calm()) el.animate([0, -8, 7, -5, 3, 0].map(x => ({transform:`translateX(${x}px)`})), {duration:380, easing:"ease-out"});
}
// Button: Ladekreis bei gleicher Breite, danach kurz ein Haken
function busy(b, on) { b.disabled = on; b.classList.toggle("busy", on); b.setAttribute("aria-busy", on); }
async function success(b) { b.classList.remove("busy"); b.classList.add("done"); b.insertAdjacentHTML("beforeend", TICK); buzz(15); await new Promise(r => setTimeout(r, 480)); }
// Kurzer Zweiklang beim Scannen. Der Ton braucht vorher eine Berührung, daher wach() beim Tippen.
let tone;
function wach() { try { tone ||= new (window.AudioContext || window.webkitAudioContext)(); if (tone.state === "suspended") tone.resume(); } catch (e) {} }
function pling() {
  wach(); if (!tone) return;
  const t = tone.currentTime + .02;
  for (const [f, at, vol] of [[1174.7, 0, .13], [1760, .09, .11], [3520, .09, .025]]) {
    const o = tone.createOscillator(), g = tone.createGain(); o.frequency.value = f; o.connect(g).connect(tone.destination);
    g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(vol, t + at + .008); g.gain.exponentialRampToValueAtTime(.0001, t + at + .7);
    o.start(t + at); o.stop(t + at + .75);
  }
}
// Weicher Rand nur an der Seite, an der noch Inhalt kommt
function edges(root = document) { for (const e of root.querySelectorAll(".chips:not(.wrap)")) edge(e); }
function edge(e) { e.style.setProperty("--l", e.scrollLeft > 4 ? "28px" : "0px"); e.style.setProperty("--r", e.scrollLeft < e.scrollWidth - e.clientWidth - 4 ? "28px" : "0px"); }
document.addEventListener("scroll", e => { if (e.target.classList && e.target.classList.contains("chips")) edge(e.target); }, true);

// Ziffern rollen einzeln, Balken gleitet: vom letzten gezeigten Wert zum neuen
const shown = {};
function digits(key, n) {
  const to = String(n), from = String(shown[key] ?? 0).padStart(to.length, "0").slice(-to.length);
  return `<span class="odo" role="img" aria-label="${n}">${[...to].map((d, i) => `<span aria-hidden="true" data-to="${d}" style="transform:translateY(-${from[i]}0%)">${"0123456789".split("").map(x => `<b>${x}</b>`).join("")}</span>`).join("")}</span>`;
}
const meter = (key, pc, label) => `<div class="meter" role="img" aria-label="${label}"><i data-m="${key}" data-to="${pc}" style="transform:translateX(${(shown[key] ?? 0) - 100}%)"></i></div>`;
function roll() {
  const v = document.querySelector("#view"); if (!v.querySelector(".odo,[data-m]")) return; v.offsetWidth;
  v.querySelectorAll(".odo>span").forEach((e, i) => { e.style.transitionDelay = i * 60 + "ms"; e.style.transform = `translateY(-${e.dataset.to}0%)`; });
  v.querySelectorAll("[data-m]").forEach(e => { e.style.transform = `translateX(${e.dataset.to - 100}%)`; shown[e.dataset.m] = +e.dataset.to; });
}

// Halten zum Bestätigen: <button data-hold="aktion">; Loslassen lässt die Füllung zurücklaufen
{
  let t, el, key = false, eat = false;
  const stop = () => { clearTimeout(t); if (el) el.classList.remove("holding"); el = null; };
  const start = b => { stop(); el = b; b.classList.add("holding"); t = setTimeout(() => { const a = b.dataset.hold; stop(); buzz(40); eat = !key; A[a](b); }, 1100); };
  document.addEventListener("pointerdown", e => { const b = e.target.closest("[data-hold]"); if (b && e.button === 0) start(b); });
  for (const n of ["pointerup", "pointercancel"]) document.addEventListener(n, () => { stop(); if (eat) setTimeout(() => { eat = false; }, 400); });
  // Das Loslassen danach darf nichts antippen, was inzwischen an dieser Stelle liegt
  document.addEventListener("click", e => { if (eat) { eat = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener("pointerout", e => { if (el && e.target === el && !el.contains(e.relatedTarget)) stop(); });
  document.addEventListener("keydown", e => { const b = e.target.closest && e.target.closest("[data-hold]"); if (b && (e.key === " " || e.key === "Enter")) { e.preventDefault(); if (!e.repeat) { key = true; start(b); } } });
  document.addEventListener("keyup", () => { if (key) { key = false; stop(); } });
  document.addEventListener("blur", stop, true);
  document.addEventListener("contextmenu", e => { if (e.target.closest("[data-hold]")) e.preventDefault(); });
}

// Fenster nach unten wegziehen. Kopfzeile immer, Inhalt nur, wenn er ganz oben steht.
function sheetDrag(sh, full, get, set, release) {
  let y0 = null, base = 0, x0 = 0, on = false, head = false, sp;
  const begin = (t, x, y) => { head = !!t.closest(".sh,.grab") && !t.closest("button"); if (!head && (full || t.closest("input,textarea,select,.chips,.deck,.crop,.rub,.zoomed,.bgs,.plist"))) return; y0 = y; x0 = x; on = false; sp = speed(); };
  const move = (x, y, e) => {
    if (y0 === null) return;
    if (!on) {
      const dy = y - y0, dx = Math.abs(x - x0); if (Math.abs(dy) < 5 && dx < 5) return;
      if (!head && (dy <= 0 || dx > dy || sh.scrollTop > 0) || e.cancelable === false) { y0 = null; return; }
      on = true; base = get(); y0 = y;
    }
    if (e.cancelable) e.preventDefault();
    const d = base + y - y0; set(d < 0 ? -rubber(-d, 50) : d); sp.add(y);
  };
  const end = () => { if (on) release(sp.get()); y0 = null; on = false; };
  sh.addEventListener("touchstart", e => { if (e.touches.length === 1) begin(e.target, e.touches[0].clientX, e.touches[0].clientY); }, {passive:true});
  sh.addEventListener("touchmove", e => move(e.touches[0].clientX, e.touches[0].clientY, e), {passive:false});
  sh.addEventListener("touchend", end); sh.addEventListener("touchcancel", end);
  sh.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button) return; begin(e.target, e.clientX, e.clientY); if (!head) { y0 = null; return; }
    const m = v => move(v.clientX, v.clientY, v), u = () => { removeEventListener("pointermove", m); removeEventListener("pointerup", u); end(); };
    addEventListener("pointermove", m); addEventListener("pointerup", u);
  });
}

// Zeile nach links wischen: Dahinter liegen Aktionen. Tempo zählt, Loslassen federt, ein Tipp daneben schließt.
{
  const breit = r => +r.el.dataset.w || 184; let g = null, open = null, eat = false;
  const put = (r, x) => { r.x = x; r.li.style.transform = x ? `translateX(${x}px)` : ""; r.el.classList.toggle("on", x < -1); };
  const to = (r, x, v = 0) => { if (r.sp) r.sp.stop(); if (x) open = r; else if (open === r) open = null; if (calm()) put(r, x); else r.sp = spring(r.x, x, v, y => put(r, y), null, 380, 34); };
  const row = el => el._r ||= {el, li:el.querySelector(".schub") || el.querySelector(".li"), x:0, sp:null};
  document.addEventListener("pointerdown", e => {
    eat = false; const el = e.target.closest(".swr");
    if (open && open.el !== el) to(open, 0);
    if (!el || e.button || !e.isPrimary || e.target.closest(".acts")) return;
    g = {r:row(el), x:e.clientX, y:e.clientY, on:false, sp:speed(), was:open && open.el === el};
  });
  document.addEventListener("pointermove", e => {
    if (!g || !e.isPrimary) return; const dx = e.clientX - g.x, dy = Math.abs(e.clientY - g.y);
    if (!g.on) {
      if (Math.abs(dx) < 8 && dy < 8) return; if (dy > Math.abs(dx) || !g.was && !g.r.x && dx > 0) { g = null; return; }
      g.on = true; if (g.r.sp) g.r.sp.stop(); g.b = g.r.x; g.x = e.clientX; try { g.r.li.setPointerCapture(e.pointerId); } catch (x) {}
    }
    const x = g.b + e.clientX - g.x; g.sp.add(x); put(g.r, x > 0 ? rubber(x, 24) : g.r.el.dataset.w ? x : x < -breit(g.r) ? -breit(g.r) - rubber(-breit(g.r) - x, 50) : x);
  });
  const end = e => {
    if (!g) return; const {r, on, was, sp} = g; g = null;
    if (on) { eat = e.type === "pointerup"; const v = sp.get(), W = breit(r); if (r.el.dataset.w && e.type === "pointerup" && r.x < -r.el.offsetWidth * .5) { const k = r.el.querySelector(".acts button"); to(r, -W); setTimeout(() => { eat = false; k.click(); }, 40); return; } to(r, e.type === "pointerup" && r.x + v * .18 < -W / 2 ? -W : 0, v); }
    else if (was && e.type === "pointerup") { eat = true; to(r, 0); }
  };
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
  document.addEventListener("click", e => { if (eat) { eat = false; if (e.target.closest(".swr")) { e.preventDefault(); e.stopImmediatePropagation(); } } }, true);
  document.addEventListener("dragstart", e => { if (e.target.closest && e.target.closest(".swr")) e.preventDefault(); });
  // Gedrückt halten füllt die Zeile. Ist sie voll: ein Teil im Detail öffnet das Tauschen, ein Reisetag gilt als gepackt. Wischen, Rollen und Loslassen brechen ab.
  let h = null, satt = false; const lass = () => { if (!h) return; clearTimeout(h.t); h.el.classList.remove("haelt"); h = null; };
  document.addEventListener("pointerdown", e => {
    lass(); if (e.isPrimary) satt = false; const el = e.target.closest(".teile .swr,.tagz"); if (!el || !e.isPrimary || e.button || g?.was || e.target.closest(".acts,.ein,.schloss")) return;
    const o = h = {el, s:e.timeStamp, x:e.clientX, y:e.clientY, t:setTimeout(() => {
      el.classList.add("haelt");
      o.t = setTimeout(() => { lass(); g = null; satt = true; if (!el.isConnected) return; buzz(30); if (el.matches(".tagz")) return tagPacken(+el.dataset.v); const t = el.closest("#ptag"); if (t) packTauschSheet(el.dataset.k, +t.dataset.day); else pieceSheet(el.dataset.k); }, 560);
    }, 140)};
  });
  document.addEventListener("pointermove", e => { if (h && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 8) lass(); });
  for (const n of ["pointerup", "pointercancel"]) document.addEventListener(n, e => { if (h && e.timeStamp - h.s > 350) satt = true; lass(); if (satt) setTimeout(() => { satt = false; }, 400); });
  document.addEventListener("scroll", lass, true); addEventListener("blur", lass);
  // Nach dem Tauschen oder nach abgebrochenem Halten tippt das Loslassen nichts an, und das Handy-Menü für Bilder bleibt zu
  document.addEventListener("click", e => { if (satt) { satt = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener("contextmenu", e => { if (h || satt) e.preventDefault(); });
  // Tastatur: Fokus auf eine Aktion öffnet die Zeile
  document.addEventListener("focusin", e => { const el = e.target.closest && e.target.closest(".swr"), a = el && e.target.closest(".acts"); if (a) { el.scrollLeft = 0; if (open && open.el !== el) to(open, 0); to(row(el), -breit(row(el))); } else if (open && !g && e.target.matches(":focus-visible")) to(open, 0); });
}

// Teile fliegen im Bogen von A nach B. lift() merkt sich Bild und Ort, bevor sich die Seite ändert, fly() schickt sie danach los.
function lift(imgs) {
  if (calm()) return []; const P = document.querySelector("#phone"), o = P.getBoundingClientRect(), ox = o.left + P.clientLeft, oy = o.top + P.clientTop;
  return [...imgs].slice(0, 7).map(e => {
    const r = e.getBoundingClientRect(), a = e.naturalWidth ? e.naturalWidth / e.naturalHeight : 1, w = Math.min(r.width, r.height * a), h = w / a, src = e.currentSrc || e.src;
    // Weggescrollte Teile starten am Rand
    return {src, w, h, x:r.left - ox + r.width / 2, y:Math.min(P.clientHeight + h / 2, Math.max(-h / 2, r.top - oy + r.height / 2))};
  }).filter(f => f.w > 0);
}
const FLY = {ms:640, gap:85};
function fly(l, to, size, land) {
  if (!l.length || !to) return;
  // Hinter einem offenen Fenster ist die App (#base) verkleinert. Ziel ist der Platz, an dem sie nach dem Schließen liegt.
  const P = document.querySelector("#phone"), B = document.querySelector("#base"), o = B.getBoundingClientRect(), t = to.getBoundingClientRect(), z = o.width / B.offsetWidth || 1, X = (t.left + t.width / 2 - o.left) / z + B.offsetLeft, Y = (t.top + t.height / 2 - o.top) / z + B.offsetTop;
  l.forEach((f, n) => {
    const e = new Image(); e.src = f.src; e.alt = ""; e.className = "air"; e.setAttribute("aria-hidden", "true"); e.style.cssText = `width:${f.w}px;height:${f.h}px;margin:${-f.h / 2}px 0 0 ${-f.w / 2}px`; P.append(e);
    const k = size / Math.max(f.w, f.h), mx = (f.x + X) / 2 + (X < f.x ? 40 : -40), my = Math.min(f.y, Y) - 70, turn = (X < f.x ? -1 : 1) * (14 + n % 3 * 8), fr = [];
    for (let i = 0; i <= 14; i++) { const q = i / 14, u = 1 - q, s = 1 + (k - 1) * q ** 1.4; fr.push({transform:`translate(${u * u * f.x + 2 * u * q * mx + q * q * X}px,${u * u * f.y + 2 * u * q * my + q * q * Y}px) rotate(${turn * Math.sin(q * Math.PI)}deg) scale(${s})`, opacity:q < .85 ? 1 : 1 - (q - .85) / .15 * .8}); }
    const a = e.animate(fr, {duration:FLY.ms, delay:n * FLY.gap, easing:"cubic-bezier(.45,.05,.5,.95)", fill:"both"});
    a.onfinish = () => { e.remove(); if (land) land(); }; a.oncancel = () => e.remove();
  });
}
// Ziel in der Leiste unten: Das Symbol hüpft bei jeder Landung
const flyTab = (l, k) => { const b = document.querySelector(`#tabs [data-v="${k}"] svg`); fly(l, b, 22, () => b.animate([{transform:"none"}, {transform:"scale(1.32) rotate(-8deg)", offset:.35}, {transform:"scale(.94)", offset:.7}, {transform:"none"}], {duration:340, easing:"ease-out"})); };

// Reisetag und Heute: seitlich zum Nachbartag wischen. Die Zeilen darunter haben ihre eigene Wischgeste, dort passiert hier nichts.
{
  let g = null, eat = false;
  document.addEventListener("pointerdown", e => {
    eat = false; g = null; const el = e.target.closest("#ptag,#htag"), reise = el?.id === "ptag"; if (!el || el.dataset.weg || e.button || !e.isPrimary || e.target.closest(".swr,.chips,input")) return;
    g = {el, x:e.clientX, y:e.clientY, on:false, sp:speed(), n:reise ? +el.dataset.day : U.day, nach:reise ? nachbarTag : heuteTag, los:reise ? tagWechsel : heuteWechsel, p:0};
  });
  document.addEventListener("pointermove", e => {
    if (!g || !e.isPrimary) return; const dx = e.clientX - g.x, dy = Math.abs(e.clientY - g.y); if (!g.el.isConnected) { g = null; return; }
    if (!g.on) { if (Math.abs(dx) < 8 && dy < 8) return; if (dy > Math.abs(dx)) { g = null; return; } g.on = true; g.x = e.clientX; try { g.el.setPointerCapture(e.pointerId); } catch (x) {} return; }
    g.p = g.nach(g.n, dx < 0 ? 1 : -1) === null ? Math.sign(dx) * rubber(Math.abs(dx), 60) : dx; g.sp.add(g.p); g.el.style.transform = `translateX(${g.p}px)`;
  });
  const end = e => {
    if (!g || !e.isPrimary) return; const {el, on, n, p, sp, nach, los} = g; g = null; if (!on) return; eat = e.type === "pointerup"; if (eat) setTimeout(() => { eat = false; }, 40);
    const ziel = p + sp.get() * .18, z = nach(n, p < 0 ? 1 : -1); if (e.type === "pointerup" && z !== null && Math.sign(ziel) === Math.sign(p) && Math.abs(ziel) > el.offsetWidth * .32) return los(z, p);
    if (calm()) el.style.transform = ""; else spring(p, 0, sp.get(), x => { el.style.transform = Math.abs(x) < .5 ? "" : `translateX(${x}px)`; }, null, 380, 34);
  };
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
  document.addEventListener("click", e => { if (eat) { eat = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener("dragstart", e => { if (e.target.closest?.("#ptag,#htag")) e.preventDefault(); });
}
