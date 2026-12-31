// Regeln hinter unfld: Outfits, Lücken, Packliste, Inserat. Ohne DOM, damit separat testbar.
"use strict";
const DAY = 864e5, OLD_DAYS = 180;
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const addDays = (s, n) => { const d = new Date(s + "T12:00"); d.setDate(d.getDate() + n); return iso(d); };
const daysBetween = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / DAY);
const OCCS = {freizeit:["Freizeit",2], uni:["Uni",2.2], buero:["Büro",3.2], date:["Date",3], feier:["Feier",3.7], sport:["Sport",1.2]};
const STYLES = {minimal:["Minimalistisch",0], laessig:["Lässig",-.35], klassisch:["Klassisch",.4], farbe:["Farbenfroh",0]};
const idle = (it, today) => Math.max(0, daysBetween(it.last || it.added, today));
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ h >>> 13) >>> 0) / 4294967296; };

// Farbharmonie zweier Farben: neutral passt immer, Bunt nur bei verwandtem Ton
function harmony(a, b) {
  const x = COLORS[a].h, y = COLORS[b].h;
  if (x === null && y === null) return a === b && a !== "schwarz" ? .55 : .8;
  if (x === null || y === null) return 1;
  let d = Math.abs(x - y); d = Math.min(d, 360 - d);
  return d <= 35 ? .7 : -.6;
}
// Wie oft ein Teil bis zur Wäsche getragen wird. Fehlt die Art oder ist die Zahl 0, gibt es keine Grenze.
const WASH = {tee:1, tank:1, longsleeve:1, joggers:1, shirt:2, polo:2, shortshirt:2, wovenshirt:2, dress:2, chinos:3, pinstripe:3, cords:4, dungarees:4, skirt:3, denimskirt:4, cordskirt:4, shorts:3, sweater:4, halfzip:4, sweatshirt:4, hoodie:4, teddy:4, ziphoodie:4, cardigan:4, jeans:6};
// Reihenfolge: eigene Zahl des Teils (max), eigene Zahl der Art (S.wash), Vorschlag
const washType = t => (typeof S === "object" && S.wash && S.wash[t]) ?? WASH[t] ?? 0;
const washMax = i => i.max ?? washType(i.type);
// dirty = von Hand in die Wäsche gelegt, unabhängig von der Tragezahl
const wearsLeft = i => i.dirty ? 0 : washMax(i) ? Math.max(0, washMax(i) - (i.used || 0)) : Infinity;
const warmthTarget = t => Math.min(12, Math.max(1.5, 11 - t * .36));

// Das T-Shirt unter dem Oberteil, falls eins im Outfit ist. Es zählt nicht als Kombination: Farben, Figur und Bewertung sehen es nicht.
// Bei zwei Oberteilen liegt das dickere außen: Pulli oder Hemd vor Longsleeve, T-Shirt und Top.
const AUSSEN = {longsleeve:2, tee:1, tank:0}, oberIn = p => p.reduce((o, i) => TYPES[i.type].c === "top" && (!o || (AUSSEN[i.type] ?? 3) > (AUSSEN[o.type] ?? 3)) ? i : o, null);
const shirtIn = p => { const o = oberIn(p); return o ? p.find(i => i !== o && drunterArten(o.type).includes(i.type)) : undefined; };
// Pulli zum Drüberziehen: zählt über einem T-Shirt wie eine Strickjacke. Er wird dann zum Oberteil, das T-Shirt liegt drunter.
const drueber = (pulli, p) => { const o = oberIn(p); return PULLI.includes(pulli.type) && !!o && !shirtIn(p) && drunterArten(pulli.type).includes(o.type); };
const ohneShirt = p => { const s = shirtIn(p); return s ? p.filter(i => i !== s) : p; };
// Sucht zum Oberteil das passende Teil für drunter: T-Shirt vor Longsleeve und Top, eher schlicht, lange nicht getragen
function shirtDazu(p, items, today, bias = () => 0) {
  const o = oberIn(p), arten = o ? drunterArten(o.type) : []; if (!arten.length || shirtIn(p)) return null;
  const v = i => -UNTER.indexOf(i.type) * 1.2 + (COLORS[i.color].h === null ? .4 : 0) + harmony(o.color, i.color) * .6 + Math.min(idle(i, today) / 30, 1) * .5 + bias(i);
  return items.filter(i => arten.includes(i.type) && !p.includes(i)).map(i => [v(i), i]).sort((a, b) => b[0] - a[0] || (a[1].id < b[1].id ? -1 : 1)).map(x => x[1])[0] || null;
}

