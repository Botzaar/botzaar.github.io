/* bz-acctblock.js - STAGING 2437
   The Settings sheet still carries the pre-cutover account block: a .sec whose children are the heading
   ("ACCOUNT FREE") and div.acct with #acSt ("Signed in as ...") and #acBtn ("Sign in / Sign up with
   Google"). The tidy pass hides every .sec heading and the app hides #acBtn for a signed-in member, so
   the only thing that block can still show is the line in #acSt - and on an account where the app has
   nothing to write there, the block draws as a full-width rounded box with no text in it, under the
   ACCOUNT card. That is the empty box he reported.
   The rule is a condition on that one block, not a sweep over the page: if #acSt has no text AND
   div.acct holds no visible control, the block is not rendered. If the app does paint a control into
   div.acct - it puts a Sign out button there on some accounts - the block is left exactly as it is and
   whatever the app set on it is restored, so nothing is taken away. Only that block is ever touched,
   and only inside Settings.
   2436: the block is found by #acSt, not by which sheet it is sitting in. The app builds it inside the
   Settings list on his page and inside the profile sheet on another session, so keying on the Settings
   container left the rule blind to the copy it was actually meant for. The scope is now the overlay the
   app builds both sheets in, and the block itself is still the one element that holds #acSt.
   2435: a control painted into div.acct AFTER the block was hidden has to bring the block back. The
   first cut asked whether a control was visible, and a control inside a block we had hidden has no
   layout, so it always answered no - the block stayed hidden with a Sign in button inside it, and that
   is the loss this file exists to prevent. The control is now judged on its own display chain, with
   this file's own hide on the block left out of the question. */
(function () {
  'use strict';
  if (window.__bzAcctBlock) return;
  window.__bzAcctBlock = 1;

  /* Would the member see this control if this file's own hide were not in the way? Everything from the
     control up to the block has to be shown in its own right; the block's display is this file's to
     decide and is not part of the answer. */
  function shown(el, stop) {
    if (!el || !el.hasAttribute) return false;
    if (el.hasAttribute('hidden')) return false;
    var n = el;
    while (n && n !== stop) {
      var cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      n = n.parentElement;
    }
    return n === stop;
  }

  function check() {
    var acc = document.getElementById('acSt');
    if (!acc) return;
    var sec = acc.closest ? acc.closest('.sec') : null;
    if (!sec) return;
    var host = sec.closest ? sec.closest('#pp') : null;
    if (!host) return;

    var hasText = (acc.textContent || '').trim().length > 0;
    var acct = sec.querySelector('.acct');
    var hasControl = false;
    if (acct) {
      var ctrls = acct.querySelectorAll('button,a,input,select,textarea');
      for (var i = 0; i < ctrls.length; i++) if (shown(ctrls[i], sec)) { hasControl = true; break; }
    }

    if (!hasText && !hasControl) {
      if (sec.getAttribute('data-bznoacct') !== '1') {
        sec.setAttribute('data-bznoacct', '1');
        sec.setAttribute('data-bzprevdisp', sec.style.display || '');
      }
      /* The app repaints this block when Settings opens, so the hide has to be re-asserted on every
         pass, not only on the first one. Recording the previous value stays a one-time thing, or the
         value put back later would be this file's own none. */
      if (sec.style.getPropertyValue('display') !== 'none' || sec.style.getPropertyPriority('display') !== 'important') {
        sec.style.setProperty('display', 'none', 'important');
      }
    } else if (sec.getAttribute('data-bznoacct') === '1') {
      sec.removeAttribute('data-bznoacct');
      var prev = sec.getAttribute('data-bzprevdisp') || '';
      sec.removeAttribute('data-bzprevdisp');
      if (prev) sec.style.display = prev;
      else sec.style.removeProperty('display');
    }
  }

  setInterval(check, 800);
  if (document.readyState !== 'loading') setTimeout(check, 400);
  else document.addEventListener('DOMContentLoaded', check);
})();
