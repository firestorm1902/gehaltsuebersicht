// Schrank zum Stöbern: offener Schrank mit Fächern. In jedem Fach lässt sich seitlich wischen, das vorderste Teil steht in der Mitte.
"use strict";
const REGAL = [["acc", "Extras", "acc"], ["drueber", "Zum Drüberziehen", "layer outer"], ["top", "Oberteile", "top"], ["dress", "Kleider", "dress"], ["bottom", "Unterteile", "bottom"], ["shoes", "Schuhe", "shoes"]];
const HAENGT = {drueber:1, top:1, dress:1, bottom:1};
const regalMitte = {}; // Fach -> Teil, das vorn steht. Bleibt beim Neuzeichnen erhalten.
let regalAuf = true;   // Türen gehen beim nächsten Zeichnen auf
function regalHtml(items) {
  const da = items.filter(i => wearsLeft(i) > 0), weg = items.length - da.length, art = Object.keys(TYPES), col = Object.keys(COLORS);
  const f = REGAL.map(([k, name, cats]) => {
    const l = da.filter(i => cats.split(" ").includes(TYPES[i.type].c)).sort((a, b) => art.indexOf(a.type) - art.indexOf(b.type) || col.indexOf(a.color) - col.indexOf(b.color)); if (!l.length) return "";
    return `<section class="rf${HAENGT[k] ? " stange" : ""}" data-f="${k}" aria-label="${name}"><h3>${name}</h3><div class="bahn">${l.map(i => `<button data-a="regal" data-id="${i.id}" aria-label="${esc(itemName(i))}"><span>${picSchrank(i)}</span></button>`).join("")}</div><p class="schild"><b></b><button type="button" class="um" data-a="regalum" aria-label="Umdrehen">${ico("um")}</button><span></span></p></section>`;
  }).join("");
  return `${f ? `<p class="mut sm" style="margin:14px 0 10px">Wische durch die Fächer. Ein Tipp auf das vordere Teil zeigt die Details, die Pfeile drehen es um.</p><div class="regal"><div class="rin">${f}</div></div>` : ""}${weg ? `<button class="link" style="margin-top:22px" data-a="wash">${weg} ${weg === 1 ? "Teil ist" : "Teile sind"} gerade in der Wäsche</button>` : ""}`;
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
function regalStart() {
  const r = document.querySelector("#view .regal"); if (!r) return;
  for (const b of r.querySelectorAll(".bahn")) {
    const l = [...b.children], alt = l.findIndex(e => e.dataset.id === regalMitte[b.parentNode.dataset.f]); let wait = 0;
    b.scrollLeft = (alt < 0 ? Math.min(2, l.length - 1 >> 1) : alt) * l[0].offsetWidth; regalLegen(b);
    b.addEventListener("scroll", () => { if (!wait) wait = requestAnimationFrame(() => { wait = 0; if (b.isConnected) regalLegen(b); }); }, {passive:true});
  }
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