// Bewertet alle Kombinationen und liefert die besten n, die sich voneinander unterscheiden
function buildLooks(items, ctx) {
  const {temp, wet = false, occ = "freizeit", style = "minimal", today, seed = "", must = null, fest = [], unter = null, drunter = false, bias = () => 0, votes, n = 8} = ctx, dazu = t => drunter && items.some(i => drunterArten(t).includes(i.type)) ? 1 : 0, dazuW = {}, lern = lernen(votes);
  const want = OCCS[occ][1] + STYLES[style][1], target = warmthTarget(temp);
  const val = new Map(items.map(i => {
    const t = TYPES[i.type], id = idle(i, today), neutral = COLORS[i.color].h === null;
    let s = -Math.abs(t.f - want) * (occ === "sport" ? 2.4 : 1.1) + Math.min(id / 90, 1) * .7 - (id < 2 ? .5 : 0) + hash(i.id + seed) * .5 + lern.teil(i) + bias(i);
    if (style === "farbe" && !neutral) s += .5;
    if (style === "minimal" && neutral) s += .25;
    if (wet && i.type === "sandal") s -= 5;
    if (wet && i.type === "boots") s += .5;
    if (wet && i.type === "raincoat") s += 1.2;
    return [i, s];
  }));
  // Festgehaltene Teile: je Bereich höchstens eins, Extras je Art. unter = festgehaltenes T-Shirt drunter, dann muss das Oberteil dazu passen.
  const alleFest = must ? [must, ...fest.filter(i => i !== must)] : fest, halt = {}, haltExtra = {}; for (const i of alleFest) { const c = TYPES[i.type].c; if (c === "acc") haltExtra[i.type] ??= i; else halt[c] ??= i; }
  const pool = (c, k) => halt[c] ? [halt[c]] : items.filter(i => TYPES[i.type].c === c && i !== unter && !(unter && c === "top" && !drunterArten(i.type).includes(unter.type))).sort((a, b) => val.get(b) - val.get(a)).slice(0, k);
  // Je Typ-Gruppe begrenzen, Wärme aber mischen: warme und leichte Teile sollen beide im Topf sein
  const tops = pool("top", 14), bottoms = pool("bottom", 10), dresses = pool("dress", 6), shoes = pool("shoes", 6);
  const opt = (c, k) => halt[c] ? [halt[c]] : [null, ...pool(c, k)];
  const layers = opt("layer", 5), outers = opt("outer", 5);
  // Ob sonst ein T-Shirt drunter kommt, entscheidet der Haken. Hier geht es nur um ein festgehaltenes T-Shirt: Darüber darf ein Pulli.
  const pullis = temp >= 20 || halt.layer || !halt.top ? [] : items.filter(i => PULLI.includes(i.type) && i !== unter).sort((a, b) => val.get(b) - val.get(a)).slice(0, 4);
  let bases = [];
  if (!halt.dress) for (const t of tops) for (const b of bottoms) bases.push([t, b]);
  if (!halt.top && !halt.bottom && !unter) for (const d of dresses) bases.push([d]);
  // Bis zu 30.000 Kombinationen: Zwischensummen je Ebene statt Listen, sortiert werden nur die Nummern
  const T = i => TYPES[i.type], har = new Map(), H = (a, b) => { let m = har.get(a); if (!m) har.set(a, m = new Map()); let v = m.get(b); if (v === undefined) m.set(b, v = harmony(a.color, b.color) + lern.paar(a, b)); return v; };
  // Extras: je Art das beste Teil pro Farbe. Schon beim Bewerten zählt mit, ob es dazu ein Extra ohne vierte Farbe gibt.
  const acc = [temp < 8 && "scarf", temp < 3 && "beanie", temp >= 18 && !wet && /^(freizeit|uni|sport)$/.test(occ) && !haltExtra.beanie && "cap", occ !== "sport" && "bag"].filter(Boolean); for (const t in haltExtra) if (!acc.includes(t)) acc.push(t);
  const extras = acc.map(t => haltExtra[t] ? [haltExtra[t]] : items.filter(i => i.type === t).sort((a, b) => val.get(b) - val.get(a)).filter((i, k, l) => l.findIndex(x => x.color === i.color) === k).slice(0, 6)).filter(l => l.length);
  const sets = extras.reduce((l, e) => l.flatMap(s => e.map(i => [...s, i])), [[]]), setBits = [...new Set(sets.map(s => s.reduce((m, i) => m | GRUPPE[i.color], 0)))], bags = (extras.find(l => l[0].type === "bag") || []).reduce((m, i) => m | GRUPPE[i.color], 0);
  const over = new Map(), bunt = m => { let v = over.get(m); if (v === undefined) over.set(m, v = Math.min(...setBits.map(s => zuviel(m | s)))); return v; };
  const sum = (p, i) => { if (!i) return p; const t = T(i); let h = p.h; for (const x of p.p) h += H(x, i); return {m:p.m | GRUPPE[i.color], p:[...p.p, i], w:p.w + t.w, v:p.v + val.get(i), lo:Math.min(p.lo, t.f), hi:Math.max(p.hi, t.f), h}; };
  const shs = shoes.length ? shoes : [null], outs = outers.map(o => o && {i:o, w:T(o).w, v:val.get(o), f:T(o).f, m:GRUPPE[o.color]}), parts = [], score = [];
  // Zip-Hoodie oder Strickjacke über einem Pulli ist doppelt. Das gibt es nur, wenn beides festgehalten ist oder es sonst gar kein Outfit gäbe.
  const doppelt = (la, base) => !!la && DOPPELT.includes(la.type) && PULLI.includes(base[0].type) && !(la === halt.layer && base[0] === halt.top), alles = bases.every(b => layers.every(la => doppelt(la, b)));
  for (const base of bases) {
    const knit = PULLI.includes(base[0].type), lagen = pullis.length ? [...layers, ...pullis.filter(i => drueber(i, base))] : layers, b0 = base.reduce(sum, {m:0, p:[], w:dazuW[base[0].type] ??= dazu(base[0].type), v:0, lo:9, hi:0, h:0});
    for (const sh of shs) { const b1 = sum(b0, sh), zurTasche = sh && bags & GRUPPE[sh.color] ? .35 : 0; for (const la of lagen) {
      if (!alles && doppelt(la, base)) continue;
      const b2 = sum(b1, la); parts.push(b2.p);
      for (const o of outs) {
        let n = b2.p.length, {w, v, lo, hi, h} = b2;
        if (o) { w += o.w; v += o.v; lo = Math.min(lo, o.f); hi = Math.max(hi, o.f); for (const x of b2.p) h += H(x, o.i); n++; }
        const gap = w - target, c = n * (n - 1) / 2;
        let s = v / n * 2 + (c ? h / c * 1.3 : 0) - Math.abs(gap) * (gap < 0 ? .75 : .55) - Math.max(0, hi - lo - 1.2) * .8 - bunt(o ? b2.m | o.m : b2.m) * 2.5 + zurTasche;
        if (!o && temp < 11) s -= 2;
        if (!o && wet) s -= .6;
        if (la && knit) s -= .8;
        score.push(s);
      }
    } }
  }
  const m = outs.length, sc = Float64Array.from(score), idx = Uint32Array.from(score, (_, i) => i).sort((a, b) => sc[b] - sc[a] || a - b), out = [];
  const look = i => { const o = outs[i % m], p = parts[i / m | 0]; return o ? [...p, o.i] : [...p]; };
  const fresh = (i, min) => { const o = outs[i % m], p = parts[i / m | 0]; return out.every(l => { let k = o && !l.includes(o.i) ? 1 : 0; for (const x of p) if (!l.includes(x)) k++; return k >= min; }); };
  // Abgelehnte Outfits kommen nur wieder, wenn sonst gar nichts geht
  const nein = i => lern.nein.size > 0 && lern.nein.has(kern(look(i)).join());
  for (const min of [2, 1]) for (const i of idx) { if (out.length >= n) break; if (fresh(i, min) && !nein(i)) out.push(look(i)); }
  if (!out.length && idx.length) out.push(look(idx[0]));
  // Extras zum Schluss: keine vierte Farbe, Tasche möglichst passend zu den Schuhen
  return out.map(p => {
    const m = p.reduce((m, i) => m | GRUPPE[i.color], 0), sh = p.find(i => TYPES[i.type].c === "shoes"); let best = [], top = -Infinity;
    for (const s of sets) {
      let v = -zuviel(s.reduce((m, i) => m | GRUPPE[i.color], m)) * 2.5;
      for (const i of s) { v += val.get(i) * .5; for (const x of p) v += H(x, i) * .3; if (i.type === "bag" && sh) v += i.color === sh.color ? .9 : GRUPPE[i.color] === GRUPPE[sh.color] ? .7 : 0; }
      if (v > top) { top = v; best = s; }
    }
    return [...p, ...best];
  });
}

