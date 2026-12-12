// Lädt aktuelle Kurse für die ISINs aus kurse-isins.txt von Eulerpool (offizielle API, kostenloser Schlüssel)
// und schreibt kurse.json. Kurse in Fremdwährung werden mit dem EZB-Referenzkurs (Frankfurter-API) in EUR umgerechnet.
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

async function call(method, path, body) {
  const res = await fetch(withToken(BASE + path), {
    method, headers: body ? { ...AUTH, 'Content-Type': 'application/json' } : AUTH,
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(20000)
  });
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch {}
  if (DEBUG) console.log(`${method} ${path} → ${res.status} ${text.slice(0, 600)}`);
  if (!res.ok) throw new Error(`${res.status} ${path}: ${text.slice(0, 200)}`);
  return json;
}

// Testmodus: KURSE_PROBE="EUNL,EUNL.DE,…" prüft, welche Kennungen Eulerpool versteht, und beendet sich ohne Datei zu schreiben
if (process.env.KURSE_PROBE) {
  const ids = process.env.KURSE_PROBE.split(',').map(x => x.trim()).filter(Boolean);
  try { console.log('BULK', short(await call('POST', '/market/quotes/bulk', { isins: ids }))); } catch (e) { console.log('BULK FEHLER', e.message); }
  for (const id of ids) {
    for (const path of [`/market/quotes/exchanges/${encodeURIComponent(id)}`, `/etf/profile/${encodeURIComponent(id)}`, `/equity/search?q=${encodeURIComponent(id)}`]) {
      try { console.log('PROBE', path, short(await call('GET', path))); } catch (e) { console.log('PROBE', path, 'FEHLER', e.message.slice(0, 120)); }
      await sleep(250);
    }
  }
  process.exit(0);
}

// Antwort der Bulk-Abfrage in eine Liste {isin, price, currency, timestamp, name} bringen (Form ist nicht ganz eindeutig dokumentiert)
function normalize(data) {
  const out = [];
  const take = q => { if (q && q.isin && Number(q.price) > 0) out.push(q); };
  const q = data && (data.quotes ?? data.data ?? data);
  if (Array.isArray(q)) q.forEach(take);
  else if (q && typeof q === 'object') { if (q.isin) take(q); else Object.entries(q).forEach(([k, v]) => take(v && typeof v === 'object' ? { isin: k, ...v } : null)); }
  return out;
}

