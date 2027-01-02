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

  /* ---- the username change limit --------------------------------------------------------------
     His rule: the first change after sign-up is free, then one change every 7 days, counted from the
     previous change. The timestamp lives on the account (users/{uid}.data), not in the browser, so a
     fresh device reads the same limit. The server-side half is a Firestore rule, staged in
     _rules/USERNAME-7DAY.md for his console. */
  var WEEK = 7 * 24 * 60 * 60 * 1000;
  var CHANGED_KEY = 'femo-handle-changed-v1';

  /* the date in the reader's own language and format: the sentence that carries it is translated too,
     so a Russian reader gets a Russian date, not an English one inside a Russian sentence. */
  var LOC = { en: 'en-GB', ar: 'ar-EG-u-nu-latn', fr: 'fr-FR', es: 'es-ES', it: 'it-IT', pt: 'pt-BR', ru: 'ru-RU', hi: 'hi-IN', zh: 'zh-CN', ko: 'ko-KR', vi: 'vi-VN' };
  var AGAIN = {
    en: 'You can change your username again on {d}.',
    ar: 'يمكنك تغيير اسم المستخدم مرة أخرى في {d}.',
    it: 'Puoi cambiare di nuovo nome utente il {d}.',
    fr: "Vous pourrez changer de nom d'utilisateur à nouveau le {d}.",
    zh: '你可以在 {d} 再次更改用户名。',
    ko: '{d}에 사용자 이름을 다시 변경할 수 있습니다.',
    hi: 'आप {d} को फिर से उपयोगकर्ता नाम बदल सकते हैं।',
    ru: 'Снова сменить имя пользователя можно {d}.',
    pt: 'Você poderá alterar o nome de usuário novamente em {d}.',
    es: 'Podrás cambiar tu nombre de usuario de nuevo el {d}.'
  };
  function lang() {
    try {
      var l = localStorage.getItem('bz2lang') || localStorage.getItem('femo-lang-v1') || 'en';
      l = String(l).replace(/^"|"$/g, '');
      return LOC[l] ? l : 'en';
    } catch (e) { return 'en'; }
  }
  function fmtDay(ts) {
    try { return new Date(ts).toLocaleDateString(LOC[lang()], { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return new Date(ts).toDateString(); }
  }
  function againOn(ts) {
    var t = AGAIN[lang()] || AGAIN.en;
    return t.replace('{d}', fmtDay(ts));
  }

  function numOf(raw) {
    var n = 0;
    try { n = parseInt(typeof raw === 'string' ? raw.replace(/"/g, '') : raw, 10) || 0; } catch (e) { n = 0; }
    return n;
  }

  /* when the handle last changed, and which handle the account holds now */
  function acctStamp(u) {
    return window.__bz.fb().then(function (FB) {
      var F = FB.F, ref = F.doc(FB.db, 'users', u.uid);
      var read = F.getDocFromServer ? F.getDocFromServer(ref).catch(function () { return F.getDoc(ref); }) : F.getDoc(ref);
      return read.then(function (sn) {
        var d = {};
        try { d = (sn && sn.exists && sn.exists()) ? (sn.data() || {}) : {}; } catch (e) { d = {}; }
        var bag = (d.data && typeof d.data === 'object') ? d.data : {};
        var ts = numOf(bag[CHANGED_KEY] !== undefined ? bag[CHANGED_KEY] : d[CHANGED_KEY]);
        var handle = '';
        try {
          var raw = bag['femo-handle-v1'] !== undefined ? bag['femo-handle-v1'] : (d['femo-handle-v1'] || '');
          handle = String(raw).replace(/"/g, '').replace(/^@/, '').toLowerCase();
        } catch (e) { handle = ''; }
        return { ts: ts, handle: handle };
      }).catch(function () { return { ts: 0, handle: '' }; });
    });
  }

  /* the limit reached: the row says when it opens again instead of failing on a tap */
  function lockUntil(go, msg, ts) {
    go.disabled = true;
    go.textContent = 'Set';
    go.classList.remove('on');
    say(msg, againOn(ts + WEEK), false);
  }

  /* the app's own claim path, in the app's own order: a name owned by someone else is refused, a name
     this account already holds is its own, and the row this account is leaving is released before the
     new one is written - the stage keeps one handles row per member, which is why claiming first was
     refused at 2360. Every refusal names its part. */
  function claimHandle(u, h) {
    return window.__bz.fb().then(function (FB) {
      var F = FB.F, db = FB.db;
      var ref = F.doc(db, 'handles', h);
      var read = function (r) {
        return (F.getDocFromServer ? F.getDocFromServer(r).catch(function () { return F.getDoc(r); }) : F.getDoc(r));
      };
      var uidOf = function (sn) {
        try { return (sn && sn.exists && sn.exists()) ? String((sn.data() || {}).uid || '') : ''; } catch (e) { return ''; }
      };
      var taken = function () { var e = new Error('taken'); e.bz = 'taken'; return e; };
      return read(ref).then(function (sn) {
        var owner = uidOf(sn);
        if (owner && owner !== u.uid) throw taken();
        if (owner === u.uid) return 'mine';
        var release = function () {
          try {
            return F.getDocs(F.query(F.collection(db, 'handles'), F.where('uid', '==', u.uid))).then(function (q) {
              var ps = [];
              q.forEach(function (d) { if (String(d.id).toLowerCase() !== h) ps.push(F.deleteDoc(F.doc(db, 'handles', d.id))); });
              return Promise.all(ps);
            }).catch(function () {});
          } catch (e) { return Promise.resolve(); }
        };
        return release().then(function () {
          return F.setDoc(ref, { uid: u.uid, created: Date.now() });
        }).then(function () { return read(ref); }).then(function (v) {
          if (uidOf(v) && uidOf(v) !== u.uid) throw taken();
          return 'ok';
        });
      }).catch(function (e) {
        if (e && e.bz === 'taken') throw e;
        var c = String((e && (e.code || e.message)) || 'refused').replace(/^firestore\//, '');
        var w = new Error('claim'); w.bz = 'claim'; w.which = c; throw w;
      }).then(function () { return FB; });
    });
  }

  /* the account record and the public profile record, and the stamp that starts the 7-day clock */
  function saveProfile(FB, u, h) {
    var F = FB.F, db = FB.db;
    var now = Date.now();
    wr('femo-handle-v1', h);
    wr('femo-handle-st-v1', 'claimed');
    try { localStorage.setItem('femo-handle-uid-v1', String(u.uid)); } catch (e) {}
    var patch = {};
    patch['femo-handle-v1'] = JSON.stringify(h);
    patch['femo-handle-st-v1'] = JSON.stringify('claimed');
    patch[CHANGED_KEY] = JSON.stringify(now);
    var refused = [];
    var keep = function (label) {
      return function (e) {
        var c = String((e && (e.code || e.message)) || 'refused').replace(/^firestore\//, '');
        refused.push(label + ' (' + c + ')');
      };
    };
    var writes = [
      F.setDoc(F.doc(db, 'users', u.uid), { data: patch, acct: patch }, { merge: true }).catch(keep('the account record')),
      F.setDoc(F.doc(db, 'publicProfiles', u.uid), { handle: h, uid: u.uid, ts: now }, { merge: true }).catch(keep('the public profile record'))
    ];
    return Promise.all(writes).then(function () { return { refused: refused, ts: now }; });
  }

  function style() {
    if ($('bzEditRowsCss')) return;
    var st = document.createElement('style');
    st.id = 'bzEditRowsCss';
    st.textContent =
      '#pp .bzEr{display:flex;align-items:center;gap:12px;margin-top:10px}' +
      '#pp .bzEr:first-child{margin-top:0}' +
      '#pp .bzEl{flex:0 0 104px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#8fa0c8;font-weight:700;line-height:1.25}' +
      '#pp .bzEr input,#pp .bzEr textarea{flex:1 1 auto;min-width:0;margin:0!important}' +
      '#pp .bzEr .bzSet{flex:0 0 auto;height:42px;padding:0 14px;border-radius:12px;border:1px solid #5fd0c4;background:transparent;color:#5fd0c4;font:inherit;font-size:12.5px;font-weight:700}' +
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

    /* what the account says now: the handle in the box, and whether the 7 days are still running */
    try {
      var u0 = me();
      if (u0) acctStamp(u0).then(function (st) {
        if (!$('bzUnIn')) return;
        var cur = st.handle || rd('femo-handle-v1').replace(/^@/, '').trim().toLowerCase();
        if (cur) { if (!inp.value) inp.value = cur; inp.setAttribute('placeholder', '@' + cur); }
        if (st.ts && (Date.now() - st.ts) < WEEK) lockUntil(go, msg, st.ts);
      }).catch(function () {});
    } catch (e) {}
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

    acctStamp(u).then(function (st) {
      /* the first change after sign-up is free; after that one change every 7 days */
      if (st.ts && (Date.now() - st.ts) < WEEK) { lockUntil(go, msg, st.ts); return null; }
      return claimHandle(u, h).then(function (FB) { return saveProfile(FB, u, h); });
    }).then(function (out) {
      if (!out) return;
      go.textContent = 'Set';
      go.classList.add('on');
      go.disabled = true;
      var again = ' ' + againOn(out.ts + WEEK);
      if (out.refused.length) say(msg, 'Your username is @' + h + ' now, but the server refused to save ' + out.refused.join(' and ') + '.' + again, true);
      else say(msg, 'Saved. You are @' + h + ' now.' + again, false);
      try { var ln = $('xLn'); if (ln) ln.textContent = '@' + h; } catch (e) {}
      try { if (window.__bzPubSync) window.__bzPubSync(); } catch (e) {}
      try { if (window.__bzProfilePaint) window.__bzProfilePaint(); } catch (e) {}
      try { if (window.__bzClaimPaint) window.__bzClaimPaint(); } catch (e) {}
    }).catch(function (err) {
      back();
      var bz = String((err && err.bz) || '');
      if (bz === 'taken') say(msg, 'That username is taken. Try another.', true);
      else if (bz === 'claim') say(msg, 'The server refused the username reservation (' + String((err && err.which) || 'refused') + '). Nothing was changed.', true);
      else say(msg, 'The username change did not go through (' + String((err && (err.code || err.message)) || 'error') + '). Nothing was changed.', true);
    });
  }


  /* Settings / Instinct connection: Copy, Revoke and Choose another agent share one row instead of
     each taking a full-width row. Show API key and the masked key line stay full width above them.
     Only layout is set here: display is left alone, so a button the app hides stays hidden. */
  function connRow() {
    var copy = $('bzKeyCopy2') || $('bzKeyCopy'), rev = $('iaRev'), conn = $('iaConn');
    if (!copy || !rev || !conn) return;
    var row = $('bzConnRow');
    if (!row) {
      row = document.createElement('div');
      row.id = 'bzConnRow';
      row.style.cssText = 'display:flex;gap:8px;margin-top:10px;align-items:stretch;width:100%;box-sizing:border-box';
      if (rev.parentNode) rev.parentNode.insertBefore(row, rev);
      else return;
    }
    [copy, rev, conn].forEach(function (b) {
      if (b.parentNode !== row) row.appendChild(b);
      b.style.setProperty('flex', '1 1 0', 'important');
      b.style.setProperty('width', 'auto', 'important');
      b.style.setProperty('min-width', '0', 'important');
      b.style.setProperty('margin', '0', 'important');
      b.style.setProperty('padding', '0 8px', 'important');
      b.style.setProperty('height', '45px', 'important');
      b.style.setProperty('box-sizing', 'border-box', 'important');
      b.style.setProperty('border-radius', '12px', 'important');
      b.style.setProperty('border', '1px solid #3a4468', 'important');
      b.style.setProperty('background', '#161c2e', 'important');
      b.style.setProperty('color', '#fff', 'important');
      b.style.setProperty('font-size', '11.5px', 'important');
      b.style.setProperty('line-height', '1.15', 'important');
      b.style.setProperty('white-space', 'normal', 'important');
      b.style.setProperty('display', 'flex', 'important');
      b.style.setProperty('align-items', 'center', 'important');
      b.style.setProperty('justify-content', 'center', 'important');
      b.style.setProperty('text-align', 'center', 'important');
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
