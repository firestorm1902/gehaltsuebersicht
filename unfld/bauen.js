// Outfit selbst zusammenstellen: oben die Figur, darunter je Bereich eine Reihe mit deinen Teilen.
"use strict";
const BAU = ["top", "bottom", "dress", "layer", "outer", "shoes", "acc"], OBEN = ["dress", "top", "layer", "outer", "bottom", "shoes", "acc"];
let bau = null; // {day, date, ids:Set, ctx}
// Das T-Shirt drunter läuft als Haken mit, damit ein Oberteil weiterhin das andere ersetzt
const bauShirt = p => { if (!bau.drunter || drunterNicht(p, bau.date, bau.left)) return null; const s = byId(bau.shirt); return s && shirtIn([...p, s]) === s ? s : shirtFuer(p, bau.date, S.items.filter(i => bau.left(i) > 0)); };
const mitShirt = p => { const s = bauShirt(p); return s ? [...p, s] : p; };
const bauTeile = () => [...bau.ids].map(byId).filter(Boolean).sort((a, b) => OBEN.indexOf(TYPES[a.type].c) - OBEN.indexOf(TYPES[b.type].c));
// Tippt man ein Teil an, ersetzt es das an derselben Stelle. Kleid und Ober-/Unterteil schließen sich aus, Extras zählen je Art.
function bauWahl(ids, i) {
  const n = new Set(ids); if (n.delete(i.id)) return n; const c = TYPES[i.type].c;
  for (const id of ids) { const x = byId(id), k = x && TYPES[x.type].c; if (!x || (c === "acc" ? gleichesExtra(x.type, i.type) : k === c || c === "dress" && (k === "top" || k === "bottom") || k === "dress" && (c === "top" || c === "bottom"))) n.delete(id); }
  return n.add(i.id);
}
// Was noch fehlt, damit es ein Outfit ist. Leer = fertig.
function bauFehlt(p) {
  const has = c => p.some(i => TYPES[i.type].c === c); if (has("dress") || has("top") && has("bottom")) return "";
  return has("top") ? "Es fehlt noch ein Unterteil" : has("bottom") ? "Es fehlt noch ein Oberteil" : "Wähle ein Oberteil und ein Unterteil" + (S.items.some(i => i.type === "dress") ? " oder ein Kleid" : "");
}
function bauTipps(p, {temp, wet}, left) {
  const out = []; if (bauFehlt(p)) return [bauFehlt(p) + "."];
  const w = p.reduce((s, i) => s + TYPES[i.type].w, 0) - warmthTarget(temp), n = farben(ohneShirt(p)), t = Math.round(temp);
  out.push(w < -1.8 ? `Eher zu kühl für gefühlt ${t} °C.` : w > 2.5 ? `Eher zu warm für gefühlt ${t} °C.` : `Passt zu gefühlt ${t} °C.`);
  const q = ohneShirt(p), beisst = q.flatMap((a, k) => q.slice(k + 1).filter(b => harmony(a.color, b.color) < 0).map(b => [a.color, b.color]))[0], gross = c => c[0].toUpperCase() + c.slice(1);
  out.push(beisst ? `${gross(beisst[0])} und ${gross(beisst[1])} sind ein starker Kontrast.` : n > MAX_FARBEN ? `${n} Farben, ruhiger wirkt es mit drei.` : "Die Farben passen zusammen.");
  if (wet && p.some(i => i.type === "sandal")) out.push("Es wird nass, Sandalen sind dafür nichts.");
  if (!p.some(i => TYPES[i.type].c === "shoes") && S.items.some(i => TYPES[i.type].c === "shoes")) out.push("Schuhe fehlen noch.");
  const wash = p.filter(i => left(i) <= 0); if (wash.length) out.push(`Vorher waschen: ${wash.map(itemName).join(", ")}.`);
  return out;
}
// Outfit von gestern noch einmal: Ist für gestern nichts vermerkt, fragt unfld erst, was es war.
const gesternTag = () => addDays(today(), -1), gesternKnopf = () => `<button class="btn selbst" data-a="gestern">${ico("undo")}Outfit von gestern</button>`;
function gesternNehmen() {
  const pl = S.plans[gesternTag()], p = pl?.ids?.map(byId).filter(Boolean) || []; if (!pl?.worn || bauFehlt(p)) return bauSheet(p);
  const d = festKey(), h = planFor(d), jetzt = lookFor(d).p; if (jetzt && lookKey(jetzt.map(i => i.id)) === lookKey(p.map(i => i.id)) && h.ids) return toast("Das Outfit von gestern ist schon ausgewählt");
  let kt; change(() => "Heute wieder das Outfit von gestern" + (kt ? `. ${kt}` : ""), () => { kt = ausKoffer(p, d); S.plans[d] = {occ:h.occ, idx:h.idx, ids:p.map(i => i.id)}; }); U.unfold = true; render();
}
// alt = Teile von gestern, sonst geht es um den gewählten Tag. verg = {k, occ} für einen vergangenen Tag, alt ist dann das bisherige Outfit
function bauSheet(alt, verg) {
  const date = verg?.k || festKey(), heute = lookFor(date), {ctx} = heute, p = alt || heute.p, left = alt ? () => 1 : heute.left, me = bau = {day:U.day, date, ctx, left, ids:new Set(ohneShirt(p || []).map(i => i.id)), shirt:p && shirtIn(p)?.id, drunter:p && drunterNicht(p, date, left) === "" ? !!shirtIn(p) : S.drunter, alt:!!alt, verg};
  const tag = U.day ? new Date(tagDatum(date) + "T12:00").toLocaleDateString("de-DE", {weekday:"long"}) : "heute", art = Object.keys(TYPES), col = Object.keys(COLORS), weg = alt ? new Set() : kofferWeg(date);
  // Gewähltes zuerst, dann Sauberes, dann nach Art und Farbe
  const rang = i => (me.ids.has(i.id) ? 0 : left(i) > 0 && !weg.has(i.id) ? 1 : 2) * 1e6 + art.indexOf(i.type) * 1000 + col.indexOf(i.color);
  const rows = BAU.map(c => { const l = S.items.filter(i => TYPES[i.type].c === c).sort((a, b) => rang(a) - rang(b)); return l.length ? `<section><h3>${CATS[c]}</h3><div class="reihe">${l.map(i => `<button type="button" data-a="bauset" data-id="${i.id}" aria-label="${esc(itemName(i))}${weg.has(i.id) ? ", im Koffer" : left(i) > 0 ? "" : ", in der Wäsche"}"><span class="th">${pic(i)}</span><small>${esc(i.name || TYPES[i.type].n)}</small>${weg.has(i.id) ? "<em>Koffer</em>" : left(i) > 0 ? "" : `<em>Wäsche</em>`}</button>`).join("")}</div></section>` : ""; }).join("");
  sheet(verg ? `Outfit vom ${vergTag(tagDatum(date))}` : alt ? "Was hattest du gestern an?" : `Outfit für ${tag}`, `<div id="bau"><div class="kopfz"><div class="bild" inert></div><div class="tipps"><div role="status"></div><button class="link" data-a="bauleer">Alles ablegen</button></div></div><label class="chk drunter" hidden><input type="checkbox" data-c="baushirt"${me.drunter ? " checked" : ""}><span>T-Shirt drunter<small></small></span></label><div class="wahl">${rows}</div><button class="btn main" data-a="bauok">${verg ? "So getragen" : alt ? "Merken und heute wieder nehmen" : U.day ? "Einplanen" : "Für heute nehmen"}</button></div>`, {full:true, onClose() { if (bau === me) bau = null; }});
  bauZeigen();
}
function bauZeigen() {
  const me = bau, r = $("#bau"); if (!me || !r) return; const p = bauTeile(), los = bauFehlt(p);
  r.querySelectorAll("[data-a=bauset]").forEach(b => b.setAttribute("aria-pressed", me.ids.has(b.dataset.id)));
  r.querySelector(".tipps>div").innerHTML = (me.alt ? [los ? los + "." : me.verg ? "Wird für diesen Tag als getragen vermerkt." : "Wird für gestern als getragen vermerkt."] : bauTipps(mitShirt(p), me.ctx, me.left)).map(t => `<p>${esc(t)}</p>`).join("");
  const h = r.querySelector(".drunter"), sh = bauShirt(p), nicht = drunterNicht(p, me.date, me.left), box = h.querySelector("input"); h.hidden = nicht === null; box.disabled = !!nicht; box.checked = !nicht && me.drunter; h.querySelector("small").textContent = nicht || (sh ? itemName(sh) : "");
  r.querySelector("[data-a=bauok]").disabled = !!los; r.querySelector("[data-a=bauleer]").hidden = !p.length;
  r.querySelector(".bild").innerHTML = p.length ? zwiebel(mitShirt(p), "") : `<p class="mut sm">Tippe unten Teile an.</p>`;
}
function bauNehmen() {
  const me = bau, p = me && bauTeile(); if (!me || bauFehlt(p)) return;
  if (me.verg) {
    const {k, occ} = me.verg, l = mitShirt(p).map(i => i.id); vergNeu(`${vergTag(tagDatum(k))} ist vermerkt`, () => vergSetzen(k, l, occ)); U.platzTag = tagDatum(k); U.platz = platzVon(k); return render();
  }
  const l = mitShirt(p), rn = me.alt ? null : reiseOffen(me.date);
  if (rn !== null) { change(`Dein Outfit für Reisetag ${tagDes(S.pack, rn) + 1} steht`, () => tagSetzen(rn, l.map(i => i.id))); closeSheet(); U.unfold = true; return render(); }
  if (!drunterNicht(p, me.date, me.left) && oberIn(p)) S.drunter = me.drunter;
  if (me.alt) {
    const g = gesternTag(), hk = festKey(), h = planFor(hk); let kt; change(() => "Für gestern vermerkt und heute wieder dran" + (kt ? `. ${kt}` : ""), () => { kt = ausKoffer(l, today()); for (const i of l) if (!i.last || i.last < g) { i.wears++; i.used = Math.min(999, (i.used || 0) + 1); i.last = g; } S.plans[g] = {occ:S.plans[g]?.occ || S.occ, idx:0, ids:l.map(i => i.id), worn:true}; S.plans[hk] = {occ:h.occ, idx:h.idx, ids:l.map(i => i.id)}; });
    closeSheet(); U.unfold = true; return render();
  }
  let kt; change(() => (me.day ? "Dein Outfit ist eingeplant" : "Dein Outfit für heute steht") + (kt ? `. ${kt}` : ""), () => { kt = ausKoffer(l, me.date); const pl = planFor(me.date); S.plans[me.date] = {occ:pl.occ, idx:pl.idx, ids:l.map(i => i.id)}; });
  closeSheet(); U.unfold = true; render();
}
