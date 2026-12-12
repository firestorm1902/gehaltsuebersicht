// Gemeinsame App-Leiste für alle Unterseiten. Ohne externe Abhängigkeiten.
(function () {
  var me = document.currentScript;
  var root = new URL('.', me.src);
  var apps = [
    ['', 'Gehalt'], ['depot/', 'Depot'], ['freistellung/', 'Freistellung'],
    ['krypto/', 'Krypto'], ['pockets/', 'Pockets']
  ];
  var here = location.pathname.replace(/index\.html$/, '');
  var css = document.createElement('style');
  css.textContent =
    '.appnav{display:flex;gap:6px;overflow-x:auto;padding:8px 12px;padding-top:calc(8px + env(safe-area-inset-top));' +
    'background:#111;border-bottom:1px solid #2a2a2a;font:600 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
    'scrollbar-width:none;position:relative;z-index:50}' +
    '.appnav::-webkit-scrollbar{display:none}' +
    '.appnav a{flex:0 0 auto;color:#bdbdbd;text-decoration:none;padding:7px 12px;border-radius:99px;border:1px solid #333}' +
    '.appnav a.on{background:#efefef;color:#111;border-color:#efefef}';
  document.head.appendChild(css);
  var nav = document.createElement('nav');
  nav.className = 'appnav';
  nav.setAttribute('aria-label', 'Apps');
  apps.forEach(function (a) {
    var url = new URL(a[0], root);
    var link = document.createElement('a');
    link.href = url.pathname;
    link.textContent = a[1];
    if (url.pathname === here) { link.className = 'on'; link.setAttribute('aria-current', 'page'); }
    nav.appendChild(link);
  });
  me.parentNode.insertBefore(nav, me);
})();
