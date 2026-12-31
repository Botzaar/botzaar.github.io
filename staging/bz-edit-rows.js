/* bz-edit-rows.js - 2360 STAGING
   Edit profile: every field shows its name beside the box instead of floating inside it, and there is
   a "Change username" row with a small Set button that applies a new @handle.

   The handle is written through the app's own claim path - the same one the sign-up step and the Set
   username row use: reserve handles/{name} only if it is free, refuse a name owned by someone else,
   refuse reserved words, then stamp the account and the device and free the old handle. Nothing is
   written until the claim is committed. */
(function () {
  'use strict';
  if (window.__bzEditRows) return;
  window.__bzEditRows = 1;

  var RX = /^[a-z0-9_]{3,20}$/;
  var RESERVED = ['admin', 'boss', 'botzaar', 'root', 'support', 'instinct', 'system', 'official', 'moderator', 'null', 'undefined'];
  var FIELDS = [
    { id: 'ppName', label: 'Botzaar name' },
    { id: 'ppAge', label: 'Age' },
    { id: 'ppBio', label: 'About me' },
    { id: 'ppEmail', label: 'Email address' }
  ];

  function $(id) { return document.getElementById(id); }
  function me() { try { return (window.__bz && window.__bz.user && window.__bz.user()) || null; } catch (e) { return null; } }
  function rd(k) {
    try {
      var v = localStorage.getItem(k); if (!v) return '';
      v = String(v); if (v.charAt(0) === '"') { try { v = JSON.parse(v); } catch (e) { v = v.replace(/^"|"$/g, ''); } }
      return String(v || '');
    } catch (e) { return ''; }
  }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(String(v))); } catch (e) {} }

  function style() {
    if ($('bzEditRowsCss')) return;
    var st = document.createElement('style');
    st.id = 'bzEditRowsCss';
    st.textContent =
      '#pp .bzEr{display:flex;align-items:center;gap:12px;margin-top:10px}' +
      '#pp .bzEr:first-child{margin-top:0}' +
      '#pp .bzEl{flex:0 0 104px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#8fa0c8;font-weight:700;line-height:1.25}' +
      '#pp .bzEr input,#pp .bzEr textarea{flex:1 1 auto;min-width:0;margin:0!important}' +
      '#pp .bzEr .bzSet{flex:0 0 auto;height:34px;padding:0 14px;border-radius:10px;border:1px solid #5fd0c4;background:transparent;color:#5fd0c4;font:inherit;font-size:12.5px;font-weight:700}' +
      '#pp .bzEr .bzSet[disabled]{opacity:.5}' +
      '#pp .bzEr .bzSet.on{background:#5fd0c4;color:#06211d}' +
      '#pp .bzUm{flex:1 1 auto;min-width:0;font-size:12px;color:#7f8db0;line-height:1.35;padding-inline-start:116px;margin-top:2px}' +
      '#pp .bzUm.err{color:#ffb86b}';
    document.head.appendChild(st);
  }

  /* put a name beside a box, once */
  function rowIt(f) {
    var input = $(f.id);
    if (!input || !input.parentNode) return;
    var row = input.parentNode;
    if (row && row.classList && row.classList.contains('bzEr')) return;
    var wrap = document.createElement('div');
    wrap.className = 'bzEr';
    wrap.setAttribute('data-bzrow', f.id);
    var lb = document.createElement('span');
    lb.className = 'bzEl';
    lb.textContent = f.label;
    row.insertBefore(wrap, input);
    wrap.appendChild(lb);
    wrap.appendChild(input);
    input.setAttribute('placeholder', '');
    input.setAttribute('aria-label', f.label);
  }

  /* the label above the email box is the old way of doing this; the row replaces it */
  function dropOldEmailLabel() {
    Array.prototype.forEach.call(document.querySelectorAll('#pp .emL'), function (l) { l.style.display = 'none'; });
  }

  function usernameRow() {
    if ($('bzUnRow')) return;
    var host = $('ppEmail') || $('ppBio') || $('ppName');
    if (!host) return;
    var anchor = host.closest ? host.closest('.bzEr') : null;
    var row = document.createElement('div');
    row.className = 'bzEr';
    row.id = 'bzUnRow';
    row.innerHTML = '<span class="bzEl">Change username</span>' +
      '<input id="bzUnIn" maxlength="20" autocomplete="off" spellcheck="false" dir="ltr" aria-label="Change username">' +
      '<button type="button" class="bzSet" id="bzUnGo">Set</button>';
    var msg = document.createElement('div');
    msg.className = 'bzUm';
    msg.id = 'bzUnMsg';
    msg.style.cssText = 'flex:0 0 100%;padding-inline-start:106px;margin-top:-2px';
    var holder = document.createElement('div');
    holder.id = 'bzUnHolder';
    holder.appendChild(row);
    holder.appendChild(msg);
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(holder, anchor.nextSibling);
    else host.parentNode.appendChild(holder);

    var inp = $('bzUnIn'), go = $('bzUnGo');
    inp.value = rd('femo-handle-v1').replace(/^@/, '').trim().toLowerCase();
    inp.addEventListener('input', function () {
      var v = String(inp.value || '').toLowerCase().trim();
      inp.value = v;
      go.disabled = !(RX.test(v) && RESERVED.indexOf(v) < 0);
      msg.className = 'bzUm';
      msg.textContent = RX.test(v) && RESERVED.indexOf(v) < 0 ? '' : '3 to 20 lowercase letters, numbers or underscore.';
      go.classList.remove('on');
    });
    go.disabled = !RX.test(inp.value);
    go.addEventListener('click', function () { apply(inp, go, msg); });
  }

  function say(msg, text, bad) {
    msg.textContent = text;
    msg.className = bad ? 'bzUm err' : 'bzUm';
  }

  function apply(inp, go, msg) {
    var h = String(inp.value || '').toLowerCase().trim();
    var u = me();
    if (!u) { say(msg, 'Sign in first.', true); return; }
    if (!RX.test(h) || RESERVED.indexOf(h) >= 0) { say(msg, '3 to 20 lowercase letters, numbers or underscore.', true); return; }
    var old = rd('femo-handle-v1').replace(/^@/, '').trim().toLowerCase();
    if (h === old) { say(msg, 'That is your username already.', false); return; }
    go.disabled = true; go.textContent = '...';
    var back = function () { go.textContent = 'Set'; go.disabled = false; };

    window.__bz.fb().then(function (FB) {
      var F = FB.F, db = FB.db;
      var ref = F.doc(db, 'handles', h);
      var read = function () {
        return (F.getDocFromServer ? F.getDocFromServer(ref) : Promise.reject(new Error('x'))).catch(function () { return F.getDoc(ref); });
      };
      return read().then(function (sn) {
        var owner = '';
        try { owner = (sn && sn.exists && sn.exists()) ? String((sn.data() || {}).uid || '') : ''; } catch (e) { owner = ''; }
        if (owner && owner !== u.uid) { var e1 = new Error('taken'); e1.bz = 'taken'; throw e1; }
        if (owner === u.uid) return 'mine';
        return F.setDoc(ref, { uid: u.uid, created: Date.now() }).then(read).then(function (v) {
          var w = '';
          try { w = (v && v.exists && v.exists()) ? String((v.data() || {}).uid || '') : ''; } catch (e) { w = ''; }
          if (w && w !== u.uid) { var e2 = new Error('taken'); e2.bz = 'taken'; throw e2; }
          return 'ok';
        });
      }).then(function () {
        wr('femo-handle-v1', h);
        wr('femo-handle-st-v1', 'claimed');
        try { localStorage.setItem('femo-handle-uid-v1', String(u.uid)); } catch (e) {}
        var patch = {};
        patch['femo-handle-v1'] = JSON.stringify(h);
        patch['femo-handle-st-v1'] = JSON.stringify('claimed');
        var refused = [];
        var keep = function (label) {
          return function (e) {
            refused.push(label + ' (' + String((e && (e.code || e.message)) || 'refused') + ')');
          };
        };
        var writes = [
          F.setDoc(F.doc(db, 'users', u.uid), { data: patch, acct: patch }, { merge: true }).catch(keep('the account record')),
          F.setDoc(F.doc(db, 'publicProfiles', u.uid), { handle: h, uid: u.uid, ts: Date.now() }, { merge: true }).catch(keep('the public profile record'))
        ];
        /* one reservation per member: the handle he just left is freed */
        try {
          writes.push(F.getDocs(F.query(F.collection(db, 'handles'), F.where('uid', '==', u.uid))).then(function (sn) {
            var ps = [];
            sn.forEach(function (d) { if (String(d.id).toLowerCase() !== h) ps.push(F.deleteDoc(F.doc(db, 'handles', d.id)).catch(keep('freeing the old username'))); });
            return Promise.all(ps);
          }).catch(function () {}));
        } catch (e) {}
        return Promise.all(writes).then(function () {
          if (refused.length) {
            var err3 = new Error('partial');
            err3.bz = 'partial';
            err3.which = refused.join(', ');
            throw err3;
          }
        });
      });
    }).then(function () {
      go.textContent = 'Set'; go.classList.add('on'); go.disabled = false;
      say(msg, 'Saved. You are @' + h + ' now.', false);
      try { var ln = $('xLn'); if (ln) ln.textContent = '@' + h; } catch (e) {}
      try { if (window.__bzPubSync) window.__bzPubSync(); } catch (e) {}
      try { if (window.__bzProfilePaint) window.__bzProfilePaint(); } catch (e) {}
      try { if (window.__bzClaimPaint) window.__bzClaimPaint(); } catch (e) {}
    }).catch(function (err) {
      back();
      var bz = String((err && err.bz) || '');
      if (bz === 'taken') say(msg, 'That username is taken. Try another.', true);
      else if (bz === 'partial') say(msg, 'Your username was reserved, but the server refused to save ' + String(err && err.which || 'part of it') + '. Tell us and we will fix it.', true);
      else say(msg, 'The server refused that username just now. Try again in a moment.', true);
    });
  }


  /* Settings / Instinct connection: Copy, Revoke and Choose another agent share one row instead of
     each taking a full-width row. Show API key and the masked key line stay full width above them.
     Only layout is set here: display is left alone, so a button the app hides stays hidden. */
  function connRow() {
    var copy = $('bzKeyCopy2'), rev = $('iaRev'), conn = $('iaConn');
    if (!copy || !rev || !conn) return;
    var row = $('bzConnRow');
    if (!row) {
      row = document.createElement('div');
      row.id = 'bzConnRow';
      row.style.cssText = 'display:flex;gap:8px;margin-top:8px;align-items:stretch';
      if (rev.parentNode) rev.parentNode.insertBefore(row, rev);
      else return;
    }
    [copy, rev, conn].forEach(function (b) {
      if (b.parentNode !== row) row.appendChild(b);
      b.style.setProperty('flex', '1 1 0', 'important');
      b.style.setProperty('width', 'auto', 'important');
      b.style.setProperty('min-width', '0', 'important');
      b.style.setProperty('margin', '0', 'important');
      b.style.setProperty('padding', '11px 6px', 'important');
      b.style.setProperty('border-radius', '12px', 'important');
      b.style.setProperty('border', '1px solid #3a4468', 'important');
      b.style.setProperty('background', '#161c2e', 'important');
      b.style.setProperty('color', '#fff', 'important');
      b.style.setProperty('font-size', '11.5px', 'important');
      b.style.setProperty('line-height', '1.15', 'important');
      b.style.setProperty('white-space', 'normal', 'important');
    });
  }

  function run() {
    try {
      var any = false;
      for (var i = 0; i < FIELDS.length; i++) if ($(FIELDS[i].id)) any = true;
      if (!any) return;
      style();
      /* a row left empty by the form re-parenting a field is taken away, so the form never shows a gap */
      Array.prototype.forEach.call(document.querySelectorAll('#pp .bzEr'), function (r) {
        if (!r.querySelector('input,textarea')) r.parentNode && r.parentNode.removeChild(r);
      });
      var holder = $('bzUnHolder');
      if (holder && !holder.querySelector('input')) { if (holder.parentNode) holder.parentNode.removeChild(holder); }
      for (var j = 0; j < FIELDS.length; j++) rowIt(FIELDS[j]);
      dropOldEmailLabel();
      usernameRow();
      connRow();
    } catch (e) {}
  }

  setInterval(run, 700);
  if (document.readyState !== 'loading') setTimeout(run, 300);
  else document.addEventListener('DOMContentLoaded', run);
})();
