/* bz-setrow.js - STAGING
   1) Copy sits on the same line as the API key instead of its own row underneath.
   2) Any empty rounded placeholder left inside the ACCOUNT card is removed, so the
      card ends cleanly under the X and Facebook marks.
   The Show API key toggle and the last-4 masking are the app's own and are not touched. */
(function () {
  'use strict';

  var css = document.createElement('style');
  css.id = 'bzSetRowCss';
  css.textContent = [
    '#bzKeyBox2{display:flex!important;align-items:center!important;gap:8px!important}',
    '#bzKeyBox2>#bzKeyVal2{flex:1 1 auto!important;min-width:0!important;overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important}',
    '#bzKeyBox2>#iaCopyK,#bzKeyBox2>button{flex:0 0 auto!important;width:auto!important;min-width:64px!important;max-width:none!important;margin:0!important;padding:9px 14px!important;font-size:12px!important;white-space:nowrap!important}',
    '#bzConnRow{display:flex!important;gap:8px!important}',
    '#bzConnRow>button{flex:1 1 0!important;min-width:0!important}'
  ].join('\n');
  (document.head || document.documentElement).appendChild(css);

  /* the app already renders its own Copy (#bzKeyCopy2) inside the key box; only fall back to a
     visible Copy in the button row, and never move a hidden one */
  function copyBtn() {
    var row = document.getElementById('bzConnRow');
    if (!row) return null;
    var own = row.querySelector('#bzKeyCopy2');
    if (own && own.offsetParent) return own;
    for (var i = 0; i < row.children.length; i++) {
      var e = row.children[i];
      if (e.tagName === 'BUTTON' && e.offsetParent && /^copy$/i.test((e.textContent || '').trim())) return e;
    }
    return null;
  }

  function inlineCopy() {
    var box = document.getElementById('bzKeyBox2');
    var b = copyBtn();
    if (!box || !b) return;
    if (b.parentNode !== box) box.appendChild(b);
    b.style.setProperty('flex', '0 0 auto', 'important');
    b.style.setProperty('width', 'auto', 'important');
    b.style.setProperty('margin', '0', 'important');
  }

  function cleanEmpty() {
    var sec = document.getElementById('bzSetOutSec');
    if (sec) {
      var keep = { bzSetOut: 1, bzSetDelNote: 1, bzSetDel: 1, bzSocial: 1 };
      var kids = [].slice.call(sec.children);
      for (var i = 0; i < kids.length; i++) {
        var e = kids[i];
        if (e.tagName === 'H3' || keep[e.id]) continue;
        var empty = !(e.textContent || '').trim() && !e.querySelector('img,svg,button,a,input,select');
        if (empty) e.remove();
      }
    }
    var soc = document.getElementById('bzSocial');
    if (soc) {
      [].slice.call(soc.children).forEach(function (a) {
        var href = a.getAttribute && a.getAttribute('href');
        if (!href) a.remove();
      });
    }
  }

  function run() { inlineCopy(); cleanEmpty(); }

  var tries = 0;
  var iv = setInterval(function () { run(); if (++tries > 240) clearInterval(iv); }, 400);
  try { new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  document.addEventListener('DOMContentLoaded', run);
  setTimeout(run, 900);
  setTimeout(run, 2200);
})();