// Eigene Namen bekommen die Farbe dazu, sobald es das Teil mehrfach gibt
const itemName = i => i.name ? i.name + (typeof S === "object" && S.items.some(x => x !== i && x.name === i.name && x.color !== i.color) ? ", " + i.color : "") : `${TYPES[i.type].n}, ${i.color}`;

function whyText(p, ctx) {
  const {temp, wet, occ, today} = ctx, has = t => p.find(i => i.type === t), out = [];
  const names = a => a.map(i => TYPES[i.type].n).join(" und ");
  if (wet) {
    const dry = [has("raincoat"), has("boots")].filter(Boolean);
    out.push(dry.length ? `Es wird nass: ${names(dry)} ${dry.length > 1 || dry[0].type === "boots" ? "halten" : "hält"} dich trocken.` : "Es wird nass: Nimm einen Schirm mit.");
  } else {
    const warm = p.filter(i => [...PULLI, "ziphoodie", "coat", "wintercoat", "puffer", "teddyjacket", "scarf", "cardigan"].includes(i.type)).slice(0, 2);
    if (temp < 12 && warm.length) out.push(`${names(warm)} ${warm.length > 1 ? "wärmen" : "wärmt"} dich bei gefühlt ${Math.round(temp)} °C.`);
    else if (temp >= 20) out.push(`Leicht genug für gefühlt ${Math.round(temp)} °C.`);
    else out.push(`Passend für gefühlt ${Math.round(temp)} °C.`);
  }
  const w = p.reduce((s, i) => s + TYPES[i.type].w, 0);
  if (warmthTarget(temp) - w > 1.8) out.push("Dir fehlt dafür noch etwas Wärmeres im Schrank.");
  const old = p.filter(i => i.last).sort((a, b) => idle(b, today) - idle(a, today))[0];
  if (old && idle(old, today) > 60) out.push(`Wieder dabei nach ${Math.round(idle(old, today) / 30)} Monaten: ${itemName(old)}.`);
  const col = ohneShirt(p).filter(i => COLORS[i.color].h !== null);
  if (col.length === 1) out.push(`${COLORS[col[0].color] && col[0].color[0].toUpperCase() + col[0].color.slice(1)} setzt den Akzent, der Rest bleibt ruhig.`);
  const bag = has("bag"), sh = p.find(i => TYPES[i.type].c === "shoes");
  if (bag && sh && out.length < 3 && GRUPPE[bag.color] === GRUPPE[sh.color]) out.push("Schuhe und Tasche passen farblich zusammen.");
  return out.join(" ");
}

