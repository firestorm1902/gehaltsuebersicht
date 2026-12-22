// Kalenderdatei (.ics oder .zip mit .ics) lesen und den Anlass ableiten. Ohne DOM, alles bleibt auf dem Gerät.
"use strict";
const CAL_WORDS = [ // erstes passendes Wort zählt
  ["feier", /hochzeit|geburtstag|party|\bfeier\b|(weihnachts|firmen|abschluss|abschieds|sommer)feier|sommerfest|\bgala\b|jubilaeum|taufe|abiball|silvester|empfang|vernissage/],
  ["uni", /vorlesung|seminar|\buni\b|universitaet|hochschule|klausur|pruefung|tutorium|kolloquium|lerngruppe|campus|\bmensa\b|referat/],
  ["sport", /\bsport|training|\bgym\b|fitness|yoga|pilates|joggen|\blauf(en|gruppe|treff)?\b|fussball|handball|volleyball|tennis|schwimm|klettern|bouldern|workout|crossfit|spinning|wandern/],
  ["date", /\bdate\b|dinner|abendessen|restaurant|\bkino\b|theater|\boper\b|konzert|cocktail/],
  ["buero", /meeting|\bbuero|\boffice\b|kunde|praesentation|\bpitch\b|workshop|\bcall\b|jour fixe|besprechung|vorstellungsgespraech|bewerbung|stand-?up|konferenz|\barbeit\b|\bschicht\b|kickoff|interview|dienstreise|messe\b/]
];
const calOcc = title => { const t = title.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss"); const m = CAL_WORDS.find(w => w[1].test(t)); return m ? m[0] : null; };

// Bei mehreren Terminen gibt der förmlichste den Ton an. Ganztägige (Geburtstage, Feiertage) zählen nur in der Anzeige.
function calDay(events, date) {
  const list = (events || []).filter(e => e.date === date).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  const lead = list.filter(e => e.time && calOcc(e.title)).sort((a, b) => OCCS[calOcc(b.title)][1] - OCCS[calOcc(a.title)][1])[0];
  return {list, lead, occ:lead ? calOcc(lead.title) : null};
}

const icsText = s => s.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1").trim();
// Ortszeit einer Zeitzone in Gerätezeit umrechnen; unbekannte Zonen gelten als Gerätezeit
function zoned(y, mo, d, h, mi, tz) {
  const local = new Date(y, mo, d, h, mi); if (!tz) return local;
  try {
    const f = new Intl.DateTimeFormat("en-US", {timeZone:tz, hourCycle:"h23", year:"numeric", month:"numeric", day:"numeric", hour:"numeric", minute:"numeric"});
    const want = Date.UTC(y, mo, d, h, mi); let t = want;
    for (let i = 0; i < 2; i++) { const p = Object.fromEntries(f.formatToParts(t).map(x => [x.type, +x.value])); t += want - Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute); }
    return new Date(t);
  } catch (e) { return local; }
}
function icsDate(v, tz) {
  const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d{0,2}(Z)?)?/.exec(v || ""); if (!m) return null;
  const y = +m[1], mo = m[2] - 1, d = +m[3];
  return m[4] === undefined ? {all:true, y, mo, d, h:0, mi:0} : {all:false, y, mo, d, h:+m[4], mi:+m[5], tz:m[6] ? "UTC" : tz};
}
const pad2 = n => String(n).padStart(2, "0");
// Tag n Tage nach dem Start, Uhrzeit in der Zeitzone des Termins
function icsAt(s, dayUtc) {
  const u = new Date(dayUtc), y = u.getUTCFullYear(), mo = u.getUTCMonth(), d = u.getUTCDate();
  if (s.all) return {date:`${y}-${pad2(mo + 1)}-${pad2(d)}`, time:null};
  const t = zoned(y, mo, d, s.h, s.mi, s.tz);
  return {date:iso(t), time:`${pad2(t.getHours())}:${pad2(t.getMinutes())}`};
}
const WD = ["SU","MO","TU","WE","TH","FR","SA"];
// Alle Tage (UTC-Mitternacht) einer Serie bis "to"
function* icsSeries(s, rule, to) {
  const start = Date.UTC(s.y, s.mo, s.d); if (!rule) { yield start; return; }
  const r = Object.fromEntries(rule.toUpperCase().split(";").map(x => x.split("="))), step = Math.max(1, +r.INTERVAL || 1);
  const un = icsDate(r.UNTIL), until = un ? Date.UTC(un.y, un.mo, un.d) : Infinity, end = Math.min(to, until), max = +r.COUNT || Infinity;
  const by = (r.BYDAY || "").split(",").filter(Boolean).map(x => ({n:parseInt(x) || 0, w:WD.indexOf(x.slice(-2))})), days = new Set(by.map(x => x.w));
  let n = 0;
  if (r.FREQ === "DAILY" || r.FREQ === "WEEKLY") {
    const week = t => Math.floor((t / DAY + 3) / 7); // Montag als Wochenstart
    for (let t = start; t <= end && n < max; t += DAY) {
      const w = new Date(t).getUTCDay();
      const hit = r.FREQ === "DAILY" ? (t - start) / DAY % step === 0 && (!days.size || days.has(w)) : (week(t) - week(start)) % step === 0 && (days.size ? days.has(w) : t === start || (t - start) / DAY % 7 === 0);
      if (hit) { n++; yield t; }
    }
  } else if (r.FREQ === "MONTHLY" || r.FREQ === "YEARLY") {
    const inc = (r.FREQ === "YEARLY" ? 12 : 1) * step, md = +r.BYMONTHDAY || s.d;
    for (let k = 0; k < 2400 && n < max; k += inc) {
      const first = Date.UTC(s.y, s.mo + k, 1), f = new Date(first), len = new Date(Date.UTC(s.y, s.mo + k + 1, 0)).getUTCDate(); if (first > end) return;
      let d = md < 0 ? len + 1 + md : md;
      if (by.length) { const b = by[0], pos = b.n || +r.BYSETPOS || 1; d = pos > 0 ? 1 + (b.w - f.getUTCDay() + 7) % 7 + (pos - 1) * 7 : len - (new Date(Date.UTC(s.y, s.mo + k, len)).getUTCDay() - b.w + 7) % 7 + (pos + 1) * 7; }
      const t = first + (d - 1) * DAY; if (d < 1 || d > len || t < start) continue; if (t > end) return;
      n++; yield t;
    }
  } else yield start;
}
function parseIcs(text, from, to) {
  if (!/BEGIN:VCALENDAR/i.test(text)) return null;
  const raw = []; let ev = null, depth = 0;
  for (const line of text.replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "").split("\n")) {
    const m = /^([^:;]+)((?:;(?:"[^"]*"|[^":])*)?):(.*)$/.exec(line); if (!m) continue;
    const k = m[1].toUpperCase(), v = m[3];
    if (k === "BEGIN") { if (v.trim().toUpperCase() === "VEVENT") { ev = {ex:[]}; depth = 0; } else if (ev) depth++; continue; }
    if (k === "END") { if (ev && !depth) { raw.push(ev); ev = null; } else if (ev) depth--; continue; }
    if (!ev || depth) continue; // Erinnerungen im Termin überspringen
    const tz = (/TZID="?([^";]+)"?/i.exec(m[2]) || [])[1];
    if (k === "DTSTART") ev.start = icsDate(v, tz);
    else if (k === "DTEND") ev.end = icsDate(v, tz);
    else if (k === "SUMMARY") ev.title = icsText(v).slice(0, 80);
    else if (k === "RRULE") ev.rule = v; else if (k === "UID") ev.uid = v;
    else if (k === "STATUS") ev.off = /CANCELLED/i.test(v);
    else if (k === "EXDATE") ev.ex.push(...v.split(",").map(x => icsDate(x, tz)).filter(Boolean));
    else if (k === "RECURRENCE-ID") ev.rec = icsDate(v, tz);
  }
  const at = s => { const a = icsAt(s, Date.UTC(s.y, s.mo, s.d)); return a.date + (a.time || ""); };
  const moved = new Set(raw.filter(e => e.rec).map(e => e.uid + at(e.rec))), out = [], lim = Date.parse(to + "T00:00Z") + DAY;
  for (const e of raw) {
    if (!e.start || e.off) continue;
    const skip = new Set(e.ex.map(at)), span = e.start.all && e.end ? Math.max(1, (Date.UTC(e.end.y, e.end.mo, e.end.d) - Date.UTC(e.start.y, e.start.mo, e.start.d)) / DAY) : 1;
    for (const t of icsSeries(e.start, e.rec ? null : e.rule, lim)) {
      const a = icsAt(e.start, t), key = a.date + (a.time || "");
      if (skip.has(key) || (!e.rec && moved.has(e.uid + key))) continue;
      for (let i = 0; i < Math.min(span, 60); i++) { const date = i ? addDays(a.date, i) : a.date; if (date >= from && date <= to) out.push({date, time:a.time, title:e.title || "Termin"}); }
    }
  }
  return out.sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || ""))).slice(0, 500);
}
// Google liefert den Export als .zip: alle .ics-Dateien darin entpacken
async function calTexts(buf) {
  const b = new Uint8Array(buf), v = new DataView(buf), dec = x => new TextDecoder().decode(x);
  if (b.length < 22 || v.getUint32(0, true) !== 0x04034b50) return [dec(b)];
  let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) return [];
  const out = []; let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i > 0; i--) {
    const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true), name = dec(b.subarray(p + 46, p + 46 + nl));
    if (/\.ics$/i.test(name)) {
      const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), d = b.subarray(s, s + size);
      out.push(how ? await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text() : dec(d));
    }
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return out;
}
