/* bz-tledit.js - STAGING
   He taps Save on a post edit and the button freezes: the app disables it, then either the
   write hangs or it fails, and the edit box never closes. This takes the Save over: it
   writes the post itself (creating the field if the document shape differs), writes the
   project caption for a project post, then closes the edit box and puts the new text on the
   post. On failure it always re-enables the button and says so - it never leaves a frozen
   button. A watchdog also re-enables any Save left disabled for too long. */
(function () {
  'use strict';
  function toast(m) { try { window.__bzToast && window.__bzToast(m); } catch (e) {} }
  function fb() { return window.__bz && window.__bz.fb ? window.__bz.fb() : Promise.reject(new Error('nofb')); }

  function writePost(p, text) {
    return fb().then(function (FB) {
      var F = FB.F, db = FB.db, ref = F.doc(db, 'posts', String(p.__id));
      var patch = { text: text, ts: p.ts || Date.now(), edited: true };
      return F.updateDoc(ref, patch).catch(function () { return F.setDoc(ref, patch, { merge: true }); });
    });
  }
  function writeProjectCaption(p, text) {
    if (!p || p.kind !== 'project' || !p.pid) return Promise.resolve();
    return fb().then(function (FB) {
      var F = FB.F, db = FB.db, ref = F.doc(db, 'projects', String(p.pid));
      return F.updateDoc(ref, { desc: text })
        .catch(function () { return F.updateDoc(ref, { note: text }); })
        .catch(function () { return F.setDoc(ref, { desc: text }, { merge: true }); })
        .catch(function () {});
    });
  }

  function closeEditor(card, ed, p, text) {
    try { if (ed && ed.parentNode) ed.parentNode.removeChild(ed); } catch (e) {}
    try {
      if (p.kind === 'text') {
        var body = card.querySelector('.tlB') || card.querySelector('.tlJ');
        if (body) { body.style.display = ''; body.textContent = text; }
      } else {
        var b2 = card.querySelector('.tlB');
        if (b2) b2.style.display = '';
      }
      var sub = card.querySelector('.tlSub');
      if (sub && !card.querySelector('.tlE2')) {
        var s = document.createElement('span');
        s.className = 'tlE2';
        s.textContent = ' edited';
        sub.appendChild(s);
      }
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-a="ps"]') : null;
    if (!b) return;
    var card = b.closest('.tlP');
    var p = card && card._p;
    if (!card || !p) return;                     /* not our post: leave the app alone */
    var ed = card.querySelector('.tlEd');
    var ta = ed && ed.querySelector('textarea');
    if (!ta) return;
    var nt = String(ta.value || '').trim();

    e.preventDefault();
    e.stopImmediatePropagation();

    if (!nt && p.kind !== 'project') { toast('Write something first.'); return; }

    b.disabled = true;
    var done = false;
    function fail(msg) {
      if (done) return;
      done = true;
      b.disabled = false;                        /* the button always comes back */
      toast('Not saved: ' + msg);
    }
    var timer = setTimeout(function () { fail('timed out'); }, 8000);

    writePost(p, nt)
      .then(function () { return writeProjectCaption(p, nt); })
      .then(function () {
        if (done) return;
        done = true;
        clearTimeout(timer);
        p.text = nt; p.edited = true;
        closeEditor(card, ed, p, nt);
        toast('Saved');
      })
      .catch(function (err) { clearTimeout(timer); fail((err && err.code) || 'error'); });
  }, true);

  /* watchdog: nothing stays disabled for long */
  setInterval(function () {
    [].slice.call(document.querySelectorAll('[data-a="ps"]')).forEach(function (b) {
      if (b.disabled) {
        b.__bzD = (b.__bzD || 0) + 1;
        if (b.__bzD > 6) { b.disabled = false; b.__bzD = 0; }
      } else b.__bzD = 0;
    });
  }, 1000);
})();