// Wie viele stimmige Grund-Outfits (Ober- + Unterteil + Schuhe) gibt der Schrank her?
function countCombos(items) {
  const c = k => items.filter(i => TYPES[i.type].c === k), ok = (...p) => {
    const f = p.map(i => TYPES[i.type].f);
    if (Math.max(...f) - Math.min(...f) > 1.4) return false;
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (harmony(p[i].color, p[j].color) < 0) return false;
    return true;
  };
  let n = 0; const S = c("shoes");
  for (const s of S) { for (const t of c("top")) for (const b of c("bottom")) if (ok(t, b, s)) n++; for (const d of c("dress")) if (ok(d, s)) n++; }
  return n;
}
function findGaps(items, n = 3, gender) {
  const base = countCombos(items), res = [];
  for (const [type, cols] of DECK) {
    if (!forGender(type, gender)) continue;
    if (!["top", "bottom", "dress", "shoes"].includes(TYPES[type].c)) continue;
    let best = null;
    for (const color of cols) {
      if (items.some(i => i.type === type && i.color === color)) continue;
      const plus = countCombos([...items, {type, color}]) - base;
      if (plus > 0 && (!best || plus > best.plus)) best = {type, color, plus};
    }
    if (best) res.push(best);
  }
  res.sort((a, b) => b.plus - a.plus);
  // höchstens ein Vorschlag je Kategorie
  const seen = new Set();
  return {base, gaps: res.filter(r => !seen.has(TYPES[r.type].c) && seen.add(TYPES[r.type].c)).slice(0, n)};
}

const PACK_MODES = {tag:["1 Outfit pro Tag","Jeden Tag ein eigener Look"], minimal:["Minimalgepäck","So wenige Teile wie möglich"], eco:["Eco-Modus","Teile mehrfach tragen, Vergessenes zuerst"], spezial:["Spezialgepäck","Mit Ausrüstung für deine Aktivität"]};
const GEAR = {baden:["Baden",["Badesachen","Strandtuch","Sonnencreme"]], wandern:["Wandern",["Wanderschuhe","Tagesrucksack","Trinkflasche","Blasenpflaster"]], ski:["Wintersport",["Skiunterwäsche","Handschuhe","Skibrille","Skisocken"]], business:["Business",["Laptop und Ladegerät","Kleidersack","Visitenkarten"]]};
// An Tagen mit eigenem, schickem Anlass ist das wichtiger als die Farbregel: keine Sneaker zur Feier, solange Loafer da sind
const HAUPT = ["top", "bottom", "dress", "shoes"], zuLeger = (i, occ) => HAUPT.includes(TYPES[i.type].c) && OCCS[occ][1] >= 3 && TYPES[i.type].f < OCCS[occ][1] - .9 ? 8 : 0;
// Wofür im Look etwas zu leger ist und auch im Schrank nichts Schickeres hängt
const SCHICKER = {top:"ein schickeres Oberteil", bottom:"ein schickeres Unterteil", dress:"ein schickeres Kleid", shoes:"schickere Schuhe"};
const schickFehlt = (p, items, occ) => ohneShirt(p).filter(i => zuLeger(i, occ) > 0 && !items.some(x => TYPES[x.type].c === TYPES[i.type].c && !zuLeger(x, occ))).map(i => SCHICKER[TYPES[i.type].c]);
// Gepackt wird nur, was sauber im Schrank hängt (imSchrank). Jedes Teil startet mit den Malen, die es schon getragen ist.
const imSchrank = items => items.filter(i => wearsLeft(i) > 0);
const schon = (worn, i) => worn.get(i) ?? (washMax(i) ? washMax(i) - wearsLeft(i) : 0);
// Kein Teil wird öfter getragen, als es bis zur Wäsche darf.
// Minimalgepäck hat alle 4 Tage einen Waschtag, sonst wird unterwegs nur gewaschen, wenn der Schrank nicht reicht.
// wash = je Tag die Teile, die davor gewaschen werden müssen
function packTrip(alle, trip, ctx) {
  const items = imSchrank(alle);
  const used = new Map(), looks = [], worn = new Map(), fresh = new Set(), wash = [], can = i => !washMax(i) || schon(worn, i) < washMax(i);
  const reuse = {tag:-1.6, minimal:2.2, eco:1, spezial:-.4}[trip.mode];
  for (let d = 0; d < trip.days; d++) {
    const day = ctx.weather(d);
    if (trip.mode === "minimal" && d && d % 4 === 0) for (const i of worn.keys()) if (!can(i)) { worn.set(i, 0); fresh.add(i); }
    // Ein eigener Anlass (occs) geht vor Mehrfachtragen: Am schicken Tag darf ein frisches Teil mit
    const extra = trip.occs?.[d], bias = i => {
      const u = used.get(i) || 0, c = TYPES[i.type].c, big = c === "shoes" || c === "outer";
      let s = u ? (big ? Math.max(1.5, reuse) : c === "bottom" ? reuse + .8 : reuse) : 0;
      if (trip.mode === "eco" && idle(i, ctx.today) > 90) s += .8;
      return (extra ? s * .3 - zuLeger(i, extra) : s) + (ctx.wunsch ? ctx.wunsch(i, d) : 0);
    };
    const o = {...day, occ: extra || trip.occ, style: ctx.style, today: ctx.today, seed: "t" + (trip.mode === "minimal" ? "" : d) + (ctx.seed || ""), drunter: trip.drunter, bias, n: 1};
    // Festgehaltenes (ctx.halt je Tag): ganz = Look bleibt komplett. Was später fest gebraucht wird, verbraucht vorher kein anderer Tag.
    const h = ctx.halt?.[d], spaeter = i => ctx.halt ? ctx.halt.reduce((s, x, n) => s + (n > d && x && (x.fest.includes(i) || x.unter === i) ? 1 : 0), 0) : 0, clean = items.filter(i => can(i) && (!washMax(i) || washMax(i) - schon(worn, i) > spaeter(i)));
    if (h) { o.fest = h.fest; o.unter = h.unter; }
    let [p] = h?.ganz ? [h.alt] : buildLooks(clean, o);
    if (!p && clean.length < items.length) [p] = buildLooks(items, {...o, bias: i => can(i) ? bias(i) : -4});
    if (!p && h) p = h.alt; else if (p && h?.unter && !h.ganz) p = [...p, h.unter];
    if (!p) break;
    if (trip.drunter && !(h && (h.ganz || h.unter || p === h.alt))) { const s = shirtDazu(p, clean, ctx.today, bias) || shirtDazu(p, items, ctx.today, bias); if (s) p = [...p, s]; }
    for (const i of p) if (!can(i)) { worn.set(i, 0); fresh.add(i); }
    wash.push(p.filter(i => fresh.delete(i)).map(i => i.id));
    p.forEach(i => worn.set(i, schon(worn, i) + 1));
    p.forEach(i => used.set(i, (used.get(i) || 0) + 1));
    looks.push(p.map(i => i.id));
  }
  const sets = trip.mode === "minimal" ? Math.min(trip.days, 4) : trip.days;
  const extra = [`${sets + (trip.mode === "minimal" ? 0 : 1)} × Unterwäsche`, `${sets} × Socken`, "Schlafsachen", "Kulturbeutel", "Ladekabel"];
  if (sets < trip.days || wash.some(l => l.length)) extra.push("Reisewaschmittel");
  if (trip.mode === "spezial") extra.push(...GEAR[trip.gear][1]);
  return {looks, ids: [...used.keys()].map(i => i.id), extra, wash};
}

