// Sicherung: Schrank als Datei speichern und wieder laden. Ohne DOM, damit separat testbar.
// Beim Laden wird nur übernommen, was hier geprüft ist. Neue Felder im Speicherstand müssen auch hier ergänzt werden.
"use strict";
// Weitere Outfits je Tag (zu) nur, wenn alles zusammenpasst, sonst bleiben die normalen Tage
function looksPruefen(t, own) {
  const l = (Array.isArray(t.looks) ? t.looks : []).slice(0, 84).map(own), zu = Array.isArray(t.zu) ? t.zu.slice(0, 63) : [], g = Math.min(21, l.length - zu.length);
  if (zu.length && l.length - zu.length === g && l.every(x => x.length) && zu.every((d, n) => Number.isInteger(d) && d >= 0 && d < g && (!n || d >= zu[n - 1]) && zu.filter(x => x === d).length < 4)) return {looks:l, zu};
  return {looks:l.slice(0, Math.max(0, zu.length ? g : 21)).filter(x => x.length)};
}
const pack2file = (S, version, date) => JSON.stringify({app:"unfld", version, date, data:S});
function readBackup(text, blank) {
  let f; try { f = JSON.parse(text); } catch (e) { return null; }
  const r = f && f.app === "unfld" && f.data; if (!r || typeof r !== "object" || !Array.isArray(r.items)) return null;
  const has = (o, k) => typeof k === "string" && Object.hasOwn(o, k), str = (v, n = 200) => typeof v === "string" ? v.slice(0, n) : "", arr = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === "object" ? v : {};
  const day = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) ? v : null, num = (v, lo, hi, d) => typeof v === "number" && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d, int = (v, lo, hi, d) => Math.round(num(v, lo, hi, d));
  const S = blank, ids = new Set();
  for (const i of r.items.slice(0, 3000).map(obj)) {
    if (!has(TYPES, i.type) || !has(COLORS, i.color) || typeof i.id !== "string" || !/^[\w-]{1,40}$/.test(i.id) || ids.has(i.id)) continue;
    const o = {id:i.id, type:i.type, color:i.color, added:day(i.added) || day(f.date) || iso(new Date()), last:day(i.last), wears:int(i.wears, 0, 99999, 0)};
    if (typeof i.used === "number") o.used = int(i.used, 0, 999, 0);
    if (i.dirty === true) o.dirty = true;
    if (day(i.park) && /^(stuhl|puppe)$/.test(r.stuhl)) o.park = i.park;
    if (day(i.ab)) o.ab = i.ab;
    if (typeof i.max === "number") o.max = int(i.max, 0, 99, 0);
    if (day(i.keep)) o.keep = i.keep;
    for (const k of ["name", "brand", "material", "origin", "care", "impact"]) if (str(i[k])) o[k] = str(i[k]);
    for (const k of ["photo", "back"]) if (typeof i[k] === "string" && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(i[k])) o[k] = i[k];
    if (!o.photo) delete o.back;
    if (typeof i.rueck === "boolean") o.rueck = i.rueck;
    if (o.photo && i.vorlage === true) o.vorlage = true;
    if (o.photo && i.gez === true) o.gez = true;
    for (const k of ["muster", "print", "printb"]) { const m = musterPruefen(k, i[k]); if (m) o[k] = m; }
    const ent = i.entwurf && ewPasst(i.entwurf, o.type) && entwurfPruefen(i.entwurf); if (ent) o.entwurf = ent;
    const ta = taschePruefen(i.tasche); if (ta) o.tasche = ta;
    ids.add(o.id); S.items.push(o);
  }
  const own = v => arr(v).filter(x => ids.has(x)), occ = v => has(OCCS, v) ? v : "freizeit";
  const p = obj(r.profile), at = typeof p.lat === "number" && typeof p.lon === "number";
  S.profile = {name:str(p.name, 30), city:at ? str(p.city, 60) : "", lat:at ? num(p.lat, -90, 90, null) : null, lon:at ? num(p.lon, -180, 180, null) : null, style:has(STYLES, p.style) ? p.style : "minimal", gender:p.gender === "w" || p.gender === "m" ? p.gender : ""};
  S.wash = {}; for (const [t, n] of Object.entries(obj(r.wash))) if (has(TYPES, t) && typeof n === "number") S.wash[t] = int(n, 0, 99, 0);
  S.votes = arr(r.votes).slice(-300).map(obj).filter(x => x.v === 1 || x.v === -1).map(x => ({v:x.v, d:day(x.d), ids:own(x.ids).sort(), t:arr(x.t).slice(0, 12).filter(t => typeof t === "string" && has(TYPES, t.split(":")[0]) && has(COLORS, t.split(":")[1]))})).filter(x => x.t.length);
  S.occ = occ(r.occ); S.sound = r.sound !== false; S.drunter = r.drunter === true; S.theme = r.theme === "hell" || r.theme === "dunkel" ? r.theme : "auto"; S.look = r.look === "an" ? "an" : ""; S.stuhl = r.stuhl === "stuhl" || r.stuhl === "puppe" ? r.stuhl : ""; S.regal = r.regal === "an" || r.regal === "koffer" || r.regal === "stuhl" && S.stuhl ? r.regal : ""; S.bild = r.bild === "gez" ? "gez" : "foto"; S.fotoGez = r.fotoGez !== false; S.ready = true;
  for (const [d, x] of Object.entries(obj(r.plans)).slice(0, 4000)) {
    if (!day(d.slice(0, 10)) || !/^.{10}(#[1-3])?$/.test(d)) continue; const l = obj(x);
    S.plans[d] = {occ:occ(l.occ), idx:int(l.idx, 0, 9999, 0), ids:Array.isArray(l.ids) ? own(l.ids) : null};
    if (l.ids && S.plans[d].ids.length < l.ids.length) S.plans[d].ids = null;
    if (ids.has(l.must)) S.plans[d].must = l.must; if (ids.has(l.unter)) S.plans[d].unter = l.unter; if (own(l.fest).length) S.plans[d].fest = own(l.fest).slice(0, 12); if (l.worn) S.plans[d].worn = true; if (l.worn && l.vor && typeof l.vor === "object") S.plans[d].vor = Object.fromEntries(Object.entries(l.vor).filter(([k]) => ids.has(k)).map(([k, x]) => [k, day(x) || ""]));
  }
  S.sold = arr(r.sold).slice(0, 5000).map(obj).map(x => ({name:str(x.name, 80), price:int(x.price, 0, 99999, 0), date:day(x.date)}));
  if (r.cal && Array.isArray(r.cal.events)) {
    S.cal = {events:r.cal.events.slice(0, 500).map(obj).filter(e => day(e.date)).map(e => ({date:e.date, time:/^\d\d:\d\d$/.test(e.time) ? e.time : null, title:str(e.title, 80) || "Termin"}))};
    if (r.cal.demo) S.cal.demo = true;
  }
  const t = r.pack && obj(r.pack);
  if (t && has(PACK_MODES, t.mode)) S.pack = {occ:occ(t.occ), mode:t.mode, gear:has(GEAR, t.gear) ? t.gear : "wandern", days:int(t.days, 1, 21, 1), dest:str(t.dest, 60), clim:["auto", "warm", "mild", "kalt"].includes(t.clim) ? t.clim : "auto", start:day(t.start) || "", drunter:t.drunter === true, wie:["date", "buero", "feier"].includes(t.wie) ? t.wie : "feier", occs:Object.fromEntries(Object.entries(obj(t.occs)).filter(([d, o]) => /^\d{1,2}$/.test(d) && +d < 84 && has(OCCS, o))), wx:Array.isArray(t.wx) ? t.wx.slice(0, 21).map(obj).map(w => ({temp:num(w.temp, -60, 60, 12), wet:w.wet === true})) : undefined,
    ...looksPruefen(t, own), wash:arr(t.wash).slice(0, 84).map(own), ids:own(t.ids), extra:arr(t.extra).slice(0, 60).map(x => str(x, 80)).filter(Boolean), wxTxt:str(t.wxTxt), done:arr(t.done).slice(0, 400).map(x => str(x, 80))};
  if (S.pack) { if (t.plus) S.pack.plus = own(t.plus).filter(x => S.pack.ids.includes(x)); if (t.eigen) S.pack.eigen = arr(t.eigen).slice(0, 60).map(x => str(x, 80)).filter(x => S.pack.extra.includes(x)); }
  if (S.pack && Array.isArray(t.tage)) { S.pack.tage = t.tage.slice(0, 21).map(w => w && typeof w === "object" ? {code:int(w.code, 0, 99, 3), min:num(w.min, -90, 60, 0), max:num(w.max, -90, 60, 0), temp:num(w.temp, -90, 60, 12), wet:w.wet === true} : null); S.pack.tageAm = day(t.tageAm) || ""; }
  if (S.pack && t.fest) S.pack.fest = Object.fromEntries(Object.entries(obj(t.fest)).filter(([d]) => /^\d{1,2}$/.test(d) && +d < 84).map(([d, l]) => [d, own(l).slice(0, 12)]).filter(([, l]) => l.length));
  return {S, date:day(f.date), lost:r.items.length - S.items.length};
}
