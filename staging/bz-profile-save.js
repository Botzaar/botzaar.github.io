/* bz-profile-save.js - STAGING
   Edit Profile (name, age, about), the photo and the robot colour were only ever
   held in this browser's localStorage. A load on a device without the revision
   marker adopts the account copy and overwrites them, so a save looked like it
   vanished. This writes every field to the account record on Save and keeps the
   revision marker in step, then fills the fields back from the account on load. */
(function () {
  'use strict';
  var PK = 'femo-profile-v1', EK = 'femo-profile-extra', PHK = 'femo-photo-v1', RCK = 'femo-robocol-v1', HK = 'femo-handle-v1', SEEN = 'femo-rev-seen', FRK = 'femo-framecol-v1';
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
      var doc = { ts: now, name: s.pf.name || '', bio: s.ex.bio || '' };
      if (photo) doc.photo = photo;
      if (/^#[0-9A-Fa-f]{6}$/.test(String(rc))) doc.robotColour = String(rc);
      /* uid and handle are set only when the record is created. Writing them back on an existing
         record can be refused by the deployed rules - and a refusal there is silent, which is how
         a save could look successful and then be gone after a reload. */
      var errs = [];
      /* 2425 DIAGNOSTIC: the toast carries the worker's own words and the names of the keys the
         payload put on the wire, so one save reports both what was refused and what was sent.
         Key names only - no values, nothing that is a secret. */
      var sentKeys = [];
      /* 2430: the ring colour was written to this device only - the colour buttons call
         wr('femo-framecol-v1') and nothing ever sent it - so it was right until the page reloaded
         and then came back as the default. It goes into the account with the rest of the profile
         now, under its own key, exactly as the robot colour does. */
      var frameCol = '';
      try { frameCol = String(localStorage.getItem(FRK) || '').replace(/^"|"$/g, ''); } catch (e0) {}
      var frameOk = /^#[0-9A-Fa-f]{6}$/.test(frameCol);
      var users = { updated: now, ownerId: uid, gen: 2 };
      users['data.' + PK] = JSON.stringify(s.pf);
      users['data.' + EK] = JSON.stringify(s.ex);
      if (photo) users['data.' + PHK] = JSON.stringify(photo);
      if (doc.robotColour) users['data.' + RCK] = doc.robotColour;
      if (frameOk) users['data.' + FRK] = frameCol;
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
        if (frameOk) merged[FRK] = frameCol;
        users.data = merged;
        sentKeys = Object.keys(users);
        try { window.__bzSaveSent = { keys: sentKeys, at: now }; } catch (e0) {}
        return F.setDoc(F.doc(db, 'users', uid), users, { merge: true });
      });
      var profRef = F.doc(db, 'publicProfiles', uid);
      var profWrite = F.getDoc(profRef).then(function (sn) {
        var body = { ts: doc.ts, name: doc.name, bio: doc.bio };
        if (!sn.exists()) { body.uid = uid; if (handle) body.handle = handle; }
        if (doc.photo) body.photo = doc.photo;
        if (doc.robotColour) body.robotColour = doc.robotColour;
        return F.setDoc(profRef, body, { merge: true }).catch(function (e) {
          errs.push('publicProfiles:' + (e && e.code || 'error') + (e && e.message ? ' "' + String(e.message).slice(0, 200) + '"' : ''));
          try { console.warn('[bzProfileSave] publicProfiles', e && e.code, e && e.message); } catch (x) {}
        });
      });
      return Promise.all([
        profWrite,
        usersWrite.catch(function (e) {
          errs.push('users:' + (e && e.code || 'error') + (e && e.message ? ' "' + String(e.message).slice(0, 200) + '"' : ''));
          try { console.warn('[bzProfileSave] users', e && e.code, e && e.message); } catch (x) {}
        })
      ]).then(function () {
        wr(SEEN, String(now));
        /* the toast tells the truth: success only when the account is read back holding what we
           wrote. A refused write is reported as such instead of claiming it was saved. */
        return F.getDoc(profRef).then(function (sn) {
          var d = (sn.exists() && sn.data()) || {};
          var okName = !doc.name || String(d.name || '') === String(doc.name);
          var okBio = !doc.bio || String(d.bio || '') === String(doc.bio);
          var okRc = !doc.robotColour || String(d.robotColour || '') === String(doc.robotColour);
          var okPhoto = !doc.photo || String(d.photo || '').length > 0;
          var ok = !errs.length && okName && okBio && okRc && okPhoto;
          busy = false;
          try {
            if (ok) window.__bzToast && window.__bzToast('Saved to your account');
            else window.__bzToast && window.__bzToast('Saved on this device only - the account did not take it [' + (errs.length ? errs.join(' ') : 'read-back mismatch') + '] sent: ' + (sentKeys.length ? sentKeys.join(',') : 'none'));
          } catch (e) {}
          try { window.__bzSaveReport = { ok: ok, errs: errs, sentKeys: sentKeys, doc: { name: d.name || null, rc: d.robotColour || null, photoLen: String(d.photo || '').length } }; } catch (e) {}
          return ok;
        }).catch(function () {
          busy = false;
          try { window.__bzToast && window.__bzToast('Saved on this device only - could not read the account back'); } catch (e) {}
          return false;
        });
      }).catch(function (e) {
        busy = false;
        try { window.__bzToast && window.__bzToast('Could not save: ' + (e && e.code || 'error') + (e && e.message ? ' "' + String(e.message).slice(0, 200) + '"' : '') + ' sent: ' + (sentKeys.length ? sentKeys.join(',') : 'none')); } catch (x) {}
        return false;
      });
    });
  }
  window.__bzProfileSave = saveAll;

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
        /* the frame colour lives on the users document, so this half has to run even when the
           public profile document is not there; before, a missing one returned here and the colour
           was never read back. */
        var x = (sn && sn.exists() && sn.data()) || {};
        try {
          var udoc = (usn && usn.exists() && usn.data()) || {};
          var ud = udoc.data || {};
          var accExtra = {};
          if (ud[EK]) accExtra = JSON.parse(ud[EK]) || {};
          if (accExtra.bio && !x.bio) x.bio = accExtra.bio;
          if (!x.photo && ud[PHK]) { try { x.photo = JSON.parse(ud[PHK]); } catch (e2) { x.photo = ud[PHK]; } }
          if (!x.robotColour && ud[RCK]) x.robotColour = ud[RCK];
          if (!x.name && ud[PK]) { try { var _p = JSON.parse(ud[PK]); if (_p && _p.name) x.name = _p.name; } catch (e3) {} }
        } catch (e) {}
        hydrated = true;
        var pf = rd(PK, {}) || {}, ex = rd(EK, {}) || {}, ch = false;
        if (x.name && !String(pf.name || '').trim()) { pf.name = String(x.name).slice(0, 20); ch = true; }
        if (x.bio !== undefined && !String(ex.bio || '').trim()) { ex.bio = String(x.bio).slice(0, 80); ch = true; }
        if (ch) { wr(PK, pf); wr(EK, ex); }
        if (x.photo && !localStorage.getItem(PHK)) { wr(PHK, JSON.stringify(String(x.photo))); ch = true; }
        if (x.robotColour && !localStorage.getItem(RCK)) { wr(RCK, String(x.robotColour)); ch = true; }
        /* 2442: the ring colour was written to the account but never read back from it, so a device
           without the local copy (a new phone, or a browser that cleared its storage) showed the
           default ring again after a reload. It comes back from the account now, like the photo. */
        if (ud[FRK] && /^#[0-9A-Fa-f]{6}$/.test(String(ud[FRK])) && !localStorage.getItem(FRK)) {
          wr(FRK, String(ud[FRK])); ch = true;
        }
        var n = $('ppName'); if (n && !String(n.value || '').trim() && x.name) { n.value = x.name; n.dispatchEvent(new Event('input', { bubbles: true })); ch = true; }
        var b = $('ppBio'); if (b && !String(b.value || '').trim() && x.bio) { b.value = x.bio; b.dispatchEvent(new Event('input', { bubbles: true })); ch = true; }
        if (ch) {
          try { window.__bzShowPhoto && window.__bzShowPhoto(); } catch (e) {}
          try { window.__bzPaintHead && window.__bzPaintHead(); } catch (e) {}
          try { window.__bzAvRefresh && window.__bzAvRefresh(); } catch (e) {}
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
    if (t.closest('#xCol') && t.closest('button[data-c],button[data-r]')) setTimeout(saveAll, 300);
  }, true);

  setTimeout(hydrate, 2500);
  setInterval(hydrate, 8000);
})();
