/* bz-edit-boxes.js - 2379 STAGING
   Puts every Edit Profile field in its own soft-black box. Styles are set on the elements themselves
   (inline, important) so the app's own sheet and the design sheets cannot win over them.
     no flag    design 1: label above its own soft-black box (the chosen default)
     ?fields=1  label above its own soft-black box
     ?fields=2  label inside the box, value under it in the same box
     ?fields=3  underlined field, no box fill, label left and value right
   Pastel black only: #16171b fills, #24262c hairlines. No navy. Every control stays. */
(function () {
  'use strict';
  if (window.__bzEditBoxes) return;
  window.__bzEditBoxes = 1;

  var m = /[?&]fields=([123])(?:&|$)/.exec(String(location.search || ''));
  /* 2379: design 1 (label above its own box) is now the default; ?fields=2 and ?fields=3 stay as alternates */
  var v = m ? m[1] : '1';

  var SOFT = '#16171b';
  var HAIR = '#24262c';

  function set(el, k, val) { if (el && el.style) el.style.setProperty(k, val, 'important'); }

  function paint(row) {
    if (!row || !row.classList || !row.classList.contains('bzEr')) return;
    var label = row.querySelector('.bzEl');
    var input = row.querySelector('input, textarea');
    var btn = row.querySelector('.bzSet');

    if (v === '1') {
      set(row, 'display', 'flex'); set(row, 'flex-wrap', 'wrap'); set(row, 'align-items', 'center');
      set(row, 'height', 'auto'); set(row, 'background', 'transparent');
      set(row, 'border', '0'); set(row, 'border-radius', '0'); set(row, 'box-shadow', 'none');
      set(row, 'margin', '12px 12px'); set(row, 'padding', '0');
      set(label, 'display', 'block'); set(label, 'flex', '0 0 100%');
      set(label, 'font-size', '9.5px'); set(label, 'letter-spacing', '1.2px');
      set(label, 'color', '#8b8f9b'); set(label, 'margin', '0 0 6px 3px'); set(label, 'text-align', 'left');
      set(input, 'display', 'block'); set(input, 'width', 'auto'); set(input, 'flex', '1 1 auto'); set(input, 'box-sizing', 'border-box');
      set(input, 'height', input && input.tagName === 'TEXTAREA' ? '76px' : '46px');
      set(input, 'background', SOFT); set(input, 'border', '1px solid ' + HAIR);
      set(input, 'border-radius', '12px'); set(input, 'padding', '0 13px');
      set(input, 'font-size', '14px'); set(input, 'color', '#e9ebef'); set(input, 'text-align', 'left');
      set(btn, 'margin-top', '0'); set(btn, 'flex', '0 0 auto'); set(btn, 'margin-inline-start', '8px');
      set(btn, 'height', '36px'); set(btn, 'border-radius', '11px');
      return;
    }

    if (v === '2') {
      set(row, 'display', 'flex'); set(row, 'flex-wrap', 'wrap'); set(row, 'align-items', 'center'); set(row, 'height', 'auto');
      set(row, 'background', SOFT); set(row, 'border', '1px solid ' + HAIR);
      set(row, 'border-radius', '14px'); set(row, 'box-shadow', 'none');
      set(row, 'margin', '10px 12px'); set(row, 'padding', '9px 14px 8px');
      set(label, 'display', 'block'); set(label, 'flex', '0 0 100%');
      set(label, 'font-size', '9px'); set(label, 'letter-spacing', '1.1px');
      set(label, 'color', '#787c88'); set(label, 'margin', '0 0 1px'); set(label, 'text-align', 'left');
      set(input, 'display', 'block'); set(input, 'width', 'auto'); set(input, 'flex', '1 1 auto'); set(input, 'box-sizing', 'border-box');
      set(input, 'height', input && input.tagName === 'TEXTAREA' ? '46px' : '26px');
      set(input, 'background', 'transparent'); set(input, 'border', '0'); set(input, 'padding', '0');
      set(input, 'font-size', '14.5px'); set(input, 'color', '#eceef2'); set(input, 'text-align', 'left');
      set(btn, 'margin-top', '0'); set(btn, 'flex', '0 0 auto'); set(btn, 'margin-inline-start', '8px');
      set(btn, 'height', '34px'); set(btn, 'border-radius', '10px');
      return;
    }

    if (v === '3') {
      /* underlined field: no box fill, just a hairline under each row */
      set(row, 'display', 'flex'); set(row, 'align-items', 'center');
      set(row, 'height', '54px');
      set(row, 'background', 'transparent'); set(row, 'border', '0');
      set(row, 'border-bottom', '1px solid ' + HAIR);
      set(row, 'border-radius', '0'); set(row, 'box-shadow', 'none');
      set(row, 'margin', '0 14px'); set(row, 'padding', '0 2px');
      set(label, 'display', 'block'); set(label, 'flex', '0 0 108px');
      set(label, 'font-size', '9.5px'); set(label, 'letter-spacing', '1.1px');
      set(label, 'color', '#82868f'); set(label, 'margin', '0'); set(label, 'text-align', 'left');
      set(input, 'flex', '1 1 auto'); set(input, 'width', 'auto'); set(input, 'box-sizing', 'border-box');
      set(input, 'height', input && input.tagName === 'TEXTAREA' ? '40px' : '44px');
      set(input, 'background', 'transparent'); set(input, 'border', '0'); set(input, 'padding', '0');
      set(input, 'font-size', '14px'); set(input, 'color', '#e9ebef'); set(input, 'text-align', 'left');
      set(btn, 'height', '30px'); set(btn, 'border-radius', '9px'); set(btn, 'margin-inline-start', '10px');
      return;
    }

    /* v === '0': label left, value right, in a soft-black box */
    set(row, 'display', 'flex'); set(row, 'align-items', 'center');
    set(row, 'height', '56px');
    set(row, 'background', SOFT); set(row, 'border', '1px solid ' + HAIR);
    set(row, 'border-radius', '14px');
    set(row, 'box-shadow', 'none'); set(row, 'margin', '8px 12px'); set(row, 'padding', '0 14px');
    set(label, 'display', 'block'); set(label, 'flex', '0 0 108px');
    set(label, 'font-size', '9.5px'); set(label, 'letter-spacing', '1.1px');
    set(label, 'color', '#82868f'); set(label, 'margin', '0'); set(label, 'text-align', 'left');
    set(input, 'flex', '1 1 auto'); set(input, 'width', 'auto'); set(input, 'box-sizing', 'border-box');
    set(input, 'height', input && input.tagName === 'TEXTAREA' ? '40px' : '44px');
    set(input, 'background', 'transparent'); set(input, 'border', '0'); set(input, 'padding', '0');
    set(input, 'font-size', '14px'); set(input, 'color', '#e9ebef');
    set(input, 'text-align', 'left');
    set(btn, 'height', '30px'); set(btn, 'border-radius', '9px'); set(btn, 'margin-inline-start', '10px');
  }

  function run() {
    var pp = document.getElementById('pp');
    if (!pp) return false;
    pp.classList.add('bzF' + v);
    var cards = pp.querySelectorAll('.bzECard');
    for (var c = 0; c < cards.length; c++) {
      set(cards[c], 'background', 'transparent'); set(cards[c], 'border', '0');
      set(cards[c], 'box-shadow', 'none'); set(cards[c], 'padding', '0');
      set(cards[c], 'margin', '0'); set(cards[c], 'border-radius', '0');
    }
    var rows = pp.querySelectorAll('.bzEr');
    for (var i = 0; i < rows.length; i++) paint(rows[i]);
    /* keep the app's own dated line ("you can change your username again on ...") and drop any static copy */
    var stale = pp.querySelector('#bzUserNote');
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    var all = pp.querySelectorAll('div,span,p');
    for (var k = 0; k < all.length; k++) {
      var el = all[k];
      if (el.children.length || el.id === 'bzUserNote') continue;
      if (!/change your username again on/i.test(el.textContent || '')) continue;
      set(el, 'font-size', '11px'); set(el, 'line-height', '1.5');
      set(el, 'color', '#7b7f8b'); set(el, 'text-align', 'left');
      set(el, 'margin', '7px 16px 0'); set(el, 'font-weight', '400');
      set(el, 'letter-spacing', '0');
    }
    return true;
  }

  var pending = null;
  function soon() {
    if (pending) return;
    pending = setTimeout(function () { pending = null; run(); }, 120);
  }

  function boot() {
    run();
    var tries = 0;
    var t = setInterval(function () {
      if (run() || ++tries > 120) clearInterval(t);
    }, 250);
    var obs = new MutationObserver(soon);
    var attach = setInterval(function () {
      var pp = document.getElementById('pp');
      if (pp) { obs.observe(pp, { childList: true, subtree: true }); clearInterval(attach); }
    }, 300);
    setTimeout(function () { clearInterval(attach); }, 30000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
})();
