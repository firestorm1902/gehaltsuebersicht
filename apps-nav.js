// Gemeinsame App-Kacheln unten auf jeder Seite: große Bild-Links zu den jeweils anderen Apps. Ohne externe Abhängigkeiten.
(function () {
  var me = document.currentScript;
  var root = new URL('.', me.src);
  var ICON = {
    gehalt: '<rect width="64" height="64" rx="16" fill="#0d5c63"/><path d="M14 44l11-12 9 7 16-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="21" r="4" fill="#9be7e0"/>',
    depot: '<rect width="64" height="64" rx="16" fill="#1f3b73"/><rect x="14" y="34" width="8" height="16" rx="2" fill="#7fb2ff"/><rect x="28" y="24" width="8" height="26" rx="2" fill="#a9cbff"/><rect x="42" y="14" width="8" height="36" rx="2" fill="#fff"/>',
    freistellung: '<rect width="64" height="64" rx="16" fill="#2563eb"/><path d="M32 12l16 6v12c0 11-7 18-16 22-9-4-16-11-16-22V18z" fill="#fff"/><path d="M26 38l12-12" stroke="#2563eb" stroke-width="3.5" stroke-linecap="round"/><circle cx="26.5" cy="27.5" r="3" fill="#2563eb"/><circle cx="37.5" cy="37.5" r="3" fill="#2563eb"/>',
    krypto: '<rect width="64" height="64" rx="16" fill="#0d1117"/><circle cx="32" cy="32" r="18" fill="#e3b341"/><circle cx="32" cy="32" r="12" fill="none" stroke="#0d1117" stroke-width="3"/><path d="M32 24v16M27 28h8M27 36h8" stroke="#0d1117" stroke-width="3" stroke-linecap="round"/>',
    pockets: '<rect width="64" height="64" rx="16" fill="#0a84ff"/><rect x="12" y="20" width="40" height="28" rx="6" fill="#fff"/><path d="M12 26h40" stroke="#0a84ff" stroke-width="3"/><rect x="38" y="31" width="14" height="10" rx="3" fill="#0a84ff"/><circle cx="44" cy="36" r="2" fill="#fff"/>'
  };
  var apps = [
    ['', 'Gehalt', 'gehalt'], ['depot/', 'Depot', 'depot'], ['freistellung/', 'Freistellung', 'freistellung'],
    ['krypto/', 'Krypto', 'krypto'], ['pockets/', 'Pockets', 'pockets']
  ];
  var here = location.pathname.replace(/index\.html$/, '');
  var css = document.createElement('style');
  css.textContent =
    '.appnav{display:flex;gap:10px;overflow-x:auto;padding:16px 12px;padding-bottom:calc(16px + env(safe-area-inset-bottom));margin-top:24px;' +
    'background:#111;border-top:1px solid #2a2a2a;font:600 12px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
    'scrollbar-width:none;position:relative;z-index:50;justify-content:center}' +
    '.appnav::-webkit-scrollbar{display:none}' +
    '.appnav a{flex:0 0 76px;display:flex;flex-direction:column;align-items:center;gap:6px;color:#e6e6e6;text-decoration:none;text-align:center}' +
    '.appnav svg{width:60px;height:60px;display:block;border-radius:16px;box-shadow:0 2px 8px rgba(0,0,0,.4)}' +
    '.appnav a:active svg{transform:scale(.94)}';
  document.head.appendChild(css);
  var nav = document.createElement('nav');
  nav.className = 'appnav';
  nav.setAttribute('aria-label', 'Andere Apps');
  apps.forEach(function (a) {
    var url = new URL(a[0], root);
    if (url.pathname === here) return; // nur die jeweils anderen Apps
    var link = document.createElement('a');
    link.href = url.pathname;
    link.setAttribute('aria-label', a[1] + ' öffnen');
    link.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true">' + ICON[a[2]] + '</svg><span>' + a[1] + '</span>';
    nav.appendChild(link);
  });
  function place() {
    document.body.appendChild(nav);
    // Platz lassen, falls die Seite unten fest angeheftete Knöpfe hat (z. B. Krypto)
    var fixed = Array.prototype.some.call(document.body.querySelectorAll('*'), function (el) {
      var cs = getComputedStyle(el);
      return cs.position === 'fixed' && el.getBoundingClientRect().bottom >= innerHeight - 60 && el.offsetHeight > 0 && el.offsetHeight < innerHeight / 2;
    });
    if (fixed) nav.style.paddingBottom = 'calc(96px + env(safe-area-inset-bottom))';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place();
})();
