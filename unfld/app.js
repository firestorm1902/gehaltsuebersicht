// unfld – Oberfläche. Daten liegen nur im localStorage dieses Geräts.
"use strict";
const APP_VERSION = VERLAUF[0].v; // neue Version: Eintrag in verlauf.js UND CACHE in sw.js
const $ = s => document.querySelector(s), KEY = "unfld-v1";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today = () => iso(new Date());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fresh = () => ({ready:false, profile:{name:"",city:"",lat:null,lon:null,style:"minimal",gender:""}, occ:"freizeit", items:[], plans:{}, sold:[], pack:null, packAlt:null, cal:null, sound:true, drunter:false, wash:{}, votes:[], look:"", regal:"", bild:"foto", theme:"auto", stuhl:"", fotoGez:true});
let S = fresh();
try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && Array.isArray(r.items)) S = {...S, ...r}; } catch (e) {}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
  catch (e) { toast("Speicher voll. Entferne ein paar Fotos und versuche es noch einmal."); return false; }
}
const byId = id => S.items.find(i => i.id === id);
const U = {tab:"heute", day:0, cat:"alle", q:null, wx:null, wxErr:false, sim:null, unfold:true};

const I = {
  plus:'<path d="M12 5v14M5 12h14"/>', lupe:'<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>',
  heute:'<path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/><circle cx="12" cy="12" r="4"/>',
  schrank:'<path d="M12 10V8.500c0-1.200 2-1.500 2-3.300A2 2 0 0 0 10 5M12 10L3 16.500c-1 .8-.5 2.500.8 2.500h16.400c1.300 0 1.800-1.700.8-2.500z"/>',
  packen:'<rect x="4" y="7" width="16" height="13" rx="2.500"/><path d="M9 7V4.500h6V7M9 11v5M15 11v5"/>',
  kreislauf:'<path d="M4.500 12a7.500 7.500 0 0 1 13-5.100L20 9.500M20 4.500v5h-5M19.500 12a7.500 7.500 0 0 1-13 5.100L4 14.500M4 19.500v-5h5"/>',
  cal:'<rect x="4" y="5.500" width="16" height="14.500" rx="2.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M8 14h3"/>',
  wash:'<rect x="4.500" y="3.500" width="15" height="17" rx="2.500"/><circle cx="12" cy="13.500" r="4"/><path d="M7.500 6.800h2M15.500 6.800h.1"/>',
  turn:'<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300L19.500 9M19.500 4v5h-5"/>',
  gut:'<path d="M8 10.500l3.600-7a2.200 2.200 0 0 1 2.900 2.600L13.700 9.500h4.800a2 2 0 0 1 2 2.400l-1.300 6.500a2 2 0 0 1-2 1.600H8zM8 10.500H4V20h4"/>',
  tasche:'<path d="M5 4.500h14v12L12 20l-7-3.500zM5 8.500h14"/>',
  muster:'<rect x="4" y="4" width="16" height="16" rx="2.500"/><path d="M4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16"/>',
  um:'<path d="M12 4v16M8.500 8l-4 4 4 4M15.500 8l4 4-4 4"/>',
  blitz:'<path d="M13 3L5.500 13.500H11L10 21l8-11h-5.500z"/>',
  farbe:'<path d="M12 3.500s-6 6.600-6 10.700a6 6 0 0 0 12 0C18 10.100 12 3.500 12 3.500zM9.300 14.500a2.800 2.800 0 0 0 2.700 2.700"/>',
  film:'<rect x="3.500" y="5" width="17" height="14" rx="2.500"/><path d="M10 9.200v5.600l4.800-2.800z"/>',
  schloss:'<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.200"/><path class="zu" d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/><path class="auf" d="M8.500 10.500V7a3.500 3.500 0 0 1 6.800-1.200"/>',
  chev:'<path d="M9.500 6l6 6-6 6"/>',
  tausch:'<path d="M4 8.500h15M15 4.500l4 4-4 4M20 15.500H5M9 11.500l-4 4 4 4"/>',
  undo:'<path d="M9 5L4.500 9.500 9 14M5 9.500h9.500a5 5 0 0 1 0 10H9"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>', user:'<circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',
  cloud:'<path d="M7 18a4 4 0 0 1-.3-8A5.500 5.500 0 0 1 17 9.500a4.200 4.200 0 0 1 0 8.500z"/>',
  rain:'<path d="M7 14.500a4 4 0 0 1-.3-8A5.500 5.500 0 0 1 17 6a4.200 4.200 0 0 1 0 8.500zM8 17.500l-1 3M12.500 17.500l-1 3M17 17.500l-1 3"/>',
  snow:'<path d="M7 14.500a4 4 0 0 1-.3-8A5.500 5.500 0 0 1 17 6a4.200 4.200 0 0 1 0 8.500zM8 18v.1M12 20v.1M16 18v.1"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
document.addEventListener("error", e => { const i = e.target; if (i.matches?.("img.gar") && !i.src.startsWith("data:")) i.outerHTML = drawn(i.dataset.t, i.dataset.c); }, true);
// foto() zeigt immer das eigene Foto, pic() richtet sich nach der Einstellung Fotos oder Gezeichnet
const pic = i => i.photo && !alsGez(i) ? foto(i) : bild(i);
const foto = i => i.photo ? `<img class="pic${isLight(i.color) ? " hell" : ""}" src="${esc(i.photo)}" alt="">` : bild(i);
const months = d => d < 45 ? (d < 1 ? "heute" : d === 1 ? "gestern" : `vor ${d} Tagen`) : `vor ${Math.round(d / 30)} Monaten`;
const lastTxt = i => i.last ? "Getragen " + months(idle(i, today())) : "Noch nicht getragen";
const kept = i => !!i.keep && daysBetween(i.keep, today()) < OLD_DAYS;
const oldItems = () => S.items.filter(i => TYPES[i.type].c !== "acc" && !kept(i) && idle(i, today()) >= OLD_DAYS).sort((a, b) => idle(b, today()) - idle(a, today()));
const opts = (o, sel) => Object.entries(o).map(([k, v]) => `<option value="${k}"${k === sel ? " selected" : ""}>${esc(Array.isArray(v) ? v[0] : v.n || v)}</option>`).join("");
const chips = (o, sel, act, wrap) => `<div class="chips${wrap ? " wrap" : ""}">${Object.entries(o).map(([k, v]) => `<button type="button" class="chip" data-a="${act}" data-v="${k}" aria-pressed="${k === sel}">${esc(Array.isArray(v) ? v[0] : v)}</button>`).join("")}</div>`;

// ---------- Wetter (Open-Meteo, ohne Schlüssel) ----------
async function getJson(u) { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(u, {signal:c.signal}); if (!r.ok) throw Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
async function geocode(q) {
  const r = await getJson("https://geocoding-api.open-meteo.com/v1/search?count=1&language=de&name=" + encodeURIComponent(q));
  const g = r.results && r.results[0]; return g ? {city:g.name, lat:+g.latitude.toFixed(2), lon:+g.longitude.toFixed(2)} : null;
}
async function forecast(lat, lon) {
  const r = await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum&forecast_days=16&timezone=auto`);
  const d = r.daily; return d.time.map((date, i) => ({date, code:d.weather_code[i], max:d.temperature_2m_max[i], min:d.temperature_2m_min[i], temp:d.apparent_temperature_max[i] * .7 + d.apparent_temperature_min[i] * .3, wet:d.precipitation_sum[i] >= 1})).filter(x => x.max !== null);
}
async function loadWeather() {
  const p = S.profile, at = p.lat + "," + p.lon; U.wxErr = false;
  if (U.wxAt !== at) { U.wx = null; U.wxAt = at; }
  if (p.lat === null) return;
  try { const w = await forecast(p.lat, p.lon); if (S.profile.lat === p.lat) U.wx = w; } catch (e) { U.wxErr = true; }
  if (U.tab === "heute" && S.ready) render();
}
const codeTxt = c => c === 0 ? ["sun","Sonnig"] : c < 3 ? ["sun","Leicht bewölkt"] : c < 50 ? ["cloud", c >= 45 ? "Neblig" : "Bewölkt"] : [71,73,75,77,85,86].includes(c) ? ["snow","Schnee"] : ["rain", c >= 95 ? "Gewitter" : "Regen"];
function dayWeather(date) {
  if (U.sim) return {temp:U.sim.temp, wet:U.sim.wet, icon:U.sim.wet ? "rain" : "sun", main:`${U.sim.temp} °C, ${U.sim.wet ? "Regen" : "trocken"}`, sub:"Simuliertes Wetter"};
  const w = U.wx && U.wx.find(x => x.date === date);
  if (w) { const [icon, t] = codeTxt(w.code); return {temp:w.temp, wet:w.wet, icon, main:`${Math.round(w.min)} bis ${Math.round(w.max)} °C, ${t}`, sub:S.profile.city}; }
  const wait = S.profile.lat !== null && !U.wx && !U.wxErr;
  return {temp:12, wet:false, icon:"cloud", main:wait ? "Wetter wird geladen" : "Angenommen: 12 °C, trocken", sub:wait ? S.profile.city : U.wxErr ? "Wetter nicht erreichbar. Tippen zum Einstellen" : "Ort fehlt. Tippen zum Einstellen"};
}

// ---------- Hauptansichten ----------
const head = () => `<div class="top">${LOGO}<button class="icon" data-a="profile" aria-label="Profil und Einstellungen">${ico("user")}</button></div>`;
const calOn = date => calDay(S.cal && S.cal.events, date);
// Ohne eigene Wahl bestimmt der Kalender den Anlass, sonst der zuletzt gewählte
const planFor = date => S.plans[date] || {occ:calOn(tagDatum(date)).occ || S.occ, idx:0, ids:null};
function calRow(date, occ) {
  const c = calOn(date), e = c.lead || c.list[0], more = c.list.length - 1;
  const main = !S.cal ? "Kalender hinzufügen" : e ? (e.time ? e.time + " " : "") + e.title : "Keine Termine";
  const sub = !S.cal ? "Dann passt der Anlass zu deinen Terminen" : !e ? "Anlass frei wählbar" : (c.occ === occ ? `Bestimmt den Anlass: ${OCCS[occ][0]}` : c.occ ? `Du hast ${OCCS[occ][0]} gewählt` : "Kein Anlass erkannt, wähle ihn selbst") + (more > 0 ? `, ${more} ${more === 1 ? "weiterer Termin" : "weitere Termine"}` : "");
  return `<button class="wx cal" data-a="cal">${ico("cal")}<span><b>${esc(main)}</b><small>${esc(sub)}</small></span></button>`;
}
// Gleiche Eingaben, gleiche Looks: die Wochenrechnung fragt dieselben Tage immer wieder ab
const memo = new Map();
function looks(items, ctx, minus = new Set()) {
  const k = JSON.stringify([{...ctx, must:0, fest:0, unter:0}, [ctx.must, ctx.unter, ...ctx.fest || []].map(i => i && [i.id, i.type, i.color]), [...minus], items.map(i => [i.id, i.type, i.color, i.last, i.added]), lernen(S.votes).nr]);
  if (!memo.has(k)) { if (memo.size > 60) memo.clear(); memo.set(k, buildLooks(items, {...ctx, votes:S.votes, bias:i => minus.has(i.id) ? -4 : 0}).map(p => p.map(i => i.id))); }
  return memo.get(k).map(p => p.map(byId));
}
// T-Shirt drunter: am besten eins, das später nicht eingeplant ist. Heute muss es sauber sein, bis zu einem späteren Tag kann gewaschen werden.
const shirtFuer = (p, d, ...l) => { const weg = kofferWeg(d); for (const x of tagDatum(d) > today() ? [...l, S.items] : l) { const s = shirtDazu(p, x.filter(i => !weg.has(i.id)), today()); if (s) return s; } return null; };
// Teile, die beim nächsten Outfit bleiben sollen. Gilt je Tag, n = Reisetag, steht dann in S.pack.fest. Was nicht mehr im Outfit ist, zählt nicht.
const festKey = () => tagKey(addDays(today(), U.day), heutePlatz());
function festVon(p, n) {
  const pl = n === undefined && planFor(festKey()), s = !pl ? new Set(S.pack.fest?.[n]) : U.fest?.[festKey()] || new Set([...pl.fest || [], pl.unter, pl.must]); return p.filter(i => s.has(i.id));
}
// Aufgeteilt für den Vorschlag: das T-Shirt drunter läuft extra
const festTeilen = (p, f) => { const u = shirtIn(p), unter = u && f.includes(u) ? u : null; return {fest:f.filter(i => i !== unter), unter}; };
// Was davon in den Tagesplan kommt
function festPlan(p, pl) { const f = festVon(p), {fest, unter} = festTeilen(p, f), o = {}; if (pl.must && f.some(i => i.id === pl.must) && unter?.id !== pl.must) o.must = pl.must; const l = fest.map(i => i.id).filter(x => x !== o.must); if (l.length) o.fest = l; if (unter) o.unter = unter.id; return o; }
const neuTxt = n => n ? "Rest tauschen" : "Anderes Outfit";
// Rechnet ab heute Tag für Tag mit, wie oft jedes Teil bis zur Wäsche noch geht. Fest eingeplante Outfits gehen vor.
// left = so oft geht ein Teil an diesem Tag noch, wash = Teile im Look, die vorher gewaschen werden müssen.
// Mehrere Outfits am selben Tag tragen ein Teil nur einmal ab.
function lookFor(key) {
  const now = today(), date = tagDatum(key), used = new Map(), left = i => wearsLeft(i) - (used.get(i.id) || 0); let r;
  const plan = k => { const pl = S.plans[k], p = pl && !pl.worn && pl.ids && pl.ids.map(byId); return p && p.every(Boolean) ? p : null; };
  const fixed = k => { const n = reiseOffen(k); if (n !== null) return S.pack.looks[n].map(byId).filter(Boolean); const p = plan(k), weg = kofferWeg(k); return p && p.some(i => weg.has(i.id)) ? null : p; };
  for (let d = now; d <= date; d = addDays(d, 1)) {
    // dran = heute schon verplante Teile, neben = Oberteile und Hosen der anderen Outfits dieses Tages
    const dran = new Set(), neben = new Set();
    for (let s = 0, m = d === date ? platzVon(key) : plaetze(d) - 1; s <= m; s++) {
      const k = tagKey(d, s), ziel = k === key, merken = l => { for (const i of l) if (i && /^(top|bottom|dress)$/.test(TYPES[i.type].c)) neben.add(i.id); };
      let pl = planFor(k); if (pl.worn && !ziel) { merken(pl.ids.map(byId)); continue; }
      const rn = reiseOffen(k), weg = kofferWeg(k), da = i => i && !weg.has(i.id), alt = rn === null && plan(k);
      // Auf Reisen gilt das Outfit aus der Packliste. Was davor unterwegs gewaschen wird, ist wieder frisch.
      if (rn !== null) { pl = {occ:S.pack.occs?.[rn] || S.pack.occ, idx:0, ids:S.pack.looks[rn]}; for (const i of (S.pack.wash?.[rn] || []).map(byId).filter(Boolean)) used.set(i.id, wearsLeft(i) - washMax(i)); }
      // Ein geplantes Outfit mit eingepackten Teilen gilt nicht mehr, der Rest davon bleibt nach Möglichkeit
      if (alt && !fixed(k)) { const sh = shirtIn(alt), rest = alt.filter(i => da(i) && !(i === sh && !da(oberIn(alt)))), {fest, unter} = festTeilen(rest, rest); pl = {...pl, ids:null, rest:{fest, unter}}; }
      const w = rn === null ? dayWeather(d) : packWx(S.pack, tagDes(S.pack, rn)), must = pl.must && [byId(pl.must)].find(da), ctx = {temp:w.temp, wet:w.wet, occ:pl.occ, style:S.profile.style, today:now, seed:k, must, fest:(pl.fest || []).map(byId).filter(da), unter:pl.unter && [byId(pl.unter)].find(da) || null, drunter:S.drunter};
      let p = pl.worn ? pl.ids.map(byId).filter(Boolean) : fixed(k);
      if (p && !p.length) p = null;
      if (!p) {
        const later = new Map(); for (let n = 1; n < 7; n++) { const x = addDays(now, n); if (x > d) for (const i of new Set(Array.from({length:plaetze(x)}, (_, q) => fixed(tagKey(x, q)) || []).flat())) later.set(i.id, (later.get(i.id) || 0) + 1); }
        const offen = S.items.filter(da), clean = offen.filter(i => left(i) > 0), free = clean.filter(i => left(i) > (later.get(i.id) || 0));
        let l = []; const {rest} = pl; delete pl.rest;
        if (rest?.fest.length) { l = looks(clean, {...ctx, ...rest, must:null}, neben); if (l.length) { ctx.fest = rest.fest; ctx.unter = rest.unter; ctx.must = null; } }
        if (!l.length) l = looks(free, ctx, neben); if (!l.length && free.length < clean.length) l = looks(clean, ctx, neben);
        // Bis zu einem späteren Tag kann gewaschen werden, heute nicht
        if (!l.length && d > now && clean.length < offen.length) l = looks(offen, ctx, new Set([...neben, ...offen.filter(i => !clean.includes(i)).map(i => i.id)]));
        p = l.length ? l[pl.idx % l.length] : null;
        if (p && ctx.unter) p = [...p, ctx.unter]; else if (p && S.drunter) { const s = shirtFuer(p, d, free.filter(i => !neben.has(i.id)), free, clean); if (s) p = [...p, s]; }
      }
      r = {p, ctx, w, pl, wash:p && !pl.worn ? p.filter(i => left(i) <= 0 && !(rn !== null && S.pack.done.includes(i.id))) : []}; merken(p || []); for (const i of p || []) dran.add(i);
    }
    if (d < date) for (const i of dran) { if (left(i) <= 0) used.set(i.id, (washMax(i) ? wearsLeft(i) - washMax(i) : -Infinity)); used.set(i.id, (used.get(i.id) || 0) + 1); }
  }
  return {...r, left};
}
const inWash = () => S.items.filter(i => wearsLeft(i) <= 0 && !i.park); // Geparktes liegt noch auf dem Stuhl
const clean = i => { delete i.park; i.used = 0; delete i.dirty; };
const wornNow = i => { if (i.last !== today()) { i.wears++; i.used = Math.min(999, (i.used || 0) + 1); } i.last = today(); };
const washNote = (l, day) => `<div class="note" style="margin:10px 0 12px">${day ? "Bis dahin waschen" : "Vorher waschen"}: ${l.map(i => esc(itemName(i))).join(", ")}</div>`;
function layout(p, cls) {
  const col = {l:[], m:[], r:[]}, sh = shirtIn(p);
  for (const i of p) { const c = TYPES[i.type].c; (i === sh || c === "outer" || c === "layer" ? col.l : c === "shoes" || c === "acc" ? col.r : col.m).push(i); }
  let n = 0;
  const h = (a, k) => a.length ? `<div class="${k}">${a.map(i => `<button data-a="piece" data-id="${i.id}" style="--i:${n++}" aria-label="${esc(itemName(i))}${i === sh ? " drunter" : ""}, tauschen oder ansehen">${pic(i)}</button>`).join("")}</div>` : "";
  return `<div class="lay ${cls}">${h(col.l, "")}${h(col.m, "mid")}${h(col.r, "")}</div>`;
}
// Teile im Schrank, gefiltert nach Kategorie und Suche. Beim Tippen wird nur dieser Teil neu gezeichnet.
function hits() {
  const q = (U.q || "").trim(), order = Object.keys(TYPES), all = q ? S.items.filter(i => finds(i, q)) : S.items, fach = all.filter(i => U.cat === "alle" || TYPES[i.type].c === U.cat), l = fach.filter(passtZu(U.cat, teilWahl(U.cat, fach)));
  l.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  const say = q ? `<p class="mut sm" role="status" style="margin-top:14px">${l.length} ${l.length === 1 ? "Teil" : "Teile"} gefunden</p>` : "";
  if (!l.length && q) return `<div class="note" role="status" style="margin-top:16px">Nichts gefunden für „${esc(q)}“${U.cat === "alle" ? ". Such nach Art, Farbe, Name oder Marke." : ` bei ${CATS[U.cat]}.`}</div>${all.length ? `<button class="btn" data-a="findall" style="margin-top:12px">Im ganzen Schrank suchen (${all.length})</button>` : ""}`;
  return teilChips(U.cat, fach) + say + `<div class="grid">${l.map(i => schrankKarte(i, i.park ? "Lüftet " + ort().auf : wearsLeft(i) ? lastTxt(i) : "In der Wäsche")).join("")}</div>`;
}
// Teile des Outfits einzeln mit Details, von oben nach unten
// Nach links wischen legt ein Teil zurück in den Schrank. tag = Reisetag, sonst gilt es für den gewählten Tag unter Heute.
// Ist das Teil auch an anderen Tagen dran? n = Reisetag (null = alle), ohne n die fest eingeplanten Outfits der Woche
const undListe = l => l.length > 1 ? l.slice(0, -1).join(", ") + " und " + l.at(-1) : l[0] || "";
function anderswo(i, n) {
  const und = (a, b) => [a, b].filter(Boolean).join(" und "), nr = l => l.length ? `in Outfit ${undListe(l)}` : "";
  if (n !== undefined) {
    const t = S.pack, hier = n === null ? null : tagDes(t, n), o = tagFolge(t).filter(q => q !== n && t.looks[q].includes(i.id)), d = [...new Set(o.map(q => tagDes(t, q)).filter(q => q !== hier))].map(q => q + 1), x = und(nr(n === null ? [] : tagOutfits(t, hier).flatMap((q, k) => o.includes(q) ? [k + 1] : [])), d.length ? `an Tag ${undListe(d)}` : "");
    return !x ? "" : n === null ? x[0].toUpperCase() + x.slice(1) : `Auch ${x}`;
  }
  const l = [], hier = []; for (let q = 0; q < 7; q++) {
    const d = addDays(today(), q); for (let s = 0; s < plaetze(d); s++) {
      const k = tagKey(d, s), pl = S.plans[k], rn = reiseOffen(k); if (k === festKey() || !(rn !== null ? S.pack.looks[rn].includes(i.id) : pl?.ids?.includes(i.id) && !pl.worn && !kofferWeg(k).has(i.id))) continue;
      if (q === U.day) hier.push(s + 1); else { l.push(q ? new Date(d + "T12:00").toLocaleDateString("de-DE", {weekday:"long"}) : "heute"); break; }
    }
  }
  const x = und(nr(hier), l.length ? `für ${undListe(l)}` : ""); return x && `Auch ${x} eingeplant`;
}
function teileListe(p, left, worn, tag, heute) {
  const order = ["dress", "top", "layer", "outer", "bottom", "shoes", "acc"], gross = c => c[0].toUpperCase() + c.slice(1), sh = shirtIn(p), fest = worn ? [] : festVon(p, tag);
  return `<div class="sec teile"><h2>Die Teile im Detail</h2>${worn ? "" : `<p class="mut sm wischt">${tag === undefined ? "" : "Haken setzen: Das Teil ist eingepackt. "}Schloss antippen: Das Teil bleibt beim nächsten Outfit. Nach links wischen legt es zurück in den Schrank. Gedrückt halten tauscht es. Bild doppelt antippen macht es groß.</p>`}${[...p].sort((a, b) => order.indexOf(TYPES[a.type].c) - order.indexOf(TYPES[b.type].c)).map(i => {
    const n = worn ? wearsLeft(i) : left(i), wo = [i === sh && (PULLI.includes(oberIn(p).type) ? "Unter dem Pulli" : "Unter dem Oberteil"), i.name && TYPES[i.type].n, i.brand, i.material].filter(Boolean).join(", ");
    const dr = hatRueck(i), li = `${dr ? `<div class="li">${drehBild(i)}` : ""}<button class="${dr ? "tx" : "li"}" data-a="item" data-id="${i.id}">${dr ? "" : `<span class="th">${pic(i)}</span>`}<span class="tx"><h3>${esc(i.name || TYPES[i.type].n)}</h3><span class="sm fa"><i style="background:${teilX(i)}"></i>${gross(i.color)}</span>${wo ? `<span class="mut sm">${esc(wo)}</span>` : ""}${!worn && anderswo(i, tag) ? `<span class="sm auch">${anderswo(i, tag)}</span>` : ""}${heute && tag !== undefined ? `<span class="sm ${S.pack.done.includes(i.id) ? "auch" : "mut"}">${S.pack.done.includes(i.id) ? "Schon im Koffer" : "Noch nicht im Koffer"}</span>` : ""}<span class="mut sm">${lastTxt(i)}${i.wears ? `, insgesamt ${i.wears}&#8209;mal` : ""}</span>${n === Infinity ? "" : `<span class="mut sm">${n > 0 ? `Noch ${n}&#8209;mal bis zur Wäsche` : worn ? "In der Wäsche" : "Vorher waschen"}</span>`}</span></button>${dr ? "</div>" : ""}`;
    return worn ? li : `<div class="swr eins" data-w="132" data-k="${i.id}"><div class="schub">${tag === undefined ? "" : `<label class="ein"><input type="checkbox" data-c="pack" value="${esc(i.id)}"${S.pack.done.includes(i.id) ? " checked" : ""} aria-label="${esc(itemName(i))} eingepackt"></label>`}${li}<button class="icon schloss" data-a="festhalten" data-id="${i.id}"${tag === undefined ? "" : ` data-day="${tag}"`} aria-pressed="${fest.includes(i)}" aria-label="${esc(itemName(i))} beim nächsten Outfit behalten">${ico("schloss")}</button></div><div class="acts"><button data-a="raus" data-id="${i.id}"${tag === undefined ? "" : ` data-day="${tag}"`} aria-label="${esc(itemName(i))} zurück in den Schrank">${ico("schrank")}In den Schrank</button></div></div>`;
  }).join("")}</div>`;
}
// Haken „T-Shirt drunter“: steht bei jedem Oberteil. Geht es gerade nicht, sagt er warum. null = kein Oberteil, "" = geht.
function drunterNicht(p, date, left) {
  const o = oberIn(p); if (!o) return null; const arten = drunterArten(o.type), alle = S.items.filter(i => arten.includes(i.type)), weg = kofferWeg(date), l = alle.filter(i => !weg.has(i.id));
  return !arten.length ? `Dein Oberteil ist schon ein ${TYPES[o.type].n}` : !alle.length ? "Im Schrank ist noch keins" : shirtIn(p) || tagDatum(date) > today() || l.some(i => left(i) > 0) ? "" : l.length ? "Gerade ist keins sauber" : "Schon alle im Koffer";
}
function drunterHaken(p, worn, date, left) {
  const nicht = worn ? null : drunterNicht(p, date, left); if (nicht === null) return "";
  return `<label class="chk drunter"><input type="checkbox" data-c="drunter"${shirtIn(p) ? " checked" : ""}${nicht ? " disabled" : ""}><span>T-Shirt drunter${nicht ? `<small>${nicht}</small>` : ""}</span></label>`;
}
// Daumen unter dem Vorschlag
const urteil = p => { const v = voteOf(S.votes, p); return `<div class="urt"><span class="mut sm">${v > 0 ? "Gefällt dir" : v < 0 ? "Gefällt dir nicht" : "Gefällt dir das Outfit?"}</span>${[[1, "Gefällt mir"], [-1, "Gefällt mir nicht"]].map(([k, t]) => `<button class="icon${k < 0 ? " ab" : ""}" data-a="vote" data-v="${k}" aria-pressed="${v === k}" aria-label="${t}">${ico("gut")}</button>`).join("")}</div>`; };
function geschmackTxt() {
  const n = S.votes.length, j = S.votes.filter(x => x.v > 0).length; if (!n) return "Bewerte Vorschläge mit Daumen hoch oder runter, dann passen sich deine Outfits an.";
  const a = farbUrteil(S.votes, 1), b = farbUrteil(S.votes, -1);
  return `${n} ${n === 1 ? "Outfit" : "Outfits"} bewertet, ${j} davon gut.` + (a.length ? ` Kommt gut an: ${a.join(", ")}.` : "") + (b.length ? ` Eher nicht: ${b.join(", ")}.` : "");
}
const V = {
  heute() {
    if (U.day < 0) return head() + `<h1>Was du anhattest</h1>${tageHtml()}${vergHtml(festKey())}<button class="link" style="display:block;margin:24px auto 0" data-a="day" data-v="0">Zurück zu heute</button>`;
    const key = festKey(), date = tagDatum(key), viele = plaetze(date), {p, ctx, w, pl, wash, left} = lookFor(key), unten = platzUnten(viele, platzVon(key), pl.worn), hr = new Date().getHours();
    const hi = (hr < 11 ? "Guten Morgen" : hr < 18 ? "Hallo" : "Guten Abend") + (S.profile.name ? ", " + esc(S.profile.name) : "");
    const weg = kofferWeg(date), old = oldItems().find(i => !weg.has(i.id)), unf = U.unfold, has = c => S.items.some(i => TYPES[i.type].c === c), rn = reiseN(key), auf = rn !== null && !pl.worn, rw = auf ? (S.pack.wash?.[rn] || []).map(byId).filter(Boolean) : []; U.unfold = false;
    return head() + `<h1>${hi}</h1>
    ${tageHtml()}
    <div id="htag">${rn === null ? "" : reiseBand(rn, pl.worn)}${rn === null ? `<button class="wx" data-a="weather">${ico(w.icon)}<span><b>${w.main}</b><small>${esc(w.sub)}</small></span></button>` : reiseWxTag(rn)}
    ${calRow(date, pl.occ)}
    ${heuteReihe(date)}${chips(OCCS, pl.occ, auf ? "ptagocc" : "occ")}
    ${p ? `${wash.length ? washNote(wash, U.day) : ""}${rw.length ? `<div class="note" style="margin:10px 0 12px">Unterwegs davor waschen: ${rw.map(i => esc(itemName(i))).join(", ")}</div>` : ""}<section class="look" aria-label="Outfit-Vorschlag"><div class="seg" role="group" aria-label="Ansicht">${[["", "Einzeln"], ["an", "Zwiebel"]].map(([k, t]) => `<button data-a="lookas" data-v="${k}" aria-pressed="${(S.look || "") === k}">${t}</button>`).join("")}</div>${(S.look ? zwiebel : layout)(p, unf ? "unf" : "")}<p class="why">${esc(whyText(p, ctx))}</p>${drunterHaken(p, pl.worn, date, left)}${urteil(p)}</section>
    ${pl.worn ? `<div class="note">Outfit angezogen. ${p.length === 1 ? "1 Teil ist" : p.length + " Teile sind"} als getragen vermerkt.</div><button class="btn selbst" data-a="tagnull">${ico("undo")}${viele > 1 ? "Dieses Outfit" : "Heute"} zurücksetzen</button>` : `${bauFehlt(p) ? `<div class="note" role="status" style="margin-bottom:12px">${bauFehlt(p)}.</div>` : ""}<div class="act">${auf && U.day ? tagVoll(rn) ? `<button class="btn" data-a="tagpacken">Auspacken</button>` : `<button class="btn main" data-a="tagpacken">In den Koffer</button>` : `<button class="btn main" data-a="${U.day ? "fix" : "wear"}">${U.day ? (pl.ids ? "Eingeplant" : "Einplanen") : "Heute anziehen"}</button>`}<button class="btn" data-a="${auf ? "ptagneu" : "next"}">${neuTxt(festVon(p).length)}</button></div><button class="btn selbst" data-a="bauen">${ico("schrank")}Selbst zusammenstellen</button>${U.day ? "" : fruehKnopf()}`}${unten}${teileListe(p, auf ? () => Infinity : left, pl.worn, auf ? rn : undefined, true)}${weg.size && !pl.worn && imKoffer().length ? `<button class="link" style="margin-top:14px" data-a="kofferzeigen">${imKoffer().length === 1 ? "1 Teil ist im Koffer und wird" : `${imKoffer().length} Teile sind im Koffer und werden`} bis zur Abreise nicht vorgeschlagen</button>` : ""}`
    : S.items.some(i => weg.has(i.id) && left(i) > 0) ? `<div class="look stack" style="padding:24px 20px"><h2>Zu viel im Koffer</h2><p>Mit dem, was noch im Schrank hängt, geht gerade kein Outfit.</p><button class="btn main" data-a="kofferzeigen">Koffer ansehen</button><button class="btn" data-a="bauen">Selbst zusammenstellen</button></div>`
    : has("dress") || has("top") && has("bottom") ? `<div class="look stack" style="padding:24px 20px"><h2>Zu viel in der Wäsche</h2><p>Für ein Outfit fehlt ein sauberes Oberteil, Unterteil oder Kleid.</p><button class="btn main" data-a="wash">Wäsche ansehen</button><button class="btn" data-a="bauen">Selbst zusammenstellen</button>${U.day ? "" : `<button class="btn" data-a="frueher">Outfit von einem früheren Tag</button>`}</div>`
    : `<div class="look stack" style="padding:24px 20px"><h2>Noch kein Outfit möglich</h2><p>Du brauchst mindestens ein Oberteil und ein Unterteil oder ein Kleid.</p><button class="btn main" data-a="add">Teile hinzufügen</button></div>`}${!p && viele > 1 ? unten : ""}
    ${old && !U.day ? `<div class="sec"><h2>Lange nicht gesehen</h2><button class="li" data-a="item" data-id="${old.id}"><span class="th">${pic(old)}</span><span class="tx"><h3>${esc(itemName(old))}</h3><span class="mut sm">${lastTxt(old)}</span></span></button></div>` : ""}</div>`;
  },
  schrank() {
    const cats = {alle:"Alle"}; for (const c in CATS) if (S.items.some(i => TYPES[i.type].c === c)) cats[c] = CATS[c];
    if (!cats[U.cat]) U.cat = "alle";
    const open = U.q !== null && S.items.length > 0;
    return head() + `<div class="find${open ? " open" : ""}"><h1>Dein Schrank</h1>${open ? `<form class="fbar" data-f="find" role="search">${ico("lupe")}<input type="search" data-c="find" value="${esc(U.q)}" placeholder="Zum Beispiel schwarze Hose" aria-label="Schrank durchsuchen" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="60"><button type="button" class="icon" data-a="unfind" aria-label="Suche schließen">${ico("x")}</button></form>` : S.items.length ? `<button class="icon lens" data-a="find" aria-label="Schrank durchsuchen">${ico("lupe")}</button>` : ""}</div>
    ${open ? "" : `<p class="mut" style="margin:4px 0 16px">${S.items.length} ${S.items.length === 1 ? "Teil" : "Teile"}, ${countCombos(S.items)} stimmige Kombinationen</p>
    <div class="row" style="margin-bottom:18px;flex-wrap:wrap"><button class="btn main" data-a="add">Teile hinzufügen</button>${S.items.length ? `<button class="btn" data-a="washpick">In die Wäsche</button>` : ""}</div>`}
    ${S.items.length && !open ? `<div class="seg" role="group" aria-label="Ansicht">${[["", "Liste"], ["an", "Stöbern"], ...(S.stuhl ? [["stuhl", ort().kurz + (geparkt().length ? ` (${geparkt().length})` : "")]] : []), ["koffer", "Koffer" + (imKoffer().length ? ` (${imKoffer().length})` : "")]].map(([k, t]) => `<button data-a="regalan" data-v="${k}" aria-pressed="${(S.regal || "") === k}">${t}</button>`).join("")}</div>` : ""}
    ${S.items.length && !open && S.stuhl && S.regal === "stuhl" ? stuhlHtml() : S.items.length && !open && S.regal === "koffer" ? kofferHtml() : S.items.length && !open && S.regal === "an" ? regalHtml(S.items) : S.items.length ? chips(cats, U.cat, "cat") + `<div id="hits">${hits()}</div>` : `<p>Hier hängt noch nichts. Am schnellsten geht es mit Wischen: rechts heißt „hab ich“, links heißt „hab ich nicht“.</p>`}`;
  },
  wash() {
    const l = inWash(), neu = U.neu, drop = (U.unfold || neu) && !calm(); U.unfold = false; U.neu = null;
    return head() + `<h1>Wäsche</h1><p class="mut" style="margin:4px 0 0" role="status">${l.length ? `${l.length} ${l.length === 1 ? "Teil" : "Teile"} in der Wäsche. ${l.length === 1 ? "Es wird" : "Sie werden"} gerade nicht vorgeschlagen.` : "Gerade ist alles sauber."}</p>
    ${machine(neu ? [...l.filter(i => neu.has(i.id)), ...l.filter(i => !neu.has(i.id))] : l, drop, neu)}
    <div class="stack">${l.length ? `<button class="btn main" data-a="washall">${l.length > 1 ? "Alles gewaschen" : "Gewaschen"}</button>` : ""}<button class="btn${l.length || !S.items.length ? "" : " main"}" data-a="${S.items.length ? "washpick" : "add"}">${S.items.length ? "Teile hineinlegen" : "Teile hinzufügen"}</button></div>
    ${l.length ? `<div class="sec"><h2>In der Trommel</h2>${l.map(i => `<div class="li" data-k="${i.id}"><button class="th" data-a="item" data-id="${i.id}" aria-label="${esc(itemName(i))} ansehen">${pic(i)}</button><div class="tx"><h3>${esc(itemName(i))}</h3><span class="mut sm">${i.used ? i.used + "-mal getragen" : "Von dir hineingelegt"}</span></div><button class="btn out" data-a="washed" data-id="${i.id}" aria-label="${esc(itemName(i))} zurück in den Schrank">In den Schrank</button></div>`).join("")}</div>` : ""}
    <button class="link" style="margin-top:24px" data-a="washtypes">Tragezahl je Kleidungsart</button>${S.items.length ? `<br><button class="link" style="margin-top:14px" data-a="${S.stuhl ? "stuhlzeigen" : "stuhlwahl"}">${S.stuhl ? `${STUHL[S.stuhl]} ansehen${geparkt().length ? ` (${geparkt().length})` : ""}` : "Getragenes erst lüften: Kleiderstuhl oder Puppe einrichten"}</button>` : ""}`;
  },
  packen() {
    const t = S.pack;
    if (!t || U.packEdit) return head() + `<h1>${t ? "Reise ändern" : "Pack-Assistent"}</h1><p class="mut" style="margin:4px 0 20px">Aus deinem Schrank wird eine Packliste mit fertigen Looks.${inWash().length ? ` ${inWash().length} ${inWash().length === 1 ? "Teil in der Wäsche bleibt" : "Teile in der Wäsche bleiben"} außen vor.` : ""}</p>${!t && S.packAlt ? `<button class="wx cal alt" data-a="packback">${ico("undo")}<span><b>${esc(S.packAlt.dest)} wiederherstellen</b><small>Zuletzt beendete Reise, mit allen Häkchen</small></span></button><button class="link pdel" data-a="packdel">${esc(S.packAlt.dest)} löschen</button>` : ""}${packForm()}${t ? `<button class="btn" data-a="packstay" style="width:100%;margin-top:12px">Zurück zur Packliste</button>` : ""}`;
    const its = t.ids.map(byId).filter(Boolean), all = its.length + t.extra.length, done = its.filter(i => t.done.includes(i.id)).length + t.extra.filter(x => t.done.includes(x)).length;
    const chk = (k, l, im) => `<label class="chk"><input type="checkbox" data-c="pack" value="${esc(k)}"${t.done.includes(k) ? " checked" : ""}>${im || ""}<span>${esc(l)}</span></label>`;
    const pre = i => vorherWaschen(t, i);
    return head() + `<h1>${esc(t.dest)}</h1><p class="mut" style="margin:4px 0 12px">${t.days} ${t.days === 1 ? "Tag" : "Tage"}, ${OCCS[t.occ][0]}${[...new Set(Object.values(t.occs || {}))].map(o => ` und ${OCCS[o][0]}`).join("")}, ${PACK_MODES[t.mode][0]}</p>${reiseWx(t)}
    ${meter("pack", all ? done / all * 100 : 0, `${done} von ${all} gepackt`)}<p class="sm mut">${done} von ${all} gepackt</p>${its.length ? `<button class="link" data-a="kofferzeigen">Koffer ansehen</button>` : ""}
    <div class="row" style="margin-top:14px;flex-wrap:wrap"><button class="btn" data-a="packedit">Reise ändern</button><button class="btn" data-a="packweg">Reise abbrechen</button></div>
    ${t.looks.length ? `<button class="btn" data-a="packneu" style="width:100%;margin-top:10px">${ico("kreislauf")}Outfits neu berechnen</button>` : ""}<button class="btn pdel" data-a="packdel" style="width:100%;margin-top:10px">Reise löschen</button>
    ${t.looks.length ? "" : `<div class="note" style="margin-top:20px">${inWash().length ? "Für Looks hängt gerade zu wenig Sauberes im Schrank. Wasche zuerst, dann erstelle die Packliste neu." : "Für Looks fehlen noch Teile im Schrank."} Du brauchst mindestens ein Oberteil und ein Unterteil oder ein Kleid.</div>`}<div class="sec"><h2>Aus deinem Schrank</h2>${its.map(i => `<div class="pz" data-k="${i.id}">${chk(i.id, itemName(i) + (pre(i) ? ", vorher waschen" : ""), `<button type="button" class="pt" data-a="item" data-id="${i.id}" aria-label="${esc(itemName(i))} ansehen">${pic(i)}</button>`)}${t.looks.some(l => l.includes(i.id)) ? `<button type="button" class="icon" data-a="ptausch" data-id="${i.id}" aria-label="${esc(itemName(i))} austauschen">${ico("tausch")}</button>` : `<button type="button" class="icon" data-a="plusweg" data-id="${i.id}" aria-label="${esc(itemName(i))} von der Liste nehmen">${ico("x")}</button>`}</div>`).join("")}<button class="btn" data-a="plus" style="width:100%;margin-top:14px">Teile aus dem Schrank hinzufügen</button></div>
    <div class="sec"><h2>Außerdem</h2>${t.extra.map(x => t.eigen?.includes(x) ? `<div class="pz">${chk(x, x)}<button type="button" class="icon" data-a="eigenweg" data-v="${esc(x)}" aria-label="${esc(x)} von der Liste nehmen">${ico("x")}</button></div>` : chk(x, x)).join("")}<form data-f="eigen" class="eigen"><input name="t" maxlength="200" aria-label="Eigener Eintrag für die Packliste" placeholder="Zum Beispiel Reisepass" autocomplete="off" enterkeyhint="done"><button class="btn">Hinzufügen</button></form></div>
    ${t.looks.length ? `<div class="sec"><h2>Looks pro Tag</h2><p class="mut sm wischt">Tag gedrückt halten: Alles davon ist eingepackt.</p>${tagFolge(t).map(n => [t.looks[n], n]).map(([l, n]) => `<button type="button" class="li tagz" data-a="ptag" data-v="${n}" aria-label="${tagName(n)} ansehen${tagStand(n) ? `, ${tagStand(n)}` : ""}"><div class="tx"><h3>${tagName(n)}</h3>${t.occs?.[n] || tagOutfits(t, tagDes(t, n)).length > 1 ? `<span class="mut sm">${OCCS[t.occs?.[n] || t.occ][0]}</span>` : ""}${t.wash?.[n]?.length ? `<span class="mut sm">Davor waschen: ${t.wash[n].map(byId).filter(Boolean).map(i => esc(itemName(i))).join("; ")}</span>` : ""}${tagStand(n) ? `<span class="sm${tagVoll(n) ? " auch" : " mut"}">${tagVoll(n) ? TICK : ""}${tagStand(n)}</span>` : ""}</div><div class="mini">${l.map(byId).filter(Boolean).map((i, _, p) => `<span title="${esc(itemName(i))}"${festVon(p, n).includes(i) ? ` class="fest"` : ""}>${pic(i)}${festVon(p, n).includes(i) ? ico("schloss") : ""}</span>`).join("")}</div>${ico("chev")}</button>`).join("")}</div>` : ""}
    <button class="btn" data-a="packnew" style="margin-top:28px">Neue Reise planen</button>`;
  },
  kreislauf() {
    const n = S.items.length, act = S.items.filter(i => i.last && idle(i, today()) <= 30).length, pc = n ? Math.round(act / n * 100) : 0;
    const old = oldItems(), g = findGaps(S.items, 3, S.profile.gender), sum = S.sold.reduce((a, b) => a + b.price, 0);
    return head() + `<h1>Kreislauf</h1>
    <div style="margin-top:16px"><span class="big">${digits("pc", pc)} %</span>${meter("pcm", pc, pc + " Prozent")}<p class="mut sm">deines Schranks hast du in den letzten 30 Tagen getragen (${act} von ${n} Teilen).</p></div>
    ${rbKnopf()}
    <div class="sec"><h2>Bereit für Neues</h2><p class="mut sm">Seit über 6 Monaten nicht getragen${old.length ? ". Wische ein Teil nach links für Verkaufen oder Behalten." : ""}</p>
    ${old.length ? old.map(i => `<div class="swr" data-k="${i.id}" data-row="${i.id}"><div class="li" style="flex-wrap:wrap"><button class="th" data-a="item" data-id="${i.id}" aria-label="${esc(itemName(i))} ansehen">${pic(i)}</button><div class="tx"><h3>${esc(itemName(i))}</h3><span class="mut sm">${lastTxt(i)}</span></div><div class="row" style="width:100%"><button class="btn main" data-a="sell" data-id="${i.id}">Inserat erstellen</button><button class="btn" data-a="restyle" data-id="${i.id}">Neu stylen</button></div></div><div class="acts"><button data-a="sell" data-id="${i.id}" aria-label="${esc(itemName(i))} verkaufen">Verkaufen</button><button data-a="keep" data-id="${i.id}" aria-label="${esc(itemName(i))} behalten">Behalten</button></div></div>`).join("") : `<div class="note">Kein Schrankhüter in Sicht. Sobald ein Teil ein halbes Jahr hängt, taucht es hier auf.</div>`}
    ${S.sold.length ? `<p style="margin-top:14px"><b>${S.sold.length} ${S.sold.length === 1 ? "Teil" : "Teile"} weitergegeben</b>, ${sum} € eingenommen</p>` : ""}</div>
    <div class="sec" data-k="gap"><h2>Lücke im Schrank</h2>${g.gaps.length ? `<p class="mut sm">Diese Teile passen zu dem, was du schon hast. Secondhand sucht auf Vinted.</p>` + g.gaps.map(x => { const q = `${TYPES[x.type].n.split(" / ")[0]} ${x.color}`; return `<div class="li" style="flex-wrap:wrap"><span class="th">${garment(x.type, x.color)}</span><div class="tx"><h3>${TYPES[x.type].n}, ${x.color}</h3><span class="mut sm">${x.plus} neue ${x.plus === 1 ? "Kombination" : "Kombinationen"}</span></div><div class="row" style="width:100%"><a class="btn main" target="_blank" rel="noopener" href="https://www.vinted.de/catalog?search_text=${encodeURIComponent(q)}">Secondhand</a><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(q + " nachhaltig fair kaufen")}">Neu und fair</a></div></div>`; }).join("") : `<div class="note">${n ? "Gerade fehlt dir nichts, das viele neue Outfits bringt." : "Fülle zuerst deinen Schrank, dann suchen wir nach Lücken."}</div>`}</div>`;
  }
};
const TABS = {heute:"Heute", schrank:"Schrank", wash:"Wäsche", packen:"Packen", kreislauf:"Kreislauf"};
const verBtn = () => `<button class="ver" data-a="verlauf">Version ${APP_VERSION}, was ist neu?</button>`;
// Hell, dunkel oder wie das Gerät. Der eigene Schlüssel ist für das Skript in index.html, damit beim Start nichts aufblitzt.
const THEMES = {auto:"Automatisch", hell:"Hell", dunkel:"Dunkel"}, nacht = matchMedia("(prefers-color-scheme:dark)");
function theme() {
  const on = S.theme === "dunkel" || S.theme !== "hell" && nacht.matches; document.documentElement.toggleAttribute("data-dark", on); $("[name=theme-color]").content = on ? "#141a18" : "#efeee7";
  try { if (localStorage.getItem("unfld-theme") !== S.theme) localStorage.setItem("unfld-theme", S.theme); } catch (e) {}
}
nacht.addEventListener("change", theme);
function render() {
  theme();
  const v = $("#view");
  if (!S.ready) { $("#tabs").hidden = true; v.innerHTML = welcome() + verBtn(); v.style.display = "flex"; v.style.flexDirection = "column"; return; }
  v.style.display = ""; $("#tabs").hidden = false;
  const names = Object.keys(TABS), tb = $("#tabs");
  if (!tb.firstChild) tb.innerHTML = `<i class="ind"></i>` + names.map(k => `<button data-a="tab" data-v="${k}">${ico(k)}${TABS[k]}</button>`).join("");
  tb.querySelectorAll("button").forEach(b => b.dataset.v === U.tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  const ind = tb.firstChild, at = names.indexOf(U.tab);
  if (ind.dataset.at !== String(at)) { const ms = 280 + 120 * Math.abs(at - (ind.dataset.at ?? at)); ind.style.transitionDuration = ms + "ms"; ind.style.transform = `translateX(${at * 100}%)`; if (ind.dataset.at && !calm()) ind.animate([{scale:"1 1"}, {scale:"1.350 .92", offset:.4}, {scale:"1 1"}], {duration:ms, easing:"ease-in-out"}); ind.dataset.at = at; }
  const cs = v.querySelector(".chips"), x = cs ? cs.scrollLeft : 0, same = v.dataset.tab === U.tab, tl = same ? v.querySelector(".days")?.scrollLeft ?? null : null;
  v.innerHTML = V[U.tab]() + verBtn(); v.dataset.tab = U.tab;
  const c2 = v.querySelector(".chips"); if (same && c2) c2.scrollLeft = x;
  if (U.tab === "schrank") regalStart(); else regalAuf = true;
  edges(); roll(); if (U.tab === "heute") { tageRollen(tl); reiseWxHeute(); }
}
function go(tab, fromBack) {
  if (!S.ready) return; closeSheet();
  if (tab !== U.tab && !fromBack) nav({tab});
  U.tab = tab; U.q = null; U.packEdit = false; U.unfold = true; render(); $("#view").scrollTop = 0; $("#view").focus({preventScroll:true});
}
// Zurück-Geste: Ein Fenster und jeder Tab-Wechsel bekommen einen Verlaufs-Eintrag.
// Per X geschlossene Fenster hinterlassen einen verbrauchten Eintrag (dead), der wiederverwendet oder übersprungen wird.
function nav(st) { const s = {tab:U.tab, ...st}; history.state && history.state.dead ? history.replaceState(s, "") : history.pushState(s, ""); }
addEventListener("popstate", e => {
  if ($("#over").firstChild) return closeSheet(0, true);
  const st = e.state || {};
  if (S.ready && st.tab && st.tab !== U.tab) return go(st.tab, true);
  history.back();
});

// ---------- Überlagerungen ----------
let onClose = null, back = null, cur = null;
// Lage eines Fensters: y = 0 offen, y = Höhe zu. Hintergrund tritt mit zurück.
function place(o, y) {
  o.y = y; const p = Math.max(0, Math.min(1, 1 - y / o.h));
  o.sh.style.transform = y ? `translateY(${y}px)` : ""; o.dim.style.opacity = p; if (o.fly) o.fly(p);
  if (!cur || cur === o) { const b = $("#base"); b.style.transform = p ? `scale(${1 - .045 * p})` : ""; b.style.borderRadius = p ? 22 * p + "px" : ""; }
}
function sheet(title, html, o = {}) {
  if (onClose) { const f = onClose; onClose = null; f(); }
  $("#toast").innerHTML = "";
  const had = !!cur; if (!had) { back = document.activeElement; nav({sheet:1}); } else { if (cur.sp) cur.sp.stop(); if (cur.fly) cur.fly(1); }
  $("#over").innerHTML = `<div class="over${o.full ? " full" : ""}"><div class="dim"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1">${o.full ? "" : `<div class="grab"></div>`}<div class="sh"><h2>${esc(title)}</h2><button class="icon" data-a="close" aria-label="Schließen">${ico("x")}</button></div>${html}</div></div>`;
  $("#base").inert = true; onClose = o.onClose || null;
  const sh = $("#over .sheet"), me = cur = {sh, dim:$("#over .dim"), h:sh.offsetHeight, y:0, sp:null};
  if (!had && o.from && !calm()) me.fly = grow(o.from, sh);
  edges(sh);
  if (calm()) { place(me, 0); $("#base").style.transform = ""; $("#over").firstChild.animate([{opacity:had ? .6 : 0}, {opacity:1}], {duration:160}); }
  else { place(me, had ? 0 : me.h); if (had) sh.animate([{opacity:.4}, {opacity:1}], {duration:180}); else me.sp = spring(me.h, 0, 0, y => place(me, y)); }
  const hold = () => { if (me.sp) me.sp.stop(); };
  sheetDrag(sh, o.full, () => { hold(); me.h = sh.offsetHeight; return me.y; }, y => place(me, y), v => {
    if (me.y + v * .18 > me.h * .4) closeSheet(v); else if (calm()) place(me, 0); else me.sp = spring(me.y, 0, v, y => place(me, y));
  });
  sh.focus({preventScroll:true});
}
// Das Bild wächst aus der Liste in das Fenster. Es hängt an der Fensterlage p (0 zu, 1 offen), läuft also beim Wegziehen denselben Weg zurück.
function grow(src, sh) {
  const dst = sh.querySelector(".hero .gar,.hero .pic"), ph = $("#over").firstChild.getBoundingClientRect(); if (!dst) return null;
  // Sichtbare Bildfläche innerhalb von object-fit:contain
  const box = e => { const r = e.getBoundingClientRect(), a = e.naturalWidth ? e.naturalWidth / e.naturalHeight : 1, w = Math.min(r.width, r.height * a), h = w / a; return {x:r.left - ph.left + (r.width - w) / 2, y:r.top - ph.top + (r.height - h) / 2, w, h}; };
  const a = box(src), b = box(dst); if (!a.w || !b.w) return null;
  const c = src.cloneNode(true); c.classList.add("flyer"); c.style.cssText = `left:0;top:0;width:${b.w}px;height:${b.h}px`; $("#over").firstChild.append(c);
  const top0 = sh.scrollTop;
  return p => {
    const on = p < 1 && src.isConnected && Math.abs(sh.scrollTop - top0) < 60, k = 1 - p;
    c.style.visibility = on && p > 0 ? "visible" : "hidden"; dst.style.visibility = on ? "hidden" : ""; src.style.visibility = on && p > 0 ? "hidden" : "";
    if (on) c.style.transform = `translate(${b.x + (a.x - b.x) * k}px,${b.y - (sh.scrollTop - top0) + (a.y - b.y) * k}px) scale(${1 + (a.w / b.w - 1) * k})`;
  };
}
function closeSheet(v = 0, fromBack) {
  const me = cur; cur = null; if (!me) return;
  if (!fromBack && history.state && history.state.sheet) history.replaceState({tab:U.tab, dead:1}, "");
  if (onClose) { const f = onClose; onClose = null; f(); }
  // Das Fenster geht auf demselben Weg hinaus, die App ist sofort wieder bedienbar
  if (me.sp) me.sp.stop();
  const el = $("#over").firstChild; el.querySelectorAll("[id]").forEach(x => x.removeAttribute("id")); el.inert = true; $("#leave").append(el);
  if (calm()) { $("#base").style.transform = $("#base").style.borderRadius = ""; el.animate([{opacity:1}, {opacity:0}], {duration:140}).onfinish = () => el.remove(); }
  else { me.h = Math.max(1, me.sh.offsetHeight); spring(me.y, me.h + 10, v, y => place(me, y), () => el.remove(), 300, 36); }
  $("#base").inert = false;
  if (back && back.isConnected) back.focus({preventScroll:true}); back = null;
}
let toastT, undoFn;
function toast(msg, undo, label = "Rückgängig") {
  clearTimeout(toastT); undoFn = undo;
  $("#toast").innerHTML = `<div class="toast"><span>${esc(msg)}</span>${undo ? `<button class="link" data-a="undo">${label}</button>` : ""}</div>`;
  toastT = setTimeout(() => { $("#toast").innerHTML = ""; }, undo ? 6500 : 4000);
}
// Änderung mit Rückgängig: merkt sich den Zustand vorher
function change(msg, fn) { const old = JSON.stringify(S); fn(); save(); toast(typeof msg === "function" ? msg() : msg, () => { S = JSON.parse(old); save(); flip(render); }); }

// ---------- Einstieg ----------
const welcome = () => `<div class="welcome">${LOGO}
  <div class="rail" aria-hidden="true">${[["coat","beige"],["tee","weiß"],["dress","grün"],["blazer","navy"],["shirt","hellblau"],["sweater","salbei"]].map((g, i) => `<span style="--i:${i}">${garment(...g)}</span>`).join("")}</div>
  <h1>Voller Schrank, aber nichts zum Anziehen?</h1>
  <p>Du hast schon alles, was du brauchst. Lass es uns entfalten.</p>
  <button class="btn main" data-a="start">Schrank anlegen</button>
  <button class="btn" data-a="demos">Mit Beispielschrank testen</button>
  <button class="link" style="justify-content:center" data-a="backup">Sicherung laden</button></div>`;
const demoBtns = () => `<div class="stack"><p>Fertig gefüllte Schränke zum Ausprobieren. ${S.items.length ? "<b>Dein jetziger Schrank wird dabei ersetzt.</b>" : ""}</p>
  <button class="btn" data-a="demo" data-v="johanna">Johanna, Studentin in Berlin</button><button class="btn" data-a="demo" data-v="lennard">Lennard, Projektmanager in Köln</button></div>`;
const profileForm = first => `<form data-f="profile" class="stack" style="gap:18px">
  <label class="field">Vorname<input name="name" autocomplete="given-name" maxlength="30" value="${esc(S.profile.name)}"></label>
  <label class="field">Ort für das Wetter<input name="city" autocomplete="address-level2" maxlength="60" value="${esc(S.profile.city)}"><small>Der Ort geht an den Wetterdienst Open-Meteo. Alles andere bleibt auf diesem Gerät.</small></label>
  <label class="field">Dein Stil<select name="style">${opts(STYLES, S.profile.style)}</select></label>
  ${first ? "" : `<label class="field">Kleidung für<select name="gender">${opts(GENDERS, S.profile.gender || "alle")}</select></label>`}
  <p class="err" role="alert" hidden></p><button class="btn main">${first ? "Weiter zum Wischen" : "Speichern"}</button></form>`;
function loadDemo(k) {
  const d = DEMOS[k], t = today();
  S = {...fresh(), sound:S.sound, drunter:S.drunter, wash:S.wash, look:S.look, regal:S.regal, bild:S.bild, theme:S.theme, fotoGez:S.fotoGez, stuhl:S.stuhl, cal:S.cal && !S.cal.demo ? S.cal : {demo:true, events:DEMO_CAL[k].map(([n, time, title]) => ({date:addDays(t, n), time, title}))}, ready:true, profile:{...d.profile}, occ:d.occ, items:d.items.map(([type, color, ago, wears], i) => ({id:"d" + i, type, color, wears, used:ago < 30 && WASH[type] ? wears % (WASH[type] + 1) : 0, last:addDays(t, -ago), added:addDays(t, -400)}))};
  U.sim = null; U.day = 0; U.cat = "alle"; save(); loadWeather(); go("heute");
}

// ---------- Teile hinzufügen ----------
const addItem = o => { const i = {id:uid(), added:today(), last:null, wears:0, ...o}; S.items.push(i); return i; };
function addSheet() {
  sheet("Teile hinzufügen", `<div>${[["swipe","tee","weiß","Basics wischen","Schnellster Weg, ganz ohne Fotos"],["scan","blazer","navy","Produktpass scannen","QR-Code am Etikett, alle Infos sofort da"],["photo","dress","terrakotta","Foto aufnehmen","Für Einzelstücke, Hintergrund wird entfernt"],["entwurf","sweatshirt","navy","Selbst gestalten","Kleidung, Taschen, Mützen, Caps und Schals"]].map(([a, t, c, n, d]) => `<button class="li" data-a="${a}"><span class="th">${a === "entwurf" ? `<img class="gar" src="${entwurfSvg(EWBEISPIEL, c)}" alt="">` : garment(t, c)}</span><span class="tx"><h3>${n}</h3><span class="mut sm">${d}</span></span></button>`).join("")}</div>`);
}
let sw = null;
const allCols = first => [...new Set([...first, ...Object.keys(COLORS)])];
const swatches = (act, cols, on) => `<div class="sw${cols.length > 6 ? " all" : ""}" role="group" aria-label="Farben, mehrere möglich">${cols.map(k => `<button type="button" data-a="${act}" data-v="${k}" aria-pressed="${on.includes(k)}" aria-label="${k}"><i style="background:${COLORS[k].x}"></i></button>`).join("")}</div>`;
function swipe(first) {
  sw = {n:0, first, log:[], cols:null, deck:deckFor(S.profile.gender)};
  sheet("Hast du das?", `<div id="sw" style="flex:1;display:flex;flex-direction:column;min-height:0"></div>`, {full:true, onClose() { sw = null; if (S.items.length) S.ready = true; save(); render(); }});
  drawCard();
}
function drawCard() {
  const el = $("#sw"), c = sw.deck[sw.n], g = GENDERS[S.profile.gender] ? S.profile.gender : "alle";
  if (!c) {
    const n = S.items.length;
    el.innerHTML = `<div class="stack" style="margin:auto 0;text-align:center"><h1>${n} ${n === 1 ? "Teil hängt" : "Teile hängen"} im Schrank</h1><p>Daraus ergeben sich ${countCombos(S.items)} stimmige Kombinationen.</p><button class="btn main" data-a="swdone">Outfit für heute zeigen</button></div>`; return;
  }
  if (!sw.cols) sw.cols = [c[1][0]];
  const nx = sw.deck[sw.n + 1], top = sw.all && el.querySelector(".sw.all")?.scrollTop;
  el.innerHTML = `<div class="tools" role="group" aria-label="Für wen?">${Object.entries(GENDERS).map(([k, t]) => `<button type="button" class="chip" data-a="swg" data-v="${k}" aria-pressed="${k === g}">${t}</button>`).join("")}</div><p class="mut sm" style="margin-top:8px">${sw.n + 1} von ${sw.deck.length}. Marke und Alter sind egal.</p>
  <div class="deck">${nx ? `<div class="card next"></div>` : ""}<div class="card cur"><span class="stamp y">Hab ich</span><span class="stamp n">Hab ich nicht</span><div class="art">${garment(c[0], sw.cols[sw.cols.length - 1] || c[1][0])}</div><h1>${cardName(c[0], g)}</h1>
  ${swatches("swcol", sw.all ? allCols(c[1]) : c[1], sw.cols)}${sw.all ? "" : `<button class="link more" data-a="swall">Mehr Farben</button>`}<p class="sm mut">${sw.cols.join(", ")}</p></div></div>
  <div class="row"><button class="btn" data-a="swno">Hab ich nicht</button><button class="btn main" data-a="swyes">Hab ich</button></div>
  <div class="row" style="justify-content:space-between"><button class="link" data-a="swundo"${sw.n ? "" : " style=visibility:hidden"}>Zurück</button><button class="link" data-a="swdone">Fertig</button></div>`;
  if (top) el.querySelector(".sw.all").scrollTop = top;
  drag(el.querySelector(".cur"));
}
// Karte klebt am Finger, Tempo zählt mit, und auch im Flug lässt sie sich wieder greifen
function drag(card) {
  const m = {x:0, y:0, sp:null, fly:null, card}; sw.m = m; let g = null, t;
  m.show = () => { card.style.transform = `translate(${m.x}px,${m.y}px) rotate(${m.x / 22}deg)`; card.querySelector(".y").style.opacity = Math.max(0, Math.min(1, m.x / 80)); card.querySelector(".n").style.opacity = Math.max(0, Math.min(1, -m.x / 80)); };
  card.onpointerdown = e => { if (e.target.closest("button,.sw.all")) return; if (m.sp) m.sp.stop(); m.fly = null; g = [e.clientX - m.x, e.clientY - m.y]; t = speed(); t.add(m.x); card.setPointerCapture(e.pointerId); card.classList.add("drag"); };
  card.onpointermove = e => { if (g) { m.x = e.clientX - g[0]; m.y = e.clientY - g[1]; t.add(m.x); m.show(); } };
  card.onpointerup = card.onpointercancel = e => {
    if (!g) return; g = null; card.classList.remove("drag"); const v = t.get(), aim = m.x + v * .2;
    if (e.type === "pointerup" && Math.abs(aim) > 100 && aim * (m.x || aim) > 0) return decide(aim > 0, v);
    const y0 = m.y, x0 = m.x || 1; if (calm()) { m.x = m.y = 0; m.show(); } else m.sp = spring(m.x, 0, v, x => { m.x = x; m.y = y0 * x / x0; m.show(); }, null, 300, 24);
  };
}
function decide(yes, v = 0) {
  if (!sw || !sw.deck[sw.n]) return; if (sw.m.fly) sw.m.fly();
  const s = sw, m = s.m; if (!s.deck[s.n]) return; let over = false;
  const land = () => { if (over || sw !== s || m.fly !== land) return; over = true; if (m.sp) m.sp.stop(); commit(yes); };
  m.fly = land; buzz(10);
  if (m.sp) m.sp.stop();
  if (calm()) return land();
  const w = m.card.offsetWidth * 1.25;
  m.sp = spring(m.x, yes ? w * 1.3 : -w * 1.3, v, x => { m.x = x; m.show(); if (Math.abs(x) > w) land(); }, land, 170, 22);
}
function commit(yes) {
  const c = sw.deck[sw.n], ids = [];
  if (yes) for (const color of sw.cols.length ? sw.cols : [c[1][0]]) if (!S.items.some(i => i.type === c[0] && i.color === color && !i.name)) ids.push(addItem({type:c[0], color}).id);
  sw.log.push(ids); save(); sw.n++; sw.cols = null; sw.all = false;
  const f = document.activeElement?.closest("#sw") && document.activeElement.dataset.a; drawCard(); if (f) $(`#sw [data-a="${f}"]`)?.focus();
}

// Produktpass
let stream = null, scanOn = false;
// Licht an der Kamera, nur wenn das Gerät es im Browser anbietet. Manche melden das erst kurz nach dem Start.
async function blitz(vid) {
  const st = stream, t = st?.getVideoTracks()[0]; vid.parentNode.querySelector(".blitz")?.remove();
  for (let n = 0; n < 6 && t && stream === st && vid.isConnected; n++) {
    let geht = false; try { geht = !!t.getCapabilities?.().torch; } catch (e) {}
    if (geht) { const b = document.createElement("button"); b.type = "button"; b.className = "icon blitz"; b.dataset.a = "blitz"; b.setAttribute("aria-label", "Blitz"); b.setAttribute("aria-pressed", "false"); b.innerHTML = ico("blitz"); vid.parentNode.append(b); return; }
    await new Promise(r => setTimeout(r, 300));
  }
}
const stopCam = () => { scanOn = false; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
const loadJsQR = () => window.jsQR ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "vendor/jsQR.js"; s.onload = ok; s.onerror = no; document.head.append(s); });
async function scan() {
  sheet("Produktpass scannen", `<div class="stack"><div class="cam"><video playsinline muted></video><div id="cammsg"><p>Die Kamera liest nur den QR-Code. Es wird nichts gespeichert oder verschickt.</p><button class="btn main" data-a="camon">Kamera starten</button></div></div>
  <p class="sm">Halte den QR-Code vom Etikett in den Rahmen. Demo-Codes findest du auf der <a href="etiketten.html" target="_blank" rel="noopener">Etiketten-Seite</a>.</p>
  <h3>Oder ein Demo-Etikett nehmen</h3><div class="grid" style="margin:0;grid-template-columns:repeat(4,1fr)">${Object.entries(DPP).map(([k, d]) => `<button class="it" data-a="dpp" data-v="${k}"><span class="th">${garment(d.type, d.color)}</span><span class="nm">${d.name}</span></button>`).join("")}</div></div>`, {onClose:stopCam});
  // Schon erlaubt? Dann ohne Zwischenschritt starten
  try { const p = await navigator.permissions.query({name:"camera"}); if (p.state === "granted" && $("#cammsg")) camOn(); } catch (e) {}
}
async function camOn() {
  if (S.sound) wach();
  const vid = $("#over video"), msg = t => { const m = $("#cammsg"); if (m) { m.innerHTML = t ? `<p>${esc(t)}</p>` : ""; m.hidden = !t; } };
  if (!vid || scanOn) return; scanOn = true; msg("Kamera wird gestartet");
  try {
    await loadJsQR();
    const st = await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});
    if (!scanOn || !vid.isConnected) { st.getTracks().forEach(t => t.stop()); return; }
    stream = st; vid.srcObject = st; await vid.play(); msg(""); blitz(vid);
  } catch (e) { scanOn = false; msg(e && e.name === "NotAllowedError" ? "Die Kamera ist gesperrt. Erlaube sie in den Browser-Einstellungen oder nimm unten ein Demo-Etikett." : "Keine Kamera verfügbar. Nimm unten ein Demo-Etikett."); return; }
  const cv = document.createElement("canvas"), cx = cv.getContext("2d", {willReadFrequently:true});
  (function tick() {
    if (!scanOn || !vid.isConnected) return;
    if (vid.videoWidth) {
      const k = Math.min(1, 640 / vid.videoWidth); cv.width = vid.videoWidth * k; cv.height = vid.videoHeight * k; cx.drawImage(vid, 0, 0, cv.width, cv.height);
      const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, {inversionAttempts:"dontInvert"});
      if (r) { const id = dppId(r.data); if (id) { buzz(40); return showDpp(id); } msg("Dieser Code ist kein Demo-Produktpass."); }
    }
    setTimeout(tick, 160);
  })();
}
const dppId = t => { const m = /[?&]dpp=([a-z]+)/.exec(t); return m && Object.hasOwn(DPP, m[1]) ? m[1] : null; };
const factsHtml = d => `<dl class="facts">${[["Marke","brand"],["Material","material"],["Herkunft","origin"],["Pflege","care"],["Umwelt","impact"]].filter(f => d[f[1]]).map(f => `<dt>${f[0]}</dt><dd>${esc(d[f[1]])}</dd>`).join("")}</dl>`;
function showDpp(id) {
  if (S.sound) pling();
  const d = DPP[id];
  sheet(d.name, `<div class="stack" style="gap:18px"><div class="hero unf">${garment(d.type, d.color)}</div>${factsHtml(d)}<p class="sm mut">Beispieldaten. Marke und Angaben sind erfunden.</p><button class="btn main stick" data-a="dppadd" data-v="${id}">In meinen Schrank</button></div>`);
}

