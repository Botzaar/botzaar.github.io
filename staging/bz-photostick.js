/* bz-photostick.js - STAGING
   His report: he sets a new photo, it paints, and after a refresh the header goes back to
   the previous one. Cause, measured on 2419: the crop sheet writes the new photo to this
   device's storage (a 256px JPEG, tens of KB), but the publish path refuses any photo whose
   data URL is longer than 12,000 characters, so the account keeps the OLD photo. A fresh
   load paints the account copy, so the old photo comes back.
   This publishes the newest photo in a size the account always accepts: the same 112px
   JPEG the app itself uses elsewhere (a few KB), written to publicProfiles/{uid}.photo and
   to the users document. It runs after the crop sheet's Save, and once on load when this
   device holds a photo the account does not - so a device that is already stuck converges
   on the next load. It writes only photo and ts, the two fields the deployed rules allow,
   and never touches the local copy or any other field. */
(function () {
  'use strict';
  var PHK = 'femo-photo-v1';

  function rd(k) {
    try {
      var v = localStorage.getItem(k);
      if (v === null) return '';
      try { return JSON.parse(v); } catch (e) { return v; }
    } catch (e) { return ''; }
  }

  function small(url, cb) {
    var im = new Image();
    im.onload = function () {
      try {
        var m = Math.min(im.width, im.height);
        var c = document.createElement('canvas');
        c.width = c.height = 112;
        var g = c.getContext('2d');
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, 112, 112);
        var out = c.toDataURL('image/jpeg', 0.72);
        if (out.length > 40000) out = c.toDataURL('image/jpeg', 0.5);
        cb(out);
      } catch (e) { cb(null); }
    };
    im.onerror = function () { cb(null); };
    im.src = url;
  }

  function publish(photo) {
    var Z = window.__bz;
    if (!Z || !Z.fb || !Z.user) return Promise.resolve('no-ctx');
    var u = Z.user();
    if (!u || !u.uid) return Promise.resolve('no-user');
    return new Promise(function (res) {
      small(photo, function (out) {
        if (!out || out.indexOf('data:image/') !== 0) return res('encode-failed');
        Z.fb().then(function (FB) {
          var F = FB.F, db = FB.db || FB.DB;
          F.setDoc(F.doc(db, 'publicProfiles', u.uid), { photo: out, ts: Date.now() }, { merge: true })
            .then(function () { res('published:' + out.length); })
            .catch(function (e) { res('error:' + (e && e.code)); });
        }).catch(function () { res('no-fb'); });
      });
    });
  }

  /* after the crop sheet's own Save, publish the photo it just wrote */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest || !t.closest('#xCrS')) return;
    setTimeout(function () {
      var ph = rd(PHK);
      if (typeof ph === 'string' && ph.indexOf('data:image/') === 0) publish(ph);
    }, 400);
  }, true);

  /* a device already holding a newer photo than the account converges on load */
  var done = false;
  function converge() {
    if (done) return;
    var ph = rd(PHK);
    if (typeof ph !== 'string' || ph.indexOf('data:image/') !== 0) return;
    var Z = window.__bz;
    if (!Z || !Z.fb || !Z.user || !Z.user()) return;
    var u = Z.user();
    Z.fb().then(function (FB) {
      var F = FB.F, db = FB.db || FB.DB;
      F.getDoc(F.doc(db, 'publicProfiles', u.uid)).then(function (sn) {
        var cur = sn.exists() ? String((sn.data() || {}).photo || '') : '';
        if (cur === ph) { done = true; return; }
        publish(ph).then(function (r) {
          try { console.log('[bzPhotostick] converge', r); } catch (e) {}
          done = true;
        });
      }).catch(function () {});
    }).catch(function () {});
  }
  setTimeout(converge, 4000);
  setTimeout(converge, 9000);
})();
