// Schrank zum Stöbern: offener Schrank mit Fächern. In jedem Fach lässt sich seitlich wischen, das vorderste Teil steht in der Mitte.
"use strict";
const REGAL = [["acc", "Extras", "acc"], ["drueber", "Zum Drüberziehen", "layer outer"], ["top", "Oberteile", "top"], ["dress", "Kleider", "dress"], ["bottom", "Unterteile", "bottom"], ["shoes", "Schuhe", "shoes"]];
const HAENGT = {drueber:1, top:1, dress:1, bottom:1};
// ---------- Fächer unterteilen ----------
// Je Bereich bis zu zwei Reihen von Merkmalen: Länge und Art. Aus jeder Reihe lässt sich eins wählen, beide zusammen engen weiter ein.
const LAENGE = {kurz:"Kurz", lang:"Lang"}, hemdName = n => /polo|bluse|hemd/i.test(n) && !/unterhemd/i.test(n);
const jackenTeilung = [
  ["Länge", LAENGE, i => [/^(coat|wintercoat)$/.test(i.type) ? "lang" : "kurz"]],
  ["Art", {schick:"Schick", leicht:"Leicht", warm:"Warm"}, i => [/^(blazer|coat)$/.test(i.type) && "schick", TYPES[i.type].w > 2.6 ? "warm" : "leicht"]]
];
const TEILUNG = {
  top:[
    ["Länge", LAENGE, i => [i.entwurf ? /^(kurz|ohne)$/.test(i.entwurf.aermel) ? "kurz" : "lang" : /^(tee|tank|polo|shortshirt|wovenshirt)$/.test(i.type) ? "kurz" : "lang"]],
    ["Art", {schick:"Schick", shirt:"Shirts", pulli:"Pullis"}, i => [HEMD.includes(i.type) || i.type === "polo" || /^(spitz|bubi)$/.test(i.entwurf?.kragen) || hemdName(i.name || "") ? "schick" : PULLI.includes(i.type) ? "pulli" : "shirt"]]
  ],
  bottom:[
    ["Länge", LAENGE, i => [!ROCK.includes(i.type) && (i.type === "shorts" || i.type === "dungarees" && /^(kurz|knie)$/.test(i.entwurf?.laenge) ? "kurz" : "lang")]],
    ["Art", {schick:"Schick", jeans:"Jeans", cord:"Cord", bequem:"Bequem", rock:"Röcke"}, i => [ROCK.includes(i.type) ? "rock" : i.entwurf?.was === "latz" ? {denim:"jeans", cord:"cord"}[i.entwurf.stoff] || "bequem" : {chinos:"schick", pinstripe:"schick", jeans:"jeans", dungarees:"jeans", cords:"cord", joggers:"bequem"}[i.type]]]
  ],
  drueber:jackenTeilung, layer:jackenTeilung, outer:jackenTeilung,
  shoes:[["Art", {schick:"Schick", sneaker:"Sneaker", boots:"Boots", sandal:"Offen"}, i => [i.type === "loafer" ? "schick" : i.type]]],
  acc:[["Art", {scarf:"Schals", beanie:"Mützen", cap:"Caps", bag:"Taschen"}, i => [i.type]]]
};
const passtZu = (k, w) => i => (TEILUNG[k] || []).every(([, , f], n) => !w[n] || f(i).includes(w[n]));
// Gewähltes gilt nur, solange dafür auch etwas da ist
const teilWahl = (k, l) => { const w = (U.unter ||= {})[k] || {}; return l.some(passtZu(k, w)) ? w : {}; };
// Beim Tauschen (akt = "tauschf") gilt die Auswahl nur für das offene Fenster
function teilChips(k, l, w = teilWahl(k, l), akt = "unter") {
  const reihen = (TEILUNG[k] || []).map(([name, o, f], n) => Object.entries(o).filter(([v]) => { const z = l.filter(i => f(i).includes(v)).length; return z && z < l.length || w[n] === v; }).map(([v, t]) => `<button type="button" class="chip" data-a="${akt}" data-k="${k}" data-n="${n}" data-v="${v}" aria-pressed="${w[n] === v}">${t}</button>`).join("")).filter(Boolean);
  return reihen.length ? `<div class="chips unt" role="group" aria-label="Unterteilen"><button type="button" class="chip" data-a="${akt}" data-k="${k}" data-v="" aria-pressed="${!Object.values(w).some(Boolean)}">Alle</button>${reihen.join("<i></i>")}</div>` : "";
}
const regalTeile = k => { const [, , cats] = REGAL.find(f => f[0] === k), art = Object.keys(TYPES), col = Object.keys(COLORS); return S.items.filter(i => wearsLeft(i) > 0 && !i.park && cats.split(" ").includes(TYPES[i.type].c)).sort((a, b) => art.indexOf(a.type) - art.indexOf(b.type) || col.indexOf(a.color) - col.indexOf(b.color)); };
function unterWahl(b) {
  const {k, n, v} = b.dataset, da = b.closest(".rf"), alle = da ? regalTeile(k) : S.items.filter(i => TYPES[i.type].c === k), alt = teilWahl(k, alle); let w = !v ? {} : {...alt, [n]:alt[n] === v ? "" : v};
  // Gibt es beides zusammen nicht, zählt der letzte Tipp
  if (!alle.some(passtZu(k, w))) w = {[n]:v};
  U.unter[k] = w; buzz(6); const x = b.parentNode.scrollLeft, neu = () => $("#view .unt" + (da ? `:has([data-k=${k}])` : ""));
  if (da) { da.outerHTML = regalFach(k); regalBahn($(`#view .rf[data-f=${k}] .bahn`)); } else render();
  const c = neu(); c.scrollLeft = x; edge(c); c.querySelector(v ? `[data-n="${n}"][data-v="${v}"]` : `[data-v=""]`)?.focus({preventScroll:true});
}
// Auswahl beim Tauschen filtern: Merkmale wie im Schrank, dazu die Farbe. Lohnt erst ab vier Teilen.
let tf = null; // {k, l:Teile in der Reihenfolge der Karten, w:Auswahl, w.farbe}
const tauschPasst = w => i => passtZu(tf.k, w)(i) && (!w.farbe || i.color === w.farbe);
function tauschChips() {
  const {k, l, w} = tf, farben = Object.keys(COLORS).filter(c => l.some(i => i.color === c));
  return teilChips(k, l, w, "tauschf") + (farben.length < 2 ? "" : `<div class="chips unt" role="group" aria-label="Farbe">${farben.map(c => `<button type="button" class="chip fa" data-a="tauschf" data-n="farbe" data-v="${c}" aria-pressed="${w.farbe === c}"><i style="background:${farbX(c)}"></i>${c[0].toUpperCase() + c.slice(1)}</button>`).join("")}</div>`);
}
function tauschGitter(k, l, karte) {
  tf = {k, l, w:{}}; const chips = l.length > 3 ? tauschChips() : "";
  return `<div id="tausch">${chips ? `<div class="tfc">${chips}</div><p class="mut sm" role="status"></p>` : ""}<div class="grid" style="margin:0">${l.map(karte).join("")}</div></div>`;
}
function tauschFilter(b) {
  const {n, v} = b.dataset, r = $("#tausch"), sh = b.closest(".sheet"), c = r.querySelector(".tfc"), x = [...c.children].map(u => u.scrollLeft); let w = !v ? {} : {...tf.w, [n]:tf.w[n] === v ? "" : v};
  if (!tf.l.some(tauschPasst(w))) w = {[n]:v}; tf.w = w; buzz(6);
  // Das Fenster behält seine Höhe, sonst rutschen die Filter unter dem Finger weg
  sh.style.minHeight = sh.offsetHeight + "px"; const da = tf.l.map(tauschPasst(w)), z = da.filter(Boolean).length;
  [...r.querySelector(".grid").children].forEach((e, q) => { e.hidden = !da[q]; }); r.querySelector("[role=status]").textContent = z < tf.l.length ? `${z} von ${tf.l.length} Teilen` : "";
  c.innerHTML = tauschChips(); [...c.children].forEach((u, q) => { u.scrollLeft = x[q]; edge(u); }); c.querySelector(v ? `[data-n="${n}"][data-v="${v}"]` : `[data-v=""]`)?.focus({preventScroll:true});
}
const regalMitte = {}; // Fach -> Teil, das vorn steht. Bleibt beim Neuzeichnen erhalten.
let regalAuf = true;   // Türen gehen beim nächsten Zeichnen auf
function regalFach(k) {
  const name = REGAL.find(f => f[0] === k)[1], alle = regalTeile(k), l = alle.filter(passtZu(k, teilWahl(k, alle))), t = teilChips(k, alle); if (!l.length) return "";
  return `<section class="rf${HAENGT[k] ? " stange" : ""}${t ? " mitunt" : ""}" data-f="${k}" aria-label="${name}">${t}<h3>${name}</h3><div class="bahn">${l.map(i => `<button data-a="regal" data-id="${i.id}" aria-label="${esc(itemName(i))}"><span>${picSchrank(i)}</span></button>`).join("")}</div><p class="schild"><b></b><button type="button" class="um" data-a="regalum" aria-label="Umdrehen">${ico("um")}</button><span></span></p></section>`;
}
function regalHtml(items) {
  const weg = inWash().length, stuhl = geparkt().length, f = REGAL.map(([k]) => regalFach(k)).join("");
  return `${f ? `<p class="mut sm" style="margin:14px 0 10px">Wische durch die Fächer. Ein Tipp auf das vordere Teil zeigt die Details, die Pfeile drehen es um.</p><div class="regal"><div class="rin">${f}</div></div>` : ""}${weg ? `<button class="link" style="margin-top:22px" data-a="wash">${weg} ${weg === 1 ? "Teil ist" : "Teile sind"} gerade in der Wäsche</button>` : ""}${stuhl ? `<br><button class="link" style="margin-top:14px" data-a="regalan" data-v="stuhl">${stuhl} ${stuhl === 1 ? "Teil lüftet" : "Teile lüften"} ${ort().auf}</button>` : ""}`;
}
// Rückt die Teile eines Fachs je nach Abstand zur Mitte zurecht
function regalLegen(b) {
  const l = [...b.children], step = l[0].offsetWidth, at = b.scrollLeft / step, W = l[0].firstChild.offsetWidth, frei = Math.max(0, b.clientWidth / 2 - W * .42), n = Math.max(0, Math.min(l.length - 1, Math.round(at)));
  l.forEach((e, i) => {
    const d = i - at, a = Math.abs(d), s = Math.sign(d), nah = Math.min(a, 1); if (a > 7) { e.style.visibility = "hidden"; return; }
    // Direkt neben der Mitte Platz lassen, weiter außen eng hängen
    const x = Math.min(frei, W * .5 * nah + step * .5 * Math.max(0, a - 1)) * s - d * step;
    e.style.visibility = ""; e.style.zIndex = 50 - Math.round(a * 4); e.firstChild.style.transform = `translateX(${x.toFixed(1)}px) perspective(700px) rotateY(${(-s * nah * 38).toFixed(1)}deg) scale(${(1 - nah * .2 - Math.min(3, Math.max(0, a - 1)) * .04).toFixed(3)})`;
    if (i === n) e.dataset.mitte = ""; else delete e.dataset.mitte;
  });
  const id = l[n].dataset.id, f = b.parentNode; if (f.dataset.jetzt === id) return; f.dataset.jetzt = id; regalMitte[f.dataset.f] = id;
  const t = f.querySelector(".schild"); t.firstChild.textContent = l[n].getAttribute("aria-label"); t.lastChild.textContent = `${n + 1} von ${l.length}`; t.children[1].hidden = !hatRueck(byId(id));
}
function regalBahn(b) {
  const l = [...b.children], alt = l.findIndex(e => e.dataset.id === regalMitte[b.parentNode.dataset.f]); let wait = 0;
  b.scrollLeft = (alt < 0 ? Math.min(2, l.length - 1 >> 1) : alt) * l[0].offsetWidth; regalLegen(b);
  b.addEventListener("scroll", () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; if (b.isConnected) regalLegen(b); }); }, {passive:true});
}
function regalStart() {
  const r = document.querySelector("#view .regal"); if (!r) return;
  r.querySelectorAll(".bahn").forEach(regalBahn);
  if (!regalAuf) return; regalAuf = false; if (calm()) return;
  r.insertAdjacentHTML("beforeend", `<i class="tuer"></i><i class="tuer re"></i>`); r.offsetWidth; setTimeout(() => r.classList.add("auf"), 60);
  r.querySelectorAll(".tuer").forEach(t => t.addEventListener("transitionend", () => t.remove()));
}
// Seitliches Teil nach vorn holen. Steht es schon vorn, liefert die Funktion true.
function regalVor(e) {
  if ("mitte" in e.dataset) return true;
  const b = e.parentNode; b.scrollTo({left:[...b.children].indexOf(e) * e.offsetWidth, behavior:calm() ? "auto" : "smooth"}); return false;
}
addEventListener("resize", () => document.querySelectorAll("#view .regal .bahn").forEach(b => { const n = [...b.children].findIndex(e => "mitte" in e.dataset); b.scrollLeft = Math.max(0, n) * b.firstChild.offsetWidth; regalLegen(b); }));
