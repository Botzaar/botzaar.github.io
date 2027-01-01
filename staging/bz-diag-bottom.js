/* bz-diag-bottom.js - STAGING 2439
   A measurement line, nothing else. He has an empty rounded box at the very bottom of Settings, below the X
   and Facebook marks, and the rules written for the box higher up never touched it. This prints, in plain
   text at the bottom of the sheet, what is drawn below those marks: tag, id, class and height for each
   element, so one screenshot from his phone names the element.
   A box drawn by a border or a background with no height of its own is marked 0*.
   It draws nothing else and changes nothing: no card, no border, no background, no element touched.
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

  function painted(cs) {
    var bg = cs.backgroundColor;
    var hasBg = bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
    var bt = parseFloat(cs.borderTopWidth) || 0;
    var bb = parseFloat(cs.borderBottomWidth) || 0;
    return hasBg || bt > 0 || bb > 0;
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

    /* the marks he pointed at: the box sits below them */
    var anchor = document.getElementById('bzSocial') || card;
    var ar = anchor.getBoundingClientRect();
    var build = window.__bzBuild || document.documentElement.getAttribute('data-build') || '';
    if (!ar.height) { node.textContent = 'BOTTOM ' + build + '\n(sheet closed)'; return; }

    var scope = document.getElementById('pp') || set;
    var rows = [], seen = [], all = scope.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el === node || node.contains(el) || el === anchor || anchor.contains(el) || el === card) continue;
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      if (cs.position === 'fixed') continue;
      var r = el.getBoundingClientRect();
      if (r.top < ar.bottom - 2) continue;
      if (r.top > window.innerHeight) continue;
      if (r.height < 1) {
        if (!painted(cs)) continue;
        rows.push(name(el) + ' 0*');
      } else {
        var nested = false;
        for (var k = 0; k < seen.length; k++) if (seen[k].contains(el)) { nested = true; break; }
        if (nested) continue;
        seen.push(el);
        rows.push(name(el) + ' ' + Math.round(r.height));
      }
      if (rows.length >= 10) break;
    }
    node.textContent = 'BOTTOM ' + build + '\n' + (rows.join('\n') || 'nothing below the marks');
  }

  setInterval(render, 1200);
  if (document.readyState !== 'loading') setTimeout(render, 700);
  else document.addEventListener('DOMContentLoaded', render);
})();