// Tauscht ein Teil in den Looks einer Reise, für einen Tag oder alle (day = null). to leer = weglassen.
// Packliste, Waschtage und Reisewaschmittel werden aus den neuen Looks nachgerechnet, Häkchen für Gestrichenes fallen weg.
function packTausch(pack, get, from, to, day = null) {
  const looks = pack.looks.map((l, d) => {
    if (day !== null && d !== day || !l.includes(from)) return l; const p = [...new Set(l.map(x => x === from ? to : x))].filter(Boolean).map(get).filter(Boolean), sh = shirtIn(l.map(get).filter(Boolean));
    return p.filter(i => i !== sh || shirtIn(p) === sh || i.id === to).map(i => i.id);
  });
  return packRechnen(pack, get, looks);
}
// Neues Outfit für einen Tag mit anderem Anlass. Schuhe und Jacken, die schon dabei sind, haben Vorrang. day = {temp, wet}
function packAnlass(pack, get, alle, d, occ, day, ctx) {
  // Am selben Tag möglichst andere Teile, Schuhe und Jacke dürfen bleiben
  const nah = tagOutfits(pack, tagDes(pack, d)).filter(x => x !== d).map(x => pack.looks[x]), items = imSchrank(alle), n = i => pack.looks.reduce((s, l, x) => s + (x !== d && l.includes(i.id) ? 1 : 0), 0), bias = i => { const u = n(i), c = TYPES[i.type].c; if (nah.some(l => l.includes(i.id)) && /^(top|bottom|dress)$/.test(c)) return -2.5; return !u ? 0 : washMax(i) && u >= washMax(i) ? -3 : c === "shoes" || c === "outer" ? .6 : -.3; }, wert = occ === pack.occ ? bias : i => bias(i) - zuLeger(i, occ);
  let [p] = buildLooks(items, {...day, occ, style:ctx.style, today:ctx.today, seed:"t" + d, drunter:pack.drunter, bias:wert, fest:ctx.fest, unter:ctx.unter, n:ctx.k === undefined ? 1 : 8}).slice(ctx.k || 0); if (!p) return null;
  if (ctx.unter) p = [...p, ctx.unter]; else if (pack.drunter) { const s = shirtDazu(p, items, ctx.today, bias); if (s) p = [...p, s]; }
  const occs = {...pack.occs}; if (occ === pack.occ) delete occs[d]; else occs[d] = occ;
  return packRechnen({...pack, occs}, get, pack.looks.map((l, x) => x === d ? p.map(i => i.id) : l));
}
const lookKey = l => [...l].sort().join();
// Weitere Outfits eines Reisetags hängen hinten an looks, zu nennt für jedes den Tag. occs, fest und wash haben dieselbe Nummer wie der Look.
const grundTage = t => t.looks.length - (t.zu?.length || 0), tagDes = (t, n) => { const g = grundTage(t); return n < g ? n : t.zu?.[n - g] ?? n; };
const tagFolge = t => t.looks.map((_, n) => n).sort((a, b) => tagDes(t, a) - tagDes(t, b) || a - b), tagOutfits = (t, d) => tagFolge(t).filter(n => tagDes(t, n) === d);
const tagListe = t => tagFolge(t).map(n => ({tag:tagDes(t, n), look:t.looks[n], occ:t.occs?.[n], fest:t.fest?.[n], zu:n >= grundTage(t)}));
function tagBauen(pack, get, liste) {
  const l = [...liste.filter(x => !x.zu), ...liste.filter(x => x.zu)], occs = {}, fest = {}; l.forEach((x, n) => { if (x.occ) occs[n] = x.occ; if (x.fest) fest[n] = x.fest; });
  return packRechnen({...pack, occs, fest, zu:l.filter(x => x.zu).map(x => x.tag)}, get, l.map(x => x.look));
}
// Noch ein Outfit für Tag d. Ergebnis {pack, n} oder null, wenn mit dem Sauberen nichts geht
function tagZusatz(pack, get, alle, d, occ, day, ctx) {
  if (tagOutfits(pack, d).length > 3) return null; const leer = tagBauen(pack, get, [...tagListe(pack), {tag:d, look:[], occ:occ === pack.occ ? undefined : occ, zu:true}].sort((a, b) => a.tag - b.tag)), n = leer.looks.findIndex(l => !l.length);
  const neu = packAnlass(leer, get, alle, n, occ, day, ctx); return neu && {pack:neu, n};
}
function tagWeg(pack, get, n) { const l = tagListe(pack), k = tagFolge(pack).indexOf(n), [x] = l.splice(k, 1); if (!x.zu) { const e = l.find(y => y.tag === x.tag); if (!e) return pack; e.zu = false; } return tagBauen(pack, get, l); }
// Alle Outfits einer Reise neu, nur mit dem, was gerade sauber ist. Eingepacktes bleibt möglichst dabei, die bisherigen Looks rücken nach hinten.
// ctx = {today, style, weather, nr, halt}. null = es geht kein anderes Outfit.
function packNeu(pack, get, alle, ctx) {
  const bald = pack.looks.map(lookKey), da = new Set(pack.done), g = grundTage(pack), zu = tagListe(pack).filter(x => x.zu), grund = zu.length ? {...pack, occs:Object.fromEntries(Object.entries(pack.occs || {}).filter(([d]) => d < g))} : pack;
  for (let k = 1; k <= 4; k++) {
    const r = packTrip(alle, grund, {...ctx, seed:`n${ctx.nr}-${k}`, wunsch:(i, d) => { const c = TYPES[i.type].c, gross = c === "shoes" || c === "outer"; return (da.has(i.id) ? .5 : 0) - (pack.looks[d]?.includes(i.id) ? (gross ? .2 : .6) * k : 0); }});
    if (r.looks.length < g) return null;
    if (zu.length) {
      let neu = tagBauen(pack, get, [...r.looks.map((look, n) => ({tag:n, look, occ:grund.occs[n], fest:n < g ? pack.fest?.[n] : undefined})), ...zu]); const g2 = r.looks.length;
      zu.forEach((x, j) => { const h = ctx.halt?.[g + j]; if (!h?.ganz) neu = packAnders(neu, get, alle, g2 + j, ctx.weather(x.tag), {style:ctx.style, today:ctx.today, fest:h?.fest, unter:h?.unter}, [bald[g + j]]) || neu; });
      if (g2 !== g || neu.looks.some((l, d) => lookKey(l) !== bald[d])) return neu; continue;
    }
    if (r.looks.some((l, d) => lookKey(l) !== bald[d])) return packRechnen(pack, get, r.looks);
  }
  return null;
}
// Anderes Outfit für einen Tag: der nächste Vorschlag, der noch nicht dran war (war = Schlüssel der gezeigten Looks)
function packAnders(pack, get, alle, d, day, ctx, war) {
  const occ = pack.occs?.[d] || pack.occ; for (let k = 0; k < 8; k++) { const neu = packAnlass(pack, get, alle, d, occ, day, {...ctx, k}); if (!neu) return null; if (!war.includes(lookKey(neu.looks[d]))) return neu; }
  return null;
}
// plus = selbst dazugelegte Teile aus dem Schrank, eigen = selbst geschriebene Einträge. Beides bleibt bei jeder Neuberechnung stehen.
function packRechnen(pack, get, looks) {
  const worn = new Map(), fresh = new Set(), can = i => !washMax(i) || schon(worn, i) < washMax(i), neu = i => { worn.set(i, 0); fresh.add(i); };
  // Zwei Outfits am selben Tag zählen für ein Teil nur einmal
  const t = {...pack, looks}, wash = looks.map(() => []); let tag = -1, dran;
  for (const n of tagFolge(t)) {
    const d = tagDes(t, n), p = looks[n].map(get).filter(Boolean); if (d !== tag) { if (pack.mode === "minimal" && d && d % 4 === 0) for (const i of worn.keys()) if (!can(i)) neu(i); dran = new Set(); tag = d; }
    for (const i of p) if (!dran.has(i) && !can(i)) neu(i); wash[n] = p.filter(i => fresh.delete(i)).map(i => i.id); for (const i of p) if (!dran.has(i)) { worn.set(i, schon(worn, i) + 1); dran.add(i); }
  }
  const ids = [...new Set([...looks.flat(), ...pack.plus || []])], mittel = "Reisewaschmittel", selbst = pack.eigen?.includes(mittel), extra = pack.extra.filter(x => x !== mittel || selbst); if (!selbst) if (pack.mode === "minimal" && pack.days > 4 || wash.some(w => w.length)) extra.splice(5, 0, mittel);
  const fest = {}; for (const d in pack.fest || {}) { const f = pack.fest[d].filter(i => looks[d]?.includes(i)); if (f.length) fest[d] = f; }
  return {...pack, looks, wash, ids, extra, fest, done:pack.done.filter(x => ids.includes(x) || extra.includes(x))};
}

