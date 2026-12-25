/* Google sign-in without Firebase's redirect or its auth iframe.
   Two ways in, in this order:
   1. Google's OAuth token client: our own dark button opens Google's own consent window on a click
      and comes back with an access token, which Firebase adopts with signInWithCredential. There is
      no Google-rendered button in this flow, so nothing can be personalised, nothing is light, and
      nothing can flash another language.
   2. If the token client is not available, Google's rendered button, exactly as it was. */
(function () {
  'use strict';
  var VER = 'o3';
  var CLIENT = '446684351514-kdl84jrlgtn3u7t3v4qttqbv7qtmbech.apps.googleusercontent.com';
  function log(kind, msg) { try { if (window.bzLog) window.bzLog(kind, msg); } catch (e) {} }
  log('gsi', 'script ' + VER + ' loaded');

  /* the app's own Google button never shows on this card, by rule, from the first paint */
  try {
    var css = document.createElement('style');
    css.id = 'bzGsiCss';
    css.textContent = 'html[data-gsihideg="1"] #bzS2g{visibility:hidden!important}' +
      '#bzGsiWrap iframe{opacity:0}';
    (document.head || document.documentElement).appendChild(css);
    /* v1308: the attribute that hides the app's own button is set by mount(), only once our row is
       actually in the page. Setting it here, before the row exists, is what left the member looking at
       the app's plain button with the styled row nowhere - the layer hid a control it had not replaced. */
  } catch (e) {}

  var G = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">' +
    '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
    '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
    '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
    '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

  /* The step overlay is held again from the instant a credential is adopted until the read answers,
     so the first sign-up page cannot appear as a guess between the chooser closing and the office. */
  function holdSteps() {
    try { document.documentElement.className = (document.documentElement.className + ' bzStepHold').trim(); } catch (e) {}
  }
  function releaseWhenAnswered() {
    var t0 = Date.now();
    var iv = setInterval(function () {
      try {
        var ans = false;
        try {
          if (window.__bzApiState === 'ok' || window.__bzApiState === 'err') ans = true;
          if (window.__bzSignup && window.__bzSignup.state) { var st = window.__bzSignup.state(); if (st && st.decided) ans = true; }
        } catch (e) {}
        if (ans || Date.now() - t0 > 6000) {
          clearInterval(iv);
          document.documentElement.className = document.documentElement.className.replace(/\s*bzStepHold\b/g, '').trim();
        }
      } catch (e) {}
    }, 80);
  }

  /* v958 STAGING: a Google window that is closed or never answers gives the screen back. The tap rule holds
     the loading screen until a real answer, and this is the honest end of that wait - otherwise an abandoned
     window leaves him on the loading screen until the failsafe. */
  /* v1901: a Google press is a flight we are inside. While it runs, the 2.5 s "sign-in card is back"
     guard must not drop the loader - the card legitimately sits underneath Google's window, and dropping
     it there leaves the member looking at page 1 while he is still signing in. Measured on 1897:
     "hidden: sign-in card is back at 7074", 2.5 s into a Google press, page 1 exposed from then on.
     When the flight ends with no answer, the loader comes down onto page 1 with a line, never silently. */
  function flightStart(why) {
    window.__bzGsiFlight = Date.now();
    try { __bzLineOwed = ''; var g0 = document.getElementById('bzGsiLine'); if (g0 && g0.parentNode) g0.parentNode.removeChild(g0); } catch (eCl) {}
    try { watchFlight(); } catch (eW) {}
    try { if (window.bzLog) window.bzLog('gsi', 'flight start: ' + why); } catch (e) {}
  }
  function flightEnded(why) {
    var was = window.__bzGsiFlight; window.__bzGsiFlight = 0;
    if (!was) return;
    try { if (window.__bzGsiBack) window.__bzGsiBack(''); } catch (eR3) {}
    try { if (window.bzLog) window.bzLog('gsi', 'flight end with no answer: ' + why); } catch (e) {}
    try {
      var e2 = document.getElementById('bzS2err');
      if (e2) { e2.textContent = 'Google did not finish signing you in. Try again.'; e2.style.display = 'block'; }
    } catch (eE) {}
    try { if (window.__bzPressOff) window.__bzPressOff('google flight ended: ' + why); } catch (eO) {}
    try { backToPage1('Google did not finish signing you in. Try again.'); } catch (eB) {}
  }
  /* v1902: the no-answer end of a Google flight. Measured on 1901: the window closed with no choice,
     the loader came down onto a page that had lost its card, #bzFxS1 gone, bzStepHold still on the
     document ten seconds later, and one stray line of text on a black screen. The member gets page 1
     back here, with the line in its slot: the hold is released, and if the card is not on screen a
     moment later the page reloads onto page 1 carrying the line through sessionStorage. */
  /* v1903: the line has to be on screen. Measured on 1902: it was written into #bzS2err, the element
     inside the card the layer keeps hidden, which measures 0 x 0 - page 1 came back with no line on it.
     The line now goes into the card that is actually on screen, in our own element. */
  var __bzLineOwed = '';
  try {
    document.addEventListener('click', function (e) {
      try {
        var t = e.target;
        if (t && t.closest && t.closest('#xSet, #ppBack') && /Sign out/i.test((t.innerText || ''))) {
          __bzLineOwed = '';
          var g1 = document.getElementById('bzGsiLine'); if (g1 && g1.parentNode) g1.parentNode.removeChild(g1);
        }
      } catch (x) {}
    }, true);
  } catch (eSo) {}
  function showLine(line) {
    try {
      if (line) __bzLineOwed = line;
      var txt = line || __bzLineOwed;
      if (!txt) return false;
      /* v1905: measured on 1904 - the line was appended into the card and the layer wiped it with the
         next repaint, so page 1 came back with nothing on it. It now sits on the body, fixed just under
         the Google row, where a card rebuild cannot take it, and mount re-adds it if it ever goes. */
      var row = document.getElementById('bzGsiOwn') || document.getElementById('bzS2g');
      var rr = row ? row.getBoundingClientRect() : null;
      var el = document.getElementById('bzGsiLine');
      if (!el) {
        el = document.createElement('p');
        el.id = 'bzGsiLine';
        el.style.cssText = 'position:fixed;left:18px;right:18px;margin:0;color:#ffb86b;font-size:13px;line-height:1.35;text-align:center;z-index:2147483600;pointer-events:none';
        document.body.appendChild(el);
      }
      if (rr) el.style.top = Math.round(rr.bottom + 10) + 'px';
      el.textContent = txt;
      el.style.display = 'block';
      return true;
    } catch (e) { return false; }
  }
  function backToPage1(line) {
    try { document.documentElement.className = document.documentElement.className.replace(/\s*bzStepHold\b/g, '').trim(); } catch (e) {}
    try { sessionStorage.removeItem('bz-gsi-line'); } catch (e) {}
    setTimeout(function () {
      try {
        var card = document.getElementById('bzFxS1');
        if (card && card.getBoundingClientRect().height > 100) {
          showLine(line);
          try { sessionStorage.removeItem('bz-gsi-line'); } catch (e) {}
          return;
        }
      } catch (e) {}
      try { location.replace(location.pathname + '?r=' + Date.now()); } catch (e) {}
    }, 900);
  }
  /* a closed Google window leaves the page without focus; when it comes back and no session has
     arrived, that is the no-answer end - not a flight that is still running. */
  function watchFlight() {
    var lost = false, backAt = 0;
    try { clearInterval(window.__bzGsiWatch); } catch (e) {}
    window.__bzGsiWatch = setInterval(function () {
      try {
        if (!window.__bzGsiFlight) { clearInterval(window.__bzGsiWatch); return; }
        if (!document.hasFocus()) { lost = true; backAt = 0; return; }
        if (!lost) return;
        if (!backAt) { backAt = Date.now(); return; }
        if (Date.now() - backAt < 2000) return;
        var uid = '';
        try { uid = (window.__bzSignup && window.__bzSignup.state) ? String(window.__bzSignup.state().uid || '') : ''; } catch (e) {}
        if (uid) { clearInterval(window.__bzGsiWatch); return; }
        clearInterval(window.__bzGsiWatch);
        try { if (window.bzLog) window.bzLog('gsi', 'window came back with no answer'); } catch (e) {}
        flightOver('sign-in window closed');
      } catch (e) {}
    }, 300);
  }
  function flightOver(why) {
    try { flightEnded(why); } catch (eF0) {}
    try { sessionStorage.removeItem('bzBootSignIn'); } catch (e) {}
    try { if (window.__bzBootUnlock) window.__bzBootUnlock(why || 'sign-in window closed'); } catch (e) {}
  }
  function exchange(cred, how) {
    window.__bz.fb().then(function (X) {
      return X.A.signInWithCredential(X.auth, cred);
    }).then(function (r) {
      log('gsi', 'firebase signed in ' + (r && r.user ? (r.user.email || '') : '') + ' uid=' + (r && r.user ? (r.user.uid || '') : '') + ' via=' + how);
      /* v957 STAGING: a credential that has just been adopted clears the manual sign-out flag, whatever
         button produced it. Otherwise the manual-out listener undid this sign-in on the next tick. */
      try { if (window.__bzManualOutClear) window.__bzManualOutClear(); } catch (e) {}
      holdSteps();
      releaseWhenAnswered();
      try { window.__bzSignup.decide(r.user); } catch (e) {}
    }).catch(function (e) {
      log('gsi', 'signInWithCredential failed: ' + ((e && e.code) || '') + ' ' + String((e && e.message) || '').slice(0, 160) + ' via=' + how);
      /* v1915: a credential that cannot be adopted ends the flight on screen instead of leaving the
         loader up with no explanation. */
      try { flightOver('sign-in failed'); } catch (eF1) {}
    });
  }

  function onIdToken(resp) {
    if (!resp || !resp.credential) { log('gsi', 'no credential returned'); return; }
    log('gsi', 'credential received, exchanging with firebase');
    window.__bz.fb().then(function (X) {
      return exchange(X.A.GoogleAuthProvider.credential(resp.credential), 'idtoken');
    }).catch(function () {});
  }

  var ready = false, tokenClient = null;
  function load(cb) {
    /* v1309 STAGING TEST SWITCH: ?nogsi=1 makes this file behave exactly as it does on a phone where
       accounts.google.com/gsi/client never arrives - the request is not made at all. It exists because
       the four proofs on 1857 all ran in a browser where the script loads, which is the one condition
       his phone does not meet. Staging path only, read once, no effect without the parameter. */
    try {
      if (/[?&]nogsi=1/.test(location.search) && /\/staging\//.test(location.pathname)) {
        log('gsi', 'client script blocked by ?nogsi=1 - the row must still be drawn');
        try { window.__bzGsiNoClient = 1; } catch (eQ) {}
        return;
      }
    } catch (eN) {}
    if (window.google && window.google.accounts) { cb(); return; }
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = function () { cb(); };
    s.onerror = function () { log('gsi', 'client script failed to load'); try { window.__bzGsiNoClient = 1; } catch (eQ) {} };
    document.head.appendChild(s);
  }

  function ownButton(wrap, cardW) {
    wrap.innerHTML = '';
    /* v1309: the row's width comes from CSS, not from a measurement taken before the card is laid out.
       A width measured at zero on a phone is what made this a small pill in the middle of the card. */
    wrap.style.width = '100%';
    wrap.style.marginLeft = '0';
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'bzGsiOwn';
    b.style.cssText = 'width:100%;display:flex;align-items:center;justify-content:center;gap:9px;' +
      'background:#0c1120;color:#e8ecf4;border:1px solid #223050;border-radius:12px;padding:14px;' +
      'font:inherit;font-size:15px;font-weight:500;cursor:pointer;-webkit-tap-highlight-color:transparent';
    b.innerHTML = G + '<span>Sign in with Google</span>';
    b.onclick = function () {
      if (b.disabled) return;
      /* the boot screen comes up on the tap itself, and the card is held from here, not after the exchange */
      try { if (window.__bzBootTapStart) window.__bzBootTapStart(); } catch (e) {}
      flightStart('google row');
      holdSteps();
      b.disabled = true;
      var was = b.innerHTML;
      b.innerHTML = '<span style="color:#8fa0c8">Opening Google…</span>';
      function back(t) { b.disabled = false; b.innerHTML = was; if (t) log('gsi', t); }
      /* v1915: the row is put back by the flight end, whatever ended it, so a member never looks at a
         dead "Opening Google..." row after a sign-in that did not finish. */
      try { window.__bzGsiBack = back; } catch (eR1) {}
      if (!tokenClient) {
        /* v1899: never press the app's button for him - a programmatic click has no user gesture and
           the popup is blocked. Without a client the app's own button is the row (see mount), so this
           button is not on screen in that case; if it is pressed anyway, put the real one in reach. */
        try { back(''); var a2 = document.getElementById('bzS2g'); if (a2) a2.style.setProperty('visibility', 'visible', 'important'); } catch (eF) {}
        return;
      }
      try {
        tokenClient.requestAccessToken({ prompt: 'select_account' });
        log('gsi', 'token client asked for a token');
        /* v1915 STAGING: the sign-in window is not on a clock. Measured on 1913: a 15 s timer here
           ended the flight while the member was still inside Google - password, then the phone
           prompt, then matching the number - reloaded page 1 and threw the arriving token away, so a
           first-time Google sign-in could never finish on this build. The flight now ends when the
           credential is adopted (exchange -> releaseWhenAnswered) or when the Google window comes
           back with no answer (watchFlight), and either end puts the row back. */
      } catch (e) { back('requestAccessToken threw ' + String(e && e.message)); }
    };
    wrap.appendChild(b);
  }

  function googleButton(wrap, cardW) {
    wrap.innerHTML = '';
    wrap.style.width = cardW + 'px';
    wrap.style.marginLeft = '10px';
    var askW = Math.max(200, cardW - 50);
    try {
      window.google.accounts.id.renderButton(wrap, {
        theme: 'filled_black', size: 'large', shape: 'pill', text: 'signin_with', width: askW, locale: 'en'
      });
      log('gsi', 'google button ' + VER + ' rendered (fallback)');
      (function reveal(n) {
        var ifr = wrap.querySelector('iframe');
        if (!ifr) { if (n < 40) setTimeout(function () { reveal(n + 1); }, 100); return; }
        try { ifr.style.setProperty('opacity', '1', 'important'); } catch (e) { ifr.style.opacity = '1'; }
      })(0);
    } catch (e) { log('gsi', 'renderButton threw ' + String(e && e.message)); }
  }

  function mount() {
    var btn = document.getElementById('bzS2g');
    /* v1309: the row is OURS and it is drawn from this file alone. It must never wait on
       accounts.google.com/gsi/client: on a phone where that request does not arrive, the old guard
       (!ready) meant the row was never built and the member kept the app's plain pill with no G.
       The client now decides only what a press does - Google's own window, or the app's button. */
    if (!btn) return;
    /* v1895: the latch on data-gsi was permanent, and the flow reparents this button: when it moved
       #bzS2g into the card it owned, the row's wrapper stayed behind in the hidden card, the row was
       never built again, and every press inside the card was swallowed as "row not mounted yet".
       Measured twice in six fresh loads tonight. The row is now checked where it has to be - attached
       to the same parent as the button, directly above it - on every pass, and moved or rebuilt if not. */
    var wrap = document.getElementById('bzGsiWrap');
    var own = document.getElementById('bzGsiOwn');
    var attached = !!(wrap && own && wrap.parentNode === btn.parentNode && wrap.nextElementSibling === btn);
    if (attached && btn.getAttribute('data-gsi') === VER) return;
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'bzGsiWrap';
      wrap.style.cssText = 'margin:6px 0 2px';
    }
    try { btn.parentNode.insertBefore(wrap, btn); } catch (eMv) { return; }
    btn.setAttribute('data-gsi', VER);
    /* the Sign in button's own width, so the two buttons have the same edges */
    var cardW = 300;
    try {
      var si = document.getElementById('bzS2go');
      cardW = Math.round((si && si.getBoundingClientRect().width) || btn.parentNode.clientWidth || 300);
      cardW = Math.min(400, Math.max(200, cardW));
    } catch (e) { cardW = 300; }
    /* v1899: on his network accounts.google.com/gsi/client never arrives, so there is no token client,
       and our row's fallback - a programmatic press on the app's button - carries no user gesture, which
       iOS blocks. The press died silently and the row reset, which is his video. Without a client the
       app's own button is put in the row's place instead, visible as it is, so the member presses it
       himself and the gesture is real. With a client, our row stays and the app's button is hidden. */
    /* v1904: the row is built ONCE. Measured on 1903 at 3 fps over 14 s with no interaction: the page
       alternated every ~0.3 s between the app's small pill and our full-width row, and dimmed and
       brightened with it - our mount was rebuilding the row, the card repainted, and it rebuilt again,
       for ever. A row that already exists is moved back into place, never constructed again, and the
       mount timers stop once the row has sat in the card without needing to move. */
    var existingRow = document.getElementById('bzGsiOwn');
    if (existingRow && wrap && !wrap.contains(existingRow)) {
      try { wrap.appendChild(existingRow); } catch (eRe) {}
    }
    if (!existingRow) ownButton(wrap, cardW);
    var noClient = !tokenClient && (window.__bzGsiNoClient || performance.now() > 4000);
    if (noClient) {
      try {
        if (!btn.__bzMoved) { btn.__bzHome = btn.parentNode; btn.__bzNext = btn.nextSibling; btn.__bzMoved = 1; }
        wrap.appendChild(btn);
        /* v1900: measured on 1899 - the app's button arrived in the row 119 px wide and still
           visibility:hidden, so the member had nothing to press. It is given the row's own box here. */
        btn.style.setProperty('display', 'flex', 'important');
        btn.style.setProperty('visibility', 'visible', 'important');
        btn.style.setProperty('opacity', '1', 'important');
        btn.style.setProperty('width', '100%', 'important');
        btn.style.setProperty('align-items', 'center', 'important');
        btn.style.setProperty('justify-content', 'center', 'important');
        btn.style.setProperty('gap', '9px', 'important');
        btn.style.setProperty('padding', '14px', 'important');
        btn.style.setProperty('border-radius', '12px', 'important');
        btn.style.setProperty('background', '#0c1120', 'important');
        btn.style.setProperty('color', '#e8ecf4', 'important');
        btn.style.setProperty('border', '1px solid #223050', 'important');
        btn.style.setProperty('font-size', '15px', 'important');
        btn.style.setProperty('font-weight', '500', 'important');
        /* v1903: same box, same label, same mark. The app's own button never carried the Google G,
           so the row lost it whenever Google's script did not arrive. Our own mark goes in before the
           label - our markup inside their button, their handler untouched. */
        try { if (!btn.querySelector('svg')) btn.innerHTML = G + '<span>Sign in with Google</span>'; } catch (eGm) {}
        var mineH = document.getElementById('bzGsiOwn');
        if (mineH) mineH.style.setProperty('display', 'none', 'important');
        document.documentElement.removeAttribute('data-gsihideg');
        document.documentElement.classList.add('bzRowReady');
      } catch (eNb) {}
      log('gsi', 'no token client: the app button is in the row for a real press');
      return;
    }
    if (btn.__bzMoved) {
      try { if (btn.__bzHome) btn.__bzHome.insertBefore(btn, btn.__bzNext || null); } catch (eBk) {}
      btn.__bzMoved = 0;
      var mineB = document.getElementById('bzGsiOwn');
      if (mineB) { try { mineB.style.removeProperty('display'); } catch (eBd) {} }
    }
    /* v1308/v1900: our row exists before anything is decided, so the press guard always finds it; the
       app's button is the visible one only when there is no client to press with. */
    if (wrap.querySelector('#bzGsiOwn')) {
      try { document.documentElement.setAttribute('data-gsihideg', '1'); } catch (eH) {}
      /* v1313: the page is allowed to paint only now, with the row already in it */
      try { document.documentElement.classList.add('bzRowReady'); } catch (eR) {}
      try {
        /* v1912: the line belongs to the flight that just ended and to nothing else. It never survives
           a reload or a sign-out - measured on 1911: after signing out, page 1 came up carrying the
           line from an earlier failed Google attempt. A fresh document starts with no line at all. */
        try { sessionStorage.removeItem('bz-gsi-line'); } catch (eL3) {}
        try { var stale = document.getElementById('bzGsiLine'); if (stale && !__bzLineOwed) stale.parentNode.removeChild(stale); } catch (eL4) {}
      } catch (eL2) {}
    }
    log('gsi', 'own button ' + VER + ' mounted card=' + cardW + (tokenClient ? '' : ' (no token client: pressing the app button)'));
  }
  /* v1310: the row is built before page 1 can be seen, not after it. mount() used to run on a 500ms
     interval, so the page was revealed with the app's plain pill and the row appeared a moment later -
     one full second of the old button in his recording. Now it mounts immediately, and fast, until the
     card exists. */
  function fastMount(){var n=0;var iv=setInterval(function(){n++;try{mount();}catch(e){}if(n>60||document.getElementById('bzGsiOwn'))clearInterval(iv);},60);}
  /* v1904: the mount timer stops once the row has stayed put; it is re-armed by any change the card
     makes. Nothing keeps redrawing a page that nobody is touching. */
  var __bzMountIv = null, __bzStableSince = 0, __bzLastSig = '';
  function mountTick() {
    try {
      var r = document.getElementById('bzGsiOwn');
      var sig = r ? String((r.parentNode && r.parentNode.id) || '') + '/' + (r.parentNode ? (r.parentNode.parentNode ? (r.parentNode.parentNode.id || '') : '') : '') : 'none';
      if (r && sig === __bzLastSig) {
        if (!__bzStableSince) __bzStableSince = Date.now();
        if (Date.now() - __bzStableSince > 5000 && __bzMountIv) { clearInterval(__bzMountIv); __bzMountIv = null; }
        return;
      }
      __bzLastSig = sig; __bzStableSince = 0;
      mount();
      if (__bzLineOwed && !document.getElementById('bzGsiLine')) showLine(__bzLineOwed);
    } catch (e) {}
  }
  function armMount() {
    if (__bzMountIv) return;
    __bzMountIv = setInterval(mountTick, 500);
  }
  try{if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',function(){mount();fastMount();});}else{mount();fastMount();}}catch(eM){}
  armMount();

  load(function () {
    try {
      var A = window.google.accounts;
      try {
        A.id.initialize({
          client_id: CLIENT, callback: onIdToken, ux_mode: 'popup',
          auto_select: false, locale: 'en', use_fedcm_for_button: false, itp_support: false,
          /* v1899: nothing may start a Google flow without a real press. On a phone whose browser holds
             his Google account, One Tap / FedCM can put a prompt up on its own the moment page 1 opens -
             which reads as the control spinning by itself. Auto select is off, the prompt is off, and
             the tap-outside cancel is on; the flow starts only from the row's own press. */
          use_fedcm_for_prompt: false, cancel_on_tap_outside: true, disable_fedcm_auto_select: true
        });
        try { A.id.disableAutoSelect(); } catch (e2) {}
        try { A.id.cancel(); } catch (e3) {}
      } catch (e) { log('gsi', 'id init threw ' + String(e && e.message)); }
      if (A.oauth2 && typeof A.oauth2.initTokenClient === 'function') {
        try {
          tokenClient = A.oauth2.initTokenClient({
            client_id: CLIENT,
            scope: 'openid email profile',
            callback: function (resp) {
              if (!resp || !resp.access_token) { log('gsi', 'token client returned no token ' + ((resp && resp.error) || '')); return; }
              log('gsi', 'access token received, exchanging with firebase');
              window.__bz.fb().then(function (X) {
                exchange(X.A.GoogleAuthProvider.credential(null, resp.access_token), 'token');
              }).catch(function () {});
            },
            error_callback: function (err) { log('gsi', 'token client error ' + ((err && (err.type || err.message)) || '')); flightOver('sign-in window closed'); }
          });
          log('gsi', 'token client ready ' + VER);
        } catch (e) { tokenClient = null; log('gsi', 'initTokenClient threw ' + String(e && e.message)); }
      } else {
        log('gsi', 'no token client in this build, using google button');
      }
      ready = true;
      mount();
    } catch (e) { log('gsi', 'init threw ' + String(e && e.message)); }
  });
})();