// Foto: Freistellen direkt auf dem Gerät
let ph = null;
// back = Rückseite eines vorhandenen Teils (Feld back), sonst das Hauptfoto (Feld photo)
function photo(target, sell, back) {
  const me = {target:target || null, sell, back:!!back, tol:38, cut:true, auto:true, picks:[], rubs:[], hist:[], tool:"farbe", pen:32, own:false};
  sheet(back ? "Rückseite aufnehmen" : "Foto aufnehmen", `<div class="stack" id="ph"><p>${back === "neu" ? "Die Vorderseite ist gespeichert. " : ""}${back ? "Dreh dein Teil um. " : ""}Leg das Teil flach auf einen ruhigen, einfarbigen Untergrund. Den Hintergrund entfernen wir direkt auf deinem Gerät.</p>
  <label class="btn main">Kamera öffnen<input type="file" accept="image/*" capture="environment" data-c="file" style="position:absolute;opacity:0;width:1px;height:1px"></label>
  <label class="btn">Aus Fotos wählen<input type="file" accept="image/*" data-c="file" style="position:absolute;opacity:0;width:1px;height:1px"></label><p class="err" role="alert" hidden></p></div>`, {onClose() { ph = pf = null; }}); ph = me;
}
// Größer nur dort, wo der Browser platzsparendes WebP schreiben kann (Safari nicht)
const PHOTO_MAX = document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp") ? 640 : 420;
async function gotFile(f) {
  const img = new Image(), url = URL.createObjectURL(f);
  try { img.src = url; await img.decode(); } catch (e) { const er = $("#ph .err"); if (er) { er.textContent = "Dieses Bild lässt sich nicht öffnen. Versuche ein anderes Foto."; er.hidden = false; } return; } finally { URL.revokeObjectURL(url); }
  if (!ph) return;
  // Größer als das fertige Foto, damit ein enger Ausschnitt scharf bleibt
  const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = ph.full = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
  c.getContext("2d", {willReadFrequently:true}).drawImage(img, 0, 0, c.width, c.height);
  ph.crop = {l:0, t:0, r:1, b:1}; cropStep();
}
// Viertel nach rechts. Rahmen, Farbstellen und Radierstriche drehen mit, auch im gemerkten Verlauf.
function turnPhoto() {
  const f = ph.full, W = f.width, H = f.height, n = document.createElement("canvas"), x = n.getContext("2d", {willReadFrequently:true}), c = ph.crop;
  n.width = H; n.height = W; x.translate(H, 0); x.rotate(Math.PI / 2); x.drawImage(f, 0, 0); ph.full = n; ph.crop = {l:1 - c.b, t:c.l, r:1 - c.t, b:c.r};
  for (const s of [ph, ...ph.hist]) { s.picks = s.picks.map(p => ({...p, x:1 - p.y, y:p.x})); s.rubs = s.rubs.map(r => ({d:r.d * W / H, p:r.p.map(([u, v]) => [1 - v, u])})); }
}
// Schritt 1: Rahmen ziehen. Werte sind Anteile des ganzen Fotos.
function cropStep() {
  $("#ph").innerHTML = `<p>${ph.mu ? ph.mu.art === "muster" ? "Zieh den Rahmen auf eine glatte Stelle, wo das Muster gut zu sehen ist." : "Zieh den Rahmen eng um den Aufdruck, ohne Hintergrund." : "Zieh den Rahmen eng um dein Teil."}</p><div class="hero cropper"><div class="crop"><div class="fr"><button type="button" aria-label="Ecke oben links, mit Pfeiltasten verschieben"></button><button type="button" aria-label="Ecke unten rechts, mit Pfeiltasten verschieben"></button><i></i><i></i></div></div></div><div class="row"><button class="btn" data-a="phturn">${ico("turn")}Drehen</button><button class="btn main" data-a="phcut">Weiter</button></div>`;
  const box = $("#ph .crop"), fr = box.firstChild, c = ph.crop, clamp = (v, a, b) => Math.min(b, Math.max(a, v)); box.prepend(ph.full);
  const size = () => { const r = box.getBoundingClientRect(); return {r, mx:Math.min(1, 56 / r.width), my:Math.min(1, 56 / r.height)}; };
  const show = () => { fr.style.cssText = `left:${c.l * 100}%;top:${c.t * 100}%;right:${(1 - c.r) * 100}%;bottom:${(1 - c.b) * 100}%`; };
  const set = (k, v, m) => { c[k] = k === "l" || k === "t" ? clamp(v, 0, c[k === "l" ? "r" : "b"] - m) : clamp(v, c[k === "r" ? "l" : "t"] + m, 1); };
  let g = null; show();
  box.onpointerdown = e => {
    if (g || e.button) return; const {r, mx, my} = size(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, nx = 28 / r.width, ny = 28 / r.height;
    const side = (v, a, b, n) => Math.min(Math.abs(v - a), Math.abs(v - b)) > n ? 0 : Math.abs(v - a) < Math.abs(v - b) ? 1 : 2;
    const sx = side(x, c.l, c.r, nx), sy = side(y, c.t, c.b, ny), inX = x > c.l - nx && x < c.r + nx, inY = y > c.t - ny && y < c.b + ny;
    if (!inX || !inY) return;
    g = {id:e.pointerId, x, y, r, mx, my, h:["", "l", "r"][sx], v:["", "t", "b"][sy], o:{...c}}; box.setPointerCapture(e.pointerId); e.preventDefault();
  };
  box.onpointermove = e => {
    if (!g || e.pointerId !== g.id) return; const dx = (e.clientX - g.r.left) / g.r.width - g.x, dy = (e.clientY - g.r.top) / g.r.height - g.y, o = g.o;
    if (g.h) set(g.h, o[g.h] + dx, g.mx); if (g.v) set(g.v, o[g.v] + dy, g.my);
    if (!g.h && !g.v) { const x = clamp(dx, -o.l, 1 - o.r), y = clamp(dy, -o.t, 1 - o.b); c.l = o.l + x; c.r = o.r + x; c.t = o.t + y; c.b = o.b + y; }
    show();
  };
  box.onpointerup = box.onpointercancel = e => { if (g && e.pointerId === g.id) g = null; };
  fr.querySelectorAll("button").forEach((b, n) => { b.onkeydown = e => { const d = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[e.key]; if (!d) return; e.preventDefault(); const {mx, my} = size(); if (d[0]) set("lr"[n], c["lr"[n]] + d[0] * .02, mx); if (d[1]) set("tb"[n], c["tb"[n]] + d[1] * .02, my); show(); }; });
}
// Schritt 2: Freistellen. Tippen im Foto wählt weitere Hintergrundfarben.
function cutStep() {
  const f = ph.full, c = ph.crop, X = Math.round(c.l * f.width), Y = Math.round(c.t * f.height), W = Math.max(1, Math.round((c.r - c.l) * f.width)), H = Math.max(1, Math.round((c.b - c.t) * f.height));
  const k = Math.min(1, PHOTO_MAX / Math.max(W, H)), v = document.createElement("canvas"), x = v.getContext("2d", {willReadFrequently:true});
  v.width = Math.max(1, Math.round(W * k)); v.height = Math.max(1, Math.round(H * k)); x.imageSmoothingQuality = "high"; x.drawImage(f, X, Y, W, H, 0, 0, v.width, v.height);
  ph.src = x.getImageData(0, 0, v.width, v.height); ph.at = {X, Y, W, H};
  const t = ph.target && byId(ph.target), o = ph.form || {};
  $("#ph").innerHTML = `<div class="hero checker cropper"><div class="cutbox"><canvas id="phimg" role="img" aria-label="Vorschau deines Fotos"></canvas><i id="phring" hidden></i></div></div>
  <div class="tools" id="phtools"${ph.cut ? "" : " hidden"}><button type="button" class="chip" data-a="phtool" data-v="farbe">Farbe antippen</button><button type="button" class="chip" data-a="phtool" data-v="rub">Radierer</button><button type="button" class="icon" data-a="phundo" aria-label="Rückgängig">${ico("undo")}</button></div>
  <div class="row"><button class="btn" data-a="phcrop">Zuschneiden</button><div class="zoom" role="group" aria-label="Zoom"><button type="button" data-a="phzoom" data-v="0.667" aria-label="Verkleinern"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg></button><button type="button" id="phz" data-a="phzoom" data-v="0"></button><button type="button" data-a="phzoom" data-v="1.5" aria-label="Vergrößern"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg></button></div></div>
  <label class="chk"><input class="tgl" type="checkbox" role="switch" data-c="cut"${ph.cut ? " checked" : ""}><span>Hintergrund entfernen</span></label>
  <div id="phbg" class="stack"${ph.cut ? "" : " hidden"}><p class="sm mut" id="phtip" role="status"></p><label class="field" data-for="farbe">Stärke<input type="range" min="10" max="110" value="${ph.tol}" data-c="tol"></label><div data-for="farbe"><h3>Hintergrundfarben</h3><div class="bgs" id="phcols"></div></div>
  <label class="field" data-for="rub">Größe<input type="range" min="8" max="90" value="${ph.pen}" data-c="pen"></label></div>
  ${ph.sell ? "" : `<div class="phgez">${gezeichnet() ? `<h3>So hängt es im Schrank</h3>` : `<label class="chk"><input class="tgl" type="checkbox" role="switch" data-c="phgez"${S.fotoGez ? " checked" : ""}><span>Als Zeichnung in den Schrank</span></label>`}<div class="hero" id="phab" hidden><img alt="Zeichnung aus deinem Foto" hidden></div><p class="sm mut" id="phabt" role="status" hidden></p></div>`}
  ${t ? `<button class="btn main" data-a="phsave">Foto übernehmen</button><p class="err" role="alert" hidden></p>` : `<form data-f="photo" class="stack"><label class="field">Name<input name="name" maxlength="40" placeholder="z. B. Omas Seidenbluse" value="${esc(o.name)}"></label><div class="two">${pickField("type", "Art", o.type || "tee")}${pickField("color", "Farbe", o.color || "grau")}<div class="plist" id="plist" role="listbox" hidden></div></div><button class="btn main">In meinen Schrank</button><button class="btn" value="back">Speichern und Rückseite aufnehmen</button><p class="err" role="alert" hidden></p></form>`}`;
  $("#phimg").onclick = pickBg; rubTool(); drawCut(); zoomTool();
}
const TIPS = {farbe:"Tippe im Foto auf alles, was noch weg soll. Mit zwei Fingern zoomst du.", rub:"Wische im Foto über alles, was weg soll. Mit zwei Fingern zoomst und verschiebst du."};
// Vor jeder Änderung den Stand merken, der Pfeil holt ihn zurück
const phMark = () => { ph.hist.push({picks:[...ph.picks], rubs:[...ph.rubs], auto:ph.auto, tol:ph.tol}); if (ph.hist.length > 100) ph.hist.shift(); };
// Radierer: Striche als Anteile des ganzen Fotos, damit sie einen neuen Zuschnitt überstehen
function strokes(x, l, w, h) {
  const a = ph.at, f = ph.full; x.lineCap = x.lineJoin = "round";
  for (const s of l) { x.lineWidth = Math.max(1, s.d * f.width / a.W * w); x.beginPath(); s.p.forEach(([u, v], i) => { const X = (u * f.width - a.X) / a.W * w, Y = (v * f.height - a.Y) / a.H * h; if (!i) { x.moveTo(X, Y); x.lineTo(X + .01, Y); } else x.lineTo(X, Y); }); x.stroke(); }
}
function rubTool() {
  const v = $("#phimg"), ring = $("#phring"); let g = null, r, br;
  const pt = e => [(ph.at.X + (e.clientX - r.left) / r.width * ph.at.W) / ph.full.width, (ph.at.Y + (e.clientY - r.top) / r.height * ph.at.H) / ph.full.height];
  const draw = (e, from = 0) => { const x = v.getContext("2d"); x.globalCompositeOperation = "destination-out"; strokes(x, [{d:g.s.d, p:g.s.p.slice(from)}], v.width, v.height); x.globalCompositeOperation = "source-over"; ring.style.cssText = `width:${ph.pen}px;height:${ph.pen}px;left:${e.clientX - br.left}px;top:${e.clientY - br.top}px`; ring.hidden = false; };
  v.onpointerdown = e => { if (ph.tool !== "rub" || !ph.cut || g || e.button) return; e.preventDefault(); r = v.getBoundingClientRect(); br = v.parentNode.getBoundingClientRect(); v.setPointerCapture(e.pointerId); g = {id:e.pointerId, x:e.clientX, y:e.clientY, far:0, s:{d:ph.pen / r.width * ph.at.W / ph.full.width, p:[pt(e)]}}; draw(e); };
  v.onpointermove = e => { if (!g || e.pointerId !== g.id) return; g.far = Math.max(g.far, Math.hypot(e.clientX - g.x, e.clientY - g.y)); const n = g.s.p.length, l = e.getCoalescedEvents?.() || []; for (const c of l.length ? l : [e]) g.s.p.push(pt(c)); draw(e, n - 1); };
  v.onpointerup = v.onpointercancel = e => { if (!g || e.pointerId !== g.id) return; ring.hidden = true; phMark(); ph.rubs.push(g.s); g = null; drawCut(); };
  // Zweiter Finger: ein gerade begonnener Strich wird verworfen, ein langer zu Ende geführt (dann kein Zoom)
  ph.busy = () => { if (!g) return false; if (g.far > 24) return true; g = null; ring.hidden = true; v.getContext("2d").putImageData(ph.out, 0, 0); return false; };
}
// Zoom: zwei Finger, Strg + Mausrad oder die Knöpfe. x, y = linke obere Fotoecke im Rahmen h.
// Farbwahl und Radierer messen am sichtbaren Foto, sie treffen deshalb auch vergrößert genau.
function zoomTool() {
  const v = $("#phimg"), box = v.parentNode, h = box.parentNode, out = $("#phz"), Z = 6; let z = 1, x = 0, y = 0, g = null, hot = false;
  const fit = (p, L, W) => W <= L ? (L - W) / 2 : Math.min(16, Math.max(L - W - 16, p));
  const set = (nz, nx, ny) => {
    z = Math.min(Z, Math.max(1, nz)); if (z < 1.02) z = 1; x = fit(nx, h.clientWidth, v.offsetWidth * z); y = fit(ny, h.clientHeight, v.offsetHeight * z);
    v.style.transform = z === 1 ? "" : `translate(${x - box.offsetLeft}px,${y - box.offsetTop}px) scale(${z})`; h.classList.toggle("zoomed", z > 1);
    const pc = Math.round(z * 100) + " %"; out.textContent = pc; out.setAttribute("aria-label", `Zoom ${pc}, ganzes Foto zeigen`); out.disabled = z === 1; out.previousSibling.disabled = z === 1; out.nextSibling.disabled = z === Z;
  };
  const at = (nz, px, py) => { nz = Math.min(Z, Math.max(1, nz)); set(nz, px - (px - x) / z * nz, py - (py - y) / z * nz); };
  const mid = l => { const r = h.getBoundingClientRect(), n = l.length; return {n, x:l.reduce((a, t) => a + t.clientX, 0) / n - r.left, y:l.reduce((a, t) => a + t.clientY, 0) / n - r.top, d:n > 1 ? Math.max(20, Math.hypot(l[0].clientX - l[1].clientX, l[0].clientY - l[1].clientY)) : 1}; };
  const pan = () => z > 1 && (ph.tool === "farbe" || !ph.cut), mine = e => [...e.touches].filter(t => h.contains(t.target)).slice(0, 2);
  const start = l => { g = mid(l); g.x0 = g.x; g.y0 = g.y; g.z0 = z; g.d0 = g.d; g.u = (g.x - x) / z; g.v = (g.y - y) / z; h.classList.remove("soft"); };
  const move = l => { const m = mid(l); if (m.n > 1 || Math.hypot(m.x - g.x0, m.y - g.y0) > 6) ph.moved = true; if (m.n > 1) { const nz = Math.min(Z, Math.max(1, g.z0 * m.d / g.d0)); set(nz, m.x - g.u * nz, m.y - g.v * nz); } else if (ph.moved) set(z, x + m.x - g.x, y + m.y - g.y); Object.assign(g, m); };
  set(1, 0, 0);
  h.addEventListener("touchstart", e => {
    const l = mine(e); if (l.length < 2) { if (e.touches.length === 1) { ph.moved = hot = false; g = null; } if (pan()) start(l); return; }
    if (ph.busy()) return; e.preventDefault(); hot = ph.moved = true; start(l);
  }, {passive:false});
  h.addEventListener("touchmove", e => {
    if (!g && !hot) return; e.stopPropagation(); if (e.cancelable) e.preventDefault(); const l = mine(e);
    if (g && l.length === g.n && (l.length > 1 || pan() || hot)) move(l);
  }, {passive:false});
  const end = e => { const l = mine(e); if (hot && l.length) start(l); else g = null; };
  h.addEventListener("touchend", end); h.addEventListener("touchcancel", end);
  h.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") { ph.moved = false; if (!e.button && pan()) { e.preventDefault(); start([e]); e.target.setPointerCapture(e.pointerId); } } });
  h.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && g) move([e]); });
  const up = e => { if (e.pointerType === "mouse" && g) { g = null; } };
  h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up);
  h.addEventListener("wheel", e => { if (!e.ctrlKey) return; e.preventDefault(); h.classList.remove("soft"); const m = mid([e]); at(z * Math.exp(-e.deltaY / 200), m.x, m.y); }, {passive:false});
  h.addEventListener("gesturestart", e => e.preventDefault());
  ph.zoom = f => { h.classList.add("soft"); f ? at(z * f, h.clientWidth / 2, h.clientHeight / 2) : set(1, 0, 0); };
}
// Zeichnung aus dem freigestellten Foto, gerechnet kurz nach der letzten Änderung. Das Foto selbst bleibt gespeichert.
const phAlsGez = () => !gezeichnet() && !ph.sell && S.fotoGez;
function phZeichnen() {
  const me = ph, h = $("#phab"), t = $("#phabt"); if (!h) return; clearTimeout(me.gt); const nr = me.gn = (me.gn || 0) + 1, an = gezeichnet() || S.fotoGez; h.hidden = t.hidden = !an || !me.box; if (h.hidden) return;
  const im = h.querySelector("img"), da = () => ph === me && me.gn === nr && im.isConnected; h.classList.add("wart"); t.textContent = "Deine Zeichnung entsteht …";
  me.gt = setTimeout(async () => {
    let url = ""; try { if (da()) url = (await abzeichnen(phBild())).toDataURL("image/webp", .9); } catch (e) {} if (!da()) return;
    h.classList.remove("wart"); h.classList.toggle("dunkel", isLight(me.farbe)); im.hidden = !url; if (url) im.src = url; h.hidden = !url; t.textContent = url ? "Dein Foto bleibt gespeichert." : "Daraus lässt sich keine Zeichnung machen.";
  }, 350);
}
function drawCut(tip) {
  const color = process(), er = $("#ph .err"); $("#ph .checker").classList.toggle("dunkel", isLight(color)); if (!ph.own) setPick("color", color); if (er) er.hidden = true;
  $("#phtip").textContent = tip || TIPS[ph.tool];
  $("#phimg").classList.toggle("rub", ph.tool === "rub" && ph.cut); $("#phtools [data-a=phundo]").disabled = !ph.hist.length;
  document.querySelectorAll("#phtools .chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === ph.tool)); document.querySelectorAll("#phbg [data-for]").forEach(x => { x.hidden = x.dataset.for !== ph.tool; });
  const l = [...(ph.auto ? [["auto", ph.med]] : []), ...ph.picks.map((p, i) => [i, p.c])];
  ph.farbe = color; phZeichnen();
  $("#phcols").innerHTML = l.map(([k, c], i) => `<button type="button" data-a="phuncol" data-v="${k}" aria-label="Hintergrundfarbe ${i + 1} wieder zeigen"><i style="background:rgb(${c.map(Math.round)})"></i>${ico("x")}</button>`).join("");
}
// Art und Farbe: Feld mit Suche. Der Wert steht im versteckten Feld, die Liste klappt darunter auf.
const PICK = {
  type:{all:() => Object.keys(TYPES), n:k => TYPES[k].n, more:k => `${WORDS[k]} ${CATS[TYPES[k].c]}`},
  color:{all:() => Object.keys(COLORS), n:k => k, more:k => COLORS[k].s || ""}
};
let pf = null;
const pickField = (k, label, v) => `<label class="field">${label}<input id="pk-${k}" data-c="pick" data-k="${k}" value="${esc(PICK[k].n(v))}" role="combobox" aria-expanded="false" aria-controls="plist" aria-autocomplete="list" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><input type="hidden" name="${k}" value="${esc(v)}"></label>`;
function setPick(k, v) { const f = $(`#ph [name=${k}]`); if (!f) return; f.value = v; if (!pf || pf.k !== k) $("#pk-" + k).value = PICK[k].n(v); }
function openPick(el) {
  if (pf && pf.el === el) return; if (pf) closePick();
  pf = {el, k:el.dataset.k, i:-1, l:[]}; el.setAttribute("aria-expanded", "true"); el.value = ""; el.placeholder = PICK[pf.k].n($(`#ph [name=${pf.k}]`).value);
  drawPick(); el.closest(".field").scrollIntoView({block:"start", behavior:calm() ? "auto" : "smooth"});
}
function drawPick() {
  const P = PICK[pf.k], now = $(`#ph [name=${pf.k}]`).value, w = plain(pf.el.value).split(/[\s,]+/).filter(Boolean), box = $("#plist");
  const rank = k => !w.length ? 0 : plain(P.n(k)).startsWith(w[0]) ? 0 : plain(P.n(k)).includes(w[0]) ? 1 : 2;
  pf.l = P.all().filter(k => { const h = plain(P.n(k) + " " + P.more(k)); return w.every(x => h.includes(x)); }).sort((a, b) => rank(a) - rank(b));
  pf.i = w.length ? (pf.l.length ? 0 : -1) : pf.l.indexOf(now); box.hidden = false; box.setAttribute("aria-label", pf.k === "type" ? "Art" : "Farbe");
  box.innerHTML = pf.l.map((k, i) => `<button type="button" role="option" tabindex="-1" id="po-${i}" data-a="pick" data-v="${esc(k)}" aria-selected="${k === now}">${pf.k === "color" ? `<i style="background:${COLORS[k].x}"></i>` : ""}<span>${esc(P.n(k))}</span>${k === now ? '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : ""}</button>`).join("") || `<p class="mut sm" role="status">Nichts gefunden für „${esc(pf.el.value.trim())}“.</p>`;
  markPick();
}
function markPick() {
  const box = $("#plist"); [...box.querySelectorAll("button")].forEach((b, i) => b.classList.toggle("on", i === pf.i));
  const b = $("#po-" + pf.i); if (b) { pf.el.setAttribute("aria-activedescendant", b.id); if (b.offsetTop < box.scrollTop || b.offsetTop + b.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = b.offsetTop - 60; } else pf.el.removeAttribute("aria-activedescendant");
}
function choosePick(v) { const {k, el} = pf; if (v) { $(`#ph [name=${k}]`).value = v; if (k === "color") ph.own = true; buzz(8); } closePick(); el.blur(); }
function closePick() {
  const {k, el} = pf; pf = null; const box = $("#plist"); if (!box || !el.isConnected) return;
  box.hidden = true; box.innerHTML = ""; el.setAttribute("aria-expanded", "false"); el.removeAttribute("aria-activedescendant"); el.placeholder = ""; el.value = PICK[k].n($(`#ph [name=${k}]`).value);
}
function pickBg(e) {
  if (!ph.cut || ph.tool !== "farbe" || ph.moved) return; const {width:w, height:h, data:s} = ph.src, r = $("#phimg").getBoundingClientRect();
  const x = Math.max(0, Math.min(w - 1, Math.floor((e.clientX - r.left) / r.width * w))), y = Math.max(0, Math.min(h - 1, Math.floor((e.clientY - r.top) / r.height * h)));
  if (!ph.out.data[(y * w + x) * 4 + 3]) { $("#phtip").textContent = "Hier ist schon alles entfernt. " + TIPS.farbe; return; }
  const near = []; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < h) near.push((Y * w + X) * 4); }
  const c = [0, 1, 2].map(n => near.map(p => s[p + n]).sort((a, b) => a - b)[near.length >> 1]), a = ph.at;
  phMark(); ph.picks.push({c, x:(a.X + (x + .5) / w * a.W) / ph.full.width, y:(a.Y + (y + .5) / h * a.H) / ph.full.height}); buzz(8);
  drawCut("Zu viel weg? Tippe unten auf die Farbe, dann kommt sie zurück."); const l = $("#phcols"); l.scrollTo({left:l.scrollWidth, behavior:calm() ? "auto" : "smooth"});
}
// Flutet vom Rand und von den angetippten Stellen aus alles, was einer Hintergrundfarbe ähnelt; gibt die Hauptfarbe des Teils zurück
function process() {
  const {width:w, height:h, data:s} = ph.src, out = new Uint8ClampedArray(s), bg = new Uint8Array(w * h), q = [];
  const ref = [], step = Math.max(1, Math.floor((w + h) / 40));
  for (let x = 0; x < w; x += step) ref.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y += step) ref.push(y * w, y * w + w - 1);
  ph.med = [0, 1, 2].map(c => ref.map(p => s[p * 4 + c]).sort((a, b) => a - b)[ref.length >> 1]);
  if (ph.cut) {
    const cols = [...(ph.auto ? [ph.med] : []), ...ph.picks.map(p => p.c)], tt = ph.tol * ph.tol;
    const push = p => { if (bg[p]) return; const i = p * 4; for (const c of cols) if ((s[i] - c[0]) ** 2 + (s[i + 1] - c[1]) ** 2 + (s[i + 2] - c[2]) ** 2 < tt) { bg[p] = 1; q.push(p); return; } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    const a = ph.at; for (const p of ph.picks) { const x = Math.floor((p.x * ph.full.width - a.X) / a.W * w), y = Math.floor((p.y * ph.full.height - a.Y) / a.H * h); if (x >= 0 && y >= 0 && x < w && y < h) for (let d = -2; d <= 2; d++) for (let b = -2; b <= 2; b++) if (x + d >= 0 && x + d < w && y + b >= 0 && y + b < h) push((y + b) * w + x + d); }
    const spread = f => { while (q.length) { const p = q.pop(), x = p % w; if (x) f(p - 1); if (x < w - 1) f(p + 1); if (p >= w) f(p - w); if (p < w * (h - 1)) f(p + w); } };
    spread(push);
    if (ph.rubs.length) { const e = document.createElement("canvas"); e.width = w; e.height = h; const x = e.getContext("2d", {willReadFrequently:true}); strokes(x, ph.rubs, w, h); const d = x.getImageData(0, 0, w, h).data; for (let p = 0; p < w * h; p++) if (d[p * 4 + 3] > 127) bg[p] = 1; }
    // Krümel weg: Inseln unter 1 % des größten Stücks
    const id = new Int32Array(w * h), n = [0]; let k = 0; const mark = p => { if (!bg[p] && !id[p]) { id[p] = k; n[k]++; q.push(p); } };
    for (let p = 0; p < w * h; p++) if (!bg[p] && !id[p]) { k++; n.push(0); mark(p); spread(mark); }
    const min = n.reduce((a, b) => Math.max(a, b), 0) / 100; for (let p = 0; p < w * h; p++) if (!bg[p] && n[id[p]] < min) bg[p] = 1;
  }
  let x0 = w, y0 = h, x1 = -1, y1 = -1; const votes = {};
  for (let p = 0; p < w * h; p++) {
    if (bg[p]) { out[p * 4 + 3] = 0; continue; }
    const x = p % w, y = p / w | 0;
    if (ph.cut) { const e = (x && bg[p - 1] ? 1 : 0) + (x < w - 1 && bg[p + 1] ? 1 : 0) + (y && bg[p - w] ? 1 : 0) + (y < h - 1 && bg[p + w] ? 1 : 0); if (e > 2) { out[p * 4 + 3] = 0; continue; } if (e) out[p * 4 + 3] = 150; }
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    if (p % 7 === 0) { const n = nearest(s[p * 4], s[p * 4 + 1], s[p * 4 + 2]); votes[n] = (votes[n] || 0) + 1; }
  }
  ph.box = x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0 + 1, y1 - y0 + 1] : null; ph.out = new ImageData(out, w, h);
  const v = $("#phimg"); v.width = w; v.height = h; v.getContext("2d").putImageData(ph.out, 0, 0);
  return Object.entries(votes).sort((m, n) => n[1] - m[1])[0]?.[0] || "grau";
}
// Fertiges Foto, eng um das Teil geschnitten. null, wenn nichts übrig ist (mit Hinweis).
function phUrl() {
  if (!ph.box) { const er = $("#ph .err"); er.textContent = "Vom Teil ist nichts übrig. Verringere die Stärke oder hol eine Farbe zurück."; er.hidden = false; er.scrollIntoView({block:"nearest"}); return null; }
  return phBild();
}
function phBild() {
  const [x, y, w, h] = ph.box, b = document.createElement("canvas"); b.width = w; b.height = h; b.getContext("2d").drawImage($("#phimg"), -x, -y); return b.toDataURL("image/webp", .82);
}
function nearest(r, g, b) { let best = "grau", d = 1e9; for (const k in COLORS) { const n = parseInt(COLORS[k].x.slice(1), 16), e = (r - (n >> 16)) ** 2 + (g - (n >> 8 & 255)) ** 2 + (b - (n & 255)) ** 2; if (e < d) { d = e; best = k; } } return best; }