const CONDS = {neu:["Neu mit Etikett",1.5], sehrgut:["Sehr gut",1], gut:["Gut",.75], ok:["Zufriedenstellend",.5]};
const priceFor = (it, cond) => Math.max(3, Math.round(TYPES[it.type].p * CONDS[cond][1]));
function listing(it, o) {
  const t = TYPES[it.type], base = it.name || t.n;
  const title = [base, o.brand, it.color, o.size && "Gr. " + o.size].filter(Boolean).join(", ");
  const worn = it.wears > 0 ? `Von mir ${it.wears === 1 ? "einmal" : it.wears + "-mal"} getragen.` : "Bei mir kaum getragen.";
  const lines = [`${base} in ${it.color}${o.brand ? " von " + o.brand : ""}${o.size ? ", Größe " + o.size : ""}.`, "", `Zustand: ${CONDS[o.cond][0]}. ${o.cond === "neu" ? "Ungetragen." : worn}`];
  if (it.material) lines.push(`Material: ${it.material}`);
  if (it.care) lines.push(`Pflege: ${it.care}`);
  lines.push("", "Hängt bei mir nur noch im Schrank und darf jetzt woanders getragen werden.", "", `#${t.n.split(" ")[0].toLowerCase()} #${it.color} #secondhand`);
  return {title, text: lines.join("\n")};
}

