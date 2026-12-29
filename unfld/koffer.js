// Koffer zur geplanten Reise: zeigt, was schon eingepackt ist. Es sind dieselben Häkchen wie in der Packliste (S.pack.done).
"use strict";
const KOFFERFOLGE = ["outer", "layer", "top", "dress", "bottom", "shoes", "acc"];
const kofferTeile = () => (S.pack ? S.pack.ids.map(byId).filter(Boolean) : []).sort((a, b) => KOFFERFOLGE.indexOf(TYPES[a.type].c) - KOFFERFOLGE.indexOf(TYPES[b.type].c));
const imKoffer = () => kofferTeile().filter(i => S.pack.done.includes(i.id));
// Reicht das Teil nicht mehr bis zum ersten Waschen unterwegs, muss es vor der Reise in die Wäsche
const vorherWaschen = (t, i) => { let n = 0; if (t.done.includes(i.id)) return false; if (wearsLeft(i) <= 0) return true; for (const [d, l] of t.looks.entries()) { if (t.wash?.[d]?.includes(i.id)) break; if (l.includes(i.id)) n++; } return n > wearsLeft(i); };
const kofferTage = i => { const d = S.pack.looks.flatMap((l, n) => l.includes(i.id) ? [n + 1] : []); return d.length ? `Für Tag ${d.length > 1 ? d.slice(0, -1).join(", ") + " und " + d.at(-1) : d[0]}` : ""; };
// Bis zum Abreisetag ist Eingepacktes für die Tagesoutfits weg, ab dann trägst du es ja unterwegs
const kofferWeg = d => new Set(S.pack && d < S.pack.start ? S.pack.done : []);
// Wer ein eingepacktes Teil trotzdem auswählt, nimmt es damit wieder heraus
function ausKoffer(l, d) { const weg = kofferWeg(d), raus = l.filter(i => weg.has(i.id)); if (raus.length) S.pack.done = S.pack.done.filter(x => !raus.some(i => i.id === x)); return raus.length ? `${raus.map(itemName).join(", ")} ${raus.length === 1 ? "ist" : "sind"} wieder aus dem Koffer` : ""; }
function kofferHtml() {
  const t = S.pack, l = kofferTeile(), da = imKoffer(), weg = l.filter(i => !da.includes(i)), x = t ? t.extra.length : 0, xd = t ? t.extra.filter(e => t.done.includes(e)).length : 0;
  const zeile = (i, drin) => `<div class="li" data-k="${drin ? "drin-" : ""}${i.id}"><button class="th" data-a="item" data-id="${i.id}" aria-label="${esc(itemName(i))} ansehen">${pic(i)}</button><div class="tx"><h3>${esc(itemName(i))}</h3><span class="mut sm">${kofferTage(i)}${!drin && vorherWaschen(t, i) ? "<br>Vorher waschen" : ""}</span></div><button class="btn out" data-a="kofferum" data-id="${i.id}" aria-label="${esc(itemName(i))} ${drin ? "aus dem Koffer nehmen" : "einpacken"}">${drin ? "Raus" : "Einpacken"}</button></div>`;
  return `<section id="koffer" aria-label="Koffer"><div class="kof"><div class="kdeckel"><i></i>${t ? `<span class="kschild">${esc(t.dest)}</span>` : ""}</div><div class="kboden">${da.length ? da.map((i, n) => `<button data-a="item" data-id="${i.id}" data-k="${i.id}" style="--r:${[-3, 2, -1, 3][n % 4]}deg" aria-label="${esc(itemName(i))} ansehen">${pic(i)}</button>`).join("") : `<p>Noch leer</p>`}</div></div>
  <p class="mut sm" role="status" style="text-align:center;margin:18px 0 16px">${!t ? "Plane eine Reise, dann packst du hier den Koffer." : !l.length ? "Für diese Reise stehen noch keine Teile auf der Packliste." : (weg.length ? `${da.length} von ${l.length} Teilen im Koffer.` : `${l.length === 1 ? "Das Teil ist" : `Alle ${l.length} Teile sind`} im Koffer.`) + (x ? ` Außerdem ${xd} von ${x} Kleinigkeiten abgehakt.` : "") + (da.length && kofferWeg(today()).size ? " Bis zur Abreise schlägt „Heute“ dir Eingepacktes nicht vor." : "")}</p>
  <div class="stack">${weg.length ? `<button class="btn main" data-a="kofferalle">${weg.length === 1 ? "Letztes Teil einpacken" : `Alle ${weg.length} einpacken`}</button>` : ""}<button class="btn${t ? "" : " main"}" data-a="tab" data-v="packen">${t ? "Zur Packliste" : "Reise planen"}</button></div>
  ${weg.length ? `<div class="sec"><h2>Noch einpacken</h2>${weg.map(i => zeile(i, false)).join("")}</div>` : ""}${da.length ? `<div class="sec"><h2>Im Koffer</h2>${da.map(i => zeile(i, true)).join("")}</div>` : ""}</section>`;
}
const KOFFERA = {
  kofferum(b) {
    const i = byId(b.dataset.id), drin = S.pack.done.includes(i.id), y = $("#view").scrollTop; buzz(8);
    change(`${itemName(i)} ist ${drin ? "wieder draußen" : "im Koffer"}`, () => { S.pack.done = drin ? S.pack.done.filter(x => x !== i.id) : [...S.pack.done, i.id]; });
    flip(() => { render(); $("#view").scrollTop = y; }); $("#koffer [data-a=kofferum]")?.focus({preventScroll:true});
  },
  kofferalle() {
    const l = kofferTeile().filter(i => !S.pack.done.includes(i.id)), nass = l.filter(i => vorherWaschen(S.pack, i)).length; buzz(12);
    change(`Alles im Koffer${nass ? `, ${nass} ${nass === 1 ? "Teil sollte" : "Teile sollten"} vorher in die Wäsche` : ""}`, () => { S.pack.done = [...S.pack.done, ...l.map(i => i.id)]; });
    flip(render); $("#koffer [data-a=tab]")?.focus({preventScroll:true});
  },
  kofferzeigen() { S.regal = "koffer"; save(); go("schrank"); }
};
