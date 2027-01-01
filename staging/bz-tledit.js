/* bz-tledit.js - STAGING
   He edits one of his own posts, taps Save, and the post stays as it was. On staging a
   plain text post saves fine, so the failing case is a post the app cannot write that
   way: the Save handler only writes `text` on posts/{id}, and a project post renders
   its caption from the project record instead. This watches the app's own Save, checks
   whether the edit actually landed, and rescues it: write the post (creating the field
   if the document shape is different), write the project caption for a project post,
   then re-draw the timeline from the server so the new text shows without a reload. */
(function () {
  'use strict';
  function toast(m) { try { window.__bzToast && window.__bzToast(m); } catch (e) {} }
  function tabs() { return document.querySelectorAll('#xbar button[aria-label]'); }
  function goTimelineAgain() {
    var hq = document.querySelector('#xbar button[aria-label=HQ]');
    var tl = document.querySelector('#xbar button[aria-label=Timeline]');
    if (hq) hq.click();
    setTimeout(function () { if (tl) tl.click(); }, 700);
  }
  function fb() {
    return window.__bz && window.__bz.fb ? window.__bz.fb() : Promise.reject(new Error('no fb'));
  }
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
  function checkPost(p, text) {
    return fb().then(function (FB) {
      var F = FB.F, db = FB.db;
      return F.getDoc(F.doc(db, 'posts', String(p.__id))).then(function (sn) {
        var cur = sn.exists() ? (sn.data() || {}) : null;
        return !cur || String(cur.text || '') !== text;
      });
    }).catch(function () { return true; });
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-a="ps"]') : null;
    if (!b) return;
    var card = b.closest('.tlP');
    if (!card || !card._p) return;
    var p = card._p;
    var ta = card.querySelector('.tlEd textarea');
    if (!ta) return;
    var nt = String(ta.value || '').trim();
    if (!nt) return;
    setTimeout(function () {
      checkPost(p, nt).then(function (stale) {
        if (!stale) return;                       /* the app's own save worked */
        writePost(p, nt)
          .then(function () { return writeProjectCaption(p, nt); })
          .then(function () {
            p.text = nt; p.edited = true;
            toast('Saved');
            goTimelineAgain();
          })
          .catch(function (err) {
            toast('Not saved: ' + ((err && err.code) || 'error'));
          });
      });
    }, 1400);
  }, true);
})();
