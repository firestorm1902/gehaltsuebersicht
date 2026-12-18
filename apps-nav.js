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
    '.appfab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:900;width:56px;height:56px;border-radius:50%;' +
    'border:1px solid rgba(255,255,255,.22);background:#191919;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.35);display:grid;place-items:center;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent;touch-action:none;user-select:none;-webkit-user-select:none;transition:left .2s,top .2s}' +
    '.appfab.drag{transition:none;transform:scale(1.08);box-shadow:0 10px 28px rgba(0,0,0,.5)}' +
    '.appfab svg{width:24px;height:24px}.appfab:active{transform:scale(.94)}' +
    '.appmenu-bg{position:fixed;inset:0;z-index:901;background:rgba(0,0,0,.45);display:none}' +
    '.appmenu{position:fixed;right:16px;z-index:902;background:#1c1c1e;color:#eee;border:1px solid #333;border-radius:20px;padding:16px;' +
    'box-shadow:0 12px 40px rgba(0,0,0,.5);display:none;font:600 12px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;width:min(320px,calc(100vw - 32px))}' +
    '.appmenu.open,.appmenu-bg.open{display:block}' +
    '.appmenu .t{font-size:13px;color:#9a9a9a;margin:0 0 12px 2px}' +
    '.appmenu .g{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 8px}' +
    '.appmenu a{display:flex;flex-direction:column;align-items:center;gap:6px;color:#eee;text-decoration:none;text-align:center;padding:4px;border-radius:14px}' +
    '.appmenu a.on{background:#2c2c2e}.appmenu a.on span::after{content:" ✓"}' +
    '.appmenu svg{width:60px;height:60px;display:block;border-radius:16px;box-shadow:0 2px 8px rgba(0,0,0,.4)}' +
    '.appmenu a:active svg{transform:scale(.94)}' +
    '.appmenu .rs{display:none;margin:14px auto 0;font:inherit;font-weight:500;color:#9a9a9a;background:none;border:0;text-decoration:underline;cursor:pointer}.appmenu.moved .rs{display:block}';
  document.head.appendChild(css);

  var fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'appfab';
  fab.setAttribute('aria-label', 'Alle Apps anzeigen'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>';
  var bg = document.createElement('div'); bg.className = 'appmenu-bg';
  var menu = document.createElement('nav'); menu.className = 'appmenu'; menu.setAttribute('aria-label', 'Apps');
  var grid = '<div class="t">Apps</div><div class="g">';
  apps.forEach(function (a) {
    var url = new URL(a[0], root), on = url.pathname === here;
    grid += '<a href="' + url.pathname + '"' + (on ? ' class="on" aria-current="page"' : '') + '><svg viewBox="0 0 64 64" aria-hidden="true">' + ICON[a[2]] + '</svg><span>' + a[1] + '</span></a>';
  });
  menu.innerHTML = grid + '</div><button type="button" class="rs">Knopf zurücksetzen</button>';

  // Menü neben dem Knopf öffnen (links/rechts, oberhalb/unterhalb – je nachdem, wo der Knopf liegt)
  function setOpen(o) {
    menu.classList.toggle('open', o); bg.classList.toggle('open', o);
    fab.setAttribute('aria-expanded', o ? 'true' : 'false');
    if (!o) return;
    menu.classList.toggle('moved', !!loadPos());
    var r = fab.getBoundingClientRect();
    if (r.left + r.width / 2 < innerWidth / 2) { menu.style.left = '16px'; menu.style.right = 'auto'; }
    else { menu.style.right = '16px'; menu.style.left = 'auto'; }
    if (r.top + r.height / 2 > innerHeight / 2) { menu.style.bottom = (innerHeight - r.top + 12) + 'px'; menu.style.top = 'auto'; }
    else { menu.style.top = (r.bottom + 12) + 'px'; menu.style.bottom = 'auto'; }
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
  }
  fab.addEventListener('pointerdown', function (e) {
    if (e.button > 0) return;
    var r = fab.getBoundingClientRect();
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top };
    moved = false;
    try { fab.setPointerCapture(e.pointerId); } catch (err) {}
  });
  fab.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8) return;
    if (!moved) { moved = true; fab.classList.add('drag'); setOpen(false); }
    fab.style.bottom = 'auto'; fab.style.right = 'auto';
    fab.style.left = Math.max(0, Math.min(innerWidth - fab.offsetWidth, e.clientX - drag.dx)) + 'px';
    fab.style.top = clampTop(e.clientY - drag.dy) + 'px';
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null; fab.classList.remove('drag');
    if (!moved) return;
    var r = fab.getBoundingClientRect();
    var p = { side: r.left + r.width / 2 < innerWidth / 2 ? 'left' : 'right', y: r.top / innerHeight };
    savePos(p); applyPos(p);
  }
  fab.addEventListener('pointerup', endDrag);
  fab.addEventListener('pointercancel', endDrag);
  fab.addEventListener('click', function (e) {
    if (moved) { moved = false; e.preventDefault(); return; } // nach dem Ziehen nicht öffnen
    setOpen(!menu.classList.contains('open'));
  });
  menu.querySelector('.rs').addEventListener('click', function () { savePos(null); location.reload(); });
  addEventListener('resize', function () { var p = loadPos(); if (p) applyPos(p); });
  bg.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

  function place() {
    document.body.appendChild(bg); document.body.appendChild(menu); document.body.appendChild(fab);
    // Über fest angehefteten Knopfleisten unten schweben (z. B. Krypto)
    var lift = 0;
    Array.prototype.forEach.call(document.body.querySelectorAll('*'), function (el) {
      if (el === fab || el === menu || el === bg) return;
      var cs = getComputedStyle(el), r = el.getBoundingClientRect();
      if (cs.position === 'fixed' && r.bottom >= innerHeight - 60 && el.offsetHeight > 0 && el.offsetHeight < innerHeight / 2 && r.right > innerWidth - 90)
        lift = Math.max(lift, innerHeight - r.top);
    });
    if (lift) fab.style.bottom = 'calc(' + (lift + 12) + 'px + env(safe-area-inset-bottom))';
    var p = loadPos(); if (p) applyPos(p); // selbst verschobene Position hat Vorrang
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place();
})();
