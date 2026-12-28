// Geschmack: höchstens drei Farben, passende Tasche und was unfld aus Daumen hoch und runter lernt. Ohne DOM, damit separat testbar.
"use strict";
// Verwandte Töne zählen als eine Farbe. Jede neue Farbe aus COLORS gehört auch hier in eine Gruppe.
const FARBGRUPPEN = [["schwarz"], ["anthrazit", "grau", "hellgrau"], ["weiß", "creme"], ["beige", "camel", "taupe", "braun"], ["khaki", "oliv", "dunkelgrün", "grün", "salbei", "mint"], ["türkis", "petrol", "navy", "blau", "denim", "hellblau"], ["flieder", "lila", "aubergine"], ["bordeaux", "rot"], ["pink", "altrosa", "rosa", "koralle"], ["terrakotta", "orange"], ["senf", "gelb"]];
const GRUPPE = {}; FARBGRUPPEN.forEach((g, n) => g.forEach(c => { GRUPPE[c] = 1 << n; }));
const MAX_FARBEN = 3, bits = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };
const farben = p => bits(p.reduce((m, i) => m | GRUPPE[i.color], 0)), zuviel = m => Math.max(0, bits(m) - MAX_FARBEN);

// Eine Bewertung: v = 1 oder -1, d = Tag, ids = Teile ohne Extras, t = alle Teile als "art:farbe" (bleibt auch, wenn ein Teil den Schrank verlässt)
const MAX_VOTES = 300;
const kern = p => ohneShirt(p).filter(i => TYPES[i.type].c !== "acc").map(i => i.id).sort();
const gleich = (a, b) => a.length === b.length && a.every((x, n) => x === b[n]);
const voteOf = (votes, p) => { const k = kern(p), x = votes.find(x => gleich(x.ids, k)); return x ? x.v : 0; };
// Liefert immer eine neue Liste, daran erkennt lernen() eine Änderung. v = 0 nimmt die Bewertung zurück.
const vote = (votes, p, v, d) => { const k = kern(p), rest = votes.filter(x => !gleich(x.ids, k)); return v ? [...rest, {v, d, ids:k, t:ohneShirt(p).map(i => i.type + ":" + i.color)}].slice(-MAX_VOTES) : rest; };
const paar2 = (a, b) => a < b ? a + "+" + b : b + "+" + a;
const gelernt = new WeakMap(); let lernNr = 0;
// Zählt, wie Teile, Farbpaare und Artenpaare ankommen. Wenige Bewertungen wirken schwach, viele gleiche stärker.
function lernen(votes = []) {
  let r = gelernt.get(votes); if (r) return r;
  const teil = new Map(), farbe = new Map(), art = new Map(), add = (m, k, v) => { const x = m.get(k) || [0, 0]; x[0] += v; x[1]++; m.set(k, x); }, wert = (m, k) => { const x = m.get(k); return x ? x[0] / (x[1] + 2) : 0; };
  for (const {v, ids, t} of votes) {
    ids.forEach(id => add(teil, id, v)); const l = t.map(x => x.split(":")), f = new Set(), a = new Set();
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { f.add(paar2(l[i][1], l[j][1])); a.add(paar2(l[i][0], l[j][0])); }
    f.forEach(k => add(farbe, k, v)); a.forEach(k => add(art, k, v));
  }
  r = {nr:++lernNr, farbe, teil:i => wert(teil, i.id) * .6, paar:(a, b) => wert(farbe, paar2(a.color, b.color)) * .8 + wert(art, paar2(a.type, b.type)) * .6, nein:new Set(votes.filter(x => x.v < 0).map(x => x.ids.join()))};
  gelernt.set(votes, r); return r;
}
// Farbpaare mit klarer Tendenz für das Profil, mindestens zweimal bewertet
function farbUrteil(votes, sign) {
  const gross = c => c[0].toUpperCase() + c.slice(1);
  return [...lernen(votes).farbe].map(([k, [s, n]]) => [k.split("+"), s * sign, n]).filter(([k, s, n]) => k[0] !== k[1] && s >= 2 && s / n >= .5).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => gross(k[0]) + " mit " + gross(k[1]));
}
