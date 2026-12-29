// Kleiderstuhl oder Kleiderpuppe: Ablage für Getragenes, das noch nicht in die Wäsche muss. Abschaltbar, S.stuhl = "" | "stuhl" | "puppe".
// Am Teil steht park = Datum, seit wann es dort liegt. Danach kommt es gelüftet in den Schrank oder in die Wäsche.
"use strict";
const STUHL = {"":"Aus", stuhl:"Kleiderstuhl", puppe:"Kleiderpuppe"};
const STUHLORT = {stuhl:{kurz:"Stuhl", auf:"auf dem Stuhl", hin:"Auf den Stuhl", leer:"Der Stuhl ist frei."}, puppe:{kurz:"Puppe", auf:"an der Puppe", hin:"An die Puppe", leer:"Die Puppe ist leer."}};
const ort = () => STUHLORT[S.stuhl] || STUHLORT.stuhl;
const geparkt = () => S.items.filter(i => i.park).sort((a, b) => b.park.localeCompare(a.park) || (b.last || "").localeCompare(a.last || ""));
// Schuhe und Extras stellt man nicht von selbst dorthin
const parken = l => { if (S.stuhl) for (const i of l) if (!/^(shoes|acc)$/.test(TYPES[i.type].c)) i.park = today(); };
// Gelüftet zurück in den Schrank. War die Tragezahl schon erreicht, geht es noch ein Mal.
const lueften = i => { delete i.park; if (!i.dirty && wearsLeft(i) <= 0) i.used = Math.max(0, washMax(i) - 1); };
const insWaschen = i => { delete i.park; i.dirty = true; };
const parkTxt = i => {
  const n = idle({last:i.park}, today()), w = wearsLeft(i), da = i.last === today() ? "Heute getragen" : n ? `${w > 0 ? "Ausgelüftet, liegt" : "Liegt"} seit ${n === 1 ? "gestern" : n + " Tagen"} hier` : "Lüftet seit heute";
  return `${da}. ${w <= 0 ? "Reif für die Wäsche" : w === Infinity ? "" : `Noch ${w}&#8209;mal tragbar`}`;
};
const HOLZ = ["oklch(64% .075 62)", "oklch(54% .07 58)", "oklch(74% .07 68)"];
const LUFT = `<svg class="luft" viewBox="0 0 320 340" aria-hidden="true">${[[26, 150], [44, 118], [276, 118], [294, 150]].map(([x, y], n) => `<path style="--n:${n}" d="M${x} ${y}c-9 -12 9 -22 0 -34s9 -22 0 -34"/>`).join("")}</svg>`;
function stuhlBild(l) {
  if (S.stuhl === "puppe") {
    // Je Bereich das zuletzt Getragene. Ein Kleid ersetzt Ober- und Unterteil.
    const p = [], da = c => p.some(i => TYPES[i.type].c === c); for (const i of l) { const c = TYPES[i.type].c; if (c === "acc" ? p.some(x => gleichesExtra(x.type, i.type)) : da(c) || c === "dress" && (da("top") || da("bottom")) || /^(top|bottom)$/.test(c) && da("dress")) continue; p.push(i); }
    return `<div class="stb puppe"><i class="fussplatte"></i>${l.length ? LUFT : ""}${figure(p, "").replaceAll(", tauschen oder ansehen", " ansehen")}</div>`;
  }
  const c = i => TYPES[i.type].c, oben = l.filter(i => /^(top|layer|outer|dress)$/.test(c(i))).slice(0, 3), unten = l.filter(i => c(i) === "bottom").slice(0, 2), schuh = l.filter(i => c(i) === "shoes").slice(0, 1), rest = l.filter(i => c(i) === "acc").slice(0, 1);
  const teil = (i, x, y, w, r, z) => { const t = !i.photo && !i.entwurf && !alsGez(i) && SITZ[figKey(i)]?.[6], cut = t && t.length === 1 && c(i) !== "shoes" ? `clip-path:polygon(${t[0][0].map(p => `${p[0] * 100}% ${p[1] * 100}%`).join(",")});` : ""; return `<button data-a="item" data-id="${i.id}" aria-label="${esc(itemName(i))}" style="left:${x / 3.2}%;top:${y / 3.4}%;width:${w / 3.2}%;height:${w / 3.4}%;z-index:${z};transform:rotate(${r}deg)"><span style="${cut}">${pic(i)}</span></button>`; };
  const [a, b, h] = HOLZ, stab = (d, f, w = 0) => `<path d="${d}" fill="${f}"${w ? ` stroke="${b}" stroke-width="${w}"` : ""}/>`;
  return `<div class="stb"><svg viewBox="0 0 320 340" aria-hidden="true"><ellipse cx="160" cy="324" rx="104" ry="9" fill="rgb(31 40 38 / .12)"/>${stab("M100 214L92 306H101L110 214ZM220 214L228 306H219L210 214Z", b)}${stab("M92 34Q91 28 98 28H102Q108 28 108 34L112 212H100ZM228 34Q229 28 222 28H218Q212 28 212 34L208 212H220Z", a, 1.5)}${stab("M104 40Q160 26 216 40L215 66Q160 53 105 66ZM107 98Q160 88 213 98L212 114Q160 105 108 114ZM109 146Q160 138 211 146L210 160Q160 152 110 160Z", h, 1.5)}</svg>
  ${oben.map((i, n) => teil(i, 64 + [0, -30, 30][n], 16 + n * 4, 192, [0, -9, 9][n], 9 - n)).join("")}
  <svg viewBox="0 0 320 340" aria-hidden="true" style="z-index:12">${stab("M104 196H216L238 226H82Z", h, 1.5)}${stab("M82 226H238V237H82Z", a, 1.5)}${stab("M86 237H98L94 324H84ZM222 237H234L236 324H226Z", a, 1.5)}${stab("M97 276H223V283H97Z", b)}</svg>
  ${unten.map((i, n) => teil(i, 96 + (n ? 30 : -6), 190, 132, n ? -3 : 2, 15 - n)).join("")}${schuh.map(i => teil(i, 236, 258, 78, 0, 16)).join("")}${rest.map(i => teil(i, 212, 26, 70, 6, 16)).join("")}${l.length ? LUFT : ""}</div>`;
}
function stuhlHtml() {
  const l = geparkt(), gut = l.filter(i => wearsLeft(i) > 0), o = ort();
  return `<section id="stuhl" aria-label="${STUHL[S.stuhl]}">${stuhlBild(l)}<p class="mut sm" role="status" style="text-align:center;margin:8px 0 16px">${l.length ? `${l.length} ${l.length === 1 ? "Teil lüftet" : "Teile lüften"} ${o.auf}.` : `${o.leer} Was du anziehst, landet danach von selbst hier.`}</p>
  <div class="stack">${gut.length ? `<button class="btn main" data-a="stuhlalle" data-v="schrank">${gut.length === l.length ? l.length === 1 ? "Gelüftet, in den Schrank" : "Alles gelüftet, in den Schrank" : `Noch Tragbares in den Schrank (${gut.length})`}</button>` : ""}${l.length ? `<button class="btn${gut.length ? "" : " main"}" data-a="stuhlalle" data-v="wash">${l.length === 1 ? "In die Wäsche" : "Alles in die Wäsche"}</button>` : ""}<button class="btn" data-a="stuhlleg">Teile ablegen</button></div>
  ${l.length ? `<div class="sec">${l.map(i => `<div class="li" data-k="${i.id}"><button class="th" data-a="item" data-id="${i.id}" aria-label="${esc(itemName(i))} ansehen">${pic(i)}</button><div class="tx"><h3>${esc(itemName(i))}</h3><span class="mut sm">${parkTxt(i)}</span><div class="stw"><button class="chip" data-a="stuhlrein" data-id="${i.id}" aria-label="${esc(itemName(i))} in den Schrank">${wearsLeft(i) > 0 ? "In den Schrank" : "Nochmal tragen"}</button><button class="chip" data-a="stuhlwash" data-id="${i.id}" aria-label="${esc(itemName(i))} in die Wäsche">In die Wäsche</button></div></div></div>`).join("")}</div>` : ""}</section>`;
}
const stuhlWahl = () => `<p class="sm mut">Getragenes kommt erst hierhin, statt gleich zurück in den Schrank. Danach entscheidest du: gelüftet in den Schrank oder in die Wäsche.</p><div class="seg breit" role="group" aria-label="Ablage für Getragenes">${Object.entries(STUHL).map(([k, t]) => `<button type="button" data-a="stuhl" data-v="${k}" aria-pressed="${S.stuhl === k}">${t}</button>`).join("")}</div>`;
function abraeumen(l, b, txt, tun, ziel) {
  const sh = b.closest(".sheet"), up = lift(sh ? sh.querySelectorAll(".hero img") : l.map(i => $(`#stuhl .li[data-k="${i.id}"] .th img`)).filter(Boolean)); if (sh) closeSheet(); buzz(8);
  const ids = new Set(l.map(i => i.id)); change(txt, () => { for (const i of S.items) if (ids.has(i.id)) tun(i); }); if (sh) render(); else { flip(render); ($("#stuhl .stw .chip") || $("#stuhl [data-a=stuhlleg]"))?.focus({preventScroll:true}); } flyTab(up, ziel);
}
const STUHLA = {
  stuhlwahl() { sheet("Ablage für Getragenes", `<div class="stack">${stuhlWahl()}</div>`); },
  stuhl(b) {
    const v = b.dataset.v, n = geparkt().length; if (S.stuhl === v) return; const setzen = () => { S.stuhl = v; if (!v) { if (S.regal === "stuhl") S.regal = ""; for (const i of S.items) delete i.park; } };
    if (!v && n) change(`${STUHL[S.stuhl]} ist weg. Getragenes ist wieder im Schrank oder in der Wäsche`, setzen); else { setzen(); save(); }
    render(); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
  },
  stuhlrein(b) { const i = byId(b.dataset.id); abraeumen([i], b, `${itemName(i)} ist wieder im Schrank`, lueften, "schrank"); },
  stuhlwash(b) { const i = byId(b.dataset.id); abraeumen([i], b, `${itemName(i)} liegt in der Wäsche`, insWaschen, "wash"); },
  stuhlalle(b) { const w = b.dataset.v === "wash", l = geparkt().filter(i => w || wearsLeft(i) > 0), n = l.length; abraeumen(l, b, `${n} ${n === 1 ? "Teil" : "Teile"} ${w ? (n === 1 ? "liegt" : "liegen") + " in der Wäsche" : (n === 1 ? "ist" : "sind") + " wieder im Schrank"}`, w ? insWaschen : lueften, b.dataset.v); },
  stuhlleg() { washPick(true); },
  stuhlhin(b) { const i = byId(b.dataset.id); closeSheet(); change(`${itemName(i)} lüftet jetzt ${ort().auf}`, () => { i.park = today(); }); render(); }
};
