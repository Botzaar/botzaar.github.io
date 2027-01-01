/* bz-setempty.js - STAGING
   On a Google-linked account the Settings sheet draws a whole empty card under the
   ACCOUNT card, below Delete account: a container with its padding and nothing in it.
   He wants it removed, not hidden. This drops any card or section in the sheet that has
   no text and no control inside it, once the sheet has had time to fill, and never
   touches the account card, the Pi block, the links block, the build line or the
   debug line. */
(function () {
  'use strict';
  var KEEP = { bzSetOutSec: 1, bzPiSec: 1, bzSetOut: 1, bzSocial: 1, ver: 1, verdbg: 1 };

  function hasControl(el) {
    return !!el.querySelector('button,input,select,textarea,img,svg,a,[contenteditable]');
  }
  function isEmpty(el) {
    if (KEEP[el.id]) return false;
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'PRE') return false;
    if (el.querySelector('#bzSetOutSec,#bzPiSec,#ver,#verdbg')) return false;
    var txt = (el.innerText || '').replace(/\s+/g, ' ').trim();
    if (txt) return false;
    return !hasControl(el);
  }
  function sweep() {
    var set = document.getElementById('xSet');
    if (!set || getComputedStyle(set).display === 'none') return;
    var acct = document.getElementById('bzSetOutSec');
    var targets = [].slice.call(set.querySelectorAll('.sec, .card, .grp'));
    targets.forEach(function (el) {
      if (!el.parentNode) return;
      if (acct && (el === acct || el.contains(acct))) return;
      if (el.id === 'bzSetOutSec') return;
      var r = el.getBoundingClientRect();
      if (r.height === 0 && !el.innerText) { /* already invisible; only remove if it is a bare card */ }
      if (isEmpty(el)) el.remove();
    });
  }
  var runs = 0;
  var iv = setInterval(function () {
    runs++;
    if (runs > 3) sweep();            /* let the sheet fill first */
    if (runs > 60) clearInterval(iv);
  }, 700);
  try { new MutationObserver(function () { if (runs > 3) sweep(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
