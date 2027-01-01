// Mehrere Outfits an einem Tag. Unter Heute heißt das zweite „2026-12-31#1“ (Schlüssel in S.plans), auf Reisen hängt es hinten an S.pack.looks (siehe tagDes in logik.js).
"use strict";
const MEHR_MAX = 4, tagDatum = k => k.slice(0, 10), platzVon = k => +k.slice(11) || 0, tagKey = (d, s) => s ? `${d}#${s}` : d;
// Wie viele Outfits es an diesem Tag gibt. Auf Reisen zählt die Packliste, dazu nur, was schon angezogen ist.
function plaetze(d) {
  const r = reiseN(d); let n = r === null ? 1 : tagOutfits(S.pack, r).length;
  for (let s = 1; s < MEHR_MAX; s++) { const p = S.plans[tagKey(d, s)]; if (p && (r === null || p.worn)) n = Math.max(n, s + 1); } return n;
}
// Welches Outfit unter Heute gerade offen ist. Beim Wechsel des Tags das erste, das noch nicht angezogen ist.
function heutePlatz() {
  const d = addDays(today(), U.day), n = plaetze(d);
  if (U.platzTag !== d) { U.platzTag = d; U.platz = U.day < 0 ? 0 : Math.max(0, Array.from({length:n}, (_, s) => s).findIndex(s => !S.plans[tagKey(d, s)]?.worn)); }
  return Math.min(U.platz, n - 1);
}
const tagName = n => { const t = S.pack, d = tagDes(t, n), l = tagOutfits(t, d); return `Tag ${d + 1}${l.length > 1 ? `, Outfit ${l.indexOf(n) + 1}` : ""}`; };
const mehrKnopf = () => `<button type="button" class="btn selbst" data-a="mehr">${ico("plus")}Weiteres Outfit für diesen Tag</button>`;
// l = [Wert, Anlass, angezogen], jetzt = gewählter Wert
const platzReihe = (l, jetzt) => l.length < 2 ? "" : `<div class="chips plaetze" role="group" aria-label="Outfits an diesem Tag">${l.map(([v, occ, an], n) => `<button type="button" class="chip" data-a="platz" data-v="${v}" aria-pressed="${v === jetzt}"${an ? ` aria-label="Outfit ${n + 1}, ${OCCS[occ][0]}, angezogen"` : ""}>${an ? TICK : ""}Outfit ${n + 1}<small>${OCCS[occ][0]}</small></button>`).join("")}</div>`;
const platzUnten = (n, i, worn) => (n < MEHR_MAX ? mehrKnopf() : "") + (n > 1 && !worn ? `<button type="button" class="link pweg" data-a="platzweg">Outfit ${i + 1} entfernen</button>` : "");
const heuteReihe = d => platzReihe(Array.from({length:plaetze(d)}, (_, s) => { const k = tagKey(d, s), n = reiseOffen(k); return [s, n === null ? planFor(k).occ : S.pack.occs?.[n] || S.pack.occ, !!S.plans[k]?.worn]; }), heutePlatz());
const reiseReihe = n => platzReihe(tagOutfits(S.pack, tagDes(S.pack, n)).map(x => [x, S.pack.occs?.[x] || S.pack.occ, false]), n);
// Nach dem Entfernen rücken die späteren Outfits des Tages auf. Auf Reisen betrifft das nur Vermerke über Angezogenes.
function platzRuecken(d, s, reise) {
  for (let j = s; j < MEHR_MAX; j++) { const k = tagKey(d, j), w = S.plans[tagKey(d, j + 1)]; if (reise && !w?.worn && !S.plans[k]?.worn) continue; if (w) S.plans[k] = w; else delete S.plans[k]; if (U.fest) delete U.fest[k]; }
}
let mehrFuer = null;
const MEHRA = {
  mehr() {
    const auf = !!$("#ptag"), n = tagHier(), d = auf ? addDays(S.pack.start || today(), tagDes(S.pack, n)) : tagDatum(festKey()); mehrFuer = {auf, d, tag:n !== null ? tagDes(S.pack, n) : auf ? null : reiseN(d)};
    sheet("Weiteres Outfit", `<div class="stack" style="gap:14px"><p>Wofür brauchst du es?</p>${chips(OCCS, "", "mehrok", true)}<p class="sm mut">${!auf && d < today() ? "Danach wählst du die Teile aus." : "Du bekommst einen eigenen Vorschlag und kannst alles daran ändern."} Der Rest des Tages bleibt, wie er ist.</p></div>`);
  },
  mehrok(b) {
    const o = b.dataset.v, m = mehrFuer; if (!m) return; if (!m.auf && m.d < today()) return vergBau(tagKey(m.d, plaetze(m.d)), [], o);
    if (m.tag !== null) {
      const t = S.pack, r = tagZusatz(t, byId, S.items, m.tag, o, packWx(t, m.tag), {style:S.profile.style, today:today()}); if (!r) return toast("Mit den sauberen Teilen geht gerade kein weiteres Outfit.");
      change(`${OCCS[o][0]} ist an Tag ${m.tag + 1} dazugekommen`, () => { S.pack = r.pack; });
      if (m.auf) { const y = $("#view").scrollTop; render(); $("#view").scrollTop = y; return packTag(r.n); }
      U.platz = tagOutfits(S.pack, m.tag).indexOf(r.n);
    } else { const s = plaetze(m.d); if (s >= MEHR_MAX) return; change(`${OCCS[o][0]} ist dazugekommen`, () => { S.plans[tagKey(m.d, s)] = {occ:o, idx:0, ids:null}; }); U.platz = s; }
    U.platzTag = m.d; closeSheet(); U.unfold = true; render(); const c = $("#view .plaetze [aria-pressed=true]"); if (c) { c.scrollIntoView({block:"center"}); c.focus({preventScroll:true}); }
  },
  platz(b) {
    const v = +b.dataset.v; if (b.getAttribute("aria-pressed") === "true") return; if ($("#ptag")) return tagWechsel(v);
    const y = $("#view").scrollTop; buzz(6); U.platzTag = addDays(today(), U.day); U.platz = v; U.unfold = true; render(); $("#view").scrollTop = y; $("#view .plaetze [aria-pressed=true]")?.focus({preventScroll:true});
  },
  platzweg() {
    const auf = !!$("#ptag"), n = tagHier(), t = S.pack; let d, s;
    if (n !== null) { const tag = tagDes(t, n); d = t.start ? addDays(t.start, tag) : ""; s = tagOutfits(t, tag).indexOf(n); if (d && S.plans[tagKey(d, s)]?.worn) return toast("Das hast du schon angezogen. Setz es erst unter „Heute“ zurück."); }
    else { d = tagDatum(festKey()); s = heutePlatz(); if (S.plans[festKey()]?.worn) return; }
    const y = $("#view").scrollTop; buzz(8); change(`Outfit ${s + 1} ist entfernt`, () => { if (n !== null) S.pack = tagWeg(t, byId, n); if (d) platzRuecken(d, s, n !== null); });
    if (auf) { const tag = tagDes(t, n), l = tagOutfits(S.pack, tag); render(); $("#view").scrollTop = y; return packTag(l[Math.min(s, l.length - 1)]); }
    U.platz = Math.max(0, s - 1); U.unfold = true; render(); $("#view").scrollTop = y;
  }
};
