// Lädt aktuelle Kurse für die ISINs aus kurse-isins.txt von onvista und schreibt kurse.json.
// onvista hat keine offizielle, dokumentierte API; die Endpunkte können sich jederzeit ändern.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const BASE = 'https://api.onvista.de/api/v1';
const PREFERRED = /tradegate|xetra|lang\s*&?\s*schwarz|l&s|gettex|frankfurt|quotrix/i;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getJSON(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(url, { headers: { 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0 (depot-analyse kurse-job)' } });
    if (res.status === 429) { await sleep(5000 * attempt); continue; }
    if (!res.ok) throw new Error(`${res.status} für ${url}`);
    return res.json();
  }
  throw new Error(`zu viele Anfragen (429) für ${url}`);
}

// Alle Kursquellen (Börsenplätze) aus einer Snapshot-Antwort einsammeln
function collectQuotes(snap) {
  const out = [];
  const push = q => { if (q && typeof q.last === 'number' && q.last > 0) out.push(q); };
  push(snap.quote);
  for (const key of ['quoteList', 'quotes']) {
    const l = snap[key]; const arr = Array.isArray(l) ? l : (l && Array.isArray(l.list) ? l.list : []);
    arr.forEach(push);
  }
  return out;
}
function pick(quotes) {
  const eur = quotes.filter(q => (q.isoCurrency || '').toUpperCase() === 'EUR');
  const pool = eur.length ? eur : quotes;
  const score = q => (PREFERRED.test((q.market && (q.market.name || q.market.nameExchange)) || '') ? 2 : 0) + (q.datetimeLast ? 1 : 0);
  return pool.sort((a, b) => score(b) - score(a) || String(b.datetimeLast || '').localeCompare(String(a.datetimeLast || '')))[0];
}

const isins = readFileSync('kurse-isins.txt', 'utf8').split('\n').map(l => l.replace(/#.*/, '').trim()).filter(l => /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(l));
const old = existsSync('kurse.json') ? JSON.parse(readFileSync('kurse.json', 'utf8')) : { kurse: {} };
const kurse = {}; const fehler = {};

for (const isin of isins) {
  try {
    const s = await getJSON(`${BASE}/instruments/search?searchValue=${isin}`);
    const list = s.list || s.instruments || [];
    const inst = list.find(i => (i.isin || '').toUpperCase() === isin) || list[0];
    if (!inst) throw new Error('nicht gefunden');
    await sleep(1200);
    const type = String(inst.entityType || '').toLowerCase();
    const snap = await getJSON(`${BASE}/${type}s/ISIN:${isin}/snapshot`);
    const q = pick(collectQuotes(snap));
    if (!q) throw new Error('kein Kurs im Snapshot');
    kurse[isin] = {
      name: inst.name || '', preis: q.last, waehrung: q.isoCurrency || '',
      boerse: (q.market && (q.market.name || q.market.nameExchange)) || '',
      zeit: q.datetimeLast || null
    };
    console.log(`${isin}: ${q.last} ${q.isoCurrency} (${kurse[isin].boerse})`);
  } catch (e) {
    fehler[isin] = String(e.message || e);
    if (old.kurse && old.kurse[isin]) kurse[isin] = { ...old.kurse[isin], veraltet: true };
    console.warn(`${isin}: FEHLER ${fehler[isin]}`);
  }
  await sleep(1200);
}

writeFileSync('kurse.json', JSON.stringify({ quelle: 'onvista (inoffiziell)', stand: new Date().toISOString(), kurse, fehler }, null, 1) + '\n');
if (!Object.keys(kurse).length) { console.error('Kein einziger Kurs geladen.'); process.exit(1); }
