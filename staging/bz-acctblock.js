/* bz-acctblock.js - STAGING 2434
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
   and only inside Settings. */
(function () {
  'use strict';
  if (window.__bzAcctBlock) return;
  window.__bzAcctBlock = 1;

  function visible(el) {
    if (!el) return false;
    if (el.offsetParent !== null) return true;
    var cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && el.getClientRects().length > 0;
  }

  function check() {
    var set = document.getElementById('xSet');
    var acc = document.getElementById('acSt');
    if (!set || !acc) return;
    var sec = acc.closest ? acc.closest('.sec') : null;
    if (!sec || !set.contains(sec)) return;

    var hasText = (acc.textContent || '').trim().length > 0;
    var acct = sec.querySelector('.acct');
    var hasControl = false;
    if (acct) {
      var ctrls = acct.querySelectorAll('button,a,input,select,textarea');
      for (var i = 0; i < ctrls.length; i++) if (visible(ctrls[i])) { hasControl = true; break; }
    }

    if (!hasText && !hasControl) {
      if (sec.getAttribute('data-bznoacct') === '1') return;
      sec.setAttribute('data-bznoacct', '1');
      sec.setAttribute('data-bzprevdisp', sec.style.display || '');
      sec.style.setProperty('display', 'none', 'important');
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
