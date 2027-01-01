/* bz-hq.js - STAGING
   Same colour language as Settings on the HQ screen: soft-black cards with the same
   #24262c hairline and 14px corners on the counters, the employee card, the waiting
   and done panels, the report row and the staff chips. The office map itself
   (#stage, the canvas, the bots) is deliberately untouched. */
(function () {
  'use strict';
  var css = document.createElement('style');
  css.id = 'bzHqCss';
  css.textContent = [
    '#dash .panel{background:#16171b!important;border:1px solid #24262c!important;border-radius:14px!important}',
    '#cntRow .cnt{background:#16171b!important;border:1px solid #24262c!important;border-radius:14px!important}',
    '#cntRow{gap:8px!important}',
    '#dChips .chp{background:#16171b!important;border:1px solid #24262c!important}',
    '#dRep{background:#16171b!important;border:1px solid #24262c!important;border-radius:12px!important}',
    '#dChips{gap:6px!important}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(css);

  /* belt and braces: repaint any dark bluish surface inside the HQ cards, never inside the map */
  function isNavy(s) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(s || '');
    if (!m) return false;
    var c = [+m[1], +m[2], +m[3]], max = Math.max(c[0], c[1], c[2]);
    return max >= 24 && max < 70 && (c[2] - c[0]) >= 8;
  }
  function sweep() {
    var roots = [document.getElementById('cntRow'), document.getElementById('dChips'), document.getElementById('secWait'), document.getElementById('secDone'), document.getElementById('secRep')];
    var emp = document.querySelector('#dash .panel');
    if (emp) roots.push(emp);
    roots.forEach(function (root) {
      if (!root) return;
      [root].concat([].slice.call(root.querySelectorAll('*'))).forEach(function (el) {
        if (el.id === 'stage' || el.id === 'grid' || el.tagName === 'CANVAS') return;
        var cs = getComputedStyle(el);
        if (isNavy(cs.backgroundColor)) el.style.setProperty('background-color', '#16171b', 'important');
        if (isNavy(cs.borderTopColor)) el.style.setProperty('border-color', '#24262c', 'important');
      });
    });
  }
  var tries = 0;
  var iv = setInterval(function () { sweep(); if (++tries > 240) clearInterval(iv); }, 400);
  try { new MutationObserver(sweep).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  setTimeout(sweep, 800);
  setTimeout(sweep, 2000);
})();
