// Lädt Kurse für die ISINs aus kurse-isins.txt von Eulerpool (offizielle API, kostenloser Schlüssel) und schreibt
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

const isins = readFileSync('kurse-isins.txt', 'utf8').split('\n').map(l => l.replace(/#.*/, '').trim()).filter(l => /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(l));
const old = existsSync('kurse.json') ? JSON.parse(readFileSync('kurse.json', 'utf8')) : { kurse: {} };
const oldV = existsSync('kursverlauf.json') ? JSON.parse(readFileSync('kursverlauf.json', 'utf8')) : { fx: {}, verlauf: {} };
const verlauf = { ...(oldV.verlauf || {}) }, roh = {}, fehler = {};
let abbruch = '';

try {
  // 1) Aktuelle Kurse: Sammelabfrage (bis 50 ISINs je Anfrage)
  for (let i = 0; i < isins.length; i += 50) {
    try { normalize(await call('POST', '/market/quotes/bulk', { isins: isins.slice(i, i + 50) })).forEach(q => { roh[q.isin.toUpperCase()] = { ...q, quelle: 'bulk' }; }); }
    catch (e) { if (e instanceof Kontingent) throw e; console.warn('Sammelabfrage fehlgeschlagen:', e.message); }
  }
  // 2) Verlauf je ISIN: nur die Tage seit dem letzten bekannten (ein paar Tage Überlappung), neue ISINs einmalig 2 Jahre
  const now = Date.now();
  for (const isin of isins) {
    const have = verlauf[isin] || {}, tage = Object.keys(have).sort();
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

console.log(`${anfragen} Anfragen an Eulerpool in diesem Lauf.`);
for (const [k, v] of Object.entries(fehler)) console.warn(`${k}: FEHLER ${v}`);
const frisch = !abbruch && (Object.keys(roh).length || Object.values(kurse).some(k => !k.veraltet));
writeFileSync('kurse.json', JSON.stringify({ quelle: 'Eulerpool (Free-Plan, ggf. verzögert); Umrechnung EZB-Referenzkurs', stand: frisch ? new Date().toISOString() : old.stand, kurse, fehler, ...(abbruch ? { hinweis: 'Eulerpool-Monatskontingent aufgebraucht – Kurse von ' + (old.stand || '?') } : {}) }, null, 1) + '\n');
if (Object.keys(verlauf).length) writeFileSync('kursverlauf.json', JSON.stringify({ quelle: 'Eulerpool (Tageskurse, Rohwerte in Handelswährung); Wechselkurse EZB', stand: abbruch ? (oldV.stand || null) : new Date().toISOString(), fx, verlauf }) + '\n');
