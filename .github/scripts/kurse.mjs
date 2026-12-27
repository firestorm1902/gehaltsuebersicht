// Lädt Kurse für die ISINs aus kurse-isins.txt und schreibt
// Quellen: 1. onvista (frei, ohne Schlüssel): Kurs von LS Exchange in EUR, dem Handelsplatz von Trade Republic;
//             sonst Tradegate/gettex/Xetra. Kein Kontingent, aber nur behutsam abfragen (Pausen, 429 → warten).
//          2. Eulerpool (kostenloser Schlüssel, 1.000 Anfragen/Monat): Reserve für fehlende aktuelle Kurse und
//             Kursverlauf – täglich (ab 900 Anfragen im Monat nur noch wöchentlich). Verlauf von onvista wird versucht, ist aber derzeit gesperrt (429).
//   kurse.json        – aktueller Kurs je ISIN (in EUR oder als Kandidaten EUR/USD/GBP/GBX, wenn die Währung unsicher ist)
//   kursverlauf.json  – Tagesschlusskurse der letzten ca. 2 Jahre (Rohwerte in Handelswährung) + EZB-Wechselkurse
// Sparsam, weil der Free-Plan nur 1.000 Anfragen im Monat erlaubt:
//   1 Sammelabfrage für alle aktuellen Kurse + 1 Verlaufsabfrage je ISIN (nur die Tage seit dem letzten Lauf).
//   Der Kursverlauf für eine neue ISIN wird einmalig nachgeladen. Ist das Monatskontingent aufgebraucht,
//   bricht der Lauf sofort ab und lässt die alten Dateien stehen.
// Schlüssel: Repo-Secret EULERPOOL_API_KEY (steht nie im Code).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const KEY = process.env.EULERPOOL_API_KEY;
if (!KEY) { console.error('Secret EULERPOOL_API_KEY fehlt (Repo → Settings → Secrets and variables → Actions).'); process.exit(1); }
const BASE = 'https://api.eulerpool.com/api/1';
const AUTH = { 'Authorization': `Bearer ${KEY}`, 'Accept': 'application/json' };
const withToken = url => url + (url.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(KEY);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DEBUG = process.env.KURSE_DEBUG === '1';
const short = v => JSON.stringify(v).slice(0, 600);
const DAY = 864e5, TAGE = 760;
let anfragen = 0;
class Kontingent extends Error {}

async function call(method, path, body) {
  anfragen++;
  const res = await fetch(withToken(BASE + path), {
    method, headers: body ? { ...AUTH, 'Content-Type': 'application/json' } : AUTH,
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(30000)
  });
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch {}
  if (DEBUG) console.log(`${method} ${path} → ${res.status} ${text.slice(0, 300)}`);
  if (res.status === 429 && /quota|limit/i.test(text)) throw new Kontingent((json && json.message) || 'Monatskontingent aufgebraucht');
  if (!res.ok) throw new Error(`${res.status} ${path}: ${text.slice(0, 200)}`);
  return json;
}

// Testmodus: KURSE_PROBE="EUNL,…" prüft, welche Kennungen Eulerpool versteht, ohne Dateien zu schreiben
if (process.env.KURSE_PROBE) {
  const ids = process.env.KURSE_PROBE.split(',').map(x => x.trim()).filter(Boolean);
  for (const id of ids) {
    try { console.log('PROBE', id, short(await call('GET', `/equity/quotes/${encodeURIComponent(id)}?startdate=${Date.now() - 7 * DAY}&enddate=${Date.now()}`))); }
    catch (e) { console.log('PROBE', id, 'FEHLER', e.message.slice(0, 160)); if (e instanceof Kontingent) break; }
    await sleep(250);
  }
  process.exit(0);
}

const toMs = t => { t = Number(t); if (!t) return 0; if (t > 1e14) return Math.round(t / 1000); if (t < 1e11) return t * 1000; return t; };
const day = ms => new Date(ms).toISOString().slice(0, 10);
function normalize(data) { // Sammelabfrage → [{isin, price, currency, timestamp, name}]
  const out = [], take = q => { if (q && q.isin && Number(q.price) > 0) out.push(q); };
  const q = data && (data.quotes ?? data.data ?? data);
  if (Array.isArray(q)) q.forEach(take);
  else if (q && typeof q === 'object') { if (q.isin) take(q); else Object.entries(q).forEach(([k, v]) => take(v && typeof v === 'object' ? { isin: k, ...v } : null)); }
  return out;
}

// ---------- onvista ----------
const OV = 'https://api.onvista.de/api/v1';
const OV_ORDER = ['_LSX', '_LUSG', '_GAT', '_TRO', '_GER', '_BBF', '_QUO', '_FRA', '_STU'];
const OV_NAME = { _LSX: 'LS Exchange', _LUSG: 'Lang & Schwarz', _GAT: 'Tradegate', _TRO: 'gettex', _GER: 'Xetra', _BBF: 'Baader', _QUO: 'Quotrix', _FRA: 'Frankfurt', _STU: 'Stuttgart' };
let ovAnfragen = 0;
async function ov(path, versuche = 3) {
  for (let v = 0; v < versuche; v++) {
    ovAnfragen++;
    const res = await fetch(OV + path, { headers: { 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0 (kurse-job)' }, signal: AbortSignal.timeout(20000) });
    if (res.status === 429) { await sleep(8000 * (v + 1)); continue; }
    if (!res.ok) throw new Error(`onvista ${res.status}`);
    return res.json();
  }
  throw new Error('onvista: zu viele Anfragen');
}
async function ovKurs(isin, ids) {
  let id = ids[isin];
  if (!id) {
    const d = await ov(`/instruments/query?searchValue=${isin}&limit=5`); // findet Aktien, ETFs und ETCs
    for (const r of d.list || []) if (!id && (r.isin || '').toUpperCase() === isin && r.entityType && r.entityValue) id = `${r.entityType}/${r.entityValue}`;
    if (!id) throw new Error('onvista kennt die ISIN nicht');
    ids[isin] = id; await sleep(1200);
  }
  const d = await ov(`/instruments/${id}/snapshot`);
  const list = ((d.quoteList || {}).list || []).filter(q => q.isoCurrency === 'EUR' && Number(q.last) > 0 && q.market);
  const frisch = q => Date.now() - Date.parse(q.datetimeLast || 0) < 7 * DAY;
  for (const code of OV_ORDER) {
    const q = list.find(x => x.market.codeMarket === code && frisch(x));
    if (q) return { name: (d.instrument || {}).name || '', quelle: 'onvista', zeit: new Date(Date.parse(q.datetimeLast)).toISOString(), preis: Math.round(Number(q.last) * 10000) / 10000, waehrung: 'EUR', boerse: `${OV_NAME[code] || q.market.name} (onvista)`,
      _id: id, _notation: q.market.idNotation || q.idNotation };
  }
  throw new Error('onvista: kein aktueller EUR-Kurs');
}
// Tagesschlusskurse (EUR, gleicher Handelsplatz wie der aktuelle Kurs) – liefert {JJJJ-MM-TT: Kurs}
async function ovVerlauf(id, notation, ab) {
  // Pfad: Typ + idNotation (seit 12/2022 muss sie dort stehen); gültige Zeiträume laut Nutzerberichten: M1, Y1, Y5
  const alt = Date.now() - Date.parse(ab), range = alt > 360 * DAY ? 'Y5' : alt > 28 * DAY ? 'Y1' : 'M1';
  const d = await ov(`/instruments/${id.split('/')[0]}/${notation}/eod_history?idNotation=${notation}&range=${range}&startDate=${ab}`, 1);
  const out = {};
  const ts = d.datetimeLast || d.datetime || d.date, px = d.last || d.close;
  if (Array.isArray(ts) && Array.isArray(px)) ts.forEach((t, i) => { const ms = typeof t === 'number' ? (t < 1e11 ? t * 1000 : t) : Date.parse(t), v = Number(px[i]); if (ms && v > 0) out[day(ms)] = Number(v.toPrecision(6)); });
  else for (const r of (d.list || d.data || [])) { const t = r.datetimeLast || r.datetime || r.date, ms = typeof t === 'number' ? (t < 1e11 ? t * 1000 : t) : Date.parse(t), v = Number(r.last ?? r.close); if (ms && v > 0) out[day(ms)] = Number(v.toPrecision(6)); }
  if (!Object.keys(out).length) throw new Error('onvista-Verlauf: unbekanntes Format ' + JSON.stringify(d).slice(0, 300));
  return out;
}

const isins = readFileSync('kurse-isins.txt', 'utf8').split('\n').map(l => l.replace(/#.*/, '').trim()).filter(l => /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(l));
const old = existsSync('kurse.json') ? JSON.parse(readFileSync('kurse.json', 'utf8')) : { kurse: {} };
const oldV = existsSync('kursverlauf.json') ? JSON.parse(readFileSync('kursverlauf.json', 'utf8')) : { fx: {}, verlauf: {} };
const monat = new Date().toISOString().slice(0, 7), zaehler0 = oldV.zaehler && oldV.zaehler.monat === monat ? oldV.zaehler.n : 0;
const anfragenMonat = () => zaehler0 + anfragen; // Eulerpool-Anfragen in diesem Kalendermonat (über alle Läufe)
const verlauf = { ...(oldV.verlauf || {}) }, roh = {}, fehler = {}, verlaufEur = new Set(oldV.eur || []);
let abbruch = '';

// 0) onvista zuerst: aktuelle Kurse ohne Kontingent
const ovIds = { ...(old.onvista || {}) }, ovKurse = {};
for (const isin of isins) {
  try { ovKurse[isin] = await ovKurs(isin, ovIds); }
  catch (e) { fehler[isin] = e.message; console.warn(isin, e.message); }
  await sleep(1200);
}
console.log(`onvista: ${Object.keys(ovKurse).length} von ${isins.length} Kursen, ${ovAnfragen} Anfragen.`);
// 0b) Tagesschlusskurse von onvista (EUR): fehlende Tage seit dem letzten bekannten, neue ISINs ca. 2 Jahre
let ovVerl = 0, ovFehl = 0;
for (const isin of isins) {
  if (ovFehl >= 2) break; // Verlauf gesperrt/fehlerhaft → nicht weiter versuchen, aktuelle Kurse haben Vorrang
  const k = ovKurse[isin]; if (!k || !k._notation) continue;
  const have = verlauf[isin] || {}, tage = Object.keys(have).sort(), letzt = tage[tage.length - 1];
  if (letzt && Date.now() - Date.parse(letzt) < 1.5 * DAY) continue;
  try {
    // Hat der Verlauf noch Rohwerte in Fremdwährung (alte Eulerpool-Daten), neu in EUR aufbauen, damit nichts gemischt wird
    const eur = (oldV.eur || []).includes(isin);
    const ab = eur && letzt ? day(Date.parse(letzt) - 5 * DAY) : day(Date.now() - TAGE * DAY);
    const neu = await ovVerlauf(k._id, k._notation, ab);
    verlauf[isin] = Object.fromEntries(Object.entries(eur ? { ...have, ...neu } : neu).filter(([d]) => d >= day(Date.now() - (TAGE + 30) * DAY)).sort());
    verlaufEur.add(isin); ovVerl++;
    ovFehl = 0;
  } catch (e) { ovFehl++; console.warn(isin, 'Verlauf:', e.message); }
  await sleep(1500);
}
for (const k of Object.values(ovKurse)) { delete k._id; delete k._notation; }
console.log(`onvista-Verlauf: ${ovVerl} Wertpapier(e) aktualisiert.`);

try {
  // 1) Eulerpool-Sammelabfrage nur für ISINs, die onvista nicht liefern konnte
  const rest = isins.filter(i => !ovKurse[i]);
  for (let i = 0; i < rest.length; i += 50) {
    try { normalize(await call('POST', '/market/quotes/bulk', { isins: rest.slice(i, i + 50) })).forEach(q => { roh[q.isin.toUpperCase()] = { ...q, quelle: 'bulk' }; }); }
    catch (e) { if (e instanceof Kontingent) throw e; console.warn('Sammelabfrage fehlgeschlagen:', e.message); }
  }
  // 2) Verlauf je ISIN: nur wenn der letzte Tag älter als 1,5 Tage ist; dann alle Tage seit dem letzten bekannten,
  //    neue ISINs einmalig 2 Jahre
  const now = Date.now();
  for (const isin of isins) {
    if (verlaufEur.has(isin)) continue; // kommt schon in EUR von onvista
    const have = verlauf[isin] || {}, tage = Object.keys(have).sort();
    // täglich nachladen (ca. 17 ISINs × 22 Handelstage ≈ 370 von 1.000 Anfragen im Monat); ab 900 verbrauchten Anfragen nur noch wöchentlich
    if (tage.length && now - Date.parse(tage[tage.length - 1]) < (anfragenMonat() > 900 ? 6 : 1.5) * DAY) continue;
    const from = tage.length ? Date.parse(tage[tage.length - 1]) - 5 * DAY : now - TAGE * DAY;
    const merge = arr => (Array.isArray(arr) ? arr : []).forEach(p => { const v = Number(p.price), t = toMs(p.timestamp); if (v > 0 && t) have[day(t)] = Number(v.toPrecision(6)); });
    try {
      merge(await call('GET', `/equity/quotes/${isin}?startdate=${Math.round(from)}&enddate=${now}`));
      // Neue ISIN und die Antwort reicht nicht weit genug zurück → in Abschnitten nachladen (einmalig)
      const k = Object.keys(have).sort();
      if (!tage.length && k.length && Date.parse(k[0]) > from + 45 * DAY) {
        for (let b = Date.parse(k[0]); b > from + DAY; b -= 120 * DAY) {
          merge(await call('GET', `/equity/quotes/${isin}?startdate=${Math.round(Math.max(from, b - 120 * DAY))}&enddate=${Math.round(b)}`));
          await sleep(250);
        }
      }
    } catch (e) { if (e instanceof Kontingent) throw e; fehler[isin] = e.message; }
    // auf ca. 2 Jahre begrenzen
    const grenze = day(now - (TAGE + 30) * DAY);
    const sorted = Object.keys(have).filter(d => d >= grenze).sort();
    if (sorted.length) verlauf[isin] = Object.fromEntries(sorted.map(d => [d, have[d]]));
    await sleep(250);
  }
} catch (e) {
  if (!(e instanceof Kontingent)) throw e;
  abbruch = e.message;
  console.warn('ABBRUCH – Eulerpool-Kontingent aufgebraucht:', e.message);
}

// 3) Wechselkurse (EZB): aktuell + Zeitreihe ab dem letzten bekannten Tag
let fxNow = {}, fx = { ...(oldV.fx || {}) };
try { fxNow = (await (await fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CHF', { signal: AbortSignal.timeout(15000) })).json()).rates || {}; }
catch (e) { console.warn('Wechselkurse nicht geladen:', e.message); }
try {
  const fd = Object.keys(fx).sort(), ab = fd.length ? fd[fd.length - 1] : day(Date.now() - (TAGE + 30) * DAY);
  const j = await (await fetch(`https://api.frankfurter.dev/v1/${ab}..?base=EUR&symbols=USD,GBP,CHF`, { signal: AbortSignal.timeout(30000) })).json();
  Object.assign(fx, j.rates || {});
  const grenze = day(Date.now() - (TAGE + 30) * DAY);
  fx = Object.fromEntries(Object.keys(fx).filter(d => d >= grenze).sort().map(d => [d, fx[d]]));
} catch (e) { console.warn('Wechselkurs-Verlauf nicht geladen:', e.message); }

// 4) kurse.json: Sammelkurs (Währung bekannt) oder letzter Verlaufskurs mit Währungs-Kandidaten
const r4 = v => Math.round(v * 10000) / 10000;
const toEur = (p, c) => c === 'EUR' ? p : c === 'GBX' ? (fxNow.GBP ? p / 100 / fxNow.GBP : null) : fxNow[c] ? p / fxNow[c] : null;
const kurse = {};
for (const isin of isins) {
  if (ovKurse[isin]) { kurse[isin] = ovKurse[isin]; delete fehler[isin]; continue; }
  const q = roh[isin], v = verlauf[isin], vd = v ? Object.keys(v).sort() : [], vLast = vd.length ? vd[vd.length - 1] : null;
  const neuVerlauf = vLast && (!old.kurse[isin] || !old.kurse[isin].zeit || vLast >= old.kurse[isin].zeit.slice(0, 10));
  if (q) {
    const p = Number(q.price), ccy = (q.currency || '').toUpperCase(), ts = toMs(q.timestamp), e = toEur(p, ccy || 'EUR');
    if (e != null) { kurse[isin] = { name: q.name || '', quelle: 'bulk', roh: { preis: p, waehrung: ccy || null }, zeit: ts ? new Date(ts).toISOString() : null, preis: r4(e), waehrung: 'EUR', boerse: 'Eulerpool' + (ccy && ccy !== 'EUR' ? ` (aus ${ccy}, EZB-Kurs)` : '') }; continue; }
  }
  if (vLast && neuVerlauf) {
    const p = v[vLast], kand = {};
    for (const c of ['EUR', 'USD', 'GBP', 'GBX']) { const x = toEur(p, c); if (x) kand[c] = r4(x); }
    kurse[isin] = { name: '', quelle: 'verlauf', roh: { preis: p, waehrung: null }, zeit: new Date(vLast + 'T17:30:00Z').toISOString(), kandidaten: kand, boerse: 'Eulerpool (Währung geprüft gegen deine Käufe)' };
    continue;
  }
  if (old.kurse && old.kurse[isin]) kurse[isin] = { ...old.kurse[isin], veraltet: true };
}

console.log(`${anfragen} Anfragen an Eulerpool in diesem Lauf, ${anfragenMonat()} in diesem Monat.`);
for (const [k, v] of Object.entries(fehler)) console.warn(`${k}: FEHLER ${v}`);
const frisch = Object.values(kurse).some(k => !k.veraltet);
const alt = Object.entries(kurse).filter(([, k]) => k.veraltet).map(([i, k]) => k.name || i);
const hinweis = alt.length ? `Kein aktueller Kurs für ${alt.length} Wertpapier(e)${abbruch ? ' (onvista ohne Kurs, Eulerpool-Kontingent aufgebraucht)' : ''} – dafür gilt der letzte bekannte Kurs` : '';
writeFileSync('kurse.json', JSON.stringify({ quelle: 'onvista (LS Exchange, EUR); Reserve Eulerpool (Free-Plan), Umrechnung EZB-Referenzkurs', stand: frisch ? new Date().toISOString() : old.stand, kurse, fehler, onvista: ovIds, ...(hinweis ? { hinweis } : {}) }, null, 1) + '\n');
if (abbruch) console.warn('Hinweis: Eulerpool-Kontingent aufgebraucht – Kursverlauf wird nachgeholt, sobald es wieder frei ist.');
if (Object.keys(verlauf).length) writeFileSync('kursverlauf.json', JSON.stringify({ quelle: 'onvista (Tagesschlusskurse in EUR, ISINs unter „eur“); sonst Eulerpool (Rohwerte in Handelswährung); Wechselkurse EZB', stand: new Date().toISOString(), zaehler: { monat, n: anfragenMonat() }, fx, eur: [...verlaufEur].sort(), verlauf }) + '\n');