/* v1312 STAGING: the press owns the screen. Three builds went at the boot's lock and the flash did not
   move, so this loader does not use the boot at all: its own element, its own id, its own z-index, its
   own class. On a sign-in press it is shown synchronously, before anything async runs, and at the same
   instant page 1 is taken out of the page's control with our own class. It comes down once, when the
   office is actually painted with content - never on a timeout. */
(function () {
  'use strict';
  var up = false, iv = 0;
  function log(m) { try { var R = JSON.parse(localStorage.getItem('bzRepLog') || '[]'); R.push({ k: 'pressld', m: m + ' at ' + Math.round(performance.now()), t: new Date().toLocaleTimeString('en-GB') }); localStorage.setItem('bzRepLog', JSON.stringify(R.slice(-200))); } catch (e) {} }
  function css() {
    if (document.getElementById('bzPressCss')) return;
    var s = document.createElement('style');
    s.id = 'bzPressCss';
    /* our loader above everything, and page 1 taken away for as long as the press is in flight */
    /* v1315: the loader is shown and hidden by a class on <html>, never by an inline display on the element.
       Measured on 1864: the element read display:none inline with no 'hidden' line in the log, so some
       other writer sets it; a class rule with !important cannot be beaten by an inline display. */
    s.textContent = '#bzPressLd{position:fixed;inset:0;z-index:2147483646;background:#0b0e17;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#e8ecf4;visibility:visible!important}' +
      'html.bzPressUp #bzPressLd{display:flex!important;visibility:visible!important}' +
      /* v1320: the copied markup is the app's, but the app's sizes live in rules keyed on #bzLd, so inside
         our container the robot and the wordmark scaled to the whole screen - measured on 1868: the robot
         filled most of the viewport and the wordmark spanned its width. These are the same sizes #bzLd
         gives them: a 60px robot, a 26px wordmark, the line 68px under the mark. */
      '#bzPressLd .mark{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center}' +
      /* v1321: the robot is TWO images stacked on the same spot in the app - a faint back copy and the
         front one - positioned absolutely inside a 60px box. Forcing both into the flow stacked them one
         above the other, which is the two robots he saw. These are the app's own rules for them. */
      '#bzPressLd .rb{width:60px;height:60px;position:relative;overflow:hidden}' +
      '#bzPressLd .rb img{position:absolute;left:0;top:0;width:60px;height:auto;image-rendering:pixelated}' +
      '#bzPressLd .rbB{opacity:.22}' +
      '#bzPressLd .rbF{clip-path:inset(0 0 0 0)}' +
      '#bzPressLd .wm{margin:14px 0 0;line-height:0}' +
      '#bzPressLd .wm svg{height:26px;width:auto;display:block}' +
      '#bzPressLd .ms{position:absolute;left:0;right:0;top:calc(50% + 68px);height:18px;line-height:18px;font-size:13px;color:#3ddc84;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 24px}' +
      '#bzPressLd .t{font-size:14px;color:#3ddc84;letter-spacing:.2px}' +
      'html.bzPress #bzFxS1,html.bzPress #bzS2,html.bzPress #gate,html.bzPress #bz5,html.bzPress #xGate{display:none!important;visibility:hidden!important}' +
      /* v1313: page 1 is not painted until our row is in it. The styled page builds its Google slot
         after first paint, so the member could see the app's plain control in the gap. */
      'html:not(.bzRowReady) #bzFxS1{visibility:hidden!important}';
    (document.head || document.documentElement).appendChild(s);
  }
  function el() { return document.getElementById('bzPressLd'); }
  function show(why) {
    if (up) return;
    up = true;
    try { css(); } catch (e) {}
    var d = el();
    if (!d) {
      d = document.createElement('div');
      d.id = 'bzPressLd';
      (document.body || document.documentElement).appendChild(d);
    }
    /* v1318: this is the app's own loading page, not a new one. Its markup is copied from #bzLd, so the
       robot, the BOTZAAR wordmark and the line under it are the approved design exactly; the only thing
       that is ours is when it appears and when it goes. */
    try {
      var src = document.getElementById('bzLd');
      if (src && src.innerHTML && d.getAttribute('data-bzclone') !== '1') {
        d.innerHTML = src.innerHTML;
        d.setAttribute('data-bzclone', '1');
        /* only what the app actually shows: the mark and the line, never its retry control */
        try { var rt = d.querySelector('.rt'); if (rt && rt.parentNode) rt.parentNode.removeChild(rt); } catch (e) {}
      }
    } catch (e) {}
    try {
      var m = d.querySelector('.ms');
      if (m) m.textContent = 'Opening your office\u2026';
    } catch (e) {}
    /* v1316: the state cannot live on <html>'s className - measured on 1865, the boot rewrites that
       className and my bzPressUp/bzPress classes were gone by the next sample. The element carries its
       own display as an inline !important, which nothing but another !important can beat. */
    try { d.style.setProperty('display', 'flex', 'important'); } catch (e) {}
    try { document.documentElement.classList.add('bzPressUp'); } catch (e) {}
    try { document.documentElement.classList.add('bzPress'); } catch (e) {}
    window.__bzInFlight = 1;
    log('shown: ' + (why || 'press'));
  }
  function hide(why) {
    if (!up) return;
    up = false;
    var _d = el(); if (_d) { try { _d.style.setProperty('display', 'none', 'important'); } catch (e) {} }
    try { document.documentElement.classList.remove('bzPressUp'); } catch (e) {}
    try { document.documentElement.classList.remove('bzPress'); } catch (e) {}
    window.__bzInFlight = 0;
    log('hidden: ' + (why || 'office painted'));
  }
  /* the office counts as painted only when #dash is on screen with real text in it */
  function officePainted() {
    try {
      var d = document.getElementById('dash');
      if (!d) return false;
      var s = getComputedStyle(d);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
      if (d.getBoundingClientRect().height < 40) return false;
      if ((d.innerText || '').replace(/\s+/g, ' ').trim().length < 30) return false;
      /* v1313: drawn means drawn with HIS NAME in it, not with the placeholder the office paints first.
         The loader comes down on the office he is meant to see, and never before it. */
      var w = d.querySelector('.who');
      var t = w ? String(w.textContent || '').trim() : '';
      if (!t || t === 'You' || t === '\u2014' || t === '-') return false;
      return true;
    } catch (e) { return false; }
  }
  function tick() {
    if (!up) return;
    if (officePainted()) { hide('office painted'); return; }
    /* v1322: an account that owes a sign-up step is handed to the gate, and the gate is a destination
       too. Measured on 1873 with a new address: the app created the account, handed off to the gate at
       10.1s, and our loader stayed up for ever because it was waiting for an office that this member is
       not going to get yet - and our own class kept the gate hidden underneath it. */
    try { if (window.__bzGateHandoff) { hide('handed to the gate'); } } catch (e) {}
  }
  /* v1317: a frame loop re-asserts the loader while a press is in flight. Whatever writes over it - a
     screen manager, a re-render, an inline display - loses the next frame. Measured on 1866: the loader
     was set to flex !important inline and read display:none two frames later with no 'hidden' line of
     ours in the log, so the writer is not ours and a one-shot show cannot win a race against it. */
  function assert() {
    if (!up) return;
    try {
      var d = el();
      if (d) {
        if (getComputedStyle(d).display === 'none') d.style.setProperty('display', 'flex', 'important');
        if (getComputedStyle(d).visibility === 'hidden') d.style.setProperty('visibility', 'visible', 'important');
        if (d.parentNode !== document.body) { try { document.body.appendChild(d); } catch (e) {} }
      }
      if (!document.documentElement.classList.contains('bzPress')) document.documentElement.classList.add('bzPress');
    } catch (e) {}
    try { requestAnimationFrame(assert); } catch (e) { setTimeout(assert, 16); }
  }
  function press(why) {
    show(why);
    if (!iv) { iv = setInterval(tick, 100); try { requestAnimationFrame(assert); } catch (e) { setTimeout(assert, 16); } }
  }
  window.__bzPressLoad = show;
  window.__bzPressOff = hide;
  /* the presses that mean "sign me in": our row, the app's own Google button, the email submit, and any
     control inside the step layer that carries the layer's continue */
  document.addEventListener('click', function (e) {
    try {
      var t = e.target;
      if (!t || !t.closest) return;
      /* v1318: a press may not land before our row is in the card. Measured at 375: the page was still
         building, the row had not mounted, and a press at that moment went through the old control.
         For the first 3s of a document, a press inside the card is swallowed until #bzGsiOwn exists. */
      try {
        /* v1319: the gate is the condition, not a timer. A press is swallowed while the row is missing,
           however long that lasts, and logged - if the row never mounts we want to know that, not to let
           a press through at 3.1s. */
        /* v1895: a missing row may not kill the press for the life of the document. The swallow holds
           only while the row has had no chance to mount; after that the press goes through to the app's
           own control, which is what a member expects when he taps Sign in. */
        if (!document.getElementById('bzGsiOwn') && performance.now() < 1200 && t.closest('#bzS2,#bzFxS1,#bzFxGSlot')) {
          e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          log('press swallowed: row not mounted yet');
          return;
        }
        if (!document.getElementById('bzGsiOwn')) log('press let through: row missing past the mount window');
      } catch (x) {}
      if (t.closest('#bzGsiOwn')) { press('google row'); return; }
      if (t.closest('#bzS2g')) { flightStart('app google'); press('app google'); return; }
      if (t.closest('#bzS2go')) { press('email submit'); return; }
      if (t.closest('#gPiGo,#bzPiGo,#piGo')) { press('pi continue'); return; }
    } catch (x) {}
  }, true);
  /* a failed attempt must give the page back: if the sign-up layer says the flight ended, drop ours too */
  /* v1313: this safety used to drop the loader 194ms after the press - the sign-up layer still reads
     'signin' at the instant of the tap, so the guard fired on the state the member had just left.
     Measured on 1862: 'shown: email submit at 7964, hidden: sign-in card is back at 8158'. It may only
     fire once the press has had time to become a real attempt, and only while the boot is not itself
     holding a sign-in. */
  var shownAt = 0;
  var _show = show;
  show = function (why) { shownAt = Date.now(); _show(why); };
  window.__bzPressLoad = show;
  setInterval(function () {
    if (!up) return;
    if (Date.now() - shownAt < 2500) return;
    try {
      var fl = false;
      try { fl = !!sessionStorage.getItem('bzBootSignIn'); } catch (e) {}
      var sc = '';
      try { sc = String((window.__bzSignup && window.__bzSignup.state ? window.__bzSignup.state() : {}) .screen || ''); } catch (e) {}
      /* a press still in flight keeps the loader; only a finished attempt that is back on the card drops it */
      if (fl || sc !== 'signin') return;
      /* v1901: a press in flight keeps the loader, however long Google's window stays open. */
      try { if (window.__bzGsiFlight && Date.now() - window.__bzGsiFlight < 180000) { log('pressld', 'kept: google flight in progress'); return; } } catch (eG) {}
      hide('sign-in card is back');
    } catch (e) {}
  }, 400);
})();
