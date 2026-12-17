/* bz-signup.js - the signup and sign-in screens, owned end to end.
 *
 * One boot, one decision. While the decision is pending the member sees only the loading screen.
 *   read ok + profile complete  -> office
 *   read ok + profile incomplete -> signup, first step
 *   read failed or boot deadline -> sign-in with the reason and a retry
 * Nothing here uses timers to move a member forward: steps advance on taps only.
 */
(function () {
  'use strict';

  var DEADLINE = 15000;
  var REASON = 'We could not read your account just now. Sign in again to try once more.';

  var root = null;       // our overlay
  var screen = '';       // 'load' | 'signin' | 'signup' | 'done'
  var decided = false;
  var cachePainted = false;   /* STAGING v6: the office painted from this device's cached identity */
  var LOG = [];
  function note(m) { try { LOG.push((Date.now() - t0) + 'ms ' + m); } catch (e) {} }
  /* v954 STAGING: a sign-in that has been started owns the screen. The tap raises the loading screen
     and marks the attempt in flight; the app's own boot poll refuses to act on any "signed out"
     decision while that mark is set, so a decision made before the tap can never win after it and
     bounce the member back to the card he just left. The mark is cleared when a real answer lands,
     or when the attempt fails and the card must come back with its reason. */
  function flightStart() {
    note('sign-in in flight');
    try { if (window.__bzBootTapStart) window.__bzBootTapStart(); } catch (e) {}
  }
  function flightEnd(why) {
    note('sign-in flight end: ' + (why || ''));
    try { sessionStorage.removeItem('bzBootSignIn'); } catch (e) {}
    try { if (window.__bzBootUnlock) window.__bzBootUnlock(why || 'sign-in ended'); } catch (e) {}
  }
  /* v957 STAGING: a credential that has just arrived is the strongest statement that this person wants to
     be signed in, so a successful sign-in clears the manual sign-out flag whatever button was used to get
     here. That flag used to be cleared only by the old gate's buttons, so a sign-in from the new card was
     undone by the manual-out listener the moment it landed - straight back to the sign-in page. */
  function freshSignIn() {
    note('fresh sign-in, manual-out cleared');
    try { if (window.__bzManualOutClear) window.__bzManualOutClear(); } catch (e) {}
  }
  /* the live line under the wordmark: what is in flight right now, and any failure in plain
     English so a screenshot of his phone tells us the cause instead of another guess. */
  function status(txt) {
    window.__bzLastStatus = txt || '';
    try {
      var e = document.getElementById('bzS2st');
      if (e) { e.textContent = txt || ''; e.style.display = txt ? 'block' : 'none'; }
    } catch (e2) {}
  }
  var busy = false;
  var manual = false;
  var decidingFor = '';
  var step = 1;          // signup step: 1 username, 2 name, 3 avatar, 4 finish
  var draft = { handle: '', name: '', fig: '' };
  var uid = '';
  var FB = null;
  var FBP = null;
  var t0 = Date.now();

  function el(id) { return document.getElementById(id); }
  function now() { return Date.now(); }

  /* ---------- styles and shell ---------- */
  function shell() {
    /* the front door is a flow in flight: the app's build check must not navigate under it */
    try { window.__bzFlowBusy = 1; } catch (e) {}
    if (root) return root;
    var st = document.createElement('style');
    st.id = 'bzS2css';
    st.textContent = [
      'html[data-bzs2="1"] #gate,html[data-bzs2="1"] #gLoad,html[data-bzs2="1"] #bzMaint{display:none!important}',
      /* the app prints its own boot counters here; a member must never see them */
      'html[data-bzs2="1"] .bzDiag{display:none!important}',
      'html[data-bzs2="1"] body{visibility:visible!important}',
      '#bzS2{position:fixed;inset:0;z-index:2147483000;background:#0b0f1a;color:#e8ecf4;',
      'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;overflow:auto;',
      'display:flex;align-items:flex-start;justify-content:center;padding:24px 18px 34px;box-sizing:border-box}',
      '#bzS2 .wrap{width:100%;max-width:360px;margin:auto}',
      '#bzS2 .wrap.top{margin:0 auto;padding-top:6vh}',
      '#bzS2 .lock{display:flex;flex-direction:column;align-items:center;gap:8px;margin:72px 0 12px}',
      '#bzS2 .lock .badge{display:block;width:60px;height:60px;border-radius:15px}',
      '#bzS2 .lock .word{display:block;width:185px;height:38px;opacity:.95}',
      '#bzS2 h1{font-size:15px;font-weight:800;text-align:center;margin:0 0 6px}',
      '#bzS2 .sub{font-size:12.5px;line-height:1.5;color:#8fa0c8;text-align:center;margin:0 0 10px}',
      '#bzS2 .card{background:#111725;border:1px solid #1d2740;border-radius:16px;padding:15px}',
      '#bzS2 .back{display:block;width:100%;background:transparent;border:0;color:#8fa0c8;font-size:12.5px;padding:10px 0 0;text-align:center}',
      '#bzS2 label{display:block;font-size:11.5px;letter-spacing:.04em;text-transform:uppercase;color:#7f8db0;margin:0 0 6px}',
      '#bzS2 input{width:100%;box-sizing:border-box;background:#0c1120;border:1px solid #223050;color:#e8ecf4;',
      'border-radius:12px;padding:12px 14px;font:inherit;font-size:15px;margin:0 0 10px}',
      '#bzS2 input:focus{outline:2px solid #2ee6c8;outline-offset:1px}',
      /* the show-password eye is the app's own button, anchored to the field; it must not inherit
         the full-width button rule, or it covers the whole field and its icon lands in the middle */
      '#bzS2 button.bzEye{position:absolute!important;left:auto!important;right:28px!important;width:34px!important;height:34px!important;min-width:0!important;padding:0!important;margin:0!important;border:0!important;background:transparent!important;display:flex!important;align-items:center!important;justify-content:center!important;border-radius:8px!important;z-index:5!important}',
      '#bzS2 #bzS2p{padding-right:46px!important}',
      '#bzS2 button{width:100%;box-sizing:border-box;border-radius:12px;border:0;padding:14px;font:inherit;',
      'font-size:15px;font-weight:700;cursor:pointer}',
      '#bzS2 .primary{background:#2ee6c8;color:#06211d}',
      '#bzS2 .ghost{background:#0c1120;color:#cfd8ea;border:1px solid #223050;margin-top:10px}',
      '#bzS2 .link{background:none;border:0;color:#8fa0c8;font-size:12.5px;padding:10px 0 0;text-decoration:underline;cursor:pointer}',
      '#bzS2 .err{color:#ff8c8c;font-size:12.5px;line-height:1.45;margin:10px 0 0;text-align:center}',
      '#bzS2 .hint{color:#8fa0c8;font-size:11.5px;line-height:1.45;margin:8px 0 0}',
      '#bzS2 .ok{color:#7dff8a}',
      '#bzS2 .figs{display:flex;gap:12px;justify-content:space-between;margin:6px 0 4px}',
      '#bzS2 .figs button{width:126px;height:126px;background:#0c1120;border:2px solid #223050;border-radius:16px;',
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:46px;line-height:1}',
      'html[data-bzs2="1"] #dash,html[data-bzs2="1"] #xbar,html[data-bzs2="1"] #top{visibility:hidden!important}' +
      '#bzS2 .figs button span{display:block;font-size:12px;color:#c7d2e8;text-align:center;letter-spacing:.02em}' +
      '#bzS2 .figs button[aria-pressed="true"]{border-color:#2ee6c8;box-shadow:0 0 0 3px rgba(46,230,200,.18)}',
      '#bzS2 .steps{font-size:11.5px;color:#7f8db0;text-align:left;margin:0 0 10px;letter-spacing:.04em}',
      '#bzS2 button.link{width:auto;background:none;border:0;padding:16px 0 16px;font-weight:600}',
      '#bzS2 .card .hint{margin:8px 0 16px}',
      '#bzS2 .primary[data-dim="1"]{opacity:.5}',
      '#bzS2 .gwhite{background:#fff;color:#111;margin-top:10px}',
      '#bzS2 .links{display:flex;justify-content:center;gap:16px;margin:12px 0 0}',
      '#bzS2 .links a{color:#8fa0c8;font-size:12px;text-decoration:underline;cursor:pointer}',
      '#bzS2 .sheet{position:fixed;inset:0;background:rgba(4,7,14,.82);display:flex;align-items:flex-end;justify-content:center;z-index:2147483600}',
      '#bzS2 .sheet .in{background:#111725;border:1px solid #223050;border-radius:16px 16px 0 0;width:100%;max-width:414px;padding:18px 18px 22px;box-sizing:border-box}',
      '#bzS2 .sheet h2{font-size:14px;margin:0 0 10px}',
      '#bzS2 .sheet p{font-size:12.5px;line-height:1.55;color:#c7d2e8;margin:0 0 10px}',
      '#bzS2 .sheet button.x{background:#0c1120;color:#cfd8ea;border:1px solid #223050;margin-top:6px}'
    ].join('');
    document.head.appendChild(st);
    root = document.createElement('div');
    root.id = 'bzS2';
    document.documentElement.setAttribute('data-bzs2', '1');
    (document.body || document.documentElement).appendChild(root);
    return root;
  }

  function logo() {
    /* the lockup: the 180px robot badge drawn at 62px, plus the app's own vector wordmark (#bzLG)
       at 132px wide. The wordmark is vector, so it stays sharp at any size. */
    return '<div class="lock">' +
      '<svg class="word" viewBox="0 0 6235 1280" role="img" aria-label="BOTZAAR"><use href="#bzLG"/></svg>' +
      '</div>';
  }

  /* ---------- screens ---------- */
  function showLoad(msg) {
    screen = 'load'; note('showLoad');
    /* one row per load, whatever happens next: without it a boot that never answers leaves no
       trace anywhere, which is what his phone has been doing all night. */
    try { if (window.bzLog) window.bzLog('boot', 'persist=' + (window.__bzPersist || '?') + ' hash=' + (location.hash ? 'y' : 'n') + ' q=' + (location.search ? 'y' : 'n') + ' ua=' + (navigator.userAgent.indexOf('iPhone') >= 0 ? 'iphone' : 'other')); } catch (e) {}
    /* the gate's robot fill is fake progress and used to creep to 85% and sit there. This module
       owns the screen from here, so let the fill finish rather than stall under our loader. */
    try { var _gl = document.getElementById('gLoad'); if (_gl) _gl.setAttribute('data-done', '1'); } catch (e) {}
    /* while the decision is in flight nothing may paint a signup step: close the gate until we
       know whether this account is complete. handoff() re-opens it for an incomplete account. */
    try { var _g0 = document.getElementById('gate'); if (_g0) _g0.style.setProperty('display', 'none', 'important'); } catch (e) {}
    /* one loading screen, the one he designed: the robot, the Botzaar wordmark, the robot
       filling. This module used to draw a bare line of text instead, which is the plain loader
       he kept seeing. Take the robot and its fill layer from the gate so there is one artwork. */
    var _rb = '', _rf = '';
    try {
      var _gRb = document.getElementById('gRb'), _gRbF = document.getElementById('gRbF');
      if (_gRb) {
        _rf = _gRbF ? _gRbF.outerHTML
          .replace('id="gRbF"', 'id="bzS2rbF"')
          .replace('clip-path:inset(92% 0 0 0)', 'animation:bzS2fill 1.1s linear forwards') : '';
        _rf = '<style>@keyframes bzS2fill{from{clip-path:inset(92% 0 0 0)}to{clip-path:inset(0 0 0 0)}}</style>' + _rf;
        _rb = '<div style="width:60px;margin:0 auto 10px;position:relative">' + _gRb.innerHTML + _rf + '</div>';
      }
    } catch (e) {}
    if (!document.getElementById('bzLdCss')) {
      try {
        var _ls = document.createElement('style');
        _ls.id = 'bzLdCss';
        _ls.textContent = '.bzLd{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:0 28px}' +
          '.bzLd .lock{margin:0!important}' +
          '.bzLd .lock .word{width:148px;height:30px;opacity:.92}' +
          '.bzLd .bzLdrb{width:76px;height:76px;position:relative;display:block}' +
          '.bzLd .bzLdrb img{width:76px!important;height:auto;display:block}' +
          '.bzLd .bzLdrb #bzS2rbF{width:76px!important;height:auto!important;position:absolute;left:0;top:0}' +
          '.bzLd .bzLdmsg{margin:0;font-size:13px;line-height:1.5;color:#8fa0c8;text-align:center;letter-spacing:.01em}' +'.bzLd .bzLdst{margin:-8px 0 0;font-size:11.5px;line-height:1.45;color:#6f7f9f;text-align:center;max-width:290px;min-height:16px}';
        document.head.appendChild(_ls);
      } catch (e) {}
    }
    var _rbWrapped = _rb ? _rb.replace('<div style="width:60px;margin:0 auto 10px;position:relative">', '<div class="bzLdrb">') : '';
    shell().innerHTML = '<div class="bzLd">' + _rbWrapped + logo() +
      '<p class="bzLdmsg" id="bzS2m">' + (msg || 'Opening your office…') + '</p>' +
      '<p class="bzLdst" id="bzS2st"></p></div>';
    status(window.__bzLastStatus || '');
  }

  function showSignIn(reason) {
    screen = 'signin'; note('showSignIn reason=' + (reason ? 'yes' : 'no'));
    /* a signed-out device has no step: drop any stored onboarding step so the gate cannot paint
       step 3 or 4 over the sign-in screen, and put the gate's own step state back to zero */
    try { localStorage.removeItem('femo-onb-step-v1'); localStorage.removeItem('femo-step4-v1'); } catch (e) {}
    try { window.__bzOnbStep = 0; document.documentElement.setAttribute('data-onb', '0'); } catch (e) {}
    try { var _b5 = document.getElementById('bz5'); if (_b5) { _b5.remove(); document.body.classList.remove('bz5on'); } } catch (e) {}
    shell().innerHTML = '<div class="wrap top">' + logo() +
      '<h1>Your bot office</h1>' +
      '<p class="sub">Sign in to open your office.</p>' +
      '<div class="card">' +
      '<label for="bzS2e">Email</label><input id="bzS2e" type="email" autocomplete="username" inputmode="email" placeholder="name@example.com">' +
      '<label for="bzS2p">Password</label><input id="bzS2p" type="password" autocomplete="current-password" placeholder="Your password">' +
      '<button class="primary" id="bzS2go">Sign in</button>' +
      '<button class="link" id="bzS2forgot">Forgot password?</button>' +
      '<button class="gwhite" id="bzS2g">Sign in with Google</button>' +
      '<p class="err" id="bzS2err"' + (reason ? '' : ' style="display:none"') + '>' + (reason || '') + '</p>' +
      '</div>' +
      '<p class="hint">New here? The same button creates your account. Your password stays with the sign-in service; Botzaar never sees it.</p>' +
      '<div class="links"><a id="bzS2priv">Privacy</a><a id="bzS2conn">How to connect</a></div>' +
      '</div>';
    el('bzS2go').onclick = emailSignIn;
    el('bzS2g').onclick = googleSignIn;
    el('bzS2forgot').onclick = forgot;
    el('bzS2priv').onclick = function () { sheet('Privacy', PRIV); };
    el('bzS2conn').onclick = function () { sheet('How to connect', CONN); };
    el('bzS2p').onkeydown = function (e) { if (e.key === 'Enter') emailSignIn(); };
  }

  /* the app's own statements, nothing added: these are the words the old gate and the
     connection step already publish. */
  var PRIV = '<p>Botzaar never stores or sees your password. The sign-in service checks it for us.</p>' +
    '<p>Your office receives only what your assistant sends it: bot name, task text, state (working, waiting, sleeping), progress, done and time. Nothing else.</p>' +
    '<p>Your username, the name in your office and the boss you pick are kept with your account so your office can show them. A project stays private unless you mark it Public.</p>';
  var CONN = '<p>Create a connection key so your agent can send real bot status to this office.</p>' +
    '<p>Your Instinct will send this to your Botzaar office when it starts a task, finishes it, or waits for your approval: bot name, task text, state (working, waiting, sleeping), progress, done, time. Nothing else. Do not put private details in task text.</p>' +
    '<p>The key is made after you sign in: Settings, then Connection key.</p>';

  function ok(text) {
    var e = el('bzS2err');
    if (!e) return;
    e.className = 'err ok'; e.style.display = 'block'; e.textContent = text;
  }

  function sheet(title, body) {
    var d = document.createElement('div');
    d.className = 'sheet';
    d.innerHTML = '<div class="in"><h2>' + esc(title) + '</h2>' + body +
      '<button class="x" id="bzS2sx">Close</button></div>';
    root.appendChild(d);
    d.onclick = function (ev) { if (ev.target === d && d.parentNode) d.parentNode.removeChild(d); };
    var x = d.querySelector('#bzS2sx');
    if (x) x.onclick = function () { if (d.parentNode) d.parentNode.removeChild(d); };
  }

  function forgot() {
    var f = el('bzS2e');
    var em = f ? String(f.value || '').trim() : '';
    if (!em) { err('Type your email above, then tap Forgot password.'); return; }
    err('');
    fb().then(function (X) { return X.A.sendPasswordResetEmail(X.auth, em); })
      .then(function () {
        ok('If that email has an account, a reset link is on its way. Check your inbox and spam.');
      })
      .catch(function (e2) {
        var c = (e2 && e2.code) || '';
        if (/invalid-email/.test(c)) err('That email does not look right.');
        else if (/operation-not-allowed/.test(c)) err('Email sign-in is not turned on yet. Use Google for now.');
        else ok('If that email has an account, a reset link is on its way. Check your inbox and spam.');
      });
  }

  function err(text) {
    var e = el('bzS2err');
    if (!e) return;
    if (!text) { e.style.display = 'none'; e.textContent = ''; return; }
    e.className = 'err';
    e.style.display = 'block';
    e.textContent = text;
  }

  function showSignUp() {
    screen = 'signup'; note('showSignUp step=' + step);
    var body = '';
    if (step === 1) {
      body = '<p class="steps">Step 1 of 3</p>' +
        '<label for="bzS2h">Pick your @username</label>' +
        '<input id="bzS2h" placeholder="@femo" autocapitalize="none" autocorrect="off" spellcheck="false" value="' + esc(draft.handle) + '">' +
        '<p class="hint" id="bzS2hc">2 to 20 characters: letters, numbers, dot, dash, underscore.</p>' +
        '<button class="primary" id="bzS2next">Claim this username</button>';
    } else if (step === 2) {
      body = '<p class="steps">Step 2 of 3</p>' +
        '<label for="bzS2n">Your name in the office</label>' +
        '<input id="bzS2n" placeholder="Ahmed" value="' + esc(draft.name) + '">' +
        '<button class="primary" id="bzS2next">Continue</button>' +
        '<button class="back" id="bzS2back">Back</button>';
    } else {
      body = '<p class="steps">Step 3 of 3</p>' +
        '<label>Pick your boss</label>' +
        '<div class="figs">' +
        '<button id="bzS2boy" aria-label="Boss: him" aria-pressed="' + (draft.fig === 'boy') + '">🧑‍💼<span>Him</span></button>' +
        '<button id="bzS2girl" aria-label="Boss: her" aria-pressed="' + (draft.fig === 'girl') + '">👩‍💼<span>Her</span></button>' +
        '</div>' +
        '<button class="primary" id="bzS2next" data-dim="' + (draft.fig ? '0' : '1') + '">Enter my office</button>' +
        '<button class="back" id="bzS2back">Back</button>';
    }
    shell().innerHTML = '<div class="wrap top">' + logo() +
      '<h1>Set up your office</h1><p class="sub">Three things and you are in.</p>' +
      '<div class="card">' + body + '<p class="err" id="bzS2err" style="display:none"></p></div></div>';
    var n = el('bzS2next');
    if (n) n.onclick = nextStep;
    var bk = el('bzS2back');
    if (bk) bk.onclick = function () { if (busy) return; step = step - 1; err(''); showSignUp(); };
    var h = el('bzS2h');
    if (h) h.onkeydown = function (e) { if (e.key === 'Enter') nextStep(); };
    var nm = el('bzS2n');
    if (nm) nm.onkeydown = function (e) { if (e.key === 'Enter') nextStep(); };
    (function () {
      var f = el('bzS2h') || el('bzS2n');
      var b = el('bzS2next');
      if (!f || !b) return;
      function sync() { b.setAttribute('data-dim', String(f.value || '').trim() ? '0' : '1'); }
      f.addEventListener('input', sync); sync();
    })();
    if (step === 3) {
      el('bzS2boy').onclick = function () { draft.fig = 'boy'; showSignUp(); };
      el('bzS2girl').onclick = function () { draft.fig = 'girl'; showSignUp(); };
    }
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  /* ---------- firebase helpers ---------- */
  function fb() {
    if (FB) return Promise.resolve(FB);
    if (FBP) return FBP;
    FBP = window.__bz.fb().then(function (X) { FB = X; FBP = null; return X; })
      .catch(function (e) {
        FBP = null;
        /* a cold load can lose the first fetch of the sign-in service. One quiet retry beats a
           wall of text on the member's first tap; if it fails again the screen says so. */
        note('fb failed, retrying');
        return new Promise(function (res) { setTimeout(res, 800); })
          .then(function () { return window.__bz.fb(); })
          .then(function (X) { FB = X; return X; });
      });
    return FBP;
  }

  /* every read gets a hard ceiling. A read that never answers is worse than one that fails:
     the screen looks like it is thinking when it is dead. */
  function bounded(p, ms, fallback) {
    return Promise.race([
      Promise.resolve(p).catch(function () { return fallback; }),
      new Promise(function (res) { setTimeout(function () { res(fallback); }, ms); })
    ]);
  }

  /* the app's Firestore wrapper refuses publicProfiles writes from the browser, so use the
     same batch endpoint it uses, directly, with the member's own token. */
  function getProfile(id) {
    var T0 = Date.now();
    return fb().then(function (X) {
      var cu = X.auth && X.auth.currentUser;
      note('getProfile fb+' + (Date.now() - T0) + 'ms user=' + (cu ? 'yes' : 'no'));
      if (!cu) return null;
      return Promise.resolve(cu.getIdToken()).then(function (t) {
        /* a hard ceiling on the batch call: past 4500ms it is aborted and the fallback read runs */
        var _ac = null, _to = null;
        try { _ac = new AbortController(); _to = setTimeout(function () { try { _ac.abort(); } catch (e) {} }, 4500); } catch (e) {}
        return fetch(((window.__bzD1Api)||'https://botzaar-api.femotest1.workers.dev')+'/v1/batch', {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t },
          body: JSON.stringify({ ops: [{ op: 'get', path: 'publicProfiles/' + id }] }),
          signal: _ac ? _ac.signal : undefined
        }).then(function (r) { if (_to) clearTimeout(_to); return r.json().catch(function () { return null; }); })
          .then(function (j) {
            var res = j && j.results && j.results[0];
            note('getProfile done+' + (Date.now() - T0) + 'ms exists=' + (res && res.exists ? 'yes' : 'no'));
            if (!res) throw new Error('profile-unreadable');
            if (!res.exists) return null;
            return res.data || null;
          });
      });
    });
  }
  function putProfile(data) {
    /* the handle row has to be visible to the rule that checks it, and a write that lands a
       moment before the row is committed is refused: try once more before giving up */
    return putProfileOnce(data).catch(function () {
      return new Promise(function (res) { setTimeout(res, 800); }).then(function () { return putProfileOnce(data); });
    });
  }
  function putProfileOnce(data) {
    return fb().then(function (X) {
      var cu = X.auth && X.auth.currentUser;
      if (!cu) throw new Error('no-session');
      return Promise.resolve(cu.getIdToken()).then(function (t) {
        return fetch(((window.__bzD1Api)||'https://botzaar-api.femotest1.workers.dev')+'/v1/batch', {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: 'Bearer ' + t },
          body: JSON.stringify({ ops: [{ op: 'set', path: 'publicProfiles/' + uid, data: data }] })
        }).then(function (r) {
          return r.json().catch(function () { return null; }).then(function (j) {
            if (!r.ok || !j || !j.results || !j.results[0] || !j.results[0].ok) throw new Error('profile-write');
            return true;
          });
        });
      });
    });
  }
  function getDoc(collection, id) {
    return fb().then(function (X) {
      return X.F.getDoc(X.F.doc(X.F.db, collection, id)).then(function (d) {
        return (d && d.exists && d.exists()) ? (d.data() || {}) : null;
      });
    });
  }

  function setDoc(collection, id, data, merge) {
    return fb().then(function (X) {
      return X.F.setDoc(X.F.doc(X.F.db, collection, id), data, merge ? { merge: true } : undefined);
    });
  }

  function jget(raw) {
    if (raw == null) return '';
    try { return String(JSON.parse(raw) || ''); } catch (e) { return String(raw).replace(/^"|"$/g, ''); }
  }

  /* STAGING-ONLY DIAGNOSTIC: ?slow=<ms> makes the profile read wait that long before it reads, so the
     loading screen's transition can be photographed frame by frame on a phone-like timeline. It reads
     the parameter once, applies it once, and does nothing at all when the parameter is absent. It is
     also refused anywhere but the staging path, so it cannot fire on production. */
  var slowUsed = false;
  function slowMs() {
    if (slowUsed) return 0;
    try {
      if (!/[?&]slow=\d+/.test(location.search)) return 0;
      if (!/\/stage-gsi\//.test(location.pathname)) return 0;
      var m = /[?&]slow=(\d+)/.exec(location.search);
      var v = m ? parseInt(m[1], 10) : 0;
      if (!(v > 0 && v <= 30000)) return 0;
      slowUsed = true;
      return v;
    } catch (e) { return 0; }
  }

  /* ---------- the one decision ---------- */
  function decide(user) {
    if (decided) { note('decide skipped, already decided'); return; }
    uid = (user && user.uid) || ''; note('decide uid=' + uid);
    /* the app's own auth listener can announce the same member more than once while the profile
       read is still open; each repeat used to restart the read and reset the deadline, which is
       how a cold load could sit on "Opening your office" for ever */
    if (uid && uid === decidingFor) { note('decide skipped, same uid already in flight'); return; }
    decidingFor = uid;
    if (!uid) { decided = true; flightEnd('no session'); if (manual) { manual = false; showSignIn(REASON); } else { showSignIn(''); } return; }
    status('Sign-in store: ' + (window.__bzPersist || 'not set yet') + ' · checking your sign-in…');
    try { if (window.bzLog) window.bzLog('boot', 'persist=' + (window.__bzPersist || '?') + ' hash=' + (location.hash ? 'y' : 'n') + ' q=' + (location.search ? 'y' : 'n')); } catch (e) {}
    showLoad('Opening your office…');
    var settled = false;
    cachePaint(uid);
    /* STAGING v5: Firebase already proved he is signed in, because there is a uid here. A read that
       never answers opens the office with what we have and keeps reading behind it; it can never
       send him back to the card. That is the same rule as unknown-never-means-incomplete, one level up. */
    var deadline = setTimeout(function () {
      if (settled) return;
      settled = true;
      decidingFor = '';
      decided = true;
      note('read deadline hit, opening the office on the session');
      try { if (window.bzLog) window.bzLog('boot', 'read deadline: office opened on the firebase session'); } catch (e) {}
      status('Opening your office…');
      try { if (draft && draft.handle) stampLocal(draft.handle, draft.name, draft.fig); } catch (e) {}
      enterOffice();
      stampSessionUidSoon(uid);
      quietRetry(uid, 0);
    }, DEADLINE);

    var _slow = slowMs();
    if (_slow) note('slow=' + _slow + ' before the profile read');
    var firstRead = _slow ? new Promise(function (res) { setTimeout(res, _slow); }).then(function () { return readProfile(uid); }) : readProfile(uid);
    firstRead.then(function (state) {
      note('state ' + JSON.stringify(state));
      if (settled) return;
      settled = true;
      decidingFor = '';
      clearTimeout(deadline);
      decided = true;
      if (state && state.complete) { status('Opening your office…'); stampLocal(state.handle, state.name, state.fig); enterOffice(); stampSessionUidSoon(uid); return; }
      if (cachePainted) { note('cached office wiped: the server says this member has no profile'); cacheIdentityWipe(); cachePainted = false; }
      draft.handle = state.handle || '';
      draft.name = state.name || '';
      draft.fig = state.fig || '';
      handoff();
    }).catch(function () {
      if (settled) return;
      /* A failed read is not a signed-out member. Retrying once recovers the cold reload, where
         the first profile read can abort or time out while the session is perfectly good. If the
         retry fails too, the deadline timer above still runs and lands on sign-in with the reason,
         so a slow connection is never thrown out of a session it still holds. */
      note('read failed, retrying once');
      status('Could not read your account. Trying again…');
      readProfile(uid).then(function (state) {
        if (settled) return;
        settled = true;
        clearTimeout(deadline);
        decided = true;
          if (state && state.complete) { stampLocal(state.handle, state.name, state.fig); enterOffice(); stampSessionUidSoon(uid); return; }
        if (cachePainted) { note('cached office wiped: the server says this member has no profile'); cacheIdentityWipe(); cachePainted = false; }
        draft.handle = state.handle || '';
        draft.name = state.name || '';
        draft.fig = state.fig || '';
        handoff();
      }).catch(function () {
        /* STAGING v5: a failed read is not a signed-out member. The session is the authority, so the
           office opens with what we have and the read keeps trying quietly behind it. */
          note('read failed twice, opening the office on the session');
        try { if (window.bzLog) window.bzLog('boot', 'read failed twice: office opened on the firebase session'); } catch (e) {}
        if (settled) return;
        settled = true;
        clearTimeout(deadline);
        decided = true;
        decidingFor = '';
        try { if (draft && draft.handle) stampLocal(draft.handle, draft.name, draft.fig); } catch (e) {}
        enterOffice();
        stampSessionUidSoon(uid);
        quietRetry(uid, 0);
      });
    });
  }

  /* the five pages live in the app's own gate. This screen owns page 1 only: once the member is
     signed in and their office is not finished, the gate takes over at its own step and walks
     them through tool, consent, message, key and username. Nothing is skipped: the gate is the
     only thing that can move them forward, and it starts from its first page on every load. */
  function handoff() {
    note('handoff to gate');
    try { window.__bzGateHandoff = 1; } catch (e) {}
    try { document.documentElement.removeAttribute('data-bzs2'); } catch (e) {}
    try { if (root && root.parentNode) root.parentNode.removeChild(root); root = null; } catch (e) {}
    try { var st = document.getElementById('bzS2css'); if (st && st.parentNode) st.parentNode.removeChild(st); } catch (e) {}
    try {
      window.gateOff = false; window.gForce = true;
      var g = document.getElementById('gate');
      if (g) { g.style.setProperty('display', 'flex', 'important'); g.style.visibility = 'visible'; }
      var m = document.getElementById('bzMaint'); if (m) m.style.display = 'none';
      if (typeof window.gateState === 'function') window.gateState();
      /* the gate's own Next on page 2 is the app's consent write; once it runs, the five pages
         continue in bz-five.js on page 1's system instead of the gate's old step markup */
      setTimeout(function () {
        try {
          var ax = document.getElementById('xAx');
          if (ax && !ax.__bz5) {
            var prev = ax.onclick;
            ax.onclick = function () {
              try { if (prev) prev.apply(this, arguments); } catch (e) {}
              try { if (window.__bzFive) window.__bzFive.start(); } catch (e) {}
            };
            ax.__bz5 = 1;
          }
          var ge = document.getElementById('ge');
          if (!ge) {
            ge = document.createElement('div');
            ge.id = 'ge';
            ge.style.cssText = 'display:none';
            document.body.appendChild(ge);
          }
        } catch (e) {}
      }, 900);
    } catch (e) { note('handoff error ' + (e && e.message)); }
  }

  /* One read, both records: the public profile carries handle, name, avatar and the published flag;
     the account record carries the same facts under the app's own keys. */
  /* STAGING v5: the read behind an open office. Nothing here can close the office or paint a card:
     it fills in the profile when it arrives, and hands an unfinished member to the five-page gate
     the moment a read says so. */
  function quietRetry(id, n) {
    if (n >= 8) return;
    setTimeout(function () {
      readProfile(id).then(function (state) {
        if (!state) { quietRetry(id, n + 1); return; }
        if (state.complete) {
          try { stampLocal(state.handle, state.name, state.fig); } catch (e) {}
          try { if (window.bzLog) window.bzLog('boot', 'quiet retry filled the account'); } catch (e) {}
          return;
        }
        if (state.known === false || (!state.handle && !state.name)) { quietRetry(id, n + 1); return; }
        try { draft.handle = state.handle || ''; draft.name = state.name || ''; draft.fig = state.fig || ''; } catch (e) {}
        try { if (window.bzLog) window.bzLog('boot', 'quiet retry says unfinished: handing to the gate'); } catch (e) {}
        handoff();
      }).catch(function () { quietRetry(id, n + 1); });
    }, 5000);
  }

  function readProfile(id) {
    var profileFailed = false, usersFailed = false, profileUnknown = false;
    return Promise.all([
      Promise.race([
        getProfile(id).catch(function () { profileFailed = true; return null; }),
        new Promise(function (res) { setTimeout(function () { res('slow'); }, 6000); })
      ]).then(function (v) {
        if (v !== 'slow') return v;
        note('profile read slow, trying the app wrapper');
        /* a fallback that times out is not the same as a profile that does not exist. Mark the
           unknown so the decision below cannot read silence as "new member". */
        return bounded(
          getDoc('publicProfiles', id).then(function (x) { return { known: true, doc: x }; })
            .catch(function () { return { known: false }; }),
          3500, { known: false }
        ).then(function (r) {
          if (!r || !r.known) { profileUnknown = true; return null; }
          return r.doc === undefined ? null : r.doc;
        });
      }),
      bounded(
        getDoc('users', id).then(function (x) { return { known: true, doc: x }; })
          .catch(function () { usersFailed = true; return { known: false }; }),
        6000, { known: false }
      ).then(function (r) {
        if (!r || !r.known) { usersFailed = true; return null; }
        return r.doc === undefined ? null : r.doc;
      })
    ]).then(function (rows) {
      if (profileFailed) throw new Error('read-failed');
      var pub = rows[0], users = rows[1];
      var data = (users && users.data) || {};
      var handle = (pub && pub.handle) ? String(pub.handle) : jget(data['femo-handle-v1']);
      var name = (pub && pub.name) ? String(pub.name) : '';
      if (!name) {
        try { name = String((JSON.parse(data['femo-profile-v1'] || '{}') || {}).name || ''); } catch (e) { name = ''; }
      }
      var fig = (pub && pub.fig) ? String(pub.fig) : jget(data['femo-bossfig']);
      var published = !!(pub && (pub.pub === 1 || pub.pub === '1' || pub.handle));
      var complete = !!(handle && name && (fig === 'boy' || fig === 'girl') && published);
      /* incomplete is only ever a fact read from the account. If a read we needed did not answer,
         we do not know, and not knowing must never route a member into the signup. */
      if (!complete && (profileUnknown || usersFailed)) throw new Error('read-failed');
      return { complete: complete, handle: handle, name: name, fig: fig };
    });
  }

  /* STAGING v6 cached-first boot.
     The identity needed to paint the office is already stamped on this device by stampLocal(), so a
     returning member does not have to wait for the profile read and the first listener to see their
     office. Two rules keep this honest:
       1. paint only when the remembered uid, the entered uid and the session uid are the same member;
       2. if the server answers with no profile, wipe the cached identity instead of falling back to it.
     Nothing here paints before the auth answer, so a device that switched members never shows the
     previous member's office. */
  function cacheIdentityWipe() {
    try {
      ['femo-handle-v1', 'femo-handle-st-v1', 'femo-profile-v1', 'femo-bossfig', 'femo-uid-v1', 'femo-state-uid', 'femo-entered']
        .forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    } catch (e) {}
    try { if (typeof window.bzHardResetLocal === 'function') window.bzHardResetLocal(); } catch (e) {}
  }
  /* STAGING v7: the cache is only usable when it is stamped with the member's uid, and on this device
     the uid keys are not always there even though the handle is: the app's own account-read writer
     restores the handle after a wipe without knowing the uid, and its uid write is conditional. So the
     one place that always knows the session uid - this module, from the auth answer - stamps it, and
     re-stamps it twice more so a later wipe cannot leave the next boot unable to paint. */
  function stampSessionUid(u) {
    if (!u) return;
    try {
      localStorage.setItem('femo-uid-v1', u);
      localStorage.setItem('femo-state-uid', u);
      localStorage.setItem('femo-entered', u);
    } catch (e) {}
  }
  function stampSessionUidSoon(u) {
    if (!u) return;
    stampSessionUid(u);
    try { [2000, 6000].forEach(function (d) { setTimeout(function () { stampSessionUid(u); }, d); }); } catch (e) {}
    note('stamp session uid=' + u);
  }
  function cachePaint(uid) {
    if (cachePainted || !uid) return false;
    try {
      var cUid = localStorage.getItem('femo-uid-v1') || '';
      var cEnt = localStorage.getItem('femo-entered') || '';
      var rawH = localStorage.getItem('femo-handle-v1') || '';
      var rawSt = localStorage.getItem('femo-handle-st-v1') || '';
      var h = '', st = '';
      try { h = JSON.parse(rawH) || ''; } catch (e) { h = rawH; }
      try { st = JSON.parse(rawSt) || ''; } catch (e) { st = rawSt; }
      var prof = {};
      try { prof = JSON.parse(localStorage.getItem('femo-profile-v1') || '{}') || {}; } catch (e) {}
      var fig = localStorage.getItem('femo-bossfig') || '';
      if (!h || st !== 'claimed' || !cEnt || cUid !== uid || cEnt !== uid) {
        note('cache paint skipped uid=' + (cUid === uid ? 'match' : 'no') + ' entered=' + (cEnt === uid ? 'match' : 'no') +
          ' handle=' + (h ? 'yes' : 'no') + ' st=' + (st || 'none'));
        return false;
      }
      cachePainted = true;
      note('cache paint uid=' + uid + ' handle=' + h);
      try { if (window.bzLog) window.bzLog('boot', 'cache paint uid=' + uid + ' handle=' + h); } catch (e) {}
      stampLocal(h, prof.name || '', fig);
      enterOffice();
      return true;
    } catch (e) { note('cache paint error ' + (e && e.message)); return false; }
  }
  function stampLocal(handle, name, fig) {
    try {
      localStorage.setItem('femo-handle-v1', JSON.stringify(handle || ''));
      localStorage.setItem('femo-handle-st-v1', JSON.stringify('claimed'));
      localStorage.setItem('femo-profile-v1', JSON.stringify({ name: name || '', col: '#f5c60f' }));
      localStorage.setItem('femo-bossfig', fig || 'boy');
      if (uid) { localStorage.setItem('femo-uid-v1', uid); localStorage.setItem('femo-state-uid', uid); }
      if (uid) localStorage.setItem('femo-entered', uid);
    } catch (e) {}
  }
  function enterOffice() {
    try { window.__bzFlowBusy = 0; } catch (e) {}
    screen = 'done';
    try { document.documentElement.removeAttribute('data-bzs2'); } catch (e) {}
    if (root) { try { root.remove(); } catch (e) { root = null; } }
    try { var _gl2 = document.getElementById('gLoad'); if (_gl2) { _gl2.setAttribute('data-done', '1'); _gl2.style.display = 'none'; } } catch (e) {}
    var css = el('bzS2css'); if (css) { try { css.remove(); } catch (e) {} }
    /* the app's own auth listener repaints the signed-out look when it answers late, so the module
       keeps asserting the office it decided on for a few seconds after entry */
    function settle() {
      if (screen !== 'done') return;
      try { document.body.classList.remove('bzOut'); document.body.classList.add('bzAuth', 'bzOk'); } catch (e) {}
      try { if (window.__bzOpenApp) window.__bzOpenApp(); } catch (e) {}
      try {
        var d = el('dash');
        if (d) { d.classList.remove('bzWait'); d.style.setProperty('display', 'flex'); d.style.setProperty('visibility', 'visible', 'important'); }
      } catch (e) {}
      try { var xb = el('xbar'); if (xb) { xb.classList.remove('bzWait'); xb.style.setProperty('visibility', 'visible', 'important'); } } catch (e) {}
      /* a finished account must never paint a signup step: the app's own gate can still repaint on
         a late auth answer, and bz-five's step overlay can arrive from the gate's Next path. For a
         member we have decided is complete, the office wins every time, so take the step overlay
         out and keep the gate closed. */
      /* hiding the step screens has failed on his device twice, so for a complete account the
         step nodes are taken out of the document instead. A node that does not exist cannot paint,
         whatever else is racing to show it. The gate shell stays so nothing that expects it throws. */
      try {
        ['gS1', 'gS2', 'gS3', 'gS4', 'gS5', 'bz5'].forEach(function (id) {
          var n = el(id);
          if (n && n.parentNode) n.parentNode.removeChild(n);
        });
        document.body.classList.remove('bz5on');
      } catch (e) {}
      try { var gt = el('gate'); if (gt) gt.style.setProperty('display', 'none', 'important'); } catch (e) {}
    }
    settle();
    [250, 700, 1400, 2600, 4200, 6500].forEach(function (ms) { setTimeout(settle, ms); });
    /* keep the office asserted for a while after entry, and take any step overlay out the moment
       it is inserted: the toggle he saw was two renderers painting the same state in turn */
    try {
      var ticks = 0;
      var keep = setInterval(function () {
        ticks++;
        if (screen !== 'done' || ticks > 120) { clearInterval(keep); return; }
        settle();
      }, 1000);
    } catch (e) {}
    try {
      if (window.MutationObserver && !window.__bzOfficeWatch) {
        window.__bzOfficeWatch = new MutationObserver(function () {
          if (screen !== 'done') return;
          ['gS1', 'gS2', 'gS3', 'gS4', 'gS5', 'bz5'].forEach(function (id) {
            var n = el(id);
            if (n && n.parentNode) { try { n.parentNode.removeChild(n); document.body.classList.remove('bz5on'); } catch (e) {} }
          });
          var gt = el('gate');
          if (gt) { try { gt.style.setProperty('display', 'none', 'important'); } catch (e) {} }
        });
        window.__bzOfficeWatch.observe(document.body, { childList: true, subtree: true });
      }
    } catch (e) {}
  }

  /* ---------- sign-in ---------- */
  function emailSignIn() {
    /* first line, always: a tap that reached the code must never be invisible in the log */
    note('tap signin');
    if (busy) return;
    manual = true;
    var email = (el('bzS2e').value || '').trim();
    var pass = el('bzS2p').value || '';
    if (!email || !pass) { err('Enter your email and password.'); return; }
    flightStart();
    busy = true; err('');
    el('bzS2go').textContent = 'Signing in…';
    fb().then(function (X) {
      var A = X.A, auth = X.auth;
      return A.signInWithEmailAndPassword(auth, email, pass).catch(function (e) {
        var c = (e && (e.code || e.message)) || '';
        /* the app has always created the account from the same buttons: a refused sign-in on an
           address with no account becomes a create, and an address that does have one comes back
           as email-already-in-use so the member is told the password is what is wrong */
        if (/invalid-credential|user-not-found|wrong-password|invalid-login-credentials/.test(c)) {
          note('sign-in refused ' + c + ', creating');
          return A.createUserWithEmailAndPassword(auth, email, pass).catch(function (e2) {
            var c2 = (e2 && (e2.code || e2.message)) || '';
            if (/email-already-in-use/.test(c2)) {
              var z = new Error('email-already-in-use');
              z.code = 'auth/email-already-in-use';
              throw z;
            }
            throw e2;
          });
        }
        throw e;
      });
    }).then(function (cred) {
      busy = false;
      freshSignIn();
      decided = false;
      decide((cred && cred.user) || { uid: '' }, true);
    }).catch(function (e) {
      busy = false;
      var b = el('bzS2go'); if (b) b.textContent = 'Sign in';
      err(friendly(e));
      flightEnd('sign-in failed');
    });
  }

  function googleSignIn() {
    if (busy) return;
    manual = true;
    flightStart();
    busy = true; err('');
    el('bzS2g').textContent = 'Opening Google…';
    fb().then(function (X) {
      var provider = new X.A.GoogleAuthProvider();
      var go = X.A.signInWithPopup ? X.A.signInWithPopup(X.auth, provider) : X.A.signInWithRedirect(X.auth, provider);
      return go.then(function (res) {
        busy = false;
        if (res && res.user) { freshSignIn(); decided = false; decide(res.user, true); }
      });
    }).catch(function (e) {
      busy = false;
      var g = el('bzS2g'); if (g) g.textContent = 'Sign in with Google';
      err(friendly(e));
      flightEnd('sign-in failed');
    });
  }

  function friendly(e) {
    var c = (e && (e.code || e.message)) || '';
    var code = c.replace(/^Firebase: /, '');
    if (/unauthorized-domain/.test(c)) return 'Google sign-in is not allowed from this web address. This is the test copy, so use email and password here; Google works on botzaar.github.io.';
    if (/operation-not-allowed/.test(c)) return 'This way of signing in is switched off for Botzaar right now.';
    if (/email-already-in-use/.test(c)) return 'That email already has a Botzaar account, but that password is not right for it. Check the password, or use Sign in with Google.';
    if (/wrong-password/.test(c)) return 'That password is not right for this email.';
    if (/user-not-found/.test(c)) return 'No Botzaar account uses that email.';
    if (/invalid-credential|invalid-login-credentials/.test(c)) return 'That email and password do not match an account.';
    if (/invalid-email/.test(c)) return 'That email address is not written correctly.';
    if (/weak-password/.test(c)) return 'The password is too short. It needs at least 6 characters.';
    if (/user-disabled/.test(c)) return 'This account is switched off.';
    if (/too-many-requests/.test(c)) return 'Too many tries. Wait a minute, then try again.';
    if (/network-request-failed|network/.test(c)) return 'The connection dropped. Check your connection and try again.';
    if (/popup-blocked/.test(c)) return 'Your browser blocked the Google window. Allow pop-ups for this page, then try again.';
    if (/popup-closed-by-user|cancelled-popup-request/.test(c)) return 'The Google window closed before it finished. Try again.';
    if (/account-exists-with-different-credential/.test(c)) return 'That email already signs in another way. Use the method you used before.';
    if (/requires-recent-login/.test(c)) return 'Sign in again, then try once more.';
    if (/internal-error/.test(c)) return 'Google sign-in failed inside the browser. Try again, or use email and password.';
    return 'Sign-in failed. The service returned: ' + (code || 'unknown') + '.';
  }

  /* ---------- signup steps ---------- */
  function nextStep() {
    if (busy) return;
    if (step === 1) return claimHandle();
    if (step === 2) return saveName();
    return finish();
  }

  function claimHandle() {
    var h = (el('bzS2h').value || '').trim().replace(/^@/, '').toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{1,19}$/.test(h)) { err('2 to 20 characters: letters, numbers, dot, dash, underscore.'); return; }
    busy = true; err('');
    el('bzS2next').textContent = 'Checking…';
    var settled = false;
    setTimeout(function () {
      if (settled) return;
      settled = true; busy = false;
      var b = el('bzS2next'); if (b) b.textContent = 'Claim this username';
      err('Could not check that username just now. Try again.');
    }, 10000);
    getDoc('handles', h).then(function (row) {
      if (settled) return; settled = true;
      if (row) {
        busy = false;
        el('bzS2next').textContent = 'Claim this username';
        err('@' + h + ' is taken. Pick another one.');
        return;
      }
      draft.handle = h;
      busy = false;
      step = 2;
      showSignUp();
    }).catch(function () {
      busy = false;
      el('bzS2next').textContent = 'Claim this username';
      err(REASON);
    });
  }

  function saveName() {
    var n = (el('bzS2n').value || '').trim();
    if (n.length < 2) { err('Type the name you want in the office.'); return; }
    draft.name = n.slice(0, 24);
    step = 3;
    showSignUp();
  }

  function finish() {
    if (!draft.fig) { err('Pick your boss first.'); return; }
    busy = true; err('');
    el('bzS2next').textContent = 'Opening your office…';
    var ts = now();
    var col = '#f5c60f';
    /* order matters: the profile write is only allowed once the handle row points at this uid. */
    setDoc('handles', draft.handle, { uid: uid, created: ts })
      .then(function () {
        return putProfile({
          handle: draft.handle, uid: uid, fig: draft.fig, name: draft.name,
          pub: 1, pc: 0, fcnt: 0, wcnt: 0, cntTs: ts
        });
      })
      .then(function () {
        return setDoc('users', uid, {
          'femo-handle-v1': JSON.stringify(draft.handle),
          'femo-handle-st-v1': JSON.stringify('claimed'),
          'femo-profile-v1': JSON.stringify({ name: draft.name, col: col }),
          'femo-bossfig': draft.fig
        }, true);
      })
      .then(function () {
        busy = false;
        stampLocal(draft.handle, draft.name, draft.fig);
        enterOffice();
      })
      .catch(function (e) {
        busy = false;
        note('finish fail: ' + ((e && e.code) || '') + ' ' + ((e && e.message) || ''));
        var b = el('bzS2next'); if (b) b.textContent = 'Enter my office';
        err('That did not save. Try again.');
      });
  }

  /* ---------- boot ---------- */
  function boot() {
    if (!window.__bz || !window.__bz.fb) { setTimeout(boot, 120); return; }
    showLoad('Opening your office…');
    var got = false, waited = 0;
    /* the deadline is the only thing that may turn a slow read into a screen with a reason */
    /* how long we are willing to stare at the loader depends on whether this device has ever
       signed in. A device that has can be waiting on a real restore, so it gets longer; a device
       that has not is only ever waiting for a third-party iframe to answer, and fifteen seconds of
       that is what he was looking at. */
    var seenBefore = false;
    try { seenBefore = !!(localStorage.getItem('femo-entered') || localStorage.getItem('femo-uid-v1') || localStorage.getItem('femo-handle-v1')); } catch (e) {}
    var waitMs = seenBefore ? 8000 : 4000;
    var hard = setTimeout(function () {
      if (!decided) { decided = true; note('hard deadline ' + waitMs); try { if (window.bzLog) window.bzLog('boot-deadline', 'no decision in ' + waitMs + 'ms; persist=' + (window.__bzPersist || '?')); } catch (e) {} showSignIn(REASON); }
    }, waitMs);
    function once(user) {
      if (got) return;
      got = true;
      clearTimeout(hard);
      clearInterval(poll);
      decide(user);
    }
    function lateWatch() {
      var n = 0;
      var iv = setInterval(function () {
        n++;
        if (screen !== 'signin' || manual || n > 20) { clearInterval(iv); return; }
        var u = currentUser();
        if (u && u.uid) {
          clearInterval(iv);
          note('late session on the sign-in screen, taking it');
          got = false; decided = false;
          once(u);
        }
      }, 500);
    }
    function currentUser() {
      try { return window.__bz && window.__bz.user ? window.__bz.user() : null; } catch (e) { return null; }
    }
    /* a session can take a while to come back on a cold phone: watch for it, do not guess */
    var poll = setInterval(function () {
      if (got) return;
      waited += 400;
      var u = currentUser();
      if (u && u.uid) { once(u); return; }
    }, 400);
    fb().then(function (X) {
      var u0 = currentUser();
      if (u0 && u0.uid) { once(u0); return; }
      X.A.onAuthStateChanged(X.auth, function (user) {
        /* A Google redirect return can land after the boot poll has already settled on
           "signed out": the member comes back to this page and the session arrives a moment
           later. The old code dropped it because the boot was finished, which looked exactly
           like a failed Google sign-in with empty fields. Take the late session and decide again. */
        if (user && user.uid && got && !manual && screen === 'signin') {
          note('late session after sign-out, taking it');
          got = false;
          decided = false;
          clearTimeout(hard);
          once(user);
          return;
        }
        if (got) return;
        if (user && user.uid) { once(user); return; }
        /* the service says there is no session: a visitor, not a failure.
           give a late restore one more beat before showing the sign-in screen */
        setTimeout(function () {
          if (got) return;
          if (manual) { note('boot sign-out ignored, sign-in in flight'); return; }
          var u1 = currentUser();
          if (u1 && u1.uid) { once(u1); return; }
          note('signed out');
          once(null);
          /* a restore that answers late, or a device that only finishes restoring after the
             sign-in screen is already up, used to leave the member outside for good. Watch for
             the session for ten seconds after showing sign-in and take it if it arrives. */
          lateWatch();
        }, 1500);
      });
    }).catch(function () {
      if (!decided) { decided = true; showSignIn(REASON); }
    });
  }

  window.__bzSignup = { status: status, decide: function (u) { decided = false; decide(u); }, screen: function () { return screen; }, state: function () { return { screen: screen, decided: decided, uid: uid, step: step, log: LOG.slice() }; }, deadline: DEADLINE };
  /* The gate: while the site's blueprint sheet is up, the app paints nothing at all. The sheet is
     the holding page for the whole site; only the owner door opens it. A site-state read that never
     answers leaves the sheet up, so a failed read can never paint a sign-in card on top of it. */
  function gateOpen() {
    var h = document.documentElement;
    try {
      if (h.getAttribute('data-owner') === '1') return true;
      if (h.hasAttribute('data-staging-open')) return true;
      if (h.getAttribute('data-maint') === '0') return true;
    } catch (e) { return true; }
    return false;
  }
  function startWhenDecided(tries) {
    var pending = false;
    try { pending = document.documentElement.hasAttribute('data-maint-pending'); } catch (e) {}
    if (pending && tries < 40) { setTimeout(function () { startWhenDecided(tries + 1); }, 150); return; }
    if (!gateOpen()) { note('gate is up, the sheet holds'); return; }
    boot();
  }
  function start() { startWhenDecided(0); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
