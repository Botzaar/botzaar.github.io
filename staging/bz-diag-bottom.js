/* bz-diag-bottom.js - STAGING 2438
   A measurement line, nothing else. He has an empty rounded box at the very bottom of Settings, below the X
   and Facebook marks, and the rules written for the box higher up never touched it. This prints, in plain
   text at the bottom of the sheet, what is actually drawn between the ACCOUNT card and the tab bar: tag, id,
   class and height for each element, so one screenshot from his phone names the element.
   It draws nothing else and changes nothing: no card, no border, no background, and no element touched.
   It comes out in the build after this one. */
(function () {
  'use strict';
  if (window.__bzDiagBottom) return;
  window.__bzDiagBottom = 1;

  function name(el) {
    var s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    if (el.className && typeof el.className === 'string') {
      var c = el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2);
      if (c.length) s += '.' + c.join('.');
    }
    return s;
  }

  function shown(el) {
    var cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  function render() {
    var set = document.getElementById('xSet');
    var card = document.getElementById('bzSetOutSec');
    if (!set || !card) return;
    var node = document.getElementById('bzDiagBottom');
    if (!node) {
      node = document.createElement('div');
      node.id = 'bzDiagBottom';
      node.setAttribute('dir', 'ltr');
      node.style.cssText = 'margin:10px 14px 20px;font:10px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;' +
        'color:#8b95ad;white-space:pre-wrap;background:none;border:0;border-radius:0;padding:0;box-shadow:none;';
    }
    if (set.lastElementChild !== node) set.appendChild(node);

    var rows = [], seen = [], after = false;
    var list = set.querySelectorAll('*');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el === node || node.contains(el)) continue;
      if (el === card) { after = true; continue; }
      if (!after || !shown(el)) continue;
      var h = Math.round(el.getBoundingClientRect().height);
      if (!h) continue;
      var nested = false;
      for (var k = 0; k < seen.length; k++) if (seen[k].contains(el)) { nested = true; break; }
      if (nested) continue;
      seen.push(el);
      rows.push(name(el) + ' ' + h);
      if (rows.length >= 8) break;
    }
    var host = set.parentElement;
    if (host) {
      for (var j = 0; j < host.children.length; j++) {
        var s = host.children[j];
        if (s === set || s.contains(set) || !shown(s)) continue;
        if (getComputedStyle(s).position === 'fixed') continue;
        var sh = Math.round(s.getBoundingClientRect().height);
        if (!sh) continue;
        rows.push('~' + name(s) + ' ' + sh);
        if (rows.length >= 10) break;
      }
    }
    var b = window.__bzBuild || document.documentElement.getAttribute('data-build') || '';
    node.textContent = 'BOTTOM ' + b + '\n' + (rows.join('\n') || 'nothing after the card');
  }

  setInterval(render, 1200);
  if (document.readyState !== 'loading') setTimeout(render, 700);
  else document.addEventListener('DOMContentLoaded', render);
})();
