/* bz-photostick.js - STAGING
   His report: he sets a new photo, it paints, and after a refresh the header goes back to the
   previous one. Cause, measured on 2419: the crop sheet writes the new photo to this device
   (a 256px JPEG, tens of KB), but the publish path refuses any photo whose data URL is longer
   than 12,000 characters, so the account keeps the OLD photo. A fresh load paints the account
   copy, so the old photo comes back. Measured: a 46,909-character local photo left the
   account at its previous 2,635 characters.
   This publishes the newest photo in a size the account always accepts - the same 112px JPEG
   the app itself uses elsewhere, about 4 KB - to publicProfiles/{uid}.photo with ts. It watches
   this device's copy and publishes when it changes, and once per load when the account does not
   already hold that photo, so a device that is already stuck converges without the member
   doing anything. It writes only photo and ts, the fields the deployed rules allow, and never
   touches the local copy or any other field. At most two writes per load. */
(function () {
  'use strict';
  var PHK = 'femo-photo-v1';

  function rd() {
    try {
      var v = localStorage.getItem(PHK);
      if (v === null) return '';
      try { return JSON.parse(v); } catch (e) { return v; }
    } catch (e) { return ''; }
  }

  function encode(url) {
    return new Promise(function (res) {
      var im = new Image();
      im.onload = function () {
        try {
          /* 2430: the circle draws at 280px inside a 320 box, which is 560px on a 2x phone, so the
             account copy is published at 560 instead of 112. The deployed publicProfiles rule still
             caps the photo at 60,000 characters, so the encode steps down in quality and then in size
             until it fits well under that - never a refusal, and never a silent drop. */
          var m = Math.min(im.width, im.height);
          var side = 560;
          var c = document.createElement('canvas');
          var g, out;
          function draw(px) {
            c.width = c.height = px;
            g = c.getContext('2d');
            g.imageSmoothingEnabled = true;
            g.imageSmoothingQuality = 'high';
            g.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, px, px);
          }
          draw(side);
          out = c.toDataURL('image/jpeg', 0.82);
          if (out.length > 58000) out = c.toDataURL('image/jpeg', 0.62);
          if (out.length > 58000) { draw(480); out = c.toDataURL('image/jpeg', 0.7); }
          if (out.length > 58000) { draw(384); out = c.toDataURL('image/jpeg', 0.66); }
          res(out);
        } catch (e) { res(null); }
      };
      im.onerror = function () { res(null); };
      im.src = url;
    });
  }

  function ctx() {
    var Z = window.__bz;
    if (!Z || !Z.fb || !Z.user) return null;
    var u = Z.user();
    if (!u || !u.uid) return null;
    return u.uid;
  }

  var seen = null, writes = 0, busy = false;
  function tick() {
    if (busy || writes >= 2) return;
    var uid = ctx();
    if (!uid) return;
    var ph = rd();
    if (typeof ph !== 'string' || ph.indexOf('data:image/') !== 0) return;
    if (ph === seen) return;
    seen = ph;
    busy = true;
    encode(ph).then(function (out) {
      if (!out || out.indexOf('data:image/') !== 0) { busy = false; return; }
      window.__bz.fb().then(function (FB) {
        var F = FB.F, db = FB.db || FB.DB;
        var ref = F.doc(db, 'publicProfiles', uid);
        F.getDoc(ref).then(function (sn) {
          var cur = sn.exists() ? String((sn.data() || {}).photo || '') : '';
          if (cur === out) { busy = false; return; }
          writes++;
          F.setDoc(ref, { photo: out, ts: Date.now() }, { merge: true })
            .then(function () { try { console.log('[bzPhotostick] published', out.length); } catch (e) {} busy = false; })
            .catch(function (e) { try { console.warn('[bzPhotostick]', e && e.code); } catch (x) {} busy = false; });
        }).catch(function () { busy = false; });
      }).catch(function () { busy = false; });
    });
  }

  setInterval(tick, 3000);
  setTimeout(tick, 3500);
  setTimeout(tick, 8000);
})();
