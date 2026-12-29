// Vorhersage für jeden Reisetag, in der Packliste zum Ausklappen. Gespeichert als S.pack.tage (null = keine Vorhersage), tageAm = Tag des Abrufs.
"use strict";
const reiseTage = (days, start, n) => Array.from({length:n}, (_, k) => { const d = days.find(x => x.date === addDays(start, k)); return d ? {code:d.code, min:d.min, max:d.max, temp:Math.round(d.temp * 10) / 10, wet:!!d.wet} : null; });
function reiseWxTxt(ort, l, n) { const wet = l.filter(d => d.wet).length; return `${ort}: ${Math.round(Math.min(...l.map(d => d.min)))} bis ${Math.round(Math.max(...l.map(d => d.max)))} °C, ${wet ? wet + (wet === 1 ? " Regentag" : " Regentage") : "trocken"}${l.length < n ? `. Vorhersage nur für ${l.length} ${l.length === 1 ? "Tag" : "Tage"}` : ""}`; }
function reiseWxListe(t) {
  // Ältere Reisen kennen nur gefühlte Temperatur und Regen. Hinter dem Ende der Vorhersage steht dort kein echter Wert.
  const alt = !t.tage, bis = +(t.wxTxt.match(/nur für (\d+)/)?.[1] || t.days);
  if (alt && U.pwxLos) return `<p class="sm mut" role="status">Vorhersage wird geladen</p>`;
  const zeilen = Array.from({length:t.days}, (_, n) => {
    const d = addDays(t.start, n), w = t.tage?.[n], g = alt && n < bis && t.wx?.[n], tag = new Date(d + "T12:00").toLocaleDateString("de-DE", {weekday:"short", day:"numeric", month:"short"}), [icon, txt] = w ? codeTxt(w.code) : g ? g.wet ? ["rain", "Regen"] : ["cloud", "Trocken"] : ["", d < today() ? "Schon vorbei" : "Noch keine Vorhersage"];
    return `<li><span class="wt"><b>Tag ${n + 1}</b><small>${tag}</small></span>${icon ? ico(icon) : "<i></i>"}<span class="wn"><span>${txt}</span>${w ? `<span class="wg">${Math.round(w.min)} bis ${Math.round(w.max)} °C</span>` : g ? `<span class="wg">gefühlt ${Math.round(g.temp)} °C</span>` : ""}</span></li>`;
  }).join("");
  const am = t.tageAm === today() ? "Vorhersage von heute." : t.tageAm ? `Vorhersage vom ${new Date(t.tageAm + "T12:00").toLocaleDateString("de-DE", {day:"numeric", month:"long"})}.` : "";
  return `<ul>${zeilen}</ul><p class="sm mut" role="status">${U.pwxLos ? "Wird aktualisiert" : U.pwxErr ? `Das Wetter ist gerade nicht erreichbar. ${am || "Das sind die Werte vom Planen der Reise."}` : `${am} „Outfits neu berechnen“ richtet sich danach.`}</p>`;
}
// Selbst gewähltes Wetter („Mild, um 16 °C“) bleibt eine einfache Zeile
const reiseWx = t => t.clim !== "auto" || !t.start ? `<p class="mut" style="margin:0 0 14px">${esc(t.wxTxt)}</p>` : `<div id="pwx"><button type="button" class="wx" data-a="pwx" aria-expanded="${!!U.pwx}" aria-controls="pwxl">${ico(/Regentag/.test(t.wxTxt) ? "rain" : "sun")}<span><b>${esc(t.wxTxt)}</b><small>Wetter für jeden Tag</small></span>${ico("chev")}</button><div id="pwxl" class="pwxl"${U.pwx ? "" : " inert"}><div>${reiseWxListe(t)}</div></div></div>`;
function reiseWxNeu() { const h = $("#rwx"), hn = h && reiseN(festKey()); if (h && hn !== null) h.outerHTML = reiseWxTag(hn); const e = $("#pwx"), f = e?.contains(document.activeElement); if (!e || !S.pack) return; e.outerHTML = reiseWx(S.pack); if (f) $("#pwx button").focus({preventScroll:true}); }
async function reiseWxLaden() {
  const t = S.pack, wer = x => x && [x.dest, x.start, x.days].join("|"), k = wer(t); if (U.pwxLos || t.tageAm === today()) return; U.pwxLos = true; U.pwxErr = false; reiseWxNeu();
  try {
    const g = await geocode(t.dest); if (!g) throw Error("Ort"); const l = reiseTage(await forecast(g.lat, g.lon), t.start, t.days), p = S.pack;
    if (wer(p) === k && p.clim === "auto") {
      // Vergangene Tage behalten ihren letzten Stand
      const tage = l.map((d, n) => d || (addDays(p.start, n) < today() ? p.tage?.[n] : null) || null), da = tage.filter(Boolean);
      if (l.some(Boolean)) { p.tage = tage; p.tageAm = today(); p.wxTxt = reiseWxTxt(g.city, da, p.days); p.wx = tage.map((d, n) => d ? {temp:d.temp, wet:d.wet} : p.wx?.[n] || packWx(p, n)); save(); } else U.pwxErr = true;
    }
  } catch (e) { U.pwxErr = true; }
  U.pwxLos = false; reiseWxNeu();
}
const REISEWXA = {pwx(b) { U.pwx = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", U.pwx); $("#pwxl").inert = !U.pwx; buzz(6); if (U.pwx) reiseWxLaden(); }};
