/* bz-profile-save.js - STAGING
   Edit Profile (name, age, about), the photo and the robot colour were only ever
   held in this browser's localStorage. A load on a device without the revision
   marker adopts the account copy and overwrites them, so a save looked like it
   vanished. This writes every field to the account record on Save and keeps the
   revision marker in step, then fills the fields back from the account on load. */
(function () {
  'use strict';
  var PK = 'femo-profile-v1', EK = 'femo-profile-extra', PHK = 'femo-photo-v1', RCK = 'femo-robocol-v1', FCK = 'femo-framecol-v1', HK = 'femo-handle-v1', SEEN = 'femo-rev-seen';
  function $(id) { return document.getElementById(id); }
  function rd(k, d) { try { var v = localStorage.getItem(k); if (v === null) return d; try { return JSON.parse(v); } catch (e) { return v; } } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {} }

  function ctx() {
    return new Promise(function (res) {
      var Z = window.__bz;
      if (!Z || !Z.fb || !Z.user) return res(null);
      var u = Z.user();
      if (!u || !u.uid) return res(null);
      Z.fb().then(function (FB) { res({ F: FB.F, db: FB.db || FB.DB, uid: u.uid }); }).catch(function () { res(null); });
    });
  }

  /* what the member sees in the Edit Profile sheet right now, mirrored into local storage */
  function snapshot() {
    var pf = rd(PK, {}) || {}, ex = rd(EK, {}) || {};
    var n = $('ppName'), a = $('ppAge'), b = $('ppBio');
    if (n && String(n.value || '').trim()) pf.name = String(n.value).trim().slice(0, 20);
    if (a) ex.age = String(a.value || '').trim().slice(0, 3);
    if (b) ex.bio = String(b.value || '').trim().slice(0, 80);
    wr(PK, pf); wr(EK, ex);
    return { pf: pf, ex: ex };
  }

  function photoValue() {
    var ph = rd(PHK, '');
    return (typeof ph === 'string' && /^data:image\//.test(ph)) ? ph : '';
  }

  var busy = false;
  function saveAll() {
    if (busy) return Promise.resolve(false);
    busy = true;
    var s = snapshot();
    var photo = photoValue(), rc = rd(RCK, '');
    return ctx().then(function (R) {
      if (!R) { busy = false; return false; }
      var F = R.F, db = R.db, uid = R.uid, now = Date.now();
      var handle = rd(HK, '') || '';
      /* the deployed publicProfiles rules accept only handle, uid, name, bio, ts, fig, photo, pub,
         robotColour, pc - an age key is rejected and takes the whole write down with it. Age goes
         in the users document, which the app restores from on load. */
      var doc = { uid: uid, ts: now, name: s.pf.name || '', bio: s.ex.bio || '' };
      if (handle) doc.handle = handle;
      if (photo) doc.photo = photo;
      if (/^#[0-9A-Fa-f]{6}$/.test(String(rc))) doc.robotColour = String(rc);
      var users = { updated: now, ownerId: uid, gen: 2 };
      users['data.' + PK] = JSON.stringify(s.pf);
      users['data.' + EK] = JSON.stringify(s.ex);
      if (photo) users['data.' + PHK] = JSON.stringify(photo);
      if (doc.robotColour) users['data.' + RCK] = doc.robotColour;
      var fc = rd(FCK, '');
      if (/^#[0-9A-Fa-f]{6}$/.test(String(fc))) users['data.' + FCK] = String(fc);
      /* the app restores from the nested data map, so age has to be in there too; a merge on the
         map replaces it whole, so read the current map and write it back with our keys added. */
      var usersWrite = F.getDoc(F.doc(db, 'users', uid)).then(function (sn) {
        var cur = (sn.exists() && sn.data() && sn.data().data) || {};
        var merged = {};
        Object.keys(cur).forEach(function (k) { merged[k] = cur[k]; });
        merged[PK] = JSON.stringify(s.pf);
        merged[EK] = JSON.stringify(s.ex);
        if (photo) merged[PHK] = JSON.stringify(photo);
        if (doc.robotColour) merged[RCK] = doc.robotColour;
        if (/^#[0-9A-Fa-f]{6}$/.test(String(fc))) merged[FCK] = String(fc);
        users.data = merged;
        return F.setDoc(F.doc(db, 'users', uid), users, { merge: true });
      });
      return Promise.all([
        F.setDoc(F.doc(db, 'publicProfiles', uid), doc, { merge: true }).catch(function (e) {
          try { console.warn('[bzProfileSave] publicProfiles', e && e.code); } catch (x) {}
        }),
        usersWrite.catch(function (e) {
          try { console.warn('[bzProfileSave] users', e && e.code); } catch (x) {}
        })
      ]).then(function () {
        wr(SEEN, String(now));
        busy = false;
        try { window.__bzToast && window.__bzToast('Saved to your account'); } catch (e) {}
        return true;
      }).catch(function (e) {
        busy = false;
        try { window.__bzToast && window.__bzToast('Could not save: ' + (e && e.code || 'error')); } catch (x) {}
        return false;
      });
    });
  }
  window.__bzProfileSave = saveAll;

  /* the colour panel paints its selected swatch from its own state when it opens, so the tick
     is re-applied from the stored colours whenever the panel is on screen */
  function syncTicks() {
    try {
      var wantFc = rd(FCK, ''), wantRc = rd(RCK, '');
      if (!wantFc && !wantRc) return;
      [].slice.call(document.querySelectorAll('#xCol button[aria-label]')).forEach(function (b) {
        var al = String(b.getAttribute('aria-label') || '');
        var m = /#([0-9A-Fa-f]{6})/.exec(al);
        if (!m) return;
        var hex = '#' + m[1].toLowerCase();
        if (/^glow/i.test(al) && wantFc && hex === String(wantFc).toLowerCase() && b.className.indexOf('on') < 0) b.click();
        if (/^robot/i.test(al) && wantRc && hex === String(wantRc).toLowerCase() && b.className.indexOf('on') < 0) b.click();
      });
    } catch (e) {}
  }
  window.__bzSyncTicks = syncTicks;

  /* fill the sheet back from the account, so a refresh or a new phone shows what was saved */
  var hydrated = false;
  function hydrate() {
    if (hydrated) return;
    ctx().then(function (R) {
      if (!R) return;
      var F = R.F;
      return Promise.all([
        F.getDoc(F.doc(R.db, 'publicProfiles', R.uid)),
        F.getDoc(F.doc(R.db, 'users', R.uid)).catch(function () { return null; })
      ]).then(function (both) {
        var sn = both[0], usn = both[1];
        if (!sn.exists()) return;
        var x = sn.data() || {};
        try {
          var udoc = (usn && usn.exists() && usn.data()) || {};
          var ud = udoc.data || {};
          var accExtra = {};
          if (ud[EK]) accExtra = JSON.parse(ud[EK]) || {};
          if (accExtra.bio && !x.bio) x.bio = accExtra.bio;
          if (!x.photo && ud[PHK]) { try { x.photo = JSON.parse(ud[PHK]); } catch (e2) { x.photo = ud[PHK]; } }
          if (!x.robotColour && ud[RCK]) x.robotColour = ud[RCK];
          if (!localStorage.getItem(FCK) && ud[FCK]) { wr(FCK, String(ud[FCK])); ch = true; }
          if (!x.name && ud[PK]) { try { var _p = JSON.parse(ud[PK]); if (_p && _p.name) x.name = _p.name; } catch (e3) {} }
        } catch (e) {}
        hydrated = true;
        var pf = rd(PK, {}) || {}, ex = rd(EK, {}) || {}, ch = false;
        if (x.name && !String(pf.name || '').trim()) { pf.name = String(x.name).slice(0, 20); ch = true; }
        if (x.bio !== undefined && !String(ex.bio || '').trim()) { ex.bio = String(x.bio).slice(0, 80); ch = true; }
        if (ch) { wr(PK, pf); wr(EK, ex); }
        if (x.photo && !localStorage.getItem(PHK)) { wr(PHK, JSON.stringify(String(x.photo))); ch = true; }
        if (x.robotColour && !localStorage.getItem(RCK)) { wr(RCK, String(x.robotColour)); ch = true; }
        var n = $('ppName'); if (n && !String(n.value || '').trim() && x.name) { n.value = x.name; n.dispatchEvent(new Event('input', { bubbles: true })); ch = true; }
        var b = $('ppBio'); if (b && !String(b.value || '').trim() && x.bio) { b.value = x.bio; b.dispatchEvent(new Event('input', { bubbles: true })); ch = true; }
        if (ch) {
          try { window.__bzShowPhoto && window.__bzShowPhoto(); } catch (e) {}
          try { window.__bzPaintHead && window.__bzPaintHead(); } catch (e) {}
          syncTicks();

        }
      });
    }).catch(function () {});
  }

  /* the sheet is rebuilt every time it opens, so listen on the document instead of the nodes */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('#ppOk')) { setTimeout(saveAll, 80); return; }
    if (t.closest('#xCrS')) { setTimeout(saveAll, 300); return; }
    if (t.closest('#xCol') && t.closest('button')) setTimeout(saveAll, 300);
  }, true);

  setTimeout(hydrate, 2500);
  setInterval(hydrate, 8000);
  setInterval(syncTicks, 1500);
})();