// ---------- Einzelnes Teil ----------
function itemSheet(id, from, side) {
  const i = byId(id); if (!i) return; side ??= vonHinten(i) ? "back" : "photo";
  sheet(itemName(i), `<div class="stack" style="gap:18px"><div class="hero"${hatRueck(i) ? ` data-a="wenden"` : ""}>${side === "back" && hatRueck(i) ? i.back ? foto({photo:i.back, color:i.color}) : bild(i, true) : foto(i)}${i.photo ? `<button type="button" class="icon turn"${side === "back" && !i.back ? " hidden" : ""} data-a="imgturn" data-id="${i.id}" aria-label="Foto drehen">${ico("turn")}</button>` : ""}<button type="button" class="icon lp" data-a="gross" data-id="${i.id}" aria-label="Groß ansehen">${ico("lupe")}</button></div>
  ${hatRueck(i) ? `<div class="tools" id="sides" role="group" aria-label="Ansicht"><button type="button" class="chip" data-a="side" data-v="photo" data-id="${i.id}" aria-pressed="${side !== "back"}">Vorderseite</button><button type="button" class="chip" data-a="side" data-v="back" data-id="${i.id}" aria-pressed="${side === "back"}">Rückseite</button></div><label class="chk"><input class="tgl" type="checkbox" role="switch" data-c="rueck" data-id="${i.id}"${vonHinten(i) ? " checked" : ""}><span>Im Schrank von hinten zeigen</span></label>` : ""}
  <dl class="facts"><dt>Art</dt><dd>${TYPES[i.type].n}, ${i.color}</dd><dt>Zuletzt</dt><dd>${i.last ? months(idle(i, today())) : "noch nicht vermerkt"}</dd><dt>Getragen</dt><dd>${i.wears}-mal</dd>${washMax(i) || i.dirty ? `<dt>Wäsche</dt><dd>${wearsLeft(i) ? `Noch ${wearsLeft(i)}-mal tragen` : i.park ? "Reif für die Wäsche" : "In der Wäsche"}</dd>` : ""}${i.park ? `<dt>Liegt</dt><dd>${ort().auf}</dd>` : ""}</dl>
  ${i.park ? `<div class="row"><button class="btn" data-a="stuhlrein" data-id="${i.id}">${wearsLeft(i) ? "In den Schrank" : "Nochmal tragen"}</button><button class="btn" data-a="washput" data-id="${i.id}">In die Wäsche</button></div>` : wearsLeft(i) ? `<div class="row"><button class="btn" data-a="washput" data-id="${i.id}">In die Wäsche</button>${i.used && washMax(i) ? `<button class="btn" data-a="washed" data-id="${i.id}">Gewaschen</button>` : ""}</div>${S.stuhl ? `<button class="btn" data-a="stuhlhin" data-id="${i.id}">${ort().hin}</button>` : ""}` : `<button class="btn main" data-a="washed" data-id="${i.id}">Zurück in den Schrank</button>`}
  ${i.material ? factsHtml(i) : ""}
  ${oldItems().includes(i) ? `<div class="note">Seit über 6 Monaten nicht getragen.</div><button class="btn" data-a="keep" data-id="${i.id}">Trotzdem behalten</button>` : ""}
  <div class="field"><span id="artl">Art ändern</span><button type="button" class="artb" data-a="typen" data-id="${i.id}" aria-labelledby="artl artv"><span id="artv">${TYPES[i.type].n}</span>${ico("lupe")}</button></div>
  <div class="field"><span id="farl">Farbe ändern</span><button type="button" class="artb" data-a="farbe" data-id="${i.id}" aria-labelledby="farl farv"><span id="farv" class="fa"><i style="background:${teilX(i)}"></i>${i.color[0].toUpperCase() + i.color.slice(1)}</span>${ico("farbe")}</button></div>
  ${i.entwurf ? `<button class="btn" data-a="entwurf" data-id="${i.id}">Entwurf ändern</button>` : ""}
  ${HEMD.includes(i.type) && !i.entwurf ? `<div class="field"><span id="tasl">Brusttaschen</span><button type="button" class="artb" data-a="taschen" data-id="${i.id}" aria-labelledby="tasl tasv"><span id="tasv">${taschenTxt(i)}</span>${ico("tasche")}</button></div>` : ""}
  <label class="field">Zuletzt getragen ändern<select data-c="last" data-id="${i.id}"><option value="">Auswählen</option><option value="0">Heute</option><option value="14">Vor etwa 2 Wochen</option><option value="90">Vor etwa 3 Monaten</option><option value="200">Vor mehr als 6 Monaten</option></select></label>
  ${i.wears || i.last ? `<button class="link pdel" style="justify-self:start;margin:-12px 0 0" data-a="nullfrage" data-id="${i.id}">Getragen zurücksetzen</button>` : ""}
  <label class="field">Tragen bis zur Wäsche<select data-c="washmax" data-id="${i.id}">${washOpts(washMax(i), washType(i.type), "wie die Art")}</select></label>
  <button class="link" style="justify-self:start;margin-top:-12px" data-a="washtypes" data-v="${i.type}">Für alle ändern: ${TYPES[i.type].n}</button>
  <button class="btn main" data-a="restyle" data-id="${i.id}">Outfit damit zeigen</button>
  <button class="btn" data-a="more" data-id="${i.id}">In weiterer Farbe hinzufügen</button>
  ${i.photo ? `<div class="row"><button class="btn" data-a="itemphoto" data-id="${i.id}">${i.back ? "Vorderseite" : "Foto"} ersetzen</button><button class="btn" data-a="backphoto" data-id="${i.id}">Rückseite ${i.back ? "ersetzen" : "ergänzen"}</button></div><button class="btn" data-a="sell" data-id="${i.id}">Verkaufen</button>`
    : `<div class="row"><button class="btn" data-a="sell" data-id="${i.id}">Verkaufen</button><button class="btn" data-a="itemphoto" data-id="${i.id}">Foto ergänzen</button></div>`}
  <button class="btn" data-a="muster" data-id="${i.id}">${ico("muster")}Muster oder Aufdruck</button>
  ${i.photo ? `<button class="btn" data-a="tint" data-id="${i.id}">Foto einfärben</button>` : ""}
  ${i.photo && !gezeichnet() ? `<label class="chk abz"><input class="tgl" type="checkbox" role="switch" data-c="alsgez" data-id="${i.id}"${i.gez ? " checked" : ""}><span>Als Zeichnung zeigen</span><span class="pt">${pic(i)}</span></label>` : ""}
  ${i.photo && gezeichnet() ? `<div><label class="chk abz"><input class="tgl" type="checkbox" role="switch" data-c="abfoto" data-id="${i.id}"${i.vorlage ? "" : " checked"}><span>Zeichnung aus meinem Foto</span><span class="pt">${pic(i)}</span></label><p class="sm mut">Aus: unfld nimmt die Standardzeichnung in deiner Farbe.</p></div>` : ""}
  ${i.back ? `<button class="link" style="justify-self:center" data-a="backdel" data-id="${i.id}">Rückseite entfernen</button>` : ""}
  <button class="link" style="justify-self:center;color:var(--err)" data-a="del" data-id="${i.id}">Aus dem Schrank entfernen</button></div>`, {from});
}
let turning = Promise.resolve();
// Merkt sich zum gedrehten Bild das Original: Mehrfaches Drehen kostet keine Schärfe, viermal ergibt wieder das Original
const turned = new Map();
async function turnSaved(id, k) {
  const i = byId(id), old = i && i[k]; if (!old) return;
  const t = turned.get(old) || {src:old, n:0}, n = (t.n + 1) % 4, img = new Image(); let url = t.src;
  if (n) {
    img.src = t.src; await img.decode(); const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = n % 2 ? h : w; c.height = n % 2 ? w : h; x.translate(c.width / 2, c.height / 2); x.rotate(n * Math.PI / 2); x.drawImage(img, -w / 2, -h / 2); url = c.toDataURL("image/webp", .88);
  }
  if (byId(id) !== i || i[k] !== old) return;
  i[k] = url; if (!save()) { i[k] = old; return; }
  turned.set(url, {src:t.src, n}); render();
  const im = $(`#over .hero:has([data-a=imgturn][data-id="${id}"]) .pic`); if (!im || im.getAttribute("src") !== old) return;
  if (!calm()) { const W = im.clientWidth, H = im.clientHeight, w = im.naturalWidth, h = im.naturalHeight; await im.animate([{transform:"none"}, {transform:`rotate(90deg) scale(${Math.min(W / h, H / w) / Math.min(W / w, H / h)})`}], {duration:240, easing:"cubic-bezier(.3,0,.2,1)"}).finished.catch(() => {}); }
  im.src = url; await im.decode().catch(() => {});
}
// Art wählen: Liste mit Suche, Bilder in der Farbe des Teils. Herren sehen Rock und Kleid nur, wenn sie danach suchen.
function typRows(i, q) {
  const l = Object.keys(TYPES).filter(t => q ? passt(`${TYPES[t].n} ${CATS[TYPES[t].c]} ${WORDS[t]}`, q) : t === i.type || forGender(t, S.profile.gender));
  if (!l.length) return `<p class="note" role="status">Nichts gefunden für „${esc(q)}“.</p>`;
  return Object.entries(CATS).map(([c, n]) => { const g = l.filter(t => TYPES[t].c === c); return g.length ? `<h3>${n}</h3>${g.map(t => `<button class="li" data-a="typset" data-id="${i.id}" data-v="${t}" aria-pressed="${t === i.type}"><span class="th">${garment(t, i.color)}</span><b>${TYPES[t].n}</b></button>`).join("")}` : ""; }).join("");
}
function typSheet(id) {
  const i = byId(id); sheet("Art ändern", `<form class="fbar" data-f="typ" role="search">${ico("lupe")}<input type="search" data-c="typ" data-id="${id}" placeholder="Zum Beispiel Sweatshirt" aria-label="Art suchen" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40"></form><div id="typl">${typRows(i, "")}</div>`);
  // Fensterhöhe festhalten, damit beim Tippen nichts springt
  $("#typl").style.minHeight = Math.min($("#typl").offsetHeight, innerHeight) + "px";
}
// Aus Jeans wird Cordhose. Offene Pläne mit dem Teil werden nur neu gemischt, wenn es an eine andere Stelle im Outfit rückt.
function setType(id, t) {
  const i = byId(id); if (!i || !TYPES[t] || t === i.type) return; const old = JSON.stringify(S), lage = x => PULLI.includes(x) ? "p" : UNTER.includes(x) ? x : TYPES[x].c, moved = lage(t) !== lage(i.type);
  i.type = t; if (i.entwurf && !ewPasst(i.entwurf, t)) delete i.entwurf; if (i.max === washType(t)) delete i.max;
  if (moved) for (const d in S.plans) { const p = S.plans[d]; if (!p.worn && p.ids && p.ids.includes(id)) p.ids = null; }
  if (!save()) { S = JSON.parse(old); return itemSheet(id); }
  render(); itemSheet(id); $("[data-a=typen]").focus({preventScroll:true}); toast(`Art ist jetzt ${TYPES[t].n}`, () => { S = JSON.parse(old); save(); flip(render); });
}
// Vorschau in einer anderen Farbe. Selbst Gestaltetes behält seinen Entwurf.
const teilX = i => farbX(i.photo ? i.color : ewFarbe(i));
const farbBild = (i, color) => i.entwurf ? entwurfSvg(i.entwurf, color) : bildUrl(i.type, color);
// ---------- Wäsche ----------
// Waschmaschine: bis zu 7 Teile taumeln in der Trommel, beim Waschen dreht sie schnell
// neu: nur diese Teile fallen hinein, und zwar erst, wenn sie angeflogen sind
const machine = (l, drop, neu) => `<div class="wm${l.length ? "" : " idle"}${drop ? " drop" : ""}" id="wm" role="img" aria-label="Waschmaschine, ${l.length ? `${l.length} ${l.length === 1 ? "Teil" : "Teile"} in der Trommel` : "leer"}"><i class="fach"></i><i class="knob"></i><i class="led"></i><div class="door"><div class="glass"><div class="spin">${l.slice(0, 7).map((i, n, a) => `<span class="wp${drop && (!neu || neu.has(i.id)) ? " fall" : ""}" style="${neu ? `--w:${FLY.ms - 120}ms;--g:${FLY.gap}ms;` : ""}--a:${Math.round(360 / a.length * n)}deg;--r:${a.length < 2 ? 12 : a.length < 4 ? 24 : 32}%;--n:${n}"><span>${pic(i)}</span></span>`).join("")}</div><i class="water"></i>${[0,1,2,3,4].map(n => `<i class="bub" style="--n:${n}"></i>`).join("")}</div></div></div>`;
// Teile aus dem Schrank zum Waschen auswählen
let wp = null;
function washPick(stuhl) {
  const l = S.items.filter(i => stuhl ? wearsLeft(i) > 0 && !i.park : wearsLeft(i) > 0 || i.park).sort((a, b) => (stuhl ? (b.last || "").localeCompare(a.last || "") : 0) || (b.used || 0) - (a.used || 0)); wp = new Set(); wp.stuhl = !!stuhl;
  sheet(stuhl ? ort().hin : "In die Wäsche", l.length ? `<p class="mut sm" style="margin-bottom:14px">Tippe alles an, was ${stuhl ? "lüften" : "gewaschen werden"} soll.</p><div class="grid" style="margin:0">${l.map(i => `<button class="it pickw" data-a="wptog" data-id="${i.id}" aria-pressed="false"><span class="th">${pic(i)}</span><span class="nm">${esc(i.name || TYPES[i.type].n)}<small>${i.used ? i.used + "-mal getragen" : "Sauber"}</small></span></button>`).join("")}</div><div class="foot"><button class="btn main" id="wpgo" data-a="wpgo" disabled>Teile auswählen</button></div>` : `<p>${stuhl ? "Gerade ist nichts Tragbares im Schrank." : "Alle deine Teile sind schon in der Wäsche."}</p>`);
}
let washing = 0;
const washOpts = (now, std, word) => [...new Set([1,2,3,4,5,6,7,8,9,10,15,20,30,0,now,std])].sort((a, b) => (a || 1e3) - (b || 1e3)).map(n => `<option value="${n}"${n === now ? " selected" : ""}>${n ? n + "-mal" : "Ohne Grenze"}${word && n === std ? ` (${word})` : ""}</option>`).join("");
// Zahl je Kleidungsart, gilt für alle Teile dieser Art ohne eigene Zahl
function typesSheet(t) { sheet("Tragen bis zur Wäsche", `<div id="wt"></div>`); drawTypes(t); }
function drawTypes(focus) {
  const has = t => S.items.some(i => i.type === t), all = Object.keys(TYPES), row = t => {
    const l = S.items.filter(i => i.type === t), own = l.filter(i => i.max !== undefined).length;
    return `<div class="wtr"><label><span><b>${TYPES[t].n}</b><small>${l.length ? `${l.length} ${l.length === 1 ? "Teil" : "Teile"}` : "Nicht im Schrank"}, Vorschlag: ${WASH[t] ? WASH[t] + "&#8209;mal" : "ohne Grenze"}</small></span><select data-c="washtype" data-v="${t}">${washOpts(washType(t), WASH[t] || 0)}</select></label>${own ? `<p class="sm mut">${own} ${own === 1 ? "Teil hat eine eigene Zahl" : "Teile haben eine eigene Zahl"}. <button type="button" class="link" data-a="washsame" data-v="${t}" aria-label="${TYPES[t].n} angleichen">Angleichen</button></p>` : ""}</div>`; };
  const mine = all.filter(has), rest = all.filter(t => !has(t));
  $("#wt").innerHTML = `<p class="mut sm">Gilt für alle Teile einer Art. Bei einzelnen Teilen kannst du davon abweichen.</p>${mine.length ? `<div class="sec" style="margin-top:14px"><h2>In deinem Schrank</h2>${mine.map(row).join("")}</div>` : ""}${rest.length ? `<div class="sec"><h2>Weitere Arten</h2>${rest.map(row).join("")}</div>` : ""}`;
  const f = focus && $(`#wt select[data-v="${focus}"]`); if (f) { f.focus({preventScroll:true}); f.scrollIntoView({block:"nearest"}); }
}
// Eigenes Foto in einer anderen Farbe. Vorbereitung und Ergebnis bleiben für das offene Fenster liegen.
let tn = null, preps = new Map();
async function tintUrl(src, color) {
  let t = preps.get(src);
  if (!t) { const img = new Image(); img.src = src; await img.decode(); const c = document.createElement("canvas"), x = c.getContext("2d", {willReadFrequently:true}); c.width = img.naturalWidth; c.height = img.naturalHeight; x.drawImage(img, 0, 0); t = {c, x, p:tintPrep(x.getImageData(0, 0, c.width, c.height).data), url:{}}; preps.set(src, t); }
  if (!t.url[color]) { t.x.putImageData(new ImageData(tint(t.p, color[0] === "#" ? color : COLORS[color].x), t.c.width, t.c.height), 0, 0); t.url[color] = t.c.toDataURL("image/webp", .85); }
  return t.url[color];
}
// Alle Fotos eines Teils in der Farbe
async function tintBoth(i, color) { const o = {photo:await tintUrl(i.photo, color)}; if (i.back) o.back = await tintUrl(i.back, color); return o; }
// Vorschau: Es zählt nur der letzte Tipp
let tintNo = 0;
async function tintShow(i, color) {
  const n = ++tintNo, url = color ? await tintUrl(i.photo, color).catch(() => i.photo) : i.photo, im = $("#over .hero .pic"); if (n !== tintNo || !im) return; im.src = url; im.classList.toggle("hell", isLight(color || i.color));
  const t = preps.get(i.photo), e = $("#over .tfull"); if (e) e.hidden = !(t && t.p.full);
}
const TINT_FULL = `<p class="note tfull" role="status" hidden>Bei diesem Foto ist der Hintergrund noch da, er färbt sich mit. Nimm es besser neu auf und entferne den Hintergrund.</p>`;
const tintEnd = () => { stopCam(); tn = null; tintNo++; preps.clear(); };
const TINT_TIP = "Muster und Aufdrucke in anderen Farben bleiben, wie sie sind.";
// foto = eigenes Foto mit einfärben. Sonst ändert sich nur die gespeicherte Farbe, bei Beispielbildern damit auch das Bild.
function tintSheet(id, foto = true) {
  const i = byId(id); if (!i || foto && !i.photo) return;
  sheet(foto ? "Foto einfärben" : "Farbe ändern", `<div class="stack" id="tn" style="gap:16px"></div>`, {onClose:tintEnd}); const genau = !!i.entwurf && !i.photo, e = genau && ewFarbe(i); tn = {id, foto, genau, col:foto ? null : i.color, hex:ewHex(e) ? e : null, mode:"farben"}; drawTint();
}
function drawTint() {
  const i = byId(tn.id), old = $("#tn .hero .pic"), keep = old && tn.foto, hell = keep ? old.classList.contains("hell") : isLight(i.photo ? i.color : tn.col), src = keep ? old.src : i.photo || farbBild(i, tn.col);
  $("#tn").innerHTML = `<div class="hero"><img class="pic${hell ? " hell" : ""}" src="${esc(src)}" alt="Vorschau"><canvas class="pic" id="tnlive" role="img" aria-label="Vorschau" hidden></canvas></div>${TINT_FULL}${chips(WAYS, tn.mode, "tnway")}${wayHtml()}
  <p class="sm now" id="tnnow">${nowHtml()}</p>${i.photo ? `<div><label class="chk"><input class="tgl" type="checkbox" role="switch" data-c="tnfoto"${tn.foto ? " checked" : ""}><span>Mein Foto mit einfärben</span></label><p class="sm mut">${tn.foto ? TINT_TIP : "Dein Foto bleibt, wie es ist. Nur die gespeicherte Farbe ändert sich."}</p></div>` : tn.genau ? "" : `<p class="sm mut">Beispielbilder gibt es in ${Object.keys(COLORS).length} Farben. unfld nimmt die ähnlichste.</p>`}
  <button class="btn main" data-a="tnsave"${tn.col ? "" : " disabled"}>Übernehmen</button><button class="btn" data-a="more" data-id="${i.id}">Lieber als weiteres Teil hinzufügen</button>`;
  if (tn.hex) { tn.shown = null; setHex(tn.hex); } wayStart();
}
// Dasselbe Teil in weiteren Farben. Ein eigenes Foto wird auf Wunsch mit eingefärbt.
let mc = null;
function moreSheet(id) {
  const i = byId(id); if (!i) return; mc = {id, cols:[]};
  sheet("Weitere Farben", `<div class="stack" id="mc" style="gap:16px"></div>`, {onClose() { mc = null; tintEnd(); }}); mc = {id, cols:[], foto:!!i.photo}; drawMore();
}
function drawMore() {
  const i = byId(mc.id), same = x => x.type === i.type && (x.name || "") === (i.name || ""), have = new Set(S.items.filter(same).map(x => x.color)), n = mc.cols.length, dup = mc.cols.filter(c => have.has(c)), old = $("#mc .hero .pic");
  $("#mc").innerHTML = `<div class="hero">${mc.foto ? `<img class="pic${(old ? old.classList.contains("hell") : isLight(i.color)) ? " hell" : ""}" src="${esc(old ? old.src : i.photo)}" alt="">` : `<img class="gar${isLight(mc.cols[n - 1] || i.color) ? " hell" : ""}" src="${farbBild(i, mc.cols[n - 1] || i.color)}" alt="">`}</div><p>${esc(i.name || TYPES[i.type].n)} hast du schon in: ${[...have].join(", ")}.</p>
  ${swatches("mccol", Object.keys(COLORS), mc.cols)}<p class="sm mut" role="status">${n ? `Gewählt: ${mc.cols.join(", ")}` : "Tippe alle Farben an, die du noch hast."}${dup.length ? `. Doppelt hast du dann: ${dup.join(", ")}` : ""}</p>
  ${i.photo ? `<div><label class="chk"><input class="tgl" type="checkbox" role="switch" data-c="mcfoto"${mc.foto ? " checked" : ""}><span>Mein Foto einfärben</span></label><p class="sm mut">${mc.foto ? TINT_TIP : "Die neuen Teile zeigen ein Beispielbild."}</p></div>${mc.foto ? TINT_FULL : ""}` : ""}
  <button class="btn main" data-a="mcadd"${n ? "" : ` aria-disabled="true"`}>${n > 1 ? `${n} Teile hinzufügen` : "Hinzufügen"}</button><p class="err" id="mcerr" role="alert" hidden></p>`;
}
function pieceSheet(id) {
  if (U.tab === "heute" && U.day < 0 && !$("#ptag")) return vergTausch(id);
  const rn = tagHier(); if (rn !== null) return packTauschSheet(id, rn);
  const i = byId(id), date = festKey(), {p:cur, left} = lookFor(date), c = TYPES[i.type].c, weg = kofferWeg(date);
  if (planFor(date).worn) return itemSheet(id);
  const unter = shirtIn(cur) === i, alt = S.items.filter(x => (unter ? drunterArten(oberIn(cur).type).includes(x.type) : TYPES[x.type].c === c || c === "layer" && drueber(x, cur)) && !cur.includes(x)).sort((a, b) => (left(a) <= 0 || weg.has(a.id)) - (left(b) <= 0 || weg.has(b.id)));
  sheet(`${itemName(i)} tauschen`, `${alt.length ? `${tauschGitter(c, alt, x => wahlKarte(x, weg.has(x.id) ? "Im Koffer" : left(x) > 0 ? anderswo(x) || lastTxt(x) : wearsLeft(x) ? "Dann in der Wäsche" : "In der Wäsche", `data-a="swap" data-id="${i.id}" data-to="${x.id}"`))}` : `<p>Du hast noch keine Alternative im Schrank.</p>`}
  <div class="stack" style="margin-top:20px">${unter || ["layer","outer","acc"].includes(c) ? `<button class="btn" data-a="swap" data-id="${i.id}" data-to="">Weglassen</button>` : ""}<button class="btn" data-a="item" data-id="${i.id}">Details ansehen</button></div>`);
}
// Karte beim Tauschen: Tipp aufs Bild dreht sie um, „Nehmen“ wählt das Teil. Ohne Rückseite (Schuhe, Extras) wählt der Tipp direkt.
const drehBild = (x, h) => `<button type="button" class="dreh" data-a="kartentipp" data-id="${x.id}"${h ? ` data-v="h"` : ""} aria-pressed="false" aria-label="${esc(itemName(x))} umdrehen, ${h ? "Vorderseite" : "Rückseite"} zeigen"><span class="dw"><span class="th">${h ? picRueck(x) : pic(x)}</span></span>${ico("turn")}</button>`;
// Welches Bild und welche Seite an der angetippten Karte gerade zu sehen ist
function kartenBild(b) {
  const d = b.matches(".dreh") ? b : b.parentNode.querySelector(":scope>.dreh"), um = d?.getAttribute("aria-pressed") === "true"; if (!d) return [b.querySelector(".gar,.pic")];
  return [d.querySelector(um ? ".rs img" : ".th img"), um ? d.dataset.v === "h" ? "photo" : "back" : undefined];
}
// Im Schrank führt der Name zu den Details. Was von hinten hängt, dreht sich nach vorn.
function schrankKarte(x, klein) {
  const alt = idle(x, today()) >= OLD_DAYS ? " old" : "", nm = `<span class="nm">${esc(x.name || TYPES[x.type].n)}<small>${klein}</small></span>`; if (!hatRueck(x)) return `<button class="it${alt}" data-k="${x.id}" data-a="item" data-id="${x.id}"><span class="th">${picSchrank(x)}</span>${nm}</button>`;
  return `<div class="it karte${alt}" data-k="${x.id}">${drehBild(x, vonHinten(x))}<button type="button" class="zudet" data-a="item" data-id="${x.id}" aria-label="${esc(itemName(x))}, Details ansehen">${nm}${ico("chev")}</button></div>`;
}
function wahlKarte(x, klein, wahl) {
  const nm = `<span class="nm">${esc(x.name || TYPES[x.type].n)}<small>${klein}</small></span>`; if (!hatRueck(x)) return `<button type="button" class="it" ${wahl}><span class="th">${pic(x)}</span>${nm}</button>`;
  return `<div class="it karte">${drehBild(x)}${nm}<button type="button" class="btn nimm" ${wahl} aria-label="${esc(itemName(x))} nehmen">Nehmen</button></div>`;
}
function restyle(id) {
  // Nächster Tag, der noch frei ist: nicht schon angezogen und nicht auf Reisen
  const d = today(), frei = [0, 1, 2, 3, 4, 5, 6].find(n => !planFor(addDays(d, n)).worn && reiseN(addDays(d, n)) === null); if (frei === undefined) return toast("Die nächsten Tage bist du auf Reisen."); U.day = frei;
  const date = addDays(d, U.day), p2 = planFor(date);
  U.platzTag = date; U.platz = 0; S.plans[date] = {occ:p2.occ, idx:0, ids:null, must:id};
  const r = lookFor(date);
  if (!r.p || !r.p.some(i => i.id === id)) { delete S.plans[date].must; toast("Dafür fehlen noch passende Teile im Schrank."); }
  save(); go("heute");
}

