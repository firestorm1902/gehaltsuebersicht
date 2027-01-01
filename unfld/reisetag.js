// Reisetage unter „Heute“: An einem Tag der geplanten Reise steht dort das Outfit aus der Packliste. Es ist dasselbe Outfit, Änderungen gelten an beiden Stellen.
"use strict";
// Nummer des Reisetags an diesem Datum, sonst null. Tage ohne Outfit zählen nicht.
// k = Datum oder Schlüssel eines weiteren Outfits. Ergebnis ist die Nummer des Looks.
function reiseN(k) { const t = S.pack, d = tagDatum(k), s = platzVon(k); if (!t?.start || d < t.start) return null; const n = daysBetween(t.start, d); return n < t.days && n < grundTage(t) && t.looks[n].some(byId) ? s ? tagOutfits(t, n)[s] ?? null : n : null; }
// Angezogen ist angezogen: Dann zählt, was für den Tag vermerkt ist
const reiseOffen = d => S.plans[d]?.worn ? null : reiseN(d);
// Der Reisetag, um den es gerade geht: der im offenen Fenster, sonst der unter Heute gewählte
const tagHier = () => $("#ptag") ? +$("#ptag").dataset.day : U.tab === "heute" && U.day >= 0 ? reiseOffen(festKey()) : null;
// Nach einer Änderung neu zeichnen, ohne dass etwas springt. auf = das Fenster des Tages war offen
function tagZeig(n, auf = !!$("#ptag")) {
  const v = $("#view"), y = v.scrollTop, s = auf && $("#ptag") ? $("#over .sheet").scrollTop : 0; save(); render(); v.scrollTop = y; if (auf) { packTag(n); $("#over .sheet").scrollTop = s; }
}
const tagFokus = q => ($("#ptag") || $("#view")).querySelector(q)?.focus({preventScroll:true});
const tagSetzen = (n, ids) => { S.pack = packRechnen(S.pack, byId, S.pack.looks.map((l, q) => q === n ? ids : l)); };
function reiseBand(n, worn) {
  const t = S.pack, l = tagTeile(n), d = l.filter(x => t.done.includes(x)).length, wo = worn ? "" : d === l.length ? ", schon im Koffer" : d ? `, ${d} von ${l.length} Teilen im Koffer` : ", noch nicht eingepackt";
  return `<button class="wx rband" data-a="tab" data-v="packen">${ico("packen")}<span><b>Für deine Reise: ${esc(t.dest)}</b><small>Tag ${tagDes(t, n) + 1} von ${t.days}${wo}</small></span>${ico("chev")}</button>`;
}
// Am Reisetag zählt das Wetter am Ziel, nicht das zu Hause
function reiseWxTag(n) {
  const t = S.pack, d = tagDes(t, n), w = t.tage?.[d], g = packWx(t, d), [icon, txt] = w ? codeTxt(w.code) : g.wet ? ["rain", "Regen"] : ["cloud", "trocken"];
  return `<button class="wx" id="rwx" data-a="reisewx">${ico(icon)}<span><b>${w ? `${Math.round(w.min)} bis ${Math.round(w.max)} °C, ${txt}` : `Um ${Math.round(g.temp)} °C, ${txt}`}</b><small>${esc(t.dest)}${w ? "" : t.clim === "auto" ? ", noch keine Vorhersage" : ", von dir gewählt"}</small></span></button>`;
}
const reiseWxHeute = () => { const t = S.pack, n = reiseN(festKey()); if (n !== null && t.clim === "auto" && t.tageAm !== today() && !U.pwxErr) reiseWxLaden(); };
const REISETAGA = {
  reisewx() { if (S.pack.clim === "auto") U.pwx = true; go("packen"); },
  tagpacken() { const n = tagHier(); if (n === null) return; tagPacken(n); $("#view [data-a=tagpacken]")?.focus({preventScroll:true}); }
};
