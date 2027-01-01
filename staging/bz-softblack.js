/* bz-softblack.js - STAGING
   He wants no navy or blue-black surface left on Edit Profile or Settings: every
   wrapper (outer card, inner rows, the photo sheet, the username row) should be the
   same soft black as the field boxes. The app paints its own containers navy
   (#131a2c fill, #232c44 border) with rules that beat a stylesheet, so this sweeps
   the two screens and repaints any dark bluish surface inline. */
(function () {
  'use strict';
  var SOFT = '#16171b', LINE = '#24262c';

  function rgb(s) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(s || '');
    return m ? [+m[1], +m[2], +m[3]] : null;
  }
  function isNavy(s) {
    var c = rgb(s);
    if (!c) return false;
    var max = Math.max(c[0], c[1], c[2]);
    return max < 90 && (c[2] - c[0]) >= 10;
  }

  function sweep(root) {
    if (!root) return 0;
    var n = 0, all = root.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i], cs = getComputedStyle(el);
      if (isNavy(cs.backgroundColor)) {
        el.style.setProperty('background-color', SOFT, 'important');
        n++;
      }
      if (isNavy(cs.borderTopColor)) {
        el.style.setProperty('border-color', LINE, 'important');
        n++;
      }
    }
    return n;
  }

  function run() {
    sweep(document.getElementById('xEdit'));
    sweep(document.getElementById('pp'));
    sweep(document.getElementById('xSet'));
    sweep(document.getElementById('xSetN'));
    sweep(document.getElementById('xCrop'));
    sweep(document.getElementById('xCol'));
  }

  var css = document.createElement('style');
  css.id = 'bzSoftBlackCss';
  css.textContent = [
    '#xEdit{background:#16171b!important;border-color:#24262c!important}',
    '#xEdit .card,#pp .card{background:#16171b!important;border-color:#24262c!important}',
    '#xSet .card,#xSetN .card{background:#16171b!important;border-color:#24262c!important}',
    '#xCol{background:#16171b!important;border-color:#24262c!important}',
    '#xCrop{background:#0b0e17!important}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(css);

  var tries = 0;
  var iv = setInterval(function () {
    run();
    if (++tries > 240) clearInterval(iv);
  }, 400);
  try { new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  document.addEventListener('DOMContentLoaded', run);
  setTimeout(run, 800);
  setTimeout(run, 2000);
})();