const isins = readFileSync('kurse-isins.txt', 'utf8').split('\n').map(l => l.replace(/#.*/, '').trim()).filter(l => /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(l));
const old = existsSync('kurse.json') ? JSON.parse(readFileSync('kurse.json', 'utf8')) : { kurse: {} };
const roh = {}; const fehler = {};

// 1) Bulk (bis 50 ISINs pro Anfrage)
for (let i = 0; i < isins.length; i += 50) {
  const chunk = isins.slice(i, i + 50);
  try {
    normalize(await call('POST', '/market/quotes/bulk', { isins: chunk })).forEach(q => { roh[q.isin.toUpperCase()] = { ...q, quelle: 'bulk' }; });
  } catch (e) { console.warn('Bulk-Abfrage fehlgeschlagen:', e.message); }
}
// Zeitstempel kommen in s, ms oder µs → immer ms
const toMs = t => { t = Number(t); if (!t) return 0; if (t > 1e14) return Math.round(t / 1000); if (t < 1e11) return t * 1000; return t; };

// 2) Für Fehlende: Börsenplätze mit Währung (bevorzugt EUR-Handelsplätze), Mittelkurs aus Geld/Brief
const EUR_MIC = ['XETR', 'XGAT', 'XFRA', 'XSTU', 'XMUN', 'XDUS', 'XHAM', 'XBER', 'TGAT', 'LSSI', 'XAMS', 'XPAR', 'XMIL'];
const micRank = m => { const i = EUR_MIC.indexOf(m); return i < 0 ? 99 : i; };
for (const isin of isins.filter(x => !roh[x])) {
  try {
    const ex = await call('GET', `/market/quotes/exchanges/${isin}`);
    const raw = ex && ex.exchanges;
    const flat = Array.isArray(raw) ? raw : raw && raw.exchange ? [raw] : raw && typeof raw === 'object' ? Object.entries(raw).map(([k, v]) => ({ exchange: k, ...v })) : [];
    const eur = flat.filter(e => (e.currency || '').toUpperCase() === 'EUR' && (e.bid > 0 || e.ask > 0 || e.price > 0)).sort((a, b) => micRank(a.exchange) - micRank(b.exchange));
    if (eur.length) {
      const e = eur[0], mid = e.price > 0 ? e.price : (e.bid > 0 && e.ask > 0 ? (e.bid + e.ask) / 2 : (e.bid || e.ask));
      roh[isin] = { isin, price: mid, currency: 'EUR', timestamp: e.timestamp, boerse: e.exchange, quelle: 'boerse' };
    }
  } catch (e) { if (DEBUG) console.log(`Börsenplätze ${isin}: ${e.message}`); }
  await sleep(300);
}

// 3) Einzeln für alles, was noch fehlt: letzter Wert aus dem Kursverlauf (Währung oft unbekannt → App prüft Plausibilität)
for (const isin of isins.filter(x => !roh[x])) {
  try {
    const now = Date.now(), from = now - 10 * 864e5;
    const hist = await call('GET', `/equity/quotes/${isin}?startdate=${from}&enddate=${now}`);
    const arr = Array.isArray(hist) ? hist.filter(p => Number(p.price) > 0) : [];
    if (!arr.length) throw new Error('kein Kurs: ' + short(hist));
    const last = arr.sort((a, b) => toMs(a.timestamp) - toMs(b.timestamp))[arr.length - 1];
    let currency = '';
    for (const path of [`/etf/profile/${isin}`, `/equity/profile/${isin}`]) {
      try { const prof = await call('GET', path); currency = (prof && (prof.currency || prof.tradingCurrency || prof.baseCurrency || prof.fundCurrency)) || ''; if (currency) break; } catch {}
    }
    roh[isin] = { isin, price: last.price, timestamp: last.timestamp, currency, quelle: 'verlauf' };
  } catch (e) { fehler[isin] = e.message; }
  await sleep(300);
}

// 4) Fremdwährung → EUR (EZB-Referenzkurse)
// Bei Kursen aus dem Verlauf (meist ETFs an der Londoner Börse) ist die angegebene Währung nicht verlässlich.
// Deshalb stehen dort Kandidaten für EUR/USD/GBP/GBX in der Datei; die App wählt den, der zu deinem letzten Kaufkurs passt.
let fx = {};
try {
  const r = await fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CHF', { signal: AbortSignal.timeout(15000) });
  fx = (await r.json()).rates || {};
} catch (e) { console.warn('Wechselkurse nicht geladen:', e.message); }
const r4 = v => Math.round(v * 10000) / 10000;
const kurse = {};
for (const isin of isins) {
  const q = roh[isin];
  if (!q) { if (old.kurse && old.kurse[isin]) kurse[isin] = { ...old.kurse[isin], veraltet: true }; continue; }
  const roh_p = Number(q.price), ccy = (q.currency || '').toUpperCase(), ts = toMs(q.timestamp);
  const toEur = (p, c) => c === 'EUR' ? p : c === 'GBX' ? (fx.GBP ? p / 100 / fx.GBP : null) : fx[c] ? p / fx[c] : null;
  const eintrag = { name: q.name || '', quelle: q.quelle, roh: { preis: roh_p, waehrung: ccy || null }, zeit: ts ? new Date(ts).toISOString() : null };
  if (q.quelle === 'verlauf') {
    eintrag.kandidaten = {};
    for (const c of ['EUR', 'USD', 'GBP', 'GBX']) { const v = toEur(roh_p, c); if (v) eintrag.kandidaten[c] = r4(v); }
    eintrag.boerse = 'Eulerpool (Währung geprüft gegen deinen Kaufkurs)';
  } else {
    const v = toEur(roh_p, ccy || 'EUR');
    if (v == null) { fehler[isin] = `Währung ${ccy} ohne Wechselkurs`; continue; }
    eintrag.preis = r4(v); eintrag.waehrung = 'EUR';
    eintrag.boerse = 'Eulerpool' + (q.boerse ? ' ' + q.boerse : '') + (ccy && ccy !== 'EUR' ? ` (aus ${ccy}, EZB-Kurs)` : '');
  }
  kurse[isin] = eintrag;
  console.log(`${isin}: ${eintrag.preis ?? JSON.stringify(eintrag.kandidaten)} (${q.quelle}, roh ${roh_p} ${ccy || '?'})`);
}
for (const [k, v] of Object.entries(fehler)) console.warn(`${k}: FEHLER ${v}`);

writeFileSync('kurse.json', JSON.stringify({ quelle: 'Eulerpool (Free-Plan, ggf. verzögert); Umrechnung EZB-Referenzkurs', stand: new Date().toISOString(), kurse, fehler }, null, 1) + '\n');
if (!Object.keys(roh).length) { console.error('Kein einziger Kurs geladen.'); process.exit(1); }