// ---------- Inserat ----------
let ls = null;
function sellSheet(id) {
  const i = byId(id); if (!i) return;
  ls = {id, brand:i.brand || "", size:"", cond:"sehrgut"};
  const l = listing(i, ls);
  sheet("Inserat für Vinted", `<div class="stack" style="gap:16px">${i.photo ? `<div class="shot" id="lsimg"><img alt="Bild für das Inserat">${i.back ? `<img alt="Rückseite für das Inserat">` : ""}<div class="stack"><button class="btn" data-a="imgsave">${i.back ? "Bilder" : "Bild"} speichern</button><button class="btn" data-a="imgshare" hidden>${i.back ? "Bilder" : "Bild"} teilen</button></div></div>`
    : `<div class="hero" style="height:150px">${pic(i)}</div><div class="note" id="lsimg">Das ist nur ein Beispielbild. Für dein Inserat brauchst du ein eigenes Foto.<br><button class="link" data-a="itemphoto" data-id="${id}">Foto aufnehmen</button></div>`}
  <div class="two"><label class="field">Marke<input data-c="ls" name="brand" maxlength="40" value="${esc(ls.brand)}"></label><label class="field">Größe<input data-c="ls" name="size" maxlength="12"></label></div>
  <div class="two"><label class="field">Zustand<select data-c="ls" name="cond">${opts(CONDS, ls.cond)}</select></label><label class="field">Preis in €<input id="lsp" type="number" inputmode="numeric" min="1" max="9999" value="${priceFor(i, ls.cond)}"></label></div>
  <p class="sm mut">Der Preis ist ein grober Richtwert nach Art und Zustand, keine Auswertung von Vinted.</p>
  <label class="field">Titel<input id="lst" value="${esc(l.title)}"></label><label class="field">Beschreibung<textarea id="lsx">${esc(l.text)}</textarea></label>
  <button class="btn main copy" data-a="copy"><span>Text kopieren</span><span aria-hidden="true">${TICK}Kopiert</span></button><span id="copied" class="vh" role="status"></span>
  <a class="btn" target="_blank" rel="noopener" href="https://www.vinted.de/items/new">Vinted öffnen</a>
  <button class="btn dark" data-a="sold" data-id="${id}">Als verkauft markieren</button></div>`);
  if (i.photo) shot(i, ls);
}
// Inseratsbild: eigenes Foto mittig auf weißem Quadrat, als JPEG
async function shot(i, me) {
  try {
    const files = [], n = 1080, name = itemName(i).toLowerCase().replace(/[^a-z0-9äöüß]+/g, "-").replace(/^-|-$/g, "") || "teil";
    for (const [no, src] of [i.photo, i.back].filter(Boolean).entries()) {
      const img = new Image(); img.src = src; await img.decode();
      const c = document.createElement("canvas"), x = c.getContext("2d"), k = n * .9 / Math.max(img.naturalWidth, img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
      c.width = c.height = n; x.fillStyle = "#fff"; x.fillRect(0, 0, n, n); x.imageSmoothingQuality = "high"; x.drawImage(img, (n - w) / 2, (n - h) / 2, w, h);
      const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .9)), im = document.querySelectorAll("#lsimg img")[no]; if (!blob || ls !== me || !im) return;
      files.push(new File([blob], `unfld-${name}${no ? "-rueckseite" : ""}.jpg`, {type:"image/jpeg"}));
      const u = URL.createObjectURL(blob); im.onload = im.onerror = () => URL.revokeObjectURL(u); im.src = u;
    }
    me.files = files; $("[data-a=imgshare]").hidden = !(navigator.canShare && navigator.canShare({files}));
  } catch (e) { toast("Das Bild lässt sich nicht aufbereiten."); }
}

