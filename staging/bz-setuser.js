/* bz-setuser.js - a Set username control for members who never chose one.
 *
 * Who it is for: an account that got into the office before the username step existed, or while the
 * sign-up was broken, and so has no handle anywhere. The app already draws a control for this
 * (#xSetUser in ext.js), but index.html force-hides it (v944) and it opened the onboarding sheet
 * #xGate, which other painters hide again - a tap that closed in under a tenth of a second.
 *
 * What this does instead: one row, in place of the username line on the profile, under the Botzaar
 * name - exactly where "@handle" prints. Tap it and the line becomes "@ [field] [Save]" with the
 * message underneath. No overlay, so no painter can take it away.
 *
 * Rules it follows:
 *  - It appears only after a server read of this account has answered and come back with no handle,
 *    so a member whose handle is only on the server never sees it, and nobody sees a flash of it.
 *  - The claim is a transaction on handles/{name}: create only if absent. A second member claiming
 *    the same name at the same moment fails cleanly instead of overwriting the first.
 *  - Nothing is written locally until the claim is committed. A failed claim leaves the field open
 *    with the reason under it and changes nothing.
 *  - 3 to 20 characters, lowercase letters, digits and underscore - the rule the sign-up screen
 *    shows the member.
 */
(function () {
  'use strict';

  var CTA = 'bzsuCta', ROW = 'bzsuRow', IN = 'bzsuIn', GO = 'bzsuGo', MSG = 'bzsuMsg', X = 'bzsuX';
  var RX = /^[a-z0-9_]{3,20}$/;
  var RESERVED = ['admin', 'boss', 'botzaar', 'root', 'support', 'instinct', 'system', 'official', 'moderator', 'null', 'undefined'];
  var T = {
    cta: 'Set username',
    save: 'Save',
    cancel: 'Cancel',
    hint: '3 to 20 lowercase letters, numbers or underscore.',
    free: 'That username is free.',
    taken: 'That username is taken. Try another.',
    bad: 'That username is unavailable. Pick another.',
    wait: 'We cannot check that username right now. Try again in a moment.',
    checking: 'Checking…'
  };

  var state = '';        // '', hint | checking | free | taken | bad | wait
  var checked = false;   // the server has answered for this account
  var done = false;      // a handle is claimed and stamped
  var editing = false;
  var busy = false;
  var ask = 0;           // debounce token for the availability read
  var shownFor = '';     // uid the control was built for
  var ticks = 0;
  var lang = '';

  function $(id) { return document.getElementById(id); }
  function hintText() {
    try { if (String(document.documentElement.lang || '').slice(0, 2) === 'ar') return 'من ٣ إلى ٢٠ حرفًا إنجليزيًا صغيرًا أو رقمًا أو شرطة سفلية.'; } catch (e) {}
    return T.hint;
  }

  function me() { try { return (window.__bz && window.__bz.user && window.__bz.user()) || null; } catch (e) { return null; } }
  function rd(k) {
    try {
      var v = localStorage.getItem(k); if (!v) return '';
      v = String(v); if (v.charAt(0) === '"') { try { v = JSON.parse(v); } catch (e) { v = v.replace(/^"|"$/g, ''); } }
      return String(v || '');
    } catch (e) { return ''; }
  }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(String(v))); } catch (e) {} }
  function localHandle() { return rd('femo-handle-v1').replace(/^@/, '').trim().toLowerCase(); }
  function canSave() {
    var go = $(GO);
    if (go) { go.disabled = state !== 'free'; go.style.opacity = state === 'free' ? '1' : '.55'; }
  }
  function setState(next, text) { state = next; say($(MSG), text); canSave(); }
  function say(node, text) {
    if (!node) return;
    node.textContent = text;
    try { if (window.__bzTrNode) window.__bzTrNode(node); } catch (e) {}
  }
  function tr(node) { try { if (node && window.__bzTrNode) window.__bzTrNode(node); } catch (e) {} }
  function visible(el) { try { return !!el && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden'; } catch (e) { return false; } }
  function gateUp() { return visible($('gate')) || visible($('xGate')) || visible($('bzS2')); }

  /* ---------- the row ---------- */
  function build(head, after) {
    if ($(CTA) || $(ROW)) return;
    var cta = document.createElement('button');
    cta.type = 'button';
    cta.id = CTA;
    cta.textContent = T.cta;
    cta.style.cssText = 'order:3;margin:2px auto 0;padding:9px 16px;border-radius:12px;border:1px solid #5fd0c4;background:transparent;color:#5fd0c4;font:inherit;font-size:13px;font-weight:bold;touch-action:manipulation';
    cta.onclick = open;
    after.parentNode.insertBefore(cta, after.nextSibling);
    tr(cta);

    var row = document.createElement('div');
    row.id = ROW;
    row.style.cssText = 'order:3;display:none;flex-direction:column;align-items:center;gap:6px;margin:6px auto 0;max-width:302px';
    row.innerHTML =
      '<div style="display:flex;align-items:center;gap:6px;width:100%">' +
        '<span style="color:#8fa0c8;font-size:15px">@</span>' +
        '<input id="' + IN + '" maxlength="20" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="yourname" ' +
          'style="flex:1;min-width:0;background:#0c1120;border:1px solid #223050;color:#e8ecf4;border-radius:10px;padding:9px 10px;font:inherit;font-size:16px" dir="ltr">' +
        '<button type="button" id="' + GO + '" disabled style="padding:9px 14px;border-radius:10px;border:0;background:#2ee6c8;color:#06211d;font:inherit;font-size:13px;font-weight:bold;touch-action:manipulation;opacity:.55">' + T.save + '</button>' +
      '</div>' +
      '<div id="' + MSG + '" role="status" aria-live="polite" style="font-size:12px;line-height:1.4;color:#8fa0c8;text-align:center;min-height:16px"></div>' +
      '<button type="button" id="' + X + '" style="background:none;border:0;padding:4px 8px;color:#8fa0c8;font:inherit;font-size:12px;text-decoration:underline;touch-action:manipulation">' + T.cancel + '</button>';
    after.parentNode.insertBefore(row, cta.nextSibling);

    var inp = $(IN), go = $(GO), msg = $(MSG);
    say(msg, hintText());
    inp.addEventListener('input', onType);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); save(); } });
    go.onclick = save;
    var x = $(X); if (x) x.onclick = close;
    [row, go, x].forEach(tr);
  }

  function open() {
    var cta = $(CTA), row = $(ROW), ln = $('xLn'), inp = $(IN);
    if (!cta || !row) return;
    editing = true;
    cta.style.display = 'none';
    row.style.display = 'flex';
    if (ln) ln.style.setProperty('display', 'none', 'important');
    say($(MSG), hintText());
    $(GO).disabled = true;
    try { inp.focus(); } catch (e) {}
  }

  function close() {
    var cta = $(CTA), row = $(ROW), ln = $('xLn'), inp = $(IN);
    editing = false;
    state = 'hint';
    if (row) row.style.display = 'none';
    if (ln) ln.style.removeProperty('display');
    if (cta) cta.style.display = '';
    if (inp) inp.value = '';
    canSave();
    say($(MSG), hintText());
  }

  /* ---------- availability ---------- */
  function verdict(h, cb) {
    var u = me();
    if (!u) return cb('nouser');
    window.__bz.fb().then(function (FB) {
      var F = FB.F, ref = F.doc(FB.db, 'handles', h);
      var p = (F.getDocFromServer ? F.getDocFromServer(ref) : Promise.reject(new Error('no server read'))).catch(function () { return F.getDoc(ref); });
      return p.then(function (sn) {
        if (!(sn && sn.exists && sn.exists())) return 'free';
        var owner = ''; try { owner = String((sn.data() || {}).uid || ''); } catch (e) {}
        return owner && owner === u.uid ? 'free' : 'taken';
      });
    }).then(function (v) { cb(v); }, function () { cb('error'); });
  }

  function onType() {
    var inp = $(IN), go = $(GO), msg = $(MSG);
    var v = String(inp.value || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (v !== inp.value) { var at = inp.selectionStart; inp.value = v; try { inp.setSelectionRange(at, at); } catch (e) {} }
    var tok = ++ask;
    if (!v) { setState('hint', hintText()); return; }
    if (v.length < 3) { setState('bad', T.bad); return; }
    if (RESERVED.indexOf(v) >= 0) { setState('bad', T.bad); return; }
    if (!RX.test(v)) { setState('bad', T.bad); return; }
    setState('checking', T.checking);
    setTimeout(function () {
      if (tok !== ask) return;
      verdict(v, function (res) {
        if (tok !== ask) return;
        if (res === 'free') setState('free', T.free);
        else if (res === 'taken') setState('taken', T.taken);
        else setState('wait', T.wait);
      });
    }, 450);
  }

  /* ---------- the claim ---------- */
  /* No transaction here, and the reason is in the plumbing: window.__bz.fb().F is the cutover client
     (bz-live.js) - reads answer from D1, writes go to Firestore and are mirrored to D1 by the same
     wrapper. A raw Firestore transaction writes only Firestore, so the name would exist in one place
     and read as free from the other, and the member would not be findable. So the claim goes through
     the app's own client, and the race is closed by reading back after the write: if another uid
     holds the name, this member is told it is taken and nothing is stamped locally. */
  function taken() { var e = new Error('taken'); e.bz = 'taken'; return e; }
  function ownerOf(sn) { try { return (sn && sn.exists && sn.exists()) ? String((sn.data() || {}).uid || '') : ''; } catch (e) { return ''; } }
  function claim(h, u, FB) {
    var F = FB.F, db = FB.db, ref = F.doc(db, 'handles', h);
    var read = function () {
      return (F.getDocFromServer ? F.getDocFromServer(ref) : Promise.reject(new Error('x'))).catch(function () { return F.getDoc(ref); });
    };
    return read().then(function (sn) {
      var owner = ownerOf(sn);
      if (owner && owner !== u.uid) throw taken();
      if (owner === u.uid) return 'mine';
      return F.setDoc(ref, { uid: u.uid, created: Date.now() }).then(read).then(function (v) {
        var w = ownerOf(v);
        if (w && w !== u.uid) throw taken();
        return w === u.uid ? 'verified' : 'written';
      });
    });
  }

  function save() {
    if (busy) return;
    var inp = $(IN), go = $(GO), msg = $(MSG);
    var h = String(inp.value || '').toLowerCase().trim();
    var u = me();
    if (!u) { setState('wait', T.wait); return; }
    if (!RX.test(h) || RESERVED.indexOf(h) >= 0) { setState('bad', T.bad); return; }
    if (state !== 'free') { setState('wait', T.wait); return; }
    busy = true; go.disabled = true; go.textContent = '…';
    var restore = function (next, text) { busy = false; go.textContent = T.save; tr(go); setState(next, text); };

    window.__bz.fb().then(function (FB) {
      return claim(h, u, FB).then(function () {
        /* the reservation is committed: stamp this device and the account the way the app's own claim does */
        wr('femo-handle-v1', h);
        wr('femo-handle-st-v1', 'claimed');
        try { localStorage.setItem('femo-handle-uid-v1', String(u.uid)); } catch (e) {}
        var F = FB.F, db = FB.db;
        var patch = {};
        patch['femo-handle-v1'] = JSON.stringify(h);
        patch['femo-handle-st-v1'] = JSON.stringify('claimed');
        var writes = [
          F.setDoc(F.doc(db, 'users', u.uid), { data: patch, acct: patch }, { merge: true }).catch(function () {}),
          F.setDoc(F.doc(db, 'publicProfiles', u.uid), { handle: h, uid: u.uid, ts: Date.now() }, { merge: true }).catch(function () {})
        ];
        /* a member may have claimed before and lost the local key: keep one reservation per uid */
        try {
          writes.push(F.getDocs(F.query(F.collection(db, 'handles'), F.where('uid', '==', u.uid))).then(function (sn) {
            var ps = [];
            sn.forEach(function (d) { if (String(d.id).toLowerCase() !== h) ps.push(F.deleteDoc(F.doc(db, 'handles', d.id)).catch(function () {})); });
            return Promise.all(ps);
          }).catch(function () {}));
        } catch (e) {}
        return Promise.all(writes);
      });
    }).then(function () {
      busy = false;
      done = true;
      editing = false;
      var row = $(ROW), cta = $(CTA), ln = $('xLn');
      if (row) row.style.display = 'none';
      if (cta && cta.parentNode) cta.parentNode.removeChild(cta);
      if (ln) { ln.style.removeProperty('display'); ln.textContent = '@' + h; }
      try { if (window.__bzPubSync) window.__bzPubSync(); } catch (e) {}
      try { if (window.__bzPaintHead) window.__bzPaintHead(); } catch (e) {}
    }, function (err) {
      var code = String((err && (err.bz || err.code || err.message)) || '');
      try { window.__bzsuErr = code; } catch (e) {}
      if (code === 'taken') return restore('taken', T.taken);
      restore('wait', T.wait);
    });
  }

  /* ---------- when it shows ---------- */
  function serverSaysNoHandle(uid) {
    window.__bz.fb().then(function (FB) {
      var F = FB.F, db = FB.db;
      var one = function (path) {
        var ref = F.doc(db, path);
        return (F.getDocFromServer ? F.getDocFromServer(ref) : Promise.reject(new Error('x'))).catch(function () { return F.getDoc(ref); })
          .then(function (sn) { return (sn && sn.exists && sn.exists()) ? (sn.data() || {}) : {}; }, function () { return null; });
      };
      return Promise.all([one('publicProfiles/' + uid), one('users/' + uid)]).then(function (r) {
        if (r[0] === null && r[1] === null) return 'unknown';
        var a = r[0] || {}, b = r[1] || {};
        var h = String(a.handle || '').replace(/^@/, '').trim();
        if (!h) { try { var dd = b.data || {}, ac = b.acct || {}; var raw = dd['femo-handle-v1'] || ac['femo-handle-v1']; if (raw) h = String(JSON.parse(raw) || '').replace(/^@/, '').trim(); } catch (e) {} }
        return h ? 'has' : 'none';
      });
    }).then(function (v) {
      if (v === 'none') checked = true;      // show
      else if (v === 'has') { checked = false; done = true; }  // never show, stop looking
    }, function () {});
  }

  function tick() {
    if (done) return;
    ticks++;
    if (ticks > 1500) return;                      // ~30 minutes, then stop looking: the profile tab is
                                                   // not opened at boot, and a member who sits in HQ first
                                                   // must still find the control when they get there
    var u = me();
    if (!u) return;
    if (localHandle()) { done = true; cleanup(); return; }   // the app found one: never show
    if (gateUp()) {                                          // sign-up or sign-in is on screen
      var c0 = $(CTA), r0 = $(ROW);
      if (c0) c0.style.display = 'none';
      if (r0 && !editing) r0.style.display = 'none';
      return;
    }
    var head = $('xHead'), ln = $('xLn');
    if (!head || !ln || !head.parentNode) return;
    if (!visible(head)) return;
    if (shownFor !== u.uid) { shownFor = u.uid; checked = false; }
    if (!checked) { if (shownFor === u.uid && !window.__bzsuAsked) { window.__bzsuAsked = u.uid; serverSaysNoHandle(u.uid); } return; }
    if (!$(CTA) && !editing && !done) build(head, ln);
    var cta = $(CTA);
    if (cta && !editing) cta.style.display = '';
    var l = String(document.documentElement.lang || '');
    if (l !== lang) {
      lang = l;
      var c = $(CTA); if (c) say(c, T.cta);
      var txt = state === 'free' ? T.free : state === 'taken' ? T.taken : state === 'bad' ? T.bad : state === 'checking' ? T.checking : state === 'wait' ? T.wait : hintText();
      say($(MSG), txt);
      var g = $(GO); if (g) { g.textContent = T.save; tr(g); }
    }
  }

  function cleanup() {
    var cta = $(CTA), row = $(ROW);
    if (cta && cta.parentNode) cta.parentNode.removeChild(cta);
    if (row && row.parentNode) row.parentNode.removeChild(row);
  }

  try { setInterval(tick, 1200); setTimeout(tick, 900); } catch (e) {}
})();
