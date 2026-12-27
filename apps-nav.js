// Schwebender App-Knopf: öffnet ein Menü mit allen Apps als große Bild-Links. Ohne externe Abhängigkeiten.
(function () {
  var me = document.currentScript;
  var root = new URL('.', me.src);
  var ICON = {
    start: '<rect width="64" height="64" rx="16" fill="#3a3a3c"/><path d="M14 31L32 15l18 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 29v19h24V29" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><rect x="28" y="36" width="8" height="12" rx="1" fill="#fff"/>',
    gehalt: '<rect width="64" height="64" rx="16" fill="#0d5c63"/><path d="M14 44l11-12 9 7 16-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="21" r="4" fill="#9be7e0"/>',
    depot: '<rect width="64" height="64" rx="16" fill="#1f3b73"/><rect x="14" y="34" width="8" height="16" rx="2" fill="#7fb2ff"/><rect x="28" y="24" width="8" height="26" rx="2" fill="#a9cbff"/><rect x="42" y="14" width="8" height="36" rx="2" fill="#fff"/>',
    freistellung: '<rect width="64" height="64" rx="16" fill="#2563eb"/><path d="M32 12l16 6v12c0 11-7 18-16 22-9-4-16-11-16-22V18z" fill="#fff"/><path d="M26 38l12-12" stroke="#2563eb" stroke-width="3.5" stroke-linecap="round"/><circle cx="26.5" cy="27.5" r="3" fill="#2563eb"/><circle cx="37.5" cy="37.5" r="3" fill="#2563eb"/>',
    krypto: '<rect width="64" height="64" rx="16" fill="#0d1117"/><circle cx="32" cy="32" r="18" fill="#e3b341"/><circle cx="32" cy="32" r="12" fill="none" stroke="#0d1117" stroke-width="3"/><path d="M32 24v16M27 28h8M27 36h8" stroke="#0d1117" stroke-width="3" stroke-linecap="round"/>',
    pockets: '<rect width="64" height="64" rx="16" fill="#0a84ff"/><rect x="12" y="20" width="40" height="28" rx="6" fill="#fff"/><path d="M12 26h40" stroke="#0a84ff" stroke-width="3"/><rect x="38" y="31" width="14" height="10" rx="3" fill="#0a84ff"/><circle cx="44" cy="36" r="2" fill="#fff"/>',
    nachkauf: '<rect width="64" height="64" rx="16" fill="#6d28d9"/><path d="M12 22l11 10 9-5 12 13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 48h40" stroke="#c4b5fd" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/><circle cx="47" cy="19" r="9" fill="#fff"/><path d="M47 14.5v9M42.5 19h9" stroke="#6d28d9" stroke-width="3" stroke-linecap="round"/>'
  };
  var apps = [
    ['', 'Start', 'start'], ['gehalt/', 'Gehalt', 'gehalt'], ['depot/', 'Depot', 'depot'], ['freistellung/', 'Freistellung', 'freistellung'],
    ['krypto/', 'Krypto', 'krypto'], ['pockets/', 'Pockets', 'pockets'], ['nachkauf/', 'Nachkauf', 'nachkauf']
  ];
  window.APPS_NAV = { apps: apps, icons: ICON, root: root };

  // ===== Icons: eine Bibliothek für alle Apps (Lucide, ISC-Lizenz, lokal eingebettet) =====
  // Verwendung im HTML: <svg class="ico"><use href="#lu-download"/></svg>, in JS: luIcon('download').
  // Strichstärke passt zum Text daneben: 1,75 bei normalem/mittlerem Text, 2 bei fettem (Klasse .ico-b oder --ico-stroke).
  var LUCIDE = {"download": "<path d=\"M12 15V3\"/> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/> <path d=\"m7 10 5 5 5-5\"/>", "upload": "<path d=\"M12 3v12\"/> <path d=\"m17 8-5-5-5 5\"/> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/>", "camera": "<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/> <circle cx=\"12\" cy=\"13\" r=\"3\"/>", "search": "<path d=\"m21 21-4.34-4.34\"/> <circle cx=\"11\" cy=\"11\" r=\"8\"/>", "save": "<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\"/> <path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\"/> <path d=\"M7 3v4a1 1 0 0 0 1 1h7\"/>", "refresh-cw": "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/> <path d=\"M21 3v5h-5\"/> <path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/> <path d=\"M8 16H3v5\"/>", "arrow-right-left": "<path d=\"m16 3 4 4-4 4\"/> <path d=\"M20 7H4\"/> <path d=\"m8 21-4-4 4-4\"/> <path d=\"M4 17h16\"/>", "undo-2": "<path d=\"M9 14 4 9l5-5\"/> <path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11\"/>", "pencil": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/> <path d=\"m15 5 4 4\"/>", "x": "<path d=\"M18 6 6 18\"/> <path d=\"m6 6 12 12\"/>", "copy": "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/> <path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>", "check": "<path d=\"M20 6 9 17l-5-5\"/>", "file-text": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/> <path d=\"M10 9H8\"/> <path d=\"M16 13H8\"/> <path d=\"M16 17H8\"/>", "redo-2": "<path d=\"m15 14 5-5-5-5\"/> <path d=\"M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13\"/>", "coins": "<path d=\"M13.744 17.736a6 6 0 1 1-7.48-7.48\"/> <path d=\"M15 6h1v4\"/> <path d=\"m6.134 14.768.866-.5 2 3.464\"/> <circle cx=\"16\" cy=\"8\" r=\"6\"/>", "lock": "<rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/> <path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>", "layout-grid": "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/> <rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/> <rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/> <rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>"};
  LUCIDE['arrow-left'] = '<path d="m12 19-7-7 7-7"/> <path d="M19 12H5"/>';
  LUCIDE['trending-up'] = '<path d="M16 7h6v6"/> <path d="m22 7-8.5 8.5-5-5L2 17"/>';
  LUCIDE['trending-down'] = '<path d="M16 17h6v-6"/> <path d="m22 17-8.5-8.5-5 5L2 7"/>';
  LUCIDE['calculator'] = '<rect width="16" height="20" x="4" y="2" rx="2"/> <line x1="8" x2="16" y1="6" y2="6"/> <line x1="16" x2="16" y1="14" y2="18"/> <path d="M16 10h.01"/> <path d="M12 10h.01"/> <path d="M8 10h.01"/> <path d="M12 14h.01"/> <path d="M8 14h.01"/> <path d="M12 18h.01"/> <path d="M8 18h.01"/>';
  LUCIDE['triangle-alert'] = '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/> <path d="M12 9v4"/> <path d="M12 17h.01"/>';
  LUCIDE['receipt'] = '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/> <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/> <path d="M12 17.5v-11"/>';
  LUCIDE['repeat'] = '<path d="m17 2 4 4-4 4"/> <path d="M3 11v-1a4 4 0 0 1 4-4h14"/> <path d="m7 22-4-4 4-4"/> <path d="M21 13v1a4 4 0 0 1-4 4H3"/>';
  LUCIDE['circle-check'] = '<circle cx="12" cy="12" r="10"/> <path d="m9 12 2 2 4-4"/>';
  LUCIDE['globe'] = '<circle cx="12" cy="12" r="10"/> <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/> <path d="M2 12h20"/>';
  LUCIDE['lightbulb'] = '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/> <path d="M9 18h6"/> <path d="M10 22h4"/>';
  LUCIDE['trash-2'] = '<path d="M10 11v6"/> <path d="M14 11v6"/> <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/> <path d="M3 6h18"/> <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>';
  LUCIDE['circle-help'] = '<circle cx="12" cy="12" r="10"/> <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/> <path d="M12 17h.01"/>';
  LUCIDE['arrow-up'] = '<path d="m5 12 7-7 7 7"/> <path d="M12 19V5"/>';
  LUCIDE['share'] = '<path d="M12 2v13"/> <path d="m16 6-4-4-4 4"/> <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>';
  LUCIDE['zoom-in'] = '<circle cx="11" cy="11" r="8"/> <line x1="21" x2="16.65" y1="21" y2="16.65"/> <line x1="11" x2="11" y1="8" y2="14"/> <line x1="8" x2="14" y1="11" y2="11"/>';
  LUCIDE['zoom-out'] = '<circle cx="11" cy="11" r="8"/> <line x1="21" x2="16.65" y1="21" y2="16.65"/> <line x1="8" x2="14" y1="11" y2="11"/>';
  LUCIDE['chevron-right'] = '<path d="m9 18 6-6-6-6"/>';
  LUCIDE['lock-open'] = '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/> <path d="M7 11V7a5 5 0 0 1 9.9-1"/>';
  var sprite = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">';
  Object.keys(LUCIDE).forEach(function (n) { sprite += '<symbol id="lu-' + n + '" viewBox="0 0 24 24">' + LUCIDE[n] + '</symbol>'; });
  document.body.insertAdjacentHTML('afterbegin', sprite + '</svg>');
  window.luIcon = function (name, cls) { return '<svg class="ico' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#lu-' + name + '"/></svg>'; };

  // ===== Icon-Wechsel: altes Icon verschwimmt, wird kleiner und blendet aus; das neue kommt umgekehrt (200 ms) =====
  window.swapIcon = function (svg, name) {
    if (!svg) return;
    var use = svg.querySelector('use'); if (!use) return;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var out = reduce ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, filter: 'blur(0)', transform: 'scale(1)' }, { opacity: 0, filter: 'blur(4px)', transform: 'scale(.8)' }];
    var a = svg.animate(out, { duration: reduce ? 120 : 100, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = function () {
      use.setAttribute('href', '#lu-' + name);
      svg.animate(out.slice().reverse(), { duration: reduce ? 120 : 100, easing: 'ease-out', fill: 'forwards' });
    };
  };

  // ===== Bewegungs-Helfer für alle Apps (Vorlage: /animationen/) =====
  // Alle respektieren prefers-reduced-motion und animieren nur transform/opacity (Ausnahme: clip-path bei glide).
  function RM() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
  var FX = window.APPFX = {};

  // ===== App-Feeling (Prompt 4): Feder-Physik und gemeinsame Bausteine. Vorlage: /app-feeling/ =====
  // Feder wie SwiftUI .spring(response:dampingFraction:). Merkt sich Position UND Geschwindigkeit:
  // Jede Bewegung lässt sich mittendrin umlenken (Regel 1), der Schwung des Fingers geht weiter (Regeln 2, 8).
  var SPR = [], sprRaf = 0, sprLast = 0;
  function Spring(x, o) {
    o = o || {}; this.x = x || 0; this.v = 0; this.t = this.x; this.eps = o.eps || 0.5; this.fns = []; this.done = null;
    this.tune(o.response || 0.42, o.damping == null ? 0.86 : o.damping);
  }
  Spring.prototype.tune = function (r, d) { this.k = Math.pow(2 * Math.PI / r, 2); this.c = 4 * Math.PI * d / r; return this; };
  Spring.prototype.on = function (fn) { this.fns.push(fn); return this; };
  Spring.prototype.emit = function () { for (var i = 0; i < this.fns.length; i++) this.fns[i](this.x); };
  Spring.prototype.stop = function () { var i = SPR.indexOf(this); if (i >= 0) SPR.splice(i, 1); return this; };
  Spring.prototype.set = function (x) { this.stop(); this.x = this.t = x; this.v = 0; this.emit(); return this; };
  Spring.prototype.to = function (t, o) {
    o = o || {};
    if (o.response) this.tune(o.response, o.damping == null ? 0.86 : o.damping);
    if (o.v != null) this.v = o.v;
    this.t = t; this.done = o.done || null;
    if (RM()) { var d = this.done; this.done = null; this.set(t); if (d) d(); return this; } // Bewegung reduzieren: sofort am Ziel
    if (SPR.indexOf(this) < 0) SPR.push(this);
    if (!sprRaf) { sprLast = performance.now(); sprRaf = requestAnimationFrame(sprTick); }
    return this;
  };
  Spring.prototype.step = function (dt) {
    var n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    for (var i = 0; i < n; i++) { var a = -this.k * (this.x - this.t) - this.c * this.v; this.v += a * h; this.x += this.v * h; }
    var rest = Math.abs(this.v) < this.eps * 4 && Math.abs(this.x - this.t) < this.eps;
    if (rest) { this.x = this.t; this.v = 0; }
    this.emit(); return rest;
  };
  function sprTick(now) {
    var dt = Math.min(0.05, (now - sprLast) / 1000); sprLast = now;
    SPR.slice().forEach(function (s) { if (s.step(dt)) { s.stop(); var d = s.done; s.done = null; if (d) d(); } });
    sprRaf = SPR.length ? requestAnimationFrame(sprTick) : 0;
  }
  FX.Spring = Spring;
  // Geschwindigkeit der letzten 100 ms in px/s; stand der Finger vor dem Loslassen still, gibt es keinen Schwung
  FX.velocity = function () {
    var pts = [];
    return {
      add: function (x, y) { var t = performance.now(); pts.push([t, x, y]); while (pts.length > 2 && t - pts[0][0] > 100) pts.shift(); },
      get: function () {
        if (pts.length < 2) return [0, 0];
        var a = pts[0], b = pts[pts.length - 1], dt = Math.max(0.008, (b[0] - a[0]) / 1000);
        if (performance.now() - b[0] > 80) return [0, 0];
        return [(b[1] - a[1]) / dt, (b[2] - a[2]) / dt];
      },
      reset: function () { pts = []; }
    };
  };
  // Gummiband am Rand (Regel 6): je weiter drüber, desto mehr Widerstand
  FX.rubber = function (d, dim) { var c = 0.55; return (d < 0 ? -1 : 1) * (1 - 1 / (Math.abs(d) * c / dim + 1)) * dim; };
  // Vibration nur an wichtigen Stellen und im selben Moment wie das Bild (Regel 10). Nur wo das Gerät es kann (Android).
  FX.haptic = function (ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 10); } catch (e) {} };
  // Regel 4: iOS zeigt :active sonst erst verzögert – ein leerer touchstart-Listener schaltet die sofortige Rückmeldung ein
  document.addEventListener('touchstart', function () {}, { passive: true });

  // Regel 3: Hintergrund rückt leicht nach hinten, während ein Menü oder Sheet offen ist. p = 0 … 1.
  // Skaliert werden nur direkte Kinder von <body>, die nichts Festes (position: fixed) enthalten.
  var pbEls = null;
  function backTargets(owner) {
    var skip = [owner, fab, menu, bg, btt, bttMark];
    return Array.prototype.filter.call(document.body.children, function (el) {
      if (skip.indexOf(el) >= 0 || /^(SCRIPT|STYLE|TEMPLATE|svg)$/i.test(el.tagName) || !el.offsetHeight) return false;
      if ((owner && el.contains(owner)) || getComputedStyle(el).position === 'fixed') return false;
      var all = el.getElementsByTagName('*');
      for (var i = 0; i < all.length && i < 4000; i++) if (getComputedStyle(all[i]).position === 'fixed') return false;
      return true;
    }).map(function (el) { return { el: el, top: el.getBoundingClientRect().top + scrollY, tf: el.style.transform, to: el.style.transformOrigin }; });
  }
  function pushBack(p, owner) {
    if (p > 0.001 && !pbEls) { if (RM()) return; pbEls = backTargets(owner); }
    if (!pbEls) return;
    pbEls.forEach(function (x) {
      if (p <= 0.001) { x.el.style.transform = x.tf; x.el.style.transformOrigin = x.to; return; }
      x.el.style.transformOrigin = '50% ' + (scrollY + innerHeight / 2 - x.top) + 'px';
      x.el.style.transform = 'scale(' + (1 - 0.035 * Math.min(p, 1.2)) + ')';
    });
    if (p <= 0.001) pbEls = null;
  }
  FX.pushBack = pushBack;

  // Zuletzt gedrückter Knopf: Dialoge wachsen aus ihm heraus und schrumpfen dorthin zurück (Regel 7)
  var lastTrig = null, lastTrigT = 0;
  function noteTrig(t) { var b = t && t.closest && t.closest('button,a,[role=button]'); if (b) { lastTrig = b; lastTrigT = Date.now(); } }
  document.addEventListener('pointerdown', function (e) { noteTrig(e.target); }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') noteTrig(e.target); }, true);

  // Dialoge und Sheets der Apps: APPFX.overlay('#id', { panel: '.modal', open: el => …, close: el => … })
  // Die App öffnet und schließt wie bisher (Klasse oder hidden). Hier kommt nur die Bewegung dazu:
  // - unten angeheftet (Handy): Sheet fährt von unten herein, lässt sich nach unten wegziehen oder -werfen
  // - mittig: wächst aus dem Knopf, der ihn geöffnet hat, und schrumpft auf demselben Weg zurück
  // - Hintergrund dunkler und leicht nach hinten; jede Bewegung ist eine Feder und mittendrin umkehrbar
  // - Bewegung reduzieren: nur Überblenden
  FX.overlay = function (sel, opt) {
    var init = function () {
      var el = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!el) return;
      var panel = el.querySelector(opt.panel); if (!panel) return;
      var state = opt.open(el), mode = 'pop', disp = 'block', H = 1, forced = false;
      var p = new Spring(state ? 1 : 0, { response: 0.42, damping: 0.88, eps: 0.002 });
      p.on(function (v) {
        el.style.opacity = Math.max(0, Math.min(1, v * 2.5));
        panel.style.transform = mode === 'sheet' ? 'translateY(' + ((1 - v) * H).toFixed(1) + 'px)' : 'scale(' + (0.55 + 0.45 * v).toFixed(4) + ')';
        pushBack(v, el);
      });
      function cleanup() {
        if (forced) { el.style.removeProperty('display'); forced = false; }
        el.style.opacity = ''; el.style.pointerEvents = ''; panel.style.transform = ''; panel.style.transformOrigin = '';
      }
      function show() {
        document.documentElement.classList.add('fx-ov-open'); // App-Knopf und „Nach oben“ treten zurück
        if (forced) { el.style.removeProperty('display'); forced = false; }
        el.style.pointerEvents = '';
        disp = getComputedStyle(el).display;
        var keep = panel.style.transform; panel.style.transform = 'none';
        var r = panel.getBoundingClientRect(); panel.style.transform = keep;
        mode = r.bottom >= innerHeight - 4 && r.width >= innerWidth * 0.9 ? 'sheet' : 'pop';
        H = r.height + 24;
        if (mode === 'pop') {
          var t = Date.now() - lastTrigT < 1500 && lastTrig && lastTrig.isConnected && !el.contains(lastTrig) ? lastTrig.getBoundingClientRect() : null;
          panel.style.transformOrigin = t ? (t.left + t.width / 2 - r.left) + 'px ' + (t.top + t.height / 2 - r.top) + 'px' : '50% 50%';
        }
        if (RM()) { p.set(1); cleanup(); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); return; }
        if (p.x < 0.001) p.set(0);
        p.to(1, { done: function () { if (state) cleanup(); } });
      }
      function hide() {
        document.documentElement.classList.remove('fx-ov-open');
        el.style.setProperty('display', disp, 'important'); forced = true; el.style.pointerEvents = 'none';
        if (RM()) { p.set(0); el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-in' }).onfinish = function () { if (!state) cleanup(); }; return; }
        p.to(0, { done: function () { if (!state) cleanup(); } });
      }
      new MutationObserver(function () {
        var o = opt.open(el); if (o === state) return;
        state = o; if (o) show(); else hide();
      }).observe(el, { attributes: true, attributeFilter: ['class', 'hidden'] });
      if (state) show();
      // Sheet nach unten wegziehen: klebt am Finger (Regel 5), Schwung entscheidet (Regel 2), nach oben Gummiband (Regel 6)
      if (!opt.close) return;
      var drag = null, vel = FX.velocity();
      panel.addEventListener('pointerdown', function (e) {
        if (mode !== 'sheet' || !state || e.button > 0 || panel.scrollTop > 0 || e.target.closest('input,select,textarea,button,a,label,[contenteditable]')) return;
        drag = { id: e.pointerId, y0: e.clientY, p0: p.x, on: false }; vel.reset(); vel.add(0, e.clientY);
      });
      panel.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dy = e.clientY - drag.y0;
        if (!drag.on) { if (Math.abs(dy) < 6) return; drag.on = true; try { panel.setPointerCapture(e.pointerId); } catch (x) {} p.stop(); }
        vel.add(0, e.clientY);
        var v = drag.p0 - dy / H; if (v > 1) v = 1 + FX.rubber(v - 1, 0.6);
        p.set(v);
      });
      var end = function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var was = drag.on; drag = null; if (!was) return;
        var pv = -vel.get()[1] / H;
        if (p.x + pv * 0.2 < 0.6) { p.v = pv; opt.close(el); } else p.to(1, { v: pv });
      };
      panel.addEventListener('pointerup', end); panel.addEventListener('pointercancel', end);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  };

  // Delete Collapse über ein Neuzeichnen hinweg (FLIP): Element ausblenden, mutate() ausführen (darf die Liste
  // neu rendern), danach rutschen die übrigen Einträge von ihrer alten an die neue Position.
  // items(): liefert [[schlüssel, element], …] der aktuellen Liste.
  FX.removeAndClose = function (el, items, mutate) {
    var go = function () {
      FX.haptic(8); // Regel 10: Löschen ist eine wichtige Stelle
      var before = {}; items().forEach(function (it) { before[it[0]] = it[1].getBoundingClientRect().top; });
      var res = mutate();
      var after = function () {
        if (RM()) return;
        items().forEach(function (it) { var d = before[it[0]] - it[1].getBoundingClientRect().top;
          if (d && isFinite(d)) it[1].animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
      };
      if (res && res.then) res.then(after); else after();
    };
    if (!el || RM()) { go(); return; }
    el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(24px)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).onfinish = go;
  };

  // Hold to Confirm: Knopf füllt sich beim Halten (Maus, Finger, Leertaste/Enter), beim Loslassen läuft es zurück.
  FX.hold = function (btn, onConfirm, ms) {
    ms = ms || 900;
    var fill = document.createElement('span'); fill.className = 'fx-hold-fill'; fill.setAttribute('aria-hidden', 'true');
    btn.classList.add('fx-hold'); btn.prepend(fill);
    var p = 0, dir = 0, last = 0, raf = 0;
    var set = function (v) { p = Math.min(1, Math.max(0, v)); fill.style.transform = 'scaleX(' + p + ')'; };
    var tick = function (t) {
      var dt = t - (last || t); last = t; set(p + dir * dt / (dir > 0 ? ms : ms / 2.5));
      if (p >= 1 && dir > 0) { dir = 0; FX.haptic(15); onConfirm(); setTimeout(function () { set(0); }, 450); return; }
      if (p <= 0 && dir < 0) { dir = 0; return; }
      raf = requestAnimationFrame(tick);
    };
    var go = function (d) { dir = d; last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    btn.addEventListener('pointerdown', function (e) { btn.setPointerCapture(e.pointerId); go(1); });
    ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(function (ev) { btn.addEventListener(ev, function () { if (dir > 0) go(-1); }); });
    btn.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); go(1); } });
    btn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') go(-1); });
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  };

  // Number Odometer: Ziffern rollen einzeln auf den neuen Wert. Text bleibt für Screenreader im aria-label.
  FX.odometer = function (el, text) {
    var chars = Array.from(String(text)), sig = chars.map(function (c) { return /\d/.test(c) ? 'd' : c; }).join('');
    var fresh = el.dataset.odo !== sig;
    if (fresh) {
      el.innerHTML = '<span aria-hidden="true" class="fx-odo">' + chars.map(function (c) {
        return /\d/.test(c) ? '<span class="col"><span class="strip">' + '0123456789'.split('').map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</span></span>'
          : '<span>' + (c === ' ' ? '&nbsp;' : c) + '</span>'; }).join('') + '</span>';
      el.dataset.odo = sig;
    }
    el.setAttribute('aria-label', text);
    var strips = el.querySelectorAll('.strip'), i = 0;
    chars.forEach(function (c) { if (/\d/.test(c)) { var s = strips[i++]; if (fresh) { s.style.transition = 'none'; s.style.transform = 'translateY(' + (-1.15 * Number(c)) + 'em)'; s.offsetWidth; s.style.transition = ''; } else s.style.transform = 'translateY(' + (-1.15 * Number(c)) + 'em)'; } });
  };

  // Tab Pill Glide: Markierung gleitet zum aktiven Knopf, vordere Kante zuerst (Stretch).
  // container: Leiste; active: Selektor des aktiven Knopfs. Nach jedem (Neu-)Zeichnen aufrufen.
  FX.glide = function (container, active) {
    if (!container) return;
    var btn = container.querySelector(active); if (!btn) return;
    container.classList.add('fx-glide');
    var pill = container.querySelector(':scope > .fx-pill');
    if (!pill) { pill = document.createElement('span'); pill.className = 'fx-pill'; pill.setAttribute('aria-hidden', 'true'); container.prepend(pill); }
    pill.style.width = container.scrollWidth + 'px'; pill.style.height = container.scrollHeight + 'px';
    var W = container.scrollWidth, H = container.scrollHeight;
    var cs = getComputedStyle(btn), rad = cs.borderTopLeftRadius;
    var box = { l: btn.offsetLeft, r: W - btn.offsetLeft - btn.offsetWidth, t: btn.offsetTop, b: H - btn.offsetTop - btn.offsetHeight };
    var clip = function (x) { return 'inset(' + x.t + 'px ' + x.r + 'px ' + x.b + 'px ' + x.l + 'px round ' + rad + ')'; };
    var prev = container._fxBox; container._fxBox = box;
    var running = pill._fxAnim && pill._fxAnim.playState === 'running' ? getComputedStyle(pill).clipPath : null; // mittendrin? dort weitermachen
    if (pill._fxAnim) pill._fxAnim.cancel();
    pill.style.clipPath = clip(box);
    if (!prev || RM() || (prev.l === box.l && prev.t === box.t) || prev.t !== box.t) return; // Zeilenwechsel: springen statt gleiten
    var right = box.l > prev.l;
    var mid = { t: box.t, b: box.b, l: prev.l + (box.l - prev.l) * (right ? .25 : .85), r: prev.r + (box.r - prev.r) * (right ? .85 : .25) };
    pill._fxAnim = pill.animate(running ? [{ clipPath: running }, { clipPath: clip(box) }] : [{ clipPath: clip(prev) }, { clipPath: clip(mid), offset: .5 }, { clipPath: clip(box) }], { duration: 340, easing: 'cubic-bezier(.3,.7,.2,1)' });
  };

  // ===== Waagerechte Scroll-Leisten: Rand weich ausblenden, nur dort, wo noch Inhalt kommt =====
  // Elemente mit der Klasse .fade-x bekommen data-fade="l", "r" oder "lr".
  function updFade(el) {
    var max = el.scrollWidth - el.clientWidth;
    var l = el.scrollLeft > 2, rr = el.scrollLeft < max - 2;
    var v = (l ? 'l' : '') + (rr && max > 2 ? 'r' : '');
    if (el.getAttribute('data-fade') !== v) el.setAttribute('data-fade', v);
  }
  var fadeQueued = false;
  function scanFades() { fadeQueued = false; Array.prototype.forEach.call(document.querySelectorAll('.fade-x'), updFade); }
  function queueFades() { if (!fadeQueued) { fadeQueued = true; requestAnimationFrame(scanFades); } }
  document.addEventListener('scroll', function (e) { if (e.target && e.target.classList && e.target.classList.contains('fade-x')) updFade(e.target); }, true);
  addEventListener('resize', queueFades);
  new MutationObserver(queueFades).observe(document.documentElement, { childList: true, subtree: true });

  // Datei speichern mit Wahl des Speicherorts:
  // 1. PC (Chrome/Edge): „Speichern unter“-Dialog, merkt sich den zuletzt gewählten Ordner.
  // 2. Handy: Teilen-Menü (z. B. „In Dateien speichern“, Google Drive).
  // 3. Sonst: normaler Download in den Download-Ordner.
  window.saveFile = async function (blob, name) {
    var ext = (name.split('.').pop() || 'json').toLowerCase();
    var mime = blob.type || (ext === 'csv' ? 'text/csv' : 'application/json');
    try {
      if (window.showSaveFilePicker) {
        var types = [{ description: ext.toUpperCase() + '-Datei', accept: {} }];
        types[0].accept[mime] = ['.' + ext];
        var handle = await window.showSaveFilePicker({ suggestedName: name, id: 'backups', startIn: 'documents', types: types });
        var w = await handle.createWritable(); await w.write(blob); await w.close();
        return 'saved';
      }
      var file = new File([blob], name, { type: mime });
      if (navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return 'shared';
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled'; // Nutzer hat abgebrochen
      console.warn('Speichern mit Ortswahl nicht möglich, normaler Download:', e);
    }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return 'downloaded';
  };
  var here = location.pathname.replace(/index\.html$/, '');
  var css = document.createElement('style');
  css.textContent =
    'body{padding-bottom:calc(84px + env(safe-area-inset-bottom))!important}' + // Platz, damit der App-Knopf nichts verdeckt
    // Icons
    '.ico{width:1.15em;height:1.15em;flex:none;display:inline-block;vertical-align:-0.2em;fill:none;stroke:currentColor;stroke-width:var(--ico-stroke,1.75);stroke-linecap:round;stroke-linejoin:round}' +
    '.ico-b{--ico-stroke:2}' +
    // Suchfeld mit Lupe (statt Emoji im Platzhalter)
    'input.ico-search.ico-search{background-image:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23868e94%22%20stroke-width%3D%221.75%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m21%2021-4.34-4.34%22%2F%3E%20%3Ccircle%20cx%3D%2211%22%20cy%3D%2211%22%20r%3D%228%22%2F%3E%3C%2Fsvg%3E")!important;background-repeat:no-repeat!important;background-position:12px 50%!important;background-size:16px 16px!important;padding-left:36px!important}' +
    // Bewegungs-Helfer
    '.fx-hold{position:relative;overflow:hidden;isolation:isolate;touch-action:none;-webkit-user-select:none;user-select:none}' +
    '.fx-hold-fill{position:absolute;inset:0;background:rgb(255 255 255 / 0.28);transform:scaleX(0);transform-origin:left;z-index:-1;pointer-events:none}' +
    '.fx-odo{display:inline-flex;white-space:nowrap;font-variant-numeric:tabular-nums}.fx-odo>span{display:inline-block;height:1.15em;line-height:1.15em}.fx-odo .col{overflow:hidden}' +
    '.fx-odo .strip{display:flex;flex-direction:column;transition:transform .7s cubic-bezier(.2,.8,.2,1)}.fx-odo .strip>span{height:1.15em}' +
    '.fx-glide{position:relative}.fx-glide>.fx-pill{position:absolute;left:0;top:0;background:var(--fx-pill,var(--g-acc,currentColor));pointer-events:none;z-index:0}' +
    '.fx-glide>:not(.fx-pill){position:relative;z-index:1}' +
    '@media (prefers-reduced-motion:reduce){.fx-odo .strip{transition:none}}' +
    // Weiche Kanten an Scroll-Leisten
    '.fade-x[data-fade=r]{-webkit-mask-image:linear-gradient(to right,#000 90%,transparent);mask-image:linear-gradient(to right,#000 90%,transparent)}' +
    '.fade-x[data-fade=l]{-webkit-mask-image:linear-gradient(to right,transparent,#000 10%);mask-image:linear-gradient(to right,transparent,#000 10%)}' +
    '.fade-x[data-fade=lr]{-webkit-mask-image:linear-gradient(to right,transparent,#000 10%,#000 90%,transparent);mask-image:linear-gradient(to right,transparent,#000 10%,#000 90%,transparent)}' +
    // Farben und Radien des App-Menüs (hell/dunkel); Radius außen = innen + Abstand
    '.appmenu,.appfab{--an-bg:oklch(100% 0 0);--an-item-on:oklch(95% 0.004 210);--an-ink:oklch(20% 0.009 264);--an-mut:oklch(50% 0.014 248);--an-rule:rgb(0 0 0 / 0.10);--an-edge:0 12px 40px rgb(0 0 0 / 0.18);' +
    '--an-fab:oklch(24% 0.012 220);--an-fab-ink:oklch(97% 0 0);--an-fab-rule:rgb(255 255 255 / 0.12);--an-r-icon:16px;--an-pad-item:4px;--an-pad-menu:16px}' +
    '@media (prefers-color-scheme:dark){.appmenu,.appfab{--an-bg:oklch(27.5% 0.016 210);--an-item-on:oklch(33% 0.018 210);--an-ink:oklch(93.8% 0.007 185);--an-mut:oklch(69.9% 0.016 207);--an-rule:rgb(255 255 255 / 0.10);--an-edge:inset 0 1px 0 rgb(255 255 255 / 0.06);--an-fab:oklch(31% 0.018 210)}}' +
    ':root.g-dark .appmenu,:root.g-dark .appfab,:root[data-theme=dark] .appmenu,:root[data-theme=dark] .appfab{--an-bg:oklch(27.5% 0.016 210);--an-item-on:oklch(33% 0.018 210);--an-ink:oklch(93.8% 0.007 185);--an-mut:oklch(69.9% 0.016 207);--an-rule:rgb(255 255 255 / 0.10);--an-edge:inset 0 1px 0 rgb(255 255 255 / 0.06);--an-fab:oklch(31% 0.018 210)}' +
    '.appfab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:900;width:56px;height:56px;border-radius:50%;' +
    'border:1px solid var(--an-fab-rule);background:var(--an-fab);color:var(--an-fab-ink);box-shadow:0 6px 20px rgb(0 0 0 / 0.30),inset 0 1px 0 rgb(255 255 255 / 0.08);display:grid;place-items:center;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .15s}' +
    '.appfab.drag{transition:none;transform:scale(1.08);box-shadow:0 10px 28px rgba(0,0,0,.5)}' +
    '.appfab .ico{width:24px;height:24px;vertical-align:0}.appfab:active{transform:scale(.94)}' +
    '.appmenu-bg{position:fixed;inset:0;z-index:901;background:rgb(0 0 0 / 0.45);display:none}' +
    '.appmenu{position:fixed;right:16px;z-index:902;background:var(--an-bg);color:var(--an-ink);border:1px solid var(--an-rule);border-radius:calc(var(--an-r-icon) + var(--an-pad-item) + var(--an-pad-menu));padding:var(--an-pad-menu);' +
    'box-shadow:var(--an-edge);display:none;font:600 12px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;width:min(320px,calc(100vw - 32px))}' +
    '.appmenu.open,.appmenu-bg.open{display:block}' +
    '.appmenu .t{font-size:13px;color:var(--an-mut);margin:0 0 12px 2px}' +
    '.appmenu .g{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 8px}' +
    '.appmenu a{display:flex;flex-direction:column;align-items:center;gap:6px;color:var(--an-ink);text-decoration:none;text-align:center;padding:var(--an-pad-item);border-radius:calc(var(--an-r-icon) + var(--an-pad-item))}' +
    '.appmenu a.on{background:var(--an-item-on)}.appmenu a.on span::after{content:" ✓"}' +
    '.appmenu a>svg{width:60px;height:60px;display:block;border-radius:var(--an-r-icon)}' +
    '.appmenu a:active>svg{transform:scale(.94)}' +
    '.appmenu .rs{display:none;margin:14px auto 0;font:inherit;font-weight:500;color:var(--an-mut);background:none;border:0;text-decoration:underline;cursor:pointer}.appmenu.moved .rs{display:block}';
  document.head.appendChild(css);

  var fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'appfab';
  fab.setAttribute('aria-label', 'Alle Apps anzeigen'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = luIcon('layout-grid', 'ico-b');
  var bg = document.createElement('div'); bg.className = 'appmenu-bg';
  var menu = document.createElement('nav'); menu.className = 'appmenu'; menu.setAttribute('aria-label', 'Apps');
  var grid = '<div class="t">Apps</div><div class="g">';
  apps.forEach(function (a) {
    var url = new URL(a[0], root), on = url.pathname === here;
    grid += '<a href="' + url.pathname + '"' + (on ? ' class="on" aria-current="page"' : '') + '><svg viewBox="0 0 64 64" aria-hidden="true">' + ICON[a[2]] + '</svg><span>' + a[1] + '</span></a>';
  });
  menu.innerHTML = grid + '</div><button type="button" class="rs">Knopf zurücksetzen</button>';

  // Menü neben dem Knopf öffnen (links/rechts, oberhalb/unterhalb – je nachdem, wo der Knopf liegt)
  // Menü wächst aus dem App-Knopf heraus (Origin-Aware Menu) und schrumpft beim Schließen dorthin zurück
  function menuOrigin() {
    var f = fab.getBoundingClientRect(), m = menu.getBoundingClientRect();
    return (f.left + f.width / 2 - m.left) + 'px ' + (f.top + f.height / 2 - m.top) + 'px';
  }
  // Feder für das App-Menü: wächst aus dem Knopf, schrumpft dorthin zurück, mittendrin umkehrbar (Regeln 1, 7, 8)
  var menuP = null;
  function menuSpring() {
    if (menuP) return menuP;
    menuP = new Spring(0, { response: 0.38, damping: 0.78, eps: 0.002 });
    menuP.on(function (v) {
      menu.style.transform = 'scale(' + (0.15 + 0.85 * v).toFixed(4) + ')';
      menu.style.opacity = Math.max(0, Math.min(1, v * 2.2));
      bg.style.opacity = Math.max(0, Math.min(1, v));
      pushBack(v, null);
    });
    return menuP;
  }
  function setOpen(o) {
    var was = fab.getAttribute('aria-expanded') === 'true', sp = menuSpring();
    if (fab.getAttribute('aria-expanded') !== (o ? 'true' : 'false')) swapIcon(fab.querySelector('svg'), o ? 'x' : 'layout-grid'); // Menü ↔ Schließen
    fab.setAttribute('aria-expanded', o ? 'true' : 'false');
    bg.style.pointerEvents = o ? '' : 'none'; // beim Schließen trifft ein Tippen wieder den Knopf: Menü kehrt um (Regel 1)
    if (!o) {
      if (!menu.classList.contains('open')) return;
      if (RM()) { menu.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 }).onfinish = function () { if (fab.getAttribute('aria-expanded') === 'false') { sp.set(0); menu.classList.remove('open'); bg.classList.remove('open'); } }; return; }
      sp.to(0, { done: function () { if (fab.getAttribute('aria-expanded') === 'false') { menu.classList.remove('open'); bg.classList.remove('open'); } } });
      return;
    }
    menu.classList.toggle('moved', !!loadPos());
    var r = fab.getBoundingClientRect();
    if (r.left + r.width / 2 < innerWidth / 2) { menu.style.left = '16px'; menu.style.right = 'auto'; }
    else { menu.style.right = '16px'; menu.style.left = 'auto'; }
    if (r.top + r.height / 2 > innerHeight / 2) { menu.style.bottom = (innerHeight - r.top + 12) + 'px'; menu.style.top = 'auto'; }
    else { menu.style.top = (r.bottom + 12) + 'px'; menu.style.bottom = 'auto'; }
    var fresh = !menu.classList.contains('open');
    menu.classList.add('open'); bg.classList.add('open');
    if (RM()) { sp.set(1); menu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 }); return; }
    var keep = menu.style.transform; menu.style.transform = 'none';
    menu.style.transformOrigin = menuOrigin(); menu.style.transform = keep;
    if (fresh) {
      sp.set(0);
      // die App-Symbole folgen nacheinander
      Array.prototype.forEach.call(menu.querySelectorAll('.g a'), function (a, i) {
        a.animate([{ opacity: 0, transform: 'scale(.6) translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 80 + i * 30, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      });
    }
    sp.to(1);
  }

  // Knopf verschieben: gedrückt halten und ziehen. Er rastet am linken oder rechten Rand ein;
  // die Position gilt für alle Apps. „Knopf zurücksetzen“ im Menü stellt ihn wieder nach unten rechts.
  var KEY = 'appsnav_fab_pos', M = 16, moved = false, drag = null;
  function loadPos() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function savePos(p) { try { if (p) localStorage.setItem(KEY, JSON.stringify(p)); else localStorage.removeItem(KEY); } catch (e) {} }
  function clampTop(t) { return Math.max(M + 20, Math.min(innerHeight - fab.offsetHeight - M, t)); }
  function applyPos(p) {
    if (!p) { fab.style.left = fab.style.top = ''; fab.style.right = ''; return; }
    fab.style.bottom = 'auto';
    fab.style.top = clampTop(p.y * innerHeight) + 'px';
    if (p.side === 'left') { fab.style.left = M + 'px'; fab.style.right = 'auto'; }
    else { fab.style.left = (innerWidth - fab.offsetWidth - M) + 'px'; fab.style.right = 'auto'; }
    if (btt.parentNode) placeTop();
  }
  fab.addEventListener('pointerdown', function (e) {
    if (e.button > 0) return;
    var r = fab.getBoundingClientRect();
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top };
    moved = false; fabVel.reset(); fabVel.add(e.clientX, e.clientY);
    fabSpring().x.set(0); fabSpring().y.set(0); // Greifen hält ein Nachfedern sofort an

    try { fab.setPointerCapture(e.pointerId); } catch (err) {}
  });
  fab.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8) return;
    if (!moved) { moved = true; fab.classList.add('drag'); setOpen(false); }
    fab.style.bottom = 'auto'; fab.style.right = 'auto';
    fabVel.add(e.clientX, e.clientY);
    // klebt am Griffpunkt (Regel 5); über den Rand hinaus mit Widerstand (Regel 6)
    var x = e.clientX - drag.dx, maxX = innerWidth - fab.offsetWidth, y = e.clientY - drag.dy, minY = M + 20, maxY = innerHeight - fab.offsetHeight - M;
    if (x < 0) x = FX.rubber(x, 120); else if (x > maxX) x = maxX + FX.rubber(x - maxX, 120);
    if (y < minY) y = minY + FX.rubber(y - minY, 120); else if (y > maxY) y = maxY + FX.rubber(y - maxY, 120);
    fab.style.left = x + 'px'; fab.style.top = y + 'px';
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null; fab.classList.remove('drag');
    if (!moved) return;
    var r = fab.getBoundingClientRect(), v = fabVel.get();
    // Ziel nach Schwung, nicht nur nach der Stelle beim Loslassen (Regel 2)
    var px = r.left + r.width / 2 + v[0] * 0.2, py = clampTop(r.top + v[1] * 0.2);
    var p = { side: px < innerWidth / 2 ? 'left' : 'right', y: py / innerHeight };
    savePos(p); applyPos(p);
    // FLIP: Knopf steht schon am Ziel, eine Feder führt ihn per transform von der alten Stelle dorthin.
    // Nachwippen nur mit Schwung (Regel 8).
    var r2 = fab.getBoundingClientRect(), sp = fabSpring(), damp = Math.hypot(v[0], v[1]) > 300 ? 0.62 : 1;
    sp.x.set(r.left - r2.left); sp.y.set(r.top - r2.top);
    sp.x.to(0, { v: v[0], response: 0.5, damping: damp }); sp.y.to(0, { v: v[1], response: 0.5, damping: damp });
  }
  var fabVel = FX.velocity(), fabSp = null;
  function fabSpring() {
    if (fabSp) return fabSp;
    var x = new Spring(0), y = new Spring(0), put = function () { fab.style.translate = x.x || y.x ? x.x.toFixed(1) + 'px ' + y.x.toFixed(1) + 'px' : ''; };
    x.on(put); y.on(put);
    return (fabSp = { x: x, y: y });
  }
  fab.addEventListener('pointerup', endDrag);
  fab.addEventListener('pointercancel', endDrag);
  fab.addEventListener('click', function (e) {
    if (moved) { moved = false; e.preventDefault(); return; } // nach dem Ziehen nicht öffnen
    setOpen(fab.getAttribute('aria-expanded') !== 'true'); // auch während des Schließens: Menü kehrt um
  });
  menu.querySelector('.rs').addEventListener('click', function () { savePos(null); location.reload(); });
  addEventListener('resize', function () { var p = loadPos(); if (p) applyPos(p); });
  bg.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

  // ===== Website-Animationen (Vorlage: Prompt-Sammlung, Prompt 3) =====
  // Gemeinsame Basis: Dauer-/Kurven-Variablen, ein globaler Block für „Bewegung reduzieren“,
  // Hover-Feedback, sichtbarer Fokus, weiches Scrollen, Scroll Reveal, Maus-Effekte und „Nach oben“.
  // Nur transform/opacity werden bewegt; Maus-Effekte nur bei (hover: hover) and (pointer: fine).
  var BTN = 'button:not(:disabled):not(.appfab):not(.fx-top):not(.fx-glide>*),[role=button],input[type=button]:not(:disabled),input[type=submit]:not(:disabled)';
  var LINK = 'a[href]:not([class]):not(.appmenu a)';
  var fxCss = document.createElement('style');
  fxCss.textContent =
    ':root{--dur-fast:150ms;--dur-base:250ms;--dur-slow:600ms;--ease-out:cubic-bezier(0.22,1,0.36,1);--ease-spring:cubic-bezier(0.34,1.56,0.64,1)}' +
    // 9 · Smooth Scrolling (Variante A, ohne Library)
    '@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}' +
    // 6 · Hover Feedback – :where() hält die Spezifität bei 0, eigene Regeln der Apps gewinnen immer
    ':where(' + BTN + '){transition:transform var(--dur-fast) var(--ease-out),filter var(--dur-fast) var(--ease-out),box-shadow var(--dur-fast) var(--ease-out)}' +
    '@media (hover:hover) and (pointer:fine){:where(' + BTN + '):hover{transform:translateY(-2px);filter:brightness(1.06);box-shadow:0 4px 12px rgb(0 0 0 / 0.14)}}' +
    ':where(' + BTN + '):active{transform:scale(0.97);transition-duration:100ms}' +
    // Textlinks: dezente Linie bleibt, beim Hover wächst eine kräftige von links
    ':where(' + LINK + '){text-decoration:none;background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat,linear-gradient(color-mix(in srgb,currentColor 40%,transparent),color-mix(in srgb,currentColor 40%,transparent)) 0 100%/100% 1px no-repeat;transition:background-size 180ms var(--ease-out)}' +
    ':where(' + LINK + '):hover,:where(' + LINK + '):focus-visible{background-size:100% 1px,100% 1px}' +
    ':where(a[href],button,input,select,textarea,summary,[tabindex]):focus-visible{outline:2px solid var(--g-acc,var(--accent,currentColor));outline-offset:2px}' +
    // 4 · Scroll Reveal (Startzustand; versteckt wird nur per JS und nur, was beim Laden außerhalb des Bildes liegt)
    '.fx-rv-h{opacity:0;transform:translateY(24px)}' +
    // 2 · Cursor Spotlight: Container mit data-fx-spot, seine Kinder bekommen Lichtkreis und leuchtenden Rand
    '[data-fx-spot]>*{position:relative;isolation:isolate}' +
    '[data-fx-spot]>*::before,[data-fx-spot]>*::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity 300ms var(--ease-out)}' +
    '[data-fx-spot]>*::after{z-index:-1;background:radial-gradient(500px circle at var(--x,50%) var(--y,50%),color-mix(in oklch,var(--g-acc,#888) 10%,transparent),transparent 60%)}' +
    '[data-fx-spot]>*::before{padding:1px;background:radial-gradient(250px circle at var(--x,50%) var(--y,50%),color-mix(in oklch,var(--g-acc,#888) 80%,transparent),transparent 70%);' +
    '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}' +
    '@media (hover:hover) and (pointer:fine){[data-fx-spot]:hover>*::before,[data-fx-spot]:hover>*::after{opacity:1}}' +
    // 3 · Tilt Card: bei „Bewegung reduzieren“ nur ein Schatten
    '@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:reduce){[data-fx-tilt]:hover{box-shadow:0 8px 24px rgb(0 0 0 / 0.14)}}' +
    // 1 · Magnetic Button: Beschriftung als eigenes Element, damit sie stärker mitgeht
    '.fx-mag-label{display:inline-block}' +
    // Rückfrage-Dialog (APPFX.confirm)
    '.fx-cf{position:fixed;inset:0;z-index:1100;background:rgb(0 0 0 / 0.45);display:none;align-items:flex-end;justify-content:center}.fx-cf.open{display:flex}' +
    '.fx-cf-box{--cf-bg:oklch(100% 0 0);--cf-ink:oklch(20% 0.009 264);--cf-mut:oklch(50% 0.014 248);--cf-btn:oklch(95% 0.004 250);--cf-neg:oklch(55% 0.2 27);--cf-soft:oklch(95% 0.03 27);' +
    'width:100%;max-width:440px;background:var(--cf-bg);color:var(--cf-ink);border-radius:24px 24px 0 0;padding:24px 20px calc(16px + env(safe-area-inset-bottom));text-align:center;' +
    'box-shadow:0 -10px 40px rgb(0 0 0 / 0.25);font:400 15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;touch-action:none}' +
    '@media (prefers-color-scheme:dark){.fx-cf-box{--cf-bg:oklch(27.5% 0.016 210);--cf-ink:oklch(93.8% 0.007 185);--cf-mut:oklch(72% 0.016 207);--cf-btn:oklch(33% 0.018 210);--cf-neg:oklch(64% 0.19 27);--cf-soft:oklch(35% 0.08 27);box-shadow:inset 0 1px 0 rgb(255 255 255 / 0.06),0 -10px 40px rgb(0 0 0 / 0.5)}}' +
    ':root.g-dark .fx-cf-box,:root[data-theme=dark] .fx-cf-box{--cf-bg:oklch(27.5% 0.016 210);--cf-ink:oklch(93.8% 0.007 185);--cf-mut:oklch(72% 0.016 207);--cf-btn:oklch(33% 0.018 210);--cf-neg:oklch(64% 0.19 27);--cf-soft:oklch(35% 0.08 27)}' +
    '.fx-cf-ico{width:52px;height:52px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;background:var(--cf-soft);color:var(--cf-neg)}.fx-cf-ico.n{background:var(--cf-btn);color:var(--cf-ink)}' +
    '.fx-cf-ico .ico{width:24px;height:24px;vertical-align:0}' +
    '.fx-cf-box b{display:block;font-size:19px;font-weight:650;letter-spacing:-0.015em;line-height:1.25}' +
    '.fx-cf-box p{white-space:pre-line;margin:6px 0 0;color:var(--cf-mut);font-size:14px;letter-spacing:0.01em;line-height:1.5}' +
    '.fx-cf-btns{display:grid;gap:8px;margin-top:20px}' +
    '.fx-cf-btns button{min-height:50px;border:0;border-radius:14px;font:inherit;font-size:16px;font-weight:650;cursor:pointer}' +
    '.fx-cf-ok{background:var(--cf-neg);color:#fff}.fx-cf-ok.n{background:var(--g-acc,oklch(45% 0.07 203));color:var(--g-on-acc,#fff)}.fx-cf-no{background:var(--cf-btn);color:var(--cf-ink)}' +
    '@media (min-width:600px){.fx-cf{align-items:center}.fx-cf-box{border-radius:22px;max-width:380px;padding-bottom:20px}}' +
    // Sortier-Leiste über Listen
    '.fx-sort{display:flex;align-items:center;gap:6px;overflow-x:auto;margin:6px 0 8px;padding:2px 0 4px;scrollbar-width:none}.fx-sort::-webkit-scrollbar{display:none}' +
    '.fx-sort>span{flex:none;font-size:13px;color:var(--g-mut,var(--mut,#777));margin-right:2px}' +
    '.fx-sort button{flex:none;min-height:38px;padding:0 12px;font:500 13px var(--g-sans,inherit);background:transparent;color:var(--g-mut,var(--mut,#666));border:1px solid var(--g-rule,var(--rule,rgb(128 128 128 / 0.3)));border-radius:99px;cursor:pointer;white-space:nowrap;transition:background-color .2s,color .2s}' +
    '.fx-sort button[aria-pressed=true]{background:var(--g-acc,var(--acc,#257de0));color:var(--g-on-acc,#fff);border-color:transparent}' +
    // Prompt 6: Button-Muster (Ladekreis/Haken, Wackeln, federnder Schalter)
    '.fx-busy{display:inline-flex;align-items:center;justify-content:center;gap:6px}.fx-busy[aria-busy=true]{cursor:progress}' +
    '.fx-spin{width:16px;height:16px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:fxspin .7s linear infinite;flex:none}' +
    '@keyframes fxspin{to{transform:rotate(360deg)}}' +
    '.fx-pop{animation:fxpop .35s cubic-bezier(0.34,1.56,0.64,1)}@keyframes fxpop{from{transform:scale(.6);opacity:0}}' +
    '.fx-shake{animation:fxshake .4s cubic-bezier(0.36,0.07,0.19,0.97)}' +
    '@keyframes fxshake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}' +
    '.fx-bad{outline:2px solid oklch(58% 0.2 27) !important;outline-offset:1px}' +
    '.fx-msg{display:block;margin-top:6px;color:oklch(55% 0.2 27);font-size:13px;line-height:1.4}' +
    '@media (prefers-color-scheme:dark){.fx-msg{color:oklch(72% 0.16 27)}}:root.g-dark .fx-msg{color:oklch(72% 0.16 27)}' +
    'input[type=checkbox][role=switch]{-webkit-appearance:none;appearance:none;position:relative;flex:none;width:44px;height:26px;margin:0;padding:0;border:0;border-radius:13px;background:rgb(120 120 128 / 0.32);cursor:pointer;vertical-align:middle;accent-color:auto;transition:background-color .25s ease}' +
    'input[type=checkbox][role=switch]::before{content:"";position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:11px;background:#fff;box-shadow:0 2px 4px rgb(0 0 0 / 0.25);transition:transform .38s cubic-bezier(0.34,1.56,0.64,1),width .18s ease}' +
    'input[type=checkbox][role=switch]:checked{background:var(--g-acc,var(--acc,var(--primary,oklch(55% 0.15 150))))}' +
    'input[type=checkbox][role=switch]:checked::before{transform:translateX(18px)}' +
    'input[type=checkbox][role=switch]:active:not(:disabled)::before{width:28px}input[type=checkbox][role=switch]:checked:active:not(:disabled)::before{transform:translateX(12px)}' +
    'input[type=checkbox][role=switch]:disabled{opacity:.45;cursor:not-allowed}' +
    'input[type=checkbox][role=switch]:focus-visible{outline:2px solid var(--g-acc,#257de0);outline-offset:2px}' +
    '@media (prefers-reduced-motion:reduce){.fx-shake{animation:none}.fx-pop{animation:none}input[type=checkbox][role=switch]::before{transition:none}}' +
    // Prompt 5: Meldung mit Rückgängig, Runterziehen zum Neuladen, Wischen vom Rand
    '.fx-toast{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));z-index:950;display:flex;align-items:center;gap:6px;max-width:calc(100vw - 32px);padding:4px 4px 4px 16px;border-radius:14px;' +
    'background:oklch(24% 0.012 220);color:oklch(97% 0 0);font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 10px 30px rgb(0 0 0 / 0.3);' +
    'opacity:0;transform:translate(-50%,12px);pointer-events:none;transition:opacity .2s var(--ease-out),transform .3s var(--ease-spring)}' +
    '.fx-toast{border:1px solid rgb(255 255 255 / 0.12)}@media (prefers-color-scheme:dark){.fx-toast{background:oklch(34% 0.018 210)}}:root.g-dark .fx-toast{background:oklch(34% 0.018 210)}' +
    '.fx-toast.plain{padding:4px 18px;justify-content:center;text-align:center}' +
    '.fx-toast>span{padding:10px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fx-toast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}' +
    '.fx-toast button{min-height:44px;padding:0 14px;border:0;border-radius:10px;background:rgb(255 255 255 / 0.12);color:inherit;font:inherit;font-weight:650;cursor:pointer}' +
    '.fx-ptr,.fx-edge{position:fixed;z-index:960;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;pointer-events:none;opacity:0;' +
    'background:oklch(24% 0.012 220);color:oklch(97% 0 0);box-shadow:0 6px 18px rgb(0 0 0 / 0.3)}' +
    '.fx-ptr{left:50%;top:calc(8px + env(safe-area-inset-top))}.fx-edge{left:8px;top:50%}' +
    '.fx-ptr .ico,.fx-edge .ico{width:20px;height:20px;vertical-align:0}.fx-ptr.ready,.fx-edge.ready{background:var(--g-acc,oklch(45% 0.07 203));color:var(--g-on-acc,#fff)}' +
    '.fx-ptr.spin .ico{animation:fx-spin .8s linear infinite}@keyframes fx-spin{to{transform:rotate(360deg)}}' +
    // Dialog offen: schwebende Knöpfe verdecken ihn nicht
    '.fx-ov-open .appfab,.fx-ov-open .fx-top{opacity:0!important;pointer-events:none!important;transition:opacity .15s}' +
    // Regel 11: große Schrift enger, kleine Schrift luftiger
    ':where(h1){letter-spacing:-0.015em}:where(.hint,.note,.sub,.ds,.tag,.kpi-sub,.muted,small){letter-spacing:0.01em}' +
    // 10 · Back-to-Top
    '.fx-top{position:fixed;left:16px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:899;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;padding:0;cursor:pointer;' +
    'border:1px solid rgb(255 255 255 / 0.12);background:oklch(24% 0.012 220);color:oklch(97% 0 0);box-shadow:0 6px 20px rgb(0 0 0 / 0.30),inset 0 1px 0 rgb(255 255 255 / 0.08);-webkit-tap-highlight-color:transparent;' +
    'opacity:0;transform:translateY(12px);visibility:hidden;transition:opacity 200ms var(--ease-out),transform 200ms var(--ease-out),visibility 0s 200ms}' +
    '.fx-top.on{opacity:1;transform:none;visibility:visible;transition:opacity 200ms var(--ease-out),transform 200ms var(--ease-out),visibility 0s}' +
    '.fx-top.on:active{transform:scale(0.94)}.fx-top .ico{width:22px;height:22px;vertical-align:0}' +
    '@media (prefers-color-scheme:dark){.fx-top{background:oklch(31% 0.018 210)}}:root.g-dark .fx-top,:root[data-theme=dark] .fx-top{background:oklch(31% 0.018 210)}' +
    // Globaler Block „Bewegung reduzieren“: keine Bewegung, nur Farb- und Deckkraftwechsel bleiben weich
    '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:1ms!important;animation-delay:0s!important;animation-iteration-count:1!important;' +
    'transition-property:color,background-color,border-color,outline-color,fill,stroke,opacity!important;scroll-behavior:auto!important}' +
    ':where(' + BTN + '):hover,:where(' + BTN + '):active{transform:none}[data-fx-spot]>*{--x:0px;--y:0px}[data-fx-spot]>*::after{display:none}}';
  document.head.appendChild(fxCss);

  // ---- 4 · Scroll Reveal: APPFX.reveal(selektor, { stagger: 'selektor' }) ----
  // Beobachtet auch später eingefügte Elemente (z. B. nach einem Neuzeichnen). Jedes Element nur einmal.
  // Was beim Erscheinen schon im Bild oder darüber liegt, bleibt unverändert. Ohne JavaScript bleibt alles sichtbar.
  FX.reveal = function (sel, opt) {
    opt = opt || {};
    if (!('IntersectionObserver' in window)) return;
    var seen = new WeakSet(), EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
    function parts(el) { return opt.stagger && el.matches(opt.stagger) && el.children.length ? Array.prototype.slice.call(el.children) : [el]; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting || (en.intersectionRatio < 0.15 && en.intersectionRect.height < 100)) return; // sehr hohe Abschnitte: ab 100px sichtbar
        io.unobserve(en.target);
        parts(en.target).forEach(function (p, i) {
          if (!p.classList.contains('fx-rv-h')) return;
          p.classList.remove('fx-rv-h');
          p.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: Math.min(i, 5) * 80, easing: EASE, fill: 'backwards' });
        });
      });
    }, { threshold: [0, 0.05, 0.1, 0.15], rootMargin: '0px 0px -10% 0px' });
    var ro = 'ResizeObserver' in window ? new ResizeObserver(function (ents) {
      ents.forEach(function (en) { if (en.contentRect.height > 0) { ro.unobserve(en.target); decide(en.target); } });
    }) : null;
    function decide(el) {
      var r = el.getBoundingClientRect();
      if (!r.height) { if (ro) ro.observe(el); return; } // noch unsichtbar (z. B. hinter der PIN-Sperre): warten, bis es Platz einnimmt
      if (r.top < innerHeight) return;
      parts(el).forEach(function (p) { p.classList.add('fx-rv-h'); });
      io.observe(el);
    }
    var queued = false;
    function scan() {
      queued = false;
      if (RM()) return;
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) { if (!seen.has(el)) { seen.add(el); decide(el); } });
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(scan); } }
    new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', queue); else queue();
  };

  // ---- 1–3 · Maus-Effekte: ein gemeinsamer pointermove-Listener, Updates per requestAnimationFrame ----
  // data-fx-magnetic (Button), data-fx-spot (Container), data-fx-tilt (Karte). Wirkt nur mit Maus/Trackpad.
  var fine = matchMedia('(hover: hover) and (pointer: fine)'), lastPt = null, ptQueued = false, tiltEl = null, magOn = [];
  function magReset(el) {
    el.style.transition = 'transform 450ms cubic-bezier(0.34, 1.56, 0.64, 1)'; el.style.transform = '';
    var lb = el.querySelector('.fx-mag-label');
    if (lb) { lb.style.transition = el.style.transition; lb.style.transform = ''; }
  }
  function tiltReset(el) {
    el.style.transition = 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)'; el.style.transform = '';
    setTimeout(function () { if (tiltEl !== el) el.style.willChange = ''; }, 600);
  }
  function ptTick() {
    ptQueued = false;
    var e = lastPt; if (!e) return;
    var x = e.clientX, y = e.clientY, t = e.target && e.target.closest ? e.target : null, rm = RM();
    // Cursor Spotlight (bei „Bewegung reduzieren“ fester Randschimmer)
    var c = t && t.closest('[data-fx-spot]');
    if (c && !rm) Array.prototype.forEach.call(c.children, function (k) {
      var r = k.getBoundingClientRect(); k.style.setProperty('--x', (x - r.left) + 'px'); k.style.setProperty('--y', (y - r.top) + 'px');
    });
    if (rm) return;
    // Magnetic Button: ab 80px Abstand zur Kante Richtung Maus, 35 % des Abstands zur Mitte, max. 12px
    var next = [];
    Array.prototype.forEach.call(document.querySelectorAll('[data-fx-magnetic]'), function (el) {
      var r = el.getBoundingClientRect(); if (!r.width) return;
      var dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
      if (Math.hypot(dx, dy) > 80) return;
      var mx = (x - (r.left + r.width / 2)) * 0.35, my = (y - (r.top + r.height / 2)) * 0.35, m = Math.hypot(mx, my);
      if (m > 12) { mx *= 12 / m; my *= 12 / m; }
      el.style.transition = 'transform 150ms ease-out'; el.style.transform = 'translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px)';
      var lb = el.querySelector('.fx-mag-label');
      if (lb) { lb.style.transition = el.style.transition; lb.style.transform = 'translate(' + (mx * 0.5).toFixed(1) + 'px,' + (my * 0.5).toFixed(1) + 'px)'; }
      next.push(el);
    });
    magOn.forEach(function (el) { if (next.indexOf(el) < 0) magReset(el); });
    magOn = next;
    // Tilt Card: max. 8° Richtung Maus, leicht vergrößert
    var k = t && t.closest('[data-fx-tilt]');
    if (tiltEl && tiltEl !== k) tiltReset(tiltEl);
    tiltEl = k || null;
    if (k) {
      var r = k.getBoundingClientRect(), px = (x - r.left) / r.width - 0.5, py = (y - r.top) / r.height - 0.5;
      k.style.willChange = 'transform'; k.style.transition = 'transform 150ms ease-out';
      k.style.transform = 'perspective(1000px) rotateX(' + (-py * 16).toFixed(2) + 'deg) rotateY(' + (px * 16).toFixed(2) + 'deg) scale(1.02)';
    }
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !fine.matches) return;
    lastPt = e; if (!ptQueued) { ptQueued = true; requestAnimationFrame(ptTick); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () {
    lastPt = null; magOn.forEach(magReset); magOn = [];
    if (tiltEl) { tiltReset(tiltEl); tiltEl = null; }
  });

  // ---- 10 · Back-to-Top: erscheint nach einer Bildschirmhöhe, auf der Seite gegenüber dem App-Knopf ----
  var btt = document.createElement('button');
  btt.type = 'button'; btt.className = 'fx-top'; btt.setAttribute('aria-label', 'Nach oben');
  btt.innerHTML = luIcon('arrow-up', 'ico-b');
  var bttMark = document.createElement('div');
  bttMark.setAttribute('aria-hidden', 'true');
  bttMark.style.cssText = 'position:absolute;top:100vh;left:0;width:1px;height:1px;pointer-events:none;visibility:hidden';
  if ('IntersectionObserver' in window) new IntersectionObserver(function (ents) {
    var en = ents[0]; btt.classList.toggle('on', !en.isIntersecting && en.boundingClientRect.top < 0);
  }).observe(bttMark);
  btt.addEventListener('click', function () {
    scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' });
    var h = document.querySelector('main h1, h1') || document.body;
    if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
  });
  var bttLift = { left: 0, right: 0 };
  function placeTop() {
    var r = fab.getBoundingClientRect(), fabLeft = r.left + r.width / 2 < innerWidth / 2;
    btt.style.left = fabLeft ? 'auto' : '16px'; btt.style.right = fabLeft ? '16px' : 'auto';
    var lift = bttLift[fabLeft ? 'right' : 'left'];
    btt.style.bottom = lift ? 'calc(' + (lift + 12) + 'px + env(safe-area-inset-bottom))' : '';
  }



  // ===== UX-Regeln (Prompt 5) =====
  // Kurze Meldung unten, optional mit Aktion (z. B. „Rückgängig“ nach dem Löschen, Regel 13).
  // APPFX.toast('Pocket gelöscht', { action: 'Rückgängig', onAction: fn, ms: 5000 })
  var toastEl = null, toastT = 0;
  FX.toast = function (text, opt) {
    opt = opt || {};
    if (!toastEl) {
      toastEl = document.createElement('div'); toastEl.className = 'fx-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    clearTimeout(toastT);
    toastEl.innerHTML = '<span></span>' + (opt.action ? '<button type="button"></button>' : '');
    toastEl.classList.toggle('plain', !opt.action); // ohne Knopf: Text mittig, gleicher Abstand links und rechts
    toastEl.firstChild.textContent = text;
    var hide = function () { toastEl.classList.remove('on'); };
    if (opt.action) {
      var b = toastEl.querySelector('button'); b.textContent = opt.action;
      b.onclick = function () { hide(); clearTimeout(toastT); if (opt.onAction) opt.onAction(); };
    }
    toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on');
    toastT = setTimeout(hide, opt.ms || (opt.action ? 5000 : 2200));
  };
  // Löschen mit Rückgängig statt Rückfrage: snapshot() merkt sich den Stand, restore(stand) stellt ihn wieder her
  FX.undoable = function (text, snapshot, restore) {
    var s = snapshot();
    FX.toast(text, { action: 'Rückgängig', onAction: function () { restore(s); FX.toast('Wiederhergestellt'); } });
  };

  // Rückfrage im Stil der Apps statt des Browser-Fensters (confirm). Liefert ein Promise<boolean>.
  // await APPFX.confirm({ title: '„Urlaub“ löschen?', text: '…', ok: 'Löschen', cancel: 'Abbrechen', danger: true })
  // Handy: Sheet von unten (nach unten wegziehbar = Abbrechen), Desktop: mittig, wächst aus dem Knopf. Esc = Abbrechen.
  FX.confirm = function (o) {
    o = o || {};
    return new Promise(function (resolve) {
      var back = document.activeElement, done = false;
      var el = document.createElement('div'); el.className = 'fx-cf';
      el.innerHTML = '<div class="fx-cf-box" role="alertdialog" aria-modal="true" aria-labelledby="fxcfT" aria-describedby="fxcfX">' +
        '<div class="fx-cf-ico' + (o.danger === false ? ' n' : '') + '">' + luIcon(o.icon || (o.danger === false ? 'circle-help' : 'trash-2'), 'ico-b') + '</div>' +
        '<b id="fxcfT"></b><p id="fxcfX"></p>' +
        '<div class="fx-cf-btns"><button type="button" class="fx-cf-ok' + (o.danger === false ? ' n' : '') + '"></button><button type="button" class="fx-cf-no"></button></div></div>';
      el.querySelector('#fxcfT').textContent = o.title || 'Wirklich löschen?';
      var x = el.querySelector('#fxcfX'); if (o.text) x.textContent = o.text; else x.remove();
      var ok = el.querySelector('.fx-cf-ok'), no = el.querySelector('.fx-cf-no');
      ok.textContent = o.ok || 'Löschen'; no.textContent = o.cancel || 'Abbrechen';
      function finish(v) {
        if (done) return; done = true;
        el.classList.remove('open'); document.removeEventListener('keydown', key, true);
        setTimeout(function () { el.remove(); }, 800);
        if (back && back.focus && back.isConnected) back.focus({ preventScroll: true });
        resolve(v);
      }
      function key(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
        if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === ok ? no : ok).focus(); } // Fokus bleibt im Dialog
      }
      ok.addEventListener('click', function () { finish(true); });
      no.addEventListener('click', function () { finish(false); });
      el.addEventListener('click', function (e) { if (e.target === el) finish(false); });
      document.addEventListener('keydown', key, true);
      document.body.appendChild(el);
      FX.overlay(el, { panel: '.fx-cf-box', open: function (n) { return n.classList.contains('open'); }, close: function () { finish(false); } });
      el.classList.add('open');
      // bei Löschen ist „Abbrechen“ die sichere Vorauswahl; Fokusrahmen nur bei Tastaturbedienung
      no.focus({ preventScroll: true, focusVisible: !!(window.event && window.event.type === 'keydown') });
    });
  };

  // ===== Sortieren: APPFX.sortBar({ id, list, items, at, keys:[[key, Beschriftung, Richtung('desc'|'asc'), wert(el)]] }) =====
  // Ordnet die vorhandenen Elemente in der Liste nur neu (Daten und Knöpfe darin bleiben unverändert).
  // Nochmal auf den aktiven Knopf tippen dreht die Reihenfolge um. Die Wahl bleibt gespeichert.
  // Fehlt ein Wert (null/leer), steht das Element am Ende.
  FX.sortBar = function (o) {
    var list = typeof o.list === 'string' ? document.querySelector(o.list) : o.list;
    if (!list) return;
    var keys = o.keys, store = 'sort.' + o.id, st = null;
    try { st = JSON.parse(localStorage.getItem(store) || 'null'); } catch (e) {}
    if (!st || !keys.some(function (k) { return k[0] === st.k; })) st = { k: keys[0][0], dir: keys[0][2] || 'desc' };
    var items = function () { return Array.prototype.filter.call(list.children, function (el) { return el.matches(o.items); }); };
    if (items().length < 2) return;
    var at = o.at ? (typeof o.at === 'string' ? document.querySelector(o.at) : o.at) : list;
    var bar = at && at.previousElementSibling && at.previousElementSibling.classList.contains('fx-sort') ? at.previousElementSibling : null;
    if (!bar) { bar = document.createElement('div'); bar.className = 'fx-sort fade-x'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Sortieren'); at.parentNode.insertBefore(bar, at); }
    function draw() {
      bar.innerHTML = '<span aria-hidden="true">Sortieren</span>' + keys.map(function (k) {
        var on = k[0] === st.k;
        return '<button type="button" data-k="' + k[0] + '" aria-pressed="' + on + '"' + (on ? ' aria-label="' + k[1] + ', ' + (st.dir === 'asc' ? 'aufsteigend' : 'absteigend') + ' – nochmal tippen zum Umdrehen"' : '') + '>' + k[1] + (on ? (st.dir === 'asc' ? ' ↑' : ' ↓') : '') + '</button>';
      }).join('');
    }
    function apply() {
      var k = keys.filter(function (x) { return x[0] === st.k; })[0], get = k[3], d = st.dir === 'asc' ? 1 : -1;
      var arr = items().map(function (el, i) { var v = get(el); return { el: el, v: v === '' || v === undefined || (typeof v === 'number' && !isFinite(v)) ? null : v, i: i }; });
      if (st.k === '_orig') arr.sort(function (a, b) { return (+a.el.dataset.fxOrd - +b.el.dataset.fxOrd) * d; });
      else arr.sort(function (a, b) {
        if (a.v === null || b.v === null) return a.v === null ? (b.v === null ? a.i - b.i : 1) : -1;
        var c = typeof a.v === 'string' ? a.v.localeCompare(b.v, 'de', { numeric: true }) : a.v - b.v;
        return c * d || a.i - b.i;
      });
      var cur = items(); if (arr.every(function (x, i) { return x.el === cur[i]; })) return; // schon richtig: nichts bewegen (z. B. eingebettete Diagramme laden sonst neu)
      var after = items().length ? items()[0].previousElementSibling : null; // z. B. Kopfzeile einer Tabelle bleibt oben
      var frag = document.createDocumentFragment(); arr.forEach(function (x) { frag.appendChild(x.el); });
      if (after && after.parentNode === list) list.insertBefore(frag, after.nextSibling); else list.insertBefore(frag, list.firstChild);
    }
    items().forEach(function (el, i) { if (el.dataset.fxOrd === undefined) el.dataset.fxOrd = i; });
    bar.onclick = function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      if (b.dataset.k === st.k) st.dir = st.dir === 'asc' ? 'desc' : 'asc';
      else { var k = keys.filter(function (x) { return x[0] === b.dataset.k; })[0]; st = { k: k[0], dir: k[2] || 'desc' }; }
      try { localStorage.setItem(store, JSON.stringify(st)); } catch (x) {}
      FX.haptic(8); draw(); apply(); var nb = bar.querySelector('[aria-pressed=true]'); if (nb) nb.focus({ preventScroll: true });
      if (o.onSort) o.onSort(st);
    };
    draw(); apply();
  };
  // Zahl aus einem Attribut (data-…) lesen; leer → null
  FX.num = function (el, attr) { var v = el.getAttribute(attr); return v === null || v === '' ? null : +v; };

  // ===== Prompt 6: Button-Muster =====
  // Muster 1: Ladekreis, dann Haken. APPFX.busy(btn, async () => …). Breite bleibt, doppeltes Tippen ist gesperrt.
  // Wirft die Funktion einen Fehler, wackelt der Button statt Haken. Rückgabe: Ergebnis der Funktion.
  FX.busy = function (btn, fn, opt) {
    opt = opt || {};
    if (!btn || btn.getAttribute('aria-busy') === 'true') return Promise.resolve();
    var html = btn.innerHTML, w = btn.style.minWidth, lbl = btn.getAttribute('aria-label');
    btn.style.minWidth = btn.offsetWidth + 'px';
    btn.classList.add('fx-busy'); btn.setAttribute('aria-busy', 'true'); btn.disabled = true;
    btn.innerHTML = '<span class="fx-spin" aria-hidden="true"></span>' + (opt.label ? '<span>' + opt.label + '</span>' : '');
    if (!lbl) btn.setAttribute('aria-label', opt.label || 'Lädt …');
    function reset() {
      btn.innerHTML = html; btn.style.minWidth = w; btn.classList.remove('fx-busy');
      btn.removeAttribute('aria-busy'); btn.disabled = false;
      if (lbl) btn.setAttribute('aria-label', lbl); else btn.removeAttribute('aria-label');
    }
    return Promise.resolve().then(fn).then(function (r) {
      if (r === false) { reset(); return r; }
      btn.innerHTML = luIcon('check', 'fx-pop') + (opt.done ? '<span>' + opt.done + '</span>' : '');
      FX.haptic(12);
      setTimeout(reset, 1200);
      return r;
    }, function (e) { reset(); FX.shake(btn); throw e; });
  };

  // Muster 4: Wackeln bei Fehler. APPFX.shake(el, 'Meldung') – kurz seitlich, rot, Fehler-Vibration, Meldung darunter.
  // Die Meldung verschwindet, sobald das Feld geändert wird. Bei „Bewegung reduzieren“ nur der rote Rahmen.
  FX.shake = function (el, msg, opt) {
    if (!el) return;
    opt = opt || {};
    el.classList.remove('fx-shake'); void el.offsetWidth; el.classList.add('fx-shake');
    el.addEventListener('animationend', function f() { el.classList.remove('fx-shake'); el.removeEventListener('animationend', f); });
    FX.haptic([30, 40, 30]);
    var field = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName);
    if (field) {
      el.classList.add('fx-bad'); el.setAttribute('aria-invalid', 'true');
      var clear = function () { el.classList.remove('fx-bad'); el.removeAttribute('aria-invalid'); if (m) m.remove(); el.removeEventListener('input', clear); };
      el.addEventListener('input', clear);
      if (!opt.noFocus) el.focus({ preventScroll: true });
    }
    var m = null;
    if (msg) {
      var after = opt.after || el;
      m = after.nextElementSibling && after.nextElementSibling.classList.contains('fx-msg') ? after.nextElementSibling : null;
      if (!m) { m = document.createElement('span'); m.className = 'fx-msg'; m.setAttribute('role', 'alert'); after.insertAdjacentElement('afterend', m); }
      m.textContent = msg;
      if (!field) setTimeout(function () { if (m && m.isConnected) m.remove(); }, 4000);
    }
  };

  // Muster 7: „Kopiert“. APPFX.copied(btn) – Text wird kurz „Kopiert“ mit Haken, dann wieder der alte.
  FX.copied = function (btn, text) {
    if (!btn || btn._fxCopied) return;
    var html = btn.innerHTML, w = btn.style.minWidth; btn._fxCopied = 1;
    btn.style.minWidth = btn.offsetWidth + 'px';
    btn.innerHTML = '<span class="fx-busy">' + luIcon('check', 'fx-pop') + '<span>' + (text || 'Kopiert') + '</span></span>';
    FX.haptic(12);
    setTimeout(function () { btn.innerHTML = html; btn.style.minWidth = w; btn._fxCopied = 0; }, 1600);
  };

  // Muster 10: federnder Schalter – Checkboxen mit role="switch" bekommen eine kurze Vibration beim Umschalten.
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.matches && t.matches('input[type=checkbox][role=switch]')) FX.haptic(8);
  }, true);

  // Runterziehen lädt neu (Regel 1): APPFX.pullToRefresh(async () => …). Nur ganz oben, nur mit Finger.
  // Der Inhalt klebt am Finger mit Widerstand (Regeln 5, 6); ab 70px wird geladen, danach federt alles zurück.
  FX.pullToRefresh = function (fn) {
    var ind = document.createElement('div'); ind.className = 'fx-ptr'; ind.setAttribute('aria-hidden', 'true');
    ind.innerHTML = luIcon('refresh-cw', 'ico-b');
    document.body.appendChild(ind);
    document.documentElement.style.overscrollBehaviorY = 'contain'; // eingebautes Neuladen der Seite aus
    var sp = new Spring(0, { response: 0.4, damping: 1 }), busy = false, t = null, TH = 70;
    sp.on(function (y) {
      ind.style.transform = 'translate(-50%,' + (y - 50).toFixed(1) + 'px) rotate(' + (y * 3).toFixed(0) + 'deg)';
      ind.style.opacity = Math.min(1, y / TH);
      ind.classList.toggle('ready', y >= TH);
    });
    sp.set(0);
    addEventListener('touchstart', function (e) {
      if (busy || scrollY > 0 || e.touches.length > 1 || document.documentElement.classList.contains('fx-ov-open')) return;
      t = { y0: e.touches[0].clientY, x0: e.touches[0].clientX, on: false };
    }, { passive: true });
    addEventListener('touchmove', function (e) {
      if (!t) return;
      var dy = e.touches[0].clientY - t.y0, dx = e.touches[0].clientX - t.x0;
      if (!t.on) { if (dy < 8 || Math.abs(dx) > dy || scrollY > 0) { if (Math.abs(dx) > 8 || dy < -8) t = null; return; } t.on = true; }
      sp.set(FX.rubber(dy, 260));
    }, { passive: true });
    var end = function () {
      if (!t) return; var on = t.on; t = null; if (!on) return;
      if (sp.x < TH) { sp.to(0); return; }
      busy = true; FX.haptic(10); sp.to(TH); ind.classList.add('spin');
      Promise.resolve().then(fn).catch(function () {}).then(function () { busy = false; ind.classList.remove('spin'); sp.to(0); });
    };
    addEventListener('touchend', end); addEventListener('touchcancel', end);
  };

  // Aktiven Tab nochmal antippen = nach oben (Regel 10). container: Tab-Leiste, isActive(btn), target: wohin scrollen
  FX.tapActiveToTop = function (container, isActive, target) {
    if (!container) return;
    container.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !isActive(b)) return;
      var el = typeof target === 'function' ? target() : target;
      var top = el ? Math.max(0, el.getBoundingClientRect().top + scrollY - 12) : 0;
      if (Math.abs(scrollY - top) > 4) scrollTo({ top: top, behavior: RM() ? 'auto' : 'smooth' });
    }, true); // vor dem eigenen Klick-Handler der App, solange der Knopf noch als aktiv markiert ist
  };

  // Vom linken Rand wischen = zurück (Regel 2). Nur als installierte App – im Browser hat Safari/Chrome eigene Gesten.
  // Reihenfolge: offenes App-Menü schließen → offenen Dialog schließen (Esc) → zur Startseite.
  (function () {
    var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    if (!standalone) return;
    var ind = document.createElement('div'); ind.className = 'fx-edge'; ind.setAttribute('aria-hidden', 'true');
    ind.innerHTML = '<svg class="ico ico-b" aria-hidden="true"><use href="#lu-arrow-left"/></svg>';
    var sp = new Spring(0, { response: 0.35, damping: 1 }), t = null, vel = FX.velocity(), TH = 90;
    sp.on(function (x) {
      ind.style.transform = 'translate(' + (Math.min(x, 120) - 56).toFixed(1) + 'px,-50%)';
      ind.style.opacity = Math.min(1, x / TH); ind.classList.toggle('ready', x >= TH);
    });
    var attach = function () { document.body.appendChild(ind); sp.set(0); };
    if (document.body) attach(); else document.addEventListener('DOMContentLoaded', attach);
    addEventListener('touchstart', function (e) {
      var p = e.touches[0]; if (e.touches.length > 1 || p.clientX > 24) return;
      t = { x0: p.clientX, y0: p.clientY, on: false }; vel.reset(); vel.add(p.clientX, p.clientY);
    }, { passive: true });
    addEventListener('touchmove', function (e) {
      if (!t) return; var p = e.touches[0], dx = p.clientX - t.x0, dy = p.clientY - t.y0;
      if (!t.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > dx) { t = null; return; } if (dx < 10) return; t.on = true; }
      vel.add(p.clientX, p.clientY); sp.set(FX.rubber(dx, 300) * 1.4);
    }, { passive: true });
    var end = function () {
      if (!t) return; var on = t.on; t = null; if (!on) return;
      var go = sp.x + vel.get()[0] * 0.15 >= TH; // Schwung zählt (Regel 2)
      sp.to(0);
      if (!go) return;
      FX.haptic(10);
      if (fab.getAttribute('aria-expanded') === 'true') { setOpen(false); return; }
      if (document.documentElement.classList.contains('fx-ov-open')) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; }
      var start = new URL('.', root).pathname;
      if (location.pathname !== start && location.pathname !== start + 'index.html') location.href = start;
    };
    addEventListener('touchend', end); addEventListener('touchcancel', end);
  })();

  function place() {
    document.body.appendChild(bg); document.body.appendChild(menu); document.body.appendChild(fab);
    document.body.appendChild(bttMark); document.body.appendChild(btt);
    // Über fest angehefteten Knopfleisten unten schweben (z. B. Krypto) – je Seite, für App-Knopf und „Nach oben“
    var lift = 0;
    Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (el) {
      if (el === fab || el === menu || el === bg || el === btt) return;
      var cs = getComputedStyle(el), r = el.getBoundingClientRect();
      if (cs.position === 'fixed' && r.bottom >= innerHeight - 60 && el.offsetHeight > 0 && el.offsetHeight < innerHeight / 2) {
        if (r.right > innerWidth - 90) lift = Math.max(lift, innerHeight - r.top);
        if (r.left < 90) bttLift.left = Math.max(bttLift.left, innerHeight - r.top);
      }
    });
    bttLift.right = lift;
    if (lift) fab.style.bottom = 'calc(' + (lift + 12) + 'px + env(safe-area-inset-bottom))';
    var p = loadPos(); if (p) applyPos(p); // selbst verschobene Position hat Vorrang
    placeTop();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place();
})();