// ---------- Sicherung ----------
const lastSave = () => { try { return localStorage.getItem("unfld-gesichert"); } catch (e) { return null; } };
const savedTxt = () => { const d = lastSave(), n = d ? daysBetween(d, today()) : 0; return d ? `Zuletzt gesichert ${n < 1 ? "heute" : n === 1 ? "gestern" : `vor ${n} Tagen`}.` : "Dein Schrank liegt nur in diesem Browser und ist noch nicht gesichert."; };
const backupFile = () => new File([pack2file(S, APP_VERSION, today())], `unfld-sicherung-${today()}.json`, {type:"application/json"});
function download(file) { const u = URL.createObjectURL(file), a = document.createElement("a"); a.href = u; a.download = file.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); }
let bk = null;
// Bittet den Browser, die Daten bei Platzmangel nicht von sich aus zu löschen
const keep = () => { try { navigator.storage.persist().catch(() => {}); } catch (e) {} };
function backupSheet() {
  sheet("Sicherung", `<div class="stack" style="gap:18px">${S.ready ? `<div class="stack"><p>Speichert Schrank, Fotos, Outfits, Termine, Packliste und Verkäufe in einer Datei. ${savedTxt()}</p>
  <button class="btn main" data-a="bksave">Sicherung speichern</button><p class="sm mut">Die Datei enthält deine Fotos und Termine. Bewahre sie an einem sicheren Ort auf, zum Beispiel in deiner Cloud.</p></div>` : ""}
  <div class="stack">${S.ready ? "<h3>Sicherung laden</h3>" : "<p>Lade die Datei, die du auf einem anderen Gerät oder in einem anderen Browser gespeichert hast.</p>"}
  <label class="btn${S.ready ? "" : " main"}">Datei wählen<input type="file" data-c="bkfile" style="position:absolute;opacity:0;width:1px;height:1px"></label><p class="err" id="bkerr" role="alert" hidden></p></div></div>`, {onClose() { bk = null; }});
}
async function gotBackup(f) {
  const err = t => { const e = $("#bkerr"); if (e) { e.textContent = t; e.hidden = false; shake(e); } };
  if (f.size > 3e7) return err("Diese Datei ist zu groß.");
  let r = null; try { r = readBackup(await f.text(), fresh()); } catch (e) {}
  if (!$("#bkerr")) return;
  if (!r) return err("Das ist keine Sicherung von unfld. Die Datei heißt meist unfld-sicherung und endet auf .json.");
  const n = r.S.items.length, ph = r.S.items.filter(i => i.photo).length, tl = x => `${x} ${x === 1 ? "Teil" : "Teile"}`;
  sheet("Sicherung laden?", `<div class="stack" style="gap:18px"><p>${r.date ? `Vom ${new Date(r.date + "T12:00").toLocaleDateString("de-DE", {day:"numeric", month:"long", year:"numeric"})}: ` : ""}${tl(n)}${ph ? `, davon ${ph} mit eigenem Foto` : ""}.</p>
  ${r.lost > 0 ? `<div class="note">${tl(r.lost)} in der Datei ${r.lost === 1 ? "ist" : "sind"} nicht lesbar und ${r.lost === 1 ? "fehlt" : "fehlen"}.</div>` : ""}
  ${S.ready ? `<p><b>Dein jetziger Schrank mit ${S.items.length === 1 ? "1 Teil" : S.items.length + " Teilen"} wird ersetzt.</b></p>` : ""}
  <button class="btn main" data-a="bkload">${S.ready ? "Ersetzen" : "Laden"}</button><button class="btn" data-a="close">Abbrechen</button></div>`, {onClose() { bk = null; }});
  bk = r;
}

