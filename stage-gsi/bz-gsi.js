/* staging only: Google sign-in without Firebase's redirect or its auth iframe.
   Google Identity Services hands the page a Google ID token, and Firebase's
   signInWithCredential adopts it. Same account, same uid: the email matches and
   one-account-per-email links it. Nothing here runs unless ?gsi=1.
   v4: the app's own Google button is taken out of the card and a real GIS button
   is rendered in its place, and every step says so in the log with this version. */
(function () {
  'use strict';
  if (!/[?&]gsi=1\b/.test(location.search)) return;
  var VER = 'v10';
  var CLIENT = '446684351514-kdl84jrlgtn3u7t3v4qttqbv7qtmbech.apps.googleusercontent.com';
  function log(kind, msg) { try { if (window.bzLog) window.bzLog(kind, msg); } catch (e) {} }
  log('gsi', 'script ' + VER + ' loaded');

  /* One paint, one page. The card is held invisible until Google's own button is on it, so he never
     sees the app's card and then a second card with a different button underneath his eyes. The
     hold covers the card and the app's loading screen only; an office that opens is released at once. */
  var HOLD = 'data-gsihold';
  try { document.documentElement.setAttribute(HOLD, '1'); } catch (e) {}
  /* the app's own Google button never appears on this page, so there is nothing to swap out later */
  try { document.documentElement.setAttribute('data-gsihideg', '1'); } catch (e) {}
  /* Google's own iframe is invisible from the very first paint, by rule rather than by a late script:
     a personalised label on a signed-out page must never appear, not even for a frame. It still
     receives the click, because opacity does not affect hit testing. */
  try {
    var gsiCss = document.createElement('style');
    gsiCss.id = 'bzGsiCss';
    gsiCss.textContent = '#bzGsiWrap{position:relative;border-radius:12px;overflow:hidden}' +
      '#bzGsiWrap iframe{opacity:0!important;border:0!important;display:block!important}';
    (document.head || document.documentElement).appendChild(gsiCss);
  } catch (e) {}
  try {
    var holdCss = document.createElement('style');
    holdCss.id = 'bzGsiHoldCss';
    holdCss.textContent = 'html[data-gsihold="1"] #bzS2{opacity:0!important;pointer-events:none!important}' +
      'html[data-gsihideg="1"] #bzS2g{visibility:hidden!important}';
    (document.head || document.documentElement).appendChild(holdCss);
  } catch (e) {}
  function releaseHold(why) {
    try {
      if (document.documentElement.getAttribute(HOLD) === '1') {
        document.documentElement.removeAttribute(HOLD);
        log('gsi', 'hold released: ' + why);
      }
    } catch (e) {}
  }

  function onCredential(resp) {
    try {
      if (!resp || !resp.credential) { log('gsi', 'no credential returned'); return; }
      log('gsi', 'credential received, exchanging with firebase');
      window.__bz.fb().then(function (X) {
        var cred = X.A.GoogleAuthProvider.credential(resp.credential);
        return X.A.signInWithCredential(X.auth, cred);
      }).then(function (r) {
        log('gsi', 'firebase signed in ' + (r && r.user ? (r.user.email || '') : '') + ' uid=' + (r && r.user ? (r.user.uid || '') : ''));
        try { window.__bzSignup.decide(r.user); } catch (e) {}
      }).catch(function (e) {
        log('gsi', 'signInWithCredential failed: ' + ((e && e.code) || '') + ' ' + String((e && e.message) || '').slice(0, 160));
      });
    } catch (e) { log('gsi', 'throw ' + String(e && e.message)); }
  }

  var ready = false;
  function load(cb) {
    if (window.google && window.google.accounts && window.google.accounts.id) { cb(); return; }
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = function () { cb(); };
    s.onerror = function () { log('gsi', 'client script failed to load'); };
    document.head.appendChild(s);
  }

  /* The card is repainted every time the app decides, so this follows the button: whatever
     #bzS2g is on the card at this moment is replaced by a real GIS button. The app's own
     Google handler is never left in place on this page. */
  function mount() {
    var btn = document.getElementById('bzS2g');
    if (!btn || !ready) return;
    if (btn.getAttribute('data-gsi') === VER) return;
    btn.setAttribute('data-gsi', VER);
    var wrap = document.getElementById('bzGsiWrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'bzGsiWrap';
      /* the card's own radius, so Google's button sits in it like the rest of the card and not like an embed */
      wrap.style.cssText = 'margin:6px 0 2px;border-radius:12px;overflow:hidden;width:100%';
      btn.parentNode.insertBefore(wrap, btn);
    }
    wrap.innerHTML = '';
    btn.onclick = function (e) { try { e.preventDefault(); } catch (x) {} };
    btn.style.display = 'none';
    var rendered = 'no';
    try {
      var cardW = 300;
      try { cardW = Math.min(400, Math.max(200, Math.floor(btn.parentNode.clientWidth || 300))); } catch (e) { cardW = 300; }
      window.google.accounts.id.renderButton(wrap, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', width: cardW, locale: 'en' });
      fitToSignIn();
      rendered = 'called';
    } catch (e) { log('gsi', 'renderButton threw ' + String(e && e.message)); }
    setTimeout(function () {
      var has = wrap.querySelector('iframe, div[role="button"], button');
      log('gsi', 'button ' + VER + ' rendered=' + (has ? 'yes' : 'no') + ' call=' + rendered);
      if (!has) { btn.style.display = ''; btn.onclick = null; releaseHold('render empty'); }
    }, 900);
  }
  /* Google's button is drawn in an iframe at Google's own size, which is never the size of our Sign in
     button. This measures the Sign in button and scales Google's button onto exactly that box: same left
     and right edges, same height, and the card's own corner radius by clipping the wrapper. */
  var fitted = 0;
  function fitToSignIn() {
    if (fitted > 40) return;
    fitted++;
    var signin = document.getElementById('bzS2go');
    var wrap = document.getElementById('bzGsiWrap');
    var ifr = wrap ? wrap.querySelector('iframe') : null;
    if (!signin || !wrap || !ifr) { setTimeout(fitToSignIn, 200); return; }
    var r = signin.getBoundingClientRect();
    var iw = ifr.offsetWidth, ih = ifr.offsetHeight;
    if (!iw || !ih || !r.width || !r.height) { setTimeout(fitToSignIn, 200); return; }
    var cs = getComputedStyle(signin);
    wrap.style.width = Math.round(r.width) + 'px';
    wrap.style.height = Math.round(r.height) + 'px';
    wrap.style.borderRadius = cs.borderRadius || '12px';
    wrap.style.overflow = 'hidden';
    wrap.style.position = 'relative';
    wrap.style.margin = '6px 0 2px';
    /* the real Google button is the only thing that receives the click: it sits on top of our drawn
       label, covers the same box exactly, and the label underneath is transparent to pointers */
    ifr.style.position = 'absolute';
    ifr.style.left = '0';
    ifr.style.top = '0';
    ifr.style.zIndex = '3';
    ifr.style.pointerEvents = 'auto';
    ifr.style.width = iw + 'px';
    ifr.style.height = ih + 'px';
    ifr.style.transformOrigin = '0 0';
    ifr.style.transform = 'scale(' + (r.width / iw) + ',' + (r.height / ih) + ')';
    /* Google's own face is invisible; ours is drawn on top and clicks pass through to it. The label is
       the card's font, the icon sits beside it, and the gap and the icon are sized off the label by the
       golden ratio: gap = label / 1.618, icon = label x 1.2. */
    ifr.style.opacity = '0';
    if (!wrap.querySelector('#bzGsiFace')) {
      var face = document.createElement('div');
      face.id = 'bzGsiFace';
      face.style.cssText = 'position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;' +
        'gap:9px;background:#ffffff;border-radius:inherit;pointer-events:none;' +
        'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;' +
        'font-size:15px;font-weight:500;color:#3c4043;line-height:1;letter-spacing:0';
      face.innerHTML = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>' + '<span>Sign in with Google</span>';
      wrap.appendChild(face);
    }
    /* one correction pass so the click target covers the wrapper exactly */
    for (var k = 0; k < 3; k++) {
      var wr = wrap.getBoundingClientRect(), ir = ifr.getBoundingClientRect();
      var dx = Math.round(wr.left - ir.left), dy = Math.round(wr.top - ir.top);
      var dw = Math.round(wr.right - ir.right), dh = Math.round(wr.bottom - ir.bottom);
      if (!dx && !dy && !dw && !dh) break;
      ifr.style.left = ((parseFloat(ifr.style.left) || 0) + dx) + 'px';
      ifr.style.top = ((parseFloat(ifr.style.top) || 0) + dy) + 'px';
      var sx = parseFloat((ifr.style.transform.match(/scale\(([-0-9.]+)/) || [0, 1])[1]) || 1;
      if (dw) ifr.style.transform = 'scale(' + (sx * ((ir.width + dw) / ir.width)) + ',' + (sx ? (r.height / ih) : 1) + ')';
      if (dh) ifr.style.height = Math.round(ih * (r.height / (ir.height || r.height))) + 'px';
    }
    wrap.setAttribute('data-fitted', '1');
  }

  /* follow the button for repaints, and let the page show the moment it is really there */
  var t0 = Date.now();
  var iv = setInterval(function () {
    mount();
    var w = document.getElementById('bzGsiWrap');
    if (w && w.querySelector('iframe, div[role="button"], button')) { releaseHold('button on the card'); return; }
    /* only the real office releases the hold early: the app's own loading gate is not the office */
    /* no guessing at the office: the card is released by Google's button landing on it, and after
       three seconds regardless. Google's button is the only Google affordance either way. */
    if (Date.now() - t0 > 3000) { releaseHold('cap 3s'); }
  }, 150);
  setInterval(mount, 600);

  load(function () {
    try {
      window.google.accounts.id.initialize({ client_id: CLIENT, callback: onCredential, ux_mode: 'popup', auto_select: false, locale: 'en', use_fedcm_for_button: false });
      /* nothing personal on a signed-out page: no auto select, and any one-tap prompt is cancelled at once */
      try { window.google.accounts.id.disableAutoSelect(); } catch (e2) {}
      try { window.google.accounts.id.cancel(); } catch (e3) {}
      ready = true;
      log('gsi', 'initialised ' + VER + ' client=' + CLIENT.slice(0, 20));
      mount();
    } catch (e) { log('gsi', 'init threw ' + String(e && e.message)); }
  });
})();