// Suche im Schrank: jedes Wort muss passen. Umlaute, Beugung („schwarze Hosen“) und Alltagswörter zählen mit.
const WORDS = {tee:"Shirt Oberteil", tank:"Tanktop Oberteil", longsleeve:"Shirt Langarm Oberteil", shirt:"Oberteil", sweater:"Pulli Pullover Oberteil", polo:"Poloshirt Polohemd Shirt kurzarm kurzärmlig Oberteil", shortshirt:"Hemd kurzarm kurzärmlig Oberteil", wovenshirt:"Hemd kurzarm kurzärmlig Oberteil", halfzip:"Halfzip Troyer Strick Strickpullover Pullover Reißverschluss Stehkragen Oberteil", teddy:"Fleece Fließ Vlies Plüsch Pullover Oberteil", teddyjacket:"Fleece Fließ Vlies Plüsch Sherpa Jacke", wintercoat:"Winterjacke Parka Daunenmantel Jacke", pinstripe:"Anzughose Stoffhose gestreift Hose", sweatshirt:"Pulli Pullover Sweater Oberteil", hoodie:"Pulli Pullover Kapuze Kapuzenpulli Oberteil", ziphoodie:"Zipper Hoodie Kapuzenjacke Sweatjacke Reißverschluss Kapuze Hoodiejacke Jacke", cardigan:"Cardigan Jacke", blazer:"Sakko Jacke", denimjacket:"Jacke", raincoat:"Mantel Jacke", coat:"Mantel Jacke", puffer:"Daunenjacke Winterjacke Jacke", jeans:"Hose", chinos:"Chino Hose", cords:"Cord Kord Feincord Breitcord Hose", joggers:"Sporthose Hose", shorts:"kurze Hose", dungarees:"Latz Overall Jeanslatzhose Hose Träger", skirt:"", denimskirt:"Jeans Denim Rock", cordskirt:"Cord Kord Feincord Rock Knopfleiste", dress:"", sneaker:"Turnschuhe Schuhe", boots:"Stiefel Schuhe", loafer:"Slipper Halbschuhe Schuhe", sandal:"Schuhe", scarf:"Tuch", beanie:"Beanie", cap:"Kappe Capy Capi Basecap Baseballcap Schirmmütze Mütze Trucker Snapback Bucket Hut", bag:"Handtasche Beutel Rucksack Shopper Umhängetasche"};
const plain = t => t.toLowerCase().replace(/ß/g, "ss").replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const passt = (text, q) => { const hay = plain(text); return plain(q).split(/[\s,]+/).filter(Boolean).every(w => hay.includes(w) || ["n", "s", "e", "en", "er", "es", "em"].some(x => w.endsWith(x) && w.length - x.length > 2 && hay.includes(w.slice(0, -x.length)))); };
const finds = (i, q) => passt([i.name, i.brand, i.material, i.color, TYPES[i.type].n, CATS[TYPES[i.type].c], WORDS[i.type], COLORS[i.color].s].filter(Boolean).join(" "), q);

