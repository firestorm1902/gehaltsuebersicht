// Gemeinsamer Kursspeicher für alle Apps (gleiche Seite → gleicher localStorage).
// Jede App meldet hier Kurse, die sie kennt (Screenshot, API, CSV-Import), und liest die der anderen.
// Regel: Pro Wertpapier gilt der Kurs mit dem neuesten Zeitpunkt.
// Gespeichert werden nur Kurs, Zeitpunkt, Quelle und Name/ISIN/Kürzel – keine Stückzahlen oder Beträge.
(function () {
  var KEY = 'gemeinsame_kurse_v1';
  var listeners = [];

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\b(inc|corp|corporation|company|co|ag|se|sa|nv|plc|ltd|limited|holding|holdings|class|cl|registered|shs|the|aktie|reg)\b/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function sameName(a, b) {
    a = norm(a); b = norm(b);
    if (!a || !b) return false;
    return a === b || a.indexOf(b + ' ') === 0 || b.indexOf(a + ' ') === 0;
  }
  function isIsin(s) { return /^[A-Z]{2}[A-Z0-9]{9}\d$/.test(String(s || '').toUpperCase()); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }

  // Eintrag zu ISIN, Kürzel oder Name suchen → Schlüssel
  function keyOf(d, q) {
    var isin = isIsin(q.isin) ? String(q.isin).toUpperCase() : '';
    var sym = String(q.symbol || '').toUpperCase();
    if (isin && d[isin]) return isin;
    var k;
    for (k in d) if (isin && d[k].isin === isin) return k;
    if (sym) { for (k in d) if (d[k].symbol === sym) return k; }
    if (q.name && !isin) { for (k in d) if (sameName(d[k].name, q.name)) return k; }
    if (q.name && isin) { for (k in d) if (!d[k].isin && !d[k].symbol && sameName(d[k].name, q.name)) return k; }
    return null;
  }
  function newKey(o) {
    if (isIsin(o.isin)) return String(o.isin).toUpperCase();
    if (o.symbol) return 'SYM:' + String(o.symbol).toUpperCase();
    return 'NAME:' + norm(o.name);
  }

  // Kurse melden: ein Objekt oder eine Liste {price, ts, isin?, symbol?, name?, src, app}
  // Gibt die Zahl der tatsächlich geänderten Einträge zurück.
  function set(list) {
    list = Array.isArray(list) ? list : [list];
    var d = load(), changed = 0;
    list.forEach(function (o) {
      if (!o || !(o.price > 0) || !(o.isin || o.symbol || o.name)) return;
      var ts = o.ts || Date.now();
      var k = keyOf(d, o), cur = k ? d[k] : null;
      var isin = isIsin(o.isin) ? String(o.isin).toUpperCase() : (cur && cur.isin) || '';
      var sym = o.symbol ? String(o.symbol).toUpperCase() : (cur && cur.symbol) || '';
      var name = (cur && cur.name) || o.name || '';
      if (o.name && (!cur || !cur.name || cur.name.length < o.name.length)) name = o.name;
      var e = cur && cur.ts >= ts
        ? { price: cur.price, ts: cur.ts, src: cur.src, app: cur.app, name: name, isin: isin, symbol: sym }
        : { price: +o.price, ts: ts, src: o.src || '', app: o.app || '', name: name, isin: isin, symbol: sym };
      var nk = newKey(e);
      if (!cur || k !== nk || JSON.stringify(cur) !== JSON.stringify(e)) {
        if (k && k !== nk) delete d[k];
        d[nk] = e; changed++;
      }
    });
    if (changed && save(d)) fire();
    return changed;
  }
  // Besten Eintrag zu {isin, symbol, name} finden (oder null)
  function find(q) { var d = load(), k = keyOf(d, q || {}); return k ? d[k] : null; }
  // Alle Einträge, neueste zuerst
  function all() { var d = load(); return Object.keys(d).map(function (k) { return Object.assign({ key: k }, d[k]); }).sort(function (a, b) { return b.ts - a.ts; }); }
  function onChange(cb) { listeners.push(cb); }
  function fire() { listeners.forEach(function (cb) { try { cb(); } catch (e) { console.warn(e); } }); }
  addEventListener('storage', function (e) { if (e.key === KEY) fire(); }); // Änderung aus einer anderen App/Registerkarte

  window.SharedKurse = { set: set, find: find, all: all, onChange: onChange, norm: norm, sameName: sameName, isIsin: isIsin };
})();
