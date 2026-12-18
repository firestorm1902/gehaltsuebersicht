// Lädt historische Tageskurse (ca. 2 Jahre) für die ISINs aus kurse-isins.txt von Eulerpool und
// schreibt kursverlauf.json. Dazu kommen die EZB-Referenzkurse (Frankfurter-API) für die Umrechnung in EUR.
// Die Währung der Eulerpool-Kurse ist nicht immer verlässlich angegeben; die Depot-App bestimmt sie selbst,
// indem sie die Kurse mit deinen eigenen Kaufkursen am gleichen Tag vergleicht.
// Läuft im Job „Kurse holen“, aber nur, wenn die Datei älter als 6 Tage ist oder ISINs fehlen.
// Schlüssel: Repo-Secret EULERPOOL_API_KEY (steht nie im Code).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const KEY = process.env.EULERPOOL_API_KEY;
if (!KEY) { console.error('Secret EULERPOOL_API_KEY fehlt.'); process.exit(1); }
const BASE = 'https://api.eulerpool.com/api/1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DEBUG = process.env.KURSE_DEBUG === '1';
const DAY = 864e5, TAGE = 760, STUECK = 120; // Zeitraum und Abschnittsgröße je Anfrage

async function call(path) {
  const url = BASE + path + (path.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(KEY);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${KEY}`, Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
  const text = await res.text();
  if (DEBUG) console.log(`GET ${path} → ${res.status} ${text.slice(0, 300)}`);
  if (!res.ok) throw new Error(`${res.status}: ${text.slice(0, 160)}`);
  return JSON.parse(text);
}
const toMs = t => { t = Number(t); if (!t) return 0; if (t > 1e14) return Math.round(t / 1000); if (t < 1e11) return t * 1000; return t; };
const day = ms => new Date(ms).toISOString().slice(0, 10);

const isins = readFileSync('kurse-isins.txt', 'utf8').split('\n').map(l => l.replace(/#.*/, '').trim()).filter(l => /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(l));
const old = existsSync('kursverlauf.json') ? JSON.parse(readFileSync('kursverlauf.json', 'utf8')) : null;
const alt = old ? (Date.now() - Date.parse(old.stand)) / DAY : 999;
const fehlend = isins.filter(i => !old || !old.verlauf || !old.verlauf[i]);
if (old && alt < 6 && !fehlend.length && process.env.VERLAUF_FORCE !== '1') { console.log(`kursverlauf.json ist ${alt.toFixed(1)} Tage alt – nichts zu tun.`); process.exit(0); }

const now = Date.now(), start = now - TAGE * DAY;
const verlauf = {}, fehler = {};
for (const isin of isins) {
  const tage = {};
  for (let a = start; a < now; a += STUECK * DAY) {
    const b = Math.min(now, a + STUECK * DAY);
    try {
      const arr = await call(`/equity/quotes/${isin}?startdate=${Math.round(a)}&enddate=${Math.round(b)}`);
      (Array.isArray(arr) ? arr : []).forEach(p => { const v = Number(p.price), t = toMs(p.timestamp); if (v > 0 && t) tage[day(t)] = v; });
    } catch (e) { fehler[isin] = e.message; }
    await sleep(250);
  }
  const keys = Object.keys(tage).sort();
  if (keys.length) {
    // kompakt: Datum → Kurs (Rohwert in Handelswährung), auf 4 signifikante Nachkommastellen gerundet
    verlauf[isin] = Object.fromEntries(keys.map(k => [k, Number(tage[k].toPrecision(6))]));
    delete fehler[isin];
    console.log(`${isin}: ${keys.length} Tage (${keys[0]} … ${keys[keys.length - 1]})`);
  } else if (old && old.verlauf && old.verlauf[isin]) { verlauf[isin] = old.verlauf[isin]; console.warn(`${isin}: keine neuen Daten, alte behalten`); }
  else console.warn(`${isin}: keine Daten ${fehler[isin] || ''}`);
}

// EZB-Referenzkurse je Handelstag (1 EUR = x USD/GBP/CHF)
let fx = {};
try {
  const r = await fetch(`https://api.frankfurter.dev/v1/${day(start)}..?base=EUR&symbols=USD,GBP,CHF`, { signal: AbortSignal.timeout(30000) });
  const j = await r.json(); fx = j.rates || {};
} catch (e) { console.warn('Wechselkurse nicht geladen:', e.message); if (old) fx = old.fx || {}; }

if (!Object.keys(verlauf).length) { console.error('Kein einziger Kursverlauf geladen.'); process.exit(1); }
writeFileSync('kursverlauf.json', JSON.stringify({ quelle: 'Eulerpool (Tageskurse, Rohwerte in Handelswährung); Wechselkurse EZB', stand: new Date().toISOString(), fx, verlauf, fehler }) + '\n');