// ---------- Kalender ----------
const calDate = d => new Date(d + "T12:00").toLocaleDateString("de-DE", {weekday:"short", day:"numeric", month:"numeric"});
function calSheet() {
  const t = today(), end = addDays(t, 13), l = S.cal ? S.cal.events.filter(e => e.date >= t && e.date <= end) : [];
  sheet("Dein Kalender", `<div class="stack" style="gap:18px"><p>Aus deinen Terminen lesen wir den Anlass ab. Alles bleibt auf diesem Gerät.</p>
  ${S.cal && S.cal.demo ? `<div class="note">Das sind Beispieltermine. Eigene Termine ersetzen sie.</div>` : ""}
  ${S.cal ? `<div><h3>Nächste 14 Tage</h3>${l.length ? l.map(e => { const o = e.time && calOcc(e.title); return `<div class="li"><div class="tx"><b>${esc(e.title)}</b><br><span class="mut sm">${calDate(e.date)}${e.time ? ", " + e.time + " Uhr" : ", ganztägig"}</span></div><span class="tag${o ? "" : " no"}">${o ? OCCS[o][0] : "Kein Anlass"}</span></div>`; }).join("") : `<p class="mut">Keine Termine.</p>`}</div>` : ""}
  <div class="stack"><h3>Kalenderdatei laden</h3><p class="sm mut">Google Kalender am Computer: Einstellungen, dann Import und Export. Apple Kalender am Mac: Ablage, dann Exportieren. Die Datei (.ics oder .zip) ist eine Momentaufnahme. Lade sie neu, wenn sich viel ändert.</p>
  <label class="btn main">Datei wählen<input type="file" data-c="calfile" style="position:absolute;opacity:0;width:1px;height:1px"></label><p class="err" id="calerr" role="alert" hidden></p></div>
  <form data-f="cal" class="stack"><h3>Termin eintragen</h3><label class="field">Was<input name="title" required maxlength="80" placeholder="z. B. Vorlesung"></label><div class="two"><label class="field">Tag<input type="date" name="date" required min="${t}" value="${addDays(t, U.day)}"></label><label class="field">Uhrzeit<input type="time" name="time" required value="10:00"></label></div><p class="err" role="alert" hidden></p><button class="btn">Eintragen</button></form>
  ${S.cal ? `<button class="link" style="justify-self:center;color:var(--err)" data-a="calclear">${S.cal.demo ? "Beispieltermine" : "Kalender"} entfernen</button>` : ""}</div>`);
}
// Offene Tage neu berechnen, eingeplante und getragene Outfits behalten
const calFree = () => { for (const d in S.plans) if (d >= today() && !platzVon(d) && !S.plans[d].worn && !S.plans[d].ids) delete S.plans[d]; };
async function gotCal(f) {
  const err = t => { const e = $("#calerr"); if (e) { e.textContent = t; e.hidden = false; shake(e); } };
  if (f.size > 3e7) return err("Diese Datei ist zu groß.");
  let ev = [], ok = false;
  try { for (const t of await calTexts(await f.arrayBuffer())) { const p = parseIcs(t, today(), addDays(today(), 60)); if (p) { ok = true; ev.push(...p); } } } catch (e) { ok = false; }
  if (!$("#calerr")) return;
  if (!ok) return err("Darin steckt kein lesbarer Kalender. Wähle eine .ics-Datei oder den .zip-Export von Google.");
  setCal(ev.length ? `${ev.length} ${ev.length === 1 ? "Termin" : "Termine"} für die nächsten 60 Tage geladen` : "Kalender geladen, aber ohne Termine in den nächsten 60 Tagen", () => { S.cal = {events:ev.slice(0, 500)}; });
}
function setCal(msg, fn) { closeSheet(); change(msg, () => { fn(); calFree(); }); U.unfold = true; render(); }

// ---------- Packen ----------
let pk = {occ:"freizeit", mode:"tag", gear:"wandern", days:3, dest:"", clim:"auto", start:"", drunter:null, occs:{}, wie:"feier"};
// Schicke Tage: Tage antippen, dazu ein Anlass für alle
const FEIN = ["date", "buero", "feier"];
function packFein() {
  if (pk.days < 2) return ""; const tag = n => new Date(addDays(pk.start > today() ? pk.start : today(), n) + "T12:00").toLocaleDateString("de-DE", {weekday:"short", day:"numeric"}).replace(".,", ""), an = Object.keys(pk.occs).some(d => d < pk.days);
  return `<div class="field">Schicke Tage<div class="chips wrap">${Array.from({length:pk.days}, (_, n) => `<button type="button" class="chip" data-a="pkfein" data-v="${n}" aria-pressed="${!!pk.occs[n]}">${tag(n)}</button>`).join("")}</div><small>Tippe Tage an, an denen du etwas Schickeres brauchst.</small></div>${an ? `<div class="field" style="margin-top:14px">Anlass an diesen Tagen${chips(Object.fromEntries(FEIN.map(k => [k, OCCS[k]])), pk.wie, "pkwie", 1)}</div>` : ""}`;
}
const packForm = () => `<form data-f="pack" class="stack" style="gap:20px">
  <label class="field">Reiseziel<input name="dest" required maxlength="60" value="${esc(pk.dest)}"></label>
  <div class="two"><label class="field">Abreise<input type="date" name="start" min="${today()}" value="${pk.start > today() ? pk.start : today()}" required></label><label class="field">Tage<input type="number" inputmode="numeric" name="days" min="1" max="21" value="${pk.days}" required></label></div>
  <div class="field">Wofür?${chips(OCCS, pk.occ, "pkocc", 1)}</div>
  <div id="pkfein">${packFein()}</div>
  <div class="field">Packstil${chips(PACK_MODES, pk.mode, "pkmode", 1)}<small>${PACK_MODES[pk.mode][1]}</small></div>
  ${pk.mode === "spezial" ? `<div class="field">Aktivität${chips(GEAR, pk.gear, "pkgear", 1)}</div>` : ""}
  <label class="field">Wetter<select name="clim">${opts({auto:"Vorhersage nutzen", warm:"Warm, um 26 °C", mild:"Mild, um 16 °C", kalt:"Kalt, um 3 °C"}, pk.clim)}</select><small>Die Vorhersage reicht 16 Tage weit. Das Reiseziel geht dafür an Open-Meteo.</small></label>
  ${(da => `<label class="chk"><input type="checkbox" name="drunter"${!da ? " disabled" : pk.drunter ?? S.drunter ? " checked" : ""}><span>T-Shirt drunter<small>${da ? "Unter Pulli, Hemd, Polo oder Longsleeve, kommt mit auf die Packliste" : "Im Schrank ist noch kein T-Shirt oder Top"}</small></span></label>`)(S.items.some(i => i.type === "tee" || i.type === "tank"))}
  <p class="err" role="alert" hidden></p><button class="btn main">Packliste ${S.pack ? "neu " : ""}erstellen</button></form>`;
const readPack = f => { for (const k of ["dest", "start", "clim"]) pk[k] = f.elements[k].value.trim(); pk.days = Math.min(21, Math.max(1, parseInt(f.elements.days.value) || 1)); if (f.elements.drunter) pk.drunter = f.elements.drunter.checked; };
async function makePack(f, err, ok) {
  readPack(f); let days = null, txt, tage = null;
  if (pk.clim === "auto") {
    let g; try { g = await geocode(pk.dest); } catch (e) { return err("Das Wetter ist gerade nicht erreichbar. Wähle beim Wetter Warm, Mild oder Kalt."); }
    if (!g) return err("Diesen Ort kennt der Wetterdienst nicht. Prüfe die Schreibweise oder wähle das Wetter selbst.");
    try { days = (await forecast(g.lat, g.lon)).filter(d => d.date >= pk.start).slice(0, pk.days); } catch (e) { return err("Das Wetter ist gerade nicht erreichbar. Wähle beim Wetter Warm, Mild oder Kalt."); }
    if (!days.length) return err("Für dieses Datum gibt es noch keine Vorhersage. Wähle beim Wetter Warm, Mild oder Kalt.");
    txt = reiseWxTxt(g.city, days, pk.days); tage = reiseTage(days, pk.start, pk.days);
  } else { const t = {warm:26, mild:16, kalt:3}[pk.clim]; days = [{temp:t, wet:false}]; txt = `Angenommen: um ${t} °C`; }
  const occs = Object.fromEntries(Object.entries(pk.occs).filter(([d, o]) => d < pk.days && o !== pk.occ)), wx = Array.from({length:pk.days}, (_, n) => { const d = days[Math.min(n, days.length - 1)]; return {temp:Math.round(d.temp * 10) / 10, wet:!!d.wet}; });
  const r = packTrip(S.items, {...pk, occs}, {today:today(), style:S.profile.style, weather:n => wx[n]});
  await ok(); shown.pack = 0; 
  // Beim Ändern bleiben Häkchen für alles, was weiter auf der Liste steht
  const alt = S.pack, plus = alt?.plus || [], eigen = (alt?.eigen || []).filter(x => !r.extra.includes(x)); r.ids = [...new Set([...r.ids, ...plus])]; r.extra = [...r.extra, ...eigen];
  let neu = {...pk, plus, eigen, fest:{}, occs, wx, drunter:!!pk.drunter, ...r, wxTxt:txt, tage, tageAm:tage ? today() : "", done:alt ? alt.done.filter(x => r.ids.includes(x) || r.extra.includes(x)) : []}, los = () => { S.pack = neu; S.packAlt = null; U.packEdit = false; pk.occs = {}; };
  // Weitere Outfits eines Tages bleiben mit ihrem Anlass, passend zur geänderten Reise
  for (const x of alt ? tagListe(alt) : []) if (x.zu && x.tag < grundTage(neu)) { const z = tagZusatz(neu, byId, S.items, x.tag, x.occ || alt.occ, wx[x.tag], {style:S.profile.style, today:today()}); if (z) neu = {...z.pack, done:alt.done.filter(q => z.pack.ids.includes(q) || z.pack.extra.includes(q))}; }
  if (alt) change("Reise geändert", los); else { los(); save(); } if (U.tab === "packen") { render(); $("#view").scrollTop = 0; }
}

// Beendete Reise aufheben, bis die nächste geplant ist
function packEnde(txt) { change(txt, () => { S.packAlt = S.pack; S.pack = null; }); U.packEdit = false; render(); $("#view").scrollTop = 0; }

// Ein Reisetag groß: Outfit und Teile im Detail. Tippen aufs Bild tauscht nur für diesen Tag.
// Nächster Reisetag mit Outfit in Richtung r, sonst null
const nachbarTag = (n, r) => { const t = S.pack, l = t ? tagFolge(t) : []; for (let k = l.indexOf(n) + r; k in l; k += r) if (t.looks[l[k]].some(byId)) return l[k]; return null; };
const tagLeiste = (n, dat) => { const [v, z] = [-1, 1].map(r => nachbarTag(n, r)), k = (d, t, cls) => `<button type="button" class="icon ${cls}" data-a="ptagzu" data-v="${d ?? ""}" aria-label="${d === null ? t : `${tagName(d)} ansehen`}"${d === null ? " disabled" : ""}>${ico("chev")}</button>`; return `<div class="tagnav"><p class="mut">${dat || `Tag ${tagDes(S.pack, n) + 1} von ${grundTage(S.pack)}`}</p>${v === null && z === null ? "" : k(v, "Kein früherer Tag", "links") + k(z, "Kein späterer Tag", "")}</div>`; };
// Zum Nachbartag: der alte Tag geht seitlich hinaus, der neue kommt von der anderen Seite. r = Richtung, x = wo der Finger losließ, zeigen() zeichnet neu und gibt das neue Element zurück.
function tagSchub(e, r, x, zeigen) {
  if (!e || e.dataset.weg) return; const W = e.offsetWidth + 40, neu = () => { const d = zeigen(); if (!calm()) d.animate([{transform:`translateX(${r * W}px)`}, {transform:"none"}], {duration:300, easing:"cubic-bezier(.22,1,.36,1)"}); };
  buzz(6); if (calm()) return neu();
  e.dataset.weg = 1; e.style.transform = `translateX(${-r * W}px)`; e.animate([{transform:`translateX(${x}px)`}, {transform:`translateX(${-r * W}px)`}], {duration:Math.max(70, 150 * (1 - Math.abs(x) / W)), easing:"ease-out"}).onfinish = () => { if (e.isConnected) neu(); };
}
function tagWechsel(z, x = 0) {
  const e = $("#ptag"), n = +e?.dataset.day; if (!e || z === null || z === n) return; const y = $("#over .sheet").scrollTop;
  const l = tagFolge(S.pack); tagSchub(e, l.indexOf(z) > l.indexOf(n) ? 1 : -1, x, () => { packTag(z); const sh = $("#over .sheet"); sh.scrollTop = y; if (!calm()) for (const q of sh.getAnimations()) q.cancel(); return $("#ptag"); });
}
// Dasselbe unter Heute, für heute, die sechs Tage danach und die vergangenen
const heuteTag = (n, r) => n + r < -VERG_MAX || n + r > 6 ? null : n + r;
function heuteWechsel(z, x = 0) { const y = $("#view").scrollTop; tagSchub($("#htag"), z > U.day ? 1 : -1, x, () => { U.day = z; render(); $("#view").scrollTop = y; return $("#htag"); }); }
function packTag(n) {
  const t = S.pack, p = t?.looks[n]?.map(byId).filter(Boolean); if (!p?.length) return; const occ = t.occs?.[n] || t.occ, fehlt = schickFehlt(p, imSchrank(S.items), occ);
  const dat = t.start ? new Date(addDays(t.start, tagDes(t, n)) + "T12:00").toLocaleDateString("de-DE", {weekday:"long", day:"numeric", month:"long"}) : "", am = tagOutfits(t, tagDes(t, n)), w = (t.wash?.[n] || []).map(byId).filter(Boolean);
  sheet(tagName(n), `<div id="ptag" data-day="${n}">${tagLeiste(n, dat)}${reiseReihe(n)}${w.length ? `<div class="note" style="margin:0 0 12px">Davor waschen: ${w.map(i => esc(itemName(i))).join(", ")}</div>` : ""}<div role="group" aria-label="Anlass an diesem Tag">${chips(OCCS, occ, "ptagocc")}</div>${fehlt.length ? `<p class="sm mut" style="margin:10px 0 0">Für „${OCCS[occ][0]}“ fehlt im Schrank noch: ${fehlt.join(", ")}.</p>` : ""}<section class="look" aria-label="Outfit"><div class="seg" role="group" aria-label="Ansicht">${[["", "Einzeln"], ["an", "Zwiebel"]].map(([k, x]) => `<button type="button" data-a="ptagas" data-v="${k}" aria-pressed="${(S.look || "") === k}">${x}</button>`).join("")}</div><div class="pbild">${(S.look ? zwiebel : layout)(p, "")}</div><p class="sm mut" style="text-align:center;margin-top:10px">Tippe auf ein Teil, um es für diesen Tag zu tauschen.</p></section><button class="btn" data-a="ptagneu" style="width:100%;margin:12px 0 4px">${ico("kreislauf")}<span class="neutxt">${neuTxt(festVon(p, n).length)}</span></button>${platzUnten(am.length, am.indexOf(n), false)}${teileListe(p, () => Infinity, false, n)}</div>`);
  const an = $("#ptag .chips:not(.plaetze) [aria-pressed=true]"), c = an.parentNode; c.scrollLeft = an.offsetLeft - c.offsetLeft - (c.clientWidth - an.offsetWidth) / 2;
}
// Ältere Packlisten kennen das Wetter je Tag noch nicht, dann gilt der Mittelwert aus dem Text
const packWx = (t, n) => { if (t.wx?.[n]) return t.wx[n]; const z = (t.wxTxt.match(/-?\d+(?= bis| °C)/g) || [12]).map(Number); return {temp:z.reduce((a, b) => a + b, 0) / z.length, wet:/Regentag/.test(t.wxTxt)}; };
// Ersatz aus dem Schrank. day = null tauscht auf der ganzen Reise.
function packTauschSheet(id, day = null) {
  const t = S.pack, i = byId(id); if (!t || !i) return; const c = TYPES[i.type].c, ls = t.looks.filter((l, d) => (day === null || d === day) && l.includes(id)).map(l => l.map(byId).filter(Boolean)); if (!ls.length) return;
  const unter = ls.filter(p => shirtIn(p) === i), rest = ls.flat().filter(x => x !== i), dort = x => ls.every(p => p.includes(x));
  // Was farblich und vom Anlass her am besten zu den Looks passt, steht vorn
  const wert = x => (rest.length ? rest.reduce((s, r) => s + harmony(x.color, r.color), 0) / rest.length : 0) - Math.abs(TYPES[x.type].f - TYPES[i.type].f) * .4 - Math.abs(TYPES[x.type].w - TYPES[i.type].w) * .15 + (x.type === i.type ? .2 : 0);
  const alt = imSchrank(S.items).filter(x => x !== i && !dort(x) && (unter.length ? unter.every(p => drunterArten(oberIn(p).type).includes(x.type)) : c === "acc" ? gleichesExtra(x.type, i.type) || !ls.some(p => p.some(y => gleichesExtra(y.type, x.type))) && TYPES[x.type].c === c : TYPES[x.type].c === c || c === "layer" && ls.every(p => drueber(x, p)))).sort((x, y) => wert(y) - wert(x)), weg = unter.length === ls.length || ["layer", "outer", "acc"].includes(c), d = day === null ? "" : ` data-day="${day}"`;
  sheet(`${itemName(i)} tauschen`, `<p class="mut" style="margin:-6px 0 16px">${day !== null ? `Nur für ${tagName(day)}` : ls.length > 1 ? `Für alle ${ls.length} ${t.zu?.length ? "Outfits" : "Tage"} mit diesem Teil` : `Für ${tagName(t.looks.findIndex(l => l.includes(id)))}`}</p>${alt.length ? `${tauschGitter(c, alt, x => wahlKarte(x, t.ids.includes(x.id) ? anderswo(x, day) || "Schon auf der Liste" : lastTxt(x), `data-a="ptauschok" data-id="${id}" data-to="${x.id}"${d}`))}` : `<p>Gerade hängt keine saubere Alternative im Schrank.</p>`}
  <div class="stack" style="margin-top:20px">${weg ? `<button class="btn" data-a="ptauschok" data-id="${id}" data-to=""${d}>Weglassen</button>` : ""}<button class="btn" data-a="item" data-id="${id}">Details ansehen</button></div>`);
}
const tagVon = b => b.dataset.day === undefined ? null : +b.dataset.day;