// ---------- Eigene Fotos einfärben ----------
// Rechnet in CIELAB: Die Hauptfarbe des Teils wandert zur Zielfarbe, Falten und Schatten bleiben.
// Was in Farbton oder Helligkeit deutlich abweicht (Aufdruck, Logo, Sohle), behält seine Farbe.
const LIN = Float32Array.from({length:256}, (_, i) => (i /= 255) <= .04045 ? i / 12.92 : ((i + .055) / 1.055) ** 2.4);
const labF = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
function toLab(r, g, b) {
  r = LIN[r]; g = LIN[g]; b = LIN[b];
  const x = labF((.4124 * r + .3576 * g + .1805 * b) / .95047), y = labF(.2126 * r + .7152 * g + .0722 * b), z = labF((.0193 * r + .1192 * g + .9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function fromLab(l, a, b) {
  const y = (l + 16) / 116, inv = t => t > .206893 ? t * t * t : (t - 16 / 116) / 7.787, X = inv(y + a / 500) * .95047, Y = inv(y), Z = inv(y - b / 200) * 1.08883;
  const c = v => 255 * (v <= .0031308 ? 12.92 * Math.max(0, v) : 1.055 * v ** (1 / 2.4) - .055);
  return [c(3.2406 * X - 1.5372 * Y - .4986 * Z), c(-.9689 * X + 1.8758 * Y + .0415 * Z), c(.0557 * X - .204 * Y + 1.057 * Z)];
}
const ramp = (v, a, b) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
// d = RGBA-Punkte des Fotos. Einmal vorbereiten, dann für jede Farbe anwenden.
function tintPrep(d) {
  const n = d.length / 4, lab = new Float32Array(n * 3), keep = new Float32Array(n), s = [[], [], []], step = Math.max(1, Math.floor(n / 40000));
  for (let p = 0; p < n; p++) if (d[p * 4 + 3]) { const c = toLab(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]); lab.set(c, p * 3); if (d[p * 4 + 3] > 200 && p % step === 0) for (let k = 0; k < 3; k++) s[k].push(c[k]); }
  for (const l of s) l.sort((a, b) => a - b); const at = (l, q) => l.length ? l[Math.floor((l.length - 1) * q)] : 0;
  const L = at(s[0], .5), A = at(s[1], .5), B = at(s[2], .5), C = Math.hypot(A, B), sp = Math.max(6, at(s[0], .96) - at(s[0], .04));
  for (let p = 0; p < n; p++) {
    if (!d[p * 4 + 3]) continue; const a = lab[p * 3 + 1], b = lab[p * 3 + 2]; let off = Math.hypot(a - A, b - B);
    // Kräftige Farben werden im Schatten blasser: Nur der Abstand quer zum Farbton zählt voll
    if (C > 15) { const t = (a * A + b * B) / C; off = Math.hypot((a * B - b * A) / C, Math.max(0, (.45 * C - t) * 1.5, t - 1.6 * C)); }
    keep[p] = Math.max(ramp(off, 14, 28), ramp(Math.abs(lab[p * 3] - L), 40, 58));
  }
  let solid = 0; for (let p = 0; p < n; p++) if (d[p * 4 + 3] > 200) solid++;
  return {d, lab, keep, L, sp, full:solid > n * .97};
}
function tint({d, lab, keep, L, sp}, hex) {
  const x = parseInt(hex.slice(1), 16), [T0, ta, tb] = toLab(x >> 16, x >> 8 & 255, x & 255), T = Math.min(T0, 92), out = new Uint8ClampedArray(d), want = Math.max(13, Math.min(sp, T > 90 ? 22 : T < 25 ? 26 : 34));
  const up = Math.min(1, (99 - T) / (want * 1.1)); // helle Stellen stauchen statt abschneiden, sonst verschwinden Falten in Weiß
  for (let p = 0; p < keep.length; p++) {
    const i = p * 4, k = keep[p]; if (!d[i + 3] || k === 1) continue;
    const l = lab[p * 3], z = Math.min(want * 1.1, Math.max(-want * 1.25, (l - L) / sp * want)), nl = Math.min(99.5, Math.max(3, T + (z > 0 ? z * up : z))), s = Math.min(1, Math.max(.5, .55 + .45 * nl / Math.max(T, 1)));
    const c = fromLab(nl + (l - nl) * k, ta * s + (lab[p * 3 + 1] - ta * s) * k, tb * s + (lab[p * 3 + 2] - tb * s) * k); out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2];
  }
  return out;
}
