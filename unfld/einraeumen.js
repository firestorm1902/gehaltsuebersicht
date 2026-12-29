// Nach dem Waschen: Alles fällt in den Wäschekorb, bis zu drei Teile werden kurz gebügelt, dann geht ein großer Schrank auf
// und die sauberen Teile sortieren sich zwischen die anderen.
// Reine Zierde, gespeichert ist da schon alles. Jeder Tipp und jede Taste beendet sie sofort.
const FACH = {acc:0, top:1, layer:1, outer:1, dress:1, bottom:2, shoes:3}, PLATZ = [4, 7, 5, 4];
const GLATT = ["shirt", "polo", "shortshirt", "wovenshirt", "blazer", "dress", "chinos", "pinstripe", "skirt", "denimskirt", "cordskirt", "tee", "longsleeve", "cords", "tank", "shorts", "jeans", "dungarees"]; // bügelbar, Wichtigstes zuerst
const KORB = `<path d="M22 40C22 14 58 14 60 36M170 36C172 14 208 14 208 40" fill="none" stroke="#a5805a" stroke-width="7"/>`;
const KORBV = `<path d="M10 40H220L202 138Q200 146 190 146H40Q30 146 28 138Z" fill="#c9a679"/><g stroke="#a98458" stroke-width="2.500" fill="none"><path d="M16 66H214M20 88H210M24 110H206M28 130H202"/><path d="M42 46L54 144M70 46L78 144M98 46L102 144M132 46L128 144M160 46L152 144M188 46L176 144" stroke-width="4" opacity=".65"/></g><rect x="4" y="34" width="222" height="15" rx="7.500" fill="#b58d61"/>`;
const BRETT = `<path d="M96 112L214 196M214 112L96 196" stroke="#8d9995" stroke-width="6" stroke-linecap="round"/><path d="M6 72C30 32 70 18 120 18H288Q312 18 312 42V102Q312 126 288 126H120C70 126 30 112 6 72Z" fill="#dfe9e0" stroke="#9dbfa4" stroke-width="5"/><path d="M60 40V104M110 24V120M160 22V122M210 22V122M260 22V122" stroke="#c4d8c8" stroke-width="3"/>`;
const EISEN = `<path d="M4 58C10 34 34 24 58 24H88Q96 24 97 34L100 58Z" fill="#224a3a"/><path d="M34 26C36 6 84 2 88 24" fill="none" stroke="#224a3a" stroke-width="9" stroke-linecap="round"/><path d="M0 58H103V65Q103 68 99 68H6Q0 68 0 58Z" fill="#c9d1d1"/><circle cx="74" cy="42" r="6" fill="#9dc6a5"/>`;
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
  el.innerHTML = `<div class="stg"><svg class="korb" viewBox="0 0 230 150">${KORB}</svg><svg class="korb vorn" viewBox="0 0 230 150">${KORBV}</svg><svg class="brett" viewBox="0 0 318 200">${BRETT}</svg><svg class="eisen" viewBox="0 0 104 70">${EISEN}</svg><svg width="0" height="0"><filter id="falten"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg></div><p class="tipp sm">Tippen zum Überspringen</p><div class="kas"><div class="inn">${rows.map(() => `<div class="fch"></div>`).join("")}</div><i class="tuer"></i><i class="tuer re"></i></div>`; base.append(el);
  const kas = el.querySelector(".kas"), stg = el.firstChild, f = [...el.querySelectorAll(".fch")], map = new Map(), timers = [], after = (ms, fn) => timers.push(setTimeout(fn, ms)); let over = false;
  const put = i => { const s = document.createElement("span"); s.className = "tl"; s.innerHTML = picSchrank(i); map.set(i, s); f[row(i)].append(s); return s; };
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
  // Bühne: Korb und Bügelbrett. Jedes Teil merkt sich Mitte, Drehung und Größe in Pixeln der Bühne.
  stg.classList.add("mess"); const O = stg.getBoundingClientRect(), mid = e => { const r = e.getBoundingClientRect(); return {x:r.left - O.left + r.width / 2, y:r.top - O.top + r.height / 2, w:r.width, h:r.height}; }, kb = mid(stg.querySelector(".korb")), bt = mid(stg.querySelector(".brett")), eisen = stg.querySelector(".eisen"), knit = stg.querySelector("feDisplacementMap"), G = kb.w * .5, teil = new Map(); stg.classList.remove("mess");
  const T = s => `translate(${s.x - G / 2}px,${s.y - G / 2}px) rotate(${s.r || 0}deg) scale(${s.k || 1},${s.v || s.k || 1})`;
  const move = (e, to, ms, arc, z) => {
    const a = e._s, fr = []; e._s = to; for (let n = 0; n <= 10; n++) { const q = n / 10, g = (k, d) => (a[k] || d) + ((to[k] || d) - (a[k] || d)) * q; fr.push({transform:T({x:g("x", 0), y:g("y", 0) - arc * Math.sin(q * Math.PI), r:g("r", 0), k:g("k", 1), v:a.v || to.v ? (a.v || a.k || 1) + ((to.v || to.k || 1) - (a.v || a.k || 1)) * q : 0})}); }
    e.style.zIndex = z === 2 ? 2 : 6; e.style.transform = T(to); e.animate(fr, {duration:ms, easing:"cubic-bezier(.4,.05,.45,1)"}).onfinish = () => { e.style.zIndex = z; };
  };
  come.forEach((i, n) => {
    const e = document.createElement("span"); e.className = "wt"; e.style.width = e.style.height = G + "px"; e.innerHTML = picSchrank(i); e._s = {x:from.x - O.left, y:from.y - O.top, r:0, k:.45}; e.style.transform = T(e._s); e.style.visibility = "hidden"; stg.append(e); teil.set(i, e);
    const m = come.length, u = m < 2 ? 0 : n * 2 / (m - 1) - 1, to = {x:kb.x + u * kb.w * .27, y:kb.y - kb.h * (.2 + .12 * (n % 3)), r:u * 26 + (n % 2 ? 12 : -12), k:.92};
    after(150 + n * 70, () => { e.style.visibility = ""; move(e, to, 520, 90, 2); });
  });
  const glatt = come.filter(i => GLATT.includes(i.type)).sort((a, b) => GLATT.indexOf(a.type) - GLATT.indexOf(b.type)).slice(0, 3); let tm = 150 + (come.length - 1) * 70 + 560;
  if (glatt.length) {
    after(tm - 250, () => stg.classList.add("bueg")); tm += 200;
    glatt.forEach((i, n) => {
      const e = teil.get(i), y = bt.y - bt.h * .14; after(tm, () => { e.classList.add("knit"); knit.setAttribute("scale", 16); move(e, {x:bt.x + bt.w * .06, y, r:0, k:Math.min(1.2, bt.h * .82 / G)}, 280, 30, 4); });
      after(tm + 280, () => {
        const w = bt.w * .24, t0 = performance.now(), D = 500; eisen.animate([[-w, -18], [w, -10], [-w, 8], [w * .9, 20]].map(([x, dy]) => ({transform:`translate(${bt.x + bt.w * .06 + x - 42}px,${y + dy - 34}px)`, opacity:1})), {duration:D, easing:"ease-in-out"});
        for (let k = 0; k < 4; k++) after(k * 120, () => { const d = document.createElement("i"); d.className = "dampf"; d.style.left = bt.x + (k % 2 ? .22 : -.1) * bt.w + "px"; d.style.top = y - 24 + "px"; stg.append(d); });
        (function tick() { if (over) return; const q = Math.min(1, (performance.now() - t0) / D); knit.setAttribute("scale", 16 * (1 - q)); if (q < 1) requestAnimationFrame(tick); })();
      });
      after(tm + 800, () => { e.classList.remove("knit"); move(e, {x:kb.x + kb.w * .5 + G * .42, y:kb.y + kb.h * .34 - n * G * .19, r:0, k:.82, v:.36}, 340, 40, 3 + n); }); tm += 840;
    });
    tm += 260;
  }
  after(tm, () => { stg.classList.add("klein"); el.classList.add("offen"); });
  const fly1 = i => {
    const w = teil.get(i), c = w.getBoundingClientRect(), from = {x:c.left + c.width / 2, y:c.top + c.height / 2}; w.remove(); teil.delete(i); if (!teil.size) stg.classList.add("leer");
    const n = row(i), s = put(i); rows[n].push(i); s.style.transition = "none"; lay(n); const r = s.getBoundingClientRect(), dx = from.x - r.left - r.width / 2, dy = from.y - r.top - r.height / 2; s.offsetWidth; s.style.transition = "";
    const fr = []; for (let k = 0; k <= 12; k++) { const q = k / 12, u = 1 - q; fr.push({transform:`translate(${dx * u}px,${dy * u - 90 * Math.sin(q * Math.PI)}px) rotate(${(dx > 0 ? 16 : -16) * Math.sin(q * Math.PI)}deg) scale(${.55 + .45 * q + .22 * Math.sin(q * Math.PI)})`}); }
    f[n].style.zIndex = 5; s.classList.add("neu"); s.firstElementChild.animate(fr, {duration:560, easing:"cubic-bezier(.4,.05,.4,1)"}).onfinish = () => { f[n].style.zIndex = ""; s.classList.remove("neu"); s.animate([{rotate:"0deg"}, {rotate:"5deg"}, {rotate:"-3deg"}, {rotate:"0deg"}], {duration:420, easing:"ease-out"}); };
  };
  const gap = Math.min(300, 1500 / come.length), t0 = tm + 760;
  after(tm + 260, () => kas.classList.add("auf")); come.forEach((i, n) => after(t0 + n * gap, () => fly1(i))); const t1 = t0 + (come.length - 1) * gap + 1250; after(t1, () => kas.classList.remove("auf")); after(t1 + 520, () => end(false));
}