// ---------- Aktionen ----------
const A = {
  tab(b) { if (b.dataset.v === U.tab) $("#view").scrollTo({top:0, behavior:calm() ? "auto" : "smooth"}); else go(b.dataset.v); }, close:() => closeSheet(), camon:() => camOn(), undo() { const f = undoFn; $("#toast").innerHTML = ""; if (f) { closeSheet(); f(); } },
  start() { sheet("Kurz zu dir", profileForm(true)); }, demos() { sheet("Beispielschrank", demoBtns()); }, demo:b => loadDemo(b.dataset.v),
  profile() { sheet("Profil", profileForm(false) + `<div class="sec">${"<h2>Beispielschrank laden</h2>"}${demoBtns()}</div><div class="sec stack"><h2>Dein Geschmack</h2><p class="sm mut">${esc(geschmackTxt())}</p>${S.votes.length ? `<button class="btn" data-a="unvote">Bewertungen löschen</button>` : ""}</div><div class="sec stack"><h2>Wäsche</h2><p class="sm mut">Wie oft du T-Shirts, Pullis oder Jeans trägst, bevor sie gewaschen werden.</p><button class="btn" data-a="washtypes">Je Kleidungsart einstellen</button><h3>Ablage für Getragenes</h3>${stuhlWahl()}</div><div class="sec stack"><h2>Darstellung</h2><div class="seg breit" role="group" aria-label="Darstellung">${Object.entries(THEMES).map(([k, t]) => `<button data-a="theme" data-v="${k}" aria-pressed="${S.theme === k}">${t}</button>`).join("")}</div><h3>Kleidung</h3><div class="seg breit bilder" role="group" aria-label="Kleidung anzeigen als">${[["foto", "Fotos"], ["gez", "Gezeichnet"]].map(([k, t]) => `<button data-a="bild" data-v="${k}" aria-pressed="${S.bild === k}"><img src="${k === "gez" ? drawnSvg("sweatshirt", "dunkelgrün") : photoUrl("sweatshirt", "dunkelgrün")}" alt="">${t}</button>`).join("")}</div><p class="sm mut">Gezeichnet gilt überall. Eigene Fotos zeichnet unfld auf deinem Gerät ab, das Original bleibt in den Details.</p></div><div class="sec stack"><h2>Sicherung</h2><p class="sm mut">${savedTxt()}</p><button class="btn" data-a="backup">Sichern oder laden</button></div><div class="sec stack"><label class="chk"><input class="tgl" type="checkbox" role="switch" data-c="sound"${S.sound ? " checked" : ""}><span>Ton beim Scannen</span></label><button class="btn hold" data-hold="reset" data-a="holdhint"><span>Alle Daten löschen</span></button><p class="sm mut">Zum Löschen gedrückt halten.</p><p class="sm mut">unfld Prototyp ${APP_VERSION}. Outfits entstehen über feste Regeln aus Wetter, Anlass, Kalender, Farbe, Tragehistorie und deinen Bewertungen, noch ohne KI-Modell. Es gibt keine offizielle Verbindung zu Vinted.</p><p class="sm mut"><a href="bilder/quellen.html">Bildquellen der Kleiderfotos</a></p></div>`); },
  holdhint() {}, reset() { U.sim = null; closeSheet(); change("Alles gelöscht", () => { S = fresh(); }); render(); },
  day(b) { U.day = +b.dataset.v; U.unfold = true; render(); },
  occ(b) { const d = festKey(), p = planFor(d); if (p.worn) return toast("Dieses Outfit hast du schon angezogen."); const alt = lookFor(d).p; S.plans[d] = {occ:b.dataset.v, idx:0, ids:null, ...festPlan(alt || [], p)}; if (!lookFor(d).p) S.plans[d] = {occ:b.dataset.v, idx:0, ids:null}; if (!U.day && !platzVon(d)) S.occ = b.dataset.v; save(); U.unfold = true; render(); },
  // Festgehaltenes bleibt, der Rest wird neu gewählt. Kommt dabei dasselbe heraus, geht es zum nächsten Vorschlag.
  next() {
    const d = festKey(), p = planFor(d), alt = lookFor(d).p || [], f = festVon(alt), k = lookKey(alt.map(i => i.id)); if (f.length && f.length === alt.length) return toast("Alle Teile sind festgehalten. Löse mindestens ein Schloss.");
    const halt = festPlan(alt, p), war = S.plans[d], tipp = n => { S.plans[d] = {occ:p.occ, idx:p.idx + n, ids:null, ...halt}; return lookFor(d).p; }; let n = 1, neu = tipp(n); while (n < 8 && (!neu || lookKey(neu.map(i => i.id)) === k)) neu = tipp(++n);
    const gleich = !neu || lookKey(neu.map(i => i.id)) === k; if (war) S.plans[d] = war; else delete S.plans[d];
    if (gleich && f.length) return toast("Zu den festgehaltenen Teilen geht gerade nichts anderes."); if (gleich) n = 1;
    const los = () => { tipp(n); }; if (p.ids) change("Neuer Vorschlag", los); else { los(); save(); } U.unfold = true; render();
  },
  festhalten(b) {
    const n = tagVon(b) ?? undefined, p = n === undefined ? lookFor(festKey()).p : S.pack.looks[n].map(byId).filter(Boolean), s = new Set(festVon(p, n).map(i => i.id)), id = b.dataset.id; if (!s.delete(id)) s.add(id);
    if (n === undefined) (U.fest ||= {})[festKey()] = s; else { S.pack.fest = {...S.pack.fest, [n]:[...s]}; if (!s.size) delete S.pack.fest[n]; const y = $("#view").scrollTop; save(); render(); $("#view").scrollTop = y; } buzz(6); b.setAttribute("aria-pressed", s.has(id)); const t = $("#ptag") ? $("#ptag .neutxt") : $("#view :is([data-a=next],[data-a=ptagneu])"); if (t) t.textContent = neuTxt(s.size); if (!b.isConnected) tagFokus(`[data-a=festhalten][data-id="${id}"]`);
  },
  bauen() { bauSheet(); }, bauok() { bauNehmen(); }, bauleer() { bau.ids = new Set(); bauZeigen(); },
  bauset(b) { const i = byId(b.dataset.id); if (!bau || !i) return;
    // Pulli zum gewählten T-Shirt: es verschwindet nicht, sondern liegt drunter. Nimmt man ihn wieder weg, ist es wieder das Oberteil.
    const o = oberIn(bauTeile()), an = !bau.ids.has(i.id), dr = an && drueber(i, bauTeile()), war = !an && bau.drueber === i.id && bauShirt(bauTeile()); if (dr) { bau.shirt = o.id; bau.drunter = true; bau.drueber = i.id; }
    bau.ids = bauWahl(bau.ids, i); if (war) bau.ids.add(war.id); buzz(6); bauZeigen(); },
  fix() { const d = festKey(), {p, pl} = lookFor(d); S.plans[d] = {...pl, ids:p.map(i => i.id)}; save(); render(); toast("Outfit eingeplant"); },
  vote(b) {
    const d = festKey(), {p, pl} = lookFor(d), v = +b.dataset.v, k = kern(p), neu = voteOf(S.votes, p) === v ? 0 : v; let txt = neu ? "Gemerkt, davon bekommst du mehr" : "Bewertung entfernt", weg = false;
    change(() => txt, () => {
      S.votes = vote(S.votes, p, neu, today()); if (pl.worn || reiseOffen(d) !== null) { if (neu < 0) txt = "Gemerkt, davon bekommst du weniger"; return; }
      if (neu >= 0 && pl.ids) return;
      // Vorschläge sind jetzt neu sortiert: Nach Daumen runter ein deutlich anderes Outfit zeigen, sonst dasselbe stehen lassen
      const go = i => { S.plans[d] = {...pl, ids:null, idx:i}; return (lookFor(d).p || []); }, neuTeile = l => kern(l).filter(x => !k.includes(x)).length; let i = -1;
      if (neu < 0) for (const min of [2, 1]) { for (let n = 0; n < 8 && i < 0; n++) if (neuTeile(go(n)) >= min) i = n; }
      else for (let n = 0; n < 8 && i < 0; n++) if (gleich(kern(go(n)), k)) i = n;
      if (i >= 0) { go(i); weg = neu < 0; } else S.plans[d] = {...pl, ids:p.map(i => i.id)};
      if (neu < 0) txt = weg ? "Gemerkt, hier ist ein anderes Outfit" : "Gemerkt, gerade geht aber kein anderes Outfit";
    });
    U.unfold = weg; render(); const f = !weg && document.querySelector(`.urt [data-v="${v}"]`); if (f) f.focus({preventScroll:true});
  },
  unvote() { change("Bewertungen gelöscht", () => { S.votes = []; }); closeSheet(); render(); },
  wear() { const k = festKey(), d = today(), {p, pl} = lookFor(k); change("Viel Freude mit deinem Outfit", () => { const vor = Object.fromEntries(p.filter(i => i.last !== d).map(i => [i.id, i.last || ""])); p.forEach(wornNow); parken(p); S.plans[k] = {...pl, ids:p.map(i => i.id), worn:true, vor}; }); render(); },
  ptag:b => packTag(+b.dataset.v), ptausch:b => packTauschSheet(b.dataset.id, tagVon(b)),
  packneu() {
    const t = S.pack, halt = t.looks.map((l, d) => { const alt = l.map(byId).filter(Boolean), f = festVon(alt, d); return f.length ? {alt, ganz:f.length === alt.length, ...festTeilen(alt, f)} : null; }), fest = halt.some(Boolean); if (halt.every(h => h?.ganz)) return toast("Alle Teile sind festgehalten. Löse mindestens ein Schloss.");
    const neu = packNeu(t, byId, S.items, {halt:fest ? halt : null, today:today(), style:S.profile.style, weather:n => packWx(t, n), nr:U.neuNr = (U.neuNr || 0) + 1}); if (!neu) return toast(fest ? "Zu den festgehaltenen Teilen geht gerade nichts anderes." : "Mit den sauberen Teilen geht gerade kein anderes Outfit.");
    const n = neu.looks.filter((l, d) => lookKey(l) !== lookKey(t.looks[d] || [])).length, y = $("#view").scrollTop; buzz(8); change(t.zu?.length ? `${n} ${n === 1 ? "neues Outfit" : "neue Outfits"}` : `Neue Outfits für ${n} ${n === 1 ? "Tag" : "Tage"}`, () => { S.pack = neu; }); render(); $("#view").scrollTop = y; $("[data-a=packneu]")?.focus({preventScroll:true});
  },
  ptagneu() {
    const n = tagHier(); if (n === null) return; const auf = !!$("#ptag"), t = S.pack, k = n + (t.occs?.[n] || t.occ), war = (U.tagWar ||= {})[k] ||= [], alt = JSON.stringify(S), jetzt = lookKey(t.looks[n]), p = t.looks[n].map(byId).filter(Boolean), f = festVon(p, n), los = () => packAnders(t, byId, S.items, n, packWx(t, tagDes(t, n)), {style:S.profile.style, today:today(), ...festTeilen(p, f)}, war); if (f.length && f.length === p.length) return toast("Alle Teile sind festgehalten. Löse mindestens ein Schloss."); if (!war.includes(jetzt)) war.push(jetzt);
    let neu = los(); if (!neu) { war.splice(0, war.length, jetzt); neu = los(); } if (!neu) return toast(f.length ? "Zu den festgehaltenen Teilen geht gerade nichts anderes." : "Mit den sauberen Teilen geht gerade kein anderes Outfit.");
    S.pack = neu; buzz(8); if (!auf) U.unfold = true; tagZeig(n); tagFokus("[data-a=ptagneu]"); toast(`Neues Outfit für Tag ${tagDes(t, n) + 1}`, () => { S = JSON.parse(alt); tagZeig(n, auf); });
  },
  ptagocc(b) {
    const n = tagHier(); if (n === null) return; const auf = !!$("#ptag"), t = S.pack, o = b.dataset.v; if (o === (t.occs?.[n] || t.occ)) return; const alt = JSON.stringify(S), q = t.looks[n].map(byId).filter(Boolean), neu = packAnlass(t, byId, S.items, n, o, packWx(t, tagDes(t, n)), {style:S.profile.style, today:today(), ...festTeilen(q, festVon(q, n))}) || packAnlass(t, byId, S.items, n, o, packWx(t, tagDes(t, n)), {style:S.profile.style, today:today()}); if (!neu) return;
    S.pack = neu; if (!auf) U.unfold = true; tagZeig(n); tagFokus(`[data-a=ptagocc][data-v=${o}]`); toast(`Neues Outfit für ${OCCS[o][0]}`, () => { S = JSON.parse(alt); tagZeig(n, auf); });
  },
  ptagzu(b) { const vor = b.matches(".links"); tagWechsel(+b.dataset.v); const f = () => { const k = document.querySelectorAll("#ptag .tagnav button"), z = k[vor ? 0 : 1]; (z?.disabled ? k[vor ? 1 : 0] : z)?.focus({preventScroll:true}); }; calm() ? f() : setTimeout(f, 200); },
  ptagas(b) { S.look = b.dataset.v; save(); render(); packTag(+$("#ptag").dataset.day); $(`#ptag [data-a=ptagas][data-v="${S.look}"]`).focus({preventScroll:true}); },
  ptauschok(b) { const {id, to} = b.dataset, day = tagVon(b), top = $("#view").scrollTop; change(to ? `${itemName(byId(to))} kommt mit` : `${itemName(byId(id))} bleibt zu Hause${day === null ? "" : `, ${tagName(day)}`}`, () => { if (day === null && S.pack.plus) S.pack.plus = S.pack.plus.filter(x => x !== id); S.pack = packTausch(S.pack, byId, id, to, day); }); closeSheet(); render(); $("#view").scrollTop = top; },
  piece(b) { const t = b.closest("#ptag"); if (t) packTauschSheet(b.dataset.id, +t.dataset.day); else if (b.closest("#stuhl")) A.item(b); else pieceSheet(b.dataset.id); }, item(b) { const [img, side] = kartenBild(b); itemSheet(b.dataset.id, img, side); },
  swap(b) { const d = festKey(), {p, pl} = U.day < 0 ? vergWas(d) : lookFor(d), sh = shirtIn(p); let n = p.map(i => i.id === b.dataset.id ? byId(b.dataset.to) : i).filter(Boolean); if (sh && shirtIn(n) !== sh) n = n.filter(i => i !== sh); if (U.day < 0) return vergNeu(`${vergTag(tagDatum(d))} ist geändert`, () => vergSetzen(d, n.map(i => i.id), vergWas(d).occ)); const los = () => { S.plans[d] = {...pl, ids:n.map(i => i.id)}; return ausKoffer(n, d); }; closeSheet(); if (n.some(i => kofferWeg(d).has(i.id))) { let t; change(() => t, () => { t = los(); }); } else { los(); save(); } render(); },
  more:b => moreSheet(b.dataset.id),
  tint:b => tintSheet(b.dataset.id), farbe:b => tintSheet(b.dataset.id, false),
  bild(b) { S.bild = b.dataset.v; save(); render(); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); },
  ...MUSTER, ...TASCHEN_A, ...ENTWURF,
  theme(b) { S.theme = b.dataset.v; save(); theme(); b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); },
  typen(b) { typSheet(b.dataset.id); }, typset(b) { if (byId(b.dataset.id).type === b.dataset.v) itemSheet(b.dataset.id); else setType(b.dataset.id, b.dataset.v); },
  regalan(b) { if ((S.regal || "") === b.dataset.v) return; S.regal = b.dataset.v; regalAuf = true; save(); render(); $(`#view [data-a=regalan][data-v="${S.regal}"]`).focus({preventScroll:true}); },
  kartentipp(b) { A.karte(b); if (doppelTipp(b)) zoomOeffnen(b.dataset.id, b); },
  karte(b) {
    const i = byId(b.dataset.id), w = b.querySelector(".dw"), an = b.getAttribute("aria-pressed") !== "true", h = b.dataset.v === "h"; if (!i) return;
    if (!w.children[1]) { w.insertAdjacentHTML("beforeend", `<span class="th rs">${h ? pic(i) : picRueck(i)}</span>`); void w.offsetWidth; }
    buzz(6); b.setAttribute("aria-pressed", an); b.setAttribute("aria-label", `${itemName(i)} umdrehen, ${an !== h ? "Vorderseite" : "Rückseite"} zeigen`);
  },
  // Teil aus dem Outfit nehmen. Am letzten Teil einer Reise ist Schluss, unter Heute kommt dann ein neuer Vorschlag.
  raus(b) {
    const id = b.dataset.id, i = byId(id), day = tagVon(b), up = lift(b.closest(".swr").querySelectorAll(".th:not(.rs) img")); if (!i) return; buzz(8);
    if (day !== null) {
      const l = S.pack.looks[day]; if (l.length < 2) return toast("Das letzte Teil bleibt. Wähle „Anderes Outfit“ für einen neuen Look."); const alt = JSON.stringify(S), auf = !!$("#ptag");
      S.pack = packTausch(S.pack, byId, id, "", day); tagZeig(day); return toast(`${itemName(i)} bleibt an Tag ${tagDes(S.pack, day) + 1} im Schrank`, () => { S = JSON.parse(alt); tagZeig(day, auf); });
    }
    const d = festKey(), {p, pl} = lookFor(d); if (!p || pl.worn) return; const ids = p.filter(x => x !== i).map(x => x.id), top = $("#view").scrollTop;
    change(`${itemName(i)} ist wieder im Schrank`, () => { const n = {...pl, ids:ids.length ? ids : null}; if (n.must === id) delete n.must; if (n.unter === id) delete n.unter; if (n.fest) n.fest = n.fest.filter(x => x !== id); S.plans[d] = n; }); flip(render); $("#view").scrollTop = top; flyTab(up, "schrank");
  },
  // Heutiges Outfit austragen: Zähler zurück, „Zuletzt getragen“ wie davor. Was inzwischen selbst zurückgesetzt wurde, bleibt so.
  tagnull() {
    const key = festKey(), d = today(), pl = S.plans[key]; if (!pl?.worn) return; const neben = Array.from({length:plaetze(d)}, (_, s) => tagKey(d, s)).filter(k => k !== key).map(k => S.plans[k]).filter(q => q?.worn); const p = pl.ids.map(byId).filter(Boolean), da = i => Object.entries(S.plans).map(([x, q]) => [tagDatum(x), q]).filter(([x, q]) => x < d && q.worn && q.ids?.includes(i.id) && !(i.ab && x <= i.ab)).map(([x]) => x).sort().pop() || null; buzz(8);
    change(neben.length ? "Dieses Outfit ist zurückgesetzt" : "Heute ist zurückgesetzt, nichts gilt als getragen", () => { for (const i of p) {
      // Steckt es auch in einem anderen Outfit von heute, bleibt es getragen
      const q = neben.find(x => x.ids?.includes(i.id)); if (q) { if (q.vor && pl.vor && i.id in pl.vor) q.vor[i.id] = pl.vor[i.id]; continue; } if (i.park === d) delete i.park; if (i.last !== d || pl.vor && !(i.id in pl.vor)) continue; i.wears = Math.max(0, i.wears - 1); i.used = Math.max(0, (i.used || 0) - 1); i.last = pl.vor ? pl.vor[i.id] || null : da(i); } const {worn, vor, ...rest} = pl; S.plans[key] = rest; }); render();
  },
  // Tragezähler eines Teils löschen. ab = Tag des Zurücksetzens, davor zählt es auch im Rückblick nicht mehr.
  nullfrage(b) {
    const i = byId(b.dataset.id); if (!i) return;
    sheet("Getragen zurücksetzen?", `<div class="stack"><div class="hero" style="height:170px">${foto(i)}</div><div class="note warn" role="alert"><b>${esc(itemName(i))}</b> steht danach wieder auf „0-mal getragen“${i.wears ? `. Bisher waren es ${i.wears}-mal` : ""}. Auch „Zuletzt getragen“ und die Zählung im Rückblick werden gelöscht.</div><p class="sm mut">Ob es sauber oder in der Wäsche ist, bleibt unverändert.</p><button class="btn weg" data-a="nullen" data-id="${i.id}">Ja, zurücksetzen</button><button class="btn" data-a="item" data-id="${i.id}">Abbrechen</button></div>`);
  },
  nullen(b) { const i = byId(b.dataset.id); buzz(8); closeSheet(); change(`${itemName(i)}: Getragen zurückgesetzt`, () => { i.wears = 0; i.last = null; i.ab = today(); }); render(); },
  ...RUECKBLICK, gestern:() => gesternNehmen(), frueher:() => fruehSheet(), fruehok:b => fruehNehmen(b.dataset.k), unter:unterWahl, tauschf:tauschFilter, ...STUHLA, ...KOFFERA, ...REISEWXA, ...REISETAGA, ...MEHRA, ...VERGA, stuhlzeigen() { S.regal = "stuhl"; save(); go("schrank"); },
  regal(b) { if (regalVor(b)) A.item(b); },
  lookas(b) { if ((S.look || "") === b.dataset.v) return; S.look = b.dataset.v; save(); U.unfold = true; render(); $(`#view [data-a=lookas][data-v="${S.look}"]`).focus({preventScroll:true}); if (S.look) $("#view .look").scrollIntoView({block:"start", behavior:calm() ? "auto" : "smooth"}); },
  tnway(b) { if (tn.mode === b.dataset.v) return; stopCam(); tn.mode = b.dataset.v; drawTint(); $(`#tn [data-a=tnway][data-v="${tn.mode}"]`).focus({preventScroll:true}); },
  async blitz(b) {
    const t = stream?.getVideoTracks()[0], an = b.getAttribute("aria-pressed") !== "true"; if (!t) return;
    try { await t.applyConstraints({advanced:[{torch:an}]}); b.setAttribute("aria-pressed", an); buzz(8); } catch (e) { toast("Der Blitz lässt sich gerade nicht schalten."); }
  },
  camhold() { stopCam(); buzz(20); if (!tn) { ew.weg = "frei"; ewZeigen(); return $("#mix").focus({preventScroll:true}); } tn.mode = "frei"; drawTint(); $("#mix").focus({preventScroll:true}); },
  tncol(b) { tn.hex = null; tn.col = b.dataset.v; drawTint(); $(`#tn [data-v="${tn.col}"]`).focus({preventScroll:true}); if (tn.foto) tintShow(byId(tn.id), tn.col); },
  async tnsave(b) {
    const me = tn, i = byId(tn.id), color = tn.col, want = tn.hex || color; if (!color || b.disabled) return; b.disabled = true; stopCam(); let o;
    if (!tn.foto) {
      const id = i.id, old = JSON.stringify(S); if (want === ewFarbe(i)) return itemSheet(id); i.color = color; if (i.entwurf) { i.entwurf = {...i.entwurf}; if (tn.genau && tn.hex) i.entwurf.hex = tn.hex; else delete i.entwurf.hex; } if (!save()) { S = JSON.parse(old); return drawTint(); }
      render(); itemSheet(id); $("[data-a=farbe]").focus({preventScroll:true}); return toast(me.genau && me.hex ? "Dein Teil hat jetzt deine eigene Farbe" : `Dein Teil ist jetzt ${color}`, () => { S = JSON.parse(old); save(); flip(render); });
    }
    try { o = await tintBoth(i, want); } catch (e) { if (tn === me) drawTint(); return toast("Das Foto lässt sich gerade nicht einfärben."); }
    if (tn !== me) return; const old = JSON.stringify(S); Object.assign(i, o, {color}); if (!save()) { S = JSON.parse(old); return drawTint(); }
    closeSheet(); render(); toast(want === color ? `Dein Teil ist jetzt ${color}` : "Dein Teil hat jetzt deine eigene Farbe", () => { S = JSON.parse(old); save(); flip(render); });
  },
  wash:() => go("wash"),
  washed(b) {
    const i = byId(b.dataset.id), sh = b.closest(".sheet"), was = !wearsLeft(i), up = was ? lift((sh || b.closest(".li")).querySelectorAll(sh ? ".hero img" : ".th img")) : []; if (sh) closeSheet();
    change(was ? `${itemName(i)} ist wieder im Schrank` : `${itemName(i)} ist wieder sauber`, () => clean(i));
    if (sh) render(); else { flip(render); ($("#view .out") || $("#view [data-a=washpick]")).focus({preventScroll:true}); }
    flyTab(up, "schrank");
  },
  washput(b) { const i = byId(b.dataset.id), up = lift($("#over").querySelectorAll(".hero img")); closeSheet(); change(`${itemName(i)} liegt in der Wäsche`, () => insWaschen(i)); render(); flyTab(up, "wash"); },
  washpick:() => washPick(),
  wptog(b) { const id = b.dataset.id, on = !wp.has(id), n = (on ? wp.add(id) : wp.delete(id), wp.size), g = $("#wpgo"); b.setAttribute("aria-pressed", on); g.disabled = !n; g.textContent = n ? `${n} ${n === 1 ? "Teil" : "Teile"} ${wp.stuhl ? "ablegen" : "in die Wäsche"}` : "Teile auswählen"; },
  wpgo() {
    const n = wp.size; if (!n) return; if (wp.stuhl) { closeSheet(); change(`${n} ${n === 1 ? "Teil lüftet" : "Teile lüften"} jetzt ${ort().auf}`, () => { for (const i of S.items) if (wp.has(i.id)) i.park = today(); }); return flip(render); } const ids = new Set(S.items.filter(i => wp.has(i.id)).map(i => i.id)), up = lift([...ids].map(id => $(`#over .pickw[data-id="${id}"] img`)).filter(Boolean)); closeSheet(); change(n === 1 ? "1 Teil liegt in der Wäsche" : `${n} Teile liegen in der Wäsche`, () => { for (const i of S.items) if (wp.has(i.id)) insWaschen(i); }); U.neu = calm() ? null : ids;
    if (U.tab === "wash") { render(); $("#view").scrollTop = 0; } else go("wash"); fly(up, $("#wm .glass"), 60);
  },
  washtypes(b) { typesSheet(b.dataset.v); },
  washsame(b) { const t = b.dataset.v; for (const i of S.items) if (i.type === t) delete i.max; save(); render(); drawTypes(t); },
  washall() {
    if (washing) return; const ids = new Set(inWash().map(i => i.id)), m = $("#wm"), end = () => { const from = U.tab === "wash" && !$("#over").firstChild ? packFrom() : null, l = S.items.filter(i => ids.has(i.id)); washing = 0; change("Alles wieder sauber im Schrank", () => { for (const i of S.items) if (ids.has(i.id)) clean(i); }); render(); packAway(l, S.items.filter(i => wearsLeft(i)), from); };
    if (calm() || !m) return end();
    m.classList.add("run"); $("#view [data-a=washall]").textContent = "Wird gewaschen"; $("#view").querySelectorAll(".stack .btn,.out").forEach(x => { x.disabled = true; }); if (m.scrollIntoView) m.scrollIntoView({block:"nearest", behavior:"smooth"});
    washing = setTimeout(end, 2600);
  },
  mccol(b) { const k = b.dataset.v, x = mc.cols.indexOf(k); if (x >= 0) mc.cols.splice(x, 1); else mc.cols.push(k); drawMore(); if (mc.foto) tintShow(byId(mc.id), mc.cols.at(-1)); $(`#mc [data-v="${k}"]`).focus(); },
  async mcadd(b) {
    if (!mc || mc.busy) return; if (!mc.cols.length) { const e = $("#mcerr"); e.textContent = "Wähle zuerst mindestens eine Farbe."; e.hidden = false; e.scrollIntoView({block:"nearest"}); return shake($("#mc .sw")); }
    const i = byId(mc.id), cols = mc.cols, base = {type:i.type};
    for (const k of ["name", "brand", "material", "origin", "care", "impact"]) if (i[k]) base[k] = i[k];
    if (i.max !== undefined) base.max = i.max;
    for (const k of ["muster", "print", "printb", "tasche", "entwurf"]) if (i[k]) base[k] = i[k];
    if (base.entwurf?.hex) { base.entwurf = {...base.entwurf}; delete base.entwurf.hex; }
    // Erst einfärben, dann in einem Schritt speichern. Reicht der Platz nicht, bleibt alles beim Alten.
    let ph = {}; const me = mc;
    if (mc.foto) { mc.busy = true; b.disabled = true; b.textContent = "Wird eingefärbt"; try { for (const c of cols) { await new Promise(r => setTimeout(r)); if (mc !== me) return; ph[c] = await tintBoth(i, c); } } catch (e) { if (mc !== me) return; mc.busy = false; drawMore(); return toast("Dein Foto lässt sich nicht einfärben. Schalte „Mein Foto einfärben“ aus, dann klappt es ohne."); } if (mc !== me) return; mc.busy = false; const all = S.items; S.items = [...all, ...cols.map(color => ({...base, id:uid(), type:i.type, color, ...ph[color]}))]; const fits = save(); S.items = all; if (!fits) { save(); drawMore(); return; } }
    closeSheet(); change(cols.length > 1 ? `${cols.length} Teile hängen jetzt im Schrank` : `${i.name || TYPES[i.type].n} in ${cols[0]} hängt jetzt im Schrank`, () => { for (const color of cols) addItem({...base, color, ...ph[color]}); }); U.cat = "alle"; U.tab === "schrank" ? flip(render) : go("schrank");
  },
  restyle:b => restyle(b.dataset.id), sell:b => sellSheet(b.dataset.id), itemphoto:b => photo(b.dataset.id, !!b.closest("#lsimg")),
  del(b) { const id = b.dataset.id; change("Teil entfernt", () => { S.items = S.items.filter(i => i.id !== id); }); closeSheet(); flip(render); },
  // Bleibt ein halbes Jahr aus der Verkaufsliste
  keep(b) { const id = b.dataset.id; closeSheet(); change("Behalten. In 6 Monaten fragen wir wieder.", () => { byId(id).keep = today(); }); flip(render); },
  find() { U.q = ""; U.cat = "alle"; render(); const f = $(".fbar"); f.querySelector("input").focus({preventScroll:true}); if (calm()) return; const w = f.offsetWidth - 44, o = {duration:320, easing:"cubic-bezier(.22,1,.36,1)"}; f.animate([{clipPath:`inset(0 0 0 ${w}px round 24px)`}, {clipPath:"inset(0 round 24px)"}], o); f.querySelector("svg").animate([{transform:`translateX(${w}px)`}, {transform:"none"}], o); },
  unfind() { U.q = null; render(); const l = $(".lens"); if (!l) return; l.focus({preventScroll:true}); if (!calm()) l.animate([{transform:`translateX(${-($(".find").offsetWidth - 44)}px)`}, {transform:"none"}], {duration:320, easing:"cubic-bezier(.22,1,.36,1)"}); },
  findall() { U.cat = "alle"; render(); },
  backphoto:b => photo(b.dataset.id, false, true),
  backdel(b) { const i = byId(b.dataset.id); closeSheet(); change("Rückseite entfernt", () => { delete i.back; }); render(); },
  // Gespeichertes Foto drehen. Schnelle Tipps laufen nacheinander.
  imgturn(b) { const id = b.dataset.id, k = $("#sides [data-v=back][aria-pressed=true]") ? "back" : "photo"; buzz(8); turning = turning.then(() => turnSaved(id, k)).catch(() => toast("Das Foto lässt sich gerade nicht drehen.")); },
  // Teil umdrehen
  gross(b) { zoomOeffnen(b.dataset.id); },
  wenden() { $("#sides [aria-pressed=false]")?.click(); },
  regalum(b) {
    const f = b.closest(".rf"), i = byId(f.dataset.jetzt), e = f.querySelector(`.bahn [data-id="${i.id}"] span`); i.rueck = !vonHinten(i); save(); buzz(8);
    const neu = () => { e.innerHTML = picSchrank(i); return e.firstChild; }; if (calm()) return neu();
    e.firstChild.animate([{transform:"none"}, {transform:"scaleX(0)"}], {duration:130, easing:"ease-in"}).onfinish = () => neu().animate([{transform:"scaleX(0)"}, {transform:"none"}], {duration:240, easing:"cubic-bezier(.22,1,.36,1)"});
  },
  side(b) {
    const i = byId(b.dataset.id), im = $("#over .hero .pic,#over .hero .gar"), v = b.dataset.v, src = seitenBild(i, v); if (!im || im.getAttribute("src") === src) return;
    document.querySelectorAll("#sides .chip").forEach(x => x.setAttribute("aria-pressed", x === b)); buzz(8); const dreh = $("#over .hero .turn"); if (dreh) dreh.hidden = v === "back" && !i.back;
    if (calm()) { im.src = src; return; }
    im.getAnimations().forEach(a => a.cancel()); im.animate([{transform:"none"}, {transform:"scaleX(0)"}], {duration:130, easing:"ease-in"}).onfinish = () => { im.src = src; im.animate([{transform:"scaleX(0)"}, {transform:"none"}], {duration:240, easing:"cubic-bezier(.22,1,.36,1)"}); };
  },
  cat(b) { U.cat = b.dataset.v; render(); }, add:addSheet, swipe:() => swipe(false), scan, photo:() => photo(),
  verlauf() {
    sheet("Versionsverlauf", `<div class="stack"><p class="mut">Neue Versionen lädt die App von selbst.</p><button class="btn" data-a="updcheck">Nach Update suchen</button>
    <div class="log">${VERLAUF.map((x, i) => `<div><h3>${x.v}<span>${i ? "" : "Installiert, "}${new Date(x.d + "T12:00").toLocaleDateString("de-DE", {day:"numeric", month:"long", year:"numeric"})}</span></h3><ul>${x.t.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}</div></div>`);
  },
  async updcheck(b) {
    busy(b, true); const r = await upd.check(); if (!b.isConnected) return; busy(b, false);
    toast(r === null ? "Gerade keine Verbindung. Versuche es später noch einmal." : r ? "Neue Version wird geladen" : "Du hast die neueste Version"); if (r) closeSheet();
  },
  backup:() => backupSheet(),
  bksave() { download(backupFile()); try { localStorage.setItem("unfld-gesichert", today()); } catch (e) {} keep(); closeSheet(); toast("Sicherung gespeichert"); },
  bkload() {
    if (!bk) return; const old = S, raw = JSON.stringify(old); S = bk.S; const ok = save(); if (!ok) { S = old; return; }
    const back = () => { S = JSON.parse(raw); save(); U.day = 0; U.cat = "alle"; go("heute"); if (!S.ready) render(); loadWeather(); };
    U.sim = null; U.day = 0; U.cat = "alle"; closeSheet(); keep(); go("schrank"); loadWeather(); toast("Sicherung geladen", back);
  },
  cal:() => calSheet(), calclear() { setCal("Kalender entfernt", () => { S.cal = null; }); },
  imgsave() { if (!ls || !ls.files) return; ls.files.forEach(download); toast(ls.files.length > 1 ? "2 Bilder gespeichert" : "Bild gespeichert"); },
  async imgshare() { if (!ls || !ls.files) return; try { await navigator.share({files:ls.files, title:$("#lst").value}); } catch (e) { if (e.name !== "AbortError") toast("Teilen klappt hier nicht. Speichere das Bild stattdessen."); } },
  weather() { const w = U.sim || {temp:Math.round(dayWeather(addDays(today(), U.day)).temp), wet:dayWeather(addDays(today(), U.day)).wet}; sheet("Wetter ausprobieren", `<form data-f="sim" class="stack" style="gap:18px"><p>Stell ein Wetter ein und sieh, wie sich dein Outfit ändert.</p><label class="field"><span>Gefühlt <output id="simt">${w.temp}</output> °C</span><input type="range" name="temp" min="-8" max="34" value="${w.temp}" data-c="simt"></label><label class="chk"><input class="tgl" type="checkbox" role="switch" name="wet"${w.wet ? " checked" : ""}><span>Es regnet</span></label><button class="btn main">Outfit anpassen</button><button type="button" class="btn" data-a="real">Echtes Wetter nutzen</button></form>`); },
  real() { U.sim = null; closeSheet(); clearOpen(); if (S.profile.lat === null) { toast("Trag im Profil deinen Ort ein."); render(); } else { U.unfold = true; render(); loadWeather(); } },
  swcol(b) { if (sw.m.fly) return; const k = b.dataset.v, i = sw.cols.indexOf(k); if (i >= 0) sw.cols.splice(i, 1); else sw.cols.push(k); if (!sw.cols.length) sw.cols = [k]; drawCard(); $(`#sw [data-v="${k}"]`).focus(); },
  // Schon Durchgesehenes bleibt vorn, der Rest richtet sich nach der Auswahl
  swg(b) { if (sw.m && sw.m.fly) sw.m.fly(); const v = b.dataset.v, seen = sw.deck.slice(0, sw.n), was = sw.deck[sw.n]; S.profile.gender = v === "alle" ? "" : v; save(); sw.deck = [...seen, ...deckFor(S.profile.gender).filter(c => !seen.includes(c))]; if (sw.deck[sw.n] !== was) { sw.cols = null; sw.all = false; } drawCard(); $(`#sw [data-v="${v}"]`)?.focus({preventScroll:true}); },
  swall() { if (sw.m.fly) return; sw.all = true; drawCard(); $("#sw .sw button").focus(); },
  swyes:() => decide(true), swno:() => decide(false),
  swundo() { if (sw.m && sw.m.fly) sw.m.fly(); if (!sw.n) return; const ids = sw.log.pop(); S.items = S.items.filter(i => !ids.includes(i.id)); sw.n--; sw.cols = null; sw.all = false; drawCard(); },
  swdone() { if (sw && sw.m && sw.m.fly) sw.m.fly(); S.ready = true; save(); keep(); go("heute"); },
  dpp:b => showDpp(b.dataset.v),
  dppadd(b) { const {impact, ...d} = DPP[b.dataset.v]; addItem({...d, impact}); save(); closeSheet(); if (S.ready) go("schrank"); toast(`${d.name} hängt jetzt in deinem Schrank`); },
  phcut() { ph.mu ? musterStep() : cutStep(); $("#over .sheet").scrollTop = 0; },
  phcrop() { const f = $("#ph form"); if (f && !ph.mu) ph.form = Object.fromEntries(new FormData(f)); cropStep(); $("#over .sheet").scrollTop = 0; },
  phturn() { turnPhoto(); buzz(8); cropStep(); $("#ph [data-a=phturn]").focus({preventScroll:true}); },
  phzoom(b) { const f = +b.dataset.v; ph.zoom(f); if (b.disabled) $(f ? `.zoom [data-v="${f > 1 ? .667 : 1.5}"]` : '.zoom [data-v="1.5"]').focus({preventScroll:true}); },
  phtool(b) { ph.tool = b.dataset.v; drawCut(); },
  phundo() { const h = ph.hist.pop(); if (!h) return; Object.assign(ph, h); $("#ph [data-c=tol]").value = ph.tol; buzz(8); drawCut(); },
  pick(b) { if (pf) choosePick(b.dataset.v); },
  phuncol(b) { phMark(); if (b.dataset.v === "auto") ph.auto = false; else ph.picks.splice(+b.dataset.v, 1); drawCut(); },
  phsave() { const t = byId(ph.target), sell = ph.sell, url = t && phUrl(); if (!url) return; const k = ph.back ? "back" : "photo", old = t[k], gez = t.gez; t[k] = url; if (!sell && !gezeichnet() && k === "photo") { if (phAlsGez()) t.gez = true; else delete t.gez; } if (!save()) { if (old) t[k] = old; else delete t[k]; if (gez) t.gez = gez; else delete t.gez; return; } render(); sell ? sellSheet(t.id) : itemSheet(t.id, null, k); },
  async copy(b) { const t = $("#lst").value + "\n\n" + $("#lsx").value; try { await navigator.clipboard.writeText(t); buzz(15); b.classList.add("ok"); $("#copied").textContent = "Titel und Beschreibung kopiert"; clearTimeout(b.t); b.t = setTimeout(() => { b.classList.remove("ok"); const c = $("#copied"); if (c) c.textContent = ""; }, 1800); } catch (e) { $("#lsx").select(); toast("Kopieren blockiert. Der Text ist markiert, kopiere ihn von Hand."); } },
  sold(b) {
    const id = b.dataset.id, price = Math.max(0, Math.round(+$("#lsp").value) || 0); closeSheet(); if (U.tab !== "kreislauf") go("kreislauf");
    const row = $(`[data-row="${id}"]`), end = () => { change(`Verkauft für ${price} €. Platz für Neues!`, () => { const i = byId(id); S.sold.push({name:itemName(i), price, date:today()}); S.items = S.items.filter(x => x.id !== id); }); if (U.tab === "kreislauf") flip(render); };
    if (row && !calm()) { row.classList.add("gone"); setTimeout(end, 520); } else end();
  },
  packnew() { packEnde("Bereit für die nächste Reise"); }, packweg() { packEnde("Reise abgebrochen"); },
  packdel() { const t = S.pack || S.packAlt; if (!t) return; buzz(8); change(`Reise ${t.dest} gelöscht`, () => { S.pack = S.packAlt = null; }); U.packEdit = false; render(); $("#view").scrollTop = 0; },
  packback() { change("Reise ist wieder da", () => { S.pack = S.packAlt; S.packAlt = null; }); render(); $("#view").scrollTop = 0; },
  packedit() { for (const k in pk) if (k in S.pack) pk[k] = S.pack[k]; pk.occs = Object.fromEntries(Object.entries(S.pack.occs || {}).filter(([d]) => d < (S.pack.zu?.length ? grundTage(S.pack) : S.pack.days))); pk.wie = Object.values(pk.occs).find(o => FEIN.includes(o)) || pk.wie; U.packEdit = true; render(); $("#view").scrollTop = 0; $("#view").focus({preventScroll:true}); },
  packstay() { U.packEdit = false; render(); $("#view").scrollTop = 0; },
  pkfein(b) { const d = b.dataset.v; readPack(b.closest("form")); if (pk.occs[d]) delete pk.occs[d]; else pk.occs[d] = pk.wie; buzz(6); $("#pkfein").innerHTML = packFein(); $(`#pkfein [data-v="${d}"]`).focus({preventScroll:true}); },
  pkwie(b) { pk.wie = b.dataset.v; for (const d in pk.occs) pk.occs[d] = pk.wie; $("#pkfein").innerHTML = packFein(); $(`#pkfein [data-v=${pk.wie}]`).focus({preventScroll:true}); },
  pkocc:b => rePack("occ", b), pkmode:b => rePack("mode", b), pkgear:b => rePack("gear", b),
  async tour(b) {
    const v = b.dataset.v; if (!S.ready) loadDemo("johanna");
    if (v === "swipe") { go("schrank"); swipe(false); } else if (v === "scan") { go("schrank"); scan(); } else if (v === "gap") { go("kreislauf"); const h = [...document.querySelectorAll("#view h2")].pop(); h.scrollIntoView({block:"start"}); } else go(v);
  }
};
const rePack = (k, b) => { readPack(b.closest("form")); pk[k] = b.dataset.v; const y = $("#view").scrollTop; render(); $("#view").scrollTop = y; };
// Wetter geändert: noch nicht getragene Pläne neu berechnen
const clearOpen = () => { for (const d in S.plans) if (!S.plans[d].worn) { S.plans[d].ids = null; S.plans[d].idx = 0; } save(); };

document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if (b && e.detail && b.matches(".li[data-a=item],.it[data-a=item]") && e.target.closest(".th")) return bildOeffnen(b); if (b) return A[b.dataset.a](b);
  if (e.target.classList.contains("dim")) closeSheet();
});
// Tipp in die Auswahlliste lässt den Cursor im Suchfeld, daneben schließt sie
document.addEventListener("mousedown", e => { if (pf && e.target.closest("#plist")) e.preventDefault(); });
document.addEventListener("focusin", e => { if (e.target.dataset.c === "pick" && ph) openPick(e.target); });
document.addEventListener("focusout", e => { if (pf && e.target === pf.el && document.hasFocus()) closePick(); });
document.addEventListener("keydown", e => {
  if (pf && e.target === pf.el) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const n = pf.l.length; if (n) { pf.i = e.key === "ArrowDown" ? (pf.i + 1) % n : (pf.i < 1 ? n : pf.i) - 1; markPick(); } return; }
    if (e.key === "Enter") { e.preventDefault(); if (pf.i >= 0) choosePick(pf.l[pf.i]); return; }
    if (e.key === "Escape") { e.preventDefault(); choosePick(); return; }
  }
  if (e.key === "Escape") { if ($("#over").firstChild) closeSheet(); else if (U.q !== null && U.tab === "schrank") { e.preventDefault(); A.unfind(); } }
  if (sw && sw.deck[sw.n] && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); decide(e.key === "ArrowRight"); }
});
document.addEventListener("input", e => {
  const c = e.target.dataset.c;
  if (e.target.form?.dataset.f === "pack" && /^(days|start)$/.test(e.target.name)) { readPack(e.target.form); $("#pkfein").innerHTML = packFein(); }
  if (c === "typ") $("#typl").innerHTML = typRows(byId(e.target.dataset.id), e.target.value.trim());
  if (c === "find") { U.q = e.target.value; $("#hits").innerHTML = hits(); }
  if (c === "pick" && ph) { if (!pf) openPick(e.target); else drawPick(); }
  if (c === "simt") $("#simt").value = e.target.value;
  if (musterInput(e.target)) return; if (e.target.dataset.c === "tbg" && tb) { tb.g = +e.target.value; return taschenZeigen(); }
  if (c === "tol" && ph) { if (!ph.slide) { phMark(); ph.slide = true; } ph.tol = +e.target.value; drawCut(); }
  if (c === "ls" && ls) { const i = byId(ls.id); ls[e.target.name] = e.target.value.trim(); const l = listing(i, ls); $("#lst").value = l.title; $("#lsx").value = l.text; if (e.target.name === "cond") $("#lsp").value = priceFor(i, ls.cond); }
});
document.addEventListener("invalid", e => shake(e.target), true);
document.addEventListener("change", e => {
  const el = e.target, c = el.dataset.c;
  if (c === "file" && el.files[0]) gotFile(el.files[0]);
  if (c === "pipfile" && el.files[0] && fz()) { if (!tn) ew.pip = el.files[0]; pipStart(el.files[0]); el.value = ""; }
  if (c === "calfile" && el.files[0]) { gotCal(el.files[0]); el.value = ""; }
  if (c === "bkfile" && el.files[0]) { gotBackup(el.files[0]); el.value = ""; }
  if (el.matches(".tgl")) buzz(8);
  if (c === "sound") { S.sound = el.checked; save(); if (S.sound) pling(); }
  if (c === "cut" && ph) { ph.cut = el.checked; $("#phbg").hidden = $("#phtools").hidden = !ph.cut; drawCut(); }
  if (c === "tol" && ph) ph.slide = false;
  if (c === "pen" && ph) ph.pen = +el.value;
  if (c === "last" && el.value) { const i = byId(el.dataset.id); if (el.value === "0") wornNow(i); else i.last = addDays(today(), -el.value); save(); render(); itemSheet(i.id); }
  if (c === "washmax") { const i = byId(el.dataset.id), n = +el.value; if (n === washType(i.type)) delete i.max; else i.max = n; save(); render(); itemSheet(i.id); $("[data-c=washmax]").focus({preventScroll:true}); }
  if (c === "rueck") { byId(el.dataset.id).rueck = el.checked; save(); render(); }
  if (c === "alsgez") { const i = byId(el.dataset.id); if (el.checked) { i.gez = true; delete i.vorlage; } else delete i.gez; save(); render(); el.closest("label").querySelector(".pt").innerHTML = pic(i); }
  if (c === "phgez" && ph) { S.fotoGez = el.checked; save(); phZeichnen(); }
  if (c === "abfoto") { const i = byId(el.dataset.id); if (el.checked) delete i.vorlage; else i.vorlage = true; save(); render(); el.closest("label").querySelector(".pt").innerHTML = pic(i); }
  if (c === "tnfoto") { tn.foto = el.checked; tintNo++; stopCam(); drawTint(); if (tn.foto && !tn.hex) tintShow(byId(tn.id), tn.col); $("#tn [data-c=tnfoto]").focus({preventScroll:true}); }
  if (c === "mcfoto") { mc.foto = el.checked; drawMore(); if (mc.foto) tintShow(byId(mc.id), mc.cols.at(-1)); $("#mc [data-c=mcfoto]").focus({preventScroll:true}); }
  if (c === "washtype") { const t = el.dataset.v, n = +el.value; if (n === (WASH[t] || 0)) delete S.wash[t]; else S.wash[t] = n; save(); render(); drawTypes(t); }
  if (c === "baushirt" && bau) { bau.drunter = el.checked; bauZeigen(); }
  if (c === "drunter") {
    const d = festKey(), {p, pl, left} = lookFor(d), rn = reiseOffen(d);
    if (rn !== null) { const s = el.checked && shirtFuer(p, d, S.items.filter(i => left(i) > 0)); tagSetzen(rn, [...ohneShirt(p), s].filter(Boolean).map(i => i.id)); tagZeig(rn, false); return tagFokus("[data-c=drunter]"); }
    S.drunter = el.checked;
    if (pl.ids) { const s = el.checked && shirtFuer(p, d, S.items.filter(i => left(i) > 0)); S.plans[d] = {...pl, ids:[...ohneShirt(p), s].filter(Boolean).map(i => i.id)}; }
    save(); render(); $("[data-c=drunter]")?.focus({preventScroll:true});
  }
  if (c === "pack") { const d = S.pack.done, k = d.indexOf(el.value); if (el.checked && k < 0) d.push(el.value); if (!el.checked && k >= 0) d.splice(k, 1); save(); const v = el.value, y = $("#view").scrollTop; render(); if (U.tab === "heute" && !el.closest("#ptag")) { buzz(6); $("#view").scrollTop = y; return tagFokus(`[data-c=pack][value="${v}"]`); } if (el.closest("#ptag")) { buzz(6); $("#view").scrollTop = y; return; } [...document.querySelectorAll("[data-c=pack]")].find(x => x.value === v)?.focus({preventScroll:true}); }
});
document.addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target, k = f.dataset.f, er = f.querySelector(".err"), btn = f.querySelector(".btn.main");
  const err = (t, field) => { er.textContent = t; er.hidden = false; if (field) { field.setAttribute("aria-invalid", "true"); field.focus(); } shake(field || btn); };
  if (er) er.hidden = true; f.querySelectorAll("[aria-invalid]").forEach(x => x.removeAttribute("aria-invalid"));
  if (k === "find") f.elements[0].blur();
  if (k === "eigen") eigenDazu(f.elements.t.value);
  if (k === "sim") { U.sim = {temp:+f.elements.temp.value, wet:f.elements.wet.checked}; clearOpen(); closeSheet(); U.unfold = true; render(); }
  if (k === "cal") {
    const e = {date:f.elements.date.value, time:f.elements.time.value, title:f.elements.title.value.trim()}; if (!e.title) return err("Trag ein, was ansteht.", f.elements.title);
    U.day = Math.max(0, Math.min(6, daysBetween(today(), e.date)));
    setCal(calOcc(e.title) ? `Eingetragen, Anlass: ${OCCS[calOcc(e.title)][0]}` : "Eingetragen. Den Anlass wählst du selbst.", () => { S.cal = {events:[...(S.cal && !S.cal.demo ? S.cal.events : []), e]}; });
  }
  if (k === "photo") { const url = phUrl(); if (!url) return; const i = addItem({type:f.elements.type.value, color:f.elements.color.value, name:f.elements.name.value.trim() || undefined, photo:url, ...(phAlsGez() ? {gez:true} : {})}); if (!save()) { S.items = S.items.filter(x => x !== i); return; } if (e.submitter?.value === "back") { render(); return photo(i.id, false, "neu"); } closeSheet(); go("schrank"); toast("Dein Teil hängt jetzt im Schrank"); }
  if (k === "pack") { busy(btn, true); await makePack(f, t => err(t, f.elements.dest), () => success(btn)); if (btn.isConnected) busy(btn, false); }
  if (k === "profile") {
    const city = f.elements.city.value.trim(), p = {...S.profile, name:f.elements.name.value.trim(), style:f.elements.style.value}; if (f.elements.gender) p.gender = f.elements.gender.value === "alle" ? "" : f.elements.gender.value;
    if (!city) Object.assign(p, {city:"", lat:null, lon:null});
    else if (city !== S.profile.city || p.lat === null) {
      busy(btn, true); let g, off;
      try { g = await geocode(city); } catch (x) { off = true; }
      if (!f.closest("#over")) return; if (!g) busy(btn, false);
      if (!g) return err(off ? "Der Wetterdienst ist gerade nicht erreichbar. Lass den Ort leer und trag ihn später im Profil nach." : "Diesen Ort kennt der Wetterdienst nicht. Prüfe die Schreibweise oder lass das Feld leer.", f.elements.city);
      Object.assign(p, g); await success(btn); if (!f.closest("#over")) return;
    }
    S.profile = p; save(); loadWeather();
    if (!S.ready) swipe(true); else { closeSheet(); U.unfold = true; render(); toast("Gespeichert"); }
  }
});

