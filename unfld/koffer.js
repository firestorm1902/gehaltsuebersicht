// Koffer zur geplanten Reise: zeigt, was schon eingepackt ist. Es sind dieselben Häkchen wie in der Packliste (S.pack.done).
"use strict";
const KOFFERFOLGE = ["outer", "layer", "top", "dress", "bottom", "shoes", "acc"];
const kofferTeile = () => (S.pack ? S.pack.ids.map(byId).filter(Boolean) : []).sort((a, b) => KOFFERFOLGE.indexOf(TYPES[a.type].c) - KOFFERFOLGE.indexOf(TYPES[b.type].c));
const imKoffer = () => kofferTeile().filter(i => S.pack.done.includes(i.id));
// Reicht das Teil nicht mehr bis zum ersten Waschen unterwegs, muss es vor der Reise in die Wäsche
const vorherWaschen = (t, i) => { let n = 0; if (t.done.includes(i.id)) return false; if (wearsLeft(i) <= 0) return true; let tag = -1; for (const d of tagFolge(t)) { if (t.wash?.[d]?.includes(i.id)) break; if (t.looks[d].includes(i.id) && tagDes(t, d) !== tag) { n++; tag = tagDes(t, d); } } return n > wearsLeft(i); };
const kofferTage = i => { const d = [...new Set(tagFolge(S.pack).filter(n => S.pack.looks[n].includes(i.id)).map(n => tagDes(S.pack, n) + 1))]; return d.length ? `Für Tag ${undListe(d)}` : ""; };
// Bis zum Abreisetag ist Eingepacktes für die Tagesoutfits weg, ab dann trägst du es ja unterwegs
const kofferWeg = d => new Set(S.pack && d < S.pack.start ? S.pack.done : []);
// Wer ein eingepacktes Teil trotzdem auswählt, nimmt es damit wieder heraus
// Stand eines Reisetags und der ganze Tag auf einmal (Tag gedrückt halten). Ist er schon komplett, kommt alles wieder heraus.
const tagTeile = n => (S.pack.looks[n] || []).filter(byId), tagVoll = n => { const l = tagTeile(n); return l.length > 0 && l.every(x => S.pack.done.includes(x)); };
const tagStand = n => { const l = tagTeile(n), d = l.filter(x => S.pack.done.includes(x)).length; return !d ? "" : d === l.length ? "Komplett gepackt" : `${d} von ${l.length} gepackt`; };
function tagPacken(n) {
  const l = tagTeile(n), voll = tagVoll(n), nass = voll ? 0 : l.filter(x => vorherWaschen(S.pack, byId(x))).length, y = $("#view").scrollTop; if (!l.length) return;
  change(voll ? `${tagName(n)} ist wieder ausgepackt` : `${tagName(n)} ist komplett gepackt${nass ? `, ${nass} ${nass === 1 ? "Teil sollte" : "Teile sollten"} vorher in die Wäsche` : ""}`, () => { S.pack.done = voll ? S.pack.done.filter(x => !l.includes(x)) : [...new Set([...S.pack.done, ...l])]; });
  render(); $("#view").scrollTop = y; const z = $(`.tagz[data-v="${n}"]`); if (z && !voll && !calm()) z.querySelectorAll(".mini span").forEach((e, i) => e.animate([{transform:"none"}, {transform:"translateY(-7px) scale(1.12)", offset:.4}, {transform:"none"}], {duration:380, delay:i * 55, easing:"ease-out"}));
}
function ausKoffer(l, d) { const weg = kofferWeg(d), raus = l.filter(i => weg.has(i.id)); if (raus.length) S.pack.done = S.pack.done.filter(x => !raus.some(i => i.id === x)); return raus.length ? `${raus.map(itemName).join(", ")} ${raus.length === 1 ? "ist" : "sind"} wieder aus dem Koffer` : ""; }
function kofferHtml() {
  const t = S.pack, l = kofferTeile(), da = imKoffer(), weg = l.filter(i => !da.includes(i)), x = t ? t.extra.length : 0, xd = t ? t.extra.filter(e => t.done.includes(e)).length : 0;
  const zeile = (i, drin) => `<div class="li" data-k="${drin ? "drin-" : ""}${i.id}"><button class="th" data-a="item" data-id="${i.id}" aria-label="${esc(itemName(i))} ansehen">${pic(i)}</button><div class="tx"><h3>${esc(itemName(i))}</h3><span class="mut sm">${kofferTage(i) || "Zusätzlich dabei"}${!drin && vorherWaschen(t, i) ? "<br>Vorher waschen" : ""}</span></div><button class="btn out" data-a="kofferum" data-id="${i.id}" aria-label="${esc(itemName(i))} ${drin ? "aus dem Koffer nehmen" : "einpacken"}">${drin ? "Raus" : "Einpacken"}</button></div>`;
  return `<section id="koffer" aria-label="Koffer"><div class="kof"><div class="kdeckel"><i></i>${t ? `<span class="kschild">${esc(t.dest)}</span>` : ""}</div><div class="kboden">${da.length ? da.map((i, n) => `<button data-a="item" data-id="${i.id}" data-k="${i.id}" style="--r:${[-3, 2, -1, 3][n % 4]}deg" aria-label="${esc(itemName(i))} ansehen">${pic(i)}</button>`).join("") : `<p>Noch leer</p>`}</div></div>
  <p class="mut sm" role="status" style="text-align:center;margin:18px 0 16px">${!t ? "Plane eine Reise, dann packst du hier den Koffer." : !l.length ? "Für diese Reise stehen noch keine Teile auf der Packliste." : (weg.length ? `${da.length} von ${l.length} Teilen im Koffer.` : `${l.length === 1 ? "Das Teil ist" : `Alle ${l.length} Teile sind`} im Koffer.`) + (x ? ` Außerdem ${xd} von ${x} Kleinigkeiten abgehakt.` : "") + (da.length && kofferWeg(today()).size ? " Bis zur Abreise schlägt „Heute“ dir Eingepacktes nicht vor." : "")}</p>
  <div class="stack">${weg.length ? `<button class="btn main" data-a="kofferalle">${weg.length === 1 ? "Letztes Teil einpacken" : `Alle ${weg.length} einpacken`}</button>` : ""}<button class="btn${t ? "" : " main"}" data-a="tab" data-v="packen">${t ? "Zur Packliste" : "Reise planen"}</button></div>
  ${weg.length ? `<div class="sec"><h2>Noch einpacken</h2>${weg.map(i => zeile(i, false)).join("")}</div>` : ""}${da.length ? `<div class="sec"><h2>Im Koffer</h2>${da.map(i => zeile(i, true)).join("")}</div>` : ""}</section>`;
}
// Selbst Teile auf die Packliste legen: nur Sauberes aus dem Schrank, das noch nicht draufsteht
let plusCat = "alle";
const plusFrei = () => { const art = Object.keys(TYPES), col = Object.keys(COLORS); return imSchrank(S.items).filter(i => !S.pack.ids.includes(i.id)).sort((a, b) => art.indexOf(a.type) - art.indexOf(b.type) || col.indexOf(a.color) - col.indexOf(b.color)); };
const plusListe = l => tauschGitter(plusCat, l.filter(i => plusCat === "alle" || TYPES[i.type].c === plusCat), i => `<button type="button" class="it pickw" data-a="plustog" data-id="${i.id}" aria-pressed="${wp.has(i.id)}"><span class="th">${pic(i)}</span><span class="nm">${esc(i.name || TYPES[i.type].n)}<small>${lastTxt(i)}</small></span></button>`);
const plusCats = l => { const o = {alle:"Alle"}; for (const c in CATS) if (l.some(i => TYPES[i.type].c === c)) o[c] = CATS[c]; return o; };
function plusSheet() {
  const l = plusFrei(); wp = new Set(); plusCat = "alle";
  sheet("Teile mitnehmen", l.length ? `<div id="plusc">${chips(plusCats(l), plusCat, "pluscat")}</div><div id="plusl" style="margin-top:8px">${plusListe(l)}</div><div class="foot"><button class="btn main" id="plusgo" data-a="plusgo" disabled>Teile auswählen</button></div>` : `<p>Alles Saubere aus deinem Schrank steht schon auf der Liste.</p>`);
}
function eigenDazu(text) {
  const t = S.pack, da = new Set(t.extra.map(x => x.toLowerCase())), l = []; for (const x of text.split(",").map(x => x.trim().slice(0, 60))) if (x && !da.has(x.toLowerCase())) { da.add(x.toLowerCase()); l.push(x); }
  const feld = () => $("[data-f=eigen] input"); if (!l.length) { feld().focus(); return toast(text.trim() ? "Steht schon auf der Liste" : "Schreib erst etwas in das Feld"); }
  if (t.extra.length + l.length > 60) return toast("Die Liste ist voll");
  const y = $("#view").scrollTop; change(l.length === 1 ? `${l[0]} steht auf der Liste` : `${l.length} Einträge stehen auf der Liste`, () => { t.eigen = [...t.eigen || [], ...l]; t.extra = [...t.extra, ...l]; });
  render(); $("#view").scrollTop = y; feld().focus({preventScroll:true}); feld().form.scrollIntoView({block:"nearest"});
}
// Nach dem Entfernen bleibt die Liste stehen, wo sie war
const listeNeu = () => { const y = $("#view").scrollTop; flip(() => { render(); $("#view").scrollTop = y; }); };
const KOFFERA = {
  plus() { plusSheet(); },
  pluscat(b) { const sh = b.closest(".sheet"), l = plusFrei(), x = b.parentNode.scrollLeft; sh.style.minHeight = sh.offsetHeight + "px"; plusCat = b.dataset.v; $("#plusc").innerHTML = chips(plusCats(l), plusCat, "pluscat"); $("#plusl").innerHTML = plusListe(l); edges(sh); const c = $("#plusc").firstChild; c.scrollLeft = x; edge(c); c.querySelector("[aria-pressed=true]").focus({preventScroll:true}); },
  plustog(b) { const id = b.dataset.id, an = !wp.has(id); if (an) wp.add(id); else wp.delete(id); b.setAttribute("aria-pressed", an); const n = wp.size, g = $("#plusgo"); g.disabled = !n; g.textContent = n ? `${n} ${n === 1 ? "Teil" : "Teile"} mitnehmen` : "Teile auswählen"; },
  plusgo() { const l = plusFrei().filter(i => wp.has(i.id)).map(i => i.id); if (!l.length) return; closeSheet(); change(l.length === 1 ? `${itemName(byId(l[0]))} kommt mit` : `${l.length} Teile kommen mit`, () => { const t = S.pack; t.plus = [...new Set([...t.plus || [], ...l])]; t.ids = [...new Set([...t.ids, ...l])]; }); listeNeu(); },
  plusweg(b) { const id = b.dataset.id; change(`${itemName(byId(id))} bleibt zu Hause`, () => { const t = S.pack, o = x => x !== id; t.plus = (t.plus || []).filter(o); t.ids = t.ids.filter(o); t.done = t.done.filter(o); }); listeNeu(); $("[data-a=plus]")?.focus({preventScroll:true}); },
  eigenweg(b) { const v = b.dataset.v; change(`${v} ist von der Liste`, () => { const t = S.pack, o = x => x !== v; t.eigen = t.eigen.filter(o); t.extra = t.extra.filter(o); t.done = t.done.filter(o); }); listeNeu(); $("[data-f=eigen] input")?.focus({preventScroll:true}); },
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
