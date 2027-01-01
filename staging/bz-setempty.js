/* bz-setempty.js - STAGING
   On a Google-linked account the Settings sheet draws a whole empty card under the
   ACCOUNT card, below Delete account: a container with its padding and nothing in it.
   He wants it removed, not hidden. This drops any card or section in the sheet that has
   no text and no control inside it, once the sheet has had time to fill, and never
   touches the account card, the Pi block, the links block, the build line or the
   debug line.

   2417: the box he circles sits below the social marks at the very bottom of the sheet,
   and it is not a .sec/.card, so the first sweep never saw it. sweepPills() now walks
   the whole sheet and removes any visible element that carries a border or a background
   and holds no text, no control and no picture - leaf elements first, then a wrapper
   only when its parent still keeps something real beside it. It never removes a control
   itself, never empties the account card, and on an account without the box it matches
   nothing at all. */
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
  var CTRL = 'button,input,select,textarea,a,img,svg,canvas,iframe,video,[contenteditable]';
  var LEAF = /^(DIV|SPAN|P|LI|SECTION|ARTICLE|UL|OL)$/;

  function visible(el) {
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
    var r = el.getBoundingClientRect();
    return r.height >= 12 && r.width >= 60;
  }

  function framed(el) {
    var cs = getComputedStyle(el);
    if (parseFloat(cs.borderTopWidth) > 0) return true;
    var bg = cs.backgroundColor;
    return bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
  }

  function bare(el) {
    if ((el.innerText || '').replace(/\s+/g, '').length) return false;
    return !el.querySelector(CTRL);
  }

  function sweepPills() {
    var set = document.getElementById('xSet');
    if (!set || getComputedStyle(set).display === 'none') return;
    var all = [].slice.call(set.querySelectorAll('*'));
    /* leaf first, so a wrapper is judged only after its empty children are gone */
    all.forEach(function (el) {
      if (!LEAF.test(el.tagName)) return;
      if (KEEP[el.id]) return;
      if (!el.parentNode || el === set) return;
      if (!visible(el) || !framed(el) || !bare(el)) return;
      if (el.children.length) return;
      el.remove();
    });
    all.forEach(function (el) {
      if (!LEAF.test(el.tagName)) return;
      if (KEEP[el.id] || !el.parentNode || el === set) return;
      if (!el.children.length) return;
      if (!visible(el) || !framed(el) || !bare(el)) return;
      if (el.querySelector('#' + Object.keys(KEEP).join(',#'))) return;
      /* a wrapper goes only when its parent still holds something real beside it */
      var sibs = [].slice.call(el.parentNode.children).filter(function (s) {
        return s !== el && ((s.innerText || '').trim() || s.querySelector(CTRL));
      });
      if (!sibs.length) return;
      el.remove();
    });
  }

  var runs = 0;
  var iv = setInterval(function () {
    runs++;
    if (runs > 3) { sweep(); sweepPills(); }   /* let the sheet fill first */
    if (runs > 60) clearInterval(iv);
  }, 700);
  try { new MutationObserver(function () { if (runs > 3) { sweep(); sweepPills(); } }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