$("#tour").innerHTML = `${LOGO}<h1>Dein Schrank. Neu entfaltet.</h1><p>Klickbarer Prototyp von unfld, dem digitalen Kleiderschrank.</p><ol>${[["swipe","Basics wischen","Schrank füllen ohne Fotos"],["scan","Produktpass scannen","Alle Infos per QR-Code am Etikett"],["heute","Outfit für heute","Passend zu Wetter, Anlass und Stil"],["packen","Pack-Assistent","Packliste mit fertigen Looks"],["kreislauf","Verkaufen statt horten","Fertiges Inserat für Schrankhüter"],["gap","Lücke finden","Welches Teil die meisten Outfits bringt"]].map(([v, n, d]) => `<li><button data-a="tour" data-v="${v}">${n}<span>${d}</span></button></li>`).join("")}</ol><a class="link" href="etiketten.html" target="_blank" rel="noopener">Demo-Etiketten zum Scannen</a>`;
// Sichtbare Höhe messen; bei offener Tastatur nicht anpassen
function fit() {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  const v = window.visualViewport, h = [innerHeight, document.documentElement.clientHeight];
  if (v && Math.abs(v.scale - 1) < .01) h.push(v.height);
  document.documentElement.style.setProperty("--vh", Math.floor(Math.min(...h.filter(x => x > 0))) + "px");
}
fit(); addEventListener("resize", fit); window.visualViewport?.addEventListener("resize", fit); document.addEventListener("focusout", () => setTimeout(fit, 300));
// Runterziehen lädt das Wetter neu
{
  const v = $("#view"), p = $("#pull"); let y0 = null, x0, d = 0, on = false, load = false, sp;
  const put = y => { d = y; v.style.transform = y ? `translateY(${y}px)` : ""; p.style.opacity = Math.min(1, y / 56); p.firstElementChild.style.transform = `rotate(${y * 3}deg)`; };
  const to = y => { if (sp) sp.stop(); if (calm()) put(y); else sp = spring(d, y, 0, put); };
  v.addEventListener("touchstart", e => { y0 = U.tab === "heute" && S.ready && !load && v.scrollTop <= 0 && e.touches.length === 1 && !e.target.closest(".chips") ? e.touches[0].clientY : null; x0 = e.touches[0].clientX; on = false; }, {passive:true});
  v.addEventListener("touchmove", e => {
    if (y0 === null) return; const dy = e.touches[0].clientY - y0;
    if (!on) { if (Math.abs(dy) < 6) return; if (dy < 0 || Math.abs(e.touches[0].clientX - x0) > dy || !e.cancelable) { y0 = null; return; } on = true; if (sp) sp.stop(); }
    e.preventDefault(); const was = d >= 56; put(rubber(Math.max(0, dy), 130)); if (!was && d >= 56) buzz(10);
  }, {passive:false});
  const end = async () => {
    if (!on) return; on = false; y0 = null; if (d < 56) return to(0);
    if (S.profile.lat === null) { to(0); return toast("Trag im Profil deinen Ort ein."); }
    load = true; p.classList.add("load"); to(56); U.sim = null; await loadWeather(); load = false; p.classList.remove("load"); to(0);
    toast(U.wxErr ? "Wetter gerade nicht erreichbar" : "Wetter ist aktuell");
  };
  v.addEventListener("touchend", end); v.addEventListener("touchcancel", end);
}
// Nach einem Update an derselben Stelle weitermachen
let at0 = null; try { at0 = JSON.parse(sessionStorage.getItem("unfld-at")); sessionStorage.removeItem("unfld-at"); } catch (e) {}
if (at0 && TABS[at0.tab]) Object.assign(U, {tab:at0.tab, day:at0.day, sim:at0.sim, cat:at0.cat, q:at0.q ?? null, unfold:false});
history.replaceState({tab:U.tab}, "");
render(); loadWeather(); if (at0) $("#view").scrollTop = at0.y;
{ const id = dppId(location.search); if (id) { history.replaceState({tab:U.tab}, "", location.pathname); showDpp(id); } }
// ---------- Updates ----------
// Beim Öffnen, bei Rückkehr und jede Minute nachsehen. Neu geladen wird erst, wenn niemand mitten in etwas steckt.
const upd = {
  reg:null, wait:0, touch:0,
  async check() { if (!upd.reg || !navigator.onLine) return null; try { await upd.reg.update(); return !!(upd.reg.installing || upd.reg.waiting || upd.wait); } catch (e) { return null; } },
  // Offenes Fenster, Tippen, halb ausgefüllte Reise oder eine Berührung gerade eben
  free() {
    const a = document.activeElement, f = $("form[data-f=pack]");
    return !$("#over").firstChild && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && !(f && (pk.dest || [...f.elements].some(x => x.tagName === "INPUT" && x.value !== x.defaultValue))) && Date.now() - upd.touch > 3000;
  },
  async ready() {
    // Seite kam schon frisch aus dem Netz: nichts zu tun
    let now; try { now = (/v:"([\d.]+)"/.exec(await (await fetch("verlauf.js")).text()) || [])[1]; } catch (e) {}
    if (upd.wait || !now || now === APP_VERSION) return;
    upd.wait = setInterval(() => {
      if (!upd.free()) return; clearInterval(upd.wait);
      try { sessionStorage.setItem("unfld-at", JSON.stringify({tab:U.tab, day:U.day, sim:U.sim, cat:U.cat, q:U.q, y:$("#view").scrollTop})); } catch (e) {}
      location.reload();
    }, 700);
  }
};
for (const t of ["pointerdown", "keydown", "wheel"]) addEventListener(t, () => { upd.touch = Date.now(); }, {passive:true, capture:true});
if ("serviceWorker" in navigator) {
  const sw0 = navigator.serviceWorker; let had = !!sw0.controller;
  sw0.addEventListener("controllerchange", () => { if (had) upd.ready(); had = true; });
  sw0.register("sw.js", {scope:"./", updateViaCache:"none"}).then(r => { upd.reg = r; }).catch(() => {});
  const look = () => { if (!document.hidden) upd.check(); };
  document.addEventListener("visibilitychange", look); addEventListener("online", look); setInterval(look, 60000);
}
// Nach dem Update einmal Bescheid geben
try {
  const old = localStorage.getItem("unfld-version"); localStorage.setItem("unfld-version", APP_VERSION);
  if (old !== APP_VERSION && (old || S.ready) && !$("#over").firstChild) toast(`Aktualisiert auf Version ${APP_VERSION}`, () => A.verlauf(), "Was ist neu?");
} catch (e) {}
