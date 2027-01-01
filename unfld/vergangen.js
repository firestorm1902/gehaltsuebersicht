// Vergangene Tage unter „Heute“: ansehen, was du anhattest, und es nachtragen, ändern oder löschen. Die Zähler der Teile rechnen mit.
"use strict";
const VERG_MAX = 60, vergTag = (d, lang) => new Date(d + "T12:00").toLocaleDateString("de-DE", lang ? {weekday:"long", day:"numeric", month:"long"} : {weekday:"short", day:"numeric", month:"short"});
// Was zu diesem Tag bekannt ist. worn = vermerkt, sonst ist ids nur das, was eingeplant oder gepackt war.
function vergWas(k) {
  const pl = S.plans[k], t = S.pack, n = pl?.worn ? null : reiseN(k), ids = pl?.worn ? pl.ids : n !== null ? t.looks[n] : pl?.ids || [];
  return {worn:!!pl?.worn, occ:pl?.worn ? pl.occ : n !== null ? t.occs?.[n] || t.occ : planFor(k).occ, ids, p:ids.map(byId).filter(Boolean), reise:n !== null};
}
// Tage, an denen ein Teil als getragen vermerkt ist. Was vor dem Zurücksetzen (ab) liegt, zählt nicht.
const vergTage = i => [...new Set(Object.entries(S.plans).filter(([k, p]) => p.worn && p.ids?.includes(i.id) && !(i.ab && tagDatum(k) <= i.ab)).map(([k]) => tagDatum(k)))].sort();
// Vermerk für einen vergangenen Tag setzen, ids = null löscht ihn. Ein Teil in zwei Outfits desselben Tages zählt einmal.
function vergSetzen(k, ids, occ) {
  const g = tagDatum(k), alt = S.plans[k]?.worn ? S.plans[k] : null, war = alt?.ids || [], neu = ids ? [...ids, ...war.filter(x => !byId(x))] : [], vor = {...alt?.vor};
  const neben = Object.entries(S.plans).filter(([x, p]) => x !== k && tagDatum(x) === g && p.worn).map(([, p]) => p), in2 = id => neben.find(p => p.ids?.includes(id));
  // Der nächste spätere Vermerk merkt sich, wann das Teil davor dran war
  const danach = (i, f) => { const q = Object.entries(S.plans).filter(([x, p]) => tagDatum(x) > g && p.worn && p.vor && i.id in p.vor).sort(([a], [b]) => a < b ? -1 : 1)[0]?.[1]; if (q) q.vor[i.id] = f(q.vor[i.id]); };
  for (const id of war.filter(x => !neu.includes(x))) {
    const i = byId(id), q = in2(id), v = vor[id]; delete vor[id]; if (!i) continue; if (q) { if (v !== undefined) (q.vor ||= {})[id] = v; continue; } if (i.ab && g <= i.ab) continue;
    const t = vergTage(i), davor = [v, t.filter(x => x < g).at(-1)].filter(Boolean).sort().at(-1) || null;
    i.wears = Math.max(0, i.wears - 1); if (t.filter(x => x > g).length < (i.used || 0)) i.used--;
    if (i.last === g) i.last = davor; danach(i, x => x === g ? davor || "" : x);
  }
  for (const id of neu.filter(x => !war.includes(x))) {
    const i = byId(id); if (!i || in2(id) || i.ab && g <= i.ab) continue;
    // Zählt bis zur Wäsche nur, wenn es danach nicht schon gewaschen wurde
    const sp = vergTage(i).filter(x => x > g).length, u = i.used || 0; if (u > sp || u === sp && daysBetween(g, today()) <= 7 && !(!u && i.last > g)) i.used = Math.min(999, u + 1);
    i.wears++; vor[id] = i.last && i.last < g ? i.last : ""; if (!i.last || i.last < g) i.last = g; danach(i, x => !x || x < g ? g : x);
  }
  if (ids) S.plans[k] = {occ, idx:0, ids:neu, worn:true, vor}; else {
    const s = platzVon(k), r = reiseN(g); delete S.plans[k]; if (r === null ? plaetze(g) > 1 || s : s >= tagOutfits(S.pack, r).length) platzRuecken(g, s, r !== null);
  }
}
function vergWetter(k) { const n = reiseN(k), w = n !== null && S.pack.tage?.[tagDes(S.pack, n)]; return w ? reiseWxTag(n) : ""; }
function vergHtml(k) {
  const g = tagDatum(k), {worn, occ, p, ids, reise} = vergWas(k), n = plaetze(g), rn = reiseN(k), fehlt = ids.length - p.length, kann = worn || p.length, unf = U.unfold; U.unfold = false;
  return `<div id="htag"><h2 class="vtag">${vergTag(g, true)}</h2>${rn === null ? "" : reiseBand(rn, true)}${vergWetter(k)}${S.cal ? calRow(g, occ) : ""}${heuteReihe(g)}${worn ? chips(OCCS, occ, "vergocc") : ""}
    ${kann ? `<p class="mut sm vwas" role="status">${worn ? "Das hattest du an." : reise ? "Das war für diesen Reisetag gepackt. Hattest du es an?" : "Das war eingeplant. Hattest du es an?"}</p>${p.length ? `<section class="look" aria-label="Outfit vom ${vergTag(g, true)}"><div class="seg" role="group" aria-label="Ansicht">${[["", "Einzeln"], ["an", "Zwiebel"]].map(([v, t]) => `<button data-a="lookas" data-v="${v}" aria-pressed="${(S.look || "") === v}">${t}</button>`).join("")}</div>${(S.look ? zwiebel : layout)(p, unf ? "unf" : "")}<p class="sm mut" style="text-align:center;margin-top:10px">Tippe auf ein Teil, um es zu tauschen.</p></section>` : ""}
    ${fehlt > 0 ? `<div class="note" style="margin-bottom:12px">${fehlt === 1 ? "1 Teil von damals ist" : `${fehlt} Teile von damals sind`} nicht mehr in deinem Schrank.</div>` : ""}<div class="act">${worn ? `<button class="btn main" data-a="vergedit">Outfit ändern</button><button class="btn" data-a="vergweg">Löschen</button>` : `<button class="btn main" data-a="vergja">So getragen</button><button class="btn" data-a="vergedit">Etwas anderes</button>`}</div>${worn && n < MEHR_MAX ? mehrKnopf() : ""}${p.length ? teileListe(p, null, true) : ""}`
    : `<div class="look stack" style="padding:24px 20px"><h2>Nichts vermerkt</h2><p>Weißt du noch, was du anhattest? Dann trag es nach. Es zählt für Wäsche und Rückblick.</p>${S.items.length ? `<button class="btn main" data-a="vergedit">Outfit nachtragen</button>` : ""}</div>`}</div>`;
}
// Tage zum Antippen, davor die letzten 60. Haken = vermerkt, Punkt = Reise
function tageHtml() {
  return `<div class="days" role="group" aria-label="Tag wählen">${Array.from({length:VERG_MAX + 7}, (_, k) => k - VERG_MAX).map(n => {
    const x = addDays(today(), n), d = new Date(x + "T12:00"), rt = reiseN(x) !== null, da = n < 0 && Array.from({length:MEHR_MAX}, (_, s) => S.plans[tagKey(x, s)]?.worn).some(Boolean);
    return `<button data-a="day" data-v="${n}" aria-pressed="${n === U.day}" aria-label="${d.toLocaleDateString("de-DE", {weekday:"long", day:"numeric", month:"long"})}${rt ? `, Reise ${esc(S.pack.dest)}` : ""}${da ? ", Outfit vermerkt" : ""}" class="${n < 0 ? "alt" : ""}${da ? " da" : rt ? " rt" : ""}">${n ? d.toLocaleDateString("de-DE", {weekday:"short"}).replace(".", "") : "Heute"}<b>${d.getDate()}</b>${da ? TICK : ""}</button>`;
  }).join("")}</div>`;
}
// Nach dem Zeichnen bleibt die Leiste stehen, wo sie war. Am Anfang ist links gestern zu sehen. x = bisherige Stelle
function tageRollen(x) {
  const l = $("#view .days"), b = l?.querySelector("[aria-pressed=true]"); if (!b) return; const w = b.offsetWidth + 4, o = b.offsetLeft;
  l.scrollLeft = x === null ? o - w * (U.day > 0 ? Math.min(6, U.day + 1) : 1) : x; if (o < l.scrollLeft) l.scrollLeft = o - w; else if (o + b.offsetWidth > l.scrollLeft + l.clientWidth + 1) l.scrollLeft = o + 2 * w - l.clientWidth - 4;
}
function vergBau(k, p, occ) { bauSheet(p, {k, occ}); }
// Ein Teil von damals tauschen: Alles aus dem Schrank steht zur Wahl, auch was gerade in der Wäsche ist
function vergTausch(id) {
  const i = byId(id), {p} = vergWas(festKey()), c = TYPES[i.type].c, unter = shirtIn(p) === i, alt = S.items.filter(x => !p.includes(x) && (unter ? drunterArten(oberIn(p).type).includes(x.type) : TYPES[x.type].c === c || c === "layer" && drueber(x, p)));
  sheet(`${itemName(i)} tauschen`, `${alt.length ? tauschGitter(c, alt, x => wahlKarte(x, lastTxt(x), `data-a="swap" data-id="${i.id}" data-to="${x.id}"`)) : `<p>Du hast keine Alternative im Schrank.</p>`}
  <div class="stack" style="margin-top:20px">${unter || ["layer", "outer", "acc"].includes(c) ? `<button class="btn" data-a="swap" data-id="${i.id}" data-to="">Weglassen</button>` : ""}<button class="btn" data-a="item" data-id="${i.id}">Details ansehen</button></div>`);
}
const vergNeu = (txt, fn) => { const y = $("#view").scrollTop; change(txt, fn); closeSheet(); render(); $("#view").scrollTop = y; };
const VERGA = {
  vergja() { const k = festKey(), {ids, occ} = vergWas(k); buzz(8); vergNeu(`${vergTag(tagDatum(k))} ist vermerkt`, () => vergSetzen(k, ids.filter(byId), occ)); },
  vergedit() { const k = festKey(), {p, occ} = vergWas(k); vergBau(k, p, occ); },
  vergweg() { const k = festKey(); buzz(8); vergNeu("Vermerk gelöscht, die Teile zählen dafür nicht mehr als getragen", () => vergSetzen(k, null)); },
  vergocc(b) { const k = festKey(), o = b.dataset.v; if (S.plans[k].occ === o) return; S.plans[k].occ = o; save(); const y = $("#view").scrollTop; render(); $("#view").scrollTop = y; $(`#view [data-a=vergocc][data-v=${o}]`).focus({preventScroll:true}); }
};
