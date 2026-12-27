// Nach dem Waschen: Ein großer Schrank geht auf, die sauberen Teile fliegen hinein und sortieren sich zwischen die anderen.
// Reine Zierde, gespeichert ist da schon alles. Jeder Tipp und jede Taste beendet sie sofort.
const FACH = {acc:0, top:1, layer:1, outer:1, dress:1, bottom:2, shoes:3}, PLATZ = [4, 7, 5, 4];
let packStop = null;
const packFrom = () => { const g = document.querySelector("#wm .glass"), r = g && g.getBoundingClientRect(); return r && r.width ? {x:r.left + r.width / 2, y:r.top + r.height / 2} : null; };
function packAway(items, all, from, done) {
  if (packStop) packStop(); const base = document.querySelector("#base"), tabs = document.querySelector("#tabs"); if (calm() || !items.length || !from) return done && done();
  const order = i => Object.keys(TYPES).indexOf(i.type) * 100 + Object.keys(COLORS).indexOf(i.color), row = i => FACH[TYPES[i.type].c], neu = new Set(items.map(i => i.id)), rows = [[], [], [], []], come = [];
  // Reihum aus jedem Fach, damit bei viel Wäsche nicht nur Oberteile kommen
  const nr = [0, 0, 0, 0], turn = items.map(i => [nr[row(i)]++, i]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  for (const i of turn) { const n = row(i); if (come.length < 9 && come.filter(x => row(x) === n).length < PLATZ[n]) come.push(i); }
  // Was schon hängt, füllt die Fächer halb auf, damit man das Einsortieren sieht
  for (const i of all) { const n = row(i), c = come.filter(x => row(x) === n).length; if (!neu.has(i.id) && rows[n].length < Math.min(3, PLATZ[n] - c)) rows[n].push(i); }
  const el = document.createElement("div"); el.className = "einr"; el.setAttribute("aria-hidden", "true"); el.style.bottom = tabs.offsetHeight + "px";
  el.innerHTML = `<div class="kas"><div class="inn">${rows.map(() => `<div class="fch"></div>`).join("")}</div><i class="tuer"></i><i class="tuer re"></i></div>`; base.append(el);
  const kas = el.firstChild, f = [...el.querySelectorAll(".fch")], map = new Map(), timers = [], after = (ms, fn) => timers.push(setTimeout(fn, ms)); let over = false;
  const put = i => { const s = document.createElement("span"); s.className = "tl"; s.innerHTML = pic(i); map.set(i, s); f[row(i)].append(s); return s; };
  // Verteilt ein Fach gleichmäßig, sortiert nach Art und Farbe
  const lay = n => { const l = rows[n].sort((a, b) => order(a) - order(b)), W = f[n].clientWidth, w = f[n].clientHeight * (n === 1 ? .92 : .86), gap = Math.min(w * (n === 1 ? .62 : .9), l.length > 1 ? (W - w) / (l.length - 1) : 0), x0 = (W - w - gap * (l.length - 1)) / 2; l.forEach((i, k) => { const s = map.get(i); s.style.width = s.style.height = w + "px"; s.style.transform = `translateX(${x0 + gap * k}px)`; s.style.zIndex = k; }); };
  rows.forEach((l, n) => { l.forEach(put); lay(n); });
  const end = quick => {
    if (over) return; over = true; packStop = null; timers.forEach(clearTimeout); removeEventListener("pointerdown", stop, true); removeEventListener("keydown", stop, true);
    if (quick) { el.remove(); return; }
    // Schrank schrumpft auf sein Symbol in der Leiste
    const t = document.querySelector('#tabs [data-v="schrank"] svg'), a = kas.getBoundingClientRect(), b = t.getBoundingClientRect(); el.classList.add("weg");
    kas.animate([{transform:"none"}, {transform:`translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.05)`, opacity:.3}], {duration:420, easing:"cubic-bezier(.5,0,.75,.4)", fill:"both"}).onfinish = () => { el.remove(); t.animate([{transform:"none"}, {transform:"scale(1.4) rotate(-8deg)", offset:.35}, {transform:"scale(.94)", offset:.7}, {transform:"none"}], {duration:380, easing:"ease-out"}); if (done) done(); };
  };
  const stop = () => end(true); packStop = stop; addEventListener("pointerdown", stop, true); addEventListener("keydown", stop, true);
  const fly1 = i => {
    const n = row(i), s = put(i); rows[n].push(i); s.style.transition = "none"; lay(n); const r = s.getBoundingClientRect(), dx = from.x - r.left - r.width / 2, dy = from.y - r.top - r.height / 2; s.offsetWidth; s.style.transition = "";
    const fr = []; for (let k = 0; k <= 12; k++) { const q = k / 12, u = 1 - q; fr.push({transform:`translate(${dx * u}px,${dy * u - 90 * Math.sin(q * Math.PI)}px) rotate(${(dx > 0 ? 16 : -16) * Math.sin(q * Math.PI)}deg) scale(${.55 + .45 * q + .22 * Math.sin(q * Math.PI)})`}); }
    f[n].style.zIndex = 5; s.classList.add("neu"); s.firstElementChild.animate(fr, {duration:560, easing:"cubic-bezier(.4,.05,.4,1)"}).onfinish = () => { f[n].style.zIndex = ""; s.classList.remove("neu"); s.animate([{rotate:"0deg"}, {rotate:"5deg"}, {rotate:"-3deg"}, {rotate:"0deg"}], {duration:420, easing:"ease-out"}); };
  };
  const gap = Math.min(300, 1900 / come.length), t0 = 620;
  after(40, () => kas.classList.add("auf")); come.forEach((i, n) => after(t0 + n * gap, () => fly1(i))); const t1 = t0 + (come.length - 1) * gap + 1500; after(t1, () => kas.classList.remove("auf")); after(t1 + 520, () => end(false));
}
